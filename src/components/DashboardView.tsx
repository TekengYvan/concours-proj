import React, { useEffect, useState } from 'react';
import { Activity, ArrowRight, BarChart3, BookOpen, Calendar, FileText, GraduationCap, Layers, MessageSquare, Mic, Sparkles, Trophy } from 'lucide-react';
import { CandidateProfile, Concourse, Course, NavView } from '../types';
import { fetchActivities, fetchConcours, fetchContent, fetchLeaderboard, fetchResources } from '../services/api';
import { mapConcours, mapCourse } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface DashboardViewProps {
  setActiveView: (view: NavView) => void;
  onStartSimulation: () => void;
  candidate: CandidateProfile;
  onSelectConcourse?: (concourseId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveView, onStartSimulation, candidate, onSelectConcourse }) => {
  const [concours, setConcours] = useState<Concourse[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchConcours(), fetchContent('course'), fetchResources(), fetchActivities(), fetchLeaderboard()])
      .then(([concoursItems, courseItems, resourceItems, activityItems, leaderboardItems]) => {
        setConcours(concoursItems.map(mapConcours));
        setCourses(courseItems.map(mapCourse));
        setResources(resourceItems);
        setActivities(activityItems);
        setLeaderboard(leaderboardItems);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Chargement de votre tableau de bord…" />;

  const enrolled = concours.filter((item) => candidate.enrolledConcoursIds.includes(item.id));
  const enrolledCodes = new Set(enrolled.map((item) => item.id));
  const relevantCourses = courses.filter((course: any) => !course.concourseId || enrolledCodes.has(course.concourseId)).slice(0, 3);
  const recentResources = resources.slice(0, 3);
  const stats = [
    { label: 'Quiz terminés', value: candidate.stats.completedQuizzes, icon: BookOpen },
    { label: 'Score moyen', value: candidate.stats.averageScore ? `${candidate.stats.averageScore}%` : '—', icon: BarChart3 },
    { label: 'Heures de travail', value: `${candidate.stats.studyHours ?? candidate.stats.simulationHours} h`, icon: Activity },
    { label: 'Flashcards maîtrisées', value: candidate.stats.flashcardsMastered, icon: Layers },
  ];

  const shortcuts: Array<{ label: string; view?: NavView; action?: () => void; icon: React.ElementType }> = [
    { label: 'Cours', view: 'courses', icon: GraduationCap },
    { label: 'Annales', view: 'past_papers', icon: FileText },
    { label: 'Quiz', view: 'quiz_exam', icon: BookOpen },
    { label: 'Oral', action: onStartSimulation, icon: Mic },
    { label: 'Calendrier', view: 'calendar', icon: Calendar },
    { label: 'Forum', view: 'forum', icon: MessageSquare },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      {error && <ErrorState message={error} />}

      <section className="pc-card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-1/2 green-gradient-soft opacity-60" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-emerald-700">Votre espace personnel</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Bonjour {candidate.name || 'candidat'}</h1>
            <p className="text-sm text-slate-500 mt-2">Vos chiffres ci-dessous proviennent uniquement de vos activités enregistrées.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveView('catalogue')} className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700">Explorer les concours</button>
            <button onClick={() => setActiveView('ai_quiz_gen')} className="px-4 py-2.5 rounded-xl green-gradient text-white text-xs font-bold flex items-center gap-2"><Sparkles className="w-4 h-4" /> Créer un quiz</button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="pc-card p-5">
            <Icon className="w-5 h-5 text-emerald-600 mb-3" />
            <div className="text-2xl font-black text-slate-900">{value}</div>
            <div className="text-[11px] text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {shortcuts.map(({ label, view, action, icon: Icon }) => (
          <button key={label} onClick={action || (() => view && setActiveView(view))} className="pc-card p-4 text-left hover:border-emerald-300 pc-transition">
            <Icon className="w-5 h-5 text-emerald-600 mb-3" />
            <span className="text-xs font-bold text-slate-800">{label}</span>
          </button>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="pc-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Mes concours</h2>
            <button onClick={() => setActiveView('catalogue')} className="text-xs font-bold text-emerald-700">Catalogue <ArrowRight className="inline w-3 h-3" /></button>
          </div>
          {enrolled.length === 0 ? (
            <EmptyState title="Aucune inscription" description="Inscrivez-vous à une fiche officielle pour personnaliser votre préparation." />
          ) : enrolled.map((item) => (
            <button key={item.id} onClick={() => onSelectConcourse?.(item.id)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 text-left hover:border-emerald-300">
              <div className="text-sm font-bold text-slate-900">{item.title}</div>
              <div className="text-[11px] text-slate-500 mt-1">Épreuves : {item.examDate ? new Date(item.examDate).toLocaleDateString('fr-FR') : 'date à confirmer'}</div>
            </button>
          ))}
        </div>

        <div className="pc-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Activité récente</h2>
            <button onClick={() => setActiveView('analytics')} className="text-xs font-bold text-emerald-700">Analyse <ArrowRight className="inline w-3 h-3" /></button>
          </div>
          {activities.length === 0 ? <p className="text-xs text-slate-500 py-8 text-center">Aucune activité enregistrée.</p> : activities.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div><div className="text-xs font-bold text-slate-800">{item.title}</div><div className="text-[10px] text-slate-400">{new Date(item.created_at).toLocaleString('fr-FR')}</div></div>
              <span className="text-xs font-black text-emerald-700">{item.score !== null && item.total ? `${Math.round(item.score / item.total * 100)}%` : 'Terminé'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 pc-card p-6 space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-bold text-slate-900">Cours disponibles</h2><button onClick={() => setActiveView('courses')} className="text-xs font-bold text-emerald-700">Voir les cours</button></div>
          {relevantCourses.length === 0 ? <p className="text-xs text-slate-500 py-6 text-center">Aucun cours publié pour vos concours.</p> : relevantCourses.map((course) => <div key={course.id} className="p-4 bg-slate-50 rounded-xl border"><div className="text-xs font-bold">{course.title}</div><div className="text-[10px] text-slate-500 mt-1">{course.instructor || 'Auteur non renseigné'}</div></div>)}
        </div>
        <div className="pc-card p-6 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500" /> Classement réel</h2>
          {leaderboard.length === 0 ? <p className="text-xs text-slate-500 py-6 text-center">Aucun résultat classé.</p> : leaderboard.slice(0, 3).map((entry, index) => <div key={entry.id} className="flex justify-between text-xs"><span>#{index + 1} {entry.user_name || entry.username}</span><strong>{entry.percentage}%</strong></div>)}
        </div>
      </section>

      {recentResources.length > 0 && <section className="pc-card p-6"><h2 className="font-bold mb-4">Ressources récentes</h2><div className="grid sm:grid-cols-3 gap-3">{recentResources.map((resource) => <button key={resource.id} onClick={() => setActiveView('resources')} className="p-4 rounded-xl bg-slate-50 border text-left"><div className="text-xs font-bold">{resource.title}</div><div className="text-[10px] text-slate-500 mt-1">{resource.author_name || 'Auteur non renseigné'}</div></button>)}</div></section>}
    </div>
  );
};
