import React, { useEffect, useState } from 'react';
import { CheckpointMilestone, CheckpointTask, NavView } from '../types';
import { CheckCircle2, Circle, Lock, Award, Sparkles, Trophy, BookOpen, Video, FileText } from 'lucide-react';
import { fetchContent, fetchProgress, saveProgress } from '../services/api';
import { mapCheckpoint } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface CheckpointsViewProps {
  setActiveView: (view: NavView) => void;
  onStartSimulation: () => void;
  onStartCheckpointTask?: (taskId: string) => void;
}

export const CheckpointsView: React.FC<CheckpointsViewProps> = ({
  setActiveView,
  onStartSimulation,
}) => {
  const [checkpoints, setCheckpoints] = useState<CheckpointMilestone[]>([]);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<CheckpointMilestone | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchContent('checkpoint'), fetchProgress('checkpoint')]).then(([items, progress]) => {
      const progressMap = new Map(progress.map((item: any) => [Number(item.content), item]));
      const mapped = items.map((item: any) => {
        const checkpoint = mapCheckpoint(item);
        const saved = progressMap.get(Number(item.id));
        const completedIds = new Set(saved?.progress?.completedTaskIds || []);
        const tasks = checkpoint.tasks.map((task) => ({ ...task, completed: completedIds.has(task.id) }));
        const progressPercent = tasks.length ? Math.round(tasks.filter((task) => task.completed).length / tasks.length * 100) : 0;
        return { ...checkpoint, tasks, progressPercent, status: progressPercent === 100 ? 'completed' : progressPercent > 0 ? 'in_progress' : checkpoint.status === 'locked' ? 'locked' : 'in_progress' } as CheckpointMilestone;
      });
      setCheckpoints(mapped); setSelectedCheckpoint(mapped[0] || null);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const toggleTask = (checkpointId: string, taskId: string) => {
    const target = checkpoints.find((checkpoint) => checkpoint.id === checkpointId);
    if (!target || target.status === 'locked') return;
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

        if (selectedCheckpoint?.id === checkpointId) setSelectedCheckpoint(updatedCp);

        if (updatedCp.contentId) {
          saveProgress({ contentId: updatedCp.contentId, completed: newPercent === 100, progress: { completedTaskIds: updatedTasks.filter((task) => task.completed).map((task) => task.id) } }).catch((err) => setError(err.message));
        }

        return updatedCp;
      })
    );
  };

  const totalPointsEarned = checkpoints.reduce((acc, cp) => {
    return acc + cp.tasks.filter((t) => t.completed).reduce((sum, task) => sum + task.points, 0);
  }, 0);

  const completedCheckpointsCount = checkpoints.filter((cp) => cp.status === 'completed').length;

  if (loading) return <LoadingState label="Chargement de votre parcours…" />;
  if (error && !selectedCheckpoint) return <ErrorState message={error} />;
  if (!selectedCheckpoint) return <EmptyState title="Aucun parcours publié" description="Les checkpoints apparaîtront lorsqu’un enseignant aura publié un parcours réel." />;

  return (
    <div className="space-y-8">
      {error && <ErrorState message={error} />}
      {/* Header Banner */}
      <div className="pc-card p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full green-gradient-soft pointer-events-none opacity-60" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" /> Parcours par checkpoints
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Suivi des Jalons & Checkpoints de Candidature</h1>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">Avancez dans les checkpoints réellement publiés et retrouvez ici votre progression enregistrée.</p>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl shrink-0">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 font-bold">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xl font-extrabold text-slate-900">{totalPointsEarned} XP</span>
              <span className="text-[11px] text-slate-500">{completedCheckpointsCount} / {checkpoints.length} Checkpoints Validés</span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkpoint Stepper Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {checkpoints.map((cp) => {
          const isSelected = selectedCheckpoint?.id === cp.id;
          return (
            <div key={cp.id} onClick={() => setSelectedCheckpoint(cp)} className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-4 ${isSelected ? 'pc-card ring-2 ring-emerald-500 shadow-lg shadow-emerald-500/10' : cp.status === 'completed' ? 'pc-card border-emerald-200 hover:border-emerald-400' : cp.status === 'in_progress' ? 'pc-card border-amber-200 hover:border-amber-400' : 'bg-slate-50 border-slate-200 opacity-75 hover:opacity-100'}`}>
              <div className="flex justify-between items-start">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${cp.status === 'completed' ? 'bg-emerald-600 text-white' : cp.status === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500'}`}>#{cp.number}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${cp.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : cp.status === 'in_progress' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-500'}`}>
                  {cp.status === 'completed' ? 'Validé' : cp.status === 'in_progress' ? 'En Cours' : 'Verrouillé'}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{cp.title}</h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{cp.description}</p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>Progression</span>
                  <span className="font-bold text-slate-900">{cp.progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${cp.status === 'completed' ? 'bg-emerald-500' : cp.status === 'in_progress' ? 'bg-amber-500' : 'bg-slate-300'}`} style={{ width: `${cp.progressPercent}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Selected Checkpoint Detail */}
      <div className="pc-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">Checkpoint {selectedCheckpoint.number} / {checkpoints.length}</span>
              <span className="text-xs text-slate-500">{selectedCheckpoint.concourse}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedCheckpoint.title}</h2>
            <p className="text-xs text-slate-500 mt-1">{selectedCheckpoint.description}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {selectedCheckpoint.badgeAwarded && (
              <div className="bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 text-emerald-800">
                <Award className="w-4 h-4 text-emerald-600" />
                <span>Badge à débloquer : <strong>{selectedCheckpoint.badgeAwarded}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Tasks Checklist */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Objectifs & Tâches à accomplir pour valider ce jalon :
          </h3>

          <div className="space-y-3">
            {selectedCheckpoint.tasks.map((task) => (
              <div key={task.id} onClick={() => toggleTask(selectedCheckpoint.id, task.id)} className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${task.completed ? 'bg-emerald-50 border-emerald-200 text-slate-600' : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-300'}`}>
                <div className="flex items-center gap-3">
                  <button className="text-emerald-600 shrink-0">
                    {task.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 text-slate-300" />}
                  </button>
                  <span className={`text-xs font-semibold ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">+{task.points} XP</span>

                  {task.type === 'oral' && (
                    <button onClick={(e) => { e.stopPropagation(); onStartSimulation(); }} className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" /> Lancer l'Oral Live
                    </button>
                  )}
                  {task.type === 'paper' && (
                    <button onClick={(e) => { e.stopPropagation(); setActiveView('past_papers'); }} className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> Ouvrir l'Annales
                    </button>
                  )}
                  {task.type === 'quiz' && (
                    <button onClick={(e) => { e.stopPropagation(); setActiveView('quiz_exam'); }} className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-lg flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> Démarrer le Quiz
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Bottom Callout */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs text-slate-600">
            <span className="font-bold text-slate-900 block">Besoin d'aide pour valider ce checkpoint ?</span>
            Contactez un enseignant disponible ou générez un quiz à partir de votre propre document.
          </div>

          <div className="flex gap-2 shrink-0">
            <button onClick={() => setActiveView('ai_quiz_gen')} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Générateur IA
            </button>
            <button onClick={() => setActiveView('tutors')} className="bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs px-4 py-2 rounded-xl border border-slate-200">
              Consulter un Tuteur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
