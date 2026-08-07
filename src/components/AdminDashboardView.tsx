import React from 'react';
import { Shield, Users, BookOpen, DollarSign, Award, Activity, CheckCircle2 } from 'lucide-react';

export const AdminDashboardView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-amber-400" /> Panneau d'Administration Générale
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Supervision globale des utilisateurs, des abonnements Mobile Money et du catalogue des concours.
        </p>
      </div>

      {/* Analytics KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Candidats Inscrits</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">28,450</div>
          <p className="text-[11px] text-emerald-400 font-medium">+14% ce mois-ci</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Revenus Freemium (FCFA)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">14.2M FCFA</div>
          <p className="text-[11px] text-emerald-400 font-medium">+22% via Orange / MTN MoMo</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Concours au Catalogue</span>
            <BookOpen className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">18 Concours</div>
          <p className="text-[11px] text-slate-400 font-medium">ENAM, IAI, ENS, Police...</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Simulations IA Réalisées</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-400">142,800</div>
          <p className="text-[11px] text-cyan-400 font-medium">99.8% de disponibilité API</p>
        </div>
      </div>

      {/* Admin Quick Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white">Gestion de la Plateforme</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button className="p-4 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700 text-left space-y-1">
            <h4 className="text-xs font-bold text-white">Gérer le Catalogue</h4>
            <p className="text-[11px] text-slate-400">Ajouter/Modifier dates d'épreuve et conditions.</p>
          </button>
          <button className="p-4 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700 text-left space-y-1">
            <h4 className="text-xs font-bold text-white">Comptes Enseignants</h4>
            <p className="text-[11px] text-slate-400">Valider les agrégés et tuteurs partenaires.</p>
          </button>
          <button className="p-4 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700 text-left space-y-1">
            <h4 className="text-xs font-bold text-white">Journal des Transactions</h4>
            <p className="text-[11px] text-slate-400">Exporter les bilans comptables Mobile Money.</p>
          </button>
        </div>
      </div>
    </div>
  );
};
