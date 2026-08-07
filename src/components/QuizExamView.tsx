import React, { useState } from 'react';
import { MOCK_QUIZ_QUESTIONS } from '../data/mockData';
import { QuizQuestion } from '../types';
import { CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, HelpCircle, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

export const QuizExamView: React.FC = () => {
  const [questions] = useState<QuizQuestion[]>(MOCK_QUIZ_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const currentQ = questions[currentIndex];

  const handleSelect = (questionId: number, optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedOptions((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q) => {
      if (selectedOptions[q.id] === q.correctAnswer) {
        score += 1;
      }
    });
    return score;
  };

  const total = questions.length;
  const rawScore = calculateScore();
  const percentage = Math.round((rawScore / total) * 100);

  const handleRestart = () => {
    setSelectedOptions({});
    setIsSubmitted(false);
    setCurrentIndex(0);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-blue-400" /> Examen Blanc & Quiz Chronométré
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Testez vos connaissances en conditions réelles d'examen avec feedback immédiat du jury.
          </p>
        </div>
        {!isSubmitted && (
          <div className="bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-semibold text-blue-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Mode Examen Actif
          </div>
        )}
      </div>

      {!isSubmitted ? (
        /* Active Quiz Screen */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          
          {/* Progress Header */}
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Question <strong>{currentIndex + 1}</strong> sur <strong>{total}</strong></span>
            <span className="px-2.5 py-1 bg-slate-800 rounded-lg border border-slate-700 font-medium text-slate-300">
              Matière: {currentQ.subject}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/60">
            <h3 className="text-sm font-semibold text-white leading-relaxed">
              {currentQ.question}
            </h3>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options.map((opt, optIdx) => {
              const isSelected = selectedOptions[currentQ.id] === optIdx;
              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelect(currentQ.id, optIdx)}
                  className={`w-full p-3.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Footer Controls */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 bg-slate-800 disabled:opacity-40 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-700 transition-colors"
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
                onClick={() => setIsSubmitted(true)}
                className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
              >
                Soumettre et voir ma note <Award className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      ) : (
        /* Results Scorecard Screen */
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <div className="inline-flex items-center justify-center p-4 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-400 mb-2">
              <Award className="w-10 h-10" />
            </div>

            <h2 className="text-2xl font-extrabold text-white">Résultat de votre Examen Blanc</h2>
            
            <div className="text-4xl sm:text-5xl font-extrabold text-blue-400">
              {percentage}%
            </div>
            <p className="text-xs text-slate-400">
              Score : {rawScore} / {total} réponses correctes
            </p>

            <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              {percentage >= 70 ? (
                <div className="text-emerald-400 font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Niveau Admissible ! Félicitations pour cette excellente prestation.
                </div>
              ) : (
                <div className="text-amber-400 font-semibold flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Des révisions ciblées sont recommandées sur certains chapitres.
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

          {/* Detailed Corrections Breakdown */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" /> Correction Détaillée Question par Question
            </h3>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userChoice = selectedOptions[q.id];
                const isCorrect = userChoice === q.correctAnswer;

                return (
                  <div key={q.id} className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400">Question {idx + 1} • {q.subject}</span>
                        <h4 className="text-xs font-bold text-white">{q.question}</h4>
                      </div>
                      {isCorrect ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct (+1)
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-full shrink-0">
                          <XCircle className="w-3.5 h-3.5" /> Incorrect (0)
                        </span>
                      )}
                    </div>

                    <div className="text-xs space-y-1 text-slate-300">
                      <p>Votre réponse: <strong className={isCorrect ? 'text-emerald-400' : 'text-rose-400'}>{userChoice !== undefined ? q.options[userChoice] : 'Non répondue'}</strong></p>
                      {!isCorrect && (
                        <p>Réponse attendue: <strong className="text-emerald-400">{q.options[q.correctAnswer]}</strong></p>
                      )}
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-700/50 text-[11px] text-slate-400 leading-relaxed">
                      <strong className="text-blue-400">Explication du jury: </strong>{q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
