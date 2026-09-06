import React, { useEffect, useState } from 'react';
import { Concourse, SubscriptionPlan, UserRole } from '../types';
import { fetchConcours, fetchContent, fetchResources } from '../services/api';
import { mapConcours, mapPlan } from '../services/mappers';
import {
  Sparkles, ShieldCheck, Video, FileText, Award, CheckCircle2, Users, Compass,
  ArrowRight, Building2, GraduationCap, Star, Check, ChevronRight, Search,
  BookOpen, Clock, TrendingUp, MessageSquare, HeartPulse, Brain, Layers,
  Calendar
} from 'lucide-react';

interface LandingViewProps {
  onLoginClick: (role: UserRole) => void;
  onExploreConcours: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  onLoginClick,
  onExploreConcours,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [concours, setConcours] = useState<Concourse[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [publishedCourses, setPublishedCourses] = useState(0);
  const [publishedResources, setPublishedResources] = useState(0);

  useEffect(() => {
    Promise.all([fetchConcours(), fetchContent('subscription_plan'), fetchContent('course'), fetchResources()]).then(([items, planItems, courseItems, resourceItems]) => {
      setConcours(items.map(mapConcours));
      setPlans(planItems.map(mapPlan));
      setPublishedCourses(courseItems.length);
      setPublishedResources(resourceItems.length);
    }).catch(() => undefined);
  }, []);

  const categories = ['Tous', ...Array.from(new Set(concours.map((item) => item.category)))];

  // Filters concours based on selected category tab
  const filteredConcours = selectedCategory === 'Tous'
    ? concours
    : concours.filter(c => c.category === selectedCategory);
  const searchedConcours = filteredConcours.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(heroSearch.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Main public navigation */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-2xl green-gradient flex items-center justify-center text-white shadow-md shadow-emerald-600/10 font-black text-xl">
            P
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight block leading-none text-slate-900">Prep Concours</span>
            <span className="text-[9px] text-emerald-600 font-bold tracking-wider uppercase">Préparation aux concours</span>
          </div>
        </div>

        {/* Catalogue search */}
        <div className="hidden lg:flex flex-1 max-w-xl mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Que voulez-vous réviser ? (ex: ENAM, IAI, Droit Public, Oral IA)..."
              className="w-full text-xs rounded-xl pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-all text-slate-800"
            />
          </div>
        </div>

        {/* Navigation links */}
        <nav className="hidden xl:flex items-center gap-6 text-xs font-bold text-slate-600">
          <a href="#courses" className="hover:text-emerald-600 transition-colors">Catalogue Filières</a>
          <a href="#features" className="hover:text-emerald-600 transition-colors">Outils IA</a>
          <a href="#roles" className="hover:text-emerald-600 transition-colors">Espaces Dédiés</a>
          <a href="#pricing" className="hover:text-emerald-600 transition-colors">Offres</a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => onLoginClick('candidat')}
            className="text-xs font-bold px-4 py-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Connexion
          </button>

          <button
            onClick={() => onLoginClick('candidat')}
            className="green-gradient text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-emerald-600/10 hover:opacity-95 transition-all flex items-center gap-2 active:scale-95"
          >
            S'inscrire <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-white to-slate-50/50 pt-16 pb-24 px-4 sm:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left text */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Dates sourcées et progression réellement enregistrée
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-slate-900">
              Préparez chaque épreuve, progressez chaque semaine et arrivez prêt le jour du concours.
            </h1>

            <p className="text-slate-500 text-sm sm:text-base max-w-2xl leading-relaxed">
              Un parcours de préparation complet : cours structurés, annales corrigées, examens blancs, coaching oral et suivi personnalisé pour transformer vos révisions en résultats concrets.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                onClick={onExploreConcours}
                className="w-full sm:w-auto green-gradient text-white font-extrabold text-xs px-8 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all hover:opacity-95 flex items-center justify-center gap-2 active:scale-95"
              >
                Explorer le Catalogue des Concours <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onLoginClick('candidat')}
                className="w-full sm:w-auto bg-white font-bold text-xs px-6 py-3.5 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4 text-emerald-600" /> Tester le Simulateur Oral IA
              </button>
            </div>

            <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl border-t border-slate-200 text-xs">
              <div>
                <span className="block text-xl font-extrabold text-slate-900">{concours.length}</span>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Fiches publiées</span>
              </div>
              <div>
                <span className="block text-xl font-extrabold text-slate-900">{publishedCourses}</span>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Cours publiés</span>
              </div>
              <div>
                <span className="block text-xl font-extrabold text-slate-900">{publishedResources}</span>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Ressources disponibles</span>
              </div>
            </div>
          </div>

          {/* Right graphics banner */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div className="relative w-80 h-96 sm:w-96 sm:h-[450px] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-2xl flex flex-col justify-end">
              <img
                src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=85"
                alt="Étudiant noir concentré dans sa préparation"
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
              
              {/* Overlay card */}
              <div className="relative z-10 m-4 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-white/20 shadow-lg text-slate-900 space-y-1">
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-500" /> Votre préparation, en un regard
                </span>
                <h4 className="text-xs font-bold">Un plan clair pour maîtriser les épreuves écrites et orales.</h4>
                <div className="flex gap-1.5 pt-1.5">
                  <span className="text-[9px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">Cours & annales</span>
                  <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Suivi de progrès</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Published preparation paths */}
      <section id="courses" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Parcours de Préparation Disponibles</h2>
            <p className="text-xs text-slate-500 mt-1">Choisissez votre branche cible pour accéder aux programmes officiels de composition.</p>
          </div>

          {/* Filtering tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Concours Grid list */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchedConcours.map((conc) => (
            <div
              key={conc.id}
              onClick={() => onLoginClick('candidat')}
              className="cursor-pointer bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.01] transition-all flex flex-col justify-between"
            >
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
                    {conc.category}
                  </span>
                  {conc.verifiedAt && <span className="text-[10px] font-bold text-emerald-700">Source vérifiée</span>}
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">{conc.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{conc.description}</p>
                </div>

                <div className="pt-2 text-xs text-slate-500 space-y-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><Users className="w-4 h-4 text-emerald-600" /> Inscrits</span>
                    <strong className="text-slate-800">{conc.enrolled.toLocaleString()} candidats</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-emerald-600" /> Date des épreuves</span>
                    <strong className="text-slate-800">{conc.examDate ? new Date(conc.examDate).toLocaleDateString('fr-FR') : 'À confirmer'}</strong>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs font-extrabold text-emerald-600">Voir la fiche sourcée</span>
                  <button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition-all active:scale-95">
                    Préparer <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Feature Tours */}
      <section id="features" className="py-20 px-4 sm:px-8 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Outils Avancés Intégrés</span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900">Tous vos outils de préparation au même endroit</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Travaillez avec les contenus publiés, échangez avec les enseignants et utilisez des évaluations explicables fondées sur vos réponses.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Video, title: 'Simulateur d\'oral', desc: 'Transcrivez votre réponse, envoyez-la au coach et recevez une analyse structurée immédiatement.' },
              { icon: FileText, title: 'Ressources sourcées', desc: 'Consultez les documents publiés par les enseignants avec leur lien et leur auteur.' },
              { icon: Brain, title: 'Assistant documentaire', desc: 'Interrogez le catalogue et générez des exercices à partir de vos propres documents.' },
              { icon: Layers, title: 'Flashcards & Répétition Espacée', desc: 'Renforcez votre mémorisation à long terme grâce à nos séries de fiches mémo classées par niveau de difficulté.' },
              { icon: Calendar, title: 'Checkpoints de Progression', desc: 'Des jalons jalonnent votre préparation pour structurer vos objectifs hebdomadaires jusqu\'au jour J du concours.' },
              { icon: TrendingUp, title: 'Suivi personnel', desc: 'Suivez uniquement vos résultats réellement enregistrés et votre temps de travail.' }
            ].map((feat, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4 hover:shadow-lg transition-all duration-200">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <feat.icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-slate-800">{feat.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clear role charter: this makes the platform scope understandable before sign-in. */}
      <section className="border-y border-slate-200 bg-white px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Une plateforme, trois espaces sécurisés</p>
            <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">Chaque rôle a des responsabilités précises.</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Les candidats apprennent, les enseignants accompagnent et évaluent, l’administration pilote et garantit la qualité du contenu.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
              <GraduationCap className="mb-3 h-6 w-6 text-emerald-600" />
              <h3 className="font-bold text-slate-900">Candidat</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600">Cours, annales, quiz, examens blancs, oral IA, planning et suivi de progression.</p>
            </div>
            <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-5">
              <Users className="mb-3 h-6 w-6 text-purple-600" />
              <h3 className="font-bold text-slate-900">Enseignant / Jury</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600">Messagerie candidats, publication d’annales et corrigés, création de quiz, correction assistée et analyse des performances.</p>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5">
              <Building2 className="mb-3 h-6 w-6 text-amber-600" />
              <h3 className="font-bold text-slate-900">Administrateur</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600">Comptes et permissions, concours et sessions, cours et ressources, validation IA, modération et pilotage global.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Spaces roles selector */}
      <section id="roles" className="py-20 px-4 sm:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Plateforme Multi-Rôles</span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900">À Chaque Acteur Son Espace</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Que vous soyez candidat en étude, professeur évaluateur ou administrateur général du système.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidate card */}
            <div
              onClick={() => onLoginClick('candidat')}
              className="cursor-pointer bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between space-y-8 hover:scale-[1.01] hover:shadow-xl transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Espace Candidat</span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">Préparation Intensive</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Révisez les chapitres de cours, passez vos quiz blancs, suivez vos points de progression et simulez vos grands oraux de concours en direct.
                  </p>
                </div>
              </div>
              <button className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/10">
                Accéder au Cursus Candidat <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Teacher card */}
            <div
              onClick={() => onLoginClick('enseignant')}
              className="cursor-pointer bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between space-y-8 hover:scale-[1.01] hover:shadow-xl transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">Espace Enseignant / Jury</span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">Correction & Suivi</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Publiez des annales et corrigés sourcés. Évaluez les copies soumises avec l’assistance IA configurée et répondez aux candidats.
                  </p>
                </div>
              </div>
              <button className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-purple-600/10">
                Accéder à l'Espace Instructeur <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Admin card */}
            <div
              onClick={() => onLoginClick('admin')}
              className="cursor-pointer bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between space-y-8 hover:scale-[1.01] hover:shadow-xl transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Espace Admin</span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">Supervision Globale</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Administrez les comptes utilisateurs, éditez le catalogue sourcé des concours, modérez les contenus et publiez les offres d’abonnement.
                  </p>
                </div>
              </div>
              <button className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-600/10">
                Accéder au Panneau d'Administration <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Data transparency */}
      <section className="py-20 px-4 sm:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center pc-card p-8 sm:p-12 space-y-4">
          <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto" />
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Transparence des données</span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900">Aucun chiffre ni témoignage inventé</h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">Les dates et informations officielles affichent leur source. Les résultats, classements et progressions proviennent uniquement des activités réellement effectuées sur la plateforme.</p>
        </div>
      </section>

      {/* Pricing Section - Mobile Money emphasis */}
      <section id="pricing" className="py-20 px-4 sm:px-8 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Abonnements Accessibles</span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900">Une Formule Adaptée À Vos Objectifs</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Seules les offres réellement publiées sont affichées. Un paiement payant n’est lancé que lorsqu’un prestataire externe est configuré.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white border rounded-3xl p-6 flex flex-col justify-between space-y-6 ${
                  plan.recommended ? 'border-2 border-emerald-500 shadow-xl relative' : 'border-slate-200'
                }`}
              >
                {plan.recommended && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-bold px-3 py-1 bg-emerald-600 text-white rounded-full uppercase tracking-wider">
                    Offre mise en avant
                  </span>
                )}
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{plan.description}</p>
                  </div>

                  <div className="pt-2">
                    <span className="text-3xl font-black text-slate-900">{plan.price}</span>
                    <span className="text-xs text-slate-500 ml-1">/ {plan.period}</span>
                  </div>

                  <ul className="space-y-3 pt-2 text-xs text-slate-600">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onLoginClick('candidat')}
                  className={`w-full py-3 rounded-xl font-bold text-xs transition-all active:scale-95 ${
                    plan.recommended
                      ? 'green-gradient hover:opacity-95 text-white shadow-md shadow-emerald-600/10'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  Débuter ma préparation
                </button>
              </div>
            ))}
            {plans.length === 0 && (
              <div className="md:col-span-3 pc-card p-8 text-center text-xs text-slate-500">Aucune formule commerciale n’est publiée. Aucun tarif fictif n’est affiché.</div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4 sm:px-8 text-xs text-slate-500 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl green-gradient flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="font-extrabold text-slate-800 text-sm">Prep Concours</span>
          </div>

          <p className="text-center text-slate-400">
            © 2026 Prep Concours — Outil indépendant de préparation. Vérifiez toujours les arrêtés des organismes concernés.
          </p>

          <button onClick={onExploreConcours} className="font-semibold text-emerald-700 hover:underline">Voir les sources du catalogue</button>
        </div>
      </footer>
    </div>
  );
};
