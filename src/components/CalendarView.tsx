import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar as CalendarIcon, CheckCircle2, ChevronLeft, ChevronRight, Clock, Plus, Trash2, Video, Target, TrendingUp, ListTodo, X } from 'lucide-react';
import { RevisionEvent } from '../types';
import { createCalendarEvent, deleteCalendarEvent, fetchCalendarEvents, updateCalendarEvent } from '../services/api';
import { EmptyState, ErrorState } from './DataState';

type CalendarItem = RevisionEvent & { editable?: boolean };

const todayIso = new Date().toISOString().slice(0, 10);

export const CalendarView: React.FC = () => {
  const [events, setEvents] = useState<CalendarItem[]>([]);
  const [month, setMonth] = useState(() => new Date());
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('');
  const [type, setType] = useState<'quiz' | 'oral' | 'exam' | 'study'>('study');
  const [concourse, setConcourse] = useState('');
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const load = () => fetchCalendarEvents().then((items) => setEvents(items.map((item: any) => ({
    id: String(item.id), title: item.title, date: item.event_date, time: item.event_time?.slice(0, 5) || '',
    type: item.event_type, concourse: item.concourse_name || '', completed: item.completed, editable: Boolean(item.user),
  })))).catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const cells = useMemo(() => {
    const year = month.getFullYear(); const monthIndex = month.getMonth();
    const count = new Date(year, monthIndex + 1, 0).getDate();
    const mondayOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
    return [...Array(mondayOffset).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  }, [month]);

  const monthLabel = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(month);
  const isoForDay = (day: number) => `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const sortedEvents = useMemo(() => [...events].sort((a, b) => `${a.date}T${a.time || '23:59'}`.localeCompare(`${b.date}T${b.time || '23:59'}`)), [events]);
  const upcomingEvents = sortedEvents.filter((item) => item.date >= todayIso && !item.completed).slice(0, 6);
  const selectedEvents = sortedEvents.filter((item) => item.date === selectedDate);
  const completedCount = events.filter((item) => item.completed).length;
  const completionRate = events.length ? Math.round(completedCount / events.length * 100) : 0;
  const typeStyle: Record<string, string> = { study: 'bg-blue-100 text-blue-700 border-blue-200', quiz: 'bg-amber-100 text-amber-700 border-amber-200', oral: 'bg-purple-100 text-purple-700 border-purple-200', exam: 'bg-rose-100 text-rose-700 border-rose-200' };

  const addEvent = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    try {
      await createCalendarEvent({ title, concourseName: concourse, eventType: type, eventDate: date, eventTime: time || null });
      setTitle(''); setShowAdd(false); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Création impossible.'); }
  };

  const toggle = async (item: CalendarItem) => {
    if (!item.editable) return;
    try { await updateCalendarEvent(item.id, { completed: !item.completed }); setEvents((all) => all.map((value) => value.id === item.id ? { ...value, completed: !value.completed } : value)); }
    catch (err) { setError(err instanceof Error ? err.message : 'Modification impossible.'); }
  };

  const remove = async (item: CalendarItem) => {
    try { await deleteCalendarEvent(item.id); setEvents((all) => all.filter((value) => value.id !== item.id)); }
    catch (err) { setError(err instanceof Error ? err.message : 'Suppression impossible.'); }
  };

  return <div className="space-y-6 max-w-7xl mx-auto">
    {error && <ErrorState message={error} />}

    <header className="relative overflow-hidden rounded-3xl green-gradient p-6 sm:p-8 text-white shadow-lg">
      <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-white/10" />
      <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold mb-3"><CalendarIcon className="w-4 h-4" /> Organisation personnelle</div>
          <h1 className="text-2xl sm:text-3xl font-black">Planning & calendrier</h1>
          <p className="text-sm text-white/80 mt-2 max-w-2xl">Planifiez vos révisions, visualisez les échéances officielles et validez chaque objectif accompli.</p>
        </div>
        <button onClick={() => setShowAdd((value) => !value)} className="bg-white text-emerald-700 px-5 py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm">
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />} {showAdd ? 'Fermer' : 'Programmer une session'}
        </button>
      </div>
    </header>

    <section className="grid sm:grid-cols-3 gap-3">
      <div className="pc-card p-4 flex items-center gap-4"><span className="p-3 rounded-2xl bg-blue-50 text-blue-600"><ListTodo className="w-5 h-5" /></span><div><div className="text-2xl font-black">{events.length}</div><div className="text-[11px] text-slate-500">Éléments planifiés</div></div></div>
      <div className="pc-card p-4 flex items-center gap-4"><span className="p-3 rounded-2xl bg-emerald-50 text-emerald-600"><TrendingUp className="w-5 h-5" /></span><div><div className="text-2xl font-black">{completionRate}%</div><div className="text-[11px] text-slate-500">Planning accompli</div></div></div>
      <div className="pc-card p-4 flex items-center gap-4"><span className="p-3 rounded-2xl bg-amber-50 text-amber-600"><Target className="w-5 h-5" /></span><div><div className="text-2xl font-black">{upcomingEvents.length}</div><div className="text-[11px] text-slate-500">Prochaines priorités</div></div></div>
    </section>

    {showAdd && <form onSubmit={addEvent} className="pc-card p-5 sm:p-6 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 border-emerald-200">
      <div className="sm:col-span-2"><label className="text-[10px] font-bold text-slate-500">OBJECTIF</label><input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex. Réviser le droit administratif" className="mt-1 w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /></div>
      <div><label className="text-[10px] font-bold text-slate-500">DATE</label><input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /></div>
      <div><label className="text-[10px] font-bold text-slate-500">HEURE</label><input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="mt-1 w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /></div>
      <div><label className="text-[10px] font-bold text-slate-500">TYPE</label><select value={type} onChange={(event) => setType(event.target.value as any)} className="mt-1 w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-xs"><option value="study">Révision</option><option value="quiz">Quiz</option><option value="oral">Oral</option><option value="exam">Examen</option></select></div>
      <div><label className="text-[10px] font-bold text-slate-500">CONCOURS</label><input value={concourse} onChange={(event) => setConcourse(event.target.value)} placeholder="Facultatif" className="mt-1 w-full bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /></div>
      <button className="sm:col-span-2 lg:col-start-5 lg:col-span-2 bg-emerald-600 text-white rounded-xl text-xs font-bold py-2.5">Enregistrer dans mon planning</button>
    </form>}

    <div className="grid xl:grid-cols-[minmax(0,2fr)_360px] gap-6 items-start">
      <section className="pc-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div><h2 className="font-black capitalize text-lg">{monthLabel}</h2><p className="text-[11px] text-slate-500">Cliquez sur une journée pour afficher son programme.</p></div>
          <div className="flex gap-2"><button onClick={() => setMonth(new Date())} className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-[11px] font-bold">Aujourd’hui</button><button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="p-2 bg-slate-100 rounded-lg"><ChevronLeft className="w-4 h-4" /></button><button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="p-2 bg-slate-100 rounded-lg"><ChevronRight className="w-4 h-4" /></button></div>
        </div>
        <div className="grid grid-cols-7 text-center text-[10px] font-black uppercase tracking-wider text-slate-400"><span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span></div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">{cells.map((day, index) => day === null ? <div key={`empty-${index}`} /> : (() => {
          const iso = isoForDay(day); const daily = events.filter((item) => item.date === iso); const selected = selectedDate === iso;
          return <button key={day} onClick={() => setSelectedDate(iso)} className={`min-h-20 sm:min-h-28 rounded-xl border p-1.5 sm:p-2 text-left transition-all ${selected ? 'ring-2 ring-emerald-500 border-emerald-300 bg-emerald-50' : iso === todayIso ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 hover:bg-white hover:shadow-sm'}`}><span className={`inline-grid place-items-center w-6 h-6 rounded-full text-[11px] font-black ${iso === todayIso ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>{day}</span><div className="space-y-1 mt-1">{daily.slice(0, 3).map((item) => <span key={item.id} title={item.title} className={`block w-full truncate rounded border px-1 py-0.5 text-[8px] sm:text-[9px] ${item.completed ? 'line-through bg-slate-100 text-slate-400 border-slate-200' : typeStyle[item.type] || typeStyle.study}`}>{item.time && `${item.time} `}{item.title}</span>)}{daily.length > 3 && <span className="text-[9px] text-slate-400">+{daily.length - 3} autres</span>}</div></button>;
        })())}</div>
      </section>

      <aside className="space-y-5">
        <section className="pc-card p-5 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><CalendarIcon className="w-4 h-4 text-emerald-600" /> {new Date(`${selectedDate}T00:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          {selectedEvents.length === 0 ? <p className="text-xs text-slate-500 rounded-xl bg-slate-50 border border-dashed p-4">Aucun élément ce jour-là.</p> : selectedEvents.map((item) => <div key={item.id} className="rounded-xl border p-3 flex items-start justify-between gap-3"><button onClick={() => toggle(item)} className="flex items-start gap-2 text-left"><CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${item.completed ? 'text-emerald-600' : 'text-slate-300'}`} /><div><p className={`text-xs font-bold ${item.completed ? 'line-through text-slate-400' : ''}`}>{item.title}</p><p className="text-[10px] text-slate-500 mt-1">{item.time || 'Toute la journée'} {item.concourse && `• ${item.concourse}`}</p></div></button>{item.editable && <button onClick={() => remove(item)} className="p-1 text-rose-500"><Trash2 className="w-4 h-4" /></button>}</div>)}
        </section>

        <section className="pc-card p-5 space-y-3"><h2 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-blue-600" /> À venir</h2>{upcomingEvents.length === 0 ? <EmptyState title="Agenda à jour" description="Aucune échéance en attente." /> : upcomingEvents.map((item) => <div key={item.id} className="p-3 rounded-xl bg-slate-50 border flex items-center justify-between gap-3"><button onClick={() => { setSelectedDate(item.date); setMonth(new Date(`${item.date}T00:00:00`)); }} className="flex items-center gap-3 text-left"><span className={`p-2 rounded-lg border ${typeStyle[item.type] || typeStyle.study}`}>{item.type === 'oral' ? <Video className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}</span><div><div className="text-xs font-bold">{item.title}</div><div className="text-[10px] text-slate-500">{new Date(`${item.date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} {item.time && `à ${item.time}`}</div></div></button></div>)}</section>
      </aside>
    </div>
  </div>;
};
