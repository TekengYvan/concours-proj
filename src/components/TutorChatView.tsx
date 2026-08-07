import React, { useState } from 'react';
import { MOCK_TUTORS, MOCK_MESSAGES_DUBOIS } from '../data/mockData';
import { TutorProfile, TutorMessage } from '../types';

export const TutorChatView: React.FC = () => {
  const [selectedTutor, setSelectedTutor] = useState<TutorProfile>(MOCK_TUTORS[0]);
  const [messages, setMessages] = useState<TutorMessage[]>(MOCK_MESSAGES_DUBOIS);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState('2026-08-10');
  const [appointmentTime, setAppointmentTime] = useState('14:30');

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const userMsgText = inputText.trim();
    const newMsg: TutorMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const res = await fetch('/api/gemini/tutor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorName: selectedTutor.name,
          tutorRole: selectedTutor.role,
          history: messages.map((m) => ({ sender: m.sender, text: m.text })),
          message: userMsgText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const replyMsg: TutorMessage = {
          id: `tutor-${Date.now()}`,
          sender: 'tutor',
          text: data.reply || `Merci pour votre question. En tant que ${selectedTutor.role}, je vous conseille de réviser les grands arrêts de la jurisprudence administrative.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, replyMsg]);
      }
    } catch (err) {
      console.error('Error fetching tutor response:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f7fafc] overflow-hidden relative">
      {/* Top Header */}
      <div className="bg-white border-b border-[#c4c6cf] flex justify-between items-center px-6 py-2 shrink-0">
        <div className="flex items-center space-x-6">
          <div className="relative hidden sm:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-[#43474e] text-[20px]">
              search
            </span>
            <input
              className="pl-10 pr-4 py-2 bg-white border border-[#c4c6cf] rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#2B6CB0] w-64 lg:w-96 shadow-xs"
              placeholder="Rechercher un tuteur ou un message..."
              type="text"
            />
          </div>
          <nav className="hidden lg:flex space-x-6 text-sm font-medium text-[#43474e]">
            <a href="#schedule" onClick={(e) => { e.preventDefault(); setShowScheduleModal(true); }} className="hover:text-[#002045]">
              My Schedule
            </a>
            <a href="#resources" onClick={(e) => { e.preventDefault(); alert("Accès aux fiches synthétiques de cours (PDF, fiches de révision jurisprudence)."); }} className="hover:text-[#002045]">
              Resources
            </a>
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowScheduleModal(true)}
            className="bg-[#002045] text-white font-medium text-xs px-4 py-2 rounded-full hover:bg-[#1a365d] transition-colors shadow-sm hidden sm:block cursor-pointer"
          >
            New Message / Rendez-vous
          </button>
        </div>
      </div>

      {/* Main Chat Grid (3 Columns) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Conversations */}
        <div className="w-80 border-r border-[#c4c6cf] bg-white flex flex-col hidden lg:flex shrink-0">
          <div className="p-4 border-b border-[#c4c6cf]">
            <h2 className="text-lg font-bold text-[#002045]">Conversations</h2>
            <p className="text-xs text-[#545f72] mt-0.5">
              Vos échanges avec l'équipe pédagogique
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {MOCK_TUTORS.map((tutor) => {
              const isSelected = selectedTutor.id === tutor.id;
              return (
                <div
                  key={tutor.id}
                  onClick={() => setSelectedTutor(tutor)}
                  className={`flex items-start space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#f1f4f6] border-l-4 border-[#2B6CB0]'
                      : 'hover:bg-[#f7fafc]'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      className="w-12 h-12 rounded-full object-cover border border-[#c4c6cf]"
                      alt={tutor.name}
                      src={tutor.avatarUrl}
                    />
                    {tutor.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#38A169] rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-[#002045] truncate">
                        {tutor.name}
                      </h3>
                      <span className="text-[10px] text-[#545f72]">10:42</span>
                    </div>
                    <p className="text-xs text-[#43474e] truncate mt-1">
                      {tutor.badge} • {tutor.specialty}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle Column: Active Chat Stream */}
        <div className="flex-1 flex flex-col bg-[#f7fafc] relative">
          {/* Active Tutor Header */}
          <div className="h-16 border-b border-[#c4c6cf] bg-white px-6 flex items-center justify-between shadow-xs z-10 shrink-0">
            <div className="flex items-center space-x-3">
              <img
                className="w-10 h-10 rounded-full object-cover border border-[#c4c6cf]"
                alt={selectedTutor.name}
                src={selectedTutor.avatarUrl}
              />
              <div>
                <h2 className="text-base font-bold text-[#002045]">
                  {selectedTutor.name}
                </h2>
                <div className="flex items-center text-[#38A169] text-xs font-semibold">
                  <span className="w-2 h-2 bg-[#38A169] rounded-full mr-1.5"></span>
                  En ligne • {selectedTutor.role}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => alert(`Lancement d'un appel visio avec ${selectedTutor.name}...`)}
                className="text-[#545f72] hover:text-[#002045] p-2 rounded-full hover:bg-[#f1f4f6] cursor-pointer"
                title="Appel Vidéo"
              >
                <span className="material-symbols-outlined">videocam</span>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="text-center">
              <span className="text-xs font-medium text-[#545f72] bg-[#ebeef0] px-3 py-1 rounded-full">
                Aujourd'hui
              </span>
            </div>

            {messages.map((msg) => {
              const isTutor = msg.sender === 'tutor';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-3 max-w-[85%] md:max-w-[75%] ${
                    isTutor ? '' : 'ml-auto flex-row-reverse space-x-reverse'
                  }`}
                >
                  <img
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-1"
                    alt={isTutor ? selectedTutor.name : 'Jean Dupont'}
                    src={
                      isTutor
                        ? selectedTutor.avatarUrl
                        : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80'
                    }
                  />

                  <div>
                    <div
                      className={`p-4 rounded-2xl text-sm shadow-xs ${
                        isTutor
                          ? 'bg-white border border-[#c4c6cf] text-[#181c1e] rounded-tl-xs'
                          : 'bg-[#002045] text-white rounded-tr-xs'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.text}</p>

                      {/* Attachment Preview */}
                      {msg.attachment && (
                        <div className="mt-3 flex items-center p-3 border border-[#c4c6cf] rounded-lg bg-[#f7fafc] cursor-pointer hover:bg-[#ebeef0] transition-colors">
                          <div className="w-10 h-10 bg-[#ffdad6] text-[#93000a] rounded flex items-center justify-center mr-3 shrink-0">
                            <span className="material-symbols-outlined">
                              picture_as_pdf
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#002045] truncate">
                              {msg.attachment.name}
                            </p>
                            <p className="text-[11px] text-[#545f72]">
                              {msg.attachment.size}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              alert(`Téléchargement du document ${msg.attachment?.name}`)
                            }
                            className="text-[#545f72] hover:text-[#002045] ml-2"
                          >
                            <span className="material-symbols-outlined">
                              download
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[10px] text-[#545f72] mt-1 block ${
                        isTutor ? 'ml-1' : 'mr-1 text-right'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center space-x-2 text-xs text-[#545f72] italic">
                <span className="material-symbols-outlined animate-spin text-sm">
                  sync
                </span>
                <span>{selectedTutor.name} rédiges sa réponse...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-white border-t border-[#c4c6cf] shrink-0"
          >
            <div className="flex items-center space-x-2 bg-[#f7fafc] border border-[#c4c6cf] rounded-full p-1 pl-4 focus-within:border-[#2B6CB0] focus-within:ring-1 focus-within:ring-[#2B6CB0] transition-all">
              <button
                type="button"
                onClick={() =>
                  alert("Sélectionnez un document (PDF, Fiche de révision) à joindre à votre tuteur.")
                }
                className="text-[#545f72] hover:text-[#002045] p-2 rounded-full"
                title="Joindre un fichier"
              >
                <span className="material-symbols-outlined">attach_file</span>
              </button>

              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2 text-[#181c1e] outline-none"
                placeholder="Écrivez votre message ici..."
                type="text"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className="bg-[#002045] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#2B6CB0] transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Tutor Profile Summary */}
        <div className="w-72 border-l border-[#c4c6cf] bg-white hidden xl:block overflow-y-auto shrink-0">
          <div className="p-6 flex flex-col items-center border-b border-[#c4c6cf] text-center">
            <div className="relative mb-4">
              <img
                className="w-24 h-24 rounded-full object-cover border-4 border-[#f7fafc] shadow-sm"
                alt={selectedTutor.name}
                src={selectedTutor.avatarUrl}
              />
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-[#38A169] rounded-full border-2 border-white flex items-center justify-center"></div>
            </div>
            <h2 className="text-lg font-bold text-[#002045]">
              {selectedTutor.name}
            </h2>
            <p className="text-xs text-[#545f72] mt-0.5">{selectedTutor.role}</p>
            <div className="mt-3 px-3 py-1 bg-[#d6e3ff] text-[#001b3c] rounded-full text-xs font-semibold inline-block">
              {selectedTutor.badge}
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-[#545f72] uppercase tracking-wider mb-3">
                Informations
              </h3>
              <ul className="space-y-3 text-xs text-[#43474e]">
                <li className="flex items-center space-x-3">
                  <span className="material-symbols-outlined text-[18px] text-[#545f72]">
                    mail
                  </span>
                  <span>{selectedTutor.email}</span>
                </li>
                <li className="flex items-center space-x-3">
                  <span className="material-symbols-outlined text-[18px] text-[#545f72]">
                    schedule
                  </span>
                  <span>{selectedTutor.availability}</span>
                </li>
                <li className="flex items-center space-x-3">
                  <span className="material-symbols-outlined text-[18px] text-[#545f72]">
                    star
                  </span>
                  <span>
                    {selectedTutor.rating}/5 ({selectedTutor.reviewsCount} avis)
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowScheduleModal(true)}
                className="w-full border-2 border-[#74777f] text-[#002045] font-semibold text-xs py-2.5 rounded-lg hover:bg-[#f1f4f6] transition-colors flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  calendar_month
                </span>
                <span>Planifier un rendez-vous</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#002045] mb-2">
              Prendre rendez-vous avec {selectedTutor.name}
            </h3>
            <p className="text-xs text-[#545f72] mb-4">
              Réservez un créneau de 30 minutes de coaching individuel ou de débriefing d'oral.
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#43474e] mb-1">Date</label>
                <input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full p-2 border border-[#c4c6cf] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#43474e] mb-1">Heure</label>
                <select
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full p-2 border border-[#c4c6cf] rounded-lg bg-white"
                >
                  <option value="14:00">14:00 - 14:30</option>
                  <option value="14:30">14:30 - 15:00</option>
                  <option value="15:00">15:00 - 15:30</option>
                  <option value="16:00">16:00 - 16:30</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#43474e] mb-1">Sujet de la séance</label>
                <input
                  type="text"
                  placeholder="Ex: Débriefing simulation oral droit administratif"
                  className="w-full p-2 border border-[#c4c6cf] rounded-lg"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 text-xs font-semibold text-[#545f72] hover:bg-[#f1f4f6] rounded-lg"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  alert(`Rendez-vous confirmé pour le ${appointmentDate} à ${appointmentTime} avec ${selectedTutor.name}. Un rappel vous sera envoyé.`);
                  setShowScheduleModal(false);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#002045] hover:bg-[#1a365d] rounded-lg"
              >
                Confirmer le rendez-vous
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
