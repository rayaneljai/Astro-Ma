import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Link2,
  Newspaper,
  Plus,
  Search,
  Trash2,
  X,
  AlertCircle,
  Check,
  User as UserIcon,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/audio';

interface ArticleSource {
  id: string;
  label: string;
  url: string;
  agency?: string;
}

type ArticleCategory =
  | 'planetes'
  | 'missions'
  | 'astrophysique'
  | 'observation'
  | 'canada';

interface AstronomyArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  origin: 'official' | 'community' | 'live-nasa';
  agency: string;
  authorName: string;
  authorId: string | null;
  authorAvatar?: string | null;
  imageUrl?: string | null;
  sources: ArticleSource[];
  publishedAt: string;
  createdAt: number;
}

interface NasaNewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
}

interface AstronomyArticlesModalProps {
  onBack: () => void;
}

const CATEGORY_LABELS: Record<ArticleCategory, { fr: string; en: string }> = {
  planetes: { fr: 'Planètes', en: 'Planets' },
  missions: { fr: 'Missions', en: 'Missions' },
  astrophysique: { fr: 'Astrophysique', en: 'Astrophysics' },
  observation: { fr: 'Observation', en: 'Observation' },
  canada: { fr: 'Canada & ASC', en: 'Canada & CSA' },
};

const QUICK_OFFICIAL_SOURCES: Array<{
  agency: string;
  labelFr: string;
  url: string;
}> = [
  { agency: 'NASA', labelFr: 'NASA Science', url: 'https://science.nasa.gov/' },
  { agency: 'ASC / CSA', labelFr: 'Agence spatiale canadienne (ASC)', url: 'https://www.asc-csa.gc.ca/fra/' },
  { agency: 'ESA', labelFr: 'Agence spatiale européenne (ESA)', url: 'https://www.esa.int/' },
  { agency: 'UAI / IAU', labelFr: 'Union astronomique internationale (UAI)', url: 'https://www.iau.org/' },
  { agency: 'CNES', labelFr: 'Centre national d’études spatiales (CNES)', url: 'https://cnes.fr/' },
  { agency: 'CRTS', labelFr: 'Centre Royal de Télédétection Spatiale (CRTS)', url: 'https://www.crts.gov.ma/' },
  { agency: 'NOAA', labelFr: 'NOAA Space Weather', url: 'https://www.swpc.noaa.gov/' },
];

function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const AstronomyArticlesModal: React.FC<AstronomyArticlesModalProps> = ({
  onBack,
}) => {
  const { language, effectiveTheme } = useSettings();
  const { user, getAuthHeaders } = useAuth();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';

  const [articles, setArticles] = useState<AstronomyArticle[]>([]);
  const [liveNasaArticles, setLiveNasaArticles] = useState<AstronomyArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<'all' | 'official' | 'community'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ArticleCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<AstronomyArticle | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Composer form state
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('planetes');
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [imageUrl, setImageUrl] = useState('');
  const [sources, setSources] = useState<Array<{ label: string; url: string; agency: string }>>([
    { label: '', url: '', agency: 'NASA' },
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !authorName) setAuthorName(user.name);
  }, [user?.name, authorName]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const [artRes, nasaRes] = await Promise.allSettled([
        fetch('/api/articles'),
        fetch('/api/nasa/news'),
      ]);

      if (artRes.status === 'fulfilled' && artRes.value.ok) {
        const data = (await artRes.value.json()) as { articles?: AstronomyArticle[] };
        if (Array.isArray(data.articles)) setArticles(data.articles);
      }

      if (nasaRes.status === 'fulfilled' && nasaRes.value.ok) {
        const data = (await nasaRes.value.json()) as { articles?: NasaNewsItem[] };
        if (Array.isArray(data.articles)) {
          const mapped: AstronomyArticle[] = data.articles
            .filter((n) => n && isValidHttpUrl(n.url))
            .slice(0, 6)
            .map((n) => ({
              id: `nasa-live-${n.id}`,
              title: n.title,
              summary: n.summary,
              content: `${n.summary}\n\n${
                isEn
                  ? 'Consult the official source link below to read the full dispatch on NASA.'
                  : 'Consultez le lien officiel ci-dessous pour lire l’article intégral sur le site de la source.'
              }`,
              category: 'missions',
              origin: 'live-nasa',
              agency: n.source || 'NASA',
              authorName: n.source || 'NASA',
              authorId: null,
              imageUrl: n.imageUrl && isValidHttpUrl(n.imageUrl) ? n.imageUrl : null,
              sources: [
                {
                  id: `src-live-${n.id}`,
                  label: `${n.source || 'NASA'} — ${n.title.slice(0, 72)}`,
                  url: n.url,
                  agency: n.source || 'NASA',
                },
              ],
              publishedAt: n.publishedAt || new Date().toISOString(),
              createdAt: Date.parse(n.publishedAt || '') || Date.now(),
            }));
          setLiveNasaArticles(mapped);
        }
      }
    } catch {
      // ignore network glitches gracefully
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const allArticles = useMemo(() => {
    const merged = [...articles, ...liveNasaArticles];
    return merged.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [articles, liveNasaArticles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allArticles.filter((article) => {
      if (filterTab === 'official' && article.origin === 'community') return false;
      if (filterTab === 'community' && article.origin !== 'community') return false;
      if (categoryFilter !== 'all' && article.category !== categoryFilter) return false;
      if (!q) return true;
      const hay = `${article.title} ${article.summary} ${article.agency} ${article.authorName} ${article.sources
        .map((s) => s.label)
        .join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allArticles, filterTab, categoryFilter, searchQuery]);

  const handleAddSourceRow = () => {
    if (sources.length >= 8) return;
    setSources((prev) => [...prev, { label: '', url: '', agency: '' }]);
  };

  const handleRemoveSourceRow = (index: number) => {
    if (sources.length <= 1) return;
    setSources((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateSource = (
    index: number,
    field: 'label' | 'url' | 'agency',
    value: string
  ) => {
    setSources((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 5) {
      setFormError(
        isEn ? 'Title must be at least 5 characters.' : 'Le titre doit contenir au moins 5 caractères.'
      );
      return;
    }
    if (summary.trim().length < 15) {
      setFormError(
        isEn
          ? 'Summary must be at least 15 characters.'
          : 'Le résumé doit contenir au moins 15 caractères.'
      );
      return;
    }
    if (content.trim().length < 40) {
      setFormError(
        isEn
          ? 'Article body must be at least 40 characters.'
          : 'Le texte de l’article doit contenir au moins 40 caractères.'
      );
      return;
    }

    const cleanedSources = sources.map((s) => ({
      label: s.label.trim(),
      url: s.url.trim(),
      agency: s.agency.trim(),
    }));

    if (cleanedSources.length === 0) {
      setFormError(
        isEn
          ? 'You must cite at least one source to publish an article.'
          : 'Vous devez obligatoirement citer au moins une source pour publier.'
      );
      return;
    }

    const hasInvalidSource = cleanedSources.some(
      (s) => s.label.length < 2 || !isValidHttpUrl(s.url)
    );
    if (hasInvalidSource) {
      setFormError(
        isEn
          ? 'Every cited source requires a title and a valid https:// or http:// URL.'
          : 'Chaque source citée doit avoir un titre et une URL valide (https:// ou http://).'
      );
      return;
    }

    if (imageUrl.trim() && !isValidHttpUrl(imageUrl)) {
      setFormError(
        isEn
          ? 'Cover image URL must start with https:// or http://.'
          : 'L’URL de l’image doit commencer par https:// ou http://.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/articles', {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          summary: summary.trim(),
          content: content.trim(),
          category,
          authorName: authorName.trim(),
          imageUrl: imageUrl.trim() || undefined,
          sources: cleanedSources,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        article?: AstronomyArticle;
        error?: string;
      };
      if (!resp.ok || !data.article) {
        setFormError(
          data.error || (isEn ? 'Failed to publish article.' : 'Impossible de publier l’article.')
        );
        return;
      }

      soundEngine.playVoiceSuccess();
      setArticles((prev) => [data.article!, ...prev]);
      setIsComposerOpen(false);
      setTitle('');
      setSummary('');
      setContent('');
      setImageUrl('');
      setSources([{ label: '', url: '', agency: 'NASA' }]);
      setFilterTab('community');
      showToast(isEn ? 'Article published with cited sources!' : 'Article publié avec ses sources !');
    } catch {
      setFormError(
        isEn ? 'Network error while publishing.' : 'Erreur réseau lors de la publication.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    soundEngine.playClickSound();
    try {
      const resp = await fetch(`/api/articles/${encodeURIComponent(articleId)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: getAuthHeaders(),
      });
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as { error?: string };
        showToast(data.error || (isEn ? 'Cannot delete article.' : 'Suppression refusée.'));
        return;
      }
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
      setSelectedArticle(null);
      showToast(isEn ? 'Article removed.' : 'Article supprimé.');
    } catch {
      showToast(isEn ? 'Network error.' : 'Erreur réseau.');
    }
  };

  return (
    <div className="relative z-20 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`px-3.5 py-2 rounded-xl border text-xs font-orbitron font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                : 'bg-slate-950/85 border-slate-700 text-slate-100 hover:border-cyan-400'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>{isEn ? 'Menu' : 'Menu'}</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-orbitron font-bold text-lg sm:text-2xl flex items-center gap-2.5 truncate">
              <Newspaper className="w-6 h-6 text-amber-400 shrink-0" />
              <span>{isEn ? 'Astronomy Articles' : 'Articles d’astronomie'}</span>
            </h1>
            <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {isEn
                ? 'Official dispatches (NASA, CSA, ESA, IAU, CNES, CRTS) & community articles with mandatory sources'
                : 'Dossiers officiels (NASA, ASC, ESA, UAI, CNES, CRTS) et articles de la communauté avec sources obligatoires'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            setFormError(null);
            setIsComposerOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-orbitron font-bold shadow-lg transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isEn ? 'Write an article' : 'Créer un article'}</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', fr: 'Tous', en: 'All' },
            { id: 'official', fr: 'Sources officielles', en: 'Official sources' },
            { id: 'community', fr: 'Communauté', en: 'Community' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setFilterTab(tab.id as 'all' | 'official' | 'community');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : isLight
                    ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {isEn ? tab.en : tab.fr}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? 'Search articles or sources…' : 'Rechercher un article ou une source…'}
            className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none ${
              isLight
                ? 'bg-white border-slate-300 text-slate-900 focus:border-amber-500'
                : 'bg-slate-950/80 border-slate-800 text-slate-100 focus:border-amber-500/70'
            }`}
          />
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap items-center gap-1.5 mb-6">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
              : isLight
                ? 'bg-slate-100 border-slate-200 text-slate-600'
                : 'bg-slate-900/70 border-slate-800 text-slate-400'
          }`}
        >
          {isEn ? 'All topics' : 'Tous les thèmes'}
        </button>
        {(Object.keys(CATEGORY_LABELS) as ArticleCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
              categoryFilter === cat
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300'
                : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600'
                  : 'bg-slate-900/70 border-slate-800 text-slate-400'
            }`}
          >
            {isEn ? CATEGORY_LABELS[cat].en : CATEGORY_LABELS[cat].fr}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className={`h-56 rounded-2xl border animate-pulse ${
                isLight ? 'bg-slate-200 border-slate-300' : 'bg-slate-900/60 border-slate-800'
              }`}
            />
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div
          className={`rounded-2xl border p-12 text-center ${
            isLight
              ? 'bg-white border-slate-200 text-slate-600'
              : 'bg-slate-950/70 border-slate-800 text-slate-400'
          }`}
        >
          <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-50" />
          <p className="text-sm">
            {isEn
              ? 'No articles match this filter yet. Publish the first one with cited sources!'
              : 'Aucun article ne correspond à ce filtre. Soyez le premier à en publier un avec ses sources !'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedArticle(article);
              }}
              className={`group rounded-2xl border overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-0.5 ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-amber-400 shadow-sm'
                  : 'bg-slate-950/82 border-slate-800 hover:border-amber-400/60 shadow-lg'
              }`}
            >
              {article.imageUrl && (
                <div className="h-36 w-full overflow-hidden bg-slate-900 shrink-0">
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono mb-2">
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        article.origin === 'community'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : article.origin === 'live-nasa'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {article.agency}
                    </span>
                    <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                      {new Date(article.publishedAt).toLocaleDateString(
                        isEn ? 'en-US' : 'fr-FR',
                        { day: '2-digit', month: 'short', year: 'numeric' }
                      )}
                    </span>
                  </div>

                  <h3 className="font-orbitron font-bold text-sm leading-snug mb-1.5 group-hover:text-amber-400 transition-colors">
                    {article.title}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed line-clamp-3 ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {article.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/40 flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 truncate text-slate-400">
                    {article.authorAvatar ? (
                      <img
                        src={article.authorAvatar}
                        alt={article.authorName}
                        className="w-4 h-4 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <UserIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{article.authorName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-cyan-400 font-semibold shrink-0">
                    <Link2 className="w-3 h-3" />
                    <span>
                      {article.sources.length}{' '}
                      {article.sources.length > 1 ? 'sources' : 'source'}
                    </span>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedArticle(null)}
          />
          <div
            className={`relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 space-y-5 my-auto ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-[#080d1c] border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300">
                  {selectedArticle.agency} ·{' '}
                  {isEn
                    ? CATEGORY_LABELS[selectedArticle.category]?.en
                    : CATEGORY_LABELS[selectedArticle.category]?.fr}
                </span>
                <h2 className="font-orbitron font-bold text-lg sm:text-xl leading-tight">
                  {selectedArticle.title}
                </h2>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span>{selectedArticle.authorName}</span>
                  <span>·</span>
                  <span>
                    {new Date(selectedArticle.publishedAt).toLocaleDateString(
                      isEn ? 'en-US' : 'fr-FR',
                      { day: '2-digit', month: 'long', year: 'numeric' }
                    )}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-2 rounded-xl hover:bg-slate-800/70 text-slate-400 hover:text-white cursor-pointer"
                aria-label={isEn ? 'Close' : 'Fermer'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedArticle.imageUrl && (
              <div className="rounded-2xl overflow-hidden max-h-72 bg-slate-900">
                <img
                  src={selectedArticle.imageUrl}
                  alt={selectedArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p
              className={`text-sm font-medium leading-relaxed ${
                isLight ? 'text-slate-700' : 'text-cyan-100/90'
              }`}
            >
              {selectedArticle.summary}
            </p>

            <div
              className={`text-sm leading-relaxed whitespace-pre-line ${
                isLight ? 'text-slate-700' : 'text-slate-300'
              }`}
            >
              {selectedArticle.content}
            </div>

            {/* Mandatory Sources Section */}
            <div
              className={`rounded-2xl border p-4 space-y-2.5 ${
                isLight
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-cyan-400 uppercase tracking-wide">
                <Link2 className="w-4 h-4" />
                <span>{isEn ? 'Cited Sources & References' : 'Sources & références citées'}</span>
              </div>
              <ul className="space-y-2">
                {selectedArticle.sources.map((src) => (
                  <li key={src.id}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 underline underline-offset-2 break-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{src.label}</span>
                      {src.agency && (
                        <span className="text-[10px] font-mono text-slate-400 no-underline">
                          ({src.agency})
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {selectedArticle.origin === 'community' &&
              user &&
              selectedArticle.authorId === user.id && (
                <div className="flex justify-end pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => void handleDeleteArticle(selectedArticle.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Delete my article' : 'Supprimer mon article'}</span>
                  </button>
                </div>
              )}
          </div>
        </div>
      )}

      {/* Create Article Composer Modal */}
      {isComposerOpen && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setIsComposerOpen(false)}
          />
          <form
            onSubmit={handlePublishArticle}
            className={`relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 space-y-4 my-auto ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-[#080d1c] border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/60">
              <div>
                <h2 className="font-orbitron font-bold text-base sm:text-lg">
                  {isEn ? 'Publish an astronomy article' : 'Créer un article d’astronomie'}
                </h2>
                <p className="text-xs text-amber-400 mt-0.5">
                  {isEn
                    ? 'At least one verifiable source (title + URL) is mandatory.'
                    : 'Au moins une source vérifiable (titre + URL) est obligatoire.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-800/70 text-slate-400 cursor-pointer"
                aria-label={isEn ? 'Close' : 'Fermer'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-xs space-y-1 sm:col-span-2">
                <span className="font-semibold">{isEn ? 'Title *' : 'Titre de l’article *'}</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={160}
                  placeholder={isEn ? 'e.g. New Europa ice-shell findings' : 'Ex. Nouvelles observations de la glace d’Europe'}
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-slate-900 border-slate-700 text-white'
                  }`}
                />
              </label>

              <label className="text-xs space-y-1">
                <span className="font-semibold">{isEn ? 'Category *' : 'Thème *'}</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-slate-900 border-slate-700 text-white'
                  }`}
                >
                  {(Object.keys(CATEGORY_LABELS) as ArticleCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {isEn ? CATEGORY_LABELS[cat].en : CATEGORY_LABELS[cat].fr}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs space-y-1">
                <span className="font-semibold">{isEn ? 'Author name' : 'Nom de l’auteur'}</span>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={80}
                  placeholder={user?.name || (isEn ? 'Your name' : 'Votre nom')}
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-900'
                      : 'bg-slate-900 border-slate-700 text-white'
                  }`}
                />
              </label>
            </div>

            <label className="block text-xs space-y-1">
              <span className="font-semibold">{isEn ? 'Short summary *' : 'Résumé court *'}</span>
              <textarea
                required
                rows={2}
                maxLength={360}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={isEn ? 'Two-sentence overview…' : 'Présentation en 1 ou 2 phrases…'}
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none resize-none ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900'
                    : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
            </label>

            <label className="block text-xs space-y-1">
              <span className="font-semibold">{isEn ? 'Article content *' : 'Contenu de l’article *'}</span>
              <textarea
                required
                rows={5}
                maxLength={12000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  isEn
                    ? 'Write your verified astronomy article (min. 40 characters)…'
                    : 'Rédigez votre article scientifique (minimum 40 caractères)…'
                }
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900'
                    : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
            </label>

            <label className="block text-xs space-y-1">
              <span className="font-semibold">
                {isEn ? 'Optional cover image URL (https://)' : 'URL d’image de couverture (optionnel, https://)'}
              </span>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images-assets.nasa.gov/..."
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900'
                    : 'bg-slate-900 border-slate-700 text-white'
                }`}
              />
            </label>

            {/* Mandatory Sources Editor */}
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                isLight
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-amber-950/20 border-amber-500/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-orbitron font-bold text-amber-400 flex items-center gap-1.5">
                  <Link2 className="w-4 h-4" />
                  <span>
                    {isEn ? 'Cited sources (mandatory) *' : 'Sources citées (obligatoire) *'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddSourceRow}
                  disabled={sources.length >= 8}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer disabled:opacity-40"
                >
                  + {isEn ? 'Add source' : 'Ajouter une source'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-slate-400 mr-1">
                  {isEn ? 'Quick fill:' : 'Sources rapides :'}
                </span>
                {QUICK_OFFICIAL_SOURCES.map((preset) => (
                  <button
                    key={preset.agency}
                    type="button"
                    onClick={() => {
                      setSources((prev) => {
                        const emptyIdx = prev.findIndex((item) => !item.label.trim() && !item.url.trim());
                        if (emptyIdx >= 0) {
                          return prev.map((item, idx) =>
                            idx === emptyIdx
                              ? { label: preset.labelFr, url: preset.url, agency: preset.agency }
                              : item
                          );
                        }
                        if (prev.length >= 8) return prev;
                        return [...prev, { label: preset.labelFr, url: preset.url, agency: preset.agency }];
                      });
                    }}
                    className="px-2 py-0.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 hover:bg-cyan-500/20 text-[10px] font-semibold text-cyan-300 cursor-pointer"
                  >
                    + {preset.agency}
                  </button>
                ))}
              </div>

              {sources.map((src, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_110px_auto] gap-2 items-center">
                  <input
                    type="text"
                    required
                    value={src.label}
                    onChange={(e) => handleUpdateSource(idx, 'label', e.target.value)}
                    placeholder={isEn ? 'Source title *' : 'Titre de la source *'}
                    className={`px-2.5 py-2 rounded-lg border text-xs ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-slate-900 border-slate-700 text-white'
                    }`}
                  />
                  <input
                    type="url"
                    required
                    value={src.url}
                    onChange={(e) => handleUpdateSource(idx, 'url', e.target.value)}
                    placeholder="https://science.nasa.gov/..."
                    className={`px-2.5 py-2 rounded-lg border text-xs ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-slate-900 border-slate-700 text-white'
                    }`}
                  />
                  <input
                    type="text"
                    value={src.agency}
                    onChange={(e) => handleUpdateSource(idx, 'agency', e.target.value)}
                    placeholder="NASA / ASC"
                    className={`px-2.5 py-2 rounded-lg border text-xs ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-slate-900 border-slate-700 text-white'
                    }`}
                  />
                  {sources.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSourceRow(idx)}
                      className="p-2 text-rose-400 hover:text-rose-300 cursor-pointer"
                      aria-label={isEn ? 'Remove source' : 'Retirer la source'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-800/60"
              >
                {isEn ? 'Cancel' : 'Annuler'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-orbitron font-bold cursor-pointer disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                <span>
                  {submitting
                    ? isEn
                      ? 'Publishing...'
                      : 'Publication...'
                    : isEn
                      ? 'Publish article'
                      : 'Publier l’article'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[150] px-4 py-2.5 rounded-xl bg-slate-950/95 border border-cyan-400/60 text-xs font-semibold text-cyan-200 shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
