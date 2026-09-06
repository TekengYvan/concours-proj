import React, { useState } from 'react';
import { NavView, UserRole } from '../types';
import {
  Bell,
  HelpCircle,
  User,
  Menu,
  X,
  Sparkles,
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
  Layers,
  Calendar,
  Video,
  MessageSquare,
  CreditCard,
  BarChart3,
  HeartPulse,
  LogOut,
  Shield,
  UserCheck,
  GraduationCap
} from 'lucide-react';

interface TopHeaderProps {
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  sessionTimeFormatted: string;
  onNotificationsClick: () => void;
  userName: string;
  avatarUrl?: string;
  userRole: UserRole;
  onLogout: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  setActiveView,
  sessionTimeFormatted,
  onNotificationsClick,
  userName,
  avatarUrl,
  userRole,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewTitles: Record<NavView, string> = {
    landing: 'Page d\'Accueil & Présentation',
    dashboard: 'Tableau de Bord du Candidat',
    checkpoints: 'Jalons & Checkpoints de Progression',
    catalogue: 'Catalogue Complet des Concours',
    concourse_detail: 'Détail & Épreuves du Concours',
    past_papers: 'Annales & Corrigés Officiels',
    quiz_exam: 'Examens Blancs & Quiz',
    flashcards: 'Flashcards & Répétition Espacée',
    ai_quiz_gen: 'Générateur de Quiz par IA',
    catalog_public: 'Catalogue Public',
    calendar: 'Planning & Calendrier de Révision',
    forum: 'Forum & Groupe d\'Étude',
    simulations: 'Simulateur d\'Oral IA Live',
    tutors: 'Enseignants & Assistance',
    orientation: 'Conseiller d\'Orientation IA',
    mental_health: 'Sérénité & Gestion du Stress',
    pricing: 'Offres & Abonnements',
    analytics: 'Statistiques & Performances',
    profile: 'Mon Profil & Paramètres',
    teacher_dashboard: 'Espace Enseignant / Jury',
    teacher_messages: 'Messagerie des Candidats',
    teacher_content: 'Publication de Contenu Pédagogique',
    teacher_grading: 'Corrections et Suivi des Candidats',
    admin_dashboard: 'Panneau d\'Administration Global',
    admin_users: 'Gestion des Utilisateurs et Rôles',
    admin_concours: 'Gestion des Concours et Ressources',
    admin_structure: 'Filières, Matières et Sessions',
    admin_moderation: 'Validation et Modération des Contenus',
    auth: 'Authentification',
    resources: 'Bibliothèque de Ressources',
    courses: 'Cours & Leçons',
    leaderboard: 'Classement de la plateforme',
    full_exam: 'Examen Blanc Complet',
  };

  const roleBadge = {
    admin: { label: 'Admin', icon: Shield, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    enseignant: { label: 'Enseignant', icon: UserCheck, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    candidat: { label: 'Candidat', icon: GraduationCap, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  }[userRole];

  const RoleIcon = roleBadge.icon;

  const mobileNavItems: { id: NavView; label: string; icon: React.ElementType }[] =
    userRole === 'admin'
      ? [
          { id: 'admin_dashboard', label: 'Panneau global', icon: LayoutDashboard },
          { id: 'admin_users', label: 'Utilisateurs et rôles', icon: UserCheck },
          { id: 'admin_concours', label: 'Gérer les concours', icon: BookOpen },
          { id: 'admin_structure', label: 'Filières et sessions', icon: Calendar },
          { id: 'admin_moderation', label: 'Validation contenus', icon: Shield },
          { id: 'forum', label: 'Modération forum', icon: MessageSquare },
          { id: 'profile', label: 'Paramètres', icon: User },
        ]
      : userRole === 'enseignant'
        ? [
            { id: 'teacher_dashboard', label: 'Espace enseignant', icon: LayoutDashboard },
            { id: 'teacher_messages', label: 'Messagerie candidats', icon: MessageSquare },
            { id: 'teacher_content', label: 'Annales, corrigés et quiz', icon: FileText },
            { id: 'teacher_grading', label: 'Corrections et suivi', icon: Award },
            { id: 'forum', label: 'Forum et réponses', icon: MessageSquare },
            { id: 'profile', label: 'Mon profil', icon: User },
          ]
        : [
            { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
            { id: 'catalogue', label: 'Catalogue concours', icon: BookOpen },
            { id: 'courses', label: 'Cours et leçons', icon: GraduationCap },
            { id: 'quiz_exam', label: 'Quiz et examens blancs', icon: Award },
            { id: 'calendar', label: 'Calendrier révision', icon: Calendar },
            { id: 'simulations', label: 'Simulateur oral IA', icon: Video },
            { id: 'forum', label: 'Forum et entraide', icon: MessageSquare },
            { id: 'profile', label: 'Mon profil', icon: User },
          ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden bg-white border-b border-slate-200 flex justify-between items-center w-full px-4 h-14 shrink-0 relative z-40 text-slate-900">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-50 rounded-lg border border-slate-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-bold text-xs text-slate-800 truncate max-w-[180px]">
            {viewTitles[activeView] || 'Prep Concours'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNotificationsClick}
            className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-50 rounded-lg border border-slate-200 relative"
          >
            <Bell className="w-4 h-4" />
          </button>
          <img
            alt="User Avatar"
            onClick={() => setActiveView('profile')}
            className="w-7 h-7 rounded-full border border-slate-200 cursor-pointer object-cover"
            src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80"
          />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col p-5 overflow-y-auto space-y-4">
          <div className="flex justify-between items-center border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-600" /> Navigation Prep Concours
            </h2>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1 text-xs">
            {mobileNavItems.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id as NavView);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl font-medium flex items-center gap-2.5 ${
                    activeView === item.id ? 'bg-emerald-600 text-white font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <IconComp className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
            <button
              onClick={() => { setMobileMenuOpen(false); onLogout(); }}
              className="w-full text-left px-3 py-2.5 rounded-xl font-medium flex items-center gap-2.5 text-rose-600 bg-rose-50 hover:bg-rose-100"
            >
              <LogOut className="w-4 h-4" /> Se déconnecter
            </button>
          </div>
        </div>
      )}

      {/* Desktop Header */}
      <header className="hidden lg:flex bg-white border-b border-slate-200 justify-between items-center w-full px-8 h-16 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            {viewTitles[activeView]}
          </h2>
          {activeView === 'simulations' && (
            <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-[11px] font-bold uppercase tracking-wider">
              Session Live IA
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs">
          {activeView === 'simulations' && (
            <div className="flex items-center text-slate-600 font-medium bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping mr-2" />
              <span>Session active : {sessionTimeFormatted}</span>
            </div>
          )}

          {/* User Role Badge */}
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border flex items-center gap-1 ${roleBadge.color}`}>
            <RoleIcon className="w-3 h-3" /> {roleBadge.label}
          </span>

          <button
            onClick={onNotificationsClick}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 rounded-xl border border-slate-200 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveView('resources')}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 rounded-xl border border-slate-200 transition-colors"
            title="Guide & Aide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <div className="h-6 w-px bg-slate-200 mx-1" />

          {/* User Profile Info */}
          <div
            onClick={() => setActiveView('profile')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {avatarUrl ? <img
              alt={`Avatar de ${userName}`}
              className="w-8 h-8 rounded-full border border-slate-200 group-hover:ring-2 group-hover:ring-emerald-500 transition-all object-cover"
              src={avatarUrl}
            /> : <span className="w-8 h-8 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 grid place-items-center text-xs font-black">{userName?.trim().charAt(0).toUpperCase() || '?'}</span>}
            <span className="font-semibold text-slate-700 group-hover:text-slate-900">
              {userName}
            </span>
          </div>

          {/* Logout button */}
          <button
            onClick={onLogout}
            className="p-2 text-slate-500 hover:text-rose-600 bg-slate-50 rounded-xl border border-slate-200 transition-colors"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>
    </>
  );
};
