import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Clock, KeyRound, School, ShieldCheck, User, CreditCard, Camera, BriefcaseBusiness } from 'lucide-react';
import { changePassword, fetchActivitySummary, fetchProfile, fetchSubscriptions, updateProfile, uploadProfileAvatar } from '../services/api';
import { ErrorState, LoadingState } from './DataState';
import { UserRole } from '../types';

interface ProfileViewProps { role?: UserRole; }

export const ProfileView: React.FC<ProfileViewProps> = ({ role = 'candidat' }) => {
  const [form, setForm] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [avatarUploading, setAvatarUploading] = useState(false);

  useEffect(() => {
    Promise.all([fetchProfile(), fetchActivitySummary(), fetchSubscriptions()]).then(([user, summary, subscriptionItems]) => {
      const profile = user.profile || {};
      setForm({
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim(), email: user.email || '', phone: profile.phone || '',
        address: profile.address || '', diploma: profile.diploma || '', university: profile.university || '',
        targetConcours: profile.target_concours || '', avatarUrl: profile.avatar_url || '',
        specialty: profile.specialty || '', bio: profile.bio || '', role: user.role || role,
        emailNotifications: profile.email_notifications !== false, smsNotifications: Boolean(profile.sms_notifications), pushNotifications: profile.push_notifications !== false,
        memberSince: user.date_joined,
      });
      setStats(summary);
      setSubscriptions(subscriptionItems);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const update = (key: string, value: unknown) => setForm((current: any) => ({ ...current, [key]: value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    try { await updateProfile(form); window.dispatchEvent(new CustomEvent('prepconcours:profile-updated', { detail: { name: form.name, avatarUrl: form.avatarUrl } })); setMessage('Profil enregistré.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Enregistrement impossible.'); }
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    try { await changePassword(currentPassword, newPassword); setCurrentPassword(''); setNewPassword(''); setMessage('Mot de passe modifié.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Modification impossible.'); }
  };

  const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(''); setMessage(''); setAvatarUploading(true);
    try {
      const result = await uploadProfileAvatar(file);
      setForm((current: any) => ({ ...current, avatarUrl: result.avatarUrl }));
      window.dispatchEvent(new CustomEvent('prepconcours:profile-updated', { detail: { avatarUrl: result.avatarUrl } }));
      setMessage('Photo de profil mise à jour.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Envoi de la photo impossible.'); }
    finally { setAvatarUploading(false); event.target.value = ''; }
  };

  if (loading || !form) return <LoadingState label="Chargement du profil…" />;
  const currentSubscription = subscriptions.find((item) => item.status === 'active') || subscriptions.find((item) => item.status === 'pending');
  const subscriptionStatus: Record<string, string> = { active: 'Active', pending: 'Paiement en attente', cancelled: 'Annulée', failed: 'Échec' };

  return <div className="max-w-6xl mx-auto space-y-7">
    {error && <ErrorState message={error} />}
    {message && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {message}</div>}
    <header><h1 className="text-3xl font-black flex items-center gap-2">{role === 'enseignant' ? <BriefcaseBusiness className="w-7 h-7 text-emerald-600" /> : <User className="w-7 h-7 text-emerald-600" />} {role === 'enseignant' ? 'Profil enseignant' : role === 'admin' ? 'Profil administrateur' : 'Mon profil candidat'}</h1><p className="text-sm text-slate-500 mt-1">{role === 'enseignant' ? 'Présentez votre identité professionnelle et votre spécialité aux candidats.' : 'Gérez vos informations personnelles et votre parcours académique.'}</p></header>

    <div className="grid lg:grid-cols-[300px_1fr] gap-6">
      <aside className="space-y-5">
        <div className="pc-card p-6 text-center">
          <div className="relative w-28 h-28 mx-auto">{form.avatarUrl ? <img src={form.avatarUrl} alt="Avatar" className="w-28 h-28 rounded-full object-cover border-4 border-slate-100" /> : <div className="w-28 h-28 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center text-3xl font-black">{form.name?.charAt(0) || '?'}</div>}<label className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-emerald-600 text-white grid place-items-center border-4 border-white cursor-pointer shadow" title="Changer la photo"><Camera className="w-4 h-4" /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} disabled={avatarUploading} className="hidden" /></label></div>
          <p className="text-[9px] text-slate-400 mt-2">{avatarUploading ? 'Envoi en cours…' : 'JPEG, PNG ou WebP • 2 Mo max.'}</p>
          <h2 className="font-bold text-lg mt-4">{form.name || 'Nom non renseigné'}</h2>
          <p className="text-xs text-slate-500 mt-1">Membre depuis {form.memberSince ? new Date(form.memberSince).toLocaleDateString('fr-FR') : '—'}</p>
        </div>
        {role === 'candidat' && <div className="grid grid-cols-2 gap-3">
          <div className="pc-card p-4 text-center"><School className="w-6 h-6 text-emerald-600 mx-auto" /><div className="text-xl font-black mt-2">{stats.completedCourses || 0}</div><div className="text-[10px] text-slate-500">Cours terminés</div></div>
          <div className="pc-card p-4 text-center"><Clock className="w-6 h-6 text-emerald-600 mx-auto" /><div className="text-xl font-black mt-2">{stats.studyHours ?? stats.simulationHours ?? 0}h</div><div className="text-[10px] text-slate-500">Travail actif</div></div>
        </div>}
        {role === 'candidat' && <div className="pc-card p-5 border-emerald-200">
          <div className="flex items-center gap-2 text-xs font-black text-slate-800"><CreditCard className="w-4 h-4 text-emerald-600" /> Mon abonnement</div>
          {currentSubscription ? <div className="mt-4"><div className="flex items-start justify-between gap-2"><div><div className="text-lg font-black">{currentSubscription.plan_data?.name || currentSubscription.plan_title}</div><div className="text-xs text-slate-500 mt-1">{currentSubscription.plan_data?.price || 'Tarif non renseigné'} {currentSubscription.plan_data?.period && `• ${currentSubscription.plan_data.period}`}</div></div><span className={`text-[9px] font-bold px-2 py-1 rounded-full ${currentSubscription.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{subscriptionStatus[currentSubscription.status] || currentSubscription.status}</span></div><p className="text-[10px] text-slate-500 mt-3">Sélectionnée le {new Date(currentSubscription.created_at).toLocaleDateString('fr-FR')}</p></div> : <p className="text-xs text-slate-500 mt-3">Aucune formule active sur ce compte.</p>}
        </div>}
      </aside>

      <main className="space-y-6">
        <form onSubmit={save} className="pc-card p-6 space-y-5">
          <h2 className="font-bold border-b pb-3">{role === 'enseignant' ? 'Identité professionnelle' : role === 'admin' ? 'Informations administrateur' : 'Informations personnelles et académiques'}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {(role === 'enseignant'
              ? [['name','Nom professionnel','text'],['email','E-mail professionnel','email'],['phone','Téléphone','tel'],['address','Adresse','text'],['specialty','Spécialité enseignée','text'],['university','Établissement / institution','text']]
              : role === 'admin'
                ? [['name','Nom complet','text'],['email','E-mail administrateur','email'],['phone','Téléphone','tel'],['address','Adresse','text']]
                : [['name','Nom complet','text'],['email','E-mail','email'],['phone','Téléphone','tel'],['address','Adresse','text'],['diploma','Diplôme','text'],['university','Établissement','text'],['targetConcours','Concours visé','text']]
            ).map(([key,label,type]) => <label key={key} className="text-xs font-semibold text-slate-600">{label}<input type={type} value={form[key] || ''} onChange={(event) => update(key, event.target.value)} className="block w-full mt-1.5 bg-slate-50 border rounded-xl px-3 py-2.5 text-xs font-normal" /></label>)}
          </div>
          {role !== 'candidat' && <label className="block text-xs font-semibold text-slate-600">Présentation professionnelle<textarea rows={5} value={form.bio || ''} onChange={(event) => update('bio', event.target.value)} placeholder={role === 'enseignant' ? 'Décrivez votre expérience, vos matières et votre méthode pédagogique.' : 'Informations utiles sur votre fonction.'} className="block w-full mt-1.5 bg-slate-50 border rounded-xl px-3 py-2.5 text-xs font-normal" /></label>}
          <div className="border-t pt-4"><h3 className="text-sm font-bold flex items-center gap-2 mb-3"><Bell className="w-4 h-4 text-emerald-600" /> Notifications</h3><div className="space-y-2">{[['emailNotifications','E-mail'],['smsNotifications','SMS'],['pushNotifications','Notifications navigateur']].map(([key,label]) => <label key={key} className="flex items-center gap-3 text-xs"><input type="checkbox" checked={Boolean(form[key])} onChange={(event) => update(key, event.target.checked)} /> {label}</label>)}</div></div>
          <button className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Enregistrer le profil</button>
        </form>

        <form onSubmit={savePassword} className="pc-card p-6 space-y-4">
          <h2 className="font-bold flex items-center gap-2"><KeyRound className="w-4 h-4 text-emerald-600" /> Modifier le mot de passe</h2>
          <div className="grid sm:grid-cols-2 gap-4"><input required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="Mot de passe actuel" className="bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /><input required minLength={10} type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Nouveau mot de passe (10 caractères min.)" className="bg-slate-50 border rounded-xl px-3 py-2.5 text-xs" /></div>
          <button className="px-5 py-2.5 rounded-xl border border-emerald-200 text-emerald-700 text-xs font-bold">Mettre à jour</button>
          <p className="text-[10px] text-slate-500 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> La 2FA n’est pas présentée comme active tant qu’un fournisseur OTP n’est pas configuré.</p>
        </form>
      </main>
    </div>
  </div>;
};
