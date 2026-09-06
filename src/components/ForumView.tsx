import React, { useState, useEffect } from 'react';
import { ForumPost } from '../types';
import { MessageSquare, ThumbsUp, Sparkles, Send, Plus, Filter } from 'lucide-react';
import { fetchForumTopics, createForumTopic, createForumReply, toggleForumLike } from '../services/api';
import { ErrorState } from './DataState';

export const ForumView: React.FC = () => {
  const roleLabel = (role: string) => ({ candidat: 'Candidat', enseignant: 'Enseignant', admin: 'Administration' }[role] || 'Membre');
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newConcourseTag, setNewConcourseTag] = useState('Général');
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTopics() {
      try {
        const topics = await fetchForumTopics();
        if (Array.isArray(topics)) {
          setPosts(topics.map((t: any) => ({
            id: String(t.id),
            authorName: t.author_name || 'Candidat',
            authorAvatar: t.author_avatar || '',
            authorBadge: roleLabel(t.author_role),
            concourseTag: t.category || 'Général',
            title: t.title,
            content: t.content,
            timestamp: new Date(t.created_at).toLocaleDateString(),
            likes: t.likes_count || 0,
            repliesCount: t.replies_count || 0,
            replies: (t.replies || []).map((r: any) => ({
              id: String(r.id),
              authorName: r.author_name || 'Utilisateur',
              authorAvatar: r.author_avatar || '',
              authorBadge: roleLabel(r.author_role),
              text: r.content,
              timestamp: new Date(r.created_at).toLocaleDateString()
            }))
          })));
        }
      } catch (err) { setError(err instanceof Error ? err.message : 'Impossible de charger le forum.'); }
    }
    loadTopics();
  }, []);

  const handleLike = async (postId: string) => {
    try {
      const result = await toggleForumLike(postId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: result.likesCount } : p)));
    } catch (err) { setError(err instanceof Error ? err.message : 'Action impossible.'); }
  };

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    try {
      const topicData = await createForumTopic({
        title: newTitle,
        category: newConcourseTag,
        content: newContent
      });

      const newPost: ForumPost = {
        id: String(topicData.id || Date.now()),
        authorName: topicData.author_name || 'Vous',
        authorAvatar: topicData.author_avatar || '',
        authorBadge: roleLabel(topicData.author_role),
        concourseTag: newConcourseTag,
        title: newTitle,
        content: newContent,
        timestamp: 'À l\'instant',
        likes: 0,
        repliesCount: 0,
        replies: [],
      };

      setPosts((prev) => [newPost, ...prev]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Publication impossible.'); }

    setNewTitle('');
    setNewContent('');
    setShowNewPostModal(false);
  };

  const handleAddReply = async (postId: string) => {
    const text = replyTexts[postId];
    if (!text) return;

    try {
      const saved = await createForumReply(Number(postId), { content: text });
      const replyObj = { id: String(saved.id), authorName: saved.author_name || 'Vous', authorAvatar: saved.author_avatar || '', authorBadge: roleLabel(saved.author_role), text: saved.content, timestamp: new Date(saved.created_at).toLocaleString('fr-FR') };

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, repliesCount: p.repliesCount + 1, replies: [...(p.replies || []), replyObj] }
          : p
      )
    );

      setReplyTexts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) { setError(err instanceof Error ? err.message : 'Réponse impossible.'); }
  };

  const filteredPosts = posts.filter((p) =>
    selectedCategory === 'all' ? true : p.concourseTag.toLowerCase().includes(selectedCategory.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {error && <ErrorState message={error} />}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-emerald-600" /> Forum d'Entraide & Groupes d'Étude
          </h1>
          <p className="text-xs text-slate-500 mt-1">Échangez des méthodologies, posez vos questions aux autres utilisateurs et révisez en groupe.</p>
        </div>
        <button onClick={() => setShowNewPostModal(!showNewPostModal)} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Poser une Question
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
        {['all', 'ENAM', 'IAI', 'ENS', 'Police', 'FMSB'].map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-emerald-600 text-white shadow' : 'bg-white text-slate-500 hover:text-slate-800 border border-slate-200'}`}>
            {cat === 'all' ? 'Toutes les discussions' : cat}
          </button>
        ))}
      </div>

      {/* New Post Form */}
      {showNewPostModal && (
        <form onSubmit={handleAddPost} className="pc-card p-5 space-y-4 border-emerald-200">
          <h3 className="text-xs font-bold text-slate-900">Créer une nouvelle discussion</h3>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Titre de la question</label>
            <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Ex: Astuce pour réviser le droit douanier rapidement ?" className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Concours Concerné</label>
            <select value={newConcourseTag} onChange={(e) => setNewConcourseTag(e.target.value)} className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none">
              <option value="ENAM Cycle A">ENAM Cycle A</option>
              <option value="IAI Ingénierie">IAI Ingénierie</option>
              <option value="ENS Enseignement">ENS Enseignement</option>
              <option value="Police / EMIA">Police / EMIA</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Détail du message</label>
            <textarea required rows={3} value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="Exposez clairement votre point de blocage ou votre demande..." className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2 rounded-xl text-xs">Publier dans le forum</button>
        </form>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <div key={post.id} className="pc-card p-5 space-y-4">
            {/* Post Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {post.authorAvatar ? <img src={post.authorAvatar} alt={post.authorName} className="w-9 h-9 rounded-full object-cover border border-slate-200" /> : <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center font-bold text-xs">{post.authorName.charAt(0).toUpperCase()}</div>}
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900">{post.authorName}</h4>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.2 rounded border border-emerald-200 font-medium">{post.authorBadge}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{post.timestamp} • Concours {post.concourseTag}</span>
                </div>
              </div>

              {post.aiVerified && (
                <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-purple-500" /> Réponse IA Validée
                </span>
              )}
            </div>

            {/* Title & Body */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">{post.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{post.content}</p>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100">
              <button onClick={() => handleLike(post.id)} className="flex items-center gap-1.5 hover:text-emerald-600 transition-colors">
                <ThumbsUp className="w-4 h-4" />
                <span>{post.likes}</span>
              </button>
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-slate-400" />
                <span>{post.repliesCount} Réponses</span>
              </div>
            </div>

            {/* Replies section */}
            {post.replies && post.replies.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-200">
                {post.replies.map((rep) => (
                  <div key={rep.id} className="text-xs flex items-start gap-2">
                    {rep.authorAvatar ? <img src={rep.authorAvatar} alt={rep.authorName} className="w-7 h-7 rounded-full object-cover border shrink-0" /> : <div className="w-7 h-7 rounded-full bg-white border grid place-items-center text-[10px] font-bold shrink-0">{rep.authorName.charAt(0).toUpperCase()}</div>}
                    <div className="flex-1 space-y-1"><div className="flex items-center gap-2">
                      <span className={`font-bold ${rep.isAi ? 'text-purple-700 flex items-center gap-1' : 'text-slate-800'}`}>
                        {rep.isAi && <Sparkles className="w-3 h-3 text-purple-500" />} {rep.authorName}
                      </span>
                      {rep.authorBadge && <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 rounded">{rep.authorBadge}</span>}
                      <span className="text-[10px] text-slate-500">{rep.timestamp}</span>
                    </div>
                    <p className="text-slate-600 pl-2 border-l-2 border-emerald-200">{rep.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Write reply input */}
            <div className="flex gap-2 pt-1">
              <input type="text" value={replyTexts[post.id] || ''} onChange={(e) => setReplyTexts({ ...replyTexts, [post.id]: e.target.value })} placeholder="Écrire une réponse constructive..." className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <button onClick={() => handleAddReply(post.id)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-xs flex items-center gap-1">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
