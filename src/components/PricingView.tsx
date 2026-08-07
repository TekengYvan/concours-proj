import React, { useState } from 'react';
import { MOCK_SUBSCRIPTION_PLANS } from '../data/mockData';
import { CheckCircle2, CreditCard, ShieldCheck, Sparkles, Smartphone, Award, Zap } from 'lucide-react';

export const PricingView: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [paymentMethod, setPaymentMethod] = useState<'om' | 'momo' | 'card'>('om');
  const [phone, setPhone] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentSuccess(true);
    setTimeout(() => setPaymentSuccess(false), 5000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold border border-blue-500/20">
          Formules d'Abonnement Freemium & Premium
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Investissez dans votre Réussite aux Concours
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Débloquez l'accès illimité au simulateur d'oral IA, aux corrigés des 10 dernières années et au coaching des jurys.
        </p>
      </div>

      {/* Success Notification Banner */}
      {paymentSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-2xl text-xs flex items-center justify-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>Félicitations ! Votre abonnement <strong>Pass Prépa Pro</strong> a été activé avec succès.</span>
        </div>
      )}

      {/* Plans Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_SUBSCRIPTION_PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`cursor-pointer rounded-2xl p-6 flex flex-col justify-between transition-all relative overflow-hidden ${
                plan.recommended
                  ? 'bg-slate-900 border-2 border-blue-500 shadow-xl shadow-blue-500/10 scale-105'
                  : 'bg-slate-900 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {plan.badge && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  {plan.badge}
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-base font-bold text-white">{plan.name}</h3>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-slate-400 text-xs">{plan.period}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{plan.description}</p>

                <div className="pt-4 border-t border-slate-800 space-y-2.5">
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                className={`mt-6 w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {isSelected ? 'Formule Sélectionnée' : 'Sélectionner ce Pass'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Local Payment Methods Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-amber-400" /> Paiement Sécurisé Mobile Money & Carte
        </h3>

        <form onSubmit={handleSubscribe} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('om')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                paymentMethod === 'om'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Zap className="w-5 h-5 text-amber-400" />
              Orange Money
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('momo')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                paymentMethod === 'momo'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Smartphone className="w-5 h-5 text-amber-400" />
              MTN MoMo
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                paymentMethod === 'card'
                  ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <CreditCard className="w-5 h-5 text-blue-400" />
              Carte Visa / Mastercard
            </button>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Numéro de Téléphone du Compte Débité</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+237 6XX XX XX XX"
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
          >
            <ShieldCheck className="w-4 h-4" /> Valider le Paiement et Débloquer mes Accès
          </button>
        </form>
      </div>
    </div>
  );
};
