import React, { useState, useEffect } from 'react';
import { Course, Concourse } from '../types';
import { ConcourseSelector } from './ConcourseSelector';
import { fetchConcours, fetchContent, fetchProgress, saveProgress } from '../services/api';
import { mapConcours, mapCourse } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';
import {
  BookOpen,
  PlayCircle,
  FileText,
  Award,
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  User,
  BarChart3,
  Sparkles,
  GraduationCap
} from 'lucide-react';

const youtubeEmbedUrl = (url?: string) => {
  if (!url) return '';
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : '';
};

interface CoursesViewProps {
  activeConcourseId?: string;
  enrolledConcoursIds?: string[];
  onConcourseChange?: (concourseId: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  activeConcourseId = 'enam-a',
  enrolledConcoursIds = [],
  onConcourseChange,
}) => {
  const [concoursList, setConcoursList] = useState<Concourse[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadConcours() {
      try {
        const [raw, content, progress] = await Promise.all([fetchConcours(), fetchContent('course'), fetchProgress('course')]);
        setConcoursList(raw.map(mapConcours));
        setCourses(content.map(mapCourse));
        const lessonIds = progress.flatMap((item: any) => item.progress?.completedLessonIds || []);
        setCompletedLessons(new Set(lessonIds));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Impossible de charger les cours.');
      } finally {
        setLoading(false);
      }
    }
    loadConcours();
  }, []);

  const activeConcourse = concoursList.find((c) => c.id === activeConcourseId);

  const concourseCourses = courses.filter((c: any) => {
    if (c.concourse === 'Tous concours') return true;
    return c.concourseId === activeConcourseId || c.concourse === activeConcourse?.title;
  });

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<string | null>(null);

  // When active concourse changes, reset to first course of that concourse
  useEffect(() => {
    const initial = concourseCourses.find((c) => c.concourse !== 'Tous concours') || concourseCourses[0];
    if (initial) {
      setSelectedCourseId(initial.id);
      setExpandedModule(initial.modules[0]?.id || null);
      setActiveLesson(initial.modules[0]?.lessons[0]?.id || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConcourseId]);

  const selectedCourse: Course | undefined = concourseCourses.find((c) => c.id === selectedCourseId) || concourseCourses[0];

  const lessonIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="w-4 h-4 text-purple-500" />;
      case 'pdf': return <FileText className="w-4 h-4 text-blue-500" />;
      case 'quiz': return <HelpCircle className="w-4 h-4 text-emerald-500" />;
      case 'exercise': return <Award className="w-4 h-4 text-amber-500" />;
      default: return <PlayCircle className="w-4 h-4 text-purple-500" />;
    }
  };

  if (loading) return <LoadingState label="Chargement de vos cours…" />;
  if (error) return <ErrorState message={error} />;
  if (!selectedCourse) {
    return (
      <EmptyState title="Aucun cours publié pour ce concours" description="Un enseignant ou un administrateur doit publier un cours réel avant qu’il apparaisse ici." />
    );
  }

  const allLessons = selectedCourse.modules.flatMap((module) => module.lessons);
  const activeLessonData = allLessons.find((lesson) => lesson.id === activeLesson) as any;
  const embeddedVideo = youtubeEmbedUrl(activeLessonData?.videoUrl || (activeLessonData?.type === 'video' ? activeLessonData?.url : ''));
  const directVideo = !embeddedVideo && activeLessonData?.type === 'video' ? activeLessonData?.videoUrl || activeLessonData?.url : '';
  const documentUrl = activeLessonData?.documentUrl || (activeLessonData?.type === 'pdf' ? activeLessonData?.url : '');
  const completedCount = allLessons.filter((lesson) => completedLessons.has(lesson.id)).length;
  const selectedProgress = allLessons.length ? Math.round(completedCount / allLessons.length * 100) : 0;

  const markActiveLessonCompleted = async () => {
    if (!activeLesson || !selectedCourse.contentId) return;
    const next = new Set(completedLessons).add(activeLesson);
    setCompletedLessons(next);
    const relevantIds = allLessons.filter((lesson) => next.has(lesson.id)).map((lesson) => lesson.id);
    await saveProgress({ contentId: selectedCourse.contentId, progress: { completedLessonIds: relevantIds }, completed: relevantIds.length === allLessons.length });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-600" /> Cours & Leçons En Ligne
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Suivez vos cours complets, regardez les vidéos et validez vos leçons au fil de votre progression.
        </p>
      </div>

      {/* Centralized concourse selector */}
      {onConcourseChange && (
        <ConcourseSelector
          enrolledConcoursIds={enrolledConcoursIds.length ? enrolledConcoursIds : [activeConcourseId]}
          activeConcourseId={activeConcourseId}
          onSelectConcourse={onConcourseChange}
          label="Choisissez le concours dont vous voulez suivre les cours"
        />
      )}

      {/* Course selector tabs for the active concourse */}
      <div className="flex flex-wrap gap-2">
        {concourseCourses.map((c) => (
          <button
            key={c.id}
            onClick={() => { setSelectedCourseId(c.id); setExpandedModule(c.modules[0]?.id || null); setActiveLesson(c.modules[0]?.lessons[0]?.id || null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedCourseId === c.id ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Overview + Modules (left) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course hero */}
          <div className="pc-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">{selectedCourse.concourse}</span>
                <h2 className="text-lg font-bold text-slate-900 mt-2">{selectedCourse.title}</h2>
                <p className="text-xs text-slate-500 mt-1">{selectedCourse.description}</p>
              </div>
              <div className="pc-card p-4 text-center shrink-0">
                <span className="block text-2xl font-extrabold text-emerald-600">{selectedProgress}%</span>
                <span className="text-[10px] text-slate-500 font-semibold">Complété</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl"><User className="w-3.5 h-3.5 text-emerald-600" /> {selectedCourse.instructor}</span>
              <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl"><Clock className="w-3.5 h-3.5 text-amber-500" /> {selectedCourse.duration}</span>
              <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl"><BarChart3 className="w-3.5 h-3.5 text-blue-500" /> {selectedCourse.lessonsCount} leçons</span>
              <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl"><Sparkles className="w-3.5 h-3.5 text-purple-500" /> Niveau {selectedCourse.level}</span>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="green-gradient h-full rounded-full" style={{ width: `${selectedProgress}%` }} />
            </div>
          </div>

          {/* Modules accordion */}
          <div className="space-y-3">
            {selectedCourse.modules.map((mod) => {
              const isExpanded = expandedModule === mod.id;
              const completedLessonsCount = mod.lessons.filter((l) => completedLessons.has(l.id)).length;
              return (
                <div key={mod.id} className="pc-card overflow-hidden">
                  <button
                    onClick={() => setExpandedModule(isExpanded ? null : mod.id)}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-emerald-600 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{mod.title}</h4>
                        <span className="text-[11px] text-slate-500">{completedLessonsCount}/{mod.lessons.length} leçons complétées</span>
                      </div>
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="p-4 pt-0 border-t border-slate-100 space-y-2">
                      {mod.lessons.map((lesson) => {
                        const isActive = activeLesson === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(lesson.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl text-xs transition-all ${isActive ? 'bg-emerald-50 border border-emerald-200' : 'bg-slate-50 border border-slate-100 hover:bg-slate-100'}`}
                          >
                            <div className="flex items-center gap-2.5">
                              {lessonIcon(lesson.type)}
                              <span className={`font-medium ${isActive ? 'text-emerald-700' : 'text-slate-700'}`}>{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400 font-mono">{lesson.duration}</span>
                              {completedLessons.has(lesson.id) && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Lesson player (right) */}
        <div className="space-y-4">
          <div className="pc-card p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">{activeLessonData?.title || 'Lecteur de leçon'}</h3>
            {embeddedVideo && <div className="aspect-video overflow-hidden rounded-xl bg-slate-950"><iframe src={embeddedVideo} title={activeLessonData?.title || 'Vidéo du cours'} className="w-full h-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>}
            {directVideo && <video controls preload="metadata" className="w-full aspect-video rounded-xl bg-slate-950"><source src={directVideo} />Votre navigateur ne peut pas lire cette vidéo.</video>}
            {documentUrl && <div className="h-80 rounded-xl overflow-hidden border border-slate-200 bg-slate-100"><iframe src={documentUrl} title={`Support — ${activeLessonData?.title || 'leçon'}`} className="w-full h-full" loading="lazy" /></div>}
            {!embeddedVideo && !directVideo && !documentUrl && <div className="aspect-video bg-slate-100 rounded-xl grid place-items-center text-center p-6"><FileText className="w-10 h-10 text-slate-300 mb-2" /><p className="text-xs text-slate-500">Cette leçon est disponible en lecture ci-dessous.</p></div>}
            <p className="text-xs text-slate-500">Le support reste intégré à la page. Faites défiler le cours ci-dessous sans quitter l’application.</p>
            <button disabled={!activeLesson || completedLessons.has(activeLesson)} onClick={markActiveLessonCompleted} className="w-full py-2.5 bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-xl">
              {activeLesson && completedLessons.has(activeLesson) ? 'Leçon terminée' : 'Marquer comme terminée'}
            </button>
          </div>

          <div className="pc-card p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" /> Synthèse pédagogique de la leçon
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {activeLessonData?.summary || 'Aucun résumé n’a été publié pour cette leçon.'}
            </p>
          </div>

          <article className="pc-card overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50"><h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><BookOpen className="w-4 h-4 text-emerald-600" /> Contenu de la leçon</h3></div>
            <div className="max-h-[460px] overflow-y-auto custom-scrollbar p-5 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-7">
              {activeLessonData?.content || activeLessonData?.summary || 'Le contenu détaillé de cette leçon n’est pas encore publié.'}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
