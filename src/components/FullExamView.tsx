import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ExamBlanc, ExamEpreuve, ExamOralQuestion } from '../types';
import { ConcourseSelector } from './ConcourseSelector';
import {
  Award, ClipboardList, Clock, Lock, CheckCircle2, XCircle, ArrowRight, ArrowLeft,
  RotateCcw, Sparkles, Mic, MicOff, Video, VideoOff, FileText, Send, GraduationCap,
  AlertCircle, BookOpenCheck, ShieldCheck, MessageSquareQuote, Brain, BarChart3,
  Lightbulb, RefreshCw, Code2, ExternalLink, ListChecks
} from 'lucide-react';
import { createActivity, createWorkSubmission, evalOralJury, fetchContent, fetchTutors, gradeAnswer, saveProgress } from '../services/api';
import { mapExam } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';
import { useSpeechTranscription } from '../hooks/useSpeechTranscription';

interface FullExamViewProps {
  activeConcourseId?: string;
  enrolledConcoursIds?: string[];
  onConcourseChange?: (concourseId: string) => void;
  onExamLockChange?: (locked: boolean) => void;
}

interface EpreuveResult {
  epreuveId: string;
  note: number | null; // null when no real correction service is available
  percentage: number | null;
  responses: Record<number, number>; // qcm: questionId -> optionIdx
  essayText: string; // dissertation/cas pratique typed answer
  coefficients: number;
}

interface OralResult {
  note: number | null;
  percentage: number | null;
  answers: Record<number, string>; // questionId -> typed oral answer
}

export const FullExamView: React.FC<FullExamViewProps> = ({
  activeConcourseId = '',
  enrolledConcoursIds = [],
  onConcourseChange,
  onExamLockChange,
}) => {
  const [exam, setExam] = useState<(ExamBlanc & { contentId?: number }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  // Phases: 'setup' -> one index per epreuve -> 'oral' -> 'recap'
  const [phase, setPhase] = useState<'setup' | 'epreuve' | 'between' | 'oral' | 'recap'>('setup');
  const [epreuveIndex, setEpreuveIndex] = useState(0);
  const [oralQuestionIndex, setOralQuestionIndex] = useState(0);

  useEffect(() => {
    if (phase !== 'setup') return;
    setLoading(true); setDataError('');
    fetchContent('exam', activeConcourseId).then((items) => {
      setExam(items.length ? mapExam(items[0]) as ExamBlanc & { contentId?: number } : null);
    }).catch((err) => setDataError(err.message)).finally(() => setLoading(false));
  }, [activeConcourseId, phase]);

  // Lock flag
  const [isLocked, setIsLocked] = useState(false);
  const applyLock = useCallback((locked: boolean) => {
    setIsLocked(locked);
    if (onExamLockChange) onExamLockChange(locked);
  }, [onExamLockChange]);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // QCM answers for current epreuve
  const [qcmAnswers, setQcmAnswers] = useState<Record<number, number>>({});
  // Essay typed answer for current epreuve
  const [essayText, setEssayText] = useState('');
  // Cumulative results
  const [epreuveResults, setEpreuveResults] = useState<EpreuveResult[]>([]);
  // Oral answers typed
  const [oralAnswers, setOralAnswers] = useState<Record<number, string>>({});
  // Oral result
  const [oralResult, setOralResult] = useState<OralResult | null>(null);

// QCM navigator state: current question index for the active QCM épreuve
  const [qcmQuestionIndex, setQcmQuestionIndex] = useState(0);

  // Oral camera/AI state
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [streamGranted, setStreamGranted] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [oralMeters, setOralMeters] = useState({
    clarity: 0,
    relevance: 0,
    posture: 0,
    coachTip: '',
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraWarmup, setCameraWarmup] = useState(false);
  const speech = useSpeechTranscription('fr-FR');
  const isMicOn = speech.isListening;
  const [tutors, setTutors] = useState<any[]>([]);
  const [selectedTutor, setSelectedTutor] = useState('');
  const [teacherSubmission, setTeacherSubmission] = useState<any>(null);
  const [isSendingToTeacher, setIsSendingToTeacher] = useState(false);
  const [examActivityId, setExamActivityId] = useState<number | null>(null);
  const examActivityPromise = useRef<Promise<any> | null>(null);

  useEffect(() => {
    fetchTutors().then(setTutors).catch(() => setTutors([]));
  }, []);

  const currentEpreuve: ExamEpreuve | undefined = exam?.epreuves[epreuveIndex];
  const isLastEpreuve = Boolean(exam && epreuveIndex === exam.epreuves.length - 1);
  const oralQuestions: ExamOralQuestion[] = exam?.oral?.questions || [];
  const activeOralQuestion = oralQuestions[oralQuestionIndex];
  const qcmQuestions = currentEpreuve?.type === 'qcm' ? (currentEpreuve.questions || []) : [];
  const currentQcmQuestion = qcmQuestions[qcmQuestionIndex];

  // Reset answers when moving to a new epreuve
  useEffect(() => {
    setQcmAnswers({});
    setEssayText(currentEpreuve?.type === 'code' ? currentEpreuve.starterCode || '' : '');
    setQcmQuestionIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [epreuveIndex, phase]);

  // Camera / mic permission when oral phase begins
  useEffect(() => {
    let mediaStream: MediaStream | null = null;
    if (phase === 'oral' && isCameraOn) {
      setCameraWarmup(true);
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          mediaStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setStreamGranted(true);
          setTimeout(() => setCameraWarmup(false), 600);
        })
        .catch((err) => {
          console.warn('Camera/Mic permission not granted for oral exam.', err);
          setStreamGranted(false);
          setCameraWarmup(false);
        });
    } else {
      setStreamGranted(false);
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'oral', isCameraOn, activeConcourseId]);

  // Timer effect
  useEffect(() => {
    if (!isTimerRunning) return;
    if (timeLeft <= 0 && phase === 'epreuve') {
      handleSubmitEpreuve();
      return;
    }
    if (timeLeft <= 0 && phase === 'oral') {
      handleSubmitOral();
      return;
    }
    const interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTimerRunning, timeLeft, phase]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const epreuveTypeLabel = (epreuve: ExamEpreuve) => ({
    qcm: 'QCM à choix unique', dissertation: 'Dissertation', cas_pratique: 'Cas pratique',
    questions_courtes: 'Questions à réponses structurées', code: `Épreuve de code${epreuve.language ? ` — ${epreuve.language}` : ''}`,
  })[epreuve.type];

  const startExam = () => {
    if (!exam?.epreuves.length) return;
    setEpreuveIndex(0);
    setEpreuveResults([]);
    setOralAnswers({});
    setOralResult(null);
    setTeacherSubmission(null);
    setPhase('epreuve');
    setTimeLeft(exam.epreuves[0].durationMinutes * 60);
    setIsTimerRunning(true);
    applyLock(true);
  };

  const gradeQcmEpreuve = (ep: ExamEpreuve): number => {
    if (!ep.questions || ep.questions.length === 0) return 0;
    let correct = 0;
    ep.questions.forEach((q) => {
      if (qcmAnswers[q.id] === q.correctAnswer) correct += 1;
    });
    const pct = (correct / ep.questions.length) * 100;
    return Math.round((pct / 100) * 20 * 10) / 10;
  };

  const handleSubmitEpreuve = async () => {
    if (!currentEpreuve || !exam) return;
    let note: number | null = null;
    let percentage: number | null = null;
    if (currentEpreuve.type === 'qcm') {
      const qcmNote = gradeQcmEpreuve(currentEpreuve);
      note = qcmNote;
      percentage = Math.round((qcmNote / 20) * 100);
    } else {
      setIsEvaluating(true);
      try {
        const evaluation = await gradeAnswer({
          question: currentEpreuve.thesis || currentEpreuve.title,
          candidateAnswer: essayText,
          rubric: currentEpreuve.correction || '',
          evaluationMode: currentEpreuve.type === 'code' ? 'code' : 'written',
          language: currentEpreuve.language,
        });
        note = typeof evaluation.score === 'number' ? evaluation.score : null;
        percentage = note === null ? null : Math.round(note / (evaluation.maxScore || 20) * 100);
      } catch (err) {
        setDataError(err instanceof Error ? err.message : 'La copie n’a pas pu être corrigée.');
      } finally {
        setIsEvaluating(false);
      }
    }

    const result: EpreuveResult = {
      epreuveId: currentEpreuve.id,
      note,
      percentage,
      responses: qcmAnswers,
      essayText,
      coefficients: currentEpreuve.coefficient,
    };

    const newResults = [...epreuveResults, result];
    setEpreuveResults(newResults);
    setQcmAnswers({});
    setEssayText('');

    if (isLastEpreuve) {
      if (exam.oral) {
        setIsTimerRunning(false);
        setPhase('between');
      } else {
        setIsTimerRunning(false);
        setPhase('recap');
        applyLock(false);
      }
    } else {
      setEpreuveIndex((prev) => prev + 1);
      setTimeLeft(exam.epreuves[epreuveIndex + 1].durationMinutes * 60);
      setIsTimerRunning(true);
    }
  };

  // When reaching last epreuve submit, transition to oral start screen
  useEffect(() => {
    if (phase === 'between' && exam.oral) {
      setOralQuestionIndex(0);
      setPhase('oral');
      setTimeLeft(exam.oral.durationMinutes * 60);
      setIsTimerRunning(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleSubmitOral = async () => {
    if (!exam) return;
    speech.stop();
    setIsTimerRunning(false);
    const finalAnswers = activeOralQuestion
      ? { ...oralAnswers, [activeOralQuestion.id]: speech.transcript }
      : oralAnswers;
    let note: number | null = null;
    let percentage: number | null = null;
    try {
      setIsEvaluating(true);
      const evaluation = await evalOralJury({ concourse: exam.concourse, question: oralQuestions.map((q) => q.text).join('\n'), transcript: Object.values(finalAnswers).join('\n'), duration: String(exam.oral?.durationMinutes || 0) });
      const values = [evaluation.clarityScore, evaluation.relevanceScore, evaluation.structureScore ?? evaluation.postureScore].filter((v) => typeof v === 'number');
      percentage = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;
      note = percentage === null ? null : Math.round(percentage / 5 * 10) / 10;
      setOralMeters({ clarity: evaluation.clarityScore || 0, relevance: evaluation.relevanceScore || 0, posture: evaluation.structureScore ?? evaluation.postureScore ?? 0, coachTip: evaluation.coachTip || '' });
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'L’oral n’a pas pu être évalué.');
    } finally {
      setIsEvaluating(false);
    }

    setOralResult({
      note,
      percentage,
      answers: finalAnswers,
    });
    setOralAnswers(finalAnswers);
    setPhase('recap');
    applyLock(false);
  };

  const resetAll = () => {
    speech.stop();
    speech.setTranscript('');
    setIsTimerRunning(false);
    setPhase('setup');
    setEpreuveIndex(0);
    setEpreuveResults([]);
    setOralAnswers({});
    setOralResult(null);
    setTeacherSubmission(null);
    setExamActivityId(null);
    examActivityPromise.current = null;
    savedRecap.current = false;
    applyLock(false);
  };

  // Compute weighted average
  const computeFinalGrade = (): { score: number; percentage: number; passed: boolean; complete: boolean } => {
    if (!exam) return { score: 0, percentage: 0, passed: false, complete: false };
    let weightedSum = 0;
    let totalCoeff = 0;
    epreuveResults.forEach((r) => {
      if (r.note === null) return;
      weightedSum += r.note * r.coefficients;
      totalCoeff += r.coefficients;
    });
    if (oralResult && oralResult.note !== null && exam.oral) {
      weightedSum += oralResult.note * exam.oral.coefficient;
      totalCoeff += exam.oral.coefficient;
    }
    const score = totalCoeff > 0 ? weightedSum / totalCoeff : 0;
    const percentage = Math.round((score / 20) * 100);
    const complete = epreuveResults.length === exam.epreuves.length && epreuveResults.every((r) => r.note !== null) && (!exam.oral || oralResult?.note !== null);
    return { score: Math.round(score * 10) / 10, percentage, passed: complete && percentage >= exam.passingScore, complete };
  };

  const moveOralQuestion = (nextIndex: number) => {
    if (activeOralQuestion) {
      setOralAnswers((current) => ({ ...current, [activeOralQuestion.id]: speech.transcript }));
    }
    speech.stop();
    const target = oralQuestions[nextIndex];
    speech.setTranscript(target ? oralAnswers[target.id] || '' : '');
    setOralQuestionIndex(nextIndex);
  };

  const submitCompleteExamToTeacher = async () => {
    if (!exam || !selectedTutor || teacherSubmission) return;
    setIsSendingToTeacher(true);
    setDataError('');
    try {
      let recordedActivityId = examActivityId;
      if (!recordedActivityId && examActivityPromise.current) {
        const recorded = await examActivityPromise.current;
        recordedActivityId = Number(recorded.id);
        setExamActivityId(recordedActivityId);
      }
      if (!recordedActivityId) throw new Error('Le résultat de l’examen est encore en cours d’enregistrement. Réessayez dans un instant.');
      const question = exam.epreuves.map((ep, index) =>
        `ÉPREUVE ${index + 1} — ${ep.title}\n${ep.thesis || ep.questions?.map((q) => q.question).join('\n') || ep.subject}`
      ).concat(exam.oral ? [`ORAL — ${exam.oral.title}\n${exam.oral.questions.map((q) => q.text).join('\n')}`] : []).join('\n\n');
      const answer = exam.epreuves.map((ep, index) => {
        const result = epreuveResults.find((item) => item.epreuveId === ep.id);
        if (ep.type === 'qcm') {
          const choices = ep.questions?.map((q, qIndex) => {
            const choice = result?.responses?.[q.id];
            return `Q${qIndex + 1}: ${choice === undefined ? 'Sans réponse' : q.options[choice]}`;
          }).join('\n');
          return `COPIE ÉPREUVE ${index + 1}\n${choices || 'Sans réponse'}`;
        }
        return `COPIE ÉPREUVE ${index + 1}\n${result?.essayText || 'Sans réponse'}`;
      }).concat(exam.oral ? [`TRANSCRIPTION ORALE\n${exam.oral.questions.map((q) => `${q.text}\n${oralAnswers[q.id] || 'Sans réponse'}`).join('\n\n')}`] : []).join('\n\n');
      const rubric = exam.epreuves.map((ep) => `${ep.title}: ${ep.correction || ep.modelAnswer || ''}`).join('\n\n');
      const created = await createWorkSubmission({
        title: `${exam.title} — copie complète`, question, answer, rubric,
        teacherId: selectedTutor, concourseId: activeConcourseId, activityId: recordedActivityId,
      });
      setTeacherSubmission(created);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'La copie n’a pas pu être transmise au professeur.');
    } finally {
      setIsSendingToTeacher(false);
    }
  };

  const savedRecap = useRef(false);
  useEffect(() => {
    if (phase !== 'recap' || !exam || savedRecap.current) return;
    savedRecap.current = true;
    const final = computeFinalGrade();
    const activityRequest = createActivity({
      activityType: 'exam', title: exam.title, concourseId: activeConcourseId,
      score: final.complete ? final.score : null, total: final.complete ? 20 : null,
      details: { contentId: exam.contentId, epreuveResults, oralResult, complete: final.complete },
    });
    examActivityPromise.current = activityRequest;
    activityRequest.then((saved) => setExamActivityId(Number(saved.id))).catch((err) => setDataError(err.message));
    if (exam.contentId) {
      saveProgress({ contentId: exam.contentId, completed: true, score: final.complete ? final.percentage : null, progress: { epreuveResults, oralResult } }).catch(() => undefined);
    }
  }, [phase, exam]);

  const selectConcourse = (id: string) => {
    if (onConcourseChange) onConcourseChange(id);
    setPhase('setup');
    setEpreuveResults([]);
    setOralResult(null);
    setExamActivityId(null);
    examActivityPromise.current = null;
    savedRecap.current = false;
  };

  if (loading) return <LoadingState label="Chargement de l’examen publié…" />;
  if (dataError && !exam) return <ErrorState message={dataError} />;
  if (!exam) return <EmptyState title="Aucun examen complet publié" description="Aucune composition réelle n’est disponible pour ce concours." />;

  const totalEpreuves = exam.epreuves.length;
  const hasOral = !!exam.oral;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {dataError && <ErrorState message={dataError} />}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-emerald-600" /> Examen Blanc Complet
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Simulation publiée pour ce concours : {totalEpreuves} épreuves écrites{hasOral ? ' + oral' : ''}, avec durée et coefficient configurés par l’enseignant.
          </p>
        </div>
        {phase !== 'setup' && phase !== 'recap' && (
          <button
            onClick={resetAll}
            className="text-xs text-slate-500 hover:text-slate-800 bg-white border border-slate-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Quitter l'examen
          </button>
        )}
      </div>

      {/* ===== SETUP PHASE ===== */}
      {phase === 'setup' && (
        <>
          {onConcourseChange && (
            <ConcourseSelector
              enrolledConcoursIds={enrolledConcoursIds.length ? enrolledConcoursIds : [activeConcourseId]}
              activeConcourseId={activeConcourseId}
              onSelectConcourse={selectConcourse}
              label="Choisissez le concours pour l'examen blanc complet"
            />
          )}

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Examen Blanc — {exam.concourse}</span>
                <h2 className="text-lg font-extrabold text-slate-900">{exam.title}</h2>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{exam.description}</p>
            <div className={`rounded-xl border p-4 text-xs ${exam.officialStructure ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
              <div className="flex items-center gap-2 font-black mb-1"><ShieldCheck className="w-4 h-4" /> {exam.officialStructure ? 'Structure issue de l’arrêté officiel' : 'Structure de simulation alignée sur le programme'}</div>
              <p className="leading-relaxed">{exam.structureNotice}</p>
              {exam.sourceUrl && <a href={exam.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 font-bold underline">Vérifier l’arrêté source <ExternalLink className="w-3 h-3" /></a>}
            </div>

            {/* Composition overview */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 flex items-center gap-2 border-b border-slate-200">
                <BookOpenCheck className="w-4 h-4 text-emerald-600" /> Composition de l'épreuve ({totalEpreuves} épreuves écrites{hasOral ? ' + oral' : ''})
              </div>
              <div className="divide-y divide-slate-100">
                {exam.epreuves.map((ep, idx) => (
                  <div key={ep.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center justify-center border border-emerald-200 shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{ep.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {epreuveTypeLabel(ep)} • Coeff {ep.coefficient} • /{ep.totalPoints || 20}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" /> {ep.durationMinutes} min
                    </span>
                  </div>
                ))}
                {exam.oral && (
                  <div className="px-4 py-3 flex items-center justify-between gap-3 bg-purple-50/60">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center border border-purple-200 shrink-0">
                        <Mic className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{exam.oral.title}</p>
                        <p className="text-[11px] text-slate-400">Épreuve orale • Coeff {exam.oral.coefficient}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-purple-500" /> {exam.oral.durationMinutes} min
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-2">
              <p className="flex items-center gap-2"><Lock className="w-4 h-4 text-amber-500 shrink-0" /> Une fois lancé, la navigation est bloquée jusqu'à la fin de l'examen.</p>
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500 shrink-0" /> Chaque épreuve utilise la durée configurée dans le contenu publié.</p>
              <p className="flex items-center gap-2"><Award className="w-4 h-4 text-emerald-500 shrink-0" /> Seuil d'admissibilité : moyenne pondérée de {exam.passingScore}%.</p>
              <p className="flex items-center gap-2"><FileText className="w-4 h-4 text-purple-500 shrink-0" /> Dissertations et cas pratiques : rédaction directement sur la machine.</p>
            </div>

            <button
              onClick={startExam}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <Lock className="w-4 h-4" /> Lancer l'examen blanc complet
            </button>
          </div>
        </>
      )}

      {/* Progress indicator during active exam */}
      {phase === 'epreuve' && currentEpreuve && (
        <div className="space-y-6">
          {/* Epreuve header with timer */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
                  Épreuve {epreuveIndex + 1} sur {exam.epreuves.length} • Coeff {currentEpreuve.coefficient}
                </span>
                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">{currentEpreuve.title}</h2>
                <p className="text-xs text-slate-400">{currentEpreuve.subject} • {epreuveTypeLabel(currentEpreuve)} • notée sur {currentEpreuve.totalPoints || 20}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-slate-900 px-4 py-2 rounded-xl font-mono text-sm font-bold text-amber-400 flex items-center gap-2 border border-slate-700">
                  <Clock className="w-4 h-4 animate-pulse" /> {formatTime(timeLeft)}
                </div>
                <div className="bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Verrouillé
                </div>
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all duration-300" style={{ width: `${((epreuveIndex + 1) / (exam.epreuves.length + (hasOral ? 1 : 0))) * 100}%` }} />
            </div>
          </div>

          {/* Epreuve content card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            {(currentEpreuve.instructions?.length || currentEpreuve.sections?.length) && <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="rounded-xl border bg-slate-50 p-4">
                <h3 className="text-xs font-black flex items-center gap-2 mb-2"><ListChecks className="w-4 h-4 text-emerald-600" /> Consignes de composition</h3>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">{currentEpreuve.instructions?.map((instruction) => <li key={instruction}>{instruction}</li>)}</ul>
              </div>
              <div className="rounded-xl border bg-slate-50 p-4">
                <h3 className="text-xs font-black mb-2">Barème de l’épreuve</h3>
                <div className="space-y-2">{currentEpreuve.sections?.map((section) => <div key={section.title} className="flex justify-between gap-3 text-[11px]"><div><strong>{section.title}</strong><p className="text-slate-500">{section.description}</p></div><span className="font-black text-emerald-700 shrink-0">{section.points} pts</span></div>)}</div>
              </div>
            </div>}
            {currentEpreuve.type === 'qcm' && currentQcmQuestion ? (
              /* QCM mode — real exam style: one question at a time + question palette */
              <div className="space-y-5">
                {/* Question palette header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Question <strong className="text-slate-900">{qcmQuestionIndex + 1}</strong> / {qcmQuestions.length}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                      {currentEpreuve.subject}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-semibold">
                    {Object.keys(qcmAnswers).length} / {qcmQuestions.length} répondue(s)
                  </div>
                </div>

                {/* Question palette grid */}
                <div className="flex flex-wrap gap-2">
                  {qcmQuestions.map((q, i) => {
                    const answered = qcmAnswers[q.id] !== undefined;
                    const active = i === qcmQuestionIndex;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setQcmQuestionIndex(i)}
                        className={`w-9 h-9 rounded-lg text-xs font-bold flex items-center justify-center border transition-all ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-200'
                            : answered
                            ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                        }`}
                        title={`Question ${i + 1}${answered ? ' (répondue)' : ''}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>

                {/* Current question card */}
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
                  <p className="text-sm font-bold text-slate-900 leading-relaxed">
                    <span className="text-slate-400 font-semibold mr-1.5">Q{qcmQuestionIndex + 1}.</span>
                    {currentQcmQuestion.question}
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    {currentQcmQuestion.options.map((opt, optIdx) => {
                      const selected = qcmAnswers[currentQcmQuestion.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() =>
                            setQcmAnswers((prev) => ({ ...prev, [currentQcmQuestion.id]: optIdx }))
                          }
                          className={`text-left p-3 rounded-xl border text-xs font-medium transition-all ${
                            selected
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`inline-flex w-5 h-5 rounded-md items-center justify-center text-[10px] font-bold mr-2 ${
                              selected ? 'bg-white text-emerald-600' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {qcmAnswers[currentQcmQuestion.id] !== undefined && (
                    <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Réponse enregistrée
                    </div>
                  )}
                </div>

                {/* Prev / Next question navigation */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setQcmQuestionIndex((p) => Math.max(0, p - 1))}
                    disabled={qcmQuestionIndex === 0}
                    className="px-4 py-2 bg-slate-100 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" /> Précédent
                  </button>

                  <button
                    onClick={() => setQcmQuestionIndex((p) => Math.min(qcmQuestions.length - 1, p + 1))}
                    disabled={qcmQuestionIndex === qcmQuestions.length - 1}
                    className="px-4 py-2 bg-slate-100 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    Question suivante <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : currentEpreuve.type !== 'qcm' ? (
              /* Dissertation, cas pratique, réponses courtes ou code */
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-2 mb-1.5">
                    {currentEpreuve.type === 'code' ? <Code2 className="w-4 h-4" /> : <FileText className="w-4 h-4" />} Sujet de l'épreuve
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed">{currentEpreuve.thesis}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <label className="font-semibold text-slate-600">{currentEpreuve.type === 'code' ? `Votre code ${currentEpreuve.language || ''}` : 'Votre composition (rédigez directement ici)'} :</label>
                    <span>{currentEpreuve.type === 'code' ? `${essayText.split('\n').length} lignes` : `${essayText.trim().split(/\s+/).filter(Boolean).length} mots`}</span>
                  </div>
<textarea
                    rows={12}
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    placeholder={currentEpreuve.type === 'code' ? 'Écrivez votre solution ici…' : 'Introduction, annonce de plan, développement (I. A/B, II. A/B), conclusion…'}
                    spellCheck={currentEpreuve.type !== 'code'}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none leading-relaxed ${currentEpreuve.type === 'code' ? 'font-mono tabular-nums' : ''}`}
                  />
                </div>
              </div>
            ) : null}

            {/* Navigation / submit */}
            <div className="flex justify-between items-center pt-5 border-t border-slate-200 mt-6">
              <span className="text-[11px] text-slate-400">
                {currentEpreuve.type === 'qcm'
                  ? `${Object.keys(qcmAnswers).length}/${currentEpreuve.questions?.length || 0} question(s) répondu(e)s`
                  : currentEpreuve.type === 'code' ? `${essayText.split('\n').length} lignes de code` : `${essayText.trim().split(/\s+/).filter(Boolean).length} mots rédigés`}
              </span>
              <button
                onClick={handleSubmitEpreuve}
                disabled={isEvaluating || (currentEpreuve.type === 'qcm' ? Object.keys(qcmAnswers).length === 0 : essayText.trim().length < 10)}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 disabled:opacity-40 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {isEvaluating ? <>Correction en cours <RefreshCw className="w-4 h-4 animate-spin" /></> : isLastEpreuve && !hasOral ? (
                  <>Terminer et voir le résultat final <Award className="w-4 h-4" /></>
                ) : isLastEpreuve ? (
                  <>Soumettre et passer à l'oral <Mic className="w-4 h-4" /></>
                ) : (
                  <>Soumettre l'épreuve <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== ORAL PHASE ===== */}
      {phase === 'oral' && exam.oral && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wider">Épreuve orale</span>
                <h2 className="text-base font-extrabold text-slate-900 mt-0.5">{exam.oral.title}</h2>
                <p className="text-xs text-slate-400">Coeff {exam.oral.coefficient} • {oralQuestions.length} questions du jury</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-slate-900 px-4 py-2 rounded-xl font-mono text-sm font-bold text-amber-400 flex items-center gap-2 border border-slate-700">
                  <Clock className="w-4 h-4 animate-pulse" /> {formatTime(timeLeft)}
                </div>
                <div className="bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Verrouillé
                </div>
              </div>
            </div>
          </div>

<div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

            {/* Camera / AI analysis panel */}
            <div className="lg:col-span-3 space-y-4">
              {/* Live camera feed */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 aspect-[4/3]">
                {isCameraOn ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Camera warmup overlay */}
                    {cameraWarmup && (
                      <div className="absolute inset-0 bg-slate-900/70 flex flex-col items-center justify-center gap-2 text-white">
                        <div className="w-10 h-10 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-xs font-semibold">Activation de la caméra...</span>
                      </div>
                    )}
                    {/* Honest preview/transcription indicator */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      <span className={`w-2 h-2 rounded-full ${isMicOn ? 'bg-rose-500 animate-pulse' : 'bg-slate-400'}`} /> {isMicOn ? 'MICRO ACTIF' : 'APERÇU CAMÉRA'}
                    </div>
                    {/* Camera / mic controls */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <button
                        onClick={() => isMicOn ? speech.stop() : speech.start()}
                        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                          isMicOn ? 'bg-white/90 text-slate-900' : 'bg-rose-600 text-white border-rose-500'
                        }`}
                        title={isMicOn ? 'Mettre la transcription en pause' : 'Démarrer la transcription'}
                      >
                        {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setIsCameraOn((v) => !v)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                          isCameraOn ? 'bg-white/90 text-slate-900' : 'bg-rose-600 text-white border-rose-500'
                        }`}
                        title={isCameraOn ? 'Couper la caméra' : 'Activer la caméra'}
                      >
                        {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                    <VideoOff className="w-10 h-10" />
                    <span className="text-xs font-semibold">Caméra désactivée</span>
                    <button
                      onClick={() => setIsCameraOn(true)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-2"
                    >
                      <Video className="w-4 h-4" /> Activer la caméra
                    </button>
                  </div>
                )}
              </div>

              {/* Live AI feedback meters */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Brain className="w-4 h-4 text-purple-600" /> Dernière analyse du coach IA
                </div>
                {[
                  { label: "Clarté du discours", value: oralMeters.clarity, color: 'bg-purple-500' },
                  { label: "Pertinence du contenu", value: oralMeters.relevance, color: 'bg-emerald-500' },
                  { label: "Structure de la réponse", value: oralMeters.posture, color: 'bg-blue-500' },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span className="font-semibold">{m.label}</span>
                      <span className="font-bold">{m.value}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full ${m.color} transition-all duration-700`} style={{ width: `${m.value}%` }} />
                    </div>
                  </div>
                ))}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-[11px] text-slate-700 leading-relaxed flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                  <span><strong className="text-purple-700">Conseil du coach IA :</strong> {oralMeters.coachTip || 'Envoyez votre oral pour recevoir une analyse fondée sur la transcription.'}</span>
                </div>
              </div>
            </div>

            {/* Question + answer panel */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Question <strong className="text-slate-900">{oralQuestionIndex + 1}</strong> / {oralQuestions.length}</span>
                <span className="px-2.5 py-1 bg-purple-50 border border-purple-200 text-purple-700 font-semibold rounded-lg">
                  {oralQuestions[oralQuestionIndex]?.category || 'Question du jury'}
                </span>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                <p className="text-sm font-semibold text-slate-900 leading-relaxed flex items-start gap-2">
                  <MessageSquareQuote className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                  {oralQuestions[oralQuestionIndex]?.text}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-slate-400 flex justify-between">
                  <span className="text-slate-600 font-semibold">Transcription de votre réponse :</span>
                  <span>{speech.transcript.trim().split(/\s+/).filter(Boolean).length} mots</span>
                </div>
                <textarea
                  rows={6}
                  value={speech.transcript}
                  onChange={(e) => speech.setTranscript(e.target.value)}
                  placeholder="Démarrez le micro pour transcrire votre réponse, ou saisissez-la ici..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button type="button" onClick={() => isMicOn ? speech.stop() : speech.start()} className={`px-3 py-2 rounded-xl font-bold inline-flex items-center gap-2 ${isMicOn ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-purple-600 text-white'}`}>
                    {isMicOn ? <><MicOff className="w-3.5 h-3.5" /> Pause</> : <><Mic className="w-3.5 h-3.5" /> Démarrer la transcription</>}
                  </button>
                  <span className={speech.error ? 'text-rose-600' : isMicOn ? 'text-emerald-600 font-semibold' : 'text-slate-500'}>{speech.error || (isMicOn ? 'Le micro vous écoute.' : 'Vous pouvez relire puis envoyer votre réponse.')}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                <button
                  onClick={() => moveOralQuestion(Math.max(0, oralQuestionIndex - 1))}
                  disabled={oralQuestionIndex === 0}
                  className="px-4 py-2 bg-slate-100 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> Précédent
                </button>

                {oralQuestionIndex < oralQuestions.length - 1 ? (
                  <button
                    onClick={() => moveOralQuestion(oralQuestionIndex + 1)}
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  >
                    Question suivante <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitOral}
                    disabled={!speech.transcript.trim() && Object.values(oralAnswers).every((value) => !value.trim())}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-40 hover:from-purple-500 hover:to-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-purple-600/20"
                  >
                    Terminer l'oral & résultat final <Award className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== RECAP PHASE ===== */}
      {phase === 'recap' && (
        <div className="space-y-6">
          {(() => {
            const final = computeFinalGrade();
            return (
              <>
                {/* Final score banner */}
                <div className={`bg-white border rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-sm ${final.passed ? 'border-emerald-300 bg-gradient-to-b from-emerald-50 to-white' : 'border-amber-300 bg-gradient-to-b from-amber-50 to-white'}`}>
                  <div className={`inline-flex items-center justify-center p-4 rounded-full border mb-2 ${final.passed ? 'bg-emerald-100 border-emerald-300 text-emerald-600' : 'bg-amber-100 border-amber-300 text-amber-600'}`}>
                    {final.passed ? <CheckCircle2 className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Résultat Final — {exam.concourse}</h2>

                  <div className="flex items-center justify-center gap-6 flex-wrap">
                    <div>
                      <div className={`text-4xl sm:text-5xl font-extrabold ${final.passed ? 'text-emerald-600' : 'text-amber-600'}`}>{final.percentage}%</div>
                      <div className="text-xs text-slate-500 mt-1">Moyenne pondérée</div>
                    </div>
                    <div className="w-px h-16 bg-slate-200 hidden sm:block" />
                    <div>
                      <div className="text-4xl sm:text-5xl font-extrabold text-slate-900">{final.score}<span className="text-xl text-slate-400">/20</span></div>
                      <div className="text-xs text-slate-500 mt-1">Note générale</div>
                    </div>
                  </div>

                  <div className="max-w-md mx-auto p-4 rounded-xl bg-white border border-slate-200 text-xs">
                    {!final.complete ? (
                      <div className="text-slate-600 font-semibold flex items-center justify-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Résultat partiel : une ou plusieurs épreuves n’ont pas pu être corrigées.
                      </div>
                    ) : final.passed ? (
                      <div className="text-emerald-700 font-semibold flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Objectif de l’examen blanc atteint.
                      </div>
                    ) : (
                      <div className="text-amber-700 font-semibold flex items-center justify-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Score sous le seuil ({exam.passingScore}%). Des révisions ciblées sont recommandées.
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      onClick={resetAll}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <RotateCcw className="w-4 h-4" /> Recommencer l'examen
                    </button>
                    <button
                      onClick={() => setPhase('setup')}
                      className="px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs inline-flex items-center gap-2"
                    >
                      <GraduationCap className="w-4 h-4" /> Changer de concours
                    </button>
                  </div>
                </div>

                {/* Teacher review workflow */}
                <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="max-w-2xl">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2"><Send className="w-5 h-5 text-blue-600" /> Faire corriger la copie complète par un professeur</h3>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">Toutes vos réponses écrites, QCM, code et transcription orale seront regroupées. Le professeur pourra vous renvoyer une note sur 20 et une appréciation depuis son tableau de correction.</p>
                    </div>
                    {teacherSubmission ? (
                      <div className="shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-700 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Copie envoyée — correction en attente
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        <select value={selectedTutor} onChange={(event) => setSelectedTutor(event.target.value)} className="min-w-52 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs">
                          <option value="">Choisir un professeur</option>
                          {tutors.map((tutor) => <option key={tutor.id} value={tutor.id}>{`${tutor.first_name || ''} ${tutor.last_name || ''}`.trim() || tutor.email}</option>)}
                        </select>
                        <button onClick={submitCompleteExamToTeacher} disabled={!selectedTutor || isSendingToTeacher} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2">
                          {isSendingToTeacher ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          {isSendingToTeacher ? 'Envoi…' : 'Envoyer la copie'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Grades per subject */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" /> Notes par épreuve
                  </h3>
                  <div className="space-y-3">
                    {exam.epreuves.map((ep, idx) => {
                      const res = epreuveResults.find((r) => r.epreuveId === ep.id);
                      if (!res) return null;
                      const passed = res.percentage !== null && res.percentage >= 50;
                      return (
                        <div key={ep.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{ep.title}</p>
                              <p className="text-[11px] text-slate-400">Coeff {ep.coefficient} • {ep.subject}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-lg font-extrabold ${res.note === null ? 'text-slate-500' : passed ? 'text-emerald-600' : 'text-amber-600'}`}>{res.note === null ? 'Non notée' : `${res.note}/20`}</span>
                            {res.note !== null && (passed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-amber-500" />)}
                          </div>
                        </div>
                      );
                    })}
                    {oralResult && exam.oral && (
                      <div className="bg-purple-50 p-4 rounded-xl border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-white border border-purple-200 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0">
                            <Mic className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{exam.oral.title}</p>
                            <p className="text-[11px] text-slate-400">Coeff {exam.oral.coefficient} • Épreuve orale</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`text-lg font-extrabold ${oralResult.note === null ? 'text-slate-500' : (oralResult.percentage || 0) >= 50 ? 'text-purple-600' : 'text-amber-600'}`}>{oralResult.note === null ? 'Non noté' : `${oralResult.note}/20`}</span>
                          {oralResult.note !== null && ((oralResult.percentage || 0) >= 50 ? <CheckCircle2 className="w-4 h-4 text-purple-500" /> : <XCircle className="w-4 h-4 text-amber-500" />)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Corrections & model answers */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" /> Corrections & Modèles de réponse
                  </h3>

                  {/* Written corrections */}
                  {exam.epreuves.map((ep, idx) => (
                    <div key={ep.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-600" /> Épreuve {idx + 1} : {ep.title}
                        </span>
                      </div>
                      {ep.type === 'qcm' ? (
                        /* QCM corrections */
                        <div className="space-y-2">
                          {ep.questions?.map((q, qIdx) => {
                            const userAns = epreuveResults.find((r) => r.epreuveId === ep.id)?.responses?.[q.id];
                            const isCorrect = userAns === q.correctAnswer;
                            return (
                              <div key={q.id} className="bg-white p-3 rounded-lg border border-slate-200 text-xs">
                                <p className="font-semibold text-slate-800">Q{qIdx + 1}. {q.question}</p>
                                <p className="mt-1 text-slate-600">
                                  Votre réponse : <strong className={isCorrect ? 'text-emerald-600' : 'text-rose-600'}>
                                    {userAns !== undefined ? q.options[userAns] : 'Non répondue'}
                                  </strong>
                                  {!isCorrect && <> • <span className="text-emerald-600">Bonne réponse : {q.options[q.correctAnswer]}</span></>}
                                </p>
                                <p className="mt-1 text-slate-500"><strong className="text-blue-600">Explication : </strong>{q.explanation}</p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* Essay corrections */
                        <div className="space-y-3">
                          {ep.modelAnswer && (
                            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                              <p className="text-[11px] font-bold text-emerald-700 mb-1 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Corrigé type & barème :
                              </p>
                              <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">{ep.modelAnswer}</p>
                            </div>
                          )}
                          {ep.correction && (
                            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                              <p className="text-[11px] font-bold text-blue-700 mb-1">Méthode & attentes du jury :</p>
                              <p className="text-[11px] text-slate-700 leading-relaxed">{ep.correction}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Oral corrections with model answers */}
                  {exam.oral && (
                    <div className="bg-purple-50 rounded-xl border border-purple-200 p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Mic className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-bold text-slate-800">Corrections de l'oral — Les bonnes façons de répondre</span>
                      </div>
                      <div className="space-y-3">
                        {exam.oral.questions.map((q, qIdx) => (
                          <div key={q.id} className="bg-white p-3 rounded-lg border border-purple-100 text-xs space-y-2">
                            <p className="font-semibold text-slate-800"><span className="text-purple-600 mr-1">Q{qIdx + 1} ({q.category}) :</span> {q.text}</p>
                            <div className="bg-purple-50 p-2.5 rounded-lg border border-purple-100">
                              <p className="text-[11px] font-bold text-purple-700 mb-1 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" /> Bonne façon de répondre (modèle du jury) :
                              </p>
                              <p className="text-[11px] text-slate-700 leading-relaxed">{q.suggestedAnswer}</p>
                            </div>
                            {(oralAnswers[q.id] || '').trim() && (
                              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                <p className="text-[11px] font-bold text-slate-600 mb-1">Votre réponse :</p>
                                <p className="text-[11px] text-slate-600 italic whitespace-pre-line">"{oralAnswers[q.id]}"</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Fullscreen lock overlay while exam is active */}
      {isLocked && phase !== 'recap' && phase !== 'setup' && (
        <div className="fixed inset-0 z-[200] pointer-events-none">
          <div className="absolute top-2 right-3 z-[201] pointer-events-none flex items-center gap-2 bg-rose-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg">
            <Lock className="w-3.5 h-3.5" /> Examen verrouillé — navigation bloquée
          </div>
        </div>
      )}
    </div>
  );
};
