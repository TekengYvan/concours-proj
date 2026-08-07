import React, { useState } from 'react';
import { UserCheck, Plus, FileText, CheckCircle2, Users, BookOpen, Clock, Award } from 'lucide-react';

export const TeacherDashboardView: React.FC = () => {
  const [publishedCount, setPublishedCount] = useState(12);
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [title, setTitle] = useState('');
  const [concourse, setConcourse] = useState('ENAM Cycle A');
  const [correctionText, setCorrectionText] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setPublishedCount((prev) => prev + 1);
    setSuccessMsg(`L'épreuve et le corrigé officiel "${title}" ont été publiés dans la banque nationale !`);
    setTitle('');
    setCorrectionText('');
    setShowPublishForm(false);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-purple-400" /> Espace Enseignant & Agrégé du Jury
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gérez vos contenus pédagogiques, publiez des sujets officiels et évaluez les candidats.
          </p>
        </div>
        <button
          onClick={() => setShowPublishForm(!showPublishForm)}
          className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-purple-600/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Publier un Corrigé Officiel
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {successMsg}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-400">Épreuves Publiées</span>
          <div className="text-2xl font-bold text-purple-400">{publishedCount}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-400">Candidats Suivis</span>
          <div className="text-2xl font-bold text-blue-400">340</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
          <span className="text-xs text-slate-400">Copies À Corriger</span>
          <div className="text-2xl font-bold text-amber-400">5</div>
        </div>
      </div>

      {/* Form modal */}
      {showPublishForm && (
        <form onSubmit={handlePublish} className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-white">Ajouter une Épreuve & Corrigé Type</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Titre de l'épreuve</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Épreuve Droit Public ENAM 2024"
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Concours</label>
              <select
                value={concourse}
                onChange={(e) => setConcourse(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              >
                <option value="ENAM Cycle A">ENAM Cycle A</option>
                <option value="IAI Ingénierie">IAI Ingénierie</option>
                <option value="ENS Enseignement">ENS Enseignement</option>
                <option value="Police / EMIA">Police / EMIA</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Texte du Corrigé Officiel / Barème</label>
            <textarea
              required
              rows={4}
              value={correctionText}
              onChange={(e) => setCorrectionText(e.target.value)}
              placeholder="Saisissez le plan détaillé et les critères de notation..."
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-4 py-2 rounded-xl text-xs"
          >
            Publier la ressource
          </button>
        </form>
      )}
    </div>
  );
};
