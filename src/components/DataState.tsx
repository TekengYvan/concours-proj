import React from 'react';
import { AlertCircle, Database, LoaderCircle, RefreshCw } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Chargement des données…' }) => (
  <div className="pc-card p-10 text-center text-sm text-slate-500">
    <LoaderCircle className="w-7 h-7 animate-spin text-emerald-600 mx-auto mb-3" />
    {label}
  </div>
);

export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode }> = ({ title, description, action }) => (
  <div className="pc-card p-10 text-center space-y-3">
    <Database className="w-9 h-9 text-slate-300 mx-auto" />
    <h2 className="text-sm font-bold text-slate-900">{title}</h2>
    <p className="text-xs text-slate-500 max-w-lg mx-auto">{description}</p>
    {action}
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="pc-card p-8 text-center space-y-3 border-rose-200">
    <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
    <p className="text-xs text-rose-700">{message}</p>
    {onRetry && <button onClick={onRetry} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"><RefreshCw className="w-4 h-4" /> Réessayer</button>}
  </div>
);
