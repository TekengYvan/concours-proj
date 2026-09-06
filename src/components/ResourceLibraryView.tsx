import React, { useState, useEffect } from 'react';
import { Resource } from '../types';
import { fetchResources, safeResourceBlobUrl } from '../services/api';
import { ErrorState } from './DataState';
import {
  Search,
  FileText,
  Video,
  Headphones,
  FileBadge2,
  BookMarked,
  Download,
  Filter,
  Lock,
  CheckCircle2,
  Sparkles,
  Clock,
  FileStack,
  X,
  ExternalLink
} from 'lucide-react';

export const ResourceLibraryView: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedConcourse, setSelectedConcourse] = useState('all');
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadApiResources() {
      try {
        const data = await fetchResources();
        if (Array.isArray(data)) {
          setResources(
            data.map((r: any) => ({
              id: String(r.id),
              title: r.title,
              concourse: r.concourse_name || (r.concourse?.title) || 'Général',
              type: (r.type || 'pdf') as any,
              subject: r.metadata?.subject || '',
              description: r.metadata?.description || '',
              size: r.metadata?.size,
              duration: r.metadata?.duration,
              pages: r.metadata?.pages,
              downloads: Number(r.metadata?.downloads || 0),
              premium: Boolean(r.metadata?.premium),
              updatedAt: r.created_at,
              author: r.author_name || '',
              tags: r.metadata?.tags || [],
              url: r.url || undefined,
            }))
          );
        }
      } catch (err) { setError(err instanceof Error ? err.message : 'Impossible de charger les ressources.'); }
    }
    loadApiResources();
  }, []);

  const types = ['all', 'pdf', 'video', 'audio', 'fiche', 'glossaire'];
  const concourses = ['all', ...Array.from(new Set(resources.map((r) => r.concourse)))];

  const typeConfig: Record<string, { icon: React.ElementType; label: string; color: string }> = {
    pdf: { icon: FileText, label: 'PDF', color: 'text-blue-600 bg-blue-50 border-blue-200' },
    video: { icon: Video, label: 'Vidéo', color: 'text-purple-600 bg-purple-50 border-purple-200' },
    audio: { icon: Headphones, label: 'Audio', color: 'text-amber-600 bg-amber-50 border-amber-200' },
    fiche: { icon: FileBadge2, label: 'Fiche', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    glossaire: { icon: BookMarked, label: 'Glossaire', color: 'text-cyan-600 bg-cyan-50 border-cyan-200' },
  };

  const filtered = resources.filter((r) => {
    const matchSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.subject.toLowerCase().includes(searchQuery.toLowerCase()) || r.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchType = selectedType === 'all' || r.type === selectedType;
    const matchConcourse = selectedConcourse === 'all' || !selectedConcourse || r.concourse.toLowerCase().includes(selectedConcourse.toLowerCase()) || selectedConcourse.toLowerCase().includes(r.concourse.toLowerCase());
    return matchSearch && matchType && matchConcourse;
  });

  const handleDownload = (resource: Resource) => {
    if (!resource.url) return;
    const safeUrl = safeResourceBlobUrl(resource.url);
    setSelectedResource({ ...resource, url: safeUrl });
  };

  const youtubeEmbed = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {error && <ErrorState message={error} />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileStack className="w-6 h-6 text-emerald-600" /> Bibliothèque & Ressources Pédagogiques
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Consultez tous les cours, polycopiés, vidéos et fiches de révision publiés sur la plateforme.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white border p-1 rounded-xl shadow-sm shrink-0">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-bold">{filtered.length} disponible(s)</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="pc-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une ressource par titre, matière, mot-clé..."
              className="w-full text-xs rounded-xl pl-10 pr-4 py-2.5 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={selectedConcourse}
              onChange={(e) => setSelectedConcourse(e.target.value)}
              className="text-xs rounded-xl px-3 py-2 border border-slate-200 bg-slate-50 font-medium"
            >
              {concourses.map((c) => (
                <option key={c} value={c}>{c === 'all' ? 'Tous les concours' : c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition-all ${selectedType === t ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {t === 'all' ? 'Tous les formats' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res) => {
          const cfg = typeConfig[res.type] || typeConfig.pdf;
          const Icon = cfg.icon;
          return (
            <div key={res.id} className="pc-card p-5 flex flex-col justify-between space-y-4 pc-transition">
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${cfg.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{res.concourse} • {res.subject || 'Général'}</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 leading-snug">{res.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{res.description}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {res.tags.slice(0, 3).map((tag, i) => (
                    <span key={i} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    {res.pages ? <FileText className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    {res.pages ? `${res.pages} pages` : res.duration || 'Format numérique'}
                  </span>
                  <span>{res.downloads.toLocaleString()} téléch.</span>
                </div>
                <button
                  onClick={() => handleDownload(res)}
                  disabled={!res.url}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${!res.url ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'}`}
                >
                  {!res.url ? 'Fichier indisponible' : <><Download className="w-4 h-4" /> Consulter / Ouvrir</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="pc-card p-10 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Aucune ressource ne correspond à vos critères.</p>
          <p className="text-xs text-slate-500">Essayez de modifier votre recherche ou de réinitialiser le filtre des concours.</p>
        </div>
      )}

      {selectedResource && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 p-3 sm:p-6 grid place-items-center animate-in fade-in">
          <div className="w-full max-w-5xl max-h-[94vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
            <header className="p-4 border-b flex items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase text-emerald-700">{selectedResource.concourse} • {selectedResource.type}</div>
                <h2 className="font-black text-slate-900 mt-1">{selectedResource.title}</h2>
              </div>
              <button onClick={() => setSelectedResource(null)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="p-4 overflow-y-auto flex-1">
              {selectedResource.type === 'video' && youtubeEmbed(selectedResource.url) && (
                <div className="aspect-video rounded-xl overflow-hidden bg-black">
                  <iframe src={youtubeEmbed(selectedResource.url)!} title={selectedResource.title} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                </div>
              )}
              {selectedResource.type === 'video' && !youtubeEmbed(selectedResource.url) && (
                <video src={selectedResource.url} controls className="w-full max-h-[70vh] rounded-xl bg-black" />
              )}
              {selectedResource.type === 'pdf' && (
                <iframe src={selectedResource.url} title={selectedResource.title} className="w-full h-[72vh] rounded-xl border bg-slate-100" />
              )}
              {!['video', 'pdf'].includes(selectedResource.type) && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600">{selectedResource.description}</p>
                  <a href={selectedResource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                    Consulter la source <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
