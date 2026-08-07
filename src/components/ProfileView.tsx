import React, { useState } from 'react';
import { INITIAL_CANDIDATE } from '../data/mockData';
import { CandidateProfile } from '../types';

export const ProfileView: React.FC = () => {
  const [candidate, setCandidate] = useState<CandidateProfile>(INITIAL_CANDIDATE);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto pt-8 px-4 md:px-8 pb-16 max-w-7xl mx-auto w-full">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#181c1e] mb-1">
          Gestion du Profil
        </h1>
        <p className="text-base text-[#43474e]">
          Gérez vos informations personnelles, votre parcours académique et vos paramètres de sécurité.
        </p>
      </div>

      {saveSuccess && (
        <div className="mb-6 p-4 bg-[#d5e0f7] text-[#001b3c] rounded-xl font-semibold text-sm flex items-center justify-between border border-[#adc7f7]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#38A169]">check_circle</span>
            <span>Modifications enregistrées avec succès !</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: Profile Card & Stats Bento */}
        <div className="xl:col-span-1 flex flex-col gap-8">
          {/* Profile Header Card */}
          <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#e0e3e5] p-6 flex flex-col items-center text-center">
            <div className="relative mb-4 group">
              <img
                className="w-32 h-32 rounded-full object-cover border-4 border-[#f1f4f6] shadow-sm"
                alt={candidate.name}
                src={candidate.avatarUrl}
              />
              <button
                onClick={() => alert("Changement d'avatar candidat.")}
                className="absolute bottom-0 right-0 p-2 bg-[#002045] text-white rounded-full shadow-md hover:bg-[#1a365d] transition-transform group-hover:scale-110 cursor-pointer"
                title="Modifier la photo"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
              </button>
            </div>

            <h2 className="text-xl font-bold text-[#181c1e] mb-1">
              {candidate.name}
            </h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d6e3ff] text-[#001b3c] text-xs font-semibold mb-3">
              <span className="w-2 h-2 rounded-full bg-[#38A169]"></span>
              {candidate.activePrep}
            </span>
            <p className="text-xs text-[#43474e]">
              Membre depuis {candidate.memberSince}
            </p>
          </div>

          {/* Stats Bento */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] p-4 flex flex-col justify-center items-center text-center border border-[#f1f4f6]">
              <span className="material-symbols-outlined text-[#002045] mb-2 text-3xl">
                school
              </span>
              <span className="text-2xl font-bold text-[#181c1e]">
                {candidate.stats.completedCourses}
              </span>
              <span className="text-xs font-semibold text-[#43474e]">
                Cours terminés
              </span>
            </div>

            <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] p-4 flex flex-col justify-center items-center text-center border border-[#f1f4f6]">
              <span className="material-symbols-outlined text-[#38A169] mb-2 text-3xl">
                done_all
              </span>
              <span className="text-2xl font-bold text-[#181c1e]">
                {candidate.stats.averageScore}%
              </span>
              <span className="text-xs font-semibold text-[#43474e]">
                Score moyen
              </span>
            </div>

            <div className="col-span-2 bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] p-4 flex items-center justify-between border border-[#f1f4f6]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#d8e3fa] rounded-lg text-[#111c2c]">
                  <span className="material-symbols-outlined text-xl">
                    schedule
                  </span>
                </div>
                <div>
                  <span className="block text-xl font-bold text-[#181c1e] leading-tight">
                    {candidate.stats.simulationHours}h
                  </span>
                  <span className="text-xs font-semibold text-[#43474e]">
                    Simulations d'entretien oral
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Forms & Settings */}
        <div className="xl:col-span-2 flex flex-col gap-8">
          {/* Personal Info Form */}
          <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#e0e3e5] p-6 md:p-8">
            <h3 className="text-lg font-bold text-[#181c1e] mb-6 border-b border-[#f1f4f6] pb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#002045]">
                person
              </span>
              Informations Personnelles
            </h3>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Nom complet
                </label>
                <input
                  type="text"
                  value={candidate.name}
                  onChange={(e) => setCandidate({ ...candidate, name: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Email
                </label>
                <input
                  type="email"
                  value={candidate.email}
                  onChange={(e) => setCandidate({ ...candidate, email: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={candidate.phone}
                  onChange={(e) => setCandidate({ ...candidate, phone: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Adresse
                </label>
                <input
                  type="text"
                  value={candidate.address}
                  onChange={(e) => setCandidate({ ...candidate, address: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end mt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#002045] text-white rounded-lg text-xs font-bold hover:bg-[#1a365d] transition-colors cursor-pointer"
                >
                  Sauvegarder les modifications
                </button>
              </div>
            </form>
          </div>

          {/* Academic Journey */}
          <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#e0e3e5] p-6 md:p-8">
            <h3 className="text-lg font-bold text-[#181c1e] mb-6 border-b border-[#f1f4f6] pb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#002045]">
                history_edu
              </span>
              Parcours Académique
            </h3>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-[#43474e]">
                  Diplôme actuel
                </label>
                <select
                  value={candidate.diploma}
                  onChange={(e) => setCandidate({ ...candidate, diploma: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                >
                  <option value="Master en Droit Public">Master en Droit Public</option>
                  <option value="Licence en Sciences Politiques">Licence en Sciences Politiques</option>
                  <option value="Master en Économie et Gestion">Master en Économie et Gestion</option>
                  <option value="Doctorat en Médecine">Doctorat en Médecine / Santé</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Université d'origine
                </label>
                <input
                  type="text"
                  value={candidate.university}
                  onChange={(e) => setCandidate({ ...candidate, university: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#43474e]">
                  Concours visés
                </label>
                <input
                  type="text"
                  value={candidate.targetConcours}
                  onChange={(e) => setCandidate({ ...candidate, targetConcours: e.target.value })}
                  className="w-full px-4 py-2 bg-white border border-[#c4c6cf] rounded-lg text-sm focus:border-[#002045] focus:ring-1 focus:ring-[#002045] outline-none"
                />
              </div>
            </form>
          </div>

          {/* Preferences & Security */}
          <div className="bg-white rounded-xl shadow-[0px_4px_12px_rgba(26,54,93,0.05)] border border-[#e0e3e5] p-6 md:p-8">
            <h3 className="text-lg font-bold text-[#181c1e] mb-6 border-b border-[#f1f4f6] pb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#002045]">
                security
              </span>
              Préférences et Sécurité
            </h3>

            <div className="space-y-6">
              {/* Password */}
              <div className="flex items-center justify-between pb-6 border-b border-[#f1f4f6]">
                <div>
                  <h4 className="text-sm font-semibold text-[#181c1e] mb-0.5">
                    Mot de passe
                  </h4>
                  <p className="text-xs text-[#43474e]">
                    Dernière modification il y a 3 mois
                  </p>
                </div>
                <button
                  onClick={() => alert("Un email de réinitialisation vous a été envoyé.")}
                  className="px-4 py-2 border border-[#c4c6cf] text-[#43474e] rounded-lg text-xs font-semibold hover:bg-[#f1f4f6] transition-colors cursor-pointer"
                >
                  Modifier
                </button>
              </div>

              {/* 2FA */}
              <div className="flex items-center justify-between pb-6 border-b border-[#f1f4f6]">
                <div>
                  <h4 className="text-sm font-semibold text-[#181c1e] mb-0.5">
                    Authentification à deux facteurs (2FA)
                  </h4>
                  <p className="text-xs text-[#43474e]">
                    Sécurisez votre compte avec une étape supplémentaire.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={candidate.security.twoFactorEnabled}
                    onChange={(e) =>
                      setCandidate({
                        ...candidate,
                        security: { ...candidate.security, twoFactorEnabled: e.target.checked },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#e0e3e5] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#002045]"></div>
                </label>
              </div>

              {/* Notifications */}
              <div>
                <h4 className="text-sm font-semibold text-[#181c1e] mb-4">
                  Préférences de notifications
                </h4>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={candidate.security.emailNotifications}
                      onChange={(e) =>
                        setCandidate({
                          ...candidate,
                          security: { ...candidate.security, emailNotifications: e.target.checked },
                        })
                      }
                      className="w-4 h-4 text-[#002045] border-[#c4c6cf] rounded"
                    />
                    <span className="text-xs text-[#181c1e] group-hover:text-[#002045]">
                      Notifications par Email (Rappels de cours, actualités)
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={candidate.security.smsNotifications}
                      onChange={(e) =>
                        setCandidate({
                          ...candidate,
                          security: { ...candidate.security, smsNotifications: e.target.checked },
                        })
                      }
                      className="w-4 h-4 text-[#002045] border-[#c4c6cf] rounded"
                    />
                    <span className="text-xs text-[#181c1e] group-hover:text-[#002045]">
                      Notifications SMS (Alertes concours, changements de planning)
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={candidate.security.pushNotifications}
                      onChange={(e) =>
                        setCandidate({
                          ...candidate,
                          security: { ...candidate.security, pushNotifications: e.target.checked },
                        })
                      }
                      className="w-4 h-4 text-[#002045] border-[#c4c6cf] rounded"
                    />
                    <span className="text-xs text-[#181c1e] group-hover:text-[#002045]">
                      Notifications Push (Messages importants, échéances)
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
