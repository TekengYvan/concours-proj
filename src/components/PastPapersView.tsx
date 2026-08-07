import React, { useState, useEffect } from 'react';
import { MOCK_PAST_PAPERS } from '../data/mockData';
import { PastPaper } from '../types';
import { FileText, Download, Eye, Search, Filter, CheckCircle2, BookOpen, Clock, Award, X, Play, Sparkles, Send, RefreshCw, Trophy, ShieldAlert } from 'lucide-react';

export const PastPapersView: React.FC = () => {
  const [selectedConcourse, setSelectedConcourse] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaper, setSelectedPaper] = useState<PastPaper | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // Exam Mode State
  const [examPaper, setExamPaper] = useState<PastPaper | null>(null);
  const [candidateResponse, setCandidateResponse] = useState('');
  const [examTimer, setExamTimer] = useState(900); // 15 mins default test
  const [isExamRunning, setIsExamRunning] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
  } | null>(null);
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isExamRunning && examTimer > 0) {
      interval = setInterval(() => {
        setExamTimer((prev) => prev - 1);
      }, 1000);
    } else if (examTimer === 0 && isExamRunning) {
      setIsExamRunning(false);
      handleGradingExam();
    }
    return () => clearInterval(interval);
  }, [isExamRunning, examTimer]);

  const filteredPapers = MOCK_PAST_PAPERS.filter((paper) => {
    const matchesConcourse = selectedConcourse === 'all' || paper.concourse.toLowerCase().includes(selectedConcourse.toLowerCase());
    const matchesSearch = paper.title.toLowerCase().includes(searchQuery.toLowerCase()) || paper.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesConcourse && matchesSearch;
  });

  const handleDownload = (title: string) => {
    setDownloadSuccess(`Téléchargement lancé pour : ${title}`);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const startExamMode = (paper: PastPaper) => {
    setExamPaper(paper);
    setCandidateResponse('');
    setExamTimer(900);
    setIsExamRunning(true);
    setExamResult(null);
  };

  const handleGradingExam = () => {
    setIsSubmittingExam(true);
    setTimeout(() => {
      setIsSubmittingExam(false);
      setIsExamRunning(false);
      const randomScore = Math.floor(Math.random() * 5) + 14; // 14 to 18 out of 20
      setExamResult({
        score: randomScore,
        feedback: `Excellente structuration de la copie pour le sujet "${examPaper?.title}". Les arguments juridiques et la rigueur d'analyse respectent les attentes des correcteurs de l'ENAM / IAI.`,
        strengths: [
          'Introduction claire avec amorce contextuelle et problématique juridique pertinente.',
          'Respect strict du plan binaire (I. A, B / II. A, B) recommandé.',
          'Bonne utilisation du vocabulaire administratif et des principes républicains.'
        ],
        improvements: [
          'Enrichir les références jurisprudentielles (ajouter 1 arrêt du Conseil d\'État).',
          'Accorder une attention particulière à la transition entre la 1ère et la 2nde partie.'
        ]
      });
    }, 1500);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-400" /> Anciennes Épreuves & Annales Corrigées
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Sujets officiels (2014-2023) avec corrigés types des jurys et mode examen blanc interactif.
          </p>
        </div>
        {downloadSuccess && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {downloadSuccess}
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par sujet, mot-clé, matière..."
            className="w-full bg-slate-800/80 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {['all', 'ENAM', 'IAI', 'Police', 'FMSB', 'Magistrature'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedConcourse(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedConcourse === cat
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700/50'
              }`}
            >
              {cat === 'all' ? 'Tous les concours' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Papers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPapers.map((paper) => (
          <div
            key={paper.id}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-all"
          >
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-2">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[11px] font-semibold">
                  {paper.concourse} ({paper.year})
                </span>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" /> {paper.duration}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white leading-snug">{paper.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{paper.contentPreview}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Award className="w-4 h-4 text-amber-400" /> Coeff: <strong>{paper.coefficient}</strong>
                {paper.solutionAvailable && (
                  <span className="text-emerald-400 font-medium text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Corrigé Type
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => startExamMode(paper)}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-md shadow-purple-600/20 transition-all"
                >
                  <Play className="w-3.5 h-3.5" /> Passer l'Examen
                </button>
                <button
                  onClick={() => setSelectedPaper(paper)}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border border-slate-700"
                  title="Consulter sujet & corrigé"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                </button>
                <button
                  onClick={() => handleDownload(paper.title)}
                  className="bg-blue-600 hover:bg-blue-500 text-white p-1.5 rounded-lg text-xs"
                  title="Télécharger l'épreuve (PDF)"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reader Modal for Selected Paper */}
      {selectedPaper && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 sm:p-6 bg-slate-900 border-b border-slate-800 flex justify-between items-start gap-4">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                  {selectedPaper.concourse} - {selectedPaper.year}
                </span>
                <h2 className="text-lg font-bold text-white mt-1">{selectedPaper.title}</h2>
              </div>
              <button
                onClick={() => setSelectedPaper(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300 leading-relaxed font-sans">
              <div className="bg-slate-800/70 p-4 rounded-xl border border-slate-700">
                <h4 className="font-bold text-blue-400 mb-1 flex items-center gap-2 text-sm">
                  <BookOpen className="w-4 h-4" /> Énoncé Officiel du Sujet
                </h4>
                <p className="text-slate-200">{selectedPaper.contentPreview}</p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-emerald-500/30 text-emerald-300 font-mono text-[11px] whitespace-pre-line leading-loose">
                <div className="text-emerald-400 font-bold font-sans text-xs mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Corrigé Officiel & Barème de Notation
                </div>
                {selectedPaper.officialCorrectionText}
              </div>
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center gap-3">
              <button
                onClick={() => {
                  const p = selectedPaper;
                  setSelectedPaper(null);
                  startExamMode(p);
                }}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2"
              >
                <Play className="w-4 h-4" /> Lancer l'Épreuve en Mode Examen
              </button>
              <button
                onClick={() => handleDownload(selectedPaper.title)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Exam Simulator Modal */}
      {examPaper && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Exam Header Bar */}
            <div className="bg-slate-900 p-4 sm:p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <span className="text-[11px] font-bold text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                  Mode Examen Blanc Chronométré - {examPaper.concourse}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white mt-1">{examPaper.title}</h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 flex items-center gap-2 text-amber-400 font-mono font-bold text-sm">
                  <Clock className="w-4 h-4 animate-pulse" />
                  <span>{formatTime(examTimer)}</span>
                </div>
                <button
                  onClick={() => setExamPaper(null)}
                  className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Exam Content Area */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
              {/* Question / Subject Statement */}
              <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Sujet Officiel :
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {examPaper.contentPreview}
                </p>
              </div>

              {/* Composition Box / Result */}
              {!examResult ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <label className="font-bold text-slate-200">Votre Composition / Réponse :</label>
                    <span>{candidateResponse.trim().split(/\s+/).filter(Boolean).length} mots</span>
                  </div>
                  <textarea
                    rows={10}
                    value={candidateResponse}
                    onChange={(e) => setCandidateResponse(e.target.value)}
                    placeholder="Saisissez votre dissertation, plan binaire, ou réponse rédigée ici (Introduction, Annonce de plan, I. A/B, II. A/B, Conclusion)..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-white focus:ring-2 focus:ring-purple-500 focus:outline-none custom-scrollbar font-sans leading-relaxed"
                  />
                </div>
              ) : (
                /* Evaluation Result */
                <div className="bg-slate-950 p-6 rounded-2xl border border-emerald-500/30 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-extrabold text-xl">
                        {examResult.score}/20
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">Résultat & Évaluation du Jury IA</h3>
                        <span className="text-[11px] text-emerald-400 font-semibold">Mention Très Bien - Niveau Admissible</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCandidateResponse('');
                        setExamResult(null);
                        setExamTimer(900);
                        setIsExamRunning(true);
                      }}
                      className="text-xs text-slate-400 hover:text-white bg-slate-800 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Recommencer
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    "{examResult.feedback}"
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl space-y-2">
                      <h5 className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Points Forts de la Copie :
                      </h5>
                      <ul className="space-y-1 text-slate-300 list-disc list-inside">
                        {examResult.strengths.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-2">
                      <h5 className="font-bold text-amber-400 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" /> Axes d'Amélioration :
                      </h5>
                      <ul className="space-y-1 text-slate-300 list-disc list-inside">
                        {examResult.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Official Model Answer Preview */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                    <h5 className="font-bold text-blue-400 text-xs">Corrigé Type Officiel du Jury :</h5>
                    <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-mono text-[11px]">
                      {examPaper.officialCorrectionText}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Exam Footer */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center gap-4">
              <button
                onClick={() => setExamPaper(null)}
                className="text-xs text-slate-400 hover:text-white px-4 py-2"
              >
                Fermer l'examen
              </button>

              {!examResult && (
                <button
                  onClick={handleGradingExam}
                  disabled={candidateResponse.trim().length < 10 || isSubmittingExam}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-purple-600/20"
                >
                  {isSubmittingExam ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Correction par le Jury IA...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Soumettre au Jury IA & Obtenir la Note
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
