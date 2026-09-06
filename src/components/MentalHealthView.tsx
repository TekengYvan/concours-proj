import React, { useEffect, useState } from 'react';
import { Activity, Brain, HeartPulse, Pause, Play, RotateCcw, ShieldCheck, Wind } from 'lucide-react';
import { createActivity, fetchActivities, fetchContent } from '../services/api';
import { EmptyState, ErrorState } from './DataState';

export const MentalHealthView: React.FC = () => {
  const [stress, setStress] = useState<number | null>(null);
  const [morale, setMorale] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [resources, setResources] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchActivities('wellbeing'), fetchContent('wellbeing')]).then(([activities, content]) => {
      const latest = activities[0]?.details;
      if (typeof latest?.stress === 'number') setStress(latest.stress);
      if (typeof latest?.morale === 'number') setMorale(latest.morale);
      setResources(content);
    }).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const phaseIndex = Math.floor(seconds / 4) % 3;
  const phase = ['Inspirez doucement', 'Marquez une pause', 'Expirez doucement'][phaseIndex];

  const saveCheckin = async () => {
    if (stress === null || morale === null) return;
    try { await createActivity({ activityType: 'wellbeing', title: 'Auto-évaluation bien-être', details: { stress, morale } }); setMessage('Auto-évaluation enregistrée.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Enregistrement impossible.'); }
  };

  return <div className="max-w-6xl mx-auto space-y-7">
    {error && <ErrorState message={error} />}
    <section className="green-gradient rounded-3xl p-7 text-white"><HeartPulse className="w-8 h-8 mb-3" /><h1 className="text-2xl sm:text-3xl font-black">Bien-être pendant la préparation</h1><p className="text-sm text-emerald-50 mt-2 max-w-2xl">Notez votre ressenti et utilisez un minuteur de respiration. Cet espace ne remplace pas un professionnel de santé.</p></section>
    {message && <div className="p-3 bg-emerald-50 text-emerald-700 border rounded-xl text-xs font-bold">{message}</div>}

    <section className="grid md:grid-cols-2 gap-5">
      <div className="pc-card p-6 space-y-4"><h2 className="font-bold flex items-center gap-2"><Brain className="w-5 h-5 text-rose-500" /> Stress ressenti</h2><div className="text-3xl font-black">{stress === null ? 'Non évalué' : `${stress}/100`}</div><input aria-label="Stress ressenti" type="range" min="0" max="100" value={stress ?? 50} onChange={(event) => setStress(Number(event.target.value))} className="w-full" /></div>
      <div className="pc-card p-6 space-y-4"><h2 className="font-bold flex items-center gap-2"><Activity className="w-5 h-5 text-emerald-600" /> Motivation ressentie</h2><div className="text-3xl font-black">{morale === null ? 'Non évaluée' : `${morale}/100`}</div><input aria-label="Motivation ressentie" type="range" min="0" max="100" value={morale ?? 50} onChange={(event) => setMorale(Number(event.target.value))} className="w-full" /></div>
      <button disabled={stress === null || morale === null} onClick={saveCheckin} className="md:col-span-2 py-3 rounded-xl bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-bold">Enregistrer mon ressenti</button>
    </section>

    <section className="pc-card p-7 text-center space-y-5"><Wind className="w-9 h-9 text-sky-500 mx-auto" /><div><h2 className="font-bold text-lg">Respiration guidée</h2><p className="text-xs text-slate-500 mt-1">Rythme simple et confortable ; arrêtez si vous ressentez un malaise.</p></div><div className={`w-40 h-40 mx-auto rounded-full grid place-items-center text-sm font-bold transition-transform duration-[4000ms] ${running && phaseIndex === 0 ? 'scale-110 bg-sky-100' : 'scale-90 bg-emerald-50'}`}>{running ? phase : 'Prêt'}</div><div className="font-mono text-xl">{Math.floor(seconds / 60).toString().padStart(2, '0')}:{(seconds % 60).toString().padStart(2, '0')}</div><div className="flex justify-center gap-3"><button onClick={() => setRunning((value) => !value)} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2">{running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}{running ? 'Pause' : 'Commencer'}</button><button onClick={() => { setRunning(false); setSeconds(0); }} className="px-4 py-2.5 rounded-xl border text-xs font-bold"><RotateCcw className="w-4 h-4" /></button></div></section>

    <section className="space-y-4"><h2 className="font-bold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-600" /> Ressources validées</h2>{resources.length === 0 ? <EmptyState title="Aucune ressource publiée" description="Aucun conseil non sourcé n’est affiché. Un administrateur peut publier des ressources avec leur source." /> : <div className="grid md:grid-cols-2 gap-4">{resources.map((item) => <article key={item.id} className="pc-card p-5"><h3 className="text-sm font-bold">{item.title}</h3><p className="text-xs text-slate-600 mt-2">{item.data?.text}</p>{item.source_url && <a href={item.source_url} target="_blank" rel="noreferrer" className="text-[11px] text-emerald-700 font-bold mt-3 inline-block">Consulter la source</a>}</article>)}</div>}</section>
  </div>;
};
