import 'dotenv/config';
import express from 'express';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DJANGO_PORT = Number(process.env.DJANGO_PORT || 8000);
const backendDirectory = path.join(process.cwd(), 'backend');
const pythonCommand = process.env.PYTHON_COMMAND || 'python';
const requestBodyLimit = process.env.REQUEST_BODY_LIMIT || '16mb';

app.use(express.raw({
  type: (req) => String(req.headers['content-type'] || '').startsWith('multipart/form-data'),
  limit: requestBodyLimit,
}));
app.use(express.json({ limit: requestBodyLimit }));
app.use((error: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({ error: `Le fichier dépasse la limite d’envoi (${requestBodyLimit}). Utilisez un PDF de 8 Mo maximum.` });
  }
  return next(error);
});

function runPython(args: string[], inherit = false): Promise<ChildProcess> {
  return new Promise((resolve, reject) => {
    const child = spawn(pythonCommand, args, {
      cwd: backendDirectory,
      env: process.env,
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    child.once('error', reject);
    if (inherit) return resolve(child);
    let stderr = '';
    child.stderr?.on('data', (chunk) => { stderr += String(chunk); });
    child.once('exit', (code) => code === 0 ? resolve(child) : reject(new Error(stderr || `Python exited with code ${code}`)));
  });
}

async function startDjango() {
  await runPython(['manage.py', 'migrate', '--noinput']);
  return runPython(['manage.py', 'runserver', `127.0.0.1:${DJANGO_PORT}`, '--noreload'], true);
}

app.use('/api', async (req, res) => {
  const targetUrl = `http://127.0.0.1:${DJANGO_PORT}/api${req.url}`;
  try {
    const requestContentType = req.headers['content-type'] || 'application/json';
    const headers: Record<string, string> = { 'content-type': requestContentType };
    if (req.headers.authorization) headers.authorization = req.headers.authorization;
    const canHaveBody = ['POST', 'PUT', 'PATCH'].includes(req.method);
    const isMultipart = requestContentType.startsWith('multipart/form-data');
    const requestBody = canHaveBody
      ? (isMultipart && Buffer.isBuffer(req.body) ? req.body : req.body !== undefined ? JSON.stringify(req.body) : undefined)
      : undefined;
    if (isMultipart && Buffer.isBuffer(requestBody)) headers['content-length'] = String(requestBody.length);
    const fetchOptions: RequestInit & { duplex?: 'half' } = { method: req.method, headers, body: requestBody as any };
    const djangoResponse = await fetch(targetUrl, fetchOptions);
    res.status(djangoResponse.status);
    const contentType = djangoResponse.headers.get('content-type') || 'application/json';
    res.setHeader('Content-Type', contentType);
    if (djangoResponse.headers.get('content-disposition')) res.setHeader('Content-Disposition', djangoResponse.headers.get('content-disposition')!);
    if (contentType.startsWith('image/') || contentType === 'application/pdf' || contentType === 'application/octet-stream') {
      res.send(Buffer.from(await djangoResponse.arrayBuffer()));
    } else {
      res.send(await djangoResponse.text());
    }
  } catch {
    res.status(502).json({ error: 'Le backend Django ne répond pas. Vérifiez Python et les dépendances du dossier backend.' });
  }
});

async function startServer() {
  const django = await startDjango();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  const server = app.listen(PORT, '0.0.0.0', () => console.log(`PrepConcours disponible sur http://localhost:${PORT}`));
  const shutdown = () => { django?.kill(); server.close(() => process.exit(0)); };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((error) => {
  console.error('Démarrage impossible:', error);
  process.exit(1);
});
