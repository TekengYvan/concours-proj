import React, { useCallback, useEffect, useState } from 'react';
import { Trophy, Crown, Medal, Award, TrendingUp, Users, Target } from 'lucide-react';
import { fetchLeaderboard } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from './DataState';
import { NavView } from '../types';

interface LeaderboardEntry {
  user: number;
  user_name: string;
  rank: number;
  quizzes_count: number;
  average_score: number;
  total_points: number;
  is_current_user: boolean;
}

export const LeaderboardView: React.FC<{ setActiveView: (view: NavView) => void }> = ({ setActiveView }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEntries(await fetchLeaderboard());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le classement est indisponible.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const current = entries.find((entry) => entry.is_current_user);
  const percentile = current && entries.length > 1
    ? Math.round(((entries.length - current.rank) / (entries.length - 1)) * 100)
    : null;

  const rankBadge = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-amber-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-700" />;
    return <span className="text-sm font-bold text-slate-400">#{rank}</span>;
  };

  if (loading) return <LoadingState label="Calcul du classement réel…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!entries.length) return <EmptyState title="Aucun classement pour le moment" description="Le classement apparaîtra après les premières tentatives de quiz enregistrées." action={<button onClick={() => setActiveView('quiz_exam')} className="pc-btn-primary">Passer un quiz</button>} />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2"><Trophy className="w-6 h-6 text-amber-500" /> Classement de la plateforme</h1>
        <p className="text-slate-500 text-xs mt-1">Calculé uniquement à partir des tentatives de quiz réellement enregistrées.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Metric icon={<TrendingUp className="w-5 h-5" />} value={current ? `#${current.rank}` : '—'} label="Votre classement" color="amber" />
        <Metric icon={<Users className="w-5 h-5" />} value={String(entries.length)} label="Candidats classés" color="emerald" />
        <Metric icon={<Target className="w-5 h-5" />} value={percentile === null ? '—' : `${percentile}e percentile`} label="Votre percentile" color="blue" />
      </div>

      <div className="pc-card divide-y divide-slate-100">
        {entries.map((entry) => (
          <div key={entry.user} className={`p-4 sm:p-5 flex items-center gap-4 ${entry.is_current_user ? 'bg-emerald-50/70' : ''}`}>
            <div className="w-10 flex justify-center shrink-0">{rankBadge(entry.rank)}</div>
            <span className="w-11 h-11 rounded-full grid place-items-center bg-slate-100 text-slate-600 font-black border border-slate-200 shrink-0">{entry.user_name.trim().charAt(0).toUpperCase() || '?'}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><h4 className="text-sm font-bold text-slate-900 truncate">{entry.user_name}</h4>{entry.is_current_user && <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Vous</span>}</div>
              <p className="text-[11px] text-slate-500">{entry.quizzes_count} tentative{entry.quizzes_count > 1 ? 's' : ''} · moyenne {entry.average_score}%</p>
            </div>
            <div className="text-right shrink-0"><span className="block text-lg font-extrabold text-emerald-600">{entry.total_points}</span><span className="text-[10px] text-slate-400 uppercase">points cumulés</span></div>
          </div>
        ))}
      </div>

      <div className="green-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3"><Award className="w-8 h-8" /><div><h3 className="text-sm font-bold">Continuez votre préparation</h3><p className="text-xs text-emerald-50">Chaque quiz terminé enregistre automatiquement votre résultat.</p></div></div>
        <button onClick={() => setActiveView('quiz_exam')} className="bg-white text-emerald-700 font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg whitespace-nowrap">Accéder aux quiz</button>
      </div>
    </div>
  );
};

const Metric: React.FC<{ icon: React.ReactNode; value: string; label: string; color: 'amber' | 'emerald' | 'blue' }> = ({ icon, value, label, color }) => {
  const tones = { amber: 'bg-amber-50 border-amber-200 text-amber-600', emerald: 'bg-emerald-50 border-emerald-200 text-emerald-600', blue: 'bg-blue-50 border-blue-200 text-blue-600' };
  return <div className="pc-card p-5 flex items-center gap-4"><div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${tones[color]}`}>{icon}</div><div><span className="block text-xl font-bold text-slate-900">{value}</span><span className="text-[11px] text-slate-500">{label}</span></div></div>;
};
