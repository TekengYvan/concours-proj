import React, { useState } from 'react';
import { UserRole } from '../types';
import { Shield, BookOpen, UserCheck, ArrowRight, Lock, Mail, User, Phone, CheckCircle2, ArrowLeft } from 'lucide-react';
import { loginUser, registerUser } from '../services/api';

interface AuthViewProps {
  onLoginSuccess: (user: { name: string; email: string; role: UserRole; isPremium: boolean; targetConcours?: string; concoursId?: string }) => void;
  onClose?: () => void;
  onBackToLanding?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLoginSuccess, onClose, onBackToLanding }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [role, setRole] = useState<UserRole>('candidat');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [targetConcours, setTargetConcours] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (mode === 'forgot') {
      setAuthError("La réinitialisation par e-mail n'est pas encore configurée. Contactez l'administrateur de la plateforme.");
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await loginUser(email, password);
        onLoginSuccess({
          name: res.user?.first_name ? `${res.user.first_name} ${res.user.last_name || ''}`.trim() : res.user?.username || email.split('@')[0],
          email: res.user?.email || email,
          role: res.user?.role || role,
          isPremium: Boolean(res.user?.profile?.is_premium),
          targetConcours: res.user?.target_concours,
        });
      } else {
        const res = await registerUser({
          name: name || 'Utilisateur',
          email,
          password,
          role,
          phone,
          targetConcours,
        });
        onLoginSuccess({
          name: res.user?.first_name ? `${res.user.first_name} ${res.user.last_name || ''}`.trim() : name || 'Nouveau Candidat',
          email: res.user?.email || email,
          role: res.user?.role || role,
          isPremium: Boolean(res.user?.profile?.is_premium),
          targetConcours: role === 'candidat' ? targetConcours : undefined,
        });
      }
    } catch (err: any) {
      setAuthError(err.message || 'Impossible de se connecter au serveur backend Django.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-100 text-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md pc-card rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8">
        {onBackToLanding && (
          <button
            onClick={onBackToLanding}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Retour à l'accueil
          </button>
        )}

        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-50 text-emerald-600 rounded-2xl mb-3 border border-emerald-200">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Prep Concours</h1>
          <p className="text-xs text-slate-500 mt-1">
            Plateforme indépendante de préparation aux concours
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6 border border-slate-200">
          <button
            onClick={() => { setMode('login'); setSubmittedMessage(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'login' ? 'green-gradient text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Se Connecter
          </button>
          <button
            onClick={() => { setMode('signup'); setSubmittedMessage(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'signup' ? 'green-gradient text-white shadow' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Créer un Compte
          </button>
        </div>

        {submittedMessage ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs space-y-3 text-center">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600" />
            <p>{submittedMessage}</p>
            <button
              onClick={() => { setMode('login'); setSubmittedMessage(null); }}
              className="mt-2 text-emerald-700 underline hover:text-emerald-800 text-xs font-medium"
            >
              Retour à la connexion
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {authError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{authError}</p>
            )}
            {/* Role selection for signup */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs text-slate-500 mb-1.5 font-medium">Je suis un :</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('candidat')}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 transition-all ${role === 'candidat' ? 'bg-emerald-50 border-emerald-400 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                  >
                    <User className="w-4 h-4" /> Candidat
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Les comptes enseignant sont créés après validation par l'administration."
                    className="p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                  >
                    <UserCheck className="w-4 h-4" /> Sur invitation
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Les comptes administrateur sont créés par un administrateur principal."
                    className="p-2.5 rounded-xl border text-xs font-medium text-center flex flex-col items-center gap-1 bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                  >
                    <Shield className="w-4 h-4" /> Réservé
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block text-xs text-slate-500 mb-1 font-medium">Nom Complet</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Votre nom complet"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-500 mb-1 font-medium">Adresse Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.cm"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs text-slate-500 font-medium">Mot de passe</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] text-emerald-600 hover:text-emerald-700"
                    >
                      Oublié ?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Phone & target concours: candidats only */}
            {mode === 'signup' && role === 'candidat' && (
              <>
                <div>
                  <label className="block text-xs text-slate-500 mb-1 font-medium">Numéro de Téléphone (Optionnel)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+237 6XX XX XX XX"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1 font-medium">Concours Principal Cible</label>
                  <select
                    value={targetConcours}
                    onChange={(e) => setTargetConcours(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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

            {/* Info block for non-candidate roles at signup */}
            {mode === 'signup' && role === 'enseignant' && (
              <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-xl text-[11px] text-purple-700 leading-relaxed">
                <p className="font-bold mb-0.5">Espace Enseignant & Jury</p>
                <p>Les comptes enseignants sont créés par un administrateur. Ils peuvent publier des contenus sourcés, créer des quiz et suivre les performances enregistrées.</p>
              </div>
            )}
            {mode === 'signup' && role === 'admin' && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed">
                <p className="font-bold mb-0.5">Panneau Administrateur Système</p>
                <p>Vous gérez le catalogue des concours (ajout, modification, sessions), les comptes utilisateurs, la modération du contenu et les rapports financiers Mobile Money.</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 green-gradient hover:opacity-90 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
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
      </div>
    </div>
  );
};
