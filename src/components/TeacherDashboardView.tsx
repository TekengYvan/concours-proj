import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, Calendar, CheckCircle2, ClipboardCheck, FileJson, MessageSquare, Send, Users, Sparkles, ArrowRight, Clock3, XCircle } from 'lucide-react';
import {
  createContent, createSubmission, fetchAppointments, fetchMyContent, fetchSubmissions,
  fetchTeacherOverview, fetchTutorMessages, fetchWorkSubmissions, getCurrentUser,
  reviewWorkSubmission, sendTutorMessage, updateAppointment,
} from '../services/api';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface TeacherDashboardViewProps { initialTab?: 'dashboard' | 'chat' | 'content' | 'grading'; }

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({ initialTab = 'dashboard' }) => {
  const [overview, setOverview] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [contents, setContents] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [work, setWork] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [recipient, setRecipient] = useState('');
  const [messageText, setMessageText] = useState('');
  const [selectedWork, setSelectedWork] = useState<any>(null);
  const [teacherScore, setTeacherScore] = useState('');
  const [teacherFeedback, setTeacherFeedback] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState('course');
  const [jsonData, setJsonData] = useState('{}');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => Promise.all([
    fetchTeacherOverview(), fetchMyContent(), fetchSubmissions(), fetchTutorMessages(),
    fetchAppointments(), fetchWorkSubmissions(), getCurrentUser(),
  ]).then(([o, c, s, m, a, w, user]) => {
    setOverview(o); setContents(c); setSubmissions(s); setMessages(m); setAppointments(a); setWork(w); setMe(user);
  }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const conversations = useMemo(() => {
    const byUser = new Map<string, any>();
    messages.forEach((item) => {
      const mine = Number(item.sender) === Number(me?.id);
      const id = String(mine ? item.recipient : item.sender);
      byUser.set(id, { id, name: mine ? item.recipient_name : item.sender_name, last: item });
    });
    return Array.from(byUser.values()).sort((a, b) => String(b.last.created_at).localeCompare(String(a.last.created_at)));
  }, [messages, me]);
  const activeMessages = messages.filter((item) => String(item.sender) === recipient || String(item.recipient) === recipient);

  const publish = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    try {
      const data = JSON.parse(jsonData);
      await createContent({ kind, title, data, status: 'draft', sourceUrl, sourceName, verified: Boolean(sourceUrl) });
      await createSubmission({ title, type: kind, body: JSON.stringify({ data, sourceUrl, sourceName }) });
      setNotice('Contenu enregistré et envoyé à la modération.'); setTitle(''); setJsonData('{}'); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'JSON ou enregistrement invalide.'); }
  };
  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    try { await sendTutorMessage({ recipientId: recipient, text: messageText }); setMessageText(''); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Envoi impossible.'); }
  };
  const review = async (event: React.FormEvent) => {
    event.preventDefault(); if (!selectedWork) return;
    try {
      await reviewWorkSubmission({ id: selectedWork.id, teacherScore: Number(teacherScore), teacherFeedback });
      setNotice('Correction envoyée au candidat.'); setSelectedWork(null); setTeacherScore(''); setTeacherFeedback(''); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Correction impossible.'); }
  };
  const decideAppointment = async (id: number | string, status: 'confirmed' | 'rejected' | 'completed') => {
    setError(''); setNotice('');
    try {
      await updateAppointment({ id, status });
      setNotice(status === 'confirmed' ? 'Rendez-vous confirmé : le candidat a été notifié.' : status === 'rejected' ? 'Rendez-vous refusé : le candidat a été notifié.' : 'Rendez-vous marqué comme terminé.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Décision impossible.'); }
  };

  if (loading) return <LoadingState label="Chargement de l’espace enseignant…" />;
  const cards = [
    ['Apprenants accompagnés', overview?.learnersReached ?? 0, Users],
    ['Mes contenus publiés', overview?.publishedContents ?? 0, BookOpen],
    ['Copies à corriger', overview?.workToReview ?? 0, ClipboardCheck],
    ['Rendez-vous ouverts', overview?.appointments ?? 0, Calendar],
  ] as const;

  return <div className="max-w-7xl mx-auto space-y-6">
    {error && <ErrorState message={error} />}{notice && <div className="p-3 bg-emerald-50 border text-emerald-700 text-xs font-bold rounded-xl">{notice}</div>}
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-emerald-700 p-6 sm:p-8 text-white shadow-xl">
      <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-emerald-300/15 blur-2xl" />
      <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div><div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider"><Sparkles className="w-3 h-3" /> Centre de travail enseignant</div><h1 className="text-2xl sm:text-3xl font-black mt-4">Bonjour {me?.first_name || 'Professeur'}</h1><p className="text-xs text-emerald-50/80 mt-2 max-w-xl">Pilotez vos contenus, les copies qui vous sont confiées et vos échanges, sans données candidates hors de votre périmètre.</p></div>
        <div className="grid grid-cols-2 gap-2 min-w-[280px]"><div className="rounded-2xl border border-white/15 bg-white/10 p-3"><div className="text-xl font-black">{overview?.workToReview ?? 0}</div><div className="text-[10px] text-emerald-50/70">copies prioritaires</div></div><div className="rounded-2xl border border-white/15 bg-white/10 p-3"><div className="text-xl font-black">{overview?.messagesWaiting ?? 0}</div><div className="text-[10px] text-emerald-50/70">messages non lus</div></div></div>
      </div>
    </header>

    {initialTab === 'dashboard' && <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([label, value, Icon]) => <div key={label} className="pc-card p-5"><Icon className="w-5 h-5 text-emerald-600" /><div className="text-2xl font-black mt-3">{value}</div><div className="text-[10px] text-slate-500">{label}</div></div>)}</div>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <section className="pc-card p-6"><h2 className="font-bold flex items-center gap-2 mb-4"><BarChart3 className="w-4 h-4 text-emerald-600" /> Progression sur mes contenus</h2>{overview?.candidatePerformance?.length ? <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-left border-b"><th className="p-3">Candidat</th><th>Interactions</th><th>Terminés</th><th>Score moyen</th></tr></thead><tbody>{overview.candidatePerformance.map((item: any) => <tr key={item.id} className="border-b"><td className="p-3 font-bold">{item.name}</td><td>{item.interactions}</td><td>{item.completed}</td><td>{item.averageScore == null ? '—' : `${Math.round(item.averageScore)}%`}</td></tr>)}</tbody></table></div> : <EmptyState title="Pas encore d’interaction" description="Les résultats apparaîtront lorsqu’un candidat travaillera sur l’un de vos contenus." />}</section>
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Mon activité</h2><div className="space-y-3 text-xs"><div className="p-3 rounded-xl bg-slate-50 border"><strong>{overview?.completedLearningUnits ?? 0}</strong> unités terminées sur vos contenus</div><div className="p-3 rounded-xl bg-slate-50 border"><strong>{overview?.messagesWaiting ?? 0}</strong> messages non lus</div><div className="p-3 rounded-xl bg-slate-50 border"><strong>{overview?.pendingContents ?? 0}</strong> contenus en modération</div></div></section>
      </div>
      <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <section className="pc-card p-6"><div className="flex items-center justify-between mb-4"><h2 className="font-bold">Contenus récemment travaillés</h2><span className="text-[10px] text-slate-400">Vos publications uniquement</span></div>{overview?.recentContent?.length ? <div className="space-y-2">{overview.recentContent.map((item: any) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border bg-slate-50 p-3"><div><div className="text-xs font-bold">{item.title}</div><div className="text-[10px] text-slate-500">{item.kind.replaceAll('_', ' ')} • {item.status}</div></div><span className="text-[10px] text-slate-400">{new Date(item.updated_at).toLocaleDateString('fr-FR')}</span></div>)}</div> : <EmptyState title="Aucun contenu récent" description="Vos cours et évaluations apparaîtront ici." />}</section>
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Priorités pédagogiques</h2><div className="space-y-3">{[
          { label: 'Copies à corriger', value: overview?.workToReview ?? 0, hint: 'Ouvrir l’espace correction', icon: ClipboardCheck },
          { label: 'Messages à traiter', value: overview?.messagesWaiting ?? 0, hint: 'Répondre aux candidats', icon: MessageSquare },
          { label: 'Contenus en validation', value: overview?.pendingContents ?? 0, hint: 'Suivre la modération', icon: Clock3 },
        ].map(({ label, value, hint, icon: Icon }) => <div key={label} className="flex items-center gap-3 rounded-xl border p-3"><div className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><Icon className="w-4 h-4" /></div><div className="flex-1"><div className="text-xs font-bold">{label}</div><div className="text-[10px] text-slate-500">{hint}</div></div><div className="text-lg font-black">{value}</div><ArrowRight className="w-4 h-4 text-slate-300" /></div>)}</div></section>
      </div>
    </>}

    {initialTab === 'content' && <div className="grid lg:grid-cols-2 gap-6">
      <form onSubmit={publish} className="pc-card p-6 space-y-4"><h2 className="font-bold">Créer un contenu structuré</h2><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre" className="w-full border rounded-xl px-3 py-2 text-xs" /><select value={kind} onChange={(e) => setKind(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs"><option value="course">Cours</option><option value="quiz_bank">Quiz</option><option value="flashcard">Flashcard</option><option value="oral_bank">Questions d’oral</option><option value="exam">Examen complet</option><option value="checkpoint">Checkpoint</option><option value="wellbeing">Bien-être sourcé</option></select><textarea required rows={12} value={jsonData} onChange={(e) => setJsonData(e.target.value)} className="w-full font-mono border rounded-xl p-3 text-xs" /><input value={sourceName} onChange={(e) => setSourceName(e.target.value)} placeholder="Nom de la source" className="w-full border rounded-xl px-3 py-2 text-xs" /><input type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="URL de la source" className="w-full border rounded-xl px-3 py-2 text-xs" /><button className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Enregistrer et soumettre</button></form>
      <section className="pc-card p-6 space-y-3"><h2 className="font-bold">Mes contenus</h2>{contents.length ? contents.map((item) => <div key={item.id} className="p-3 bg-slate-50 border rounded-xl"><div className="text-xs font-bold">{item.title}</div><div className="text-[10px] text-slate-500">{item.kind} • {item.status} • modifié le {new Date(item.updated_at).toLocaleDateString('fr-FR')}</div></div>) : <EmptyState title="Aucun contenu" description="Créez votre premier contenu." />}</section>
    </div>}

    {initialTab === 'chat' && <div className="grid lg:grid-cols-[320px_1fr] min-h-[620px] pc-card overflow-hidden">
      <aside className="border-r p-4 space-y-2"><h2 className="font-bold flex items-center gap-2 mb-4"><MessageSquare className="w-4 h-4" /> Conversations</h2>{conversations.length ? conversations.map((chat) => <button key={chat.id} onClick={() => setRecipient(chat.id)} className={`w-full p-3 text-left border rounded-xl ${recipient === chat.id ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50'}`}><div className="text-xs font-bold">{chat.name || `Utilisateur ${chat.id}`}</div><p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{chat.last.text}</p></button>) : <EmptyState title="Aucun message" description="Les échanges avec vos candidats apparaîtront ici." />}</aside>
      <section className="flex flex-col bg-slate-50/50"><div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[520px]">{recipient ? activeMessages.map((item) => { const mine = Number(item.sender) === Number(me?.id); return <div key={item.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[78%] rounded-2xl px-4 py-3 text-xs ${mine ? 'bg-emerald-600 text-white rounded-br-sm' : 'bg-white border rounded-bl-sm'}`}><p>{item.text}</p><span className={`block mt-1 text-[9px] ${mine ? 'text-emerald-100' : 'text-slate-400'}`}>{new Date(item.created_at).toLocaleString('fr-FR')}</span></div></div>; }) : <EmptyState title="Choisissez une conversation" description="Sélectionnez un candidat dans la colonne de gauche." />}</div>{recipient && <form onSubmit={send} className="border-t bg-white p-4 flex gap-2"><textarea required value={messageText} onChange={(e) => setMessageText(e.target.value)} rows={2} placeholder="Écrire votre réponse…" className="flex-1 border rounded-xl p-3 text-xs" /><button className="self-end px-4 py-3 bg-emerald-600 text-white rounded-xl"><Send className="w-4 h-4" /></button></form>}</section>
    </div>}

    {initialTab === 'grading' && <div className="space-y-6">
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
        <section className="pc-card p-6"><h2 className="font-bold mb-4">Copies qui me sont confiées</h2>{work.length ? work.map((item) => <button key={item.id} onClick={() => { setSelectedWork(item); setTeacherScore(item.teacher_score ?? ''); setTeacherFeedback(item.teacher_feedback || ''); }} className={`w-full p-4 text-left border rounded-xl mb-2 ${selectedWork?.id === item.id ? 'border-emerald-400 bg-emerald-50' : 'bg-slate-50'}`}><div className="flex justify-between gap-3"><div className="text-xs font-bold">{item.title}</div><span className="text-[10px] font-bold">{item.status}</span></div><div className="text-[10px] text-slate-500 mt-1">{item.candidate_name || item.candidate_email} • {item.concourse_title || 'Concours non précisé'}</div></button>) : <EmptyState title="Aucune copie" description="Aucun candidat ne vous a encore soumis de devoir." />}</section>
        <section className="pc-card p-6">{selectedWork ? <form onSubmit={review} className="space-y-4"><div><h2 className="font-bold">{selectedWork.title}</h2><p className="text-xs text-slate-500">Copie de {selectedWork.candidate_name || selectedWork.candidate_email}</p></div><div className="rounded-xl bg-slate-50 border p-4 max-h-64 overflow-y-auto"><div className="text-[10px] font-bold uppercase text-slate-400 mb-2">Sujet</div><p className="text-xs font-semibold mb-4">{selectedWork.question}</p><div className="text-[10px] font-bold uppercase text-slate-400 mb-2">Réponse</div><p className="text-xs whitespace-pre-wrap leading-relaxed">{selectedWork.answer}</p></div><div className="text-xs bg-blue-50 border border-blue-200 rounded-xl p-3">Note locale proposée : <strong>{selectedWork.local_evaluation?.score ?? '—'}/20</strong>. Vous gardez la décision pédagogique.</div><input required type="number" min="0" max="20" step="0.5" value={teacherScore} onChange={(e) => setTeacherScore(e.target.value)} placeholder="Note sur 20" className="w-full border rounded-xl px-3 py-2 text-xs" /><textarea required minLength={5} rows={5} value={teacherFeedback} onChange={(e) => setTeacherFeedback(e.target.value)} placeholder="Appréciation et conseils précis" className="w-full border rounded-xl p-3 text-xs" /><button className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex justify-center items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Envoyer la correction</button></form> : <EmptyState title="Sélectionnez une copie" description="Le sujet, la réponse et la proposition locale s’afficheront ici." />}</section>
      </div>
      <section className="pc-card p-6"><div className="flex items-center justify-between gap-3 mb-4"><div><h2 className="font-bold">Rendez-vous à traiter</h2><p className="text-[11px] text-slate-500 mt-1">Chaque décision est immédiatement transmise au candidat.</p></div><Calendar className="w-5 h-5 text-emerald-600" /></div>{appointments.length ? <div className="grid md:grid-cols-2 gap-3">{appointments.map((item) => {
        const statusLabel: Record<string, string> = { pending: 'En attente', confirmed: 'Confirmé', rejected: 'Refusé', cancelled: 'Annulé par le candidat', completed: 'Terminé' };
        return <div key={item.id} className="p-4 bg-slate-50 border rounded-xl space-y-3"><div className="flex justify-between gap-3"><div><div className="text-xs font-bold">{item.candidate_name || 'Candidat'} — {item.topic}</div><div className="text-[10px] text-slate-500 mt-1">{new Date(item.scheduled_at).toLocaleString('fr-FR')}</div></div><span className={`h-fit text-[9px] font-bold px-2 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : item.status === 'rejected' || item.status === 'cancelled' ? 'bg-rose-100 text-rose-700' : item.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{statusLabel[item.status] || item.status}</span></div>{item.status === 'pending' && <div className="grid grid-cols-2 gap-2"><button onClick={() => decideAppointment(item.id, 'confirmed')} className="py-2 rounded-lg bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center justify-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Confirmer</button><button onClick={() => decideAppointment(item.id, 'rejected')} className="py-2 rounded-lg bg-white border border-rose-200 text-rose-700 text-[10px] font-bold inline-flex items-center justify-center gap-1"><XCircle className="w-3.5 h-3.5" /> Refuser</button></div>}{item.status === 'confirmed' && <button onClick={() => decideAppointment(item.id, 'completed')} className="w-full py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold">Marquer comme terminé</button>}</div>;
      })}</div> : <EmptyState title="Aucune demande" description="Aucun rendez-vous à traiter." />}</section>
      {submissions.length > 0 && <section className="pc-card p-5"><div className="font-bold text-sm mb-2 flex gap-2"><FileJson className="w-4 h-4" /> Mes contenus en modération</div><div className="text-xs text-slate-500">{submissions.filter((item) => item.status === 'pending').length} en attente sur {submissions.length} soumissions.</div></section>}
    </div>}
  </div>;
};
