import React, { useState, useEffect } from 'react';
import { PastPaper } from '../types';
import { FileText, Download, Eye, Search, Filter, CheckCircle2, BookOpen, Clock, Award, X, Play, Sparkles, Send, RefreshCw, ShieldAlert } from 'lucide-react';
import { createActivity, createWorkSubmission, fetchResources, fetchTutors, fetchWorkSubmissions, gradeAnswer, safeResourceBlobUrl } from '../services/api';
import { EmptyState, ErrorState } from './DataState';

interface PastPapersViewProps {
  activeConcourseId?: string;
}

export const PastPapersView: React.FC<PastPapersViewProps> = ({ activeConcourseId = 'enam-a' }) => {
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [selectedConcourse, setSelectedConcourse] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaper, setSelectedPaper] = useState<PastPaper | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const [examPaper, setExamPaper] = useState<PastPaper | null>(null);
  const [candidateResponse, setCandidateResponse] = useState('');
  const [examTimer, setExamTimer] = useState(900);
  const [isExamRunning, setIsExamRunning] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
    evaluationToken: string;
  } | null>(null);
  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const [tutors, setTutors] = useState<any[]>([]);
  const [myWork, setMyWork] = useState<any[]>([]);
  const [selectedTutor, setSelectedTutor] = useState('');
  const [submissionNotice, setSubmissionNotice] = useState('');
  const [selectedCorrection, setSelectedCorrection] = useState<any | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadPapers() {
      try {
        const [resList, tutorList, workList] = await Promise.all([fetchResources(), fetchTutors(), fetchWorkSubmissions()]);
        setTutors(tutorList); setMyWork(workList);
        if (Array.isArray(resList)) {
          setPapers(resList.filter((r: any) => r.type === 'pdf').map((r: any) => ({
            id: String(r.id),
            title: r.title,
            concourse: r.concourse_name || r.metadata?.concourse || 'Non renseigné',
            session: r.metadata?.session || '',
            year: Number(r.metadata?.year || 0),
            subject: r.metadata?.subject || r.title,
            duration: r.metadata?.duration || 'Non renseignée',
            durationMinutes: r.metadata?.durationMinutes || null,
            coefficient: Number(r.metadata?.coefficient || 0),
            questionsCount: Number(r.metadata?.questionsCount || 0),
            pdfUrl: r.url || undefined,
            solutionAvailable: Boolean(r.metadata?.correctionText),
            contentPreview: r.metadata?.contentPreview || '',
            officialCorrectionText: r.metadata?.correctionText || '',
            type: r.type || 'annale'
          })));
        }
      } catch (err) { setError(err instanceof Error ? err.message : 'Impossible de charger les annales.'); }
    }
    loadPapers();
  }, []);

  useEffect(() => {
    let interval: any = null;
    if (isExamRunning && examTimer > 0) {
      interval = setInterval(() => {
        setExamTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isExamRunning, examTimer]);

  const filteredPapers = papers.filter((paper) => {
    const matchesConcourse = selectedConcourse === 'all' || paper.concourse.toLowerCase().includes(selectedConcourse.toLowerCase());
    const matchesSearch = paper.title.toLowerCase().includes(searchQuery.toLowerCase()) || paper.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesConcourse && matchesSearch;
  });

  const handleDownload = (paper: PastPaper) => {
    if (!paper.pdfUrl) { setError('Aucun fichier n’est associé à cette ressource.'); return; }
    const safeUrl = safeResourceBlobUrl(paper.pdfUrl);
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
  };

  const submitToTeacher = async () => {
    if (!examPaper || !selectedTutor || candidateResponse.trim().length < 10) return;
    setIsSubmittingExam(true); setError('');
    try {
      const created = await createWorkSubmission({
        title: examPaper.title, question: examPaper.contentPreview || examPaper.title,
        answer: candidateResponse, rubric: examPaper.officialCorrectionText || '',
        teacherId: selectedTutor, concourseId: activeConcourseId, resourceId: examPaper.id,
        evaluationMode: 'written', evaluationToken: examResult?.evaluationToken || '',
      });
      setMyWork((current) => [created, ...current]);
      setSubmissionNotice('Copie transmise au professeur. Sa note apparaîtra dans vos notifications après correction.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Transmission impossible.'); }
    finally { setIsSubmittingExam(false); }
  };

  const startExamMode = (paper: PastPaper) => {
    setExamPaper(paper);
    setCandidateResponse('');
    setExamTimer(Number((paper as any).durationMinutes || 0) * 60);
    setIsExamRunning(true);
    setExamResult(null);
  };

  const handleGradingExam = async () => {
    if (!examPaper || !candidateResponse.trim()) return;
    setIsSubmittingExam(true);
    setError('');
    try {
      const result = await gradeAnswer({ question: examPaper.contentPreview || examPaper.title, candidateAnswer: candidateResponse, rubric: examPaper.officialCorrectionText || '' });
      setIsSubmittingExam(false);
      setIsExamRunning(false);
      setExamResult({
        score: Number(result.score), feedback: result.detailedFeedback || '', strengths: result.strengths || [], improvements: result.improvements || [],
        evaluationToken: result.evaluationToken || '',
      });
      await createActivity({ activityType: 'exam', title: examPaper.title, concourseId: activeConcourseId, score: Number(result.score), total: Number(result.maxScore || 20), details: { resourceId: examPaper.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La correction est indisponible.');
    } finally { setIsSubmittingExam(false); }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-600" /> Anciennes Épreuves & Annales Corrigées
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Ressources publiées par les enseignants, avec lien de document et correction lorsqu’elle existe.
          </p>
        </div>
        {downloadSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {downloadSuccess}
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="pc-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par sujet, mot-clé, matière..."
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {['all', ...Array.from(new Set(papers.map((paper) => paper.concourse)))].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedConcourse(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedConcourse === cat ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200'}`}
            >
              {cat === 'all' ? 'Tous les concours' : cat}
            </button>
          ))}
        </div>
      </div>

      {myWork.length > 0 && <section className="pc-card p-5 space-y-3">
        <div><h2 className="text-sm font-black text-slate-900">Mes copies soumises</h2><p className="text-[11px] text-slate-500">La note locale est formative ; la correction du professeur fait foi dans cet espace pédagogique.</p></div>
        <div className="grid md:grid-cols-2 gap-3">{myWork.map((item) => <article key={item.id} className="rounded-xl border bg-slate-50 p-4">
          <div className="flex justify-between gap-3"><h3 className="text-xs font-bold">{item.title}</h3><span className={`text-[10px] font-bold ${item.status === 'reviewed' ? 'text-emerald-700' : 'text-amber-700'}`}>{item.status === 'reviewed' ? 'Corrigée' : 'En attente du professeur'}</span></div>
          <div className="mt-3 flex gap-4 text-xs"><span>Note locale : <strong>{item.local_evaluation?.score ?? '—'}/20</strong></span><span>Professeur : <strong>{item.teacher_score ?? '—'}/20</strong></span></div>
          {item.teacher_feedback && <p className="mt-3 rounded-lg bg-white border p-3 text-xs text-slate-600"><strong>Appréciation :</strong> {item.teacher_feedback}</p>}
          <button onClick={() => setSelectedCorrection(item)} className="mt-3 text-[10px] font-bold text-blue-700 inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {item.status === 'reviewed' ? 'Consulter la correction complète' : 'Consulter la copie transmise'}</button>
        </article>)}</div>
      </section>}

      {/* Papers Grid */}
      {filteredPapers.length === 0 && <EmptyState title="Aucune annale publiée" description="Aucun document réel ne correspond à ce concours ou à votre recherche." />}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPapers.map((paper) => (
          <div key={paper.id} className="pc-card p-5 flex flex-col justify-between space-y-4 pc-transition">
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                  {paper.concourse} ({paper.year})
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {paper.duration}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 leading-snug">{paper.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{paper.contentPreview}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Award className="w-4 h-4 text-amber-500" /> Coeff: <strong className="text-slate-700">{paper.coefficient}</strong>
                {paper.solutionAvailable && (
                  <span className="text-emerald-700 font-medium text-[11px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Corrigé Type
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => startExamMode(paper)} className="green-gradient text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-md shadow-emerald-600/20 transition-all hover:opacity-90">
                  <Play className="w-3.5 h-3.5" /> Passer l'Examen
                </button>
                <button onClick={() => setSelectedPaper(paper)} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border border-slate-200" title="Consulter sujet & corrigé">
                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                </button>
                <button onClick={() => handleDownload(paper)} className="bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded-lg text-xs" title="Ouvrir l'épreuve (PDF)">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reader Modal */}
      {selectedCorrection && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm grid place-items-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-5 border-b flex items-start justify-between gap-4"><div><span className={`text-[10px] font-bold px-2 py-1 rounded-full ${selectedCorrection.status === 'reviewed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedCorrection.status === 'reviewed' ? 'Correction rendue' : 'En attente du professeur'}</span><h2 className="font-black text-lg mt-2">{selectedCorrection.title}</h2><p className="text-[11px] text-slate-500">Professeur : {selectedCorrection.teacher_name || 'Non assigné'} • envoyée le {new Date(selectedCorrection.created_at).toLocaleString('fr-FR')}</p></div><button onClick={() => setSelectedCorrection(null)} className="p-2 rounded-xl bg-slate-100"><X className="w-4 h-4" /></button></div>
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {selectedCorrection.status === 'reviewed' ? <div className="grid sm:grid-cols-[150px_1fr] gap-4"><div className="rounded-2xl bg-emerald-600 text-white p-5 text-center"><div className="text-4xl font-black">{selectedCorrection.teacher_score}<span className="text-lg">/20</span></div><div className="text-[10px] mt-1 text-emerald-100">Note du professeur</div></div><div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4"><div className="text-[10px] font-black uppercase text-emerald-700">Appréciation du jury pédagogique</div><p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap leading-relaxed">{selectedCorrection.teacher_feedback}</p></div></div> : <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-800">La copie a bien été reçue. Vous recevrez une notification dès que le professeur aura envoyé sa note et ses remarques.</div>}
              <div className="rounded-2xl border p-4"><div className="text-[10px] font-black uppercase text-slate-400 mb-2">Votre copie</div><p className="text-xs whitespace-pre-wrap leading-relaxed text-slate-700 max-h-64 overflow-y-auto">{selectedCorrection.answer}</p></div>
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4"><div className="text-[10px] font-black uppercase text-blue-700 mb-2">Évaluation formative locale</div><p className="text-xs text-slate-700">Note indicative : <strong>{selectedCorrection.local_evaluation?.score ?? '—'}/20</strong></p>{selectedCorrection.local_evaluation?.detailedFeedback && <p className="text-xs text-slate-600 mt-2">{selectedCorrection.local_evaluation.detailedFeedback}</p>}</div>
            </div>
          </div>
        </div>
      )}

      {selectedPaper && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 sm:p-6 bg-white border-b border-slate-200 flex justify-between items-start gap-4">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  {selectedPaper.concourse} - {selectedPaper.year}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-1">{selectedPaper.title}</h2>
              </div>
              <button onClick={() => setSelectedPaper(null)} className="text-slate-400 hover:text-slate-900 p-1 rounded-lg bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-600 leading-relaxed font-sans">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-emerald-700 mb-1 flex items-center gap-2 text-sm">
                  <BookOpen className="w-4 h-4" /> Énoncé enregistré
                </h4>
                <p className="text-slate-800">{selectedPaper.contentPreview}</p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-emerald-200 text-emerald-800 font-mono text-[11px] whitespace-pre-line leading-loose">
                <div className="text-emerald-700 font-bold font-sans text-xs mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Corrigé et barème enregistrés
                </div>
                {selectedPaper.officialCorrectionText}
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-between items-center gap-3">
              <button onClick={() => { const p = selectedPaper; setSelectedPaper(null); startExamMode(p); }} className="green-gradient text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 hover:opacity-90">
                <Play className="w-4 h-4" /> Lancer l'Épreuve en Mode Examen
              </button>
              <button onClick={() => handleDownload(selectedPaper)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2">
                <Download className="w-4 h-4" /> PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Exam Simulator Modal */}
      {examPaper && (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="bg-white p-4 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Mode Examen Blanc Chronométré - {examPaper.concourse}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">{examPaper.title}</h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-slate-100 px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-2 text-amber-600 font-mono font-bold text-sm">
                  <Clock className="w-4 h-4 animate-pulse" />
                  <span>{formatTime(examTimer)}</span>
                </div>
                <button onClick={() => setExamPaper(null)} className="p-1.5 text-slate-400 hover:text-slate-900 bg-slate-100 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Sujet enregistré :
                </h4>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{examPaper.contentPreview}</p>
              </div>

              {!examResult ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <label className="font-bold text-slate-700">Votre Composition / Réponse :</label>
                    <span>{candidateResponse.trim().split(/\s+/).filter(Boolean).length} mots</span>
                  </div>
                  <textarea
                    rows={10}
                    value={candidateResponse}
                    onChange={(e) => setCandidateResponse(e.target.value)}
                    placeholder="Saisissez votre dissertation, plan binaire, ou réponse rédigée ici (Introduction, Annonce de plan, I. A/B, II. A/B, Conclusion)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none custom-scrollbar font-sans leading-relaxed"
                  />
                </div>
              ) : (
                <div className="bg-slate-50 p-6 rounded-2xl border border-emerald-200 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-xl">{examResult.score}/20</div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Résultat de l’évaluation formative</h3>
                        <span className="text-[11px] text-emerald-600 font-semibold">Barème local explicable · à faire confirmer par un professeur</span>
                      </div>
                    </div>

                    <button onClick={() => { setCandidateResponse(''); setExamResult(null); setExamTimer(900); setIsExamRunning(true); }} className="text-xs text-slate-500 hover:text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" /> Recommencer
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">"{examResult.feedback}"</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-2">
                      <h5 className="font-bold text-emerald-700 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Points Forts :</h5>
                      <ul className="space-y-1 text-slate-600 list-disc list-inside">{examResult.strengths.map((s, idx) => <li key={idx}>{s}</li>)}</ul>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-2">
                      <h5 className="font-bold text-amber-700 flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Axes d'Amélioration :</h5>
                      <ul className="space-y-1 text-slate-600 list-disc list-inside">{examResult.improvements.map((imp, idx) => <li key={idx}>{imp}</li>)}</ul>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                    <h5 className="font-bold text-emerald-700 text-xs">Corrigé de référence enregistré :</h5>
                    <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed font-mono text-[11px]">{examPaper.officialCorrectionText}</p>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
                    <h5 className="font-bold text-blue-900 text-xs">Faire confirmer la correction par un professeur</h5>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select value={selectedTutor} onChange={(event) => setSelectedTutor(event.target.value)} className="flex-1 border rounded-xl bg-white px-3 py-2 text-xs">
                        <option value="">Choisir un professeur</option>
                        {tutors.map((tutor) => <option key={tutor.id} value={tutor.id}>{`${tutor.first_name || ''} ${tutor.last_name || ''}`.trim() || tutor.email}</option>)}
                      </select>
                      <button onClick={submitToTeacher} disabled={!selectedTutor || isSubmittingExam} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Soumettre la copie</button>
                    </div>
                    {submissionNotice && <p className="text-xs font-semibold text-blue-800">{submissionNotice}</p>}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-between items-center gap-4">
              <button onClick={() => setExamPaper(null)} className="text-xs text-slate-500 hover:text-slate-900 px-4 py-2">Fermer l'examen</button>

              {!examResult && (
                <button onClick={handleGradingExam} disabled={candidateResponse.trim().length < 10 || isSubmittingExam} className="green-gradient text-white font-bold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-50 hover:opacity-90">
                  {isSubmittingExam ? (<><RefreshCw className="w-4 h-4 animate-spin" /> Correction en cours...</>) : (<><Send className="w-4 h-4" /> Obtenir la note formative</>)}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
