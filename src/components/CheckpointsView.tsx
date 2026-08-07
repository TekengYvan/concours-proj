import React, { useState } from 'react';
import { MOCK_CHECKPOINTS } from '../data/mockData';
import { CheckpointMilestone, CheckpointTask, NavView } from '../types';
import { CheckCircle2, Circle, Clock, Lock, Award, Sparkles, ArrowRight, Trophy, BookOpen, Video, FileText, ChevronRight } from 'lucide-react';

interface CheckpointsViewProps {
  setActiveView: (view: NavView) => void;
  onStartSimulation: () => void;
}

export const CheckpointsView: React.FC<CheckpointsViewProps> = ({
  setActiveView,
  onStartSimulation,
}) => {
  const [checkpoints, setCheckpoints] = useState<CheckpointMilestone[]>(MOCK_CHECKPOINTS);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<CheckpointMilestone>(MOCK_CHECKPOINTS[1]);

  const toggleTask = (checkpointId: string, taskId: string) => {
    setCheckpoints((prev) =>
      prev.map((cp) => {
        if (cp.id !== checkpointId) return cp;

        const updatedTasks = cp.tasks.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        );

        const completedCount = updatedTasks.filter((t) => t.completed).length;
        const totalCount = updatedTasks.length;
        const newPercent = Math.round((completedCount / totalCount) * 100);

        let newStatus = cp.status;
        if (newPercent === 100) newStatus = 'completed';
        else if (newPercent > 0) newStatus = 'in_progress';

        const updatedCp = {
          ...cp,
          tasks: updatedTasks,
          progressPercent: newPercent,
          status: newStatus as 'completed' | 'in_progress' | 'locked',
        };

        if (selectedCheckpoint.id === checkpointId) {
          setSelectedCheckpoint(updatedCp);
        }

        return updatedCp;
      })
    );
  };

  const totalPointsEarned = checkpoints.reduce((acc, cp) => {
    return (
      acc +
      cp.tasks
        .filter((t) => t.completed)
        .reduce((sum, task) => sum + task.points, 0)
    );
  }, 0);

  const completedCheckpointsCount = checkpoints.filter((cp) => cp.status === 'completed').length;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold border border-blue-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Méthodologie par Checkpoints Réussite
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Suivi des Jalons & Checkpoints de Candidature
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Pour maximiser vos chances aux concours, franchissez successivement les 4 Checkpoints fondamentaux établis par les jurys.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shrink-0">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xl font-extrabold text-white">{totalPointsEarned} XP</span>
              <span className="text-[11px] text-slate-400">
                {completedCheckpointsCount} / {checkpoints.length} Checkpoints Validés
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkpoint Stepper Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {checkpoints.map((cp) => {
          const isSelected = selectedCheckpoint.id === cp.id;
          return (
            <div
              key={cp.id}
              onClick={() => setSelectedCheckpoint(cp)}
              className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-4 ${
                isSelected
                  ? 'bg-slate-900 border-blue-500 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500'
                  : cp.status === 'completed'
                  ? 'bg-slate-900/80 border-emerald-500/30 hover:border-emerald-500/60'
                  : cp.status === 'in_progress'
                  ? 'bg-slate-900/80 border-amber-500/30 hover:border-amber-500/60'
                  : 'bg-slate-950 border-slate-800 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                  cp.status === 'completed'
                    ? 'bg-emerald-500 text-slate-950'
                    : cp.status === 'in_progress'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  #{cp.number}
                </span>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  cp.status === 'completed'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : cp.status === 'in_progress'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {cp.status === 'completed' ? 'Validé' : cp.status === 'in_progress' ? 'En Cours' : 'Verrouillé'}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white leading-snug">{cp.title}</h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{cp.description}</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  <span>Progression</span>
                  <span className="font-bold text-white">{cp.progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      cp.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${cp.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Selected Checkpoint Detail */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                Checkpoint {selectedCheckpoint.number} / 4
              </span>
              <span className="text-xs text-slate-400">{selectedCheckpoint.concourse}</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">{selectedCheckpoint.title}</h2>
            <p className="text-xs text-slate-300 mt-1">{selectedCheckpoint.description}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {selectedCheckpoint.badgeAwarded && (
              <div className="bg-purple-500/10 border border-purple-500/20 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 text-purple-300">
                <Award className="w-4 h-4 text-purple-400" />
                <span>Badge à débloquer : <strong>{selectedCheckpoint.badgeAwarded}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Tasks Checklist */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Objectifs & Tâches à accomplir pour valider ce jalon :
          </h3>

          <div className="space-y-3">
            {selectedCheckpoint.tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleTask(selectedCheckpoint.id, task.id)}
                className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  task.completed
                    ? 'bg-slate-800/40 border-emerald-500/30 text-slate-300'
                    : 'bg-slate-800/80 border-slate-700 text-white hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button className="text-emerald-400 shrink-0">
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-500/20" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500" />
                    )}
                  </button>
                  <span className={`text-xs font-semibold ${task.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    +{task.points} XP
                  </span>

                  {task.type === 'oral' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartSimulation();
                      }}
                      className="bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      <Video className="w-3.5 h-3.5" /> Lancer l'Oral Live
                    </button>
                  )}

                  {task.type === 'paper' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveView('past_papers');
                      }}
                      className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> Ouvrir l'Annales
                    </button>
                  )}

                  {task.type === 'quiz' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveView('quiz_exam');
                      }}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Démarrer le Quiz
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Bottom Callout */}
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs text-slate-300">
            <span className="font-bold text-white block">Besoin d'aide pour valider ce checkpoint ?</span>
            Discutez directement avec nos tuteurs agrégés ou générez un quiz sur-mesure par IA.
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setActiveView('ai_quiz_gen')}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> Générateur IA
            </button>
            <button
              onClick={() => setActiveView('tutors')}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2 rounded-xl border border-slate-700"
            >
              Consulter un Tuteur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
