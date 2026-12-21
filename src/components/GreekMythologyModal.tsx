import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Search,
  Sparkles,
  Volume2,
  Play,
  Pause,
  Square,
  FileDown,
  Check,
  Orbit,
  Moon,
  ScrollText,
  X,
  FolderOpen,
  Folder,
  Globe,
  Disc,
  Stars,
  Compass,
  BookMarked,
} from 'lucide-react';
import {
  GREEK_MYTHOLOGY_ENTRIES,
  GreekMythologyEntry,
  MYTHOLOGY_FOLDERS,
  MythologyFolderId,
  getMythologyEntriesByFolder,
} from '../data/greekMythologyData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { exportGreekMythologyPdf } from '../utils/pdfExporter';

interface GreekMythologyModalProps {
  onBack: () => void;
}

const FOLDER_ICONS: Record<
  MythologyFolderId,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  planets: Globe,
  'dwarfs-asteroids': Disc,
  moons: Moon,
  constellations: Stars,
  zodiac: Compass,
  phenomena: BookMarked,
};

export const GreekMythologyModal: React.FC<GreekMythologyModalProps> = ({ onBack }) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeFolder, setActiveFolder] = useState<'all' | MythologyFolderId>('planets');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('mercury');
  const [pdfFeedback, setPdfFeedback] = useState<string>('none');

  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    isPaused: isVoicePaused,
    currentId: voiceId,
    speak: speakVoice,
    togglePauseResume,
    stop: stopVoice,
    speechRate,
  } = useSpeechSynthesis();

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const folderCounts = useMemo(() => {
    const counts = new Map<MythologyFolderId, number>();
    for (const folder of MYTHOLOGY_FOLDERS) {
      counts.set(folder.id, getMythologyEntriesByFolder(folder.id).length);
    }
    return counts;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GREEK_MYTHOLOGY_ENTRIES.filter((entry) => {
      if (activeFolder !== 'all' && entry.folder !== activeFolder) return false;
      if (!q) return true;
      const hay = `${entry.celestialNameFr} ${entry.celestialNameEn} ${entry.greekNameFr} ${entry.greekNameEn} ${entry.romanNameFr} ${entry.romanNameEn} ${entry.titleRoleFr} ${entry.titleRoleEn} ${entry.mythStoryFr} ${entry.associatedMoonsFr.join(' ')} ${entry.greekOriginWord}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeFolder, searchQuery]);

  const selectedEntry: GreekMythologyEntry =
    filteredEntries.find((e) => e.id === selectedId) ||
    filteredEntries[0] ||
    GREEK_MYTHOLOGY_ENTRIES.find((e) => e.id === selectedId) ||
    GREEK_MYTHOLOGY_ENTRIES[0];

  const activeFolderMeta =
    activeFolder === 'all'
      ? null
      : MYTHOLOGY_FOLDERS.find((f) => f.id === activeFolder) ?? null;

  const entryFolderMeta =
    MYTHOLOGY_FOLDERS.find((f) => f.id === selectedEntry.folder) ?? MYTHOLOGY_FOLDERS[0];

  const audioId = `myth-${selectedEntry.id}`;
  const isSpeakingThis = isVoicePlaying && voiceId === audioId;

  const handleSelectFolder = (folderId: 'all' | MythologyFolderId) => {
    soundEngine.playClickSound();
    if (isVoicePlaying) stopVoice();
    setActiveFolder(folderId);
    if (folderId !== 'all') {
      const entries = getMythologyEntriesByFolder(folderId);
      if (entries.length > 0 && !entries.some((e) => e.id === selectedId)) {
        setSelectedId(entries[0].id);
      }
    }
  };

  const handleSpeak = () => {
    soundEngine.playClickSound();
    if (isSpeakingThis) {
      togglePauseResume();
      return;
    }
    const text = isEn
      ? `${selectedEntry.celestialNameEn}. Greek origin: ${selectedEntry.greekNameEn}. Roman equivalent: ${selectedEntry.romanNameEn}. ${selectedEntry.mythStoryEn} Astronomy link: ${selectedEntry.astronomyFactEn} Fun fact: ${selectedEntry.funFactEn}`
      : `${selectedEntry.celestialNameFr}. Origine grecque : ${selectedEntry.greekNameFr}. Équivalent romain : ${selectedEntry.romanNameFr}. ${selectedEntry.mythStoryFr} Lien astronomique : ${selectedEntry.astronomyFactFr} Anecdote : ${selectedEntry.funFactFr}`;
    speakVoice({
      id: audioId,
      text,
      lang: language,
      rate: speechRate,
    });
  };

  const triggerFeedback = (key: string) => {
    setPdfFeedback(key);
    window.setTimeout(() => setPdfFeedback((prev) => (prev === key ? 'none' : prev)), 2400);
  };

  const handleExportSinglePdf = () => {
    soundEngine.playClickSound();
    exportGreekMythologyPdf({
      entries: [selectedEntry],
      isEn,
      subtitle: isEn ? entryFolderMeta.titleEn : entryFolderMeta.titleFr,
      title: isEn
        ? `${selectedEntry.celestialNameEn} — ${selectedEntry.greekNameEn}`
        : `${selectedEntry.celestialNameFr} — ${selectedEntry.greekNameFr}`,
    });
    triggerFeedback('single');
  };

  const handleExportFolderPdf = (folderId: MythologyFolderId, e?: React.MouseEvent) => {
    e?.stopPropagation();
    soundEngine.playClickSound();
    const meta = MYTHOLOGY_FOLDERS.find((f) => f.id === folderId);
    const entries = getMythologyEntriesByFolder(folderId);
    if (!meta || entries.length === 0) return;
    exportGreekMythologyPdf({
      entries,
      isEn,
      subtitle: isEn ? `Dossier ${meta.order} · ${meta.badgeEn}` : `Dossier ${meta.order} · ${meta.badgeFr}`,
      title: isEn
        ? `${meta.order} ${meta.titleEn}`
        : `${meta.order} ${meta.titleFr}`,
    });
    triggerFeedback(`folder-${folderId}`);
  };

  const handleExportAllPdf = () => {
    soundEngine.playClickSound();
    exportGreekMythologyPdf({
      entries: GREEK_MYTHOLOGY_ENTRIES,
      isEn,
      subtitle: isEn
        ? `Complete Atlas · 6 Dossiers · ${GREEK_MYTHOLOGY_ENTRIES.length} Sheets`
        : `Atlas Complet · 6 Dossiers · ${GREEK_MYTHOLOGY_ENTRIES.length} Fiches`,
      title: isEn
        ? 'Complete Atlas — Astronomy & Greek Mythology'
        : 'Atlas Complet — L’astronomie liée à la mythologie grecque',
    });
    triggerFeedback('all');
  };

  const tableEntries = activeFolder === 'all' ? GREEK_MYTHOLOGY_ENTRIES : filteredEntries;

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Header Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-amber-900/40'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              stopVoice();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-colors cursor-pointer whitespace-nowrap shadow-md ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-amber-500 hover:text-amber-700'
                : 'bg-slate-900/90 border-slate-700 hover:border-amber-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider">
              {isEn ? 'Main Menu' : 'Menu Principal'}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="text-xs font-orbitron font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `6 Thematic Folders · ${GREEK_MYTHOLOGY_ENTRIES.length} Sheets`
                  : `6 Dossiers Thématiques · ${GREEK_MYTHOLOGY_ENTRIES.length} Fiches`}
              </span>
            </div>
            <h2
              className={`text-lg sm:text-2xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Astronomy & Greek Mythology'
                : 'L’astronomie liée à la mythologie grecque'}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportAllPdf}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors shadow-md whitespace-nowrap"
        >
          {pdfFeedback === 'all' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>{isEn ? 'Atlas Exported!' : 'Atlas PDF exporté !'}</span>
            </>
          ) : (
            <>
              <FileDown className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `Full Atlas PDF (${GREEK_MYTHOLOGY_ENTRIES.length})`
                  : `Atlas Complet PDF (${GREEK_MYTHOLOGY_ENTRIES.length})`}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Hero Editorial Intro */}
      <div
        className={`mb-6 p-5 sm:p-6 rounded-2xl border-2 backdrop-blur-md shadow-xl ${
          isLight
            ? 'bg-gradient-to-r from-amber-50 via-white to-orange-50 border-amber-300 text-slate-700'
            : 'bg-gradient-to-r from-[#1f1506]/95 via-[#130e1c]/90 to-[#0e1529]/95 border-amber-500/45 text-slate-200'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-950/90 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shrink-0 text-2xl font-serif shadow-lg">
            Ω
          </div>
          <div className="space-y-1.5">
            <h3 className={`text-base sm:text-lg font-orbitron font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isEn
                ? 'Explore every Greek myth written across our sky'
                : 'Un dossier complet pour chaque élément de la mythologie grecque céleste'}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed">
              {isEn
                ? 'Beyond the wandering planets ("planētēs"), ancient Greece shaped dwarf planets, asteroids, moons, the great northern constellations, all 12 Zodiac constellations, star clusters like the Pleiades, eclipses, and even the words "galaxy", "comet", and "cosmos". Select any folder below to explore and export its PDF dossier.'
                : 'Au-delà des planètes errantes (« planētēs »), la mythologie grecque façonne les planètes naines, les astéroïdes, les lunes, les grandes constellations, les 12 constellations du Zodiaque, les Pléiades, les éclipses, les comètes et même le vocabulaire astronomique moderne. Ouvrez un dossier ci-dessous pour explorer ses récits ou télécharger son PDF.'}
            </p>
          </div>
        </div>
      </div>

      {/* 6 THEMATIC FOLDERS (DOSSIERS) GRID */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className={`text-xs sm:text-sm font-orbitron font-bold uppercase tracking-widest flex items-center gap-2 ${isLight ? 'text-slate-800' : 'text-amber-300'}`}>
            <FolderOpen className="w-4 h-4 text-amber-400" />
            <span>{isEn ? 'Choose a Mythological Dossier' : 'Choisissez un Dossier Mythologique'}</span>
          </h3>

          <button
            type="button"
            onClick={() => handleSelectFolder('all')}
            className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors ${
              activeFolder === 'all'
                ? 'bg-amber-500 border-amber-400 text-slate-950'
                : isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-amber-400'
            }`}
          >
            {isEn
              ? `All Folders (${GREEK_MYTHOLOGY_ENTRIES.length} sheets)`
              : `Tous les dossiers (${GREEK_MYTHOLOGY_ENTRIES.length} fiches)`}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MYTHOLOGY_FOLDERS.map((folder) => {
            const Icon = FOLDER_ICONS[folder.id];
            const isOpen = activeFolder === folder.id;
            const count = folderCounts.get(folder.id) ?? 0;
            const pdfDone = pdfFeedback === `folder-${folder.id}`;

            return (
              <div
                key={folder.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectFolder(folder.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectFolder(folder.id);
                  }
                }}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isOpen
                    ? isLight
                      ? 'bg-white shadow-lg'
                      : 'bg-slate-900/95 shadow-xl'
                    : isLight
                    ? 'bg-white/90 border-slate-200 hover:border-amber-300'
                    : 'bg-[#090f1d]/90 border-slate-800 hover:border-slate-600'
                }`}
                style={{
                  borderColor: isOpen ? folder.accentHex : undefined,
                  boxShadow: isOpen ? `0 0 22px ${folder.accentHex}26` : undefined,
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${folder.accentHex}1f`,
                      borderColor: `${folder.accentHex}66`,
                      color: folder.accentHex,
                    }}
                  >
                    {isOpen ? (
                      <FolderOpen className="w-5 h-5" />
                    ) : (
                      <Folder className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono uppercase">
                      <span className="font-bold" style={{ color: folder.accentHex }}>
                        {isEn ? `Folder ${folder.order}` : `Dossier ${folder.order}`}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className={isLight ? 'text-slate-600' : 'text-slate-300'}>
                        {count} {isEn ? 'sheets' : 'fiches'}
                      </span>
                    </div>
                    <h4 className={`text-sm sm:text-base font-orbitron font-bold leading-snug mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {isEn ? folder.titleEn : folder.titleFr}
                    </h4>
                    <p className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {isEn ? folder.subtitleEn : folder.subtitleFr}
                    </p>
                  </div>
                </div>

                <div className={`flex items-center justify-between gap-2 pt-2.5 border-t ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
                  <span className="inline-flex items-center gap-1 text-[11px] font-orbitron font-semibold" style={{ color: folder.accentHex }}>
                    <Icon className="w-3.5 h-3.5" />
                    <span>
                      {isOpen
                        ? isEn ? 'Open' : 'Ouvert'
                        : isEn ? 'Open folder' : 'Ouvrir'}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleExportFolderPdf(folder.id, e)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-orbitron font-bold cursor-pointer transition-colors ${
                      pdfDone
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                        : isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-amber-100'
                        : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    {pdfDone ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>{isEn ? 'Saved' : 'Exporté'}</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-3 h-3" />
                        <span>PDF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Folder Header & Search Bar */}
      <div
        className={`mb-5 p-4 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron uppercase tracking-wider">
            <span className="text-amber-500 font-bold">
              {activeFolderMeta
                ? `${isEn ? 'Folder' : 'Dossier'} ${activeFolderMeta.order} — ${isEn ? activeFolderMeta.titleEn : activeFolderMeta.titleFr}`
                : isEn ? 'All 6 Dossiers' : 'Les 6 Dossiers réunis'}
            </span>
            <span className="text-slate-500">·</span>
            <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
              {filteredEntries.length} {isEn ? 'results' : 'fiches'}
            </span>
          </div>
          {activeFolderMeta && (
            <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {isEn ? activeFolderMeta.descriptionEn : activeFolderMeta.descriptionFr}
            </p>
          )}
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isEn
                ? 'Search Orion, Hermes, Pleiades, Leo...'
                : 'Rechercher Orion, Hermès, Pléiades, Lion...'
            }
            className={`w-full pl-9 pr-8 py-2 rounded-xl border text-xs outline-none ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500'
                : 'bg-slate-950 border-slate-700 text-slate-100 focus:border-amber-400'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Split View: Selector List + Detailed Myth & Astronomy Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-8">
        {/* Left: Interactive Selector List */}
        <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
          {filteredEntries.length === 0 ? (
            <div className={`p-6 rounded-2xl border text-center text-xs ${isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-slate-900/70 border-slate-800 text-slate-400'}`}>
              {isEn ? 'No mythological entry matches your search.' : 'Aucune fiche ne correspond à votre recherche.'}
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const isSelected = entry.id === selectedEntry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (isVoicePlaying) stopVoice();
                    setSelectedId(entry.id);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? isLight
                        ? 'bg-amber-50 border-amber-500 shadow-md'
                        : 'bg-slate-900 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                      : isLight
                      ? 'bg-white border-slate-200 hover:border-amber-300'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 border"
                      style={{
                        backgroundColor: `${entry.accentHex}1f`,
                        borderColor: `${entry.accentHex}66`,
                        color: entry.accentHex,
                      }}
                    >
                      {entry.symbol}
                    </div>
                    <div className="min-w-0">
                      <div className={`text-sm font-orbitron font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {isEn ? entry.celestialNameEn : entry.celestialNameFr}
                      </div>
                      <div className="text-[11px] truncate text-amber-500 font-medium">
                        {isEn ? entry.greekNameEn : entry.greekNameFr} → {isEn ? entry.romanNameEn : entry.romanNameFr}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0 hidden sm:inline">
                    {entry.greekOriginWord.split(' ')[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Featured Story Card */}
        <div
          className={`lg:col-span-8 rounded-3xl border-2 overflow-hidden shadow-2xl backdrop-blur-md ${
            isLight ? 'bg-white border-amber-300' : 'bg-[#080d1a]/95 border-slate-700'
          }`}
          style={{ borderColor: `${selectedEntry.accentHex}70` }}
        >
          {/* Card Header */}
          <div
            className="p-6 border-b"
            style={{
              background: isLight
                ? `linear-gradient(120deg, ${selectedEntry.accentHex}18, rgba(255,255,255,0.9))`
                : `linear-gradient(120deg, ${selectedEntry.accentHex}28, rgba(8,13,26,0.95))`,
              borderColor: `${selectedEntry.accentHex}35`,
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold border-2 shrink-0"
                  style={{
                    backgroundColor: `${selectedEntry.accentHex}20`,
                    borderColor: selectedEntry.accentHex,
                    color: selectedEntry.accentHex,
                  }}
                >
                  {selectedEntry.symbol}
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-semibold">
                    {isEn ? entryFolderMeta.titleEn : entryFolderMeta.titleFr} · {selectedEntry.orderLabel} · {selectedEntry.greekOriginWord}
                  </div>
                  <h3 className={`text-2xl sm:text-3xl font-black font-orbitron mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {isEn ? selectedEntry.celestialNameEn : selectedEntry.celestialNameFr}
                  </h3>
                  <p className={`text-xs sm:text-sm font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-amber-200/90'}`}>
                    {isEn ? selectedEntry.titleRoleEn : selectedEntry.titleRoleFr}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSpeechSupported && (
                  <button
                    type="button"
                    onClick={handleSpeak}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors ${
                      isSpeakingThis
                        ? 'bg-amber-500 border-amber-300 text-slate-950'
                        : isLight
                        ? 'bg-white border-slate-300 text-slate-800 hover:border-amber-500'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    {isSpeakingThis ? (
                      isVoicePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isSpeakingThis
                        ? isVoicePaused
                          ? isEn ? 'Resume' : 'Reprendre'
                          : isEn ? 'Pause' : 'Pause'
                        : isEn ? 'Listen' : 'Écouter'}
                    </span>
                  </button>
                )}
                {isSpeakingThis && (
                  <button
                    type="button"
                    onClick={() => stopVoice()}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                    aria-label="Stop"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportSinglePdf}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs cursor-pointer transition-colors"
                >
                  {pdfFeedback === 'single' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Saved!' : 'PDF exporté !'}</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{isEn ? 'PDF Sheet' : 'Fiche PDF'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Greek <-> Roman Equivalence Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {isEn ? 'Greek Deity / Origin' : 'Origine / Divinité Grecque'}
                </div>
                <div className={`text-sm font-orbitron font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-amber-300'}`}>
                  {isEn ? selectedEntry.greekNameEn : selectedEntry.greekNameFr}
                </div>
              </div>
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {isEn ? 'Roman / Modern Name' : 'Équivalent Romain / Nom Moderne'}
                </div>
                <div className={`text-sm font-orbitron font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-cyan-300'}`}>
                  {isEn ? selectedEntry.romanNameEn : selectedEntry.romanNameFr}
                </div>
              </div>
            </div>
          </div>

          {/* Story Content */}
          <div className="p-6 space-y-5">
            {/* Myth Story */}
            <div className={`p-5 rounded-2xl border ${isLight ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-900/70 border-amber-500/25'}`}>
              <h4 className="text-xs font-orbitron font-bold uppercase tracking-widest text-amber-500 mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>{isEn ? 'The Greek Myth' : 'Le Récit Mythologique'}</span>
              </h4>
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                {isEn ? selectedEntry.mythStoryEn : selectedEntry.mythStoryFr}
              </p>
            </div>

            {/* Why this name + Real Astronomy Fact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-4 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/65 border-slate-800'}`}>
                <h4 className="text-xs font-orbitron font-bold uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Why This Name?' : 'Pourquoi ce nom ?'}</span>
                </h4>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {isEn ? selectedEntry.whyThisNameEn : selectedEntry.whyThisNameFr}
                </p>
              </div>

              <div className={`p-4 rounded-2xl border ${isLight ? 'bg-sky-50/70 border-sky-200' : 'bg-cyan-950/25 border-cyan-500/25'}`}>
                <h4 className="text-xs font-orbitron font-bold uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
                  <Orbit className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Astronomical Reality' : 'La Réalité Astronomique'}</span>
                </h4>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {isEn ? selectedEntry.astronomyFactEn : selectedEntry.astronomyFactFr}
                </p>
              </div>
            </div>

            {/* Contextual Associated Elements */}
            <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-950/55 border-slate-800'}`}>
              <h4 className="text-xs font-orbitron font-bold uppercase tracking-wider text-indigo-400 mb-2 flex items-center gap-1.5">
                <Stars className="w-3.5 h-3.5" />
                <span>{isEn ? entryFolderMeta.entourageLabelEn : entryFolderMeta.entourageLabelFr}</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {(isEn ? selectedEntry.associatedMoonsEn : selectedEntry.associatedMoonsFr).map((item, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      isLight
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                        : 'bg-indigo-950/40 border-indigo-500/30 text-indigo-200'
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Fun Fact */}
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3 ${
                isLight
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : 'bg-emerald-950/25 border-emerald-500/30 text-emerald-100'
              }`}
            >
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm leading-relaxed">
                <strong className="font-orbitron uppercase text-[11px] text-emerald-500 mr-2">
                  {isEn ? 'Did you know?' : 'Le saviez-vous ?'}
                </strong>
                {isEn ? selectedEntry.funFactEn : selectedEntry.funFactFr}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reference Correspondence Table */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-xl ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/70'}`}>
          <h3 className={`text-sm font-orbitron font-bold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {activeFolderMeta
              ? isEn
                ? `Summary Table — ${activeFolderMeta.titleEn}`
                : `Tableau Récapitulatif — ${activeFolderMeta.titleFr}`
              : isEn
              ? `Complete Correspondence Table (${GREEK_MYTHOLOGY_ENTRIES.length} entries)`
              : `Tableau Récapitulatif Complet (${GREEK_MYTHOLOGY_ENTRIES.length} fiches)`}
          </h3>
          {activeFolderMeta && (
            <button
              type="button"
              onClick={() => handleExportFolderPdf(activeFolderMeta.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-[11px] cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isEn ? 'Export Folder PDF' : 'Exporter ce dossier PDF'}</span>
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={isLight ? 'bg-slate-100 text-slate-700' : 'bg-slate-900 text-slate-400'}>
              <tr>
                <th className="px-4 py-2.5 font-orbitron uppercase">{isEn ? 'Element' : 'Élément'}</th>
                <th className="px-4 py-2.5 font-orbitron uppercase">{isEn ? 'Folder' : 'Dossier'}</th>
                <th className="px-4 py-2.5 font-orbitron uppercase">{isEn ? 'Greek Name' : 'Origine grecque'}</th>
                <th className="px-4 py-2.5 font-orbitron uppercase">{isEn ? 'Roman / Modern' : 'Romain / Moderne'}</th>
                <th className="px-4 py-2.5 font-orbitron uppercase">{isEn ? 'Domain' : 'Rôle mythologique'}</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-slate-200' : 'divide-slate-800/80'}`}>
              {tableEntries.map((e) => {
                const fMeta = MYTHOLOGY_FOLDERS.find((f) => f.id === e.folder);
                return (
                  <tr
                    key={e.id}
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedId(e.id);
                      if (activeFolder !== 'all' && activeFolder !== e.folder) {
                        setActiveFolder(e.folder);
                      }
                      window.scrollTo({ top: 360, behavior: 'smooth' });
                    }}
                    className={`cursor-pointer transition-colors ${
                      e.id === selectedEntry.id
                        ? isLight
                          ? 'bg-amber-50'
                          : 'bg-amber-950/25'
                        : isLight
                        ? 'hover:bg-slate-50'
                        : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <td className="px-4 py-2.5 font-orbitron font-bold whitespace-nowrap">
                      <span className="mr-2" style={{ color: e.accentHex }}>{e.symbol}</span>
                      <span className={isLight ? 'text-slate-900' : 'text-white'}>
                        {isEn ? e.celestialNameEn : e.celestialNameFr}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="text-[11px] font-mono" style={{ color: fMeta?.accentHex || '#f59e0b' }}>
                        {fMeta ? (isEn ? fMeta.titleEn : fMeta.titleFr) : e.folder}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-amber-500 font-semibold">{isEn ? e.greekNameEn : e.greekNameFr}</td>
                    <td className="px-4 py-2.5 text-cyan-500 font-semibold">{isEn ? e.romanNameEn : e.romanNameFr}</td>
                    <td className={`px-4 py-2.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                      {isEn ? e.titleRoleEn : e.titleRoleFr}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
