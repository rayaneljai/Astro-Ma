import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Eraser,
  PenTool,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  CELESTIAL_TARGETS,
  HANDWRITTEN_CATEGORIES,
  HandwrittenCategory,
  ObservationLog,
  calculateStardate,
} from '../data/astronautLogbookData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface HandwrittenLogEntryModalProps {
  isOpen: boolean;
  isLight: boolean;
  onClose: () => void;
  onSaveEntry: (entry: ObservationLog) => void;
}

const INK_COLORS = [
  { id: 'cyan', labelFr: 'Bleu Encre', labelEn: 'Fountain Blue', hex: '#0284c7' },
  { id: 'amber', labelFr: 'Ambre', labelEn: 'Amber', hex: '#d97706' },
  { id: 'emerald', labelFr: 'Émeraude', labelEn: 'Emerald', hex: '#059669' },
  { id: 'rose', labelFr: 'Carmin', labelEn: 'Crimson', hex: '#e11d48' },
];

export const HandwrittenLogEntryModal: React.FC<HandwrittenLogEntryModalProps> = ({
  isOpen,
  isLight,
  onClose,
  onSaveEntry,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const [category, setCategory] = useState<HandwrittenCategory>('observation');
  const [title, setTitle] = useState<string>('');
  const [target, setTarget] = useState<string>(CELESTIAL_TARGETS[0]);
  const [notes, setNotes] = useState<string>('');
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [strokeWidth, setStrokeWidth] = useState<number>(2.5);
  const [hasInkStrokes, setHasInkStrokes] = useState<boolean>(false);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [liveTimestamp, setLiveTimestamp] = useState<Date>(() => new Date());
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  // Live automatic timestamp ticker while the modal is open
  useEffect(() => {
    if (!isOpen) return;
    setLiveTimestamp(new Date());
    setValidationMsg(null);
    const interval = window.setInterval(() => {
      setLiveTimestamp(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen]);

  // Reset form & canvas cleanly each time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setCategory('observation');
    setTitle('');
    setTarget(CELESTIAL_TARGETS[0]);
    setNotes('');
    setHasInkStrokes(false);
    setStrokeCount(0);
    historyRef.current = [];
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Snapshot before stroke for single-step undo
    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current.push(snap);
      if (historyRef.current.length > 25) {
        historyRef.current.shift();
      }
    } catch {
      // ignore snapshot limits
    }

    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.lineWidth = strokeWidth;

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, strokeWidth * 0.5, 0, Math.PI * 2);
    ctx.fill();

    setHasInkStrokes(true);
    setValidationMsg(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPointRef.current) return;

    const pt = getCanvasPoint(e);
    const pressureFactor =
      e.pressure && e.pressure > 0 && e.pointerType === 'pen'
        ? 0.65 + e.pressure * 0.85
        : 1;

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = strokeWidth * pressureFactor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    setStrokeCount((c) => c + 1);
  };

  const handleUndo = () => {
    soundEngine.playClickSound();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prev = historyRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
      setStrokeCount((c) => Math.max(0, c - 1));
      if (historyRef.current.length === 0) {
        // Check if canvas still has any opaque pixels
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let nonEmpty = false;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 10) {
            nonEmpty = true;
            break;
          }
        }
        setHasInkStrokes(nonEmpty);
      }
    }
  };

  const handleClearCanvas = () => {
    soundEngine.playClickSound();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
    setHasInkStrokes(false);
    setStrokeCount(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasInkStrokes && !notes.trim() && !title.trim()) {
      setValidationMsg(
        isEn
          ? 'Please draw on the handwritten pad or enter field notes before saving.'
          : 'Veuillez écrire au stylet sur le cahier ou saisir une note avant d’enregistrer.'
      );
      return;
    }

    const nowDate = new Date();
    const nowMs = nowDate.getTime();
    const catMeta =
      HANDWRITTEN_CATEGORIES.find((c) => c.id === category) ||
      HANDWRITTEN_CATEGORIES[0];
    const dateStr = nowDate.toISOString().slice(0, 10);
    const timeStr = nowDate.toTimeString().slice(0, 5);
    const exactClockStr = nowDate.toTimeString().slice(0, 8);
    const stardate = calculateStardate(nowDate);
    const catLabel = isEn ? catMeta.labelEn : catMeta.labelFr;

    let inkDataUrl: string | undefined;
    if (hasInkStrokes && canvasRef.current) {
      try {
        inkDataUrl = canvasRef.current.toDataURL('image/png');
      } catch {
        inkDataUrl = undefined;
      }
    }

    const resolvedTitle =
      title.trim() ||
      `${isEn ? 'Handwritten Note' : 'Note Manuscrite'} · ${catLabel}`;

    const entry: ObservationLog = {
      id: `log-hw-${nowMs}`,
      title: resolvedTitle,
      target,
      category: catMeta.mappedLogCategory,
      date: dateStr,
      time: timeStr,
      stardate,
      location: isEn
        ? 'Astronaut Field Notebook'
        : 'Carnet Manuscrit de l’Astronaute',
      seeing: 4,
      instrument: hasInkStrokes
        ? isEn
          ? 'Digital Stylus & Ink Pad'
          : 'Stylet & Carnet Manuscrit'
        : isEn
          ? 'Handwritten Logbook Note'
          : 'Note Manuscrite Directe',
      content:
        notes.trim() ||
        (isEn
          ? `Handwritten ${catLabel.toLowerCase()} entry recorded automatically at ${exactClockStr}.`
          : `Entrée manuscrite (${catLabel}) horodatée automatiquement à ${exactClockStr}.`),
      tags: ['Manuscrit', catLabel],
      starred: false,
      handwritten: true,
      handwrittenCategory: category,
      handwrittenTimestampIso: nowDate.toISOString(),
      handwrittenInkDataUrl: inkDataUrl,
      createdAt: nowMs,
      updatedAt: nowMs,
    };

    soundEngine.playVoiceSuccess();
    onSaveEntry(entry);
    onClose();
  };

  const formattedAutoDate = liveTimestamp.toLocaleDateString(
    isEn ? 'en-US' : 'fr-FR',
    { year: 'numeric', month: '2-digit', day: '2-digit' }
  );
  const formattedAutoTime = liveTimestamp.toTimeString().slice(0, 8);
  const liveStardate = calculateStardate(liveTimestamp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Handwritten Journal Entry' : 'Entrée Manuscrite du Journal'}
    >
      <div
        className={`w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
          isLight
            ? 'bg-white border-slate-300 text-slate-900'
            : 'bg-[#060c1d] border-cyan-500/40 text-slate-100'
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
            isLight
              ? 'border-slate-200 bg-slate-50'
              : 'border-slate-800 bg-[#0a1226]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                isLight
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'bg-amber-950/70 border-amber-500/50 text-amber-300'
              }`}
            >
              <PenTool className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-orbitron font-bold truncate">
                {isEn
                  ? 'New Handwritten Journal Entry'
                  : 'Nouvelle Entrée Manuscrite'}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                <span className="inline-flex items-center gap-1 text-cyan-400 font-semibold">
                  <Clock className="w-3 h-3" />
                  <span>{isEn ? 'Auto Timestamp' : 'Horodatage auto'}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formattedAutoDate} {formattedAutoTime}
                </span>
                <span aria-hidden="true">·</span>
                <span>{liveStardate}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Fermer'}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Category Selection (Observation, Recherche, Mission) */}
          <div>
            <label className="block text-xs font-orbitron font-semibold text-slate-400 mb-2">
              {isEn ? 'Entry Category' : 'Catégorie de l’entrée'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {HANDWRITTEN_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setCategory(cat.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? isLight
                          ? 'bg-cyan-50 border-cyan-500 text-slate-900 shadow-xs'
                          : 'bg-cyan-950/60 border-cyan-400 text-white'
                        : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-orbitron font-bold">
                      {isEn ? cat.labelEn : cat.labelFr}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {isEn ? cat.descriptionEn : cat.descriptionFr}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Target */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-orbitron font-semibold text-slate-400 mb-1.5">
                {isEn ? 'Title (Optional)' : 'Titre (Optionnel)'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isEn
                    ? 'Ex: Crater sketch & solar wind note'
                    : 'Ex : Croquis cratère & note de vol'
                }
                className={`w-full px-3 py-2 rounded-xl border text-xs font-orbitron outline-none ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                    : 'bg-slate-900/90 border-slate-700 text-white focus:border-cyan-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-orbitron font-semibold text-slate-400 mb-1.5">
                {isEn ? 'Celestial Target' : 'Cible Céleste'}
              </label>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-orbitron outline-none cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-slate-900/90 border-slate-700 text-white'
                }`}
              >
                {CELESTIAL_TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Handwritten Ink Canvas */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-orbitron font-semibold text-slate-400">
                {isEn
                  ? 'Handwritten Sketch & Stylus Pad'
                  : 'Zone d’Écriture Manuscrite & Croquis'}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {/* Ink color choices */}
                <div className="flex items-center gap-1.5">
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setInkColor(c.hex)}
                      aria-label={isEn ? c.labelEn : c.labelFr}
                      title={isEn ? c.labelEn : c.labelFr}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                        inkColor === c.hex
                          ? 'scale-115 border-white ring-2 ring-cyan-400/60'
                          : 'border-slate-600'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>

                {/* Stroke weight selector */}
                <div
                  className={`flex items-center rounded-lg border p-0.5 text-[10px] font-mono ${
                    isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-700'
                  }`}
                >
                  {[
                    { w: 1.5, label: 'Fin' },
                    { w: 2.5, label: 'Moyen' },
                    { w: 4.5, label: 'Épais' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setStrokeWidth(s.w)}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        strokeWidth === s.w
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={strokeCount === 0}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-orbitron transition-colors ${
                    strokeCount === 0
                      ? 'opacity-40 cursor-not-allowed border-slate-700 text-slate-500'
                      : isLight
                        ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-500 cursor-pointer'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400 cursor-pointer'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isEn ? 'Undo' : 'Annuler'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-orbitron transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-700 hover:border-rose-400'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-rose-400'
                  }`}
                >
                  <Eraser className="w-3 h-3" />
                  <span>{isEn ? 'Clear' : 'Effacer'}</span>
                </button>
              </div>
            </div>

            <div
              className={`relative rounded-2xl border overflow-hidden ${
                isLight
                  ? 'border-slate-300 bg-[#fdfbf5]'
                  : 'border-slate-700 bg-[#070f22]'
              }`}
              style={{
                backgroundImage: isLight
                  ? 'repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(14, 165, 233, 0.14) 28px)'
                  : 'repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(56, 189, 248, 0.12) 28px)',
              }}
            >
              <canvas
                ref={canvasRef}
                width={760}
                height={240}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-[210px] sm:h-[235px] block touch-none cursor-crosshair"
              />
              {!hasInkStrokes && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-serif italic text-slate-400/80 select-none px-4 text-center">
                  {isEn
                    ? 'Write or sketch freely here with mouse, touch, or stylus...'
                    : 'Écrivez ou dessinez librement ici à la souris, au doigt ou au stylet...'}
                </div>
              )}
            </div>
          </div>

          {/* Written Notes / Transcription */}
          <div>
            <label className="block text-xs font-orbitron font-semibold text-slate-400 mb-1.5">
              {isEn
                ? 'Handwritten Note Transcription / Text'
                : 'Notes Manuscrites / Transcription'}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setValidationMsg(null);
              }}
              placeholder={
                isEn
                  ? 'Record your observations, research measurements, or mission log remarks...'
                  : 'Consignez vos observations visuelles, notes de recherche ou remarques de mission...'
              }
              className={`w-full px-4 py-2.5 rounded-2xl border text-sm font-serif italic leading-relaxed outline-none transition-colors ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                  : 'bg-slate-900/90 border-slate-700 text-slate-100 focus:border-cyan-400'
              }`}
            />
          </div>

          {validationMsg && (
            <p className="text-xs text-rose-400 font-medium">{validationMsg}</p>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-800/40 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl border text-xs font-orbitron cursor-pointer transition-colors ${
                isLight
                  ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {isEn ? 'Cancel' : 'Annuler'}
            </button>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer shadow-lg transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>
                {isEn
                  ? 'Save Handwritten Entry'
                  : 'Enregistrer l’entrée manuscrite'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
