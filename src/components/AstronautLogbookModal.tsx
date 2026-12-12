import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ArrowLeft, 
  BookOpen, 
  Plus, 
  Search, 
  Star, 
  Trash2, 
  Edit3, 
  Copy, 
  Download, 
  Upload, 
  Orbit, 
  Sparkles, 
  FileText, 
  Check, 
  X, 
  Volume2,
  Play,
  Pause,
  Square,
  BellRing,
  PenTool
} from 'lucide-react';
import { 
  ObservationLog, 
  LogCategory, 
  CELESTIAL_TARGETS, 
  LOG_CATEGORIES, 
  HANDWRITTEN_CATEGORIES,
  OBSERVATION_TEMPLATES, 
  loadLogsFromStorage, 
  saveLogsToStorage, 
  calculateStardate, 
  exportLogsAsJson, 
  exportSingleLogAsText 
} from '../data/astronautLogbookData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { LogbookAchievementsPanel } from './LogbookAchievementsPanel';
import { HandwrittenLogEntryModal } from './HandwrittenLogEntryModal';

interface AstronautLogbookModalProps {
  onBack: () => void;
  onOpenSimulation?: () => void;
}

export const AstronautLogbookModal: React.FC<AstronautLogbookModalProps> = ({
  onBack,
  onOpenSimulation,
}) => {
  const { effectiveTheme } = useSettings();
  const { user, syncLogbookLogs, openAuthModal } = useAuth();
  const isLight = effectiveTheme === 'light';

  // Logs state
  const [logs, setLogs] = useState<ObservationLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTargetFilter, setSelectedTargetFilter] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [onlyReminders, setOnlyReminders] = useState(false);
  const [onlyBriefingTasks, setOnlyBriefingTasks] = useState(false);
  const [onlyHandwritten, setOnlyHandwritten] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'seeing'>('newest');

  // Editor Modal / Drawer state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isHandwrittenModalOpen, setIsHandwrittenModalOpen] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formTarget, setFormTarget] = useState(CELESTIAL_TARGETS[0]);
  const [formCategory, setFormCategory] = useState<LogCategory>('visuel');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formStardate, setFormStardate] = useState('');
  const [formLocation, setFormLocation] = useState('Station Orbitale');
  const [formSeeing, setFormSeeing] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [formInstrument, setFormInstrument] = useState('Télescope Rétro-Focal 200mm');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // File import ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const skipNextSyncRef = useRef<boolean>(false);

  // Initialize and load from localStorage (and refresh when account or external reminder changes)
  useEffect(() => {
    const loaded = loadLogsFromStorage();
    skipNextSyncRef.current = true;
    setLogs(loaded);
    setIsLoaded(true);
  }, [user?.id]);

  useEffect(() => {
    const handleExternalUpdate = () => {
      const loaded = loadLogsFromStorage();
      skipNextSyncRef.current = true;
      setLogs(loaded);
    };
    window.addEventListener('astroma:logbook-updated', handleExternalUpdate);
    return () => window.removeEventListener('astroma:logbook-updated', handleExternalUpdate);
  }, []);

  // Save to localStorage and sync to signed-in account whenever logs change (after initial mount)
  useEffect(() => {
    if (isLoaded) {
      saveLogsToStorage(logs);
      if (skipNextSyncRef.current) {
        skipNextSyncRef.current = false;
        return;
      }
      if (user) {
        void syncLogbookLogs(logs);
      }
    }
  }, [logs, isLoaded, user, syncLogbookLogs]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Speech synthesis for logbook
  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    isPaused: isVoicePaused,
    currentId: voiceId,
    speak: speakVoice,
    togglePauseResume,
    stop: stopVoice,
    speechRate,
    setRate: setSpeechRate,
    currentChunk,
    totalChunks
  } = useSpeechSynthesis();

  // Stop voice on component unmount
  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const isLogSpeaking = (logId: string) => isVoicePlaying && voiceId === `log-${logId}`;
  const isDraftSpeaking = isVoicePlaying && voiceId === 'draft-log';

  // Find currently speaking log if any
  const currentlySpeakingLog = useMemo(() => {
    if (!voiceId || !voiceId.startsWith('log-')) return null;
    const logId = voiceId.replace('log-', '');
    return logs.find((l) => l.id === logId) || null;
  }, [voiceId, logs]);

  const formatLogNarrationText = (log: ObservationLog): string => {
    const catDetails = LOG_CATEGORIES.find((c) => c.id === log.category);
    const catLabel = catDetails ? catDetails.label : log.category;
    return `Entrée du journal de bord de l'astronaute. ` +
      `Titre de l'observation : ${log.title}. ` +
      `Cible céleste observée : ${log.target}. ` +
      `Catégorie d'observation : ${catLabel}. ` +
      `Date stellaire : ${log.stardate}. ` +
      `Date terrestre : ${log.date} à ${log.time} temps universel. ` +
      `Lieu d'observation : ${log.location}. ` +
      `Qualité atmosphérique du seeing : ${log.seeing} sur 5. ` +
      `Instrument optique : ${log.instrument}. ` +
      (log.tags.length > 0 ? `Mots-clés associés : ${log.tags.join(', ')}. ` : '') +
      `Rapport et notes détaillées : ${log.content}.`;
  };

  const handleToggleLogSpeech = (log: ObservationLog) => {
    soundEngine.playClickSound();
    const audioId = `log-${log.id}`;
    if (voiceId === audioId && isVoicePlaying) {
      togglePauseResume();
      return;
    }

    const narration = formatLogNarrationText(log);
    speakVoice({
      id: audioId,
      text: narration,
      lang: 'fr',
      rate: speechRate
    });
    showToast(`Lecture vocale : "${log.title}"`);
  };

  const handleToggleDraftSpeech = () => {
    soundEngine.playClickSound();
    if (voiceId === 'draft-log' && isVoicePlaying) {
      togglePauseResume();
      return;
    }

    const draftText = `Aperçu de la note d'observation. ` +
      `Titre : ${formTitle || 'Sans titre'}. ` +
      `Cible : ${formTarget}. ` +
      `Date stellaire : ${formStardate}. ` +
      `Seeing : ${formSeeing} sur 5. ` +
      `Instrument : ${formInstrument}. ` +
      `Emplacement : ${formLocation}. ` +
      `Contenu : ${formContent || 'Aucune note saisie.'}`;

    speakVoice({
      id: 'draft-log',
      text: draftText,
      lang: 'fr',
      rate: speechRate
    });
  };

  // Open Editor for New Log
  const handleOpenNewLog = () => {
    soundEngine.playClickSound();
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toTimeString().slice(0, 5);

    setEditingLogId(null);
    setFormTitle('');
    setFormTarget('Jupiter & Satellites Galiléens');
    setFormCategory('visuel');
    setFormDate(dateStr);
    setFormTime(timeStr);
    setFormStardate(calculateStardate(now));
    setFormLocation('Station Orbitale / Observatoire');
    setFormSeeing(4);
    setFormInstrument('Télescope Schmidt-Cassegrain 200mm');
    setFormContent('');
    setFormTags(['Observation', 'Spatiale']);
    setTagInput('');
    setIsEditorOpen(true);
  };

  // Open Editor to Edit Existing Log
  const handleEditLog = (log: ObservationLog) => {
    soundEngine.playClickSound();
    setEditingLogId(log.id);
    setFormTitle(log.title);
    setFormTarget(log.target);
    setFormCategory(log.category);
    setFormDate(log.date);
    setFormTime(log.time);
    setFormStardate(log.stardate);
    setFormLocation(log.location);
    setFormSeeing(log.seeing);
    setFormInstrument(log.instrument);
    setFormContent(log.content);
    setFormTags([...log.tags]);
    setTagInput('');
    setIsEditorOpen(true);
  };

  // Clone an existing log
  const handleDuplicateLog = (log: ObservationLog) => {
    soundEngine.playClickSound();
    const now = new Date();
    const duplicated: ObservationLog = {
      ...log,
      id: `log-${Date.now()}`,
      title: `${log.title} (Copie)`,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      stardate: calculateStardate(now),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setLogs(prev => [duplicated, ...prev]);
    showToast("Observation dupliquée avec succès dans votre journal de bord.");
  };

  // Delete Log (inline two-step confirmation, no native window.confirm)
  const handleDeleteLog = (id: string) => {
    soundEngine.playClickSound();
    if (confirmDeleteId === id) {
      setLogs(prev => prev.filter(l => l.id !== id));
      setConfirmDeleteId(null);
      showToast("Note d'observation supprimée.");
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => {
        setConfirmDeleteId(prev => (prev === id ? null : prev));
      }, 4000);
    }
  };

  // Toggle Star / Favorite
  const handleToggleStar = (id: string) => {
    soundEngine.playClickSound();
    setLogs(prev => prev.map(l => l.id === id ? { ...l, starred: !l.starred } : l));
  };

  // Apply quick observation template
  const handleApplyTemplate = (templateIndex: number) => {
    soundEngine.playClickSound();
    const tpl = OBSERVATION_TEMPLATES[templateIndex];
    if (!tpl) return;
    setFormCategory(tpl.category);
    setFormInstrument(tpl.instrument);
    setFormLocation(tpl.location);
    setFormSeeing(tpl.seeing);
    setFormTags(tpl.tags);
    setFormContent(tpl.content);
    if (!formTitle) {
      setFormTitle(`${tpl.name} - ${formTarget}`);
    }
    showToast(`Modèle "${tpl.name}" appliqué.`);
  };

  // Add a tag to current form
  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (trimmed && !formTags.includes(trimmed)) {
      setFormTags([...formTags, trimmed]);
      setTagInput('');
    }
  };

  // Remove a tag
  const handleRemoveTag = (tagToRemove: string) => {
    setFormTags(formTags.filter(t => t !== tagToRemove));
  };

  // Save / Submit Form
  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showToast("Veuillez saisir un titre pour votre observation.");
      return;
    }

    const now = Date.now();

    if (editingLogId) {
      // Update existing
      setLogs(prev => prev.map(l => {
        if (l.id === editingLogId) {
          return {
            ...l,
            title: formTitle.trim(),
            target: formTarget,
            category: formCategory,
            date: formDate || new Date().toISOString().slice(0, 10),
            time: formTime || '12:00',
            stardate: formStardate || calculateStardate(),
            location: formLocation.trim() || 'Station Orbitale',
            seeing: formSeeing,
            instrument: formInstrument.trim() || 'Télescope Optique',
            content: formContent.trim(),
            tags: formTags,
            updatedAt: now
          };
        }
        return l;
      }));
      soundEngine.playVoiceSuccess();
      showToast("Observation mise à jour avec succès dans le journal de bord !");
    } else {
      // Create new
      const newLog: ObservationLog = {
        id: `log-${now}`,
        title: formTitle.trim(),
        target: formTarget,
        category: formCategory,
        date: formDate || new Date().toISOString().slice(0, 10),
        time: formTime || '12:00',
        stardate: formStardate || calculateStardate(),
        location: formLocation.trim() || 'Station Orbitale',
        seeing: formSeeing,
        instrument: formInstrument.trim() || 'Télescope Optique',
        content: formContent.trim(),
        tags: formTags,
        starred: false,
        createdAt: now,
        updatedAt: now
      };
      setLogs(prev => [newLog, ...prev]);
      soundEngine.playVoiceSuccess();
      showToast("Nouvelle observation enregistrée dans le journal de bord !");
    }

    setIsEditorOpen(false);
  };

  // Import JSON backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].title && parsed[0].content !== undefined) {
          setLogs(parsed);
          soundEngine.playVoiceSuccess();
          showToast(`${parsed.length} observation(s) restaurée(s) avec succès !`);
        } else {
          showToast("Format de fichier journal non reconnu (sauvegarde JSON invalide).");
        }
      } catch {
        showToast("Erreur lors de la lecture du fichier JSON : format invalide.");
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Filtered & Sorted logs list
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = log.title.toLowerCase().includes(q);
        const matchesContent = log.content.toLowerCase().includes(q);
        const matchesTarget = log.target.toLowerCase().includes(q);
        const matchesInstrument = log.instrument.toLowerCase().includes(q);
        const matchesTag = log.tags.some(t => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesContent && !matchesTarget && !matchesInstrument && !matchesTag) {
          return false;
        }
      }

      // Target filter
      if (selectedTargetFilter !== 'all' && log.target !== selectedTargetFilter) {
        return false;
      }

      // Category filter
      if (selectedCategoryFilter !== 'all' && log.category !== selectedCategoryFilter) {
        return false;
      }

      // Starred filter
      if (onlyStarred && !log.starred) {
        return false;
      }

      // Astronomical calendar reminder filter
      if (
        onlyReminders &&
        !log.tags?.some((t) => t === 'CalendrierAstro' || t.startsWith('rappel:'))
      ) {
        return false;
      }

      // Mission Briefing tasks filter
      if (
        onlyBriefingTasks &&
        !log.tags?.some((t) => t === 'MissionBriefing' || t.startsWith('briefing:'))
      ) {
        return false;
      }

      // Handwritten entries filter
      if (onlyHandwritten && !log.handwritten) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime();
      }
      if (sortOrder === 'oldest') {
        return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
      }
      if (sortOrder === 'seeing') {
        return b.seeing - a.seeing;
      }
      return 0;
    });
  }, [logs, searchQuery, selectedTargetFilter, selectedCategoryFilter, onlyStarred, onlyReminders, onlyBriefingTasks, onlyHandwritten, sortOrder]);

  // Unique targets in existing logs
  const targetsInLogs = useMemo(() => {
    const set = new Set(logs.map(l => l.target));
    return Array.from(set);
  }, [logs]);

  // Stats calculation
  const totalLogs = logs.length;
  const starredLogs = logs.filter(l => l.starred).length;
  const latestLogDate = logs[0] ? `${logs[0].date} (${logs[0].stardate})` : 'Aucune';

  const getCategoryDetails = (cat: LogCategory) => {
    return LOG_CATEGORIES.find(c => c.id === cat) || LOG_CATEGORIES[0];
  };

  return (
    <div className={`relative min-h-screen w-full flex flex-col py-6 px-4 sm:px-6 lg:px-8 z-20 ${
      isLight ? 'bg-slate-100 text-slate-900' : 'bg-[#030712] text-slate-100'
    }`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] px-5 py-2.5 rounded-2xl bg-cyan-950/95 border border-cyan-400 text-cyan-200 text-xs font-orbitron shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hidden File Input for JSON restore */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportFile} 
        accept=".json" 
        className="hidden" 
      />

      {/* TOP HEADER NAVIGATION */}
      <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        
        {/* Back Button & Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-orbitron font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md backdrop-blur-md group ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-500 hover:text-cyan-700'
                : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
            <span>Menu Principal</span>
          </button>

          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-400 font-orbitron font-bold uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>Chronique Spatiale & Observations</span>
            </div>
            <h1 className={`text-2xl sm:text-3xl font-black font-orbitron mt-0.5 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              Journal de Bord de l'Astronaute
            </h1>
          </div>
        </div>

        {/* Action Buttons: New Log, Handwritten Log, Backup & Restore */}
        <div className="flex flex-wrap items-center gap-2">
          
          <button
            onClick={handleOpenNewLog}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-cyan"
            title="Créer une nouvelle note d'observation"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle Note</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsHandwrittenModalOpen(true);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md ${
              isLight
                ? 'bg-amber-400 hover:bg-amber-300 border-amber-500 text-slate-950'
                : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/60 text-amber-200'
            }`}
            title="Ajouter une entrée de journal manuscrite avec horodatage automatique"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Entrée Manuscrite</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              exportLogsAsJson(logs);
              showToast("Sauvegarde JSON du journal téléchargée.");
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer backdrop-blur-md ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-purple-400 hover:text-purple-600'
                : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-purple-400 hover:text-white'
            }`}
            title="Exporter l'ensemble de vos observations en fichier JSON de sauvegarde"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Sauvegarder JSON</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              fileInputRef.current?.click();
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer backdrop-blur-md ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-blue-400 hover:text-blue-600'
                : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-blue-400 hover:text-white'
            }`}
            title="Restaurer un fichier JSON de sauvegarde"
          >
            <Upload className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Importer</span>
          </button>

          {!user && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                openAuthModal();
              }}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap"
            >
              Sauvegarde Compte
            </button>
          )}

        </div>

      </div>

      {/* STATS RIBBON (Observation metrics) */}
      <div className="max-w-7xl w-full mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        
        <div className={`p-4 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="text-[10px] font-orbitron uppercase tracking-wider text-slate-400">Total Observations</div>
          <div className="text-2xl font-black font-orbitron text-cyan-400 mt-1">{totalLogs}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Enregistrées en local</div>
        </div>

        <div className={`p-4 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="text-[10px] font-orbitron uppercase tracking-wider text-slate-400">Cibles Explorées</div>
          <div className="text-2xl font-black font-orbitron text-purple-400 mt-1">{targetsInLogs.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Corps célestes distincts</div>
        </div>

        <div className={`p-4 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="text-[10px] font-orbitron uppercase tracking-wider text-slate-400">Notes Favorites</div>
          <div className="text-2xl font-black font-orbitron text-amber-400 mt-1">{starredLogs}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Observations clés</div>
        </div>

        <div className={`p-4 rounded-2xl border backdrop-blur-md ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="text-[10px] font-orbitron uppercase tracking-wider text-slate-400">Dernière Entrée</div>
          <div className="text-sm font-bold font-orbitron text-emerald-400 mt-1 truncate">{latestLogDate}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Horodatage de mission</div>
        </div>

      </div>

      {/* SPACE NAVIGATION ACHIEVEMENTS & BADGES PANEL */}
      <LogbookAchievementsPanel
        isLight={isLight}
        logs={logs}
        onOpenSimulation={onOpenSimulation}
        onBadgeArchived={(badgeTitle, added) => {
          if (added) {
            showToast(`Badge consigné dans le journal : "${badgeTitle}"`);
          }
        }}
      />

      {/* ACTIVE AUDIO NARRATION STATUS BANNER */}
      {isSpeechSupported && isVoicePlaying && (
        <div className={`max-w-7xl w-full mx-auto p-4 rounded-2xl border backdrop-blur-md mb-6 flex flex-wrap items-center justify-between gap-4 transition-all ${
          isLight
            ? 'bg-cyan-50/90 border-cyan-300 text-slate-900 shadow-sm'
            : 'bg-gradient-to-r from-cyan-950/70 via-slate-900/90 to-cyan-950/70 border-cyan-500/50 text-white glow-cyan'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500 text-slate-950 flex items-center justify-center font-bold shadow-lg">
              <Volume2 className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-cyan-400">
                  Synthèse Vocale d'Observation Active
                </span>
                {!isVoicePaused && (
                  <div className="flex items-center gap-0.5 h-3">
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s] h-2" />
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-3.5" />
                  </div>
                )}
              </div>
              <div className="text-sm font-bold font-orbitron text-white">
                {currentlySpeakingLog ? currentlySpeakingLog.title : "Aperçu de la note d'observation en cours"}
              </div>
              <div className="text-[11px] text-slate-400">
                {isVoicePaused ? "Lecture en pause" : `Paragraphe ${currentChunk + 1} sur ${totalChunks}`}
                {currentlySpeakingLog && ` · Cible : ${currentlySpeakingLog.target}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed selection */}
            <div className="flex items-center gap-1 text-[10px] font-orbitron mr-2">
              <span className="text-slate-400 text-[10px] mr-1 hidden sm:inline">Vitesse:</span>
              {[0.85, 1.0, 1.25].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSpeechRate(speed);
                  }}
                  className={`px-2 py-1 rounded text-[10px] font-mono border transition-all cursor-pointer ${
                    speechRate === speed
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-cyan-400'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            {/* Pause / Resume */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                togglePauseResume();
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md ${
                isVoicePaused
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              {isVoicePaused ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Reprendre</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span>Pause</span>
                </>
              )}
            </button>

            {/* Stop */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                stopVoice();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-orbitron border border-slate-700 transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Arrêter</span>
            </button>
          </div>
        </div>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className={`max-w-7xl w-full mx-auto p-4 rounded-2xl border backdrop-blur-md mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 ${
        isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/80 border-slate-800'
      }`}>
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par titre, cible, mot-clé, instrument..."
            className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs font-orbitron border transition-colors outline-none ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                : 'bg-slate-950/80 border-slate-700 text-white focus:border-cyan-400'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls Cluster */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Target Dropdown */}
          <select
            value={selectedTargetFilter}
            onChange={(e) => setSelectedTargetFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs font-orbitron border outline-none cursor-pointer ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-950/80 border-slate-700 text-slate-200'
            }`}
          >
            <option value="all">Toutes les Cibles</option>
            {CELESTIAL_TARGETS.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Category Dropdown */}
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs font-orbitron border outline-none cursor-pointer ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-950/80 border-slate-700 text-slate-200'
            }`}
          >
            <option value="all">Toutes Catégories</option>
            {LOG_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>

          {/* Starred filter button */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              setOnlyStarred(!onlyStarred);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
              onlyStarred
                ? 'bg-amber-950/90 border-amber-500 text-amber-300 font-bold shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-600 hover:border-amber-400'
                  : 'bg-slate-950/80 border-slate-700 text-slate-400 hover:border-amber-400'
            }`}
            title="Afficher uniquement les observations favorites"
          >
            <Star className={`w-3.5 h-3.5 ${onlyStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
            <span>Favoris</span>
          </button>

          {/* Astronomical Calendar Reminders filter button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setOnlyReminders(!onlyReminders);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
              onlyReminders
                ? 'bg-cyan-950/90 border-cyan-500 text-cyan-300 font-bold'
                : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-600 hover:border-cyan-400'
                  : 'bg-slate-950/80 border-slate-700 text-slate-400 hover:border-cyan-400'
            }`}
            title="Afficher uniquement les rappels ajoutés depuis le Calendrier Astronomique"
          >
            <BellRing className={`w-3.5 h-3.5 ${onlyReminders ? 'text-cyan-400' : 'text-slate-400'}`} />
            <span>Rappels Astro</span>
          </button>

          {/* Mission Briefing Tasks filter button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setOnlyBriefingTasks(!onlyBriefingTasks);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
              onlyBriefingTasks
                ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300 font-bold'
                : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-600 hover:border-emerald-400'
                  : 'bg-slate-950/80 border-slate-700 text-slate-400 hover:border-emerald-400'
            }`}
            title="Afficher uniquement les tâches accomplies depuis le Mission Briefing"
          >
            <Check className={`w-3.5 h-3.5 ${onlyBriefingTasks ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span>Tâches Briefing</span>
          </button>

          {/* Handwritten entries filter button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setOnlyHandwritten(!onlyHandwritten);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
              onlyHandwritten
                ? 'bg-amber-950/90 border-amber-500 text-amber-300 font-bold'
                : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-600 hover:border-amber-400'
                  : 'bg-slate-950/80 border-slate-700 text-slate-400 hover:border-amber-400'
            }`}
            title="Afficher uniquement les entrées manuscrites"
          >
            <PenTool className={`w-3.5 h-3.5 ${onlyHandwritten ? 'text-amber-400' : 'text-slate-400'}`} />
            <span>Manuscrites</span>
          </button>

          {/* Sort Order Selector */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            className={`px-3 py-2 rounded-xl text-xs font-orbitron border outline-none cursor-pointer ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-950/80 border-slate-700 text-slate-200'
            }`}
          >
            <option value="newest">Plus récent</option>
            <option value="oldest">Plus ancien</option>
            <option value="seeing">Meilleur Seeing</option>
          </select>

        </div>

      </div>

      {/* LOGS LIST */}
      <div className="max-w-7xl w-full mx-auto flex-1">
        
        {filteredLogs.length === 0 ? (
          <div className={`p-12 rounded-3xl border text-center flex flex-col items-center justify-center my-8 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900/40 border-slate-800'
          }`}>
            <BookOpen className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="text-lg font-bold font-orbitron text-slate-300">Aucune observation ne correspond aux filtres</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              Modifiez votre terme de recherche ou créez une nouvelle note d'observation pour enrichir votre journal de bord spatial.
            </p>
            <button
              onClick={handleOpenNewLog}
              className="mt-5 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md glow-cyan"
            >
              <Plus className="w-4 h-4" />
              <span>Rédiger une observation</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLogs.map((log) => {
              const catDetails = getCategoryDetails(log.category);

              return (
                <div
                  key={log.id}
                  className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between group backdrop-blur-md relative overflow-hidden ${
                    log.starred
                      ? isLight
                        ? 'bg-amber-50/60 border-amber-300 shadow-sm'
                        : 'bg-gradient-to-br from-[#0c1224] to-[#12192e] border-amber-500/40 glow-blue'
                      : isLight
                        ? 'bg-white border-slate-200 hover:border-cyan-400 shadow-sm'
                        : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/50'
                  }`}
                >
                  
                  {/* Top card bar: Category indicator & Star */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`text-[10px] font-orbitron font-bold uppercase tracking-wider ${catDetails.color}`}>
                          {catDetails.label}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {log.stardate}
                        </span>
                      </div>

                      {/* Favorite Button */}
                      <button
                        onClick={() => handleToggleStar(log.id)}
                        className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
                        title={log.starred ? "Retirer des favoris" : "Ajouter aux favoris"}
                      >
                        <Star className={`w-4 h-4 ${log.starred ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>

                    {/* Celestial Target Label */}
                    <div className="text-xs font-orbitron font-semibold text-cyan-300 mb-1 flex items-center gap-1.5">
                      <Orbit className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="truncate">{log.target}</span>
                    </div>

                    {/* Title */}
                    <h3 className={`text-base font-bold font-orbitron leading-snug mb-2 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}>
                      {log.title}
                    </h3>

                    {/* Metadata line: Date, Location & Seeing */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mb-3">
                      <span>{log.date} {log.time}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[130px]">{log.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-mono">
                        Seeing : {'★'.repeat(log.seeing)}{'☆'.repeat(5 - log.seeing)}
                      </span>
                    </div>

                    {/* Active Voice Playing Indicator on the Card */}
                    {isLogSpeaking(log.id) && (
                      <div className="flex items-center justify-between px-3 py-1.5 mb-3 rounded-xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 text-[11px] shadow-[0_0_12px_rgba(6,182,212,0.25)]">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5 h-3">
                            <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
                            <span className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s] h-2" />
                            <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-3" />
                          </div>
                          <span className="font-orbitron font-semibold">
                            {isVoicePaused ? "Lecture vocale en pause" : `Lecture vocale active (${currentChunk + 1}/${totalChunks})`}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            soundEngine.playClickSound();
                            stopVoice();
                          }}
                          className="p-1 hover:text-white transition-colors cursor-pointer"
                          title="Arrêter la lecture"
                        >
                          <Square className="w-3 h-3 fill-current" />
                        </button>
                      </div>
                    )}

                    {/* Handwritten Sketch Preview (if drawn on pad) */}
                    {log.handwritten && log.handwrittenInkDataUrl && (
                      <div
                        className={`mb-3 rounded-xl border overflow-hidden p-1.5 ${
                          isLight ? 'bg-[#fdfbf5] border-slate-200' : 'bg-[#070f22] border-slate-700/80'
                        }`}
                      >
                        <div className="flex items-center justify-between px-1.5 pb-1 text-[10px] font-mono text-amber-400">
                          <span>
                            Manuscrit ·{' '}
                            {HANDWRITTEN_CATEGORIES.find((c) => c.id === log.handwrittenCategory)
                              ?.labelFr || 'Observation'}
                          </span>
                          <span>
                            {log.handwrittenTimestampIso
                              ? new Date(log.handwrittenTimestampIso).toTimeString().slice(0, 8)
                              : log.time}
                          </span>
                        </div>
                        <img
                          src={log.handwrittenInkDataUrl}
                          alt={`Croquis manuscrit : ${log.title}`}
                          className="w-full h-28 object-contain rounded-lg"
                        />
                      </div>
                    )}

                    {/* Note Content preview */}
                    <p className={`text-xs leading-relaxed line-clamp-4 whitespace-pre-line mb-4 ${
                      log.handwritten ? 'font-serif italic' : 'font-sans'
                    } ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}>
                      {log.content}
                    </p>

                    {/* Tags */}
                    {log.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mb-4">
                        {log.tags.map((t) => (
                          <span 
                            key={t}
                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              isLight ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom Action Footer */}
                  <div className={`pt-3 border-t flex items-center justify-between gap-2 ${
                    isLight ? 'border-slate-100' : 'border-slate-800'
                  }`}>
                    
                    <span className="text-[10px] text-slate-500 truncate max-w-[150px]">
                      {log.instrument}
                    </span>

                    <div className="flex items-center gap-1">
                      
                      {/* Audio Narration Speech Button */}
                      {isSpeechSupported && (
                        <button
                          onClick={() => handleToggleLogSpeech(log)}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                            isLogSpeaking(log.id)
                              ? isVoicePaused
                                ? 'bg-amber-950/90 border border-amber-500/70 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                                : 'bg-cyan-500/20 border border-cyan-400 text-cyan-300 glow-cyan'
                              : isLight
                                ? 'hover:bg-slate-100 text-slate-500 hover:text-cyan-700'
                                : 'hover:bg-slate-800 text-slate-400 hover:text-cyan-300'
                          }`}
                          title={
                            isLogSpeaking(log.id)
                              ? isVoicePaused
                                ? 'Reprendre la lecture vocale'
                                : 'Mettre en pause'
                              : "Écouter l'observation à haute voix (Synthèse vocale)"
                          }
                        >
                          {isLogSpeaking(log.id) ? (
                            isVoicePaused ? (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                            )
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      {/* Export Single Text Report */}
                      <button
                        onClick={() => {
                          soundEngine.playClickSound();
                          exportSingleLogAsText(log);
                          showToast(`Rapport "${log.title}" exporté.`);
                        }}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                        title="Télécharger le rapport texte d'observation"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>

                      {/* Duplicate */}
                      <button
                        onClick={() => handleDuplicateLog(log)}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-purple-300 transition-colors cursor-pointer"
                        title="Dupliquer cette note"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => handleEditLog(log)}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-blue-300 transition-colors cursor-pointer"
                        title="Modifier cette observation"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete (two-step inline confirmation) */}
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                          confirmDeleteId === log.id
                            ? 'bg-rose-600 text-white px-2 text-[10px] font-orbitron font-bold'
                            : 'hover:bg-rose-950/60 text-slate-400 hover:text-rose-400'
                        }`}
                        title={confirmDeleteId === log.id ? "Cliquer à nouveau pour confirmer la suppression" : "Supprimer cette observation"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {confirmDeleteId === log.id && <span>Confirmer</span>}
                      </button>

                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* MODAL / DRAWER: OBSERVATION LOG EDITOR */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          
          <div className={`w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
            isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#060c1d] border-cyan-500/40 text-slate-100 glow-blue'
          }`}>
            
            {/* Modal Header */}
            <div className={`p-5 border-b flex items-center justify-between ${
              isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-[#0a1226]'
            }`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-950/90 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-orbitron">
                    {editingLogId ? "Modifier la Note d'Observation" : "Nouvelle Note d'Observation"}
                  </h3>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Date Stellaire : {formStardate}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isSpeechSupported && (
                  <button
                    type="button"
                    onClick={handleToggleDraftSpeech}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
                      isDraftSpeaking
                        ? isVoicePaused
                          ? 'bg-amber-950/80 border-amber-500 text-amber-300'
                          : 'bg-cyan-500/20 border-cyan-400 text-cyan-300 glow-cyan'
                        : isLight
                          ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                    }`}
                    title="Écouter la note d'observation à voix haute"
                  >
                    {isDraftSpeaking ? (
                      isVoicePaused ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Reprendre</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>Pause Audio</span>
                        </>
                      )
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="hidden sm:inline">Écouter la Note</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isDraftSpeaking) stopVoice();
                    setIsEditorOpen(false);
                  }}
                  className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Templates Ribbon */}
            <div className={`px-5 py-2.5 border-b flex flex-wrap items-center gap-2 text-xs ${
              isLight ? 'border-slate-200 bg-slate-100/70' : 'border-slate-800/80 bg-slate-950/40'
            }`}>
              <span className="text-[11px] font-orbitron font-semibold text-cyan-400 uppercase">Modèles :</span>
              {OBSERVATION_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => handleApplyTemplate(idx)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                    isLight 
                      ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-700'
                      : 'bg-slate-900/80 border-slate-700 hover:border-cyan-400 text-slate-300'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            {/* Modal Scrollable Body Form */}
            <form onSubmit={handleSaveLog} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              
              {/* Title Input */}
              <div>
                <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Titre de l'Observation *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ex : Transit d'Europe et analyse de la Grande Tache Rouge"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm font-orbitron outline-none transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                      : 'bg-slate-900/90 border-slate-700 text-white focus:border-cyan-400'
                  }`}
                />
              </div>

              {/* Grid: Target & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Celestial Target */}
                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Corps Céleste / Cible
                  </label>
                  <select
                    value={formTarget}
                    onChange={(e) => setFormTarget(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs font-orbitron outline-none cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  >
                    {CELESTIAL_TARGETS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Type d'Observation
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as LogCategory)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs font-orbitron outline-none cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  >
                    {LOG_CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Grid: Date, Time & Stardate */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => {
                      setFormDate(e.target.value);
                      if (e.target.value) {
                        setFormStardate(calculateStardate(new Date(e.target.value)));
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Heure (UTC)
                  </label>
                  <input
                    type="time"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Indice de Seeing (Qualité)
                  </label>
                  <select
                    value={formSeeing}
                    onChange={(e) => setFormSeeing(Number(e.target.value) as any)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-orbitron outline-none cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  >
                    <option value={5}>5/5 - Parfait / Cristallin</option>
                    <option value={4}>4/5 - Bon / Faible turbulence</option>
                    <option value={3}>3/5 - Modéré / Ondulations</option>
                    <option value={2}>2/5 - Mauvais / Très turbulent</option>
                    <option value={1}>1/5 - Inexploitable</option>
                  </select>
                </div>

              </div>

              {/* Location & Instrument */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Station / Lieu d'Observation
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Ex : Station Spatiale, Observatoire Pic du Midi"
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-orbitron outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Instrument / Équipement
                  </label>
                  <input
                    type="text"
                    value={formInstrument}
                    onChange={(e) => setFormInstrument(e.target.value)}
                    placeholder="Ex : Télescope 250mm, Capteur CMOS, Filtre OIII"
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-orbitron outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  />
                </div>

              </div>

              {/* Detailed Notes (Textarea) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400">
                    Notes & Chronique d'Observation *
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {formContent.length} caractères · {formContent.trim() ? formContent.trim().split(/\s+/).length : 0} mots
                  </span>
                </div>
                <textarea
                  required
                  rows={9}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Consignez ici vos observations télescopiques détaillées, sensations en microgravité, détails visuels (bandes, cratères, nébulosités), mesures scientifiques..."
                  className={`w-full px-4 py-3 rounded-2xl border text-sm font-sans outline-none leading-relaxed transition-colors ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                      : 'bg-slate-900/90 border-slate-700 text-white focus:border-cyan-400'
                  }`}
                />
              </div>

              {/* Tags Section */}
              <div>
                <label className="block text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Mots-clés / Tags
                </label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Ajouter un tag (ex : GTR, FiltreHAlpha) et appuyez sur Entrée"
                    className={`flex-1 px-3 py-1.5 rounded-xl border text-xs font-orbitron outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-900/90 border-slate-700 text-white'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-orbitron cursor-pointer"
                  >
                    Ajouter
                  </button>
                </div>

                {formTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formTags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-xs font-mono"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-rose-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 border-t flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-orbitron transition-colors cursor-pointer ${
                    isLight ? 'border-slate-300 text-slate-700 hover:bg-slate-100' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-cyan"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingLogId ? "Enregistrer les modifications" : "Enregistrer dans le Journal"}</span>
                </button>
              </div>

            </form>

          </div>

        </div>
      )}

      {/* HANDWRITTEN LOG ENTRY MODAL */}
      <HandwrittenLogEntryModal
        isOpen={isHandwrittenModalOpen}
        isLight={isLight}
        onClose={() => setIsHandwrittenModalOpen(false)}
        onSaveEntry={(entry) => {
          setLogs((prev) => [entry, ...prev]);
          showToast(`Entrée manuscrite enregistrée (${entry.date} ${entry.time}).`);
        }}
      />

    </div>
  );
};
