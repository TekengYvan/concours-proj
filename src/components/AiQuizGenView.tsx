import React, { useState, useRef } from 'react';
import { QuizQuestion } from '../types';
import { extractDocumentText, generateMaterialFromDoc, generateQuizFromDoc } from '../services/api';
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  File,
  Layers,
  Download,
  Copy,
  Check,
  Trash2,
  Award
} from 'lucide-react';

interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
  type: string;
  content: string;
}

export const AiQuizGenView: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [concourseName, setConcourseName] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generationMode, setGenerationMode] = useState<'quiz' | 'summary' | 'flashcards'>('quiz');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [generatedQuiz, setGeneratedQuiz] = useState<QuizQuestion[] | null>(null);
  const [generatedSummary, setGeneratedSummary] = useState<string | null>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<{ question: string; answer: string }[] | null>(null);
  const [generationEngine, setGenerationEngine] = useState('');

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => { setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files && e.dataTransfer.files.length > 0) processFiles(Array.from(e.dataTransfer.files)); };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files.length > 0) processFiles(Array.from(e.target.files)); };

  const processFiles = (files: File[]) => {
    files.forEach((file) => {
      if (file.size > 8_000_000) {
        setError(`« ${file.name} » dépasse 8 Mo. Compressez le PDF avant de le téléverser.`);
        return;
      }
      const reader = new FileReader();
      if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        reader.onload = (event) => {
          const text = event.target?.result as string;
          addFileItem(file.name, file.size, file.type, text);
          setInputText((prev) => (prev ? prev + '\n\n' + text : text));
        };
        reader.readAsText(file);
      } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        reader.onload = async (event) => {
          try {
            const result = await extractDocumentText({ fileName: file.name, dataBase64: String(event.target?.result || '') });
            addFileItem(file.name, file.size, file.type, result.text);
            setInputText((prev) => (prev ? `${prev}\n\n${result.text}` : result.text));
            setError(null);
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : `Impossible d’extraire « ${file.name} ».`);
          }
        };
        reader.readAsDataURL(file);
      } else {
        setError(`Le format de « ${file.name} » n’est pas pris en charge. Utilisez PDF, TXT ou Markdown.`);
      }
    });
  };

  const addFileItem = (name: string, sizeBytes: number, type: string, content: string) => {
    const sizeKb = (sizeBytes / 1024).toFixed(1) + ' KB';
    const newItem: UploadedFileItem = { id: crypto.randomUUID(), name, size: sizeKb, type: type || 'text/plain', content };
    setUploadedFiles((prev) => [...prev, newItem]);
  };

  const removeFile = (id: string) => setUploadedFiles((prev) => prev.filter((f) => f.id !== id));

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) {
      setError('Veuillez téléverser un fichier de révision (PDF, TXT, polycopié) ou coller le texte de votre cours.');
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedQuiz(null);
    setGeneratedSummary(null);
    setGeneratedFlashcards(null);
    setGenerationEngine('');

    try {
      if (generationMode === 'quiz') {
        const data = await generateQuizFromDoc({ documentText: inputText, documentTitle: uploadedFiles[0]?.name || 'Texte collé', concourseTarget: concourseName, questionCount: numQuestions });
        if (data.questions && Array.isArray(data.questions)) { setGeneratedQuiz(data.questions); setGenerationEngine(data.engine || 'gemini'); }
        else throw new Error('Format de quiz invalide reçu du serveur.');
      } else if (generationMode === 'summary') {
        const data = await generateMaterialFromDoc({ documentText: inputText, mode: 'summary', concourseTarget: concourseName });
        if (typeof data.summary !== 'string') throw new Error('Format de synthèse invalide reçu du serveur.');
        setGeneratedSummary(data.summary); setGenerationEngine(data.engine || 'gemini');
      } else if (generationMode === 'flashcards') {
        const data = await generateMaterialFromDoc({ documentText: inputText, mode: 'flashcards', concourseTarget: concourseName });
        if (!Array.isArray(data.flashcards)) throw new Error('Format de flashcards invalide reçu du serveur.');
        setGeneratedFlashcards(data.flashcards); setGenerationEngine(data.engine || 'gemini');
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de l\'analyse IA.');
    } finally { setLoading(false); }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="pc-card p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -top-10 w-80 h-80 green-gradient opacity-10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-emerald-600" /> Révision assistée — fournisseur IA ou moteur local fondé sur le document
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Importez le texte de vos documents de révision</h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
            À partir du texte réellement fourni, Gemini est utilisé lorsqu’une clé est configurée ; sinon le moteur local produit uniquement des extraits et questions vérifiables dans votre document.
          </p>
        </div>
      </div>

      {/* Main Form Section */}
      <form onSubmit={handleGenerate} className="pc-card p-6 space-y-6 shadow-xl">
        {/* Mode Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">1. Choisissez le type de support à générer par IA</label>
          <div className="grid grid-cols-3 gap-3">
            <button type="button" onClick={() => setGenerationMode('quiz')} className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${generationMode === 'quiz' ? 'green-gradient text-white border-emerald-500 shadow-lg shadow-emerald-600/20' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'}`}>
              <Award className="w-4 h-4 text-amber-500" /> Quiz QCM IA
            </button>
            <button type="button" onClick={() => setGenerationMode('summary')} className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${generationMode === 'summary' ? 'green-gradient text-white border-emerald-500 shadow-lg shadow-emerald-600/20' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'}`}>
              <FileText className="w-4 h-4 text-blue-500" /> Fiche de Synthèse IA
            </button>
            <button type="button" onClick={() => setGenerationMode('flashcards')} className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${generationMode === 'flashcards' ? 'green-gradient text-white border-emerald-500 shadow-lg shadow-emerald-600/20' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'}`}>
              <Layers className="w-4 h-4 text-emerald-600" /> Flashcards
            </button>
          </div>
        </div>

        {/* Upload Box */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">2. Téléversez un fichier PDF, TXT ou Markdown</label>

          <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${isDragging ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-emerald-400 bg-slate-50'}`}>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" className="hidden" />
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Glissez-déposez vos fichiers ici, ou <span className="text-emerald-600 underline">parcourez votre appareil</span></h3>
            <p className="text-xs text-slate-500 mt-1">PDF texte (8 Mo / 80 pages maximum), TXT et Markdown. Les PDF scannés sans couche texte ne sont pas interprétés.</p>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-500">Fichiers rattachés ({uploadedFiles.length}) :</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uploadedFiles.map((f) => (
                  <div key={f.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 truncate">
                      <File className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="truncate">
                        <span className="font-bold text-slate-900 block truncate">{f.name}</span>
                        <span className="text-[10px] text-slate-500">{f.size}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeFile(f.id)} className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Textarea */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">ou collez le contenu texte du cours</label>
          <textarea rows={5} value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Collez le texte brut du chapitre, des lois, ou des fiches si vous ne téléversez pas de fichier..." className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 focus:outline-none leading-relaxed" />
        </div>

        {/* Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Cible du Concours</label>
            <input value={concourseName} onChange={(e) => setConcourseName(e.target.value)} placeholder="Nom du concours (facultatif)" className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          </div>
          {generationMode === 'quiz' && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Nombre de Questions</label>
              <select value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none">
                <option value={3}>3 Questions (Express)</option>
                <option value={5}>5 Questions (Standard)</option>
                <option value={10}>10 Questions (Examen Blanc)</option>
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" /> {error}
          </div>
        )}

        <button type="submit" disabled={loading} className="w-full green-gradient text-white font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/25 transition-all hover:opacity-90 disabled:opacity-50">
          {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Analyse IA du document et génération en cours...</>) : (<><Sparkles className="w-4 h-4" /> Lancer l'Analyse IA du Document <ArrowRight className="w-4 h-4" /></>)}
        </button>
      </form>

      {/* Quiz Output */}
      {generationEngine && <div className="px-4 py-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800">Moteur utilisé : <strong>{generationEngine === 'gemini' ? 'Gemini' : 'analyse locale strictement fondée sur le document'}</strong>.</div>}
      {generatedQuiz && (
        <div className="pc-card p-6 space-y-6 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600" /> Quiz Examen Blanc Généré</h3>
              <p className="text-xs text-slate-500">Basé sur votre document • Cible : {concourseName}</p>
            </div>
            <button onClick={() => { setGeneratedQuiz(null); setShowResults(false); }} className="text-xs text-emerald-600 underline font-medium">Réanalyser un autre Fichier</button>
          </div>

          <div className="space-y-6">
            {generatedQuiz.map((q, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-900">Q{idx + 1}. {q.question}</h4>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[idx] === optIdx;
                    const isCorrect = q.correctAnswer === optIdx;
                    return (
                      <button key={optIdx} type="button" onClick={() => setSelectedAnswers((prev) => ({ ...prev, [idx]: optIdx }))} className={`w-full p-3 rounded-xl border text-xs text-left flex items-center justify-between transition-all ${showResults ? isCorrect ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : isSelected ? 'bg-rose-50 border-rose-500 text-rose-700' : 'bg-white border-slate-200 text-slate-500' : isSelected ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'}`}>
                        <span>{opt}</span>
                        {showResults && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
                {showResults && (
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600"><strong className="text-emerald-700">Explication Juridique / Technique : </strong>{q.explanation}</div>
                )}
              </div>
            ))}
          </div>

          {!showResults && (
            <button type="button" onClick={() => setShowResults(true)} className="w-full py-3.5 green-gradient text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:opacity-90">
              <CheckCircle2 className="w-4 h-4" /> Valider mes Réponses & Calculer ma Note
            </button>
          )}
        </div>
      )}

      {/* Summary Output */}
      {generatedSummary && (
        <div className="pc-card p-6 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2"><FileText className="w-5 h-5 text-blue-500" /> Fiche de Synthèse Extrait du Document</h3>
            <button type="button" onClick={() => copyToClipboard(generatedSummary)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 font-bold rounded-xl flex items-center gap-1.5 border border-slate-200">
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSummary ? 'Copié !' : 'Copier la Fiche'}
            </button>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-xs text-slate-700 whitespace-pre-line leading-relaxed font-mono">{generatedSummary}</div>
        </div>
      )}

      {/* Flashcards Output */}
      {generatedFlashcards && (
        <div className="pc-card p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4"><Layers className="w-5 h-5 text-emerald-600" /> Flashcards Extraites du Fichier ({generatedFlashcards.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedFlashcards.map((fc, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Flashcard #{idx + 1}</span>
                <h4 className="text-xs font-bold text-slate-900">{fc.question}</h4>
                <div className="pt-2 border-t border-slate-200 text-xs text-emerald-700 font-medium whitespace-pre-line">{fc.answer}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
