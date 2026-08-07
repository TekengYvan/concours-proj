import React, { useState } from 'react';
import { MOCK_REVISION_EVENTS } from '../data/mockData';
import { RevisionEvent } from '../types';
import { Calendar as CalendarIcon, Plus, CheckCircle2, Clock, AlertCircle, BookOpen, ChevronLeft, ChevronRight, Video, FileText } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const [events, setEvents] = useState<RevisionEvent[]>(MOCK_REVISION_EVENTS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-08-12');
  const [newTime, setNewTime] = useState('15:00');
  const [newType, setNewType] = useState<'quiz' | 'oral' | 'exam' | 'study'>('study');
  const [newConcourse, setNewConcourse] = useState('ENAM Cycle A');

  const toggleEventComplete = (id: string) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, completed: !ev.completed } : ev))
    );
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const newEv: RevisionEvent = {
      id: `ev-custom-${Date.now()}`,
      title: newTitle,
      date: newDate,
      time: newTime,
      type: newType,
      concourse: newConcourse,
      completed: false,
    };

    setEvents((prev) => [...prev, newEv]);
    setNewTitle('');
    setShowAddModal(false);
  };

  // Days in current mock month (Août 2026)
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-400" /> Planning & Calendrier de Révision Général
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organisez votre programme de révision avant les échéances officielles des concours.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(!showAddModal)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Programmer une Session
        </button>
      </div>

      {/* Add event modal */}
      {showAddModal && (
        <form onSubmit={handleAddEvent} className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-white">Ajouter une tâche de révision au calendrier</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Titre du rappel</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Révision Droit Constitutionnel"
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Type de session</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              >
                <option value="study">Révision / Cours</option>
                <option value="quiz">Quiz / QCM</option>
                <option value="oral">Simulation Oral IA</option>
                <option value="exam">Examen Blanc Chronométré</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Heure</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs"
          >
            Enregistrer dans le planning
          </button>
        </form>
      )}

      {/* Month Navigation & Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            Août 2026
          </h2>
          <div className="flex items-center gap-2">
            <button className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-700">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-700">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-slate-400 text-xs font-semibold">
          <span>Lun</span>
          <span>Mar</span>
          <span>Mer</span>
          <span>Jeu</span>
          <span>Ven</span>
          <span>Sam</span>
          <span>Dim</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {daysInMonth.map((day) => {
            const dateStr = `2026-08-${day < 10 ? '0' + day : day}`;
            const dayEvents = events.filter((e) => e.date === dateStr);
            const isToday = day === 5;

            return (
              <div
                key={day}
                className={`min-h-[85px] p-2 rounded-xl border flex flex-col justify-between transition-all ${
                  isToday
                    ? 'bg-blue-600/10 border-blue-500 text-blue-300'
                    : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex justify-between items-center text-xs">
                  <span className={`font-bold ${isToday ? 'text-blue-400' : 'text-slate-400'}`}>
                    {day}
                  </span>
                  {isToday && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.2 rounded">Auj</span>}
                </div>

                <div className="space-y-1 mt-1">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => toggleEventComplete(ev.id)}
                      className={`cursor-pointer p-1 rounded text-[10px] leading-tight flex items-center gap-1 ${
                        ev.completed
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 line-through'
                          : ev.type === 'oral'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold'
                          : ev.type === 'exam'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}
                      title={`${ev.title} (${ev.time}) - Cliquez pour marquer accompli`}
                    >
                      <span className="truncate">{ev.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Events Agenda List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" /> Événements & Échéances à Venir
        </h3>

        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleEventComplete(ev.id)}
                  className={`p-1 rounded-lg border transition-all ${
                    ev.completed
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <div>
                  <h4 className={`text-xs font-bold text-white ${ev.completed ? 'line-through text-slate-500' : ''}`}>
                    {ev.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {ev.date} à {ev.time} • Concours {ev.concourse}
                  </p>
                </div>
              </div>

              <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                {ev.type.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
