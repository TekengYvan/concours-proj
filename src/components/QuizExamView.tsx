import React, { useState, useEffect, useCallback } from 'react';
import { QuizBank, QuizQuestion } from '../types';
import { ConcourseSelector } from './ConcourseSelector';
import { CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, ShieldCheck, Sparkles, AlertCircle, Lock, Clock, Send } from 'lucide-react';
import { createActivity, fetchContent, saveProgress, submitQuizAttempt } from '../services/api';
import { mapQuizBank } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface QuizExamViewProps {
  activeConcourseId?: string;
  enrolledConcoursIds?: string[];
  onConcourseChange?: (concourseId: string) => void;
  onExamLockChange?: (locked: boolean) => void;
}

export const QuizExamView: React.FC<QuizExamViewProps> = ({
  activeConcourseId = '',
  enrolledConcoursIds = [],
  onConcourseChange,
  onExamLockChange,
}) => {
  const [bank, setBank] = useState<(QuizBank & { contentId?: number }) | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Inform the parent app about exam lock so navigation is blocked globally
  const notifyLock = useCallback(
    (locked: boolean) => {
      if (onExamLockChange) onExamLockChange(locked);
    },
    [onExamLockChange]
  );

  // Load the published question bank from the persistent backend.
  useEffect(() => {
    if (isStarted || isSubmitted) return;
    setLoading(true);
    setError('');
    fetchContent('quiz_bank', activeConcourseId).then((items) => {
      const next = items.length ? mapQuizBank(items[0]) as QuizBank & { contentId?: number } : null;
      setBank(next);
      setQuestions(next?.questions || []);
      setCurrentIndex(0); setSelectedOptions({});
      setTimeLeft((next?.config.durationMinutes || 0) * 60);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [activeConcourseId]);

  // Global lockdown: assert lock to parent + block keyboard & unload
  useEffect(() => {
    if (!isStarted || isSubmitted) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'L\'examen est en cours. Voulez-vous vraiment quitter ?';
      return e.returnValue;
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || (e.ctrlKey && (e.key === 'w' || e.key === 'W')) || (e.altKey && e.key === 'ArrowLeft')) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isStarted, isSubmitted]);

  // Timer
  useEffect(() => {
    if (!isStarted || isSubmitted) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [isStarted, isSubmitted, timeLeft, notifyLock]);

  const currentQ = questions[currentIndex];
  const config = bank?.config;

  const handleStart = () => {
    if (!bank || !config || questions.length === 0) return;
    setQuestions(bank.questions);
    setSelectedOptions({});
    setCurrentIndex(0);
    setIsSubmitted(false);
    setTimeLeft(config.durationMinutes * 60);
    setIsStarted(true);
    notifyLock(true);
  };

  const handleSelect = (questionId: number, optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedOptions((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q) => {
      if (selectedOptions[q.id] === q.correctAnswer) score += 1;
    });
    return score;
  };

  const total = questions.length;
  const rawScore = calculateScore();
  const percentage = total ? Math.round((rawScore / total) * 100) : 0;
  const passed = Boolean(config && percentage >= config.passingScore);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  async function handleSubmit() {
    if (!config || isSubmitted) return;
    setIsSubmitted(true);
    notifyLock(false);
    try {
      await submitQuizAttempt({
        quizTitle: config.title || 'Examen Blanc',
        score: rawScore,
        total: total
      });
      await createActivity({ activityType: 'quiz', title: config.title, concourseId: activeConcourseId, score: rawScore, total, durationSeconds: config.durationMinutes * 60 - timeLeft });
      if (bank?.contentId) await saveProgress({ contentId: bank.contentId, completed: true, score: percentage, progress: { lastAnswers: selectedOptions } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Le résultat n’a pas pu être enregistré.');
    }
  }

  const handleRestart = () => {
    setQuestions(bank?.questions || []);
    setSelectedOptions({});
    setIsSubmitted(false);
    setCurrentIndex(0);
    setIsStarted(false);
    setTimeLeft((bank?.config.durationMinutes || 0) * 60);
    notifyLock(false);
  };

  if (loading) return <LoadingState label="Chargement du quiz publié…" />;
  if (error && !bank) return <ErrorState message={error} />;
  if (!bank || !config || questions.length === 0) return <EmptyState title="Aucun quiz publié" description="Aucune banque de questions réelle n’est disponible pour ce concours." />;

  return (
    <>
      <div className="space-y-6 max-w-4xl mx-auto">
        {error && <ErrorState message={error} />}
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-6 h-6 text-blue-600" /> Examens Blancs & Quiz
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {config.concourse} • {config.questionCount} questions • {config.durationMinutes} min • Seuil d'admissibilité {config.passingScore}%
            </p>
          </div>
          {isStarted && !isSubmitted && (
            <div className="flex items-center gap-2">
              <div className="bg-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-400 flex items-center gap-2 border border-amber-500/30">
                <Clock className="w-4 h-4 animate-pulse" /> {formatTime(timeLeft)}
              </div>
              <div className="bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 text-xs font-bold flex items-center gap-2">
                <Lock className="w-4 h-4" /> Verrouillé
              </div>
            </div>
          )}
        </div>

        {/* Centralized concourse selector (visible before start) */}
        {!isStarted && !isSubmitted && onConcourseChange && (
          <ConcourseSelector
            enrolledConcoursIds={enrolledConcoursIds.length ? enrolledConcoursIds : [activeConcourseId]}
            activeConcourseId={activeConcourseId}
            onSelectConcourse={onConcourseChange}
            label="Choisissez le concours pour cet examen blanc"
          />
        )}

        {/* Start / intro screen */}
        {!isStarted ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-sm">
            <div className="inline-flex items-center justify-center p-4 rounded-full bg-blue-50 border border-blue-100 text-blue-600">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">{config.title}</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">{config.concourse} — durée {config.durationMinutes} min, {config.questionCount} questions.</p>
            <div className="max-w-md mx-auto text-left space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <p className="flex items-center gap-2"><Lock className="w-4 h-4 text-amber-500 shrink-0" /> Une fois lancé, la navigation est bloquée jusqu'à la soumission.</p>
              <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500 shrink-0" /> Durée limite : {config.durationMinutes} minutes, chronomètre actif.</p>
              <p className="flex items-center gap-2"><Award className="w-4 h-4 text-emerald-500 shrink-0" /> Note d'admissibilité : {config.passingScore}% minimum.</p>
            </div>
            <button
              onClick={handleStart}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-8 py-3 rounded-xl text-sm flex items-center gap-2 mx-auto shadow-lg shadow-blue-600/20 transition-all"
            >
              <Lock className="w-4 h-4" /> Lancer l'examen blanc
            </button>
          </div>
        ) : !isSubmitted ? (
          /* Active Exam Screen */
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>Question <strong className="text-slate-900">{currentIndex + 1}</strong> sur <strong className="text-slate-900">{total}</strong> • {config.concourse}</span>
              <span className="px-2.5 py-1 bg-slate-100 rounded-lg border border-slate-200 font-medium text-slate-700">Matière: {currentQ.subject}</span>
            </div>

            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((currentIndex + 1) / total) * 100}%` }} />
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900 leading-relaxed">{currentQ.question}</h3>
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedOptions[currentQ.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelect(currentQ.id, optIdx)}
                    className={`w-full p-3.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] ${isSelected ? 'bg-white text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <button
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="px-4 py-2 bg-slate-100 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
              >
                Précédent
              </button>
              {currentIndex < total - 1 ? (
                <button
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/20"
                >
                  Suivant <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
                >
                  Soumettre et voir ma note <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Results Screen */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
              <div className={`inline-flex items-center justify-center p-4 rounded-full border mb-2 ${passed ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-amber-50 border-amber-200 text-amber-600'}`}>
                <Award className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Résultat — {config.concourse}</h2>
              <div className={`text-4xl sm:text-5xl font-extrabold ${passed ? 'text-emerald-600' : 'text-amber-600'}`}>{percentage}%</div>
              <p className="text-xs text-slate-500">Score : {rawScore} / {total} réponses correctes</p>

              <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                {passed ? (
                  <div className="text-emerald-600 font-semibold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Objectif du quiz atteint.
                  </div>
                ) : (
                  <div className="text-amber-600 font-semibold flex items-center justify-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Score sous le seuil ({config.passingScore}%). Des révisions ciblées sont recommandées.
                  </div>
                )}
              </div>

              <button
                onClick={handleRestart}
                className="mt-4 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <RotateCcw className="w-4 h-4" /> Recommencer un Quiz
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" /> Correction Détaillée Question par Question
              </h3>
              <div className="space-y-4">
                {questions.map((q, idx) => {
                  const userChoice = selectedOptions[q.id];
                  const isCorrect = userChoice === q.correctAnswer;
                  return (
                    <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-slate-500">Question {idx + 1} • {q.subject}</span>
                          <h4 className="text-xs font-bold text-slate-900">{q.question}</h4>
                        </div>
                        {isCorrect ? (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Correct (+1)
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full shrink-0">
                            <XCircle className="w-3.5 h-3.5" /> Incorrect (0)
                          </span>
                        )}
                      </div>
                      <div className="text-xs space-y-1 text-slate-600">
                        <p>Votre réponse: <strong className={isCorrect ? 'text-emerald-600' : 'text-rose-600'}>{userChoice !== undefined ? q.options[userChoice] : 'Non répondue'}</strong></p>
                        {!isCorrect && <p>Réponse attendue: <strong className="text-emerald-600">{q.options[q.correctAnswer]}</strong></p>}
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
                        <strong className="text-blue-600">Explication du jury: </strong>{q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen lock overlay while exam is active */}
      {isStarted && !isSubmitted && (
        <div className="fixed inset-0 z-[200] pointer-events-none">
          <div className="absolute top-2 right-3 z-[201] pointer-events-none flex items-center gap-2 bg-rose-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg">
            <Lock className="w-3.5 h-3.5" /> Examen verrouillé — navigation bloquée
          </div>
        </div>
      )}
    </>
  );
};

