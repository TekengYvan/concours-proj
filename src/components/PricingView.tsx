import React, { useEffect, useState } from 'react';
import { SubscriptionPlan } from '../types';
import { CheckCircle2, ShieldCheck, CreditCard, Clock, RefreshCw, X, Smartphone, Lock, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import { createSubscription, fetchContent, fetchSubscriptions, verifySubscription } from '../services/api';
import { mapPlan } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

export const PricingView: React.FC = () => {
  const [plans, setPlans] = useState<Array<SubscriptionPlan & { contentId?: number }>>([]);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  // State pour le Pop-up / Modal de Paiement In-App
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPlan, setModalPlan] = useState<SubscriptionPlan & { contentId?: number } | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [operator, setOperator] = useState<'mtn' | 'orange'>('mtn');
  const [modalStep, setModalStep] = useState<'form' | 'ussd_sent' | 'success'>('form');
  const [modalLoading, setModalLoading] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const [currentSubId, setCurrentSubId] = useState<number | undefined>(undefined);

  const loadData = () => {
    setLoading(true);
    Promise.all([fetchContent('subscription_plan'), fetchSubscriptions()])
      .then(([items, current]) => {
        const mapped = items.map(mapPlan) as Array<SubscriptionPlan & { contentId?: number }>;
        setPlans(mapped);
        setSubscriptions(current);
        const active = current.find((item: any) => item.status === 'active');
        const pending = current.find((item: any) => item.status === 'pending');
        if (pending) setCurrentSubId(pending.id);
        setSelectedPlan(String(active?.plan_data?.id || mapped.find((plan) => plan.contentId === active?.plan)?.id || mapped[0]?.id || ''));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openPaymentModal = (planItem: SubscriptionPlan & { contentId?: number }) => {
    setModalPlan(planItem);
    setModalStep('form');
    setError('');
    setCheckoutUrl('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalPlan?.contentId) return;
    setModalLoading(true);
    setError('');
    try {
      const result = await createSubscription({
        planId: modalPlan.contentId,
        paymentMethod: 'campay',
        phone: phoneNumber.trim(),
      });
      if (result.id) setCurrentSubId(result.id);
      if (result.checkoutUrl) setCheckoutUrl(result.checkoutUrl);
      
      setSubscriptions((current) => [result, ...current.filter((item) => item.plan !== result.plan)]);
      if (result.status === 'active') {
        setModalStep('success');
        setStatusMessage('Formule gratuite activée avec succès.');
      } else {
        setModalStep('ussd_sent');
        setStatusMessage('Demande de paiement envoyée sur votre téléphone. Entrez votre code PIN Mobile Money.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur d’initialisation du paiement.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleVerify = async (subId?: number) => {
    setVerifying(true);
    setError('');
    try {
      await verifySubscription(subId || currentSubId);
      setStatusMessage('Félicitations ! Votre abonnement Premium est désormais actif.');
      setModalStep('success');
      setTimeout(() => {
        setIsModalOpen(false);
        loadData();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Validation de la souscription impossible.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <LoadingState label="Chargement des formules…" />;
  const currentSubscription = subscriptions.find((item) => item.status === 'active') || subscriptions.find((item) => item.status === 'pending');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {error && <ErrorState message={error} />}

      {/* Title */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-sm inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          Formules d'Abonnement Freemium & Premium
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Investissez dans votre Réussite aux Concours</h1>
        <p className="text-slate-500 text-xs sm:text-sm">Paiements sécurisés Mobile Money (MTN Mobile Money, Orange Money) via Campay en 1 clic.</p>
      </div>

      {/* Success Banner */}
      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Current Active or Pending Banner */}
      <section className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${currentSubscription?.status === 'active' ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-3">
          <span className="p-3 rounded-xl bg-white border text-emerald-700 shadow-sm">
            {currentSubscription?.status === 'pending' ? <Clock className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
          </span>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Votre formule actuelle</div>
            <div className="font-black text-lg text-slate-900">{currentSubscription?.plan_data?.name || currentSubscription?.plan_title || 'Aucun abonnement actif'}</div>
            <p className="text-xs text-slate-500">{currentSubscription ? `${currentSubscription.plan_data?.price || ''} ${currentSubscription.plan_data?.period || ''}` : 'Sélectionnez une formule ci-dessous.'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentSubscription && (
            <span className={`text-[10px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider ${currentSubscription.status === 'active' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-amber-100 text-amber-800'}`}>
              {currentSubscription.status === 'active' ? 'ACTIVE' : 'PAIEMENT EN ATTENTE'}
            </span>
          )}

          {currentSubscription?.status === 'pending' && (
            <button
              onClick={() => handleVerify(currentSubscription.id)}
              disabled={verifying}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/20 active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
              {verifying ? 'Validation...' : 'Valider mon Paiement'}
            </button>
          )}
        </div>
      </section>

      {/* Plans Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          const isActive = subscriptions.some((item) => Number(item.plan) === Number(plan.contentId) && item.status === 'active');
          return (
            <div
              key={plan.id}
              onClick={() => {
                setSelectedPlan(plan.id);
              }}
              className={`cursor-pointer rounded-3xl p-6 flex flex-col justify-between transition-all relative overflow-hidden bg-white ${plan.recommended ? 'border-2 border-emerald-500 shadow-xl shadow-emerald-500/10 scale-105' : 'border border-slate-200 hover:border-emerald-300 hover:shadow-lg'}`}
            >
              {plan.badge && (
                <div className="absolute top-0 right-0 green-gradient text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider shadow-sm">{plan.badge}</div>
              )}

              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                <div>
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{plan.price}</span>
                  <span className="text-slate-500 text-xs ml-1">{plan.period}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{plan.description}</p>

                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openPaymentModal(plan);
                }}
                className={`mt-6 w-full py-3 rounded-2xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${isActive ? 'bg-slate-100 text-slate-500 border border-slate-200' : 'green-gradient text-white shadow-lg shadow-emerald-600/20 hover:opacity-95 active:scale-95'}`}
              >
                {isActive ? 'Formule active' : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Activer (Payer avec Campay)
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {plans.length === 0 && <EmptyState title="Aucune formule publiée" description="L’administration doit configurer les offres de souscription." />}

      {/* Pop-up / Modal de Paiement In-App */}
      {isModalOpen && modalPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 text-white max-w-md w-full rounded-3xl overflow-hidden shadow-2xl space-y-0 relative">
            
            {/* Header du Pop-up */}
            <div className="p-6 green-gradient text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white/10 backdrop-blur-sm">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight">Paiement Sécurisé Mobile Money</h3>
                  <span className="text-[10px] text-emerald-100 block font-medium">Guichet Campay — Formule {modalPlan.name}</span>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corps du Pop-up */}
            <div className="p-6 space-y-6">

              {/* Récapitulatif de l'offre */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Offre sélectionnée</span>
                  <h4 className="font-black text-sm text-white">{modalPlan.name}</h4>
                  <span className="text-xs text-slate-400">{modalPlan.period}</span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-white">10 FCFA</div>
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/50">Compte Démo</span>
                </div>
              </div>

              {/* Étape 1 : Formulaire d'entrée de téléphone */}
              {modalStep === 'form' && (
                <form onSubmit={handleModalSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Numéro Mobile Money (MTN / Orange)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Ex: 670000000 ou 690000000"
                      className="w-full px-4 py-3 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono tracking-wide"
                    />
                  </div>

                  {/* Choix de l'opérateur */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">Choisissez votre opérateur</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setOperator('mtn')}
                        className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${operator === 'mtn' ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-md' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" /> MTN Mobile Money
                      </button>
                      <button
                        type="button"
                        onClick={() => setOperator('orange')}
                        className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${operator === 'orange' ? 'bg-orange-500/20 border-orange-500 text-orange-300 shadow-md' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0" /> Orange Money
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="w-full py-3.5 rounded-xl green-gradient text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 hover:opacity-95 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {modalLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Communication avec Campay...
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" /> Payer 10 FCFA via {operator === 'mtn' ? 'MTN' : 'Orange'}
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Étape 2 : Confirmation USSD envoyée */}
              {modalStep === 'ussd_sent' && (
                <div className="space-y-5 text-center py-2 animate-in zoom-in-95 duration-200">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                    <Smartphone className="w-7 h-7 animate-bounce" />
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-sm text-white">Demande envoyée sur votre téléphone !</h4>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                      Tapez votre code PIN secret sur le prompt USSD de votre téléphone (Code {operator === 'mtn' ? '*126#' : '*150#'}) pour autoriser le règlement de 10 FCFA.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-[11px] text-amber-300 font-mono">
                    Statut : En attente de confirmation PIN...
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => handleVerify()}
                      disabled={verifying}
                      className="w-full py-3.5 rounded-xl green-gradient text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 hover:opacity-95 transition-all"
                    >
                      <RefreshCw className={`w-4 h-4 ${verifying ? 'animate-spin' : ''}`} />
                      {verifying ? 'Vérification en cours...' : 'J’ai validé le code PIN sur mon téléphone'}
                    </button>

                    {checkoutUrl && (
                      <a
                        href={checkoutUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline pt-2 font-semibold"
                      >
                        Ouvrir la page Web Campay si le prompt n’apparaît pas <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Étape 3 : Succès */}
              {modalStep === 'success' && (
                <div className="space-y-4 text-center py-4 animate-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h4 className="font-extrabold text-base text-white">Abonnement Activé !</h4>
                  <p className="text-xs text-slate-300">Votre accès Premium a été validé avec succès. Vous bénéficiez désormais de tous les cours et annales.</p>
                </div>
              )}

            </div>

            {/* Footer du Pop-up */}
            <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-emerald-400" /> Cryptage SSL 256-bit</span>
              <span>Campay Gateway</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

