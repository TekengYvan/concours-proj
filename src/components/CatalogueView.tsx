import React, { useState } from 'react';
import { MOCK_CONCOURS } from '../data/mockData';
import { Concourse } from '../types';
import {
  Search,
  Filter,
  Calendar,
  Users,
  Award,
  BookOpen,
  ArrowRight,
  Sparkles,
  Star,
  Clock,
  PlayCircle,
  CheckCircle2,
  Bookmark,
  TrendingUp,
  GraduationCap,
  Eye,
  ShieldCheck
} from 'lucide-react';

interface CatalogueViewProps {
  onSelectConcourse: (concourse: Concourse) => void;
  onStartSimulation: () => void;
}

export const CatalogueView: React.FC<CatalogueViewProps> = ({
  onSelectConcourse,
  onStartSimulation,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('Tous');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const categories = [
    'Tous',
    'Administratif',
    'Ingénierie & Tech',
    'Militaire & Sécurité',
    'Santé',
    'Justice & Droit',
    'Finances',
    'Enseignement (ENS)',
  ];

  const levels = ['Tous', 'Bac', 'Bac+3 (Licence)', 'Bac+5 (Master)'];

  const filteredConcours = MOCK_CONCOURS.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Tous' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleSave = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Udemy-Style Hero Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Catalogue de Formation & Préparation Concours 2024-2025
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
            Apprenez auprès des Correcteurs Officiels & Majors de Promotion
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Parcourez nos cursus complets pour l'<strong>ENAM</strong>, l'<strong>IAI</strong>, l'<strong>ENS</strong>, la <strong>Police</strong> et la <strong>FMSB</strong>. Cours vidéo, annales corrigées, fiches de synthèse et jurys d'oral virtuels.
          </p>

          {/* Search bar inside Hero */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une formation ou un concours (ex: ENAM Cycle A, IAI, FMSB...)..."
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-2xl pl-11 pr-4 py-3 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none shadow-inner"
              />
            </div>
            <button
              onClick={onStartSimulation}
              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs px-6 py-3 rounded-2xl shadow-lg shadow-purple-600/20 transition-all shrink-0 flex items-center justify-center gap-2"
            >
              <PlayCircle className="w-4 h-4" /> Tester l'Oral IA
            </button>
          </div>
        </div>
      </div>

      {/* Filter Ribbon bar (Udemy Style) */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-purple-400" /> Catégories de Concours ({filteredConcours.length})
          </div>
          <span className="text-[11px] text-slate-400 font-medium">Affichage des programmes mis à jour 2025</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Course Cards Grid (Udemy Style Layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredConcours.map((conc, idx) => {
          const isSaved = savedIds.includes(conc.id);
          const mockRating = (4.8 + (idx % 3) * 0.1).toFixed(1);
          const mockReviews = 450 + idx * 120;
          const mockDuration = `${24 + idx * 6} heures de cours • 42 modules`;

          return (
            <div
              key={conc.id}
              onClick={() => onSelectConcourse(conc)}
              className="bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-purple-950/20 group cursor-pointer"
            >
              <div>
                {/* Visual Header / Thumbnail simulator */}
                <div className="relative h-44 bg-slate-950 p-4 flex flex-col justify-between border-b border-slate-800 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/80 to-purple-950/30 opacity-90" />
                  
                  {/* Top Badges */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      {conc.category}
                    </span>

                    <button
                      onClick={(e) => toggleSave(e, conc.id)}
                      className={`p-2 rounded-xl border transition-all ${
                        isSaved
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                      title="Sauvegarder dans mes favoris"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title Preview in Thumbnail */}
                  <div className="relative z-10">
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 inline-block mb-1">
                      BESTSELLER JURY
                    </span>
                    <h3 className="text-base font-extrabold text-white leading-snug group-hover:text-purple-300 transition-colors">
                      {conc.title}
                    </h3>
                  </div>
                </div>

                {/* Course Details Content */}
                <div className="p-5 space-y-3">
                  {/* Instructor Tag */}
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                    <span>Inscrits: <strong className="text-white">{conc.enrolled.toLocaleString()}</strong> candidats</span>
                  </div>

                  {/* Rating Stars & Student Count */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-extrabold text-amber-400">{mockRating}</span>
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-400">({mockReviews} avis)</span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {conc.description}
                  </p>

                  {/* Key Metadata */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      <span>{mockDuration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      <span>Prochaine épreuve : <strong className="text-white">{conc.nextSession}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-5 pt-0">
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Inclus dans :</span>
                    <span className="text-xs font-bold text-emerald-400">Accès Premium / Gratuit</span>
                  </div>

                  <button
                    onClick={() => onSelectConcourse(conc)}
                    className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-purple-600/20 transition-all"
                  >
                    Voir le Cursus <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
