import React, { useState } from 'react';
import { Sparkles, Compass, ArrowRight, CheckCircle2, Loader2, ExternalLink, AlertCircle } from 'lucide-react';
import { orientationChat } from '../services/api';

export const OrientationView: React.FC = () => {
  const [diploma, setDiploma] = useState('');
  const [interests, setInterests] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<any | null>(null);
  const [error, setError] = useState('');

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      setError('');
      const data = await orientationChat({ diploma, interest: interests });
      setRecommendation(data);
    } catch (err) {
      setRecommendation(null);
      setError(err instanceof Error ? err.message : 'Le service d’orientation est indisponible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Compass className="w-6 h-6 text-emerald-600" /> Conseiller d'Orientation Académique & Carrière IA
        </h1>
        <p className="text-xs text-slate-500 mt-1">Obtenez des pistes à vérifier dans les arrêtés officiels ; l’outil ne garantit jamais votre éligibilité.</p>
      </div>

      <div className="pc-card p-6 space-y-5">
        <form onSubmit={handleConsult} className="space-y-4">
          {error && <p className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</p>}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Votre Diplôme Actuel ou Niveau d'Études</label>
            <input type="text" required value={diploma} onChange={(e) => setDiploma(e.target.value)} placeholder="Ex: Bac C, Licence en Informatique, Master 2 Droit..." className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Vos Domaines d'Intérêt & Objectifs Professionnels</label>
            <textarea rows={3} value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Ex: Passionné par la cyber-sécurité, la justice, le commandement militaire ou la santé..." className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          </div>

          <button type="submit" disabled={loading} className="w-full green-gradient text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:opacity-90 disabled:opacity-50">
            {loading ? (<><Loader2 className="w-4 h-4 animate-spin" /> Analyse de vos opportunités en cours...</>) : (<><Sparkles className="w-4 h-4" /> Lancer le Bilan d'Orientation IA <ArrowRight className="w-4 h-4" /></>)}
          </button>
        </form>

        {recommendation && (
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Pistes fondées sur le catalogue publié
            </h3>
            {(recommendation.recommendations || []).length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {recommendation.recommendations.map((item: any) => (
                  <article key={item.concourse} className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-sm font-black text-slate-900">{item.concourse}</h4>
                      <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-black text-emerald-700 border">{item.matchScore}%</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.reason}</p>
                    {item.subjects?.length > 0 && <div className="flex flex-wrap gap-1">{item.subjects.map((subject: string) => <span key={subject} className="rounded-lg bg-white border px-2 py-1 text-[10px] text-slate-600">{subject}</span>)}</div>}
                    {item.requirements?.length > 0 && <div className="text-[10px] text-slate-500"><strong>À vérifier :</strong> {item.requirements.join(' · ')}</div>}
                    {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">Consulter {item.sourceName || 'la source officielle'} <ExternalLink className="w-3 h-3" /></a>}
                  </article>
                ))}
              </div>
            ) : <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-amber-900 flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" /> Aucun classement automatique : précisez davantage votre objectif professionnel.</div>}
            <div className="bg-slate-50 p-4 rounded-xl border text-xs text-slate-600 leading-relaxed">{recommendation.advice}</div>
          </div>
        )}
      </div>
    </div>
  );
};
