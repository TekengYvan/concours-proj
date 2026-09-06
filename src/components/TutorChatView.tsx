import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageSquare, Send, UserRound, X } from 'lucide-react';
import { createAppointment, fetchAppointments, fetchTutorMessages, fetchTutors, sendTutorMessage, updateAppointment } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from './DataState';

export const TutorChatView: React.FC = () => {
  const [tutors, setTutors] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [showAppointment, setShowAppointment] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchTutors(), fetchAppointments()]).then(([users, meetings]) => {
      setTutors(users); setSelected(users[0] || null); setAppointments(meetings);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) { setMessages([]); return; }
    fetchTutorMessages(selected.id).then(setMessages).catch((err) => setError(err.message));
  }, [selected?.id]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !text.trim()) return;
    try { const saved = await sendTutorMessage({ recipientId: selected.id, text: text.trim() }); setMessages((items) => [...items, saved]); setText(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Envoi impossible.'); }
  };

  const schedule = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    try {
      const saved = await createAppointment({ tutorId: selected.id, scheduledAt: new Date(`${date}T${time}`).toISOString(), topic });
      setAppointments((items) => [saved, ...items]); setShowAppointment(false); setTopic('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Rendez-vous impossible.'); }
  };

  const cancelAppointment = async (id: number | string) => {
    try {
      const updated = await updateAppointment({ id, status: 'cancelled' });
      setAppointments((items) => items.map((item) => item.id === updated.id ? updated : item));
    } catch (err) { setError(err instanceof Error ? err.message : 'Annulation impossible.'); }
  };

  if (loading) return <LoadingState label="Chargement des tuteurs…" />;

  return <div className="max-w-7xl mx-auto space-y-6">
    {error && <ErrorState message={error} />}
    <header><h1 className="text-2xl font-bold flex items-center gap-2"><MessageSquare className="w-6 h-6 text-emerald-600" /> Messagerie avec les tuteurs</h1><p className="text-xs text-slate-500 mt-1">Messages et demandes de rendez-vous réellement enregistrés.</p></header>
    {tutors.length === 0 ? <EmptyState title="Aucun tuteur disponible" description="Un administrateur doit créer et activer un compte enseignant avant que la messagerie puisse être utilisée." /> : <div className="grid lg:grid-cols-[280px_1fr] gap-5 min-h-[620px]">
      <aside className="pc-card p-4 space-y-2"><h2 className="text-xs font-bold text-slate-500 uppercase mb-3">Enseignants</h2>{tutors.map((tutor) => { const name = `${tutor.first_name || ''} ${tutor.last_name || ''}`.trim() || tutor.username; return <button key={tutor.id} onClick={() => setSelected(tutor)} className={`w-full p-3 rounded-xl text-left flex items-center gap-3 ${selected?.id === tutor.id ? 'bg-emerald-50 border border-emerald-200' : 'hover:bg-slate-50'}`}>{tutor.profile?.avatar_url ? <img src={tutor.profile.avatar_url} alt={name} className="w-9 h-9 rounded-full object-cover border" /> : <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center font-bold">{name.charAt(0)}</div>}<div className="min-w-0"><div className="text-xs font-bold truncate">{name}</div><div className="text-[10px] text-slate-500 truncate">{tutor.profile?.specialty || tutor.email}</div></div></button>; })}</aside>
      <section className="pc-card flex flex-col overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-3"><div><div className="text-sm font-bold">{`${selected?.first_name || ''} ${selected?.last_name || ''}`.trim() || selected?.username}</div><div className="text-[10px] text-slate-500">{selected?.profile?.specialty || 'Enseignant vérifié par l’administration'}</div>{selected?.profile?.bio && <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{selected.profile.bio}</p>}</div><button onClick={() => setShowAppointment(true)} className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0"><Calendar className="w-4 h-4" /> Rendez-vous</button></div>
        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-slate-50">{messages.length === 0 && <p className="text-xs text-slate-500 text-center py-16">Aucun message dans cette conversation.</p>}{messages.map((message) => { const mine = Number(message.sender) !== Number(selected?.id); return <div key={message.id} className={`max-w-[80%] p-3 rounded-2xl text-xs ${mine ? 'ml-auto bg-emerald-600 text-white' : 'bg-white border text-slate-700'}`}><p>{message.text}</p><span className={`block text-[9px] mt-1 ${mine ? 'text-emerald-100' : 'text-slate-400'}`}>{new Date(message.created_at).toLocaleString('fr-FR')}</span></div>; })}</div>
        <form onSubmit={send} className="p-4 border-t flex gap-2"><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Écrivez votre message…" className="flex-1 bg-slate-50 border rounded-xl px-3 py-2 text-xs" /><button disabled={!text.trim()} className="px-4 rounded-xl bg-emerald-600 disabled:bg-slate-300 text-white"><Send className="w-4 h-4" /></button></form>
      </section>
    </div>}

    {appointments.length > 0 && <section className="pc-card p-5"><div className="mb-4"><h2 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-emerald-600" /> Mes rendez-vous</h2><p className="text-[11px] text-slate-500 mt-1">Le statut est mis à jour dès que le professeur confirme ou refuse votre demande.</p></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{appointments.map((item) => {
      const label: Record<string, string> = { pending: 'En attente du professeur', confirmed: 'Confirmé', rejected: 'Refusé', cancelled: 'Annulé', completed: 'Terminé' };
      return <div key={item.id} className="p-4 rounded-xl bg-slate-50 border space-y-3"><div className="flex items-start justify-between gap-2"><div><div className="text-xs font-bold">{item.topic}</div><div className="text-[10px] text-slate-500 mt-1">Avec {item.tutor_name || 'votre professeur'}<br />{new Date(item.scheduled_at).toLocaleString('fr-FR')}</div></div><CheckCircle2 className={`w-4 h-4 shrink-0 ${item.status === 'confirmed' || item.status === 'completed' ? 'text-emerald-600' : 'text-slate-300'}`} /></div><span className={`inline-flex text-[9px] font-bold px-2 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : item.status === 'rejected' || item.status === 'cancelled' ? 'bg-rose-100 text-rose-700' : item.status === 'completed' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{label[item.status] || item.status}</span>{['pending', 'confirmed'].includes(item.status) && <button onClick={() => cancelAppointment(item.id)} className="block text-[10px] font-bold text-rose-600 hover:underline">Annuler la demande</button>}</div>;
    })}</div></section>}

    {showAppointment && <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4"><form onSubmit={schedule} className="pc-card p-6 w-full max-w-md space-y-4"><div className="flex justify-between"><h2 className="font-bold">Demander un rendez-vous</h2><button type="button" onClick={() => setShowAppointment(false)}><X className="w-4 h-4" /></button></div><input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs" /><input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs" /><input required value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Sujet du rendez-vous" className="w-full border rounded-xl px-3 py-2 text-xs" /><button className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Envoyer la demande</button></form></div>}
  </div>;
};
