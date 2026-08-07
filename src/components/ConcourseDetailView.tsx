import React, { useState } from 'react';
import { Concourse } from '../types';
import {
  Calendar,
  Users,
  Award,
  BookOpen,
  Clock,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  FileText,
  Sparkles,
  PlayCircle,
  Star,
  ShieldCheck,
  Download,
  HelpCircle,
  MessageSquare,
  Video
} from 'lucide-react';

interface ConcourseDetailViewProps {
  concourse: Concourse;
  onBack: () => void;
  onStartQuiz: () => void;
  onStartOral: () => void;
}

export const ConcourseDetailView: React.FC<ConcourseDetailViewProps> = ({
  concourse,
  onBack,
  onStartQuiz,
  onStartOral,
}) => {
  const [expandedModule, setExpandedModule] = useState<number | null>(0);

  const mockCurriculum = [
    {
      title: 'Module 1 : Méthodologie Générale & Révolution de la Rédaction',
      duration: '4h 30m',
      lessonsCount: 6,
      lessons: [
        { title: 'Analyse du sujet et problématisation juridique / administrative', duration: '45m', type: 'video' },
        { title: 'Technique d\'élaboration du Plan Binaire (I. A, B / II. A, B)', duration: '50m', type: 'video' },
        { title: 'Rédaction d\'une introduction type majeurs de promotion', duration: '40m', type: 'pdf' },
        { title: 'Annales résolues : Dissertation Administrative (2020-2023)', duration: '1h 15m', type: 'exam' }
      ]
    },
    {
      title: 'Module 2 : Culture Générale, Institutions & Droit Public',
      duration: '8h 15m',
      lessonsCount: 10,
      lessons: [
        { title: 'Organisation Administrative de l\'État & Décentralisation', duration: '1h', type: 'video' },
        { title: 'Finances Publiques & Gestion AXE / LOLF', duration: '1h 10m', type: 'video' },
        { title: 'Grandes Réformes de la Fonction Publique', duration: '45m', type: 'pdf' },
        { title: 'Quiz de validation de connaissances (20 questions)', duration: '30m', type: 'quiz' }
      ]
    },
    {
      title: 'Module 3 : Préparation Intensive au Grand Oral du Jury',
      duration: '5h 00m',
      lessonsCount: 5,
      lessons: [
        { title: 'Gestion du stress et posture face aux membres du jury', duration: '40m', type: 'video' },
        { title: 'Espace de simulation orale interactive par Intelligence Artificielle', duration: '1h 30m', type: 'oral' },
        { title: 'Questions pièges récurrentes du jury de l\'ENAM / IAI', duration: '50m', type: 'pdf' }
      ]
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition-colors bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-800"
        >
          <ArrowLeft className="w-4 h-4 text-purple-400" /> Retour au Catalogue
        </button>
        <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
          Programme Officiel 2024-2025 Actif
        </span>
      </div>

      {/* Hero Banner for Concourse */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-purple-900/20 via-blue-900/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold uppercase tracking-wider">
                {concourse.category}
              </span>
              <span className="text-xs text-amber-400 font-extrabold flex items-center gap-1 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                <Star className="w-3.5 h-3.5 fill-amber-400" /> 4.9 (1,840 avis de candidats)
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {concourse.title}
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {concourse.description}
            </p>

            {/* Quick stats row */}
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>Date Épreuve : <strong className="text-white">{concourse.examDate || concourse.nextSession}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Inscrits : <strong className="text-white">{concourse.enrolled.toLocaleString()}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Taux d'Admissibilité : <strong className="text-white">{concourse.successRate || '12%'}</strong></span>
              </div>
            </div>
          </div>

          {/* Action Card Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 shrink-0 lg:w-80 shadow-inner">
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Accès Complet à la Formation</span>
            
            <button
              onClick={onStartQuiz}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition-all"
            >
              <BookOpen className="w-4 h-4" /> Passer un Examen Blanc
            </button>

            <button
              onClick={onStartOral}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
            >
              <Sparkles className="w-4 h-4 text-purple-400" /> Lancer l'Oral IA Live
            </button>
          </div>
        </div>
      </div>

      {/* Udemy "What you'll learn" Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Ce que vous maîtriserez pour réussir ce concours
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Maîtrise totale de la méthodologie de dissertation administrative et juridique recommandée par les jurys.</span>
          </div>
          <div className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Entraînement régulier sur l'ensemble des épreuves écrites et corrigés officiels des 10 dernières années.</span>
          </div>
          <div className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Capacité de prise de parole convaincante devant le jury lors du grand oral d'admission.</span>
          </div>
          <div className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Acquisition des réflexes juridiques et administratifs fondamentaux exigés au Cameroun.</span>
          </div>
        </div>
      </div>

      {/* Udemy-Style Curriculum Accordion */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Programme de la Formation & Plan de Révision</h2>
            <p className="text-xs text-slate-400">3 Modules complets • 21 Leçons • 17h 45m de durée totale</p>
          </div>
        </div>

        <div className="space-y-3">
          {mockCurriculum.map((mod, idx) => {
            const isExpanded = expandedModule === idx;
            return (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setExpandedModule(isExpanded ? null : idx)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-purple-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{mod.title}</h4>
                      <span className="text-[11px] text-slate-400">{mod.lessonsCount} leçons • {mod.duration}</span>
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 pt-0 border-t border-slate-800/60 bg-slate-950/60 space-y-2">
                    {mod.lessons.map((les, lIdx) => (
                      <div
                        key={lIdx}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300"
                      >
                        <div className="flex items-center gap-2.5">
                          {les.type === 'video' && <PlayCircle className="w-4 h-4 text-purple-400 shrink-0" />}
                          {les.type === 'pdf' && <FileText className="w-4 h-4 text-blue-400 shrink-0" />}
                          {les.type === 'exam' && <Award className="w-4 h-4 text-amber-400 shrink-0" />}
                          {les.type === 'quiz' && <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                          {les.type === 'oral' && <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />}
                          <span>{les.title}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{les.duration}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
