import React, { useEffect, useState } from 'react';
import { Flashcard } from '../types';
import { Layers, RotateCw, CheckCircle2, RefreshCw, Plus, Sparkles, Award } from 'lucide-react';
import { createContent, fetchContent, fetchProgress, saveProgress } from '../services/api';
import { mapFlashcard } from '../services/mappers';
import { EmptyState, ErrorState, LoadingState } from './DataState';

interface FlashcardsViewProps {
  activeConcourseId?: string;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({ activeConcourseId = '' }) => {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchContent('flashcard', activeConcourseId), fetchProgress('flashcard')]).then(([items, progress]) => {
      const progressByContent = new Map(progress.map((item: any) => [Number(item.content), item]));
      setCards(items.map((item: any) => {
        const card = mapFlashcard(item);
        return { ...card, mastered: Boolean(progressByContent.get(Number(item.id))?.completed) };
      }));
      setCurrentIndex(0);
    }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [activeConcourseId]);

  const currentCard = cards[currentIndex];

  const handleMarkMastered = async (mastered: boolean) => {
    if (!currentCard?.contentId) return;
    setCards((prev) => prev.map((c, i) => (i === currentIndex ? { ...c, mastered } : c)));
    await saveProgress({ contentId: currentCard.contentId, completed: mastered, progress: { lastReviewedAt: new Date().toISOString() } });
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront || !newBack) return;

    try {
      const item = await createContent({
        kind: 'flashcard', title: newFront.slice(0, 120), status: 'published', isPrivate: true,
        concourseCode: activeConcourseId || undefined,
        data: { subject: newSubject, category: 'Personnel', front: newFront, back: newBack },
      });
      setCards((prev) => [mapFlashcard(item), ...prev]);
      setCurrentIndex(0);
      setNewFront(''); setNewBack(''); setNewSubject(''); setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’enregistrer la fiche.');
    }
  };

  const masteredCount = cards.filter((c) => c.mastered).length;

  if (loading) return <LoadingState label="Chargement de vos flashcards…" />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-600" /> Flashcards & Fiches Mémorisation Active
          </h1>
          <p className="text-xs text-slate-500 mt-1">Algorithme de répétition espacée pour ancrer les définitions et jurisprudences clés.</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Créer une Fiche
        </button>
      </div>

      {/* Progress stats bar */}
      {error && <ErrorState message={error} />}
      <div className="pc-card p-4 flex items-center justify-between">
        <div className="text-xs text-slate-600 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          <span>Fiches Maîtrisées: <strong>{masteredCount}</strong> / {cards.length}</span>
        </div>
        <div className="w-32 bg-slate-100 h-2 rounded-full overflow-hidden">
          <div className="h-full green-gradient transition-all duration-300" style={{ width: `${cards.length ? (masteredCount / cards.length) * 100 : 0}%` }} />
        </div>
      </div>

      {/* Add custom flashcard */}
      {showAddForm && (
        <form onSubmit={handleAddCard} className="pc-card p-5 space-y-3 border-emerald-200">
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" /> Ajouter une nouvelle Flashcard
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Recto (Notion / Question)</label>
              <input type="text" required value={newFront} onChange={(e) => setNewFront(e.target.value)} placeholder="Ex: Qu'est-ce que l'Arrêt Blanco ?" className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Matière</label>
              <input type="text" required value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Verso (Définition / Corrigé Synthétique)</label>
            <textarea required rows={2} value={newBack} onChange={(e) => setNewBack(e.target.value)} placeholder="Ex: Arrêt fondateur du droit administratif autonomisant le régime de responsabilité d'État (1873)." className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs">Enregistrer dans mon paquet</button>
        </form>
      )}

      {/* Main Interactive Flip Card */}
      {!currentCard && !error && <EmptyState title="Aucune flashcard" description="Créez votre première fiche personnelle ou attendez la publication d’un paquet par un enseignant." />}
      {currentCard && (
        <div className="space-y-6">
          <div onClick={() => setIsFlipped(!isFlipped)} className="cursor-pointer min-h-[260px] sm:min-h-[300px] pc-card px-8 py-8 flex flex-col justify-between shadow-2xl transition-all relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 green-gradient" />
            <div className="flex justify-between items-center text-xs">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">{currentCard.subject} ({currentCard.category})</span>
              <span className="text-slate-400 text-[11px] flex items-center gap-1"><RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" /> Clique pour retourner</span>
            </div>

            <div className="my-auto text-center space-y-3 py-6">
              {!isFlipped ? (
                <div>
                  <span className="text-[11px] text-slate-400 uppercase tracking-widest font-bold block mb-2">Question / Notion</span>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">{currentCard.front}</p>
                </div>
              ) : (
                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200">
                  <span className="text-[11px] text-emerald-700 uppercase tracking-widest font-bold block mb-2">Réponse & Corrigé</span>
                  <p className="text-sm sm:text-base text-slate-800 whitespace-pre-line leading-relaxed">{currentCard.back}</p>
                </div>
              )}
            </div>

            <div className="text-center text-[11px] text-slate-400 font-medium">Fiche {currentIndex + 1} sur {cards.length}</div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-center gap-4">
            <button onClick={() => handleMarkMastered(false)} className="flex-1 max-w-[200px] bg-slate-100 hover:bg-slate-200 text-amber-700 font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border border-amber-200 transition-all">
              <RefreshCw className="w-4 h-4 text-amber-600" /> À revoir
            </button>

            <button onClick={() => handleMarkMastered(true)} className="flex-1 max-w-[200px] green-gradient text-white font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all hover:opacity-90">
              <CheckCircle2 className="w-4 h-4" /> Maîtrisé !
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
