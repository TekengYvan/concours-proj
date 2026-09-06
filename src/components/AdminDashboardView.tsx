import React, { useEffect, useState } from 'react';
import { Activity, BookOpen, CheckCircle2, Database, FileText, Layers3, MessageSquare, ShieldCheck, UserPlus, Users, XCircle, X, Download } from 'lucide-react';
import { createAdminUser, createConcours, createResource, fetchAdminOverview, fetchAdminUsers, fetchConcours, fetchResources, fetchSubmissions, moderateSubmission, updateAdminUser, safeResourceBlobUrl } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface AdminDashboardViewProps { initialTab?: 'pilotage' | 'users' | 'pedagogical' | 'platform' | 'moderation'; }

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ initialTab = 'pilotage' }) => {
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [concours, setConcours] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewResource, setPreviewResource] = useState<{ title: string; url: string; type: string } | null>(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'candidat' });
  const [concoursForm, setConcoursForm] = useState({ title: '', category: '', session: '2026', sourceName: '', sourceUrl: '', examDate: '', registrationDeadline: '' });
  const [resourceForm, setResourceForm] = useState({ title: '', type: 'pdf', url: '', fileName: '', concourseName: '', subject: '', description: '' });

  const load = () => Promise.all([fetchAdminOverview(), fetchAdminUsers(), fetchConcours(), fetchResources(), fetchSubmissions()]).then(([o, u, c, r, s]) => { setOverview(o); setUsers(u); setConcours(c); setResources(r); setSubmissions(s); }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const createUser = async (event: React.FormEvent) => { event.preventDefault(); try { await createAdminUser(userForm); setNotice('Utilisateur créé.'); setUserForm({ name: '', email: '', password: '', role: 'candidat' }); await load(); } catch (err) { setError(err instanceof Error ? err.message : 'Création impossible.'); } };
  const createOfficialConcours = async (event: React.FormEvent) => { event.preventDefault(); try { await createConcours({ ...concoursForm, modules: [] }); setNotice('Concours sourcé publié.'); setConcoursForm({ title: '', category: '', session: '2026', sourceName: '', sourceUrl: '', examDate: '', registrationDeadline: '' }); await load(); } catch (err) { setError(err instanceof Error ? err.message : 'Création impossible.'); } };
  const addResource = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const selectedObj = concours.find((c) => c.title === resourceForm.concourseName);
      await createResource({
        ...resourceForm,
        concourseId: selectedObj?.id || selectedObj?.id_code,
        metadata: { subject: resourceForm.subject, description: resourceForm.description }
      });
      setNotice('Ressource / Cours publié et immédiatement disponible pour les candidats.');
      setResourceForm({ title: '', type: 'pdf', url: '', fileName: '', concourseName: '', subject: '', description: '' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publication impossible.');
    }
  };

  if (loading) return <LoadingState label="Chargement de l’administration…" />;
  const cards = [['Utilisateurs', overview?.users || 0, Users], ['Candidats actifs', overview?.activeCandidates || 0, ShieldCheck], ['Concours publiés', overview?.activeConcours || 0, BookOpen], ['À modérer', overview?.pendingModeration || 0, FileText]] as const;

  return <div className="max-w-7xl mx-auto space-y-6">
    {error && <ErrorState message={error} />}{notice && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border text-xs font-bold">{notice}</div>}
    <header><h1 className="text-2xl font-black">Administration</h1><p className="text-xs text-slate-500 mt-1">Pilotage basé sur les enregistrements réels de la base.</p></header>

    {initialTab === 'pilotage' && <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([label,value,Icon]) => <div key={label} className="pc-card p-5"><Icon className="w-5 h-5 text-emerald-600" /><div className="text-2xl font-black mt-3">{value}</div><div className="text-[10px] text-slate-500">{label}</div></div>)}</div>
      <div className="grid lg:grid-cols-[1.35fr_1fr] gap-5">
        <section className="pc-card p-6"><h2 className="font-bold mb-4 flex items-center gap-2"><Database className="w-4 h-4 text-emerald-600" /> Couverture réelle de la plateforme</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">{[
          ['Inscriptions concours', overview?.enrollments, Users], ['Ressources publiées', overview?.resources, FileText],
          ['Contenus publiés', overview?.publishedContents, Layers3], ['Concours sourcés', overview?.verifiedConcours, ShieldCheck],
          ['Activités enregistrées', overview?.activities, Activity], ['Messages échangés', overview?.messages, MessageSquare],
        ].map(([label, value, Icon]: any) => <div key={label} className="p-4 bg-slate-50 rounded-xl border"><Icon className="w-4 h-4 text-emerald-600 mb-3" /><div className="text-xl font-black">{value ?? 0}</div><div className="text-[10px] text-slate-500">{label}</div></div>)}</div></section>
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Comptes par rôle</h2><div className="space-y-3">{Object.entries(overview?.usersByRole || {}).map(([role, total]: any) => { const percent = overview?.users ? Math.round(Number(total) / overview.users * 100) : 0; return <div key={role}><div className="flex justify-between text-xs mb-1"><span className="capitalize">{role}</span><strong>{total}</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent}%` }} /></div></div>; })}</div><div className="mt-5 border-t pt-4 text-xs"><strong>{overview?.workToReview ?? 0}</strong> copies candidates encore à corriger.</div></section>
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Bibliothèque pédagogique</h2><div className="space-y-2">{Object.entries(overview?.contentByKind || {}).map(([kind, total]: any) => <div key={kind} className="flex justify-between p-2.5 rounded-lg bg-slate-50 border text-xs"><span>{kind.replaceAll('_', ' ')}</span><strong>{total}</strong></div>)}</div></section>
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Comptes récemment créés</h2><div className="space-y-2">{(overview?.recentUsers || []).map((item: any) => <div key={item.id} className="flex justify-between gap-3 p-3 rounded-xl bg-slate-50 border"><div><div className="text-xs font-bold">{item.name}</div><div className="text-[10px] text-slate-500">{item.email}</div></div><span className="text-[10px] font-bold text-emerald-700">{item.role}</span></div>)}</div></section>
      </div>
    </>}

    {initialTab === 'users' && <div className="grid lg:grid-cols-[1fr_360px] gap-6"><section className="pc-card p-5 overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left border-b"><th className="p-3">Nom</th><th>E-mail</th><th>Rôle</th><th>Statut</th><th>Action</th></tr></thead><tbody>{users.map((item) => <tr key={item.id} className="border-b"><td className="p-3 font-bold">{`${item.first_name || ''} ${item.last_name || ''}`.trim() || item.username}</td><td>{item.email}</td><td>{item.role}</td><td>{item.status}</td><td><button onClick={async () => { await updateAdminUser(item.id, { status: item.status === 'active' ? 'suspended' : 'active' }); await load(); }} className="text-[10px] font-bold text-emerald-700">{item.status === 'active' ? 'Suspendre' : 'Réactiver'}</button></td></tr>)}</tbody></table></section><form onSubmit={createUser} className="pc-card p-5 space-y-3"><h2 className="font-bold flex items-center gap-2"><UserPlus className="w-4 h-4" /> Créer un compte</h2><input required value={userForm.name} onChange={(e) => setUserForm({...userForm,name:e.target.value})} placeholder="Nom" className="w-full border rounded-xl px-3 py-2 text-xs" /><input required type="email" value={userForm.email} onChange={(e) => setUserForm({...userForm,email:e.target.value})} placeholder="E-mail" className="w-full border rounded-xl px-3 py-2 text-xs" /><input required minLength={10} type="password" value={userForm.password} onChange={(e) => setUserForm({...userForm,password:e.target.value})} placeholder="Mot de passe initial" className="w-full border rounded-xl px-3 py-2 text-xs" /><select value={userForm.role} onChange={(e) => setUserForm({...userForm,role:e.target.value})} className="w-full border rounded-xl px-3 py-2 text-xs"><option value="candidat">Candidat</option><option value="enseignant">Enseignant</option><option value="admin">Administrateur</option></select><button className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold">Créer</button></form></div>}

    {initialTab === 'pedagogical' && <div className="grid lg:grid-cols-2 gap-6"><section className="pc-card p-5 space-y-3"><h2 className="font-bold">Concours publiés</h2>{concours.length ? concours.map((item) => <div key={item.id} className="p-3 bg-slate-50 border rounded-xl"><div className="text-xs font-bold">{item.title}</div><div className="text-[10px] text-slate-500">{item.session} • {item.source_name || 'Sans source'}</div>{item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer" className="text-[10px] text-emerald-700">Source</a>}</div>) : <EmptyState title="Aucun concours" description="Publiez une première fiche sourcée." />}</section><form onSubmit={createOfficialConcours} className="pc-card p-5 space-y-3"><h2 className="font-bold">Ajouter un concours officiel</h2>{Object.entries(concoursForm).map(([key,value]) => <input key={key} required={['title','category','sourceName','sourceUrl'].includes(key)} type={key.toLowerCase().includes('date') ? 'date' : key === 'sourceUrl' ? 'url' : 'text'} value={value} onChange={(e) => setConcoursForm({...concoursForm,[key]:e.target.value})} placeholder={({title:'Titre',category:'Catégorie',session:'Session',sourceName:'Nom de la source officielle',sourceUrl:'URL officielle',examDate:'Date des épreuves',registrationDeadline:'Date limite'})[key]} className="w-full border rounded-xl px-3 py-2 text-xs" />)}<button className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold">Publier la fiche sourcée</button></form></div>}

    {initialTab === 'platform' && <div className="grid lg:grid-cols-2 gap-6">
      <section className="pc-card p-5 space-y-3">
        <h2 className="font-bold text-slate-900">Ressources & Cours PDF publiés</h2>
        {resources.length ? resources.map((item) => (
          <div key={item.id} className="p-3 bg-slate-50 border rounded-xl flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-900">{item.title}</div>
              <div className="text-[10px] text-slate-500">{item.type.toUpperCase()} • {item.subject || 'Général'} • {item.author_name || 'Administration'}</div>
            </div>
            {item.url && (
              <button
                type="button"
                onClick={() => {
                  const safe = safeResourceBlobUrl(item.url);
                  setPreviewResource({ title: item.title, url: safe, type: item.type });
                }}
                className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                Consulter
              </button>
            )}
          </div>
        )) : <EmptyState title="Aucune ressource" description="Publiez un cours ou un fichier PDF." />}
      </section>

      <form onSubmit={addResource} className="pc-card p-5 space-y-3">
        <h2 className="font-bold text-slate-900">Publier une ressource / Cours PDF</h2>
        <select value={resourceForm.type} onChange={(e) => setResourceForm({...resourceForm, type: e.target.value})} className="w-full border rounded-xl px-3 py-2 text-xs">
          <option value="pdf">PDF / Épreuve de Cours</option>
          <option value="video">Vidéo / Support Multimédia</option>
          <option value="fiche">Fiche de Révision</option>
        </select>

        {resourceForm.type === 'pdf' && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
            <label className="block text-[11px] font-bold text-blue-900">Sélectionner un fichier PDF depuis votre appareil :</label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const dataUrl = event.target?.result as string;
                    setResourceForm({
                      ...resourceForm,
                      url: dataUrl,
                      fileName: file.name,
                      title: resourceForm.title || file.name.replace(/\.[^/.]+$/, "")
                    });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
            />
            {resourceForm.fileName && <p className="text-[10px] text-blue-700 font-mono">Fichier sélectionné : {resourceForm.fileName}</p>}
          </div>
        )}

        <input required value={resourceForm.title} onChange={(e) => setResourceForm({...resourceForm, title: e.target.value})} placeholder="Titre du cours / ressource" className="w-full border rounded-xl px-3 py-2 text-xs" />
        <input
          value={resourceForm.url}
          onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })}
          placeholder="Lien / URL externe du cours (facultatif si PDF sélectionné ci-dessus)"
          className="w-full border rounded-xl px-3 py-2 text-xs"
        />
        <select
          value={resourceForm.concourseName}
          onChange={(e) => {
            const selectedTitle = e.target.value;
            const selectedObj = concours.find((c) => c.title === selectedTitle);
            const availableSubs = Array.isArray(selectedObj?.subjects) && selectedObj.subjects.length
              ? selectedObj.subjects
              : (Array.isArray(selectedObj?.modules) && selectedObj.modules.length ? selectedObj.modules : []);
            
            setResourceForm({
              ...resourceForm,
              concourseName: selectedTitle,
              subject: availableSubs[0] || ''
            });
          }}
          className="w-full border rounded-xl px-3 py-2 text-xs bg-white text-slate-800 font-bold"
        >
          <option value="">Tous les concours (Général / Non spécifié)</option>
          {concours.map((c) => (
            <option key={c.id || c.title} value={c.title}>
              {c.title} {c.category ? `(${c.category})` : ''}
            </option>
          ))}
        </select>

        {/* Sélection dynamique de la matière selon le concours choisi */}
        {(() => {
          const selectedObj = concours.find((c) => c.title === resourceForm.concourseName);
          const availableSubs = Array.isArray(selectedObj?.subjects) && selectedObj.subjects.length
            ? selectedObj.subjects
            : (Array.isArray(selectedObj?.modules) && selectedObj.modules.length ? selectedObj.modules : []);

          if (availableSubs.length > 0) {
            return (
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Matières enregistrées pour ce concours :</label>
                <select
                  value={resourceForm.subject}
                  onChange={(e) => setResourceForm({ ...resourceForm, subject: e.target.value })}
                  className="w-full border border-emerald-300 bg-emerald-50/50 rounded-xl px-3 py-2 text-xs text-emerald-950 font-bold"
                >
                  <option value="">-- Sélectionner la matière --</option>
                  {availableSubs.map((sub: string) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                  <option value="Culture générale">Culture générale</option>
                  <option value="Matière de spécialité">Matière de spécialité</option>
                </select>
              </div>
            );
          }

          return (
            <input
              value={resourceForm.subject}
              onChange={(e) => setResourceForm({ ...resourceForm, subject: e.target.value })}
              placeholder="Matière (ex: Droit public, Informatique...)"
              className="w-full border rounded-xl px-3 py-2 text-xs"
            />
          );
        })()}

        <textarea value={resourceForm.description} onChange={(e) => setResourceForm({...resourceForm, description: e.target.value})} placeholder="Description ou résumé du cours..." className="w-full border rounded-xl px-3 py-2 text-xs h-20" />
        
        <button className="w-full py-2.5 green-gradient text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20">Publier et rendre disponible pour les candidats</button>
      </form>
    </div>}

    {initialTab === 'moderation' && <section className="pc-card p-6 space-y-3"><h2 className="font-bold">File de modération</h2>{submissions.filter((item) => item.status === 'pending').length ? submissions.filter((item) => item.status === 'pending').map((item) => <div key={item.id} className="p-4 bg-slate-50 border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><div className="text-xs font-bold">{item.title}</div><div className="text-[10px] text-slate-500">{item.author_name} • {item.type}</div></div><div className="flex gap-2"><button onClick={async () => { await moderateSubmission(item.id,'approved'); await load(); }} className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Approuver</button><button onClick={async () => { await moderateSubmission(item.id,'rejected'); await load(); }} className="px-3 py-2 bg-rose-50 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-1"><XCircle className="w-3 h-3" /> Rejeter</button></div></div>) : <EmptyState title="Rien à modérer" description="La file est vide." />}</section>}

    {/* Pop-up / Modal d'Aperçu In-App (Sans blocage about:blank#blocked) */}
    {previewResource && (
      <div className="fixed inset-0 z-50 bg-slate-950/85 p-3 sm:p-6 grid place-items-center animate-in fade-in">
        <div className="w-full max-w-5xl max-h-[94vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
          <header className="p-4 border-b flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase text-emerald-700">Aperçu Administrateur • {previewResource.type}</div>
              <h2 className="font-black text-slate-900 mt-0.5 text-sm">{previewResource.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={previewResource.url}
                download={previewResource.title || 'document'}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Télécharger
              </a>
              <button onClick={() => setPreviewResource(null)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>
          <div className="p-4 overflow-y-auto flex-1">
            {previewResource.type === 'pdf' || previewResource.url.includes('pdf') || previewResource.url.startsWith('blob:') || previewResource.url.startsWith('data:') ? (
              <iframe src={previewResource.url} title={previewResource.title} className="w-full h-[72vh] rounded-xl border bg-slate-100" />
            ) : previewResource.type === 'video' ? (
              <video src={previewResource.url} controls className="w-full max-h-[70vh] rounded-xl bg-black" />
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">Aperçu indisponible. Utilisez le bouton Télécharger ci-dessus.</div>
            )}
          </div>
        </div>
      </div>
    )}
  </div>;
};
