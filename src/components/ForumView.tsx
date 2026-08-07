import React, { useState } from 'react';
import { MOCK_FORUM_POSTS } from '../data/mockData';
import { ForumPost } from '../types';
import { MessageSquare, ThumbsUp, Sparkles, Send, Plus, Filter, Search, User, ShieldCheck } from 'lucide-react';

export const ForumView: React.FC = () => {
  const [posts, setPosts] = useState<ForumPost[]>(MOCK_FORUM_POSTS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newConcourseTag, setNewConcourseTag] = useState('ENAM Cycle A');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newPost: ForumPost = {
      id: `post-${Date.now()}`,
      authorName: 'Jean Dupont',
      authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80',
      authorBadge: 'Candidat Élite',
      concourseTag: newConcourseTag,
      title: newTitle,
      content: newContent,
      timestamp: 'À l\'instant',
      likes: 0,
      repliesCount: 0,
      replies: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    setNewTitle('');
    setNewContent('');
    setShowNewPostModal(false);
  };

  const handleAddReply = (postId: string) => {
    const text = replyTexts[postId];
    if (!text) return;

    const replyObj = {
      id: `rep-${Date.now()}`,
      authorName: 'Jean Dupont',
      authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80',
      text,
      timestamp: 'À l\'instant',
    };

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              repliesCount: p.repliesCount + 1,
              replies: [...(p.replies || []), replyObj],
            }
          : p
      )
    );

    setReplyTexts((prev) => ({ ...prev, [postId]: '' }));
  };

  const filteredPosts = posts.filter((p) =>
    selectedCategory === 'all' ? true : p.concourseTag.toLowerCase().includes(selectedCategory.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-400" /> Forum d'Entraide & Groupes d'Étude
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Échangez des méthodologies, posez des questions aux anciens admis et révisez en groupe.
          </p>
        </div>
        <button
          onClick={() => setShowNewPostModal(!showNewPostModal)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Poser une Question
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
        {['all', 'ENAM', 'IAI', 'ENS', 'Police', 'FMSB'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {cat === 'all' ? 'Toutes les discussions' : cat}
          </button>
        ))}
      </div>

      {/* New Post Form */}
      {showNewPostModal && (
        <form onSubmit={handleAddPost} className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-white">Créer une nouvelle discussion</h3>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Titre de la question</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex: Astuce pour réviser le droit douanier rapidement ?"
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Concours Concerné</label>
            <select
              value={newConcourseTag}
              onChange={(e) => setNewConcourseTag(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="ENAM Cycle A">ENAM Cycle A</option>
              <option value="IAI Ingénierie">IAI Ingénierie</option>
              <option value="ENS Enseignement">ENS Enseignement</option>
              <option value="Police / EMIA">Police / EMIA</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Détail du message</label>
            <textarea
              required
              rows={3}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Exposez clairement votre point de blocage ou votre demande..."
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-xs"
          >
            Publier dans le forum
          </button>
        </form>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <div key={post.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            {/* Post Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-9 h-9 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-white">{post.authorName}</h4>
                    <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.2 rounded border border-blue-500/20 font-medium">
                      {post.authorBadge}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{post.timestamp} • Concours {post.concourseTag}</span>
                </div>
              </div>

              {post.aiVerified && (
                <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-purple-400" /> Réponse IA Validée
                </span>
              )}
            </div>

            {/* Title & Body */}
            <div>
              <h3 className="text-sm font-bold text-white mb-1">{post.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{post.content}</p>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              <button
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-1.5 hover:text-blue-400 transition-colors"
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{post.likes}</span>
              </button>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-slate-500" />
                <span>{post.repliesCount} Réponses</span>
              </div>
            </div>

            {/* Replies section */}
            {post.replies && post.replies.length > 0 && (
              <div className="bg-slate-950 p-4 rounded-xl space-y-3 border border-slate-800">
                {post.replies.map((rep) => (
                  <div key={rep.id} className="text-xs space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${rep.isAi ? 'text-purple-400 flex items-center gap-1' : 'text-slate-200'}`}>
                        {rep.isAi && <Sparkles className="w-3 h-3 text-purple-400" />} {rep.authorName}
                      </span>
                      <span className="text-[10px] text-slate-500">{rep.timestamp}</span>
                    </div>
                    <p className="text-slate-300 pl-2 border-l-2 border-slate-700">{rep.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Write reply input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={replyTexts[post.id] || ''}
                onChange={(e) => setReplyTexts({ ...replyTexts, [post.id]: e.target.value })}
                placeholder="Écrire une réponse constructive..."
                className="flex-1 bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none"
              />
              <button
                onClick={() => handleAddReply(post.id)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-xl text-xs flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
