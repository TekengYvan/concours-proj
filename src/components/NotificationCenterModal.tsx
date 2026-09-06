import React, { useEffect, useState } from 'react';
import { NavView, NotificationItem } from '../types';
import { Bell, Clock, Award, X, BookOpen, User, CheckCheck, ArrowRight } from 'lucide-react';
import { fetchNotifications, markNotificationsRead } from '../services/api';

interface NotificationCenterModalProps {
  onClose: () => void;
  onReadChange?: (count: number) => void;
  onNavigate?: (view: NavView) => void;
}

const notificationDestinations: Record<string, NavView> = {
  '/teacher/grading': 'teacher_grading', '/teacher/messages': 'teacher_messages',
  '/past-papers': 'past_papers', '/tutors': 'tutors', '/pricing': 'pricing',
  '/calendar': 'calendar', '/profile': 'profile',
  '/forum': 'forum',
};

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({ onClose, onReadChange, onNavigate }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications().then((items) => setNotifications(items.map((item: any) => ({
      id: String(item.id), title: item.title, message: item.message,
      timestamp: new Date(item.created_at).toLocaleString('fr-FR'), type: item.type, read: item.read,
      actionUrl: item.action_url || '',
    })))).catch((err) => setError(err.message));
  }, []);

  const markAllAsRead = async () => {
    await markNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    onReadChange?.(0);
  };

  const markAsRead = async (id: string) => {
    await markNotificationsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    onReadChange?.(notifications.filter((n) => !n.read && n.id !== id).length);
  };

  const openNotification = async (notification: NotificationItem) => {
    if (!notification.read) await markAsRead(notification.id);
    const destination = notification.actionUrl ? notificationDestinations[notification.actionUrl] : undefined;
    if (destination && onNavigate) {
      onNavigate(destination);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-end p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-white border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Centre de Notifications</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={markAllAsRead} className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              <CheckCheck className="w-3.5 h-3.5" /> Tout marquer comme lu
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-900 p-1 rounded-lg bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && <p className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</p>}
          {!error && notifications.length === 0 && <p className="py-12 text-center text-xs text-slate-500">Aucune notification pour le moment.</p>}
          {notifications.map((notif) => (
            <button key={notif.id} onClick={() => openNotification(notif)} className={`w-full p-3.5 rounded-xl border text-xs cursor-pointer text-left transition-all space-y-1 ${notif.read ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-emerald-50 border-emerald-200 text-slate-700 shadow-md'}`}>
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  {!notif.read && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />}
                  {notif.type === 'tutor' && <User className="w-3.5 h-3.5 text-emerald-600" />}
                  {notif.type === 'reminder' && <Clock className="w-3.5 h-3.5 text-amber-500" />}
                  {notif.type === 'badge' && <Award className="w-3.5 h-3.5 text-purple-500" />}
                  {notif.type === 'exam' && <BookOpen className="w-3.5 h-3.5 text-emerald-600" />}
                  <span>{notif.title}</span>
                </div>
                <span className="text-[10px] text-slate-500">{notif.timestamp}</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed pl-4">{notif.message}</p>
              {notif.actionUrl && <span className="text-[10px] font-bold text-emerald-700 pl-4 inline-flex items-center gap-1">Consulter <ArrowRight className="w-3 h-3" /></span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
