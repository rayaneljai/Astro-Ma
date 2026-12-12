import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Search,
  Star,
  CheckCircle2,
  Circle,
  Volume2,
  Pause,
  Play,
  Square,
  Copy,
  Check,
  Plus,
  Trash2,
  Download,
  GraduationCap,
  X,
  Database,
  Lightbulb,
  Compass,
  ScanSearch,
} from 'lucide-react';
import { VisualSpaceScannerPanel } from './VisualSpaceScannerPanel';
import {
  GLOSSARY_CATEGORIES,
  GlossaryCategory,
  GlossaryDifficulty,
  GlossaryTerm,
} from '../data/spaceGlossaryData';
import {
  createCustomGlossaryTerm,
  deleteCustomGlossaryTerm,
  initAndLoadGlossaryTerms,
  saveGlossaryTerm,
} from '../utils/glossaryDb';
import { useSettings } from '../context/SettingsContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { soundEngine } from '../utils/audio';

interface SpaceGlossaryModalProps {
  onBack: () => void;
}

type StatusFilter = 'all' | 'bookmarked' | 'unmastered' | 'mastered';

export const SpaceGlossaryModal: React.FC<SpaceGlossaryModalProps> = ({ onBack }) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const speech = useSpeechSynthesis();

  const [terms, setTerms] = useState<GlossaryTerm[]>([]);
  const [dbEngine, setDbEngine] = useState<'indexeddb' | 'localstorage'>('indexeddb');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>('ua');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | GlossaryCategory>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | GlossaryDifficulty>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [letterFilter, setLetterFilter] = useState<string>('all');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom term form fields
  const [newTermTitle, setNewTermTitle] = useState('');
  const [newPronunciation, setNewPronunciation] = useState('');
  const [newCategory, setNewCategory] = useState<GlossaryCategory>('astrophysique');
  const [newDifficulty, setNewDifficulty] = useState<GlossaryDifficulty>('Débutant');
  const [newShortDef, setNewShortDef] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newAnalogy, setNewAnalogy] = useState('');

  // Quick Flash Revision & Visual Search modes
  const [quizOpen, setQuizOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [quizTarget, setQuizTarget] = useState<GlossaryTerm | null>(null);
  const [quizOptions, setQuizOptions] = useState<GlossaryTerm[]>([]);
  const [quizPickedId, setQuizPickedId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    initAndLoadGlossaryTerms().then(({ terms: loaded, engine }) => {
      if (!mounted) return;
      setTerms(loaded);
      setDbEngine(engine);
      if (loaded.length > 0 && !loaded.some((t) => t.id === selectedId)) {
        setSelectedId(loaded[0].id);
      }
      setIsLoading(false);
    });
    return () => {
      mounted = false;
      speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const masteredCount = useMemo(() => terms.filter((t) => t.mastered).length, [terms]);
  const bookmarkedCount = useMemo(() => terms.filter((t) => t.bookmarked).length, [terms]);

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    for (const item of terms) {
      const first = item.term.charAt(0).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (/[A-Z]/.test(first)) letters.add(first);
    }
    return Array.from(letters).sort();
  }, [terms]);

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return terms.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (statusFilter === 'bookmarked' && !item.bookmarked) return false;
      if (statusFilter === 'mastered' && !item.mastered) return false;
      if (statusFilter === 'unmastered' && item.mastered) return false;
      if (letterFilter !== 'all') {
        const first = item.term
          .charAt(0)
          .toUpperCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (first !== letterFilter) return false;
      }
      if (q) {
        const haystack = [
          item.term,
          item.pronunciation || '',
          item.shortDefinition,
          item.beginnerExplanation,
          item.everydayAnalogy,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [terms, searchQuery, categoryFilter, difficultyFilter, statusFilter, letterFilter]);

  const selectedTerm = useMemo(
    () =>
      filteredTerms.find((t) => t.id === selectedId) ||
      terms.find((t) => t.id === selectedId) ||
      filteredTerms[0] ||
      null,
    [filteredTerms, terms, selectedId]
  );

  const handleToggleMastered = async (term: GlossaryTerm) => {
    soundEngine.playClickSound();
    const updated: GlossaryTerm = { ...term, mastered: !term.mastered };
    setTerms((prev) => prev.map((t) => (t.id === term.id ? updated : t)));
    await saveGlossaryTerm(updated);
  };

  const handleToggleBookmark = async (term: GlossaryTerm) => {
    soundEngine.playClickSound();
    const updated: GlossaryTerm = { ...term, bookmarked: !term.bookmarked };
    setTerms((prev) => prev.map((t) => (t.id === term.id ? updated : t)));
    await saveGlossaryTerm(updated);
  };

  const handleCopyTerm = async (term: GlossaryTerm) => {
    soundEngine.playClickSound();
    const text = `${term.term}\n${term.shortDefinition}\n\nExplication simple : ${term.beginnerExplanation}\nAnalogie : ${term.everydayAnalogy}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(term.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleSpeakTerm = (term: GlossaryTerm) => {
    soundEngine.playClickSound();
    const fullText = `${term.term}. ${term.shortDefinition} Explication sans jargon : ${term.beginnerExplanation} Analogie du quotidien : ${term.everydayAnalogy}`;
    speech.speak({ id: `glossary-${term.id}`, text: fullText, lang: 'fr' });
  };

  const handleExportJson = () => {
    soundEngine.playClickSound();
    const blob = new Blob([JSON.stringify(terms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'astroma-glossaire-spatial.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const handleCreateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTermTitle.trim() || !newShortDef.trim() || !newExplanation.trim()) return;
    soundEngine.playVoiceSuccess();
    const created = await createCustomGlossaryTerm({
      term: newTermTitle,
      pronunciation: newPronunciation,
      category: newCategory,
      difficulty: newDifficulty,
      shortDefinition: newShortDef,
      beginnerExplanation: newExplanation,
      everydayAnalogy: newAnalogy,
    });
    setTerms((prev) => [...prev, created].sort((a, b) => a.term.localeCompare(b.term, 'fr')));
    setSelectedId(created.id);
    setNewTermTitle('');
    setNewPronunciation('');
    setNewShortDef('');
    setNewExplanation('');
    setNewAnalogy('');
    setShowAddForm(false);
  };

  const handleDeleteCustom = async (term: GlossaryTerm) => {
    if (!term.isCustom) return;
    soundEngine.playClickSound();
    await deleteCustomGlossaryTerm(term.id);
    setTerms((prev) => {
      const next = prev.filter((t) => t.id !== term.id);
      if (selectedId === term.id && next.length > 0) {
        setSelectedId(next[0].id);
      }
      return next;
    });
  };

  const launchFlashQuiz = () => {
    if (terms.length < 4) return;
    soundEngine.playClickSound();
    const pool = terms.filter((t) => !t.mastered);
    const candidates = pool.length >= 1 ? pool : terms;
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const distractors = terms
      .filter((t) => t.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
    setQuizTarget(target);
    setQuizOptions(choices);
    setQuizPickedId(null);
    setQuizOpen(true);
  };

  const handleAnswerQuiz = async (picked: GlossaryTerm) => {
    if (!quizTarget || quizPickedId) return;
    setQuizPickedId(picked.id);
    if (picked.id === quizTarget.id) {
      soundEngine.playVoiceSuccess();
      if (!quizTarget.mastered) {
        const updated = { ...quizTarget, mastered: true };
        setTerms((prev) => prev.map((t) => (t.id === quizTarget.id ? updated : t)));
        await saveGlossaryTerm(updated);
      }
    } else {
      soundEngine.playClickSound();
    }
  };

  const categoryLabel = (cat: GlossaryCategory) =>
    GLOSSARY_CATEGORIES.find((c) => c.id === cat)?.label || cat;

  const isSpeakingSelected =
    speech.isPlaying && selectedTerm && speech.currentId === `glossary-${selectedTerm.id}`;

  return (
    <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col z-20 hide-in-astrophoto">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              speech.stop();
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-300'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour au Menu</span>
          </button>

          <div>
            <h1
              className={`text-xl sm:text-2xl font-bold font-orbitron tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Glossaire Spatial
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-cyan-500" />
                Base locale ({dbEngine === 'indexeddb' ? 'IndexedDB' : 'Stockage local'})
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {masteredCount} / {terms.length} termes assimilés
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{bookmarkedCount} favoris</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setVisualSearchOpen((prev) => !prev);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              visualSearchOpen
                ? 'bg-cyan-500 border-cyan-400 text-slate-950'
                : isLight
                  ? 'bg-cyan-50 border-cyan-300 text-cyan-800 hover:bg-cyan-100'
                  : 'bg-cyan-950/50 border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50'
            }`}
          >
            <ScanSearch className="w-4 h-4" />
            <span>Recherche Visuelle</span>
          </button>

          <button
            type="button"
            onClick={launchFlashQuiz}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              quizOpen
                ? 'bg-amber-500 border-amber-500 text-slate-950'
                : isLight
                  ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                  : 'bg-amber-950/50 border-amber-500/40 text-amber-300 hover:bg-amber-900/50'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Révision Éclair</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setShowAddForm((prev) => !prev);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un terme</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exporter</span>
          </button>
        </div>
      </div>

      {/* Optional Add Custom Term Panel */}
      {showAddForm && (
        <form
          onSubmit={handleCreateTerm}
          className={`mt-5 p-5 rounded-xl border space-y-4 ${
            isLight
              ? 'bg-white border-slate-300'
              : 'bg-slate-900/95 border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Enregistrer un terme dans la base locale
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
              aria-label="Fermer le formulaire"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newTermTitle}
              onChange={(e) => setNewTermTitle(e.target.value)}
              placeholder="Nom du terme (ex. Périgée)"
              className={`md:col-span-2 px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as GlossaryCategory)}
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            >
              {GLOSSARY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={newDifficulty}
              onChange={(e) => setNewDifficulty(e.target.value as GlossaryDifficulty)}
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            >
              <option value="Débutant">Débutant</option>
              <option value="Intermédiaire">Intermédiaire</option>
              <option value="Avancé">Avancé</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={newPronunciation}
              onChange={(e) => setNewPronunciation(e.target.value)}
              placeholder="Repère ou unité (optionnel)"
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <input
              type="text"
              required
              value={newShortDef}
              onChange={(e) => setNewShortDef(e.target.value)}
              placeholder="Définition courte en une phrase..."
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              required
              rows={2}
              value={newExplanation}
              onChange={(e) => setNewExplanation(e.target.value)}
              placeholder="Explication accessible pour les novices..."
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <textarea
              rows={2}
              value={newAnalogy}
              onChange={(e) => setNewAnalogy(e.target.value)}
              placeholder="Analogie du quotidien (ex. comme un manège...)"
              className={`px-3 py-2 rounded-lg border text-sm ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className={`px-4 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                isLight ? 'border-slate-300 text-slate-700' : 'border-slate-700 text-slate-300'
              }`}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Enregistrer localement
            </button>
          </div>
        </form>
      )}

      {/* Interactive Visual Space Search Scanner */}
      {visualSearchOpen && (
        <VisualSpaceScannerPanel
          isLight={isLight}
          onSelectGlossaryTerm={(termId) => {
            setCategoryFilter('all');
            setDifficultyFilter('all');
            setStatusFilter('all');
            setLetterFilter('all');
            setSearchQuery('');
            setSelectedId(termId);
            setVisualSearchOpen(false);
          }}
          onClose={() => setVisualSearchOpen(false)}
        />
      )}

      {/* Optional Flash Revision Mini-Quiz */}
      {quizOpen && quizTarget && (
        <div
          className={`mt-5 p-5 rounded-xl border ${
            isLight ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-900/95 border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="text-xs font-semibold text-amber-500 uppercase tracking-wider">
              Révision Éclair · Trouvez le bon terme
            </div>
            <button
              type="button"
              onClick={() => setQuizOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Fermer
            </button>
          </div>

          <p className={`text-base font-medium leading-relaxed mb-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
            « {quizTarget.shortDefinition} »
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {quizOptions.map((opt) => {
              const isPicked = quizPickedId === opt.id;
              const isCorrect = opt.id === quizTarget.id;
              let btnStyle = isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-cyan-500'
                : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400';

              if (quizPickedId) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-300';
                } else if (isPicked) {
                  btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-300';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAnswerQuiz(opt)}
                  className={`p-3 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${btnStyle}`}
                >
                  {opt.term}
                </button>
              );
            })}
          </div>

          {quizPickedId && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-700/40">
              <div className="text-xs">
                {quizPickedId === quizTarget.id ? (
                  <span className="text-emerald-400 font-semibold">
                    Exact ! « {quizTarget.term} » est marqué comme assimilé dans votre base locale.
                  </span>
                ) : (
                  <span className="text-rose-400 font-semibold">
                    La bonne réponse était : {quizTarget.term}.
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(quizTarget.id);
                    setQuizOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-600 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Voir la fiche complète
                </button>
                <button
                  type="button"
                  onClick={launchFlashQuiz}
                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  Question suivante
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search & Interactive Filter Controls */}
      <div className="mt-5 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un terme, un mot simple ou une analogie (ex. orbite, lumière, fusée)..."
              className={`w-full pl-10 pr-9 py-2.5 rounded-lg border text-sm outline-none transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900 focus:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-slate-100 focus:border-cyan-400'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                aria-label="Effacer la recherche"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Segmented Difficulty & Status Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | GlossaryDifficulty)}
              aria-label="Filtrer par niveau"
              className={`px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            >
              <option value="all">Tous niveaux</option>
              <option value="Débutant">Niveau Débutant</option>
              <option value="Intermédiaire">Niveau Intermédiaire</option>
              <option value="Avancé">Niveau Avancé</option>
            </select>

            <div
              className={`flex items-center gap-1 p-1 rounded-lg border ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
              }`}
            >
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'unmastered', label: 'À réviser' },
                  { id: 'mastered', label: 'Assimilés' },
                  { id: 'bookmarked', label: 'Favoris' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setStatusFilter(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? isLight
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'bg-slate-800 text-cyan-300'
                      : isLight
                        ? 'text-slate-600 hover:text-slate-900'
                        : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setCategoryFilter('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'bg-cyan-500 border-cyan-500 text-slate-950 font-semibold'
                : isLight
                  ? 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            Toutes les catégories
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setCategoryFilter(cat.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === cat.id
                  ? 'bg-cyan-500 border-cyan-500 text-slate-950 font-semibold'
                  : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* A-Z Index Bar */}
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => setLetterFilter('all')}
            className={`px-2 py-1 rounded text-xs font-mono cursor-pointer ${
              letterFilter === 'all'
                ? 'text-cyan-400 font-bold underline underline-offset-4'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            A–Z
          </button>
          {availableLetters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setLetterFilter(letter === letterFilter ? 'all' : letter)}
              className={`w-7 h-7 rounded font-mono text-xs transition-colors cursor-pointer ${
                letterFilter === letter
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : isLight
                    ? 'text-slate-600 hover:bg-slate-200'
                    : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace: Left Index List (5 cols) / Right Inspector (7 cols) */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1">
        {/* Left: Local Database Term Index */}
        <div className="lg:col-span-5 space-y-2 max-h-[620px] overflow-y-auto pr-1">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Chargement de la base de données locale...
            </div>
          ) : filteredTerms.length === 0 ? (
            <div
              className={`p-8 rounded-xl border text-center space-y-3 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <p className="text-sm text-slate-400">
                Aucun terme ne correspond à ces critères.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setDifficultyFilter('all');
                  setStatusFilter('all');
                  setLetterFilter('all');
                }}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            filteredTerms.map((item) => {
              const active = selectedTerm?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectedId(item.id);
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? isLight
                        ? 'bg-cyan-50/90 border-cyan-500'
                        : 'bg-slate-800/90 border-cyan-400'
                      : isLight
                        ? 'bg-white border-slate-200 hover:border-slate-300'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3
                        className={`text-sm font-semibold leading-snug ${
                          isLight ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {item.term}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span>{categoryLabel(item.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.difficulty}</span>
                        {item.isCustom && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-cyan-500 font-medium">Personnel</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                      {item.bookmarked && (
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      )}
                      {item.mastered ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-600" />
                      )}
                    </div>
                  </div>

                  <p
                    className={`text-xs mt-2 line-clamp-2 leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {item.shortDefinition}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Pedagogical Term Detail Inspector */}
        <div className="lg:col-span-7">
          {selectedTerm ? (
            <article
              className={`p-6 sm:p-8 rounded-xl border space-y-6 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/85 border-slate-800'
              }`}
            >
              {/* Term Title & Unboxed Metadata */}
              <div className="space-y-2 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-cyan-500">
                    {categoryLabel(selectedTerm.category)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Niveau {selectedTerm.difficulty}</span>
                  {selectedTerm.pronunciation && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{selectedTerm.pronunciation}</span>
                    </>
                  )}
                </div>

                <h2
                  className={`text-2xl sm:text-3xl font-bold font-orbitron tracking-tight ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {selectedTerm.term}
                </h2>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center gap-2 pt-3">
                  {speech.isSupported && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSpeakTerm(selectedTerm)}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isSpeakingSelected
                            ? 'bg-cyan-500 border-cyan-500 text-slate-950 font-semibold'
                            : isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                              : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isSpeakingSelected ? 'Lecture en cours' : 'Écouter'}</span>
                      </button>

                      {speech.isPlaying && (
                        <>
                          <button
                            type="button"
                            onClick={speech.togglePauseResume}
                            className={`p-2 rounded-lg border cursor-pointer ${
                              isLight
                                ? 'border-slate-300 text-slate-700'
                                : 'border-slate-700 text-slate-300'
                            }`}
                            aria-label={speech.isPaused ? 'Reprendre' : 'Mettre en pause'}
                          >
                            {speech.isPaused ? (
                              <Play className="w-3.5 h-3.5" />
                            ) : (
                              <Pause className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={speech.stop}
                            className={`p-2 rounded-lg border cursor-pointer ${
                              isLight
                                ? 'border-slate-300 text-slate-700'
                                : 'border-slate-700 text-slate-300'
                            }`}
                            aria-label="Arrêter la lecture"
                          >
                            <Square className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleMastered(selectedTerm)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedTerm.mastered
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-400 font-semibold'
                        : isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-emerald-500'
                          : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {selectedTerm.mastered ? 'Terme assimilé' : 'Marquer comme assimilé'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(selectedTerm)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedTerm.bookmarked
                        ? 'bg-amber-500/15 border-amber-400 text-amber-400 font-semibold'
                        : isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-amber-500'
                          : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        selectedTerm.bookmarked ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                    <span>{selectedTerm.bookmarked ? 'Favori' : 'Sauvegarder'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyTerm(selectedTerm)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                        : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {copiedId === selectedTerm.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === selectedTerm.id ? 'Copié' : 'Copier'}</span>
                  </button>

                  {selectedTerm.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(selectedTerm)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 1. Simple Summary */}
              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                  En clair
                </h3>
                <p
                  className={`text-base sm:text-lg font-medium leading-relaxed ${
                    isLight ? 'text-slate-900' : 'text-slate-100'
                  }`}
                >
                  {selectedTerm.shortDefinition}
                </p>
              </section>

              {/* 2. Plain Language Explanation */}
              <section className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Comprendre sans jargon
                </h3>
                <p
                  className={`text-sm sm:text-[15px] leading-7 ${
                    isLight ? 'text-slate-700' : 'text-slate-300'
                  }`}
                >
                  {selectedTerm.beginnerExplanation}
                </p>
              </section>

              {/* 3. Everyday Analogy */}
              <section className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
                  <Lightbulb className="w-4 h-4" />
                  <span>Analogie du quotidien</span>
                </div>
                <p
                  className={`text-sm sm:text-[15px] leading-7 ${
                    isLight ? 'text-slate-700' : 'text-slate-200'
                  }`}
                >
                  {selectedTerm.everydayAnalogy}
                </p>
              </section>

              {/* 4. Practical Context Inside Astro-Ma */}
              <section className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
                  <Compass className="w-4 h-4" />
                  <span>Où l’observer dans Astro-Ma</span>
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  {selectedTerm.inAstroMaExample}
                </p>
              </section>

              {/* 5. Cross-linked Related Concepts */}
              {selectedTerm.relatedIds.length > 0 && (
                <section className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Concepts liés à explorer</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedTerm.relatedIds.map((relId) => {
                      const rel = terms.find((t) => t.id === relId);
                      if (!rel) return null;
                      return (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClickSound();
                            setCategoryFilter('all');
                            setDifficultyFilter('all');
                            setStatusFilter('all');
                            setLetterFilter('all');
                            setSearchQuery('');
                            setSelectedId(rel.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-cyan-500'
                              : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-300'
                          }`}
                        >
                          {rel.term}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </article>
          ) : (
            <div
              className={`p-10 rounded-xl border text-center text-sm text-slate-400 ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              Sélectionnez un terme dans la liste pour afficher son explication complète.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
