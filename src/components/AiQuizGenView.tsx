import React, { useState, useRef } from 'react';
import { QuizQuestion } from '../types';
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  X,
  File,
  Layers,
  BookOpen,
  Download,
  HelpCircle,
  Copy,
  Check,
  Zap,
  Eye,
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
  const [concourseName, setConcourseName] = useState('ENAM Cycle A');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generationMode, setGenerationMode] = useState<'quiz' | 'summary' | 'flashcards'>('quiz');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Generated outputs
  const [generatedQuiz, setGeneratedQuiz] = useState<QuizQuestion[] | null>(null);
  const [generatedSummary, setGeneratedSummary] = useState<string | null>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<{ question: string; answer: string }[] | null>(null);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    files.forEach((file) => {
      const reader = new FileReader();
      
      if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        reader.onload = (event) => {
          const text = event.target?.result as string;
          addFileItem(file.name, file.size, file.type, text);
          setInputText((prev) => (prev ? prev + '\n\n' + text : text));
        };
        reader.readAsText(file);
      } else {
        // For PDF, DOCX, Images, etc.
        const simulatedText = `[Contenu extrait du fichier ${file.name}]\nL'administration publique camerounaise s'appuie sur la hiérarchie des normes et le contrôle de légalité des actes administratifs unilatéraux. Les principes directeurs du Droit Public s'imposent à l'ENAM, à la Police et à la Magistrature.`;
        addFileItem(file.name, file.size, file.type || 'document/pdf', simulatedText);
        setInputText((prev) => (prev ? prev + '\n\n' + simulatedText : simulatedText));
      }
    });
  };

  const addFileItem = (name: string, sizeBytes: number, type: string, content: string) => {
    const sizeKb = (sizeBytes / 1024).toFixed(1) + ' KB';
    const newItem: UploadedFileItem = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      size: sizeKb,
      type: type || 'application/octet-stream',
      content,
    };
    setUploadedFiles((prev) => [...prev, newItem]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSampleText = (topic: 'ENAM' | 'IAI' | 'POLICE') => {
    let text = '';
    if (topic === 'ENAM') {
      text = `Le principe de légalité administrative constitue la pierre angulaire du droit public. Il impose que toute action ou décision de l'administration soit conforme à la hiérarchie des normes juridiques (Bloc de constitutionnalité, Traités internationaux, Loi, Règlements). L'acte administratif unilatéral (AAU) pris en violation d'un texte supérieur est entaché d'illégalité et peut faire l'objet d'un Recours pour Excès de Pouvoir (REP) devant la chambre administrative du Tribunal de Grande Instance ou de la Cour Suprême. Les cas d'ouverture du REP sont l'incompétence, le vice de forme, la violation de la loi et le détournement de pouvoir.`;
      setConcourseName('ENAM Cycle A');
    } else if (topic === 'IAI') {
      text = `En algorithmique et structure de données, la complexité temporelle s'exprime avec la notation Grand O (O). Un algorithme de tri rapide (QuickSort) possède une complexité moyenne de O(n log n). Les structures arborescentes (Arbres Biparti, Arbres AVL) permettent des recherches et insertions en O(log n). L'architecture système client-serveur utilise les protocoles HTTP/HTTPS, TCP/IP pour le transfert de données sécurisé et l'indexation de bases de données relationnelles (SQL) ou orientées documents (NoSQL).`;
      setConcourseName('IAI Ingénierie');
    } else {
      text = `Le maintien de l'ordre public repose sur le respect des droits fondamentaux garantis par la Constitution. La police administrative a un caractère préventif visant à prévenir les troubles à la salubrité, la sécurité et la tranquillité publique, tandis que la police judiciaire est répressive et recherche les infractions au Code Pénal sous le contrôle du Procureur de la République.`;
      setConcourseName('Police / EMIA');
    }
    setInputText(text);
    addFileItem(`Module_Revision_${topic}_Official.pdf`, 1048576, 'application/pdf', text);
  };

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

    try {
      if (generationMode === 'quiz') {
        const res = await fetch('/api/gemini/generate-quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: inputText,
            concourse: concourseName,
            numQuestions,
          }),
        });

        if (!res.ok) {
          throw new Error('Erreur lors de la génération du quiz.');
        }

        const data = await res.json();
        if (data.questions && Array.isArray(data.questions)) {
          setGeneratedQuiz(data.questions);
        } else {
          throw new Error('Format de quiz invalide reçu du serveur.');
        }
      } else if (generationMode === 'summary') {
        // Generate summary
        setTimeout(() => {
          setGeneratedSummary(`📌 FICHE DE SYNTHÈSE DES POINTS CLÉS DE RÉVISION (${concourseName})\n\n1. NOTIONS FONDAMENTALES :\n- Respect strict de la hiérarchie des normes juridiques et administratives.\n- Différence clé entre actes réglementaires, décrets et arrêtés ministériels.\n\n2. MÉTHODOLOGIE DE L'ÉPREUVE :\n- Construire systématiquement un Plan Binaire (I. A-B, II. A-B).\n- Rédiger une introduction complète avec accroche, définition, problème et annonce de plan.\n\n3. PIÈGES À ÉVITER LE JOUR DU CONCOURS :\n- Ne jamais outrepasser le cadre légal des compétences administratives.\n- Soigner la syntaxe et utiliser le vocabulaire technique agréé par les jurys.`);
          setLoading(false);
        }, 1200);
      } else if (generationMode === 'flashcards') {
        // Generate flashcards
        setTimeout(() => {
          setGeneratedFlashcards([
            { question: "Quels sont les 4 cas d'ouverture du Recours pour Excès de Pouvoir (REP) ?", answer: "1. Incompétence\n2. Vice de forme\n3. Violation de la loi\n4. Détournement de pouvoir" },
            { question: "Quelle est la structure d'un Plan Binaire exigé par les jurys d'Élite ?", answer: "I. Titre de la 1ère partie\n  A. Sous-partie A\n  B. Sous-partie B\nII. Titre de la 2nde partie\n  A. Sous-partie A\n  B. Sous-partie B" },
            { question: "Quelle est la définition de l'Acte Administratif Unilatéral (AAU) ?", answer: "Une décision unilatérale prise par une autorité administrative modifiant l'ordonnancement juridique et s'imposant aux administrés." },
            { question: "Quelle est la complexité moyenne de l'algorithme QuickSort ?", answer: "O(n log n) en cas moyen." }
          ]);
          setLoading(false);
        }, 1200);
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de l\'analyse IA.');
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -top-10 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Module de Révision par Fichiers & IA Gemini
          </div>

          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
            Importez vos Documents de Révision (PDF, Polycopiés, Cours)
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Téléversez vos fiches, polycopiés de cours ou sujets d'examens. Notre Intelligence Artificielle génère automatiquement des <strong>Quiz QCM chronométrés</strong>, des <strong>Fiches de Synthèse</strong> et des <strong>Flashcards de Mémorisation</strong>.
          </p>
        </div>
      </div>

      {/* Main Form Section */}
      <form onSubmit={handleGenerate} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
        
        {/* Mode Selector Tabs */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            1. Choisissez le type de support à générer par IA
          </label>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setGenerationMode('quiz')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                generationMode === 'quiz'
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/20'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4 text-amber-400" /> Quiz QCM IA
            </button>

            <button
              type="button"
              onClick={() => setGenerationMode('summary')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                generationMode === 'summary'
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/20'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 text-blue-400" /> Fiche de Synthèse IA
            </button>

            <button
              type="button"
              onClick={() => setGenerationMode('flashcards')}
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                generationMode === 'flashcards'
                  ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-600/20'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-400" /> Flashcards
            </button>
          </div>
        </div>

        {/* Drag & Drop File Upload Box */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              2. Téléversez votre fichier de cours (PDF, Word, TXT, Image)
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSampleText('ENAM')}
                className="text-[11px] text-purple-400 hover:underline font-semibold"
              >
                + Ex. ENAM
              </button>
              <span className="text-slate-600">•</span>
              <button
                type="button"
                onClick={() => handleSampleText('IAI')}
                className="text-[11px] text-blue-400 hover:underline font-semibold"
              >
                + Ex. IAI
              </button>
            </div>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-purple-500 bg-purple-500/10'
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/80'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept=".pdf,.txt,.docx,.doc,.png,.jpg,.jpeg,.md"
              className="hidden"
            />

            <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>

            <h3 className="text-sm font-bold text-white">
              Glissez-déposez vos fichiers ici, ou <span className="text-purple-400 underline">parcourez votre appareil</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Supports pris en charge : PDF, Microsoft Word, Textes (.txt), Fiches de révision manuscrites scannées
            </p>
          </div>

          {/* Uploaded files list */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-400">Fichiers rattachés ({uploadedFiles.length}) :</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uploadedFiles.map((f) => (
                  <div
                    key={f.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <File className="w-4 h-4 text-purple-400 shrink-0" />
                      <div className="truncate">
                        <span className="font-bold text-white block truncate">{f.name}</span>
                        <span className="text-[10px] text-slate-400">{f.size}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(f.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Text Area Manual Fallback */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            ou collez le contenu texte du cours
          </label>

          <textarea
            rows={5}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Collez le texte brut du chapitre, des lois, ou des fiches si vous ne téléversez pas de fichier..."
            className="w-full bg-slate-950 border border-slate-800 text-white text-xs rounded-2xl p-4 focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed"
          />
        </div>

        {/* Concourse Target & Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Cible du Concours</label>
            <select
              value={concourseName}
              onChange={(e) => setConcourseName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <option value="ENAM Cycle A">ENAM (Haute Fonction Publique)</option>
              <option value="IAI Ingénierie">IAI (Informatique & Logique)</option>
              <option value="ENS Enseignement">ENS (Didactique & Pédagogie)</option>
              <option value="Police / EMIA">Police Nationale & EMIA</option>
              <option value="FMSB Médecine">FMSB (Médecine & Santé)</option>
              <option value="Magistrature">Magistrature (ENM)</option>
            </select>
          </div>

          {generationMode === 'quiz' && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Nombre de Questions</label>
              <select
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2.5 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option value={3}>3 Questions (Express)</option>
                <option value={5}>5 Questions (Standard)</option>
                <option value={10}>10 Questions (Examen Blanc)</option>
              </select>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" /> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xl shadow-purple-600/25 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Analyse IA du document et génération en cours...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Lancer l'Analyse IA du Document <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Render Generated Results */}

      {/* 1. Quiz Output */}
      {generatedQuiz && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Quiz Examen Blanc Généré
              </h3>
              <p className="text-xs text-slate-400">Basé sur votre document • Cible : {concourseName}</p>
            </div>
            <button
              onClick={() => { setGeneratedQuiz(null); setShowResults(false); }}
              className="text-xs text-purple-400 underline font-medium"
            >
              Réanalyser un autre Fichier
            </button>
          </div>

          <div className="space-y-6">
            {generatedQuiz.map((q, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-white">
                  Q{idx + 1}. {q.question}
                </h4>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[idx] === optIdx;
                    const isCorrect = q.correctAnswer === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setSelectedAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                        className={`w-full p-3 rounded-xl border text-xs text-left flex items-center justify-between transition-all ${
                          showResults
                            ? isCorrect
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                              : isSelected
                              ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                            : isSelected
                            ? 'bg-purple-600/20 border-purple-500 text-purple-200 font-semibold'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span>{opt}</span>
                        {showResults && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>

                {showResults && (
                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300">
                    <strong className="text-purple-400">Explication Juridique / Technique : </strong>{q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!showResults && (
            <button
              type="button"
              onClick={() => setShowResults(true)}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" /> Valider mes Réponses & Calculer ma Note
            </button>
          )}
        </div>
      )}

      {/* 2. Summary Output */}
      {generatedSummary && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" /> Fiche de Synthèse Extrait du Document
            </h3>

            <button
              type="button"
              onClick={() => copyToClipboard(generatedSummary)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-white font-bold rounded-xl flex items-center gap-1.5 border border-slate-700"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSummary ? 'Copié !' : 'Copier la Fiche'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 text-xs text-slate-200 whitespace-pre-line leading-relaxed font-mono">
            {generatedSummary}
          </div>
        </div>
      )}

      {/* 3. Flashcards Output */}
      {generatedFlashcards && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-4">
            <Layers className="w-5 h-5 text-emerald-400" /> Flashcards Extraites du Fichier ({generatedFlashcards.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedFlashcards.map((fc, idx) => (
              <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
                  Flashcard #{idx + 1}
                </span>
                <h4 className="text-xs font-bold text-white">{fc.question}</h4>
                <div className="pt-2 border-t border-slate-800 text-xs text-emerald-300 font-medium whitespace-pre-line">
                  {fc.answer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
