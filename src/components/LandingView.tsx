import React, { useState } from 'react';
import { UserRole, ThemeMode } from '../types';
import { MOCK_CONCOURS, MOCK_SUBSCRIPTION_PLANS } from '../data/mockData';
import {
  Sparkles,
  ShieldCheck,
  Video,
  FileText,
  Award,
  CheckCircle2,
  Users,
  Compass,
  ArrowRight,
  Sun,
  Moon,
  UserCheck,
  Building2,
  GraduationCap,
  Star,
  Check,
  ChevronRight,
  Search,
  BookOpen,
  PlayCircle,
  Clock,
  TrendingUp,
  MessageSquare
} from 'lucide-react';

interface LandingViewProps {
  onLoginClick: (role: UserRole) => void;
  onExploreConcours: () => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onLoginClick,
  onExploreConcours,
  themeMode,
  onToggleTheme,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');

  const categories = [
    'Tous',
    'ENAM (Administration)',
    'IAI (Informatique)',
    'Police & Sécurité',
    'FMSB Médecine',
    'Magistrature & Droit'
  ];

  return (
    <div className={`min-h-screen ${themeMode === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'} font-sans transition-colors duration-300`}>
      
      {/* Udemy-style Top Header Navbar */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b ${themeMode === 'light' ? 'bg-white/95 border-slate-200' : 'bg-slate-900/95 border-slate-800'} px-4 sm:px-8 py-3 flex items-center justify-between gap-4`}>
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-purple-600/20 font-extrabold text-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight block leading-none">Prep Concours IA</span>
            <span className="text-[10px] text-purple-400 font-bold tracking-wider uppercase">Élite Nationale</span>
          </div>
        </div>

        {/* Center Search Input (Udemy Style) */}
        <div className="hidden lg:flex flex-1 max-w-xl mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Que voulez-vous réviser ? (ex: ENAM, IAI, Droit Administratif, Oral IA)..."
              className={`w-full text-xs rounded-full pl-10 pr-4 py-2.5 border focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                themeMode === 'light' ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
              }`}
            />
          </div>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-bold text-slate-300">
          <a href="#courses" className="hover:text-purple-400 transition-colors">Catalogue Formations</a>
          <a href="#features" className="hover:text-purple-400 transition-colors">Outils & Oral IA</a>
          <a href="#roles" className="hover:text-purple-400 transition-colors">Espaces Multi-Rôles</a>
          <a href="#pricing" className="hover:text-purple-400 transition-colors">Abonnements</a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-xl border transition-colors ${
              themeMode === 'light'
                ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title="Changer de thème (Clair / Sombre)"
          >
            {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          <button
            onClick={() => onLoginClick('candidat')}
            className="hidden sm:block text-xs font-bold px-4 py-2 rounded-xl hover:bg-slate-800/20 transition-colors"
          >
            Se Connecter
          </button>

          <button
            onClick={() => onLoginClick('candidat')}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-purple-600/20 transition-all flex items-center gap-2"
          >
            S'Inscrire <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 text-purple-400 text-xs font-bold border border-purple-500/20 shadow-sm">
            <Sparkles className="w-4 h-4 text-purple-400" />
            N°1 de la Préparation Intelligente aux Concours d'Élite 2024-2025
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Réussissez vos Concours de l'<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-500">ENAM, IAI, ENS, Police & FMSB</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Formez-vous avec les <strong>Annales officielles corrigées (2014-2023)</strong>, le <strong>Simulateur d'Oral Live par IA</strong>, des <strong>Jalons Checkpoints</strong> et un encadrement par des <strong>Tuteurs agrégés</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onLoginClick('candidat')}
              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-xl shadow-purple-600/25 transition-all flex items-center justify-center gap-2"
            >
              Accéder au Catalogue & Cours <ChevronRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => onLoginClick('candidat')}
              className={`w-full sm:w-auto font-bold text-sm px-6 py-3.5 rounded-2xl border transition-all flex items-center justify-center gap-2 ${
                themeMode === 'light'
                  ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Video className="w-4 h-4 text-purple-400" /> Tester le Simulateur d'Oral IA
            </button>
          </div>

          {/* Social Proof Stats Bar */}
          <div className="pt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto border-t border-slate-800/40">
            <div>
              <span className="block text-2xl font-extrabold text-purple-400">50 000+</span>
              <span className="text-xs text-slate-400 font-medium">Candidats Formés</span>
            </div>
            <div>
              <span className="block text-2xl font-extrabold text-emerald-400">98.4%</span>
              <span className="text-xs text-slate-400 font-medium">Satisfaction Candidats</span>
            </div>
            <div>
              <span className="block text-2xl font-extrabold text-blue-400">12 000+</span>
              <span className="text-xs text-slate-400 font-medium">Sujets Corrigés</span>
            </div>
            <div>
              <span className="block text-2xl font-extrabold text-amber-400">150+</span>
              <span className="text-xs text-slate-400 font-medium">Agrégés & Jurys</span>
            </div>
          </div>
        </div>
      </section>

      {/* Udemy-Style Featured Concours Courses Ribbon */}
      <section id="courses" className="py-12 px-4 sm:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold">Formations & Concours Populaire</h2>
            <p className="text-xs text-slate-400 mt-1">Sélection de cursus complets élaborés par les correcteurs des jurys officiels.</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_CONCOURS.slice(0, 3).map((conc, idx) => (
            <div
              key={conc.id}
              onClick={() => onLoginClick('candidat')}
              className={`cursor-pointer rounded-2xl border transition-all duration-300 hover:shadow-2xl overflow-hidden flex flex-col justify-between ${
                themeMode === 'light' ? 'bg-white border-slate-200 hover:border-purple-500' : 'bg-slate-900 border-slate-800 hover:border-purple-500/50'
              }`}
            >
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="px-2.5 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold uppercase">
                    {conc.category}
                  </span>
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> 4.9
                  </span>
                </div>

                <h3 className="text-base font-bold leading-snug">{conc.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{conc.description}</p>

                <div className="pt-2 text-xs text-slate-400 space-y-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    <span>Inscrits : <strong>{conc.enrolled.toLocaleString()}</strong> candidats</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Session : <strong>{conc.nextSession}</strong></span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-400">Accès Réseau National</span>
                  <button className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1">
                    Consulter <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Role Picker Section (Candidat, Enseignant, Admin Flow) */}
      <section id="roles" className={`py-16 px-4 sm:px-8 border-y ${themeMode === 'light' ? 'bg-slate-100/80 border-slate-200' : 'bg-slate-900/50 border-slate-800'}`}>
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Espaces Multi-Rôles Dédiés</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">Une Expérience Sur-Mesure Selon Votre Profil</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
              Choisissez votre rôle pour accéder instantanément à l'interface correspondante.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidat Card */}
            <div
              onClick={() => onLoginClick('candidat')}
              className={`cursor-pointer rounded-3xl p-6 border transition-all hover:scale-[1.02] flex flex-col justify-between space-y-6 ${
                themeMode === 'light' ? 'bg-white border-slate-200 hover:border-purple-500 shadow-md' : 'bg-slate-900 border-slate-800 hover:border-purple-500 shadow-xl'
              }`}
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-purple-400 uppercase">Espace Candidat</span>
                  <h3 className="text-lg font-bold mt-1">Préparation & Révisions</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Accédez aux modules de cours, jalons checkpoints, examens blancs chronométrés, flashcards et simulateur d'oral IA.
                  </p>
                </div>
              </div>

              <button className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2">
                Entrer comme Candidat <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Enseignant Card */}
            <div
              onClick={() => onLoginClick('enseignant')}
              className={`cursor-pointer rounded-3xl p-6 border transition-all hover:scale-[1.02] flex flex-col justify-between space-y-6 ${
                themeMode === 'light' ? 'bg-white border-slate-200 hover:border-blue-500 shadow-md' : 'bg-slate-900 border-slate-800 hover:border-blue-500 shadow-xl'
              }`}
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-blue-400 uppercase">Espace Enseignant / Jury</span>
                  <h3 className="text-lg font-bold mt-1">Correction & Encadrement</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Publiez des corrigés officiels, évaluez les compositions individuelles des étudiants et animez des sessions de coaching.
                  </p>
                </div>
              </div>

              <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2">
                Entrer comme Enseignant <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Admin Card */}
            <div
              onClick={() => onLoginClick('admin')}
              className={`cursor-pointer rounded-3xl p-6 border transition-all hover:scale-[1.02] flex flex-col justify-between space-y-6 ${
                themeMode === 'light' ? 'bg-white border-slate-200 hover:border-amber-500 shadow-md' : 'bg-slate-900 border-slate-800 hover:border-amber-500 shadow-xl'
              }`}
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-amber-400 uppercase">Panneau Admin Global</span>
                  <h3 className="text-lg font-bold mt-1">Supervision & Gestion</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Gérez les comptes utilisateurs, le calendrier officiel des concours, la modération et le suivi des abonnements.
                  </p>
                </div>
              </div>

              <button className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2">
                Entrer comme Admin <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className={`py-16 px-4 sm:px-8 border-t ${themeMode === 'light' ? 'bg-slate-100/70 border-slate-200' : 'bg-slate-900/40 border-slate-800'}`}>
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Abonnements Freemium</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold">Des Formules Accessibles à Tous Les Candidats</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-3xl p-6 border flex flex-col justify-between space-y-6 ${
                  plan.recommended
                    ? 'border-purple-500 bg-slate-900 text-white ring-2 ring-purple-500 shadow-2xl'
                    : themeMode === 'light'
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="space-y-4">
                  {plan.badge && (
                    <span className="text-[10px] font-bold px-3 py-1 bg-purple-600 text-white rounded-full uppercase tracking-wider inline-block">
                      {plan.badge}
                    </span>
                  )}
                  <div>
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{plan.description}</p>
                  </div>

                  <div className="pt-2">
                    <span className="text-3xl font-extrabold">{plan.price}</span>
                    <span className="text-xs text-slate-400 ml-1">{plan.period}</span>
                  </div>

                  <ul className="space-y-2 pt-2 text-xs">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onLoginClick('candidat')}
                  className={`w-full py-3 rounded-xl font-bold text-xs transition-all ${
                    plan.recommended
                      ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  Choisir cette formule
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-12 px-4 sm:px-8 text-xs ${themeMode === 'light' ? 'bg-white border-slate-200 text-slate-600' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-white text-sm">Prep Concours IA</span>
          </div>

          <p className="text-center text-slate-400">
            © 2025 Prep Concours IA - Plateforme Nationale de Préparation Intelligente aux Concours. Contact : contact@prep-concours.cm
          </p>

          <div className="flex gap-4 font-medium">
            <a href="#" className="hover:text-purple-400">Mentions Légales</a>
            <a href="#" className="hover:text-purple-400">Confidentialité</a>
            <a href="#" className="hover:text-purple-400">Aide & FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
