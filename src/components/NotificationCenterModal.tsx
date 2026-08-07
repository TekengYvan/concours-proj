import React, { useState } from 'react';
import { MOCK_NOTIFICATIONS } from '../data/mockData';
import { NotificationItem } from '../types';
import { Bell, CheckCircle2, Clock, Award, X, BookOpen, User } from 'lucide-react';

interface NotificationCenterModalProps {
  onClose: () => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({ onClose }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-end p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right">
        {/* Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-bold text-white">Centre de Notifications</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={markAllAsRead}
              className="text-[11px] text-blue-400 hover:text-blue-300 font-medium"
            >
              Tout marquer comme lu
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all space-y-1 ${
                notif.read
                  ? 'bg-slate-900/40 border-slate-800/80 text-slate-400'
                  : 'bg-slate-800/80 border-blue-500/40 text-slate-200 shadow-md'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2 font-bold text-white">
                  {!notif.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                  {notif.type === 'tutor' && <User className="w-3.5 h-3.5 text-blue-400" />}
                  {notif.type === 'reminder' && <Clock className="w-3.5 h-3.5 text-amber-400" />}
                  {notif.type === 'badge' && <Award className="w-3.5 h-3.5 text-purple-400" />}
                  {notif.type === 'exam' && <BookOpen className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{notif.title}</span>
                </div>
                <span className="text-[10px] text-slate-500">{notif.timestamp}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed pl-4">{notif.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
