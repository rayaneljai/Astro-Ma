import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  Layers,
  StickyNote,
} from 'lucide-react';
import {
  CompletePdfProgress,
  PdfBlock,
  PdfCoverSettings,
  PdfItemOverride,
  PdfOverridesState,
  PdfPartData,
  PdfPartId,
  PdfSheetItem,
  applyPdfOverrides,
  buildBaseCompleteBook,
  clearPdfOverrides,
  countPdfOverrides,
  loadPdfOverrides,
  renderCompleteBookToPdf,
  savePdfOverrides,
} from '../utils/completePdfModel';
import { triggerPdfDownload } from '../utils/pdfExporter';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { getCachedNasaBodyImage } from '../data/nasaBodyQueries';

interface PdfStudioModalProps {
  onBack: () => void;
}

type StudioMode = 'read' | 'edit' | 'native-pdf';
type EditorTarget =
  | { kind: 'cover' }
  | { kind: 'part'; partId: PdfPartId }
  | { kind: 'item'; partId: PdfPartId; itemId: string };

const ACCENT_PALETTE = [
  { hex: '#0284c7', label: 'Cyan' },
  { hex: '#dc2626', label: 'Rouge' },
  { hex: '#d97706', label: 'Ambre' },
  { hex: '#eab308', label: 'Or' },
  { hex: '#9333ea', label: 'Violet' },
  { hex: '#059669', label: 'Émeraude' },
  { hex: '#4f46e5', label: 'Indigo' },
];

export const PdfStudioModal: React.FC<PdfStudioModalProps> = ({ onBack }) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [mode, setMode] = useState<StudioMode>('read');
  const [loadingBase, setLoadingBase] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [baseCover, setBaseCover] = useState<PdfCoverSettings | null>(null);
  const [baseParts, setBaseParts] = useState<PdfPartData[]>([]);
  const [overrides, setOverrides] = useState<PdfOverridesState>(() => loadPdfOverrides(isEn));
  const [saveFlash, setSaveFlash] = useState(false);

  // Reader state
  const [readerZoom, setReaderZoom] = useState<number>(100);
  const [readerSearch, setReaderSearch] = useState('');
  const [readerPartFilter, setReaderPartFilter] = useState<'all' | PdfPartId>('all');
  const readerScrollRef = useRef<HTMLDivElement | null>(null);

  // Editor state
  const [editorTarget, setEditorTarget] = useState<EditorTarget>({ kind: 'cover' });
  const [editorSearch, setEditorSearch] = useState('');
  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>({
    info: true,
    mythology: false,
    astronaut: false,
    structure: false,
    research: false,
    comparison: false,
  });
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  // Real PDF compile & preview state
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileProgress, setCompileProgress] = useState<CompletePdfProgress | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [downloadDone, setDownloadDone] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);
  const [previewMeta, setPreviewMeta] = useState<{
    filename: string;
    pageCount: number;
    sizeBytes: number;
    itemCount: number;
    builtAt: string;
  } | null>(null);
  const [previewStale, setPreviewStale] = useState(false);

  // Load overrides when language changes
  useEffect(() => {
    setOverrides(loadPdfOverrides(isEn));
  }, [isEn]);

  // Load base unabridged book structure
  useEffect(() => {
    let active = true;
    setLoadingBase(true);
    setLoadError(null);
    buildBaseCompleteBook(isEn)
      .then((data) => {
        if (!active) return;
        setBaseCover(data.cover);
        setBaseParts(data.parts);
        setLoadingBase(false);
      })
      .catch((err) => {
        console.error('Failed to load complete PDF book:', err);
        if (!active) return;
        setLoadError(
          isEn
            ? 'Unable to load the complete encyclopedia content.'
            : 'Impossible de charger le contenu de l’encyclopédie intégrale.'
        );
        setLoadingBase(false);
      });
    return () => {
      active = false;
    };
  }, [isEn]);

  // Revoke object URL on unmount or update
  useEffect(() => {
    return () => {
      if (previewPdfUrl) {
        URL.revokeObjectURL(previewPdfUrl);
      }
    };
  }, [previewPdfUrl]);

  const persistOverrides = useCallback(
    (next: PdfOverridesState) => {
      setOverrides(next);
      savePdfOverrides(isEn, next);
      setPreviewStale(true);
      setSaveFlash(true);
      window.setTimeout(() => setSaveFlash(false), 1200);
    },
    [isEn]
  );

  const merged = useMemo(() => {
    if (!baseCover) return null;
    return applyPdfOverrides(baseCover, baseParts, overrides);
  }, [baseCover, baseParts, overrides]);

  const overrideCount = useMemo(() => countPdfOverrides(overrides), [overrides]);

  const activeStats = useMemo(() => {
    if (!merged) return { parts: 0, items: 0, hiddenItems: 0, totalItems: 0 };
    let items = 0;
    let totalItems = 0;
    let activeParts = 0;
    for (const p of merged.parts) {
      totalItems += p.items.length;
      if (merged.disabledPartSet.has(p.id)) continue;
      const visible = p.items.filter((i) => !merged.disabledItemSet.has(i.id));
      if (visible.length > 0) activeParts += 1;
      items += visible.length;
    }
    return {
      parts: activeParts,
      items,
      hiddenItems: totalItems - items,
      totalItems,
    };
  }, [merged]);

  const buildPdfBytes = useCallback(async () => {
    if (!merged) return null;
    setIsCompiling(true);
    setCompileError(null);
    setCompileProgress({
      done: 0,
      total: Math.max(1, activeStats.items),
      label: isEn ? 'Preparing...' : 'Préparation...',
    });
    try {
      const result = await renderCompleteBookToPdf({
        cover: merged.cover,
        parts: merged.parts,
        disabledPartIds: Array.from(merged.disabledPartSet),
        disabledItemIds: Array.from(merged.disabledItemSet),
        isEn,
        onProgress: (p) => setCompileProgress(p),
      });
      return result;
    } catch (err) {
      console.error('PDF build error:', err);
      setCompileError(
        isEn
          ? 'PDF compilation failed. Please try again.'
          : 'La création du PDF a échoué. Veuillez réessayer.'
      );
      return null;
    } finally {
      setIsCompiling(false);
      setCompileProgress(null);
    }
  }, [merged, activeStats.items, isEn]);

  const handleGenerateNativePreview = useCallback(async () => {
    soundEngine.playClickSound();
    const result = await buildPdfBytes();
    if (!result) return;
    if (previewPdfUrl) {
      URL.revokeObjectURL(previewPdfUrl);
    }
    const safeBytes = new Uint8Array(result.bytes.byteLength);
    safeBytes.set(result.bytes);
    const blob = new Blob([safeBytes.buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    setPreviewPdfUrl(url);
    setPreviewMeta({
      filename: result.filename,
      pageCount: result.pageCount,
      sizeBytes: result.bytes.byteLength,
      itemCount: result.itemCount,
      builtAt: new Date().toLocaleTimeString(isEn ? 'en-CA' : 'fr-CA', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setPreviewStale(false);
  }, [buildPdfBytes, previewPdfUrl, isEn]);

  const handleDownloadPdf = useCallback(async () => {
    soundEngine.playClickSound();
    const result = await buildPdfBytes();
    if (!result) return;
    triggerPdfDownload(result.bytes, result.filename);

    // Also update live preview metadata & URL so both tabs stay fresh
    if (previewPdfUrl) {
      URL.revokeObjectURL(previewPdfUrl);
    }
    const safeBytes = new Uint8Array(result.bytes.byteLength);
    safeBytes.set(result.bytes);
    const blob = new Blob([safeBytes.buffer], { type: 'application/pdf' });
    setPreviewPdfUrl(URL.createObjectURL(blob));
    setPreviewMeta({
      filename: result.filename,
      pageCount: result.pageCount,
      sizeBytes: result.bytes.byteLength,
      itemCount: result.itemCount,
      builtAt: new Date().toLocaleTimeString(isEn ? 'en-CA' : 'fr-CA', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setPreviewStale(false);
    setDownloadDone(true);
    window.setTimeout(() => setDownloadDone(false), 3800);
  }, [buildPdfBytes, previewPdfUrl, isEn]);

  // --- Mutation helpers ---
  const updateCoverField = <K extends keyof PdfCoverSettings>(
    field: K,
    value: PdfCoverSettings[K]
  ) => {
    persistOverrides({
      ...overrides,
      cover: {
        ...(overrides.cover || {}),
        [field]: value,
      },
    });
  };

  const togglePartEnabled = (partId: PdfPartId) => {
    soundEngine.playClickSound();
    const set = new Set<PdfPartId>(overrides.disabledPartIds || []);
    if (set.has(partId)) set.delete(partId);
    else set.add(partId);
    persistOverrides({ ...overrides, disabledPartIds: Array.from(set) });
  };

  const movePart = (partId: PdfPartId, dir: -1 | 1) => {
    if (!merged) return;
    soundEngine.playClickSound();
    const order = merged.parts.map((p) => p.id);
    const idx = order.indexOf(partId);
    const targetIdx = idx + dir;
    if (idx === -1 || targetIdx < 0 || targetIdx >= order.length) return;
    [order[idx], order[targetIdx]] = [order[targetIdx], order[idx]];
    persistOverrides({ ...overrides, partOrder: order });
  };

  const updatePartMeta = (
    partId: PdfPartId,
    patch: Partial<{ label: string; title: string; subtitle: string; accentHex: string }>
  ) => {
    persistOverrides({
      ...overrides,
      partOverrides: {
        ...(overrides.partOverrides || {}),
        [partId]: {
          ...(overrides.partOverrides?.[partId] || {}),
          ...patch,
        },
      },
    });
  };

  const resetPartMeta = (partId: PdfPartId) => {
    soundEngine.playClickSound();
    const nextOv = { ...(overrides.partOverrides || {}) };
    delete nextOv[partId];
    persistOverrides({ ...overrides, partOverrides: nextOv });
  };

  const toggleItemEnabled = (itemId: string) => {
    soundEngine.playClickSound();
    const set = new Set<string>(overrides.disabledItemIds || []);
    if (set.has(itemId)) set.delete(itemId);
    else set.add(itemId);
    persistOverrides({ ...overrides, disabledItemIds: Array.from(set) });
  };

  const updateItemOverride = (item: PdfSheetItem, patch: PdfItemOverride) => {
    const existing = overrides.itemOverrides?.[item.id] || {};
    persistOverrides({
      ...overrides,
      itemOverrides: {
        ...(overrides.itemOverrides || {}),
        [item.id]: {
          ...existing,
          ...patch,
        },
      },
    });
  };

  const resetItem = (itemId: string) => {
    soundEngine.playClickSound();
    const nextItemOv = { ...(overrides.itemOverrides || {}) };
    delete nextItemOv[itemId];
    const nextDisabled = (overrides.disabledItemIds || []).filter((id) => id !== itemId);
    persistOverrides({
      ...overrides,
      itemOverrides: nextItemOv,
      disabledItemIds: nextDisabled,
    });
  };

  const addCustomSheet = (partId: PdfPartId) => {
    soundEngine.playClickSound();
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem: PdfSheetItem = {
      id,
      partId,
      code: isEn ? 'CUSTOM' : 'PERSO',
      title: isEn ? 'New Custom Sheet' : 'Nouvelle Fiche Personnalisée',
      subtitle: isEn ? 'Added in PDF Studio' : 'Ajoutée dans l’Atelier PDF',
      blocks: [
        {
          type: 'paragraph',
          text: isEn
            ? 'Write your custom astronomy notes, observations, or research summary here.'
            : 'Écrivez ici vos notes d’astronomie, observations personnelles ou synthèse de recherche.',
          size: 9.2,
        },
        {
          type: 'bullets',
          title: isEn ? 'Key Points' : 'Points Clés',
          items: [
            isEn ? 'First observation or fact' : 'Première observation ou donnée importante',
          ],
          accentHex: '#0284c7',
        },
      ],
      isCustom: true,
      countInMetrics: true,
    };
    persistOverrides({
      ...overrides,
      customItems: [...(overrides.customItems || []), newItem],
    });
    setExpandedParts((prev) => ({ ...prev, [partId]: true }));
    setEditorTarget({ kind: 'item', partId, itemId: id });
    setMode('edit');
  };

  const deleteCustomSheet = (itemId: string, partId: PdfPartId) => {
    soundEngine.playClickSound();
    const nextCustom = (overrides.customItems || []).filter((c) => c.id !== itemId);
    const nextOv = { ...(overrides.itemOverrides || {}) };
    delete nextOv[itemId];
    const nextDisabled = (overrides.disabledItemIds || []).filter((id) => id !== itemId);
    persistOverrides({
      ...overrides,
      customItems: nextCustom,
      itemOverrides: nextOv,
      disabledItemIds: nextDisabled,
    });
    setEditorTarget({ kind: 'part', partId });
  };

  const handleResetAll = () => {
    soundEngine.playClickSound();
    clearPdfOverrides(isEn);
    setOverrides({});
    setConfirmResetAll(false);
    setPreviewStale(true);
    setEditorTarget({ kind: 'cover' });
  };

  const jumpToEditItem = (partId: PdfPartId, itemId: string) => {
    soundEngine.playClickSound();
    setExpandedParts((prev) => ({ ...prev, [partId]: true }));
    setEditorTarget({ kind: 'item', partId, itemId });
    setMode('edit');
  };

  const scrollToPartInReader = (partId: PdfPartId | 'cover') => {
    soundEngine.playClickSound();
    if (readerPartFilter !== 'all' && partId !== 'cover') {
      setReaderPartFilter('all');
    }
    window.setTimeout(() => {
      const el = document.getElementById(`pdf-studio-anchor-${partId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const compilePercent =
    compileProgress && compileProgress.total > 0
      ? Math.min(100, Math.round((compileProgress.done / compileProgress.total) * 100))
      : 0;

  // Filtered parts for reader mode
  const readerParts = useMemo(() => {
    if (!merged) return [];
    const q = readerSearch.trim().toLowerCase();
    return merged.parts
      .filter((p) => !merged.disabledPartSet.has(p.id))
      .filter((p) => readerPartFilter === 'all' || p.id === readerPartFilter)
      .map((p) => {
        const visibleItems = p.items.filter((i) => !merged.disabledItemSet.has(i.id));
        if (!q) return { ...p, items: visibleItems };
        const matched = visibleItems.filter((item) => {
          const textPool = [
            item.code,
            item.title,
            item.subtitle || '',
            item.personalNote || '',
            ...item.blocks.map((b) => {
              if (b.type === 'paragraph') return b.text;
              if (b.type === 'bullets') return `${b.title} ${b.items.join(' ')}`;
              if (b.type === 'metrics') return b.items.map((m) => `${m.label} ${m.value}`).join(' ');
              if (b.type === 'table') return `${b.headers.join(' ')} ${b.rows.flat().join(' ')}`;
              return '';
            }),
          ]
            .join(' ')
            .toLowerCase();
          return textPool.includes(q);
        });
        return { ...p, items: matched };
      })
      .filter((p) => p.items.length > 0);
  }, [merged, readerSearch, readerPartFilter]);

  const selectedPartObj = useMemo(() => {
    if (!merged || editorTarget.kind === 'cover') return null;
    return merged.parts.find((p) => p.id === editorTarget.partId) || null;
  }, [merged, editorTarget]);

  const selectedItemObj = useMemo(() => {
    if (!merged || editorTarget.kind !== 'item') return null;
    const part = merged.parts.find((p) => p.id === editorTarget.partId);
    return part?.items.find((i) => i.id === editorTarget.itemId) || null;
  }, [merged, editorTarget]);

  // Helper to render any PDF block cleanly inside the A4 HTML preview
  const renderPreviewBlock = (block: PdfBlock, idx: number) => {
    if (block.type === 'image') {
      if (!merged?.cover.includeImages) return null;
      const cached = block.bodyId ? getCachedNasaBodyImage(block.bodyId) : null;
      const src = cached?.imageUrl || block.localSrc;
      if (!src) {
        return (
          <div
            key={idx}
            className="my-2.5 flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-[11px] text-slate-500"
          >
            <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{block.caption}</span>
          </div>
        );
      }
      return (
        <figure key={idx} className="my-3 flex flex-col items-center">
          <div className="p-1 bg-slate-950 border border-slate-300 rounded shadow-sm max-w-[340px]">
            <img
              src={src}
              alt={block.caption}
              className="max-h-48 w-auto object-contain rounded-[2px] mx-auto"
              loading="lazy"
            />
          </div>
          <figcaption className="mt-1 text-[10px] text-slate-500 text-center max-w-md">
            {cached?.title ? `${cached.title} — ${cached.center}` : block.caption}
          </figcaption>
        </figure>
      );
    }

    if (block.type === 'paragraph') {
      return (
        <p
          key={idx}
          className="text-[12.5px] leading-relaxed text-slate-700 whitespace-pre-line my-2"
        >
          {block.text}
        </p>
      );
    }

    if (block.type === 'metrics') {
      return (
        <div
          key={idx}
          className="grid gap-2 my-3"
          style={{
            gridTemplateColumns: `repeat(${Math.min(4, Math.max(2, block.columns))}, minmax(0, 1fr))`,
          }}
        >
          {block.items.map((m, mi) => (
            <div
              key={mi}
              className="rounded-md bg-slate-50 px-2.5 py-2 border"
              style={{ borderColor: m.accentHex || '#cbd5e1' }}
            >
              <div className="text-[9px] uppercase tracking-wider text-slate-500 truncate">
                {m.label}
              </div>
              <div className="text-[12px] font-bold text-slate-900 mt-0.5 leading-tight">
                {m.value}
                {m.unit ? <span className="font-normal text-slate-600"> {m.unit}</span> : null}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (block.type === 'bullets') {
      return (
        <div key={idx} className="my-2.5">
          <div className="text-[12px] font-bold text-slate-900 mb-1">{block.title}</div>
          <ol className="space-y-1 pl-0 list-none">
            {block.items.map((item, li) => (
              <li key={li} className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-700">
                <span
                  className="font-mono text-[10px] font-bold shrink-0 mt-0.5"
                  style={{ color: block.accentHex }}
                >
                  {String(li + 1).padStart(2, '0')}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    }

    if (block.type === 'table') {
      return (
        <div key={idx} className="my-3 overflow-x-auto rounded border border-slate-300">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-900 text-white">
                {block.headers.map((h, hi) => (
                  <th key={hi} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-2.5 py-1.5 border-t border-slate-200 align-top ${
                        ci === 0 ? 'font-semibold text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (block.type === 'chart') {
      return (
        <div key={idx} className="my-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-4 text-[11px] font-bold mb-2">
            <span className="inline-flex items-center gap-1.5" style={{ color: block.colorAHex }}>
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: block.colorAHex }} />
              {block.labelA}
            </span>
            <span className="inline-flex items-center gap-1.5" style={{ color: block.colorBHex }}>
              <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: block.colorBHex }} />
              {block.labelB}
            </span>
          </div>
          <div className="space-y-2">
            {block.bars.map((bar, bi) => (
              <div key={bi} className="grid grid-cols-[110px_1fr_130px] items-center gap-2 text-[10.5px]">
                <span className="font-semibold text-slate-800 truncate">{bar.metricLabel}</span>
                <div className="space-y-1">
                  <div className="h-2 rounded-xs bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-xs"
                      style={{
                        width: `${Math.max(2, Math.min(100, bar.pctA))}%`,
                        backgroundColor: block.colorAHex,
                      }}
                    />
                  </div>
                  <div className="h-2 rounded-xs bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-xs"
                      style={{
                        width: `${Math.max(2, Math.min(100, bar.pctB))}%`,
                        backgroundColor: block.colorBHex,
                      }}
                    />
                  </div>
                </div>
                <div className="font-mono text-[9.5px] leading-tight">
                  <div style={{ color: block.colorAHex }}>{bar.valALabel}</div>
                  <div style={{ color: block.colorBHex }}>{bar.valBLabel}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  // --- Shared theme classes ---
  const shellBg = isLight ? 'bg-slate-100 text-slate-900' : 'bg-[#050814] text-slate-100';
  const barBg = isLight
    ? 'bg-white/90 border-slate-200 text-slate-900'
    : 'bg-slate-950/90 border-slate-800/90 text-slate-100';
  const panelBg = isLight
    ? 'bg-white border-slate-200'
    : 'bg-slate-900/75 border-slate-800/90';
  const inputCls = isLight
    ? 'w-full rounded-lg bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500'
    : 'w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400';

  if (loadingBase) {
    return (
      <div className={`min-h-screen w-full flex flex-col items-center justify-center p-6 ${shellBg}`}>
        <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
        <p className="font-orbitron text-sm font-bold tracking-wide">
          {isEn
            ? 'Loading the complete unabridged PDF encyclopedia...'
            : 'Chargement de l’encyclopédie PDF intégrale...'}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          {isEn
            ? 'Preparing all 6 parts and every editable sheet.'
            : 'Préparation des 6 parties et de toutes les fiches éditables.'}
        </p>
      </div>
    );
  }

  if (loadError || !merged) {
    return (
      <div className={`min-h-screen w-full flex flex-col items-center justify-center p-6 ${shellBg}`}>
        <AlertCircle className="w-10 h-10 text-rose-400 mb-3" />
        <p className="text-sm font-semibold mb-4">{loadError || 'Erreur de chargement'}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-orbitron font-bold cursor-pointer"
        >
          {isEn ? 'Back to Menu' : 'Retour au Menu'}
        </button>
      </div>
    );
  }

  return (
    <div className={`w-full flex-1 flex flex-col min-h-screen ${shellBg}`}>
      {/* TOP STICKY BAR */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl px-4 py-3 ${barBg}`}>
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onBack();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold transition-colors cursor-pointer shrink-0 ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Menu' : 'Menu'}</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-orbitron font-black truncate">
                  {isEn ? 'Complete PDF Studio' : 'Atelier PDF Intégral'}
                </h1>
                {saveFlash && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 shrink-0">
                    <Save className="w-3 h-3" />
                    {isEn ? 'Saved' : 'Enregistré'}
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                {activeStats.parts} {isEn ? 'parts' : 'parties'} · {activeStats.items}{' '}
                {isEn ? 'included sheets' : 'fiches incluses'}
                {activeStats.hiddenItems > 0
                  ? ` · ${activeStats.hiddenItems} ${isEn ? 'hidden' : 'masquées'}`
                  : ''}
                {overrideCount > 0
                  ? ` · ${overrideCount} ${isEn ? 'edit(s)' : 'modif(s)'}`
                  : ''}
              </p>
            </div>
          </div>

          {/* Center: Mode Switcher */}
          <div
            className={`inline-flex items-center p-1 rounded-xl border ${
              isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900/90 border-slate-700/80'
            }`}
          >
            {[
              {
                id: 'read' as StudioMode,
                label: isEn ? 'Read Sheets' : 'Lire le PDF',
                icon: BookOpen,
              },
              {
                id: 'edit' as StudioMode,
                label: isEn ? 'Edit Content' : 'Modifier',
                icon: Edit3,
              },
              {
                id: 'native-pdf' as StudioMode,
                label: isEn ? 'Live PDF Viewer' : 'Aperçu PDF réel',
                icon: FileText,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setMode(tab.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Download CTA */}
          <div className="flex items-center gap-2">
            {overrideCount > 0 && !confirmResetAll && (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                  isLight
                    ? 'border-slate-300 text-slate-600 hover:bg-slate-100'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
                title={isEn ? 'Reset all edits' : 'Réinitialiser toutes les modifications'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reset' : 'Réinitialiser'}</span>
              </button>
            )}
            {confirmResetAll && (
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-xl border border-amber-500/60 bg-amber-500/15 text-[11px]">
                <span className="text-amber-300 font-semibold">
                  {isEn ? 'Reset all?' : 'Tout réinitialiser ?'}
                </span>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold cursor-pointer"
                >
                  {isEn ? 'Yes' : 'Oui'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="px-1.5 py-0.5 rounded bg-slate-700 text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isCompiling || activeStats.items === 0}
              onClick={() => void handleDownloadPdf()}
              className={`relative overflow-hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-orbitron font-bold tracking-wide transition-all cursor-pointer shadow-lg whitespace-nowrap disabled:opacity-60 disabled:cursor-wait ${
                downloadDone
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white'
              }`}
            >
              {isCompiling && (
                <span
                  className="absolute inset-y-0 left-0 bg-white/25 transition-all duration-150 pointer-events-none"
                  style={{ width: `${compilePercent}%` }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {isCompiling ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>
                      {compileProgress?.done ?? 0}/{compileProgress?.total ?? 0}
                    </span>
                  </>
                ) : downloadDone ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Downloaded!' : 'Téléchargé !'}</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Download PDF' : 'Télécharger le PDF'}</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        {compileError && (
          <div className="max-w-[1600px] mx-auto mt-2 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between">
            <span>{compileError}</span>
            <button type="button" onClick={() => setCompileError(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* MODE 1 — LIRE LE PDF INTÉGRAL (A4 INTERACTIVE READER)               */}
      {/* =================================================================== */}
      {mode === 'read' && (
        <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto gap-4 p-4">
          {/* Left TOC Sidebar */}
          <aside className={`lg:w-72 shrink-0 rounded-2xl border p-3.5 h-fit lg:sticky lg:top-20 ${panelBg}`}>
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={readerSearch}
                onChange={(e) => setReaderSearch(e.target.value)}
                placeholder={isEn ? 'Search inside the PDF...' : 'Rechercher dans le PDF...'}
                className={`${inputCls} pl-8`}
              />
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-700/40">
              <span className="text-[11px] font-mono text-slate-400">
                {isEn ? 'Page zoom' : 'Zoom page'}
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setReaderZoom((z) => Math.max(70, z - 15))}
                  className="p-1 rounded border border-slate-600/50 hover:bg-slate-700/30 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono w-10 text-center">{readerZoom}%</span>
                <button
                  type="button"
                  onClick={() => setReaderZoom((z) => Math.min(130, z + 15))}
                  className="p-1 rounded border border-slate-600/50 hover:bg-slate-700/30 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setReaderPartFilter('all');
                  scrollToPartInReader('cover');
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  readerPartFilter === 'all'
                    ? isLight
                      ? 'bg-cyan-50 text-cyan-800 border border-cyan-300'
                      : 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/40'
                    : 'hover:bg-slate-500/10'
                }`}
              >
                <span>{isEn ? 'Cover & All Parts' : 'Couverture & Toutes'}</span>
                <span className="font-mono text-[10px] opacity-80">{activeStats.items}</span>
              </button>

              {merged.parts.map((part) => {
                const disabled = merged.disabledPartSet.has(part.id);
                const visibleCount = part.items.filter(
                  (i) => !merged.disabledItemSet.has(i.id)
                ).length;
                return (
                  <button
                    key={part.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setReaderPartFilter(part.id);
                      scrollToPartInReader(part.id);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      readerPartFilter === part.id
                        ? isLight
                          ? 'bg-slate-200 text-slate-900 font-bold'
                          : 'bg-slate-800 text-white font-bold'
                        : 'hover:bg-slate-500/10'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: part.accentHex }}
                    />
                    <span className="truncate flex-1">{part.title}</span>
                    <span className="font-mono text-[10px] opacity-70">{visibleCount}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setMode('edit');
              }}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-xs font-orbitron font-bold cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Edit This PDF' : 'Modifier ce PDF'}</span>
            </button>
          </aside>

          {/* Main A4 Sheet Stream */}
          <div ref={readerScrollRef} className="flex-1 min-w-0 flex flex-col items-center gap-5 pb-12">
            {/* Cover A4 Card */}
            {readerPartFilter === 'all' && !readerSearch.trim() && (
              <article
                id="pdf-studio-anchor-cover"
                className="w-full bg-white text-slate-900 rounded-md shadow-2xl border border-slate-300 overflow-hidden transition-all"
                style={{ maxWidth: `${Math.round(820 * (readerZoom / 100))}px` }}
              >
                <div className="bg-[#0a1224] text-white px-7 py-6 border-b-4" style={{ borderColor: merged.cover.accentHex }}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div
                        className="text-[11px] font-bold tracking-widest uppercase"
                        style={{ color: merged.cover.accentHex }}
                      >
                        OBSERVATOIRE ASTRO-MA
                      </div>
                      <div className="text-[10px] font-mono text-slate-300 uppercase mt-0.5">
                        {merged.cover.category}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black mt-2 leading-tight">
                        {merged.cover.title}
                      </h2>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10.5px] font-mono text-slate-300">
                        {merged.cover.generatedLabel}
                      </div>
                      {merged.cover.authorLabel && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {merged.cover.authorLabel}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditorTarget({ kind: 'cover' });
                          setMode('edit');
                        }}
                        className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-cyan-200 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isEn ? 'Edit cover' : 'Modifier couverture'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-7">
                  <p className="text-[13px] leading-relaxed text-slate-700 mb-5">
                    {merged.cover.introText}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
                    {merged.parts
                      .filter((p) => !merged.disabledPartSet.has(p.id))
                      .slice(0, 4)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="rounded-md bg-slate-50 p-3 border"
                          style={{ borderColor: p.accentHex }}
                        >
                          <div className="text-[9.5px] uppercase tracking-wider text-slate-500 truncate">
                            {p.title}
                          </div>
                          <div className="text-base font-black text-slate-900 mt-0.5">
                            {p.items.filter(
                              (i) => !merged.disabledItemSet.has(i.id) && i.countInMetrics !== false
                            ).length || p.items.length}{' '}
                            <span className="text-[10px] font-normal text-slate-500">
                              {isEn ? 'sheets' : 'fiches'}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>

                  <div className="border-l-4 pl-2.5 mb-2" style={{ borderColor: merged.cover.accentHex }}>
                    <h3 className="text-sm font-bold text-slate-900">
                      {isEn ? 'Table of Contents' : 'Sommaire de cette Édition'}
                    </h3>
                  </div>
                  <div className="overflow-x-auto rounded border border-slate-300">
                    <table className="w-full text-left border-collapse text-[11.5px]">
                      <thead>
                        <tr className="bg-slate-900 text-white">
                          <th className="px-3 py-2">{isEn ? 'Part' : 'Partie'}</th>
                          <th className="px-3 py-2">{isEn ? 'Section' : 'Section'}</th>
                          <th className="px-3 py-2">{isEn ? 'Summary' : 'Contenu'}</th>
                          <th className="px-3 py-2 text-right">{isEn ? 'Sheets' : 'Fiches'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {merged.parts
                          .filter((p) => !merged.disabledPartSet.has(p.id))
                          .map((p, idx) => (
                            <tr
                              key={p.id}
                              onClick={() => scrollToPartInReader(p.id)}
                              className={`cursor-pointer hover:bg-cyan-50 ${
                                idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                              }`}
                            >
                              <td className="px-3 py-2 font-bold text-slate-900 whitespace-nowrap">
                                {idx + 1} / {activeStats.parts}
                              </td>
                              <td className="px-3 py-2 font-semibold text-slate-800">{p.title}</td>
                              <td className="px-3 py-2 text-slate-600">{p.subtitle}</td>
                              <td className="px-3 py-2 text-right font-mono text-slate-700">
                                {p.items.filter((i) => !merged.disabledItemSet.has(i.id)).length}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </article>
            )}

            {/* Parts & Sheets */}
            {readerParts.map((part, pIdx) => (
              <section
                key={part.id}
                id={`pdf-studio-anchor-${part.id}`}
                className="w-full space-y-4"
                style={{ maxWidth: `${Math.round(820 * (readerZoom / 100))}px` }}
              >
                {/* Part Divider Banner */}
                <div
                  className="rounded-md bg-[#0c1428] text-white p-5 shadow-xl border border-slate-700 flex flex-wrap items-center justify-between gap-3"
                  style={{ borderLeftWidth: 6, borderLeftColor: part.accentHex }}
                >
                  <div>
                    <div
                      className="text-[10px] font-bold tracking-widest uppercase"
                      style={{ color: part.accentHex }}
                    >
                      {isEn ? 'Part' : 'Partie'} {pIdx + 1} · {part.label}
                    </div>
                    <h2 className="text-lg font-black mt-0.5">{part.title}</h2>
                    <p className="text-xs text-slate-300 mt-1 max-w-2xl">{part.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditorTarget({ kind: 'part', partId: part.id });
                      setMode('edit');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Edit part' : 'Modifier partie'}</span>
                  </button>
                </div>

                {/* Individual A4 Sheet Cards */}
                {part.items.map((item) => {
                  const isEdited = Boolean(overrides.itemOverrides?.[item.id]);
                  return (
                    <article
                      key={item.id}
                      className="bg-white text-slate-900 rounded-md shadow-xl border border-slate-300 p-6 sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-3 pb-2.5 mb-3 border-b border-slate-200">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="w-1.5 self-stretch rounded-full shrink-0"
                            style={{ backgroundColor: part.accentHex }}
                          />
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                              {item.code ? `${item.code} ` : ''}
                              {item.title}
                            </h3>
                            {item.subtitle && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.subtitle}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isEdited && (
                            <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              {isEn ? 'Edited' : 'Modifiée'}
                            </span>
                          )}
                          {item.isCustom && (
                            <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 border border-cyan-300">
                              {isEn ? 'Custom' : 'Perso'}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => jumpToEditItem(part.id, item.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[10.5px] font-semibold text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>{isEn ? 'Edit' : 'Modifier'}</span>
                          </button>
                        </div>
                      </div>

                      {item.blocks.map((block, bIdx) => renderPreviewBlock(block, bIdx))}

                      {item.personalNote && item.personalNote.trim() && (
                        <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase mb-1">
                            <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                            <span>{isEn ? 'Personal Note' : 'Note personnelle'}</span>
                          </div>
                          <p className="text-[12px] whitespace-pre-line">{item.personalNote}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            ))}

            {readerParts.length === 0 && (
              <div className={`rounded-2xl border p-8 text-center ${panelBg}`}>
                <p className="text-sm font-semibold">
                  {isEn
                    ? 'No matching sheets found.'
                    : 'Aucune fiche ne correspond à votre recherche.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 2 — ÉDITEUR COMPLET DU PDF                                    */}
      {/* =================================================================== */}
      {mode === 'edit' && (
        <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto gap-4 p-4">
          {/* Left Structure & Sheets Navigator */}
          <aside
            className={`lg:w-80 shrink-0 rounded-2xl border p-3 flex flex-col gap-3 lg:h-[calc(100vh-96px)] lg:sticky lg:top-20 ${panelBg}`}
          >
            {/* Cover button */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setEditorTarget({ kind: 'cover' });
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-orbitron font-bold flex items-center gap-2 cursor-pointer ${
                editorTarget.kind === 'cover'
                  ? 'bg-cyan-600 text-white border-cyan-400'
                  : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                  : 'bg-slate-950/60 border-slate-700 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{isEn ? 'Cover Page & Settings' : 'Page de garde & Réglages'}</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={editorSearch}
                onChange={(e) => setEditorSearch(e.target.value)}
                placeholder={isEn ? 'Filter sheets...' : 'Filtrer les fiches...'}
                className={`${inputCls} pl-8`}
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2">
              {merged.parts.map((part, pIdx) => {
                const isPartDisabled = merged.disabledPartSet.has(part.id);
                const q = editorSearch.trim().toLowerCase();
                const filteredItems = q
                  ? part.items.filter(
                      (i) =>
                        i.title.toLowerCase().includes(q) ||
                        i.code.toLowerCase().includes(q)
                    )
                  : part.items;
                const isOpen = Boolean(q) || Boolean(expandedParts[part.id]);

                return (
                  <div
                    key={part.id}
                    className={`rounded-xl border overflow-hidden ${
                      isLight ? 'border-slate-200 bg-slate-50/70' : 'border-slate-800 bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-center gap-1 px-2 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedParts((prev) => ({ ...prev, [part.id]: !isOpen }))
                        }
                        className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: part.accentHex }}
                        />
                        <span
                          className={`text-[11px] font-bold truncate ${
                            isPartDisabled ? 'line-through opacity-50' : ''
                          }`}
                        >
                          {pIdx + 1}. {part.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => movePart(part.id, -1)}
                        disabled={pIdx === 0}
                        className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30 cursor-pointer"
                        title={isEn ? 'Move up' : 'Monter'}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePart(part.id, 1)}
                        disabled={pIdx === merged.parts.length - 1}
                        className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30 cursor-pointer"
                        title={isEn ? 'Move down' : 'Descendre'}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePartEnabled(part.id)}
                        className="p-1 rounded hover:bg-slate-500/20 cursor-pointer"
                        title={
                          isPartDisabled
                            ? isEn
                              ? 'Include part'
                              : 'Inclure la partie'
                            : isEn
                            ? 'Hide part'
                            : 'Masquer la partie'
                        }
                      >
                        {isPartDisabled ? (
                          <EyeOff className="w-3 h-3 text-slate-400" />
                        ) : (
                          <Eye className="w-3 h-3 text-emerald-400" />
                        )}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="border-t border-slate-700/30 px-1.5 py-1.5 space-y-0.5 max-h-60 overflow-y-auto">
                        <div className="flex items-center justify-between gap-1 px-1.5 pb-1">
                          <button
                            type="button"
                            onClick={() => setEditorTarget({ kind: 'part', partId: part.id })}
                            className="text-[10px] font-semibold text-cyan-400 hover:underline cursor-pointer"
                          >
                            {isEn ? 'Edit part header' : 'Modifier titre partie'}
                          </button>
                          <button
                            type="button"
                            onClick={() => addCustomSheet(part.id)}
                            className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-400 hover:underline cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{isEn ? 'Add sheet' : 'Ajouter fiche'}</span>
                          </button>
                        </div>

                        {filteredItems.map((item) => {
                          const isSelected =
                            editorTarget.kind === 'item' && editorTarget.itemId === item.id;
                          const isHidden = merged.disabledItemSet.has(item.id);
                          const isModified = Boolean(overrides.itemOverrides?.[item.id]);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                soundEngine.playClickSound();
                                setEditorTarget({ kind: 'item', partId: part.id, itemId: item.id });
                              }}
                              className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer ${
                                isSelected
                                  ? 'bg-cyan-600/25 border border-cyan-400/60 text-cyan-200 font-semibold'
                                  : 'hover:bg-slate-500/15'
                              }`}
                            >
                              <span
                                className={`truncate flex-1 ${
                                  isHidden ? 'line-through opacity-50' : ''
                                }`}
                              >
                                {item.code ? `${item.code} ` : ''}
                                {item.title}
                              </span>
                              {isModified && (
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                              )}
                              {item.isCustom && (
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Live Editor Panel */}
          <main className={`flex-1 min-w-0 rounded-2xl border p-5 sm:p-6 space-y-5 ${panelBg}`}>
            {/* COVER EDITOR */}
            {editorTarget.kind === 'cover' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/40">
                  <div>
                    <h2 className="text-lg font-orbitron font-black">
                      {isEn ? 'Cover Page & PDF Settings' : 'Page de garde & Paramètres PDF'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isEn
                        ? 'Changes save automatically in your browser and apply to the downloaded PDF.'
                        : 'Les modifications sont sauvegardées automatiquement et appliquées au PDF téléchargé.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('read')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/50 text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{isEn ? 'View Result' : 'Voir l’aperçu'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Document Title' : 'Titre du PDF'}
                    </label>
                    <input
                      type="text"
                      value={merged.cover.title}
                      onChange={(e) => updateCoverField('title', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Output File Name' : 'Nom du fichier PDF'}
                    </label>
                    <input
                      type="text"
                      value={merged.cover.filename}
                      onChange={(e) => updateCoverField('filename', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Subtitle / Category' : 'Sous-titre / Catégorie'}
                    </label>
                    <input
                      type="text"
                      value={merged.cover.category}
                      onChange={(e) => updateCoverField('category', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Author / Edition Label' : 'Auteur / Mention d’édition'}
                    </label>
                    <input
                      type="text"
                      value={merged.cover.authorLabel}
                      onChange={(e) => updateCoverField('authorLabel', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Date Label' : 'Libellé de date'}
                    </label>
                    <input
                      type="text"
                      value={merged.cover.generatedLabel}
                      onChange={(e) => updateCoverField('generatedLabel', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      {isEn ? 'Accent Color' : 'Couleur d’accentuation'}
                    </label>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {ACCENT_PALETTE.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => updateCoverField('accentHex', c.hex)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                            merged.cover.accentHex === c.hex
                              ? 'scale-110 border-white ring-2 ring-cyan-400'
                              : 'border-slate-500/40'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {isEn ? 'Cover Introduction Paragraph' : 'Texte d’introduction de la page de garde'}
                  </label>
                  <textarea
                    rows={4}
                    value={merged.cover.introText}
                    onChange={(e) => updateCoverField('introText', e.target.value)}
                    className={inputCls}
                  />
                </div>

                <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-700/50 bg-slate-500/5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={merged.cover.includeImages}
                    onChange={(e) => updateCoverField('includeImages', e.target.checked)}
                    className="w-4 h-4 accent-cyan-500"
                  />
                  <div>
                    <div className="text-xs font-bold">
                      {isEn
                        ? 'Embed NASA images, planetary visuals & astronaut portraits'
                        : 'Intégrer les photographies NASA, visuels planétaires et portraits d’astronautes'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isEn
                        ? 'Uncheck for a lighter, text-only PDF that generates even faster.'
                        : 'Décochez pour générer un PDF plus léger (texte uniquement), encore plus rapide.'}
                    </div>
                  </div>
                </label>

                <div className="pt-2">
                  <div className="flex items-center gap-2 text-xs font-orbitron font-bold mb-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>{isEn ? 'Included Parts Order' : 'Ordre et inclusion des 6 parties'}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {merged.parts.map((part, idx) => {
                      const disabled = merged.disabledPartSet.has(part.id);
                      return (
                        <div
                          key={part.id}
                          className={`flex items-center justify-between gap-2 p-3 rounded-xl border ${
                            disabled
                              ? 'opacity-50 border-slate-700/40'
                              : isLight
                              ? 'bg-slate-50 border-slate-300'
                              : 'bg-slate-950/60 border-slate-700/80'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: part.accentHex }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{part.title}</div>
                              <div className="text-[10px] font-mono text-slate-400">
                                {part.items.length} {isEn ? 'items' : 'éléments'}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => movePart(part.id, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => movePart(part.id, 1)}
                              disabled={idx === merged.parts.length - 1}
                              className="p-1 rounded hover:bg-slate-500/20 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => togglePartEnabled(part.id)}
                              className="p-1 rounded hover:bg-slate-500/20 cursor-pointer"
                            >
                              {disabled ? (
                                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* PART EDITOR */}
            {editorTarget.kind === 'part' && selectedPartObj && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/40">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: selectedPartObj.accentHex }}
                    />
                    <h2 className="text-lg font-orbitron font-black">{selectedPartObj.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePartEnabled(selectedPartObj.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        merged.disabledPartSet.has(selectedPartObj.id)
                          ? 'border-slate-600 text-slate-300'
                          : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {merged.disabledPartSet.has(selectedPartObj.id) ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Hidden' : 'Masquée'}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Included' : 'Incluse'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => addCustomSheet(selectedPartObj.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Add Sheet' : 'Ajouter une fiche'}</span>
                    </button>
                    {overrides.partOverrides?.[selectedPartObj.id] && (
                      <button
                        type="button"
                        onClick={() => resetPartMeta(selectedPartObj.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-600 text-xs cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Reset' : 'Réinitialiser'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      {isEn ? 'Part Label' : 'Étiquette'}
                    </label>
                    <input
                      type="text"
                      value={selectedPartObj.label}
                      onChange={(e) =>
                        updatePartMeta(selectedPartObj.id, { label: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      {isEn ? 'Accent Color' : 'Couleur de section'}
                    </label>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {ACCENT_PALETTE.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() =>
                            updatePartMeta(selectedPartObj.id, { accentHex: c.hex })
                          }
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            selectedPartObj.accentHex === c.hex
                              ? 'scale-110 border-white ring-2 ring-cyan-400'
                              : 'border-slate-500/40'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    {isEn ? 'Part Title' : 'Titre de la partie'}
                  </label>
                  <input
                    type="text"
                    value={selectedPartObj.title}
                    onChange={(e) =>
                      updatePartMeta(selectedPartObj.id, { title: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    {isEn ? 'Part Subtitle' : 'Description / sous-titre'}
                  </label>
                  <textarea
                    rows={3}
                    value={selectedPartObj.subtitle}
                    onChange={(e) =>
                      updatePartMeta(selectedPartObj.id, { subtitle: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {/* INDIVIDUAL SHEET EDITOR */}
            {editorTarget.kind === 'item' && selectedItemObj && selectedPartObj && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/40">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                      {selectedPartObj.title} · {selectedItemObj.code}
                    </div>
                    <h2 className="text-base sm:text-lg font-orbitron font-black truncate">
                      {selectedItemObj.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleItemEnabled(selectedItemObj.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        merged.disabledItemSet.has(selectedItemObj.id)
                          ? 'border-slate-600 text-slate-300'
                          : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {merged.disabledItemSet.has(selectedItemObj.id) ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Excluded' : 'Masquée'}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Included' : 'Incluse'}</span>
                        </>
                      )}
                    </button>

                    {selectedItemObj.isCustom ? (
                      <button
                        type="button"
                        onClick={() =>
                          deleteCustomSheet(selectedItemObj.id, selectedPartObj.id)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/20 border border-rose-500/50 text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Delete' : 'Supprimer'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resetItem(selectedItemObj.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-600 text-xs cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Reset sheet' : 'Réinitialiser'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      {isEn ? 'Sheet Title' : 'Titre de la fiche'}
                    </label>
                    <input
                      type="text"
                      value={selectedItemObj.title}
                      onChange={(e) =>
                        updateItemOverride(selectedItemObj, { title: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                      {isEn ? 'Subtitle' : 'Sous-titre'}
                    </label>
                    <input
                      type="text"
                      value={selectedItemObj.subtitle || ''}
                      onChange={(e) =>
                        updateItemOverride(selectedItemObj, { subtitle: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Editable Blocks */}
                <div className="space-y-4">
                  {selectedItemObj.blocks.map((block, bIdx) => {
                    const replaceBlock = (nextBlock: PdfBlock) => {
                      const nextBlocks = [...selectedItemObj.blocks];
                      nextBlocks[bIdx] = nextBlock;
                      updateItemOverride(selectedItemObj, { blocks: nextBlocks });
                    };
                    const removeBlock = () => {
                      const nextBlocks = selectedItemObj.blocks.filter((_, idx) => idx !== bIdx);
                      updateItemOverride(selectedItemObj, { blocks: nextBlocks });
                    };

                    if (block.type === 'paragraph') {
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-xl border ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10.5px] font-bold uppercase text-slate-400">
                              {isEn ? `Paragraph ${bIdx + 1}` : `Paragraphe ${bIdx + 1}`}
                            </span>
                            <button
                              type="button"
                              onClick={removeBlock}
                              className="text-slate-400 hover:text-rose-400 cursor-pointer"
                              title={isEn ? 'Remove block' : 'Retirer ce bloc'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={Math.min(7, Math.max(2, Math.ceil(block.text.length / 95)))}
                            value={block.text}
                            onChange={(e) => replaceBlock({ ...block, text: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      );
                    }

                    if (block.type === 'bullets') {
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-xl border space-y-2 ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={block.title}
                              onChange={(e) => replaceBlock({ ...block, title: e.target.value })}
                              className={`${inputCls} font-bold`}
                            />
                            <button
                              type="button"
                              onClick={removeBlock}
                              className="text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {block.items.map((bullet, li) => (
                              <div key={li} className="flex items-center gap-1.5">
                                <span className="text-[10px] font-mono text-slate-400 w-5 shrink-0">
                                  {li + 1}.
                                </span>
                                <input
                                  type="text"
                                  value={bullet}
                                  onChange={(e) => {
                                    const nextItems = [...block.items];
                                    nextItems[li] = e.target.value;
                                    replaceBlock({ ...block, items: nextItems });
                                  }}
                                  className={inputCls}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextItems = block.items.filter((_, idx) => idx !== li);
                                    replaceBlock({ ...block, items: nextItems });
                                  }}
                                  className="text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              replaceBlock({ ...block, items: [...block.items, ''] })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:underline cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{isEn ? 'Add line' : 'Ajouter une ligne'}</span>
                          </button>
                        </div>
                      );
                    }

                    if (block.type === 'table') {
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-xl border ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="text-[10.5px] font-bold uppercase text-slate-400 mb-2">
                            {isEn ? 'Editable Table' : 'Tableau éditable'}
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-[11px] border-collapse">
                              <thead>
                                <tr>
                                  {block.headers.map((h, hi) => (
                                    <th key={hi} className="text-left pb-1 pr-1.5 text-slate-400 font-semibold">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {block.rows.map((row, ri) => (
                                  <tr key={ri}>
                                    {row.map((cell, ci) => (
                                      <td key={ci} className="pb-1 pr-1.5">
                                        <input
                                          type="text"
                                          value={cell}
                                          onChange={(e) => {
                                            const nextRows = block.rows.map((r) => [...r]);
                                            nextRows[ri][ci] = e.target.value;
                                            replaceBlock({ ...block, rows: nextRows });
                                          }}
                                          className={`${inputCls} py-1 px-2 text-[11px]`}
                                        />
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    }

                    if (block.type === 'metrics') {
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-xl border ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <div className="text-[10.5px] font-bold uppercase text-slate-400 mb-2">
                            {isEn ? 'Key Metrics' : 'Indicateurs clés'}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {block.items.map((m, mi) => (
                              <div key={mi} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={m.label}
                                  onChange={(e) => {
                                    const nextItems = block.items.map((x) => ({ ...x }));
                                    nextItems[mi].label = e.target.value;
                                    replaceBlock({ ...block, items: nextItems });
                                  }}
                                  className={`${inputCls} py-1 px-2 text-[11px]`}
                                />
                                <input
                                  type="text"
                                  value={m.value}
                                  onChange={(e) => {
                                    const nextItems = block.items.map((x) => ({ ...x }));
                                    nextItems[mi].value = e.target.value;
                                    replaceBlock({ ...block, items: nextItems });
                                  }}
                                  className={`${inputCls} py-1 px-2 text-[11px] font-bold`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    if (block.type === 'image') {
                      return (
                        <div
                          key={bIdx}
                          className={`p-3 rounded-xl border flex flex-wrap items-center gap-3 ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                          }`}
                        >
                          <ImageIcon className="w-5 h-5 text-cyan-400 shrink-0" />
                          <div className="flex-1 min-w-[200px]">
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-0.5">
                              {isEn ? 'Image Caption' : 'Légende de l’image'}
                            </label>
                            <input
                              type="text"
                              value={block.caption}
                              onChange={(e) => replaceBlock({ ...block, caption: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={removeBlock}
                            className="text-slate-400 hover:text-rose-400 cursor-pointer"
                            title={isEn ? 'Remove image' : 'Retirer l’image'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>

                {/* Add new paragraph / personal note */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      updateItemOverride(selectedItemObj, {
                        blocks: [
                          ...selectedItemObj.blocks,
                          {
                            type: 'paragraph',
                            text: isEn ? 'New paragraph...' : 'Nouveau paragraphe...',
                            size: 9.2,
                          },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add paragraph' : 'Ajouter un paragraphe'}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-300 mb-1.5">
                    <StickyNote className="w-3.5 h-3.5" />
                    <span>
                      {isEn
                        ? 'Personal Note (appended to this sheet in the PDF)'
                        : 'Note personnelle (ajoutée à la fin de cette fiche dans le PDF)'}
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    value={selectedItemObj.personalNote || ''}
                    onChange={(e) =>
                      updateItemOverride(selectedItemObj, { personalNote: e.target.value })
                    }
                    placeholder={
                      isEn
                        ? 'Optional observation, reminder or annotation...'
                        : 'Observation, remarque ou annotation facultative...'
                    }
                    className={inputCls}
                  />
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 3 — APERÇU PDF RÉEL (NATIVE PDF VIEWER IFRAME)                 */}
      {/* =================================================================== */}
      {mode === 'native-pdf' && (
        <div className="flex-1 flex flex-col max-w-[1600px] w-full mx-auto p-4 gap-3">
          <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${panelBg}`}>
            <div>
              <h2 className="text-sm sm:text-base font-orbitron font-black">
                {isEn ? 'Compiled PDF Document Viewer' : 'Visionneuse du Document PDF Généré'}
              </h2>
              {previewMeta ? (
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {previewMeta.filename} · {previewMeta.pageCount} pages ·{' '}
                  {(previewMeta.sizeBytes / (1024 * 1024)).toFixed(2)} Mo ·{' '}
                  {isEn ? 'Built at' : 'Généré à'} {previewMeta.builtAt}
                  {previewStale && (
                    <span className="ml-2 text-amber-400 font-bold">
                      ({isEn ? 'edits pending — refresh' : 'modifications en attente — actualiser'})
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-0.5">
                  {isEn
                    ? 'Generate the live PDF to inspect the exact final pages before downloading.'
                    : 'Générez l’aperçu PDF réel pour vérifier la mise en page exacte avant de télécharger.'}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isCompiling || activeStats.items === 0}
                onClick={() => void handleGenerateNativePreview()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-orbitron font-bold cursor-pointer disabled:opacity-60"
              >
                {isCompiling ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>
                      {compileProgress?.done ?? 0}/{compileProgress?.total ?? 0} ({compilePercent}%)
                    </span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      {previewPdfUrl
                        ? isEn
                          ? 'Refresh Live PDF'
                          : 'Actualiser le PDF'
                        : isEn
                        ? 'Generate Live PDF Preview'
                        : 'Générer l’aperçu PDF réel'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isCompiling || activeStats.items === 0}
                onClick={() => void handleDownloadPdf()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-bold cursor-pointer disabled:opacity-60"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>{isEn ? 'Download PDF' : 'Télécharger'}</span>
              </button>
            </div>
          </div>

          <div className={`flex-1 min-h-[70vh] rounded-2xl border overflow-hidden flex flex-col ${panelBg}`}>
            {previewPdfUrl ? (
              <>
                <iframe
                  title={isEn ? 'Astro-Ma Complete PDF Preview' : 'Aperçu PDF Intégral Astro-Ma'}
                  src={previewPdfUrl}
                  className="w-full flex-1 min-h-[72vh] bg-slate-800 border-0"
                />
                <div className="px-4 py-2 text-[11px] text-slate-400 border-t border-slate-700/40 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {isEn
                      ? 'If your browser blocks embedded PDF previews, use the Download button above.'
                      : 'Si votre navigateur bloque l’affichage intégré du PDF, utilisez le bouton « Télécharger » ci-dessus ou l’onglet « Lire le PDF ».'}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center gap-3">
                <FileText className="w-12 h-12 text-cyan-400 opacity-80" />
                <h3 className="font-orbitron text-base font-bold">
                  {isEn ? 'Ready to compile your real PDF' : 'Prêt à générer votre PDF réel'}
                </h3>
                <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                  {isEn
                    ? 'Click “Generate Live PDF Preview” to build the exact binary PDF file with all your edits, images, charts, and tables right inside your browser.'
                    : 'Cliquez sur « Générer l’aperçu PDF réel » pour assembler le fichier PDF complet avec toutes vos modifications, images, tableaux et graphiques.'}
                </p>
                <button
                  type="button"
                  disabled={isCompiling || activeStats.items === 0}
                  onClick={() => void handleGenerateNativePreview()}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-orbitron font-bold cursor-pointer shadow-lg"
                >
                  {isCompiling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {isEn
                          ? `Compiling ${compilePercent}%...`
                          : `Génération ${compilePercent}%...`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>
                        {isEn ? 'Generate Live PDF Preview' : 'Générer l’aperçu PDF réel'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
