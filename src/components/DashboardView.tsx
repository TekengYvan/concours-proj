import React from 'react';
import { MOCK_CONCOURS, MOCK_HISTORY } from '../data/mockData';
import { NavView, CandidateProfile } from '../types';
import {
  Sparkles,
  BookOpen,
  FileText,
  Award,
  Layers,
  Calendar,
  Video,
  MessageSquare,
  Compass,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Users,
  PlayCircle,
  Play,
  RotateCcw,
  BarChart3,
  Upload
} from 'lucide-react';

interface DashboardViewProps {
  setActiveView: (view: NavView) => void;
  onStartSimulation: () => void;
  candidate: CandidateProfile;
  onSelectConcourse?: (concourseId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setActiveView,
  onStartSimulation,
  candidate,
  onSelectConcourse,
}) => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome Hero Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-purple-600/10 via-blue-600/5 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-xs font-bold border border-purple-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Programme Officiel - {candidate.targetConcours}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Bienvenue, {candidate.name} !
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Votre probabilité estimée d'admissibilité est de <strong className="text-emerald-400 font-bold">{candidate.stats.passProbability}%</strong>. Continuez vos exercices quotidiens et jalons pour maintenir ce niveau !
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => setActiveView('checkpoints')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" /> Suivi Jalons Checkpoints
              </button>
              <button
                onClick={onStartSimulation}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
              >
                <Video className="w-4 h-4" /> Simulateur Oral IA Live
              </button>
              <button
                onClick={() => setActiveView('ai_quiz_gen')}
                className="bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 border border-purple-500/30 transition-all"
              >
                <Upload className="w-4 h-4 text-purple-400" /> Upload Document & Quiz IA
              </button>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex flex-col justify-center items-center min-w-[200px] text-center space-y-1 shadow-inner">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Abonnement Candidat</span>
            <span className="text-xl font-extrabold text-purple-400">Élite Pro</span>
            <button
              onClick={() => setActiveView('pricing')}
              className="mt-2 text-[11px] text-blue-400 underline font-semibold hover:text-blue-300"
            >
              Gérer mon abonnement
            </button>
          </div>
        </div>
      </div>

      {/* Udemy-Style "Continue Learning" Widget */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-bold text-white">Reprendre la formation (Ma Révision en Cours)</h2>
          </div>
          <span className="text-xs text-purple-400 font-semibold bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
            68% Complété
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
              Droit Public & Dissertation Administrative • ENAM Cycle A
            </span>
            <h3 className="text-base font-extrabold text-white">
              Leçon 4 : Technique de construction du Plan Binaire et réformes administratives
            </h3>
            
            {/* Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Progression du module</span>
                <span>8 sur 12 leçons validées</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full w-[68%]" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
            <button
              onClick={() => setActiveView('past_papers')}
              className="w-full md:w-auto bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-6 py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
            >
              <Play className="w-4 h-4 fill-white" /> Reprendre la Leçon
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xl font-bold text-white">{candidate.stats.completedCourses}</span>
            <span className="text-[11px] text-slate-400">Modules Complétés</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xl font-bold text-white">{candidate.stats.averageScore}%</span>
            <span className="text-[11px] text-slate-400">Moyenne aux Quiz</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-bold shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xl font-bold text-white">{candidate.stats.flashcardsMastered}</span>
            <span className="text-[11px] text-slate-400">Flashcards Maîtrisées</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-xl font-bold text-white">{candidate.stats.simulationHours}h</span>
            <span className="text-[11px] text-slate-400">Entraînement Oral</span>
          </div>
        </div>
      </div>

      {/* Feature Navigation Shortcuts Bento */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" /> Vos Espaces d'Apprentissage & Révision
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div
            onClick={() => setActiveView('past_papers')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Anciennes Épreuves</h3>
              <p className="text-xs text-slate-400 mt-1">Sujets officiels corrigés par les agréés (2014-2023).</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('quiz_exam')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Examens Blancs QCM</h3>
              <p className="text-xs text-slate-400 mt-1">Quiz chronométrés avec correction immédiate du jury.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('flashcards')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Flashcards & Fiches</h3>
              <p className="text-xs text-slate-400 mt-1">Mémorisation active des définitions et arrêts de jurisprudence.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('calendar')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Planning de Révision</h3>
              <p className="text-xs text-slate-400 mt-1">Calendrier complet avec rappels automatiques d'échéances.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('forum')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">Forum entre Candidats</h3>
              <p className="text-xs text-slate-400 mt-1">Groupes d'étude, questions de méthodologie & réponses IA.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('orientation')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">Conseiller Orientation</h3>
              <p className="text-xs text-slate-400 mt-1">Bilan automatique selon diplôme et objectifs professionnels.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('tutors')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-rose-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-600/20 text-rose-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-rose-400 transition-colors">Tuteurs & Agrégés</h3>
              <p className="text-xs text-slate-400 mt-1">Assistance personnalisée et correction individuelle.</p>
            </div>
          </div>

          <div
            onClick={() => setActiveView('catalogue')}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-5 space-y-3 group transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-600/20 text-teal-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-teal-400 transition-colors">Catalogue Concours</h3>
              <p className="text-xs text-slate-400 mt-1">ENAM, IAI, ENS, Police, FMSB, Douanes, Magistrature.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Grid: Oral History & Top Concours */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Oral Simulations */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-purple-400" /> Dernières Simulations Orales IA
            </h3>
            <button
              onClick={() => setActiveView('analytics')}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300"
            >
              Voir tout l'historique
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_HISTORY.map((hist) => (
              <div
                key={hist.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{hist.concourse}</span>
                    <span className="text-[10px] text-slate-400">{hist.date}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 italic">"{hist.feedback}"</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <span className="block text-lg font-bold text-emerald-400">{hist.score}%</span>
                    <span className="text-[10px] text-slate-400">{hist.duration}</span>
                  </div>
                  <button
                    onClick={onStartSimulation}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Refaire
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular concourses shortcuts */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-3">Concours Phares</h3>
            <div className="space-y-3">
              {MOCK_CONCOURS.slice(0, 3).map((conc) => (
                <div
                  key={conc.id}
                  onClick={() => onSelectConcourse && onSelectConcourse(conc.id)}
                  className="cursor-pointer bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-3 flex justify-between items-center transition-all"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{conc.title}</h4>
                    <span className="text-[10px] text-slate-400">{conc.nextSession}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveView('catalogue')}
            className="w-full mt-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-xl border border-slate-800 text-center transition-colors"
          >
            Catalogue Complet ({MOCK_CONCOURS.length} Concours)
          </button>
        </div>
      </div>
    </div>
  );
};
