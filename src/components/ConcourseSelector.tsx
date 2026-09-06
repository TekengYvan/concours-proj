import React, { useState, useEffect } from 'react';
import { Concourse } from '../types';
import { fetchConcours } from '../services/api';
import { mapConcours } from '../services/mappers';
import { GraduationCap, BookOpen } from 'lucide-react';

interface ConcourseSelectorProps {
  enrolledConcoursIds: string[];
  activeConcourseId: string;
  onSelectConcourse: (concourseId: string) => void;
  label?: string;
}

export const ConcourseSelector: React.FC<ConcourseSelectorProps> = ({
  enrolledConcoursIds,
  activeConcourseId,
  onSelectConcourse,
  label = 'Vos concours inscrits',
}) => {
  const [concoursList, setConcoursList] = useState<Concourse[]>([]);

  useEffect(() => {
    async function loadConcours() {
      try {
        const raw = await fetchConcours();
        if (Array.isArray(raw)) {
          setConcoursList(raw.map(mapConcours));
        }
      } catch { setConcoursList([]); }
    }
    loadConcours();
  }, []);

  const enrolled = concoursList.filter((c) => enrolledConcoursIds.includes(c.id));
  const list = enrolled.length > 0 ? enrolled : concoursList.slice(0, 3);
  const active = concoursList.find((c) => c.id === activeConcourseId) || list[0];

  const renderCard = (conc: Concourse) => {
    const isActive = conc.id === activeConcourseId;
    return (
      <button
        key={conc.id}
        onClick={() => onSelectConcourse(conc.id)}
        className={`flex-1 min-w-[180px] px-4 py-3 rounded-xl border text-left transition-all ${
          isActive
            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
            : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-2">
          <BookOpen
            className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}
          />
          <span
            className={`text-xs font-bold leading-snug ${
              isActive ? 'text-emerald-800' : 'text-slate-700'
            }`}
          >
            {conc.title}
          </span>
        </div>
        <div className="mt-1 text-[10px] text-slate-500 truncate">{conc.subjects?.[0] || conc.category}</div>
      </button>
    );
  };

  return (
    <div className="pc-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
          <GraduationCap className="w-4 h-4 text-emerald-600" /> {label}
        </h3>
        {active && (
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            Actif : {active.title}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {list.map(renderCard)}
      </div>
    </div>
  );
};

