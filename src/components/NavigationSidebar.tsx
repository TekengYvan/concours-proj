import React from 'react';
import { NavView, UserRole } from '../types';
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
  HeartPulse,
  GraduationCap,
  Settings,
  Users,
  DollarSign,
  Database,
  LogOut,
  ClipboardList
} from 'lucide-react';

interface NavigationSidebarProps {
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  onNewSimulation: () => void;
  userRole: UserRole;
  onOpenNotifications: () => void;
  unreadNotifsCount: number;
}

// Navigation item type
interface NavItem {
  id: NavView;
  label: string;
  icon: React.ElementType;
  color?: string;
}

// Candidate navigation items
const CANDIDATE_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
  { id: 'checkpoints', label: 'Suivi Checkpoints', icon: CheckCircle2 },
  { id: 'catalogue', label: 'Catalogue & Inscription', icon: BookOpen },
  { id: 'courses', label: 'Cours & Leçons', icon: GraduationCap },
  { id: 'past_papers', label: 'Annales & Corrigés', icon: FileText },
{ id: 'quiz_exam', label: 'Quiz & Examens Blancs', icon: Award },
  { id: 'full_exam', label: 'Examen Blanc Complet', icon: ClipboardList },
  { id: 'flashcards', label: 'Flashcards & Fiches', icon: Layers },
  { id: 'ai_quiz_gen', label: 'Upload & Quiz IA', icon: Sparkles },
  { id: 'calendar', label: 'Planning & Calendrier', icon: Calendar },
  { id: 'forum', label: 'Forum & Entraide', icon: MessageSquare },
  { id: 'simulations', label: 'Simulateur Oral IA', icon: Video },
  { id: 'tutors', label: 'Enseignants', icon: UserCheck },
  { id: 'resources', label: 'Bibliothèque Ressources', icon: FileText },
  { id: 'leaderboard', label: 'Classement', icon: Award },
  { id: 'orientation', label: 'Conseiller Orientation', icon: Compass },
  { id: 'mental_health', label: 'Sérénité & Bien-être', icon: HeartPulse },
  { id: 'pricing', label: 'Abonnements', icon: CreditCard },
  { id: 'analytics', label: 'Statistiques', icon: BarChart3 },
  { id: 'profile', label: 'Mon Profil', icon: User },
];

// Teacher navigation items
const TEACHER_NAV: NavItem[] = [
  { id: 'teacher_dashboard', label: 'Vue d\'ensemble', icon: LayoutDashboard },
  { id: 'teacher_messages', label: 'Messagerie candidats', icon: MessageSquare },
  { id: 'teacher_content', label: 'Annales, corrigés & quiz', icon: FileText },
  { id: 'teacher_grading', label: 'Corrections & suivi', icon: ClipboardList },
  { id: 'forum', label: 'Forum & Réponses', icon: MessageSquare },
  { id: 'profile', label: 'Mon Profil', icon: User },
];

// Admin navigation items
const ADMIN_NAV: NavItem[] = [
  { id: 'admin_dashboard', label: 'Panneau Global', icon: LayoutDashboard },
  { id: 'admin_users', label: 'Utilisateurs & rôles', icon: Users },
  { id: 'admin_concours', label: 'Gérer les concours', icon: BookOpen },
  { id: 'admin_structure', label: 'Filières & sessions', icon: Settings },
  { id: 'admin_moderation', label: 'Validation & modération', icon: Shield },
  { id: 'forum', label: 'Modération Forum', icon: MessageSquare },
  { id: 'profile', label: 'Paramètres', icon: Settings },
];

export const NavigationSidebar: React.FC<NavigationSidebarProps> = ({
  activeView,
  setActiveView,
  onNewSimulation,
  userRole,
  onOpenNotifications,
  unreadNotifsCount,
}) => {
  // Choose nav items based on role
  const navItems =
    userRole === 'admin' ? ADMIN_NAV : userRole === 'enseignant' ? TEACHER_NAV : CANDIDATE_NAV;

  const roleLabel =
    userRole === 'admin'
      ? 'Administrateur'
      : userRole === 'enseignant'
      ? 'Enseignant & Jury'
      : 'Candidat';

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 flex-col z-40 shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div
          onClick={() => setActiveView(userRole === 'admin' ? 'admin_dashboard' : userRole === 'enseignant' ? 'teacher_dashboard' : 'dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl green-gradient flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-emerald-600/20 group-hover:scale-105 transition-all">
            P
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">Prep Concours</h1>
            <p className="text-[10px] text-emerald-600 font-semibold">Plateforme Intelligente</p>
          </div>
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-400 hover:text-slate-700 bg-slate-50 rounded-xl border border-slate-200 transition-colors"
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

      {/* Oral Simulation CTA Button (candidate only) */}
      {userRole === 'candidat' && (
        <div className="p-4 space-y-2">
          <button
            onClick={onNewSimulation}
            className="w-full green-gradient text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20 hover:opacity-90"
          >
            <Video className="w-4 h-4 text-emerald-100" />
            Simulateur Oral IA Live
          </button>
        </div>
      )}

      {/* Main Nav Items List */}
      <div className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar py-2 text-xs">
        <div className="text-[10px] uppercase font-bold text-slate-400 px-3 pt-1 pb-1">
          {roleLabel} — Espace
        </div>

        {navItems.map((item) => {
          const IconComp = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/20'
                  : `text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 ${item.color || ''}`
              }`}
            >
              <IconComp className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* Role Switcher & User Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="font-semibold text-slate-600 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-600" /> Rôle Actif :
          </span>
          <span className="rounded bg-white border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-700">
            {roleLabel}
          </span>
        </div>
      </div>
    </aside>
  );
};
