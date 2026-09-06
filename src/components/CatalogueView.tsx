import React, { useState, useEffect } from 'react';
import { Concourse } from '../types';
import {
  Search,
  Users,
  Clock,
  ArrowRight,
  Star,
  BookOpen,
  Filter,
  Calendar,
  Award,
  Sparkles
} from 'lucide-react';
import { fetchConcours } from '../services/api';
import { mapConcours } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface CatalogueViewProps {
  onSelectConcourse: (conc: Concourse) => void;
  onStartSimulation: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  blue: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  red: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  purple: 'bg-slate-50 text-slate-700 border-slate-200',
  cyan: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  indigo: 'bg-slate-50 text-slate-700 border-slate-200'
};

export const CatalogueView: React.FC<CatalogueViewProps> = ({
  onSelectConcourse,
  onStartSimulation,
}) => {
  const [concoursList, setConcoursList] = useState<Concourse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadConcours() {
      try {
        const list = await fetchConcours();
        if (Array.isArray(list)) {
          setConcoursList(list.map(mapConcours));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Impossible de charger le catalogue.');
      } finally {
        setLoading(false);
      }
    }
    loadConcours();
  }, []);

  const categories = ['Tous', ...Array.from(new Set(concoursList.map((c) => c.category)))];

  const filteredConcours = concoursList.filter((conc) => {
    const matchesSearch =
      conc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conc.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tous' || conc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) return <LoadingState label="Chargement du catalogue officiel…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" /> Catalogue des Concours
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Découvrez tous les concours disponibles avec leur programme complet et leurs annales corrigées.
          </p>
        </div>
        <button
          onClick={onStartSimulation}
          className="green-gradient text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" /> Tester l'Oral IA
        </button>
      </div>

      {/* Filters Bar */}
      <div className="pc-card p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un concours (ENAM, IAI, Police...)"
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Concours Grid */}
      {filteredConcours.length === 0 && <EmptyState title="Aucun concours trouvé" description="Aucune fiche officielle ne correspond à vos filtres." />}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredConcours.map((conc) => (
          <div
            key={conc.id}
            onClick={() => onSelectConcourse(conc)}
            className="cursor-pointer pc-card p-5 flex flex-col justify-between space-y-4 pc-transition"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start gap-2">
                <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase ${CATEGORY_COLORS[conc.categoryColor]}`}>
                  {conc.category}
                </span>
                {conc.sourceUrl && <a href={conc.sourceUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()} className="text-[10px] font-bold text-emerald-700 hover:underline">Source officielle</a>}
              </div>

              <h3 className="text-base font-bold text-slate-900 leading-snug">{conc.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{conc.description}</p>

              <div className="pt-2 text-xs text-slate-500 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Inscrits : <strong className="text-slate-700">{conc.enrolled.toLocaleString()}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Session : <strong className="text-slate-700">{conc.nextSession}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Épreuves : <strong className="text-slate-700">{conc.examDate ? new Date(conc.examDate).toLocaleDateString('fr-FR') : 'À confirmer'}</strong></span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-emerald-600">{conc.modulesCount} Modules</span>
              <span className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all">
                Consulter <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
