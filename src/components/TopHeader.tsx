import React, { useState } from 'react';
import { NavView, UserRole } from '../types';
import { Bell, HelpCircle, User, Menu, X, Sparkles, BookOpen, FileText, Award, Layers, Calendar, Video, MessageSquare, Compass, CreditCard, BarChart3, UserCheck, Shield } from 'lucide-react';

interface TopHeaderProps {
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  sessionTimeFormatted: string;
  onNotificationsClick: () => void;
  userName: string;
  userRole: UserRole;
  onLogout: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  setActiveView,
  sessionTimeFormatted,
  onNotificationsClick,
  userName,
  userRole,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const viewTitles: Record<NavView, string> = {
    landing: 'Page d\'Accueil & Présentation',
    dashboard: 'Tableau de Bord & Résumé',
    checkpoints: 'Jalons & Checkpoints de Progression',
    catalogue: 'Catalogue Complet des Concours',
    concourse_detail: 'Détail & Épreuves du Concours',
    past_papers: 'Annales & Corrigés Officiels',
    quiz_exam: 'Examens Blancs & Quiz',
    flashcards: 'Flashcards & Répétition Espacée',
    ai_quiz_gen: 'Générateur de Quiz par IA',
    calendar: 'Planning & Calendrier de Révision',
    forum: 'Forum & Groupe d\'Étude',
    simulations: 'Simulateur d\'Oral IA Live',
    tutors: 'Tuteurs Agrégés & Assistance IA',
    orientation: 'Conseiller d\'Orientation IA',
    mental_health: 'Sérénité & Gestion du Stress',
    pricing: 'Offres & Abonnements Freemium',
    analytics: 'Statistiques Détaillées Candidat',
    profile: 'Mon Profil & Paramètres',
    teacher_dashboard: 'Espace Enseignant / Jury',
    admin_dashboard: 'Panneau d\'Administration Global',
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden bg-slate-900 border-b border-slate-800 flex justify-between items-center w-full px-4 h-14 shrink-0 relative z-40 text-slate-100">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-300 hover:text-white bg-slate-800 rounded-lg border border-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-bold text-xs text-white truncate max-w-[180px]">
            {viewTitles[activeView] || 'Prep Concours'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNotificationsClick}
            className="p-1.5 text-slate-300 hover:text-white bg-slate-800 rounded-lg border border-slate-700 relative"
          >
            <Bell className="w-4 h-4" />
          </button>
          <img
            alt="User Avatar"
            onClick={() => setActiveView('profile')}
            className="w-7 h-7 rounded-full border border-slate-700 cursor-pointer object-cover"
            src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80"
          />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col p-5 overflow-y-auto space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              Navigation Prep Concours
            </h2>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1 text-xs">
            {[
              { id: 'dashboard', label: 'Tableau de Bord', icon: BookOpen },
              { id: 'catalogue', label: 'Catalogue Concours', icon: BookOpen },
              { id: 'past_papers', label: 'Anciennes Épreuves', icon: FileText },
              { id: 'quiz_exam', label: 'Quiz & Examens Blancs', icon: Award },
              { id: 'flashcards', label: 'Flashcards', icon: Layers },
              { id: 'ai_quiz_gen', label: 'Générateur Quiz IA', icon: Sparkles },
              { id: 'calendar', label: 'Calendrier Révision', icon: Calendar },
              { id: 'simulations', label: 'Simulateur Oral IA', icon: Video },
              { id: 'forum', label: 'Forum & Entraide', icon: MessageSquare },
              { id: 'tutors', label: 'Tuteurs Agrégés', icon: UserCheck },
              { id: 'orientation', label: 'Bilan Orientation IA', icon: Compass },
              { id: 'pricing', label: 'Abonnements', icon: CreditCard },
              { id: 'analytics', label: 'Statistiques', icon: BarChart3 },
              { id: 'profile', label: 'Mon Profil', icon: User },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id as NavView);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl font-medium flex items-center gap-2.5 ${
                    activeView === item.id ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <IconComp className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop Header */}
      <header className="hidden lg:flex bg-slate-900 border-b border-slate-800 justify-between items-center w-full px-8 h-16 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-white tracking-tight">
            {viewTitles[activeView]}
          </h2>
          {activeView === 'simulations' && (
            <span className="px-2.5 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-[11px] font-bold uppercase tracking-wider">
              Session Live IA
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs">
          {activeView === 'simulations' && (
            <div className="flex items-center text-slate-300 font-medium bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping mr-2" />
              <span>Chronomètre: {sessionTimeFormatted} / 30:00</span>
            </div>
          )}

          {/* User Role Badge */}
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
            userRole === 'admin'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : userRole === 'enseignant'
              ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
          }`}>
            {userRole}
          </span>

          <button
            onClick={onNotificationsClick}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl border border-slate-700 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            onClick={() =>
              alert(
                "Prep Concours Platform:\nPlateforme complète de préparation avec IA.\nPour tout support pédagogique: contact@prep-concours.cm"
              )
            }
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl border border-slate-700 transition-colors"
            title="Guide & Aide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <div className="h-6 w-px bg-slate-800 mx-1" />

          {/* User Profile Info */}
          <div
            onClick={() => setActiveView('profile')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img
              alt="Avatar"
              className="w-8 h-8 rounded-full border border-slate-700 group-hover:ring-2 group-hover:ring-blue-500 transition-all object-cover"
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80"
            />
            <span className="font-semibold text-slate-200 group-hover:text-white">
              {userName}
            </span>
          </div>
        </div>
      </header>
    </>
  );
};
