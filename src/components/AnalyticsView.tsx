import React, { useEffect, useState } from 'react';
import { SimulationHistory } from '../types';
import { BarChart3, TrendingUp, CheckCircle2, AlertTriangle, Star, Video } from 'lucide-react';
import { fetchActivities } from '../services/api';
import { ErrorState, LoadingState } from './DataState';

export const AnalyticsView: React.FC = () => {
  const [history, setHistory] = useState<SimulationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActivities('oral').then((items) => setHistory(items.map((item: any) => {
      const evaluation = item.details?.evaluation || {};
      return {
        id: String(item.id), date: new Date(item.created_at).toLocaleString('fr-FR'),
        concourse: item.concourse_title || 'Non renseigné', score: item.total ? Math.round(item.score / item.total * 100) : 0,
        duration: `${Math.floor(item.duration_seconds / 60)} min`, clarity: Number(evaluation.clarityScore || 0),
        relevance: Number(evaluation.relevanceScore || 0), posture: Number(evaluation.structureScore ?? evaluation.postureScore ?? 0),
        feedback: evaluation.juryFeedback || '',
      };
    }))).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const avgScore = history.length ? Math.round(history.reduce((a, b) => a + b.score, 0) / history.length) : 0;
  const avgClarity = history.length ? Math.round(history.reduce((a, b) => a + b.clarity, 0) / history.length) : 0;
  const avgRelevance = history.length ? Math.round(history.reduce((a, b) => a + b.relevance, 0) / history.length) : 0;
  const avgPosture = history.length ? Math.round(history.reduce((a, b) => a + b.posture, 0) / history.length) : 0;

  if (loading) return <LoadingState label="Chargement de vos résultats…" />;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      {error && <ErrorState message={error} />}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-1 flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-emerald-600" /> Analytics & Historique d'Oral
        </h1>
        <p className="text-sm text-slate-500">
          Suivez la progression mesurable depuis vos transcriptions : clarté, pertinence et structure du raisonnement.
        </p>
      </div>

      {/* Competencies Progress Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="pc-card p-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-800">Clarté de la transcription</h3>
            <span className="text-xl font-bold text-emerald-600">{avgClarity}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-3">
            <div className="green-gradient h-full rounded-full" style={{ width: `${avgClarity}%` }}></div>
          </div>
          <p className="text-xs text-slate-500">
            {avgClarity > 0 ? `Moyenne calculée sur ${history.length} évaluation(s).` : 'Réalisez votre première simulation orale pour calculer ce score.'}
          </p>
        </div>

        <div className="pc-card p-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-800">Pertinence du contenu</h3>
            <span className="text-xl font-bold text-blue-600">{avgRelevance}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-3">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: `${avgRelevance}%` }}></div>
          </div>
          <p className="text-xs text-slate-500">
            {avgRelevance > 0 ? `Moyenne calculée sur ${history.length} évaluation(s).` : 'Aucune évaluation réelle disponible.'}
          </p>
        </div>

        <div className="pc-card p-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-slate-800">Structure du raisonnement</h3>
            <span className="text-xl font-bold text-amber-600">{avgPosture}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-3">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${avgPosture}%` }}></div>
          </div>
          <p className="text-xs text-slate-500">
            {avgPosture > 0 ? `Moyenne calculée sur ${history.length} évaluation(s).` : 'Aucune évaluation réelle disponible.'}
          </p>
        </div>
      </div>

      {/* Global Trend Summary */}
      <div className="pc-card p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-600" /> Tendance Globale des Performances
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <span className="text-[11px] font-semibold text-emerald-700 uppercase">Score Moyen</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{avgScore}%</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <span className="text-[11px] font-semibold text-blue-700 uppercase">Clarté Moyenne</span>
            <div className="text-2xl font-extrabold text-blue-600 mt-1">{avgClarity}%</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <span className="text-[11px] font-semibold text-purple-700 uppercase">Pertinence Moyenne</span>
            <div className="text-2xl font-extrabold text-purple-600 mt-1">{avgRelevance}%</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <span className="text-[11px] font-semibold text-amber-700 uppercase">Posture Moyenne</span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">{avgPosture}%</div>
          </div>
        </div>
      </div>

      {/* Detailed History Log Table */}
      <div className="pc-card p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-600" /> Journal complet des évaluations d'oral
        </h2>

        {history.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Video className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-sm font-bold text-slate-700 mb-1">Aucune simulation d'oral enregistrée</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Lencez le simulateur d'oral avec l'IA Jury pour enregistrer votre première prestation et obtenir votre rapport détaillé.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Concours</th>
                  <th className="py-3 px-4">Durée</th>
                  <th className="py-3 px-4">Clarté</th>
                  <th className="py-3 px-4">Pertinence</th>
                  <th className="py-3 px-4">Posture</th>
                  <th className="py-3 px-4">Score Global</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{item.date}</td>
                    <td className="py-3.5 px-4 text-slate-900 font-bold">{item.concourse}</td>
                    <td className="py-3.5 px-4 text-slate-500">{item.duration}</td>
                    <td className="py-3.5 px-4 text-emerald-600 font-semibold">{item.clarity}%</td>
                    <td className="py-3.5 px-4 text-blue-600 font-semibold">{item.relevance}%</td>
                    <td className="py-3.5 px-4 text-amber-600 font-semibold">{item.posture}%</td>
                    <td className="py-3.5 px-4 font-bold text-sm text-slate-900">{item.score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
