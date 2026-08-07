import React, { useState } from 'react';
import { UserRole } from '../types';
import { Shield, BookOpen, UserCheck, ArrowRight, Lock, Mail, User, Phone, CheckCircle2 } from 'lucide-react';

interface AuthViewProps {
  onLoginSuccess: (user: { name: string; role: UserRole; isPremium: boolean }) => void;
  onClose?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLoginSuccess, onClose }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [role, setRole] = useState<UserRole>('candidat');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [targetConcours, setTargetConcours] = useState('ENAM Cycle A');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot') {
      setSubmittedMessage(`Un lien de réinitialisation a été envoyé à ${email || 'votre adresse email'}.`);
      return;
    }

    onLoginSuccess({
      name: name || (role === 'enseignant' ? 'Prof. Alexandre Mbida' : role === 'admin' ? 'Admin Système' : 'Jean Dupont'),
      role,
      isPremium: role === 'candidat' ? true : false,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl p-6 sm:p-8">
        
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600/20 text-blue-400 rounded-2xl mb-3 border border-blue-500/30">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-blue-300 bg-clip-text text-transparent">
            Prep Concours
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Plateforme Nationale d'Excellence pour la Préparation aux Concours
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-800/80 p-1 rounded-xl mb-6 border border-slate-700/50">
          <button
            onClick={() => { setMode('login'); setSubmittedMessage(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'login' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Se Connecter
          </button>
          <button
            onClick={() => { setMode('signup'); setSubmittedMessage(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'signup' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Créer un Compte
          </button>
        </div>

        {submittedMessage ? (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs space-y-3 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
            <p>{submittedMessage}</p>
            <button
              onClick={() => { setMode('login'); setSubmittedMessage(null); }}
              className="mt-2 text-blue-400 underline hover:text-blue-300 text-xs font-medium"
            >
              Retour à la connexion
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Role selection for signup */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1.5 font-medium">Je suis un :</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('candidat')}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 transition-all ${
                      role === 'candidat'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    Candidat
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('enseignant')}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 transition-all ${
                      role === 'enseignant'
                        ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    Enseignant
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 transition-all ${
                      role === 'admin'
                        ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                    Admin
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">Nom Complet</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jean Dupont"
                    className="w-full bg-slate-800/90 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">Adresse Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.cm"
                  className="w-full bg-slate-800/90 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs text-slate-400 font-medium">Mot de passe</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] text-blue-400 hover:text-blue-300"
                    >
                      Oublié ?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-800/90 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">Numéro de Téléphone (Optionnel)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+237 6XX XX XX XX"
                      className="w-full bg-slate-800/90 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-medium">Concours Principal Cible</label>
                  <select
                    value={targetConcours}
                    onChange={(e) => setTargetConcours(e.target.value)}
                    className="w-full bg-slate-800/90 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="ENAM Cycle A">ENAM (Administration, Greffe)</option>
                    <option value="IAI Ingénierie">IAI (Génie Logiciel & Data)</option>
                    <option value="ENS Enseignement">ENS (Professeur de Lycée)</option>
                    <option value="Police / EMIA">Police Nationale & EMIA</option>
                    <option value="FMSB Médecine">FMSB (Médecine & Pharmacie)</option>
                    <option value="Magistrature">Magistrature & ENM</option>
                    <option value="Douanes">Douanes & Trésor Public</option>
                  </select>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
            >
              {mode === 'login' && (
                <>
                  Connexion à la plateforme <ArrowRight className="w-4 h-4" />
                </>
              )}
              {mode === 'signup' && (
                <>
                  Finaliser mon inscription <CheckCircle2 className="w-4 h-4" />
                </>
              )}
              {mode === 'forgot' && 'Recevoir le lien par Email'}
            </button>
          </form>
        )}

        {/* Guest Demo button */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <button
            onClick={() => onLoginSuccess({ name: 'Jean Dupont', role: 'candidat', isPremium: true })}
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            Accéder directement en tant que <span className="text-blue-400 underline font-medium">Candidat Démo</span>
          </button>
        </div>

      </div>
    </div>
  );
};
