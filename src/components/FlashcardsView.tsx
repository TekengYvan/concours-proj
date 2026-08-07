import React, { useState } from 'react';
import { MOCK_FLASHCARDS } from '../data/mockData';
import { Flashcard } from '../types';
import { Layers, RotateCw, CheckCircle2, RefreshCw, Plus, Sparkles, Award } from 'lucide-react';

export const FlashcardsView: React.FC = () => {
  const [cards, setCards] = useState<Flashcard[]>(MOCK_FLASHCARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newSubject, setNewSubject] = useState('Droit Administratif');

  const currentCard = cards[currentIndex];

  const handleMarkMastered = (mastered: boolean) => {
    setCards((prev) =>
      prev.map((c, i) => (i === currentIndex ? { ...c, mastered } : c))
    );
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront || !newBack) return;

    const newFc: Flashcard = {
      id: `fc-custom-${Date.now()}`,
      subject: newSubject,
      category: 'Perso',
      front: newFront,
      back: newBack,
      mastered: false,
    };

    setCards((prev) => [newFc, ...prev]);
    setNewFront('');
    setNewBack('');
    setShowAddForm(false);
  };

  const masteredCount = cards.filter((c) => c.mastered).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-blue-400" /> Flashcards & Fiches Mémorisation Active
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Algorithme de répétition espacée pour ancrer les définitions et jurisprudences clés.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Créer une Fiche
        </button>
      </div>

      {/* Progress stats bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
        <div className="text-xs text-slate-300 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-400" />
          <span>Fiches Maîtrisées: <strong>{masteredCount}</strong> / {cards.length}</span>
        </div>
        <div className="w-32 bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${(masteredCount / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Add custom flashcard modal/form */}
      {showAddForm && (
        <form onSubmit={handleAddCard} className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-3">
          <h3 className="text-xs font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" /> Ajouter une nouvelle Flashcard
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Recto (Notion / Question)</label>
              <input
                type="text"
                required
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="Ex: Qu'est-ce que l'Arrêt Blanco ?"
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Matière</label>
              <input
                type="text"
                required
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Verso (Définition / Corrigé Synthétique)</label>
            <textarea
              required
              rows={2}
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
              placeholder="Ex: Arrêt fondateur du droit administratif autonomisant le régime de responsabilité d'État (1873)."
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs"
          >
            Enregistrer dans mon paquet
          </button>
        </form>
      )}

      {/* Main Interactive Flip Card Container */}
      {currentCard && (
        <div className="space-y-6">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer min-h-[260px] sm:min-h-[300px] bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-8 flex flex-col justify-between shadow-2xl transition-all relative group overflow-hidden"
          >
            {/* Top Info */}
            <div className="flex justify-between items-center text-xs">
              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                {currentCard.subject} ({currentCard.category})
              </span>
              <span className="text-slate-500 text-[11px] flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" /> Clique pour retourner
              </span>
            </div>

            {/* Card Content (Front vs Back) */}
            <div className="my-auto text-center space-y-3 py-6">
              {!isFlipped ? (
                <div>
                  <span className="text-[11px] text-slate-500 uppercase tracking-widest font-bold block mb-2">Question / Notion</span>
                  <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                    {currentCard.front}
                  </p>
                </div>
              ) : (
                <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/60">
                  <span className="text-[11px] text-emerald-400 uppercase tracking-widest font-bold block mb-2">Réponse & Corrigé</span>
                  <p className="text-sm sm:text-base text-slate-100 whitespace-pre-line leading-relaxed">
                    {currentCard.back}
                  </p>
                </div>
              )}
            </div>

            {/* Card Footer Indicator */}
            <div className="text-center text-[11px] text-slate-500 font-medium">
              Fiche {currentIndex + 1} sur {cards.length}
            </div>
          </div>

          {/* Action rating buttons */}
          <div className="flex justify-center gap-4">
            <button
              onClick={() => handleMarkMastered(false)}
              className="flex-1 max-w-[200px] bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border border-amber-500/30 transition-all"
            >
              <RefreshCw className="w-4 h-4 text-amber-400" /> À revoir
            </button>

            <button
              onClick={() => handleMarkMastered(true)}
              className="flex-1 max-w-[200px] bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" /> Maîtrisé !
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
