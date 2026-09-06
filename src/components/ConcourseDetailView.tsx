import React from 'react';
import { Concourse } from '../types';
import {
  Calendar,
  Users,
  Award,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  FileText,
  Sparkles,
  PlayCircle,
  Star,
  HelpCircle,
  Clock,
  UserPlus,
  UserCheck
} from 'lucide-react';

interface ConcourseDetailViewProps {
  concourse: Concourse;
  onBack: () => void;
  onStartQuiz: () => void;
  onStartOral: () => void;
  isEnrolled?: boolean;
  onToggleEnroll?: () => void;
}

export const ConcourseDetailView: React.FC<ConcourseDetailViewProps> = ({
  concourse,
  onBack,
  onStartQuiz,
  onStartOral,
  isEnrolled = false,
  onToggleEnroll,
}) => {
  const officialSubjects = concourse.subjects || [];
  const requirements = concourse.requirements || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top back button */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors pc-card px-3.5 py-2 rounded-xl">
          <ArrowLeft className="w-4 h-4 text-emerald-600" /> Retour au Catalogue
        </button>
        <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
          {concourse.verifiedAt ? `Vérifié le ${new Date(concourse.verifiedAt).toLocaleDateString('fr-FR')}` : 'Informations à vérifier'}
        </span>
      </div>

      {/* Hero Banner */}
      <div className="pc-card p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full green-gradient-soft pointer-events-none opacity-60" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
                {concourse.category}
              </span>
              {concourse.sourceUrl && <a href={concourse.sourceUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-emerald-700 hover:underline">Consulter la source officielle</a>}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {concourse.title}
            </h1>

            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
              {concourse.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2 text-xs text-slate-600">
              <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Date Épreuve : <strong className="text-slate-900">{concourse.examDate ? new Date(concourse.examDate).toLocaleDateString('fr-FR') : 'À confirmer'}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>Inscrits : <strong className="text-slate-900">{concourse.enrolled.toLocaleString()}</strong></span>
              </div>
              {concourse.registrationDeadline && <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200"><Clock className="w-4 h-4 text-amber-500" /><span>Dépôt avant : <strong className="text-slate-900">{new Date(concourse.registrationDeadline).toLocaleDateString('fr-FR')}</strong></span></div>}
            </div>
          </div>

{/* Action Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 shrink-0 lg:w-80">
            <span className="text-xs text-slate-500 block font-semibold uppercase tracking-wider">Accès Complet à la Formation</span>

            {onToggleEnroll && (
              <button
                onClick={onToggleEnroll}
                className={`w-full font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg ${
                  isEnrolled
                    ? 'bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100'
                    : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20'
                }`}
              >
                {isEnrolled ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {isEnrolled ? 'Inscrit à ce Concours' : "S'inscrire à ce Concours"}
              </button>
            )}

            <button onClick={onStartQuiz} className="w-full green-gradient text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:opacity-90">
              <BookOpen className="w-4 h-4" /> Passer un Examen Blanc
            </button>

            <button onClick={onStartOral} className="w-full bg-white hover:bg-slate-100 text-slate-800 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-200 transition-all">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Lancer l'Oral IA Live
            </button>
          </div>
        </div>
      </div>

      {/* Official requirements */}
      <div className="pc-card p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Conditions et pièces indiquées
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
          {requirements.map((item, i) => (
            <div key={i} className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
          {requirements.length === 0 && <p className="md:col-span-2 text-slate-500">Non renseignées dans la source actuellement enregistrée. Consultez l’arrêté officiel avant toute inscription.</p>}
        </div>
      </div>

      {/* Curriculum */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Épreuves et matières publiées</h2>
          <p className="text-xs text-slate-500">Uniquement les éléments présents dans la fiche sourcée.</p>
        </div>

        <div className="space-y-3">
          {officialSubjects.map((subject, idx) => <div key={idx} className="pc-card p-4 flex items-center gap-3"><BookOpen className="w-4 h-4 text-emerald-600" /><span className="text-sm font-bold text-slate-800">{subject}</span></div>)}
          {officialSubjects.length === 0 && <div className="pc-card p-5 text-xs text-slate-500">Le détail des matières n’est pas encore renseigné. Consultez la source officielle.</div>}
        </div>
      </div>
    </div>
  );
};
