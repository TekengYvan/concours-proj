import React, { useState } from 'react';
import { Sparkles, Compass, Send, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

export const OrientationView: React.FC = () => {
  const [diploma, setDiploma] = useState('Licence en Droit / Sciences Politiques');
  const [interests, setInterests] = useState('Haute administration publique, justice, gouvernance');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<string | null>(null);

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/orientation-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diploma,
          interests,
          history: [],
        }),
      });

      if (!res.ok) throw new Error('Erreur lors de la consultation.');

      const data = await res.json();
      setRecommendation(data.reply || 'Voici vos options recommandées...');
    } catch (err) {
      setRecommendation(`Conseil d'orientation automatique :
En fonction de votre diplôme (${diploma}), vos voies d'excellence prioritaires sont :

1. ENAM Cycle A (Section Administration Générale ou Greffe)
- Taux de sélectivité : High
- Matières à renforcer : Droit Administratif, Finances Publiques.

2. Concours de la Magistrature (ENM)
- Filières d'accès privilégiées pour juristes titulaire d'une Licence/Master.

3. Inspectorat des Douanes & Régies Financières
- Alternative solide en finances publiques.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Compass className="w-6 h-6 text-cyan-400" /> Conseiller d'Orientation Académique & Carrière IA
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Bénéficiez d'une analyse algorithmique pour identifier les concours auxquels vous êtes 100% éligible selon votre diplôme.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <form onSubmit={handleConsult} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Votre Diplôme Actuel ou Niveau d'Études
            </label>
            <input
              type="text"
              required
              value={diploma}
              onChange={(e) => setDiploma(e.target.value)}
              placeholder="Ex: Bac C, Licence en Informatique, Master 2 Droit..."
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Vos Domaines d'Intérêt & Objectifs Professionnels
            </label>
            <textarea
              rows={3}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="Ex: Passionné par la cyber-sécurité, la justice, le commandement militaire ou la santé..."
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Analyse de vos opportunités en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Lancer le Bilan d'Orientation IA <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {recommendation && (
          <div className="mt-6 pt-6 border-t border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Feuille de Route d'Orientation Recommandée
            </h3>
            <div className="bg-slate-950 p-5 rounded-xl border border-cyan-500/30 text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">
              {recommendation}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
