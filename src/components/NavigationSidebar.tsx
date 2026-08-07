import React from 'react';
import { NavView, UserRole, ThemeMode } from '../types';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
  Layers,
  Sparkles,
  Calendar,
  Video,
  MessageSquare,
  Compass,
  CreditCard,
  BarChart3,
  User,
  Shield,
  UserCheck,
  Bell,
  CheckCircle2,
  Home,
  Sun,
  Moon
} from 'lucide-react';

interface NavigationSidebarProps {
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  onNewSimulation: () => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  onOpenNotifications: () => void;
  unreadNotifsCount: number;
  themeMode?: ThemeMode;
  onToggleTheme?: () => void;
}

export const NavigationSidebar: React.FC<NavigationSidebarProps> = ({
  activeView,
  setActiveView,
  onNewSimulation,
  userRole,
  setUserRole,
  onOpenNotifications,
  unreadNotifsCount,
  themeMode = 'dark',
  onToggleTheme,
}) => {
  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 flex-col z-40 shrink-0">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div
          onClick={() => setActiveView('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-all">
            P
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">Prep Concours</h1>
            <p className="text-[10px] text-blue-400 font-semibold">Élite Nationale IA</p>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1.5">
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl border border-slate-700 transition-colors"
              title="Changer le thème"
            >
              {themeMode === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            </button>
          )}

          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl border border-slate-700 transition-colors"
            title="Centre de notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadNotifsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadNotifsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Oral Simulation CTA Button */}
      <div className="p-4 space-y-2">
        <button
          onClick={onNewSimulation}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/20"
        >
          <Video className="w-4 h-4 text-purple-300" />
          Simulateur Oral IA Live
        </button>
      </div>

      {/* Main Nav Items List */}
      <div className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar py-2 text-xs">
        
        <div className="text-[10px] uppercase font-bold text-slate-500 px-3 pt-1 pb-1">
          Espace de Révision
        </div>

        <button
          onClick={() => setActiveView('landing')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'landing'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Home className="w-4 h-4 text-slate-400" /> Page d'Accueil
        </button>

        <button
          onClick={() => setActiveView('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'dashboard'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" /> Tableau de Bord
        </button>

        <button
          onClick={() => setActiveView('checkpoints')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'checkpoints'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-emerald-400 hover:bg-slate-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Suivi Checkpoints
        </button>

        <button
          onClick={() => setActiveView('catalogue')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'catalogue'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Catalogue Concours
        </button>

        <button
          onClick={() => setActiveView('past_papers')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'past_papers'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" /> Annales & Corrigés
        </button>

        <button
          onClick={() => setActiveView('quiz_exam')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'quiz_exam'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Award className="w-4 h-4" /> Quiz & Examens Blancs
        </button>

        <button
          onClick={() => setActiveView('flashcards')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'flashcards'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" /> Flashcards & Fiches
        </button>

        <button
          onClick={() => setActiveView('ai_quiz_gen')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'ai_quiz_gen'
              ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/20'
              : 'text-purple-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" /> Upload Fichier & Quiz IA
        </button>

        <button
          onClick={() => setActiveView('calendar')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'calendar'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" /> Planning & Calendrier
        </button>

        <div className="text-[10px] uppercase font-bold text-slate-500 px-3 pt-3 pb-1">
          Accompagnement & Rôles
        </div>

        <button
          onClick={() => setActiveView('forum')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'forum'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Forum & Entraide
        </button>

        <button
          onClick={() => setActiveView('tutors')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'tutors'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <UserCheck className="w-4 h-4" /> Tuteurs Agrégés
        </button>

        <button
          onClick={() => setActiveView('orientation')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'orientation'
              ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-cyan-300'
          }`}
        >
          <Compass className="w-4 h-4 text-cyan-400" /> Conseiller Orientation
        </button>

        <button
          onClick={() => setActiveView('pricing')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'pricing'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 text-amber-400" /> Abonnements
        </button>

        <button
          onClick={() => setActiveView('analytics')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'analytics'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Statistiques
        </button>

        <button
          onClick={() => setActiveView('profile')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
            activeView === 'profile'
              ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <User className="w-4 h-4" /> Mon Profil
        </button>

        {/* Roles specific navigation */}
        {userRole === 'enseignant' && (
          <button
            onClick={() => setActiveView('teacher_dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
              activeView === 'teacher_dashboard'
                ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/20'
                : 'text-purple-400 hover:bg-purple-950/40 border border-purple-500/30'
            }`}
          >
            <UserCheck className="w-4 h-4 text-purple-400" /> Espace Enseignant
          </button>
        )}

        {userRole === 'admin' && (
          <button
            onClick={() => setActiveView('admin_dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
              activeView === 'admin_dashboard'
                ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/20'
                : 'text-amber-400 hover:bg-amber-950/40 border border-amber-500/30'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-400" /> Administration Global
          </button>
        )}

      </div>

      {/* Role Switcher & User Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="font-semibold text-slate-300">Rôle Actif :</span>
          <select
            value={userRole}
            onChange={(e) => {
              const r = e.target.value as UserRole;
              setUserRole(r);
              if (r === 'enseignant') setActiveView('teacher_dashboard');
              if (r === 'admin') setActiveView('admin_dashboard');
              if (r === 'candidat') setActiveView('dashboard');
            }}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded px-2 py-1 text-[10px] font-bold focus:outline-none"
          >
            <option value="candidat">Candidat</option>
            <option value="enseignant">Enseignant</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

    </aside>
  );
};
