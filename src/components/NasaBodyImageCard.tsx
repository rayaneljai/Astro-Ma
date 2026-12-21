import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Maximize2, X, RefreshCw } from 'lucide-react';
import {
  NASA_BODY_SEARCH_QUERIES,
  ResolvedNasaBodyImage,
  fetchNasaBodyImage,
  getCachedNasaBodyImage,
} from '../data/nasaBodyQueries';
import { soundEngine } from '../utils/audio';

interface NasaBodyImageCardProps {
  bodyId: string;
  bodyNameFr: string;
  bodyNameEn: string;
  accentHex?: string;
  isLight: boolean;
  isEn: boolean;
  onImageResolved?: (img: ResolvedNasaBodyImage | null) => void;
}

export const NasaBodyImageCard: React.FC<NasaBodyImageCardProps> = ({
  bodyId,
  bodyNameFr,
  bodyNameEn,
  accentHex = '#38bdf8',
  isLight,
  isEn,
  onImageResolved,
}) => {
  const [imageData, setImageData] = useState<ResolvedNasaBodyImage | null>(() =>
    getCachedNasaBodyImage(bodyId)
  );
  const [loading, setLoading] = useState<boolean>(!getCachedNasaBodyImage(bodyId));
  const [imgError, setImgError] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const load = async (cancelledRef: { current: boolean }) => {
    setImgError(false);
    const cached = getCachedNasaBodyImage(bodyId);
    if (cached) {
      if (!cancelledRef.current) {
        setImageData(cached);
        setLoading(false);
        onImageResolved?.(cached);
      }
      return;
    }
    setLoading(true);
    const resolved = await fetchNasaBodyImage(bodyId, bodyNameEn);
    if (!cancelledRef.current) {
      setImageData(resolved);
      setLoading(false);
      onImageResolved?.(resolved);
    }
  };

  useEffect(() => {
    const cancelledRef = { current: false };
    void load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bodyId, bodyNameEn]);

  const queryMeta = NASA_BODY_SEARCH_QUERIES[bodyId];
  const label = isEn
    ? queryMeta?.fallbackLabelEn || `${bodyNameEn} — NASA Official Image`
    : queryMeta?.fallbackLabelFr || `${bodyNameFr} — Photographie officielle NASA`;

  // Use our allowlisted proxy route first if rendering images so CORS is uniform and cacheable
  const displaySrc = imageData?.imageUrl
    ? `/api/nasa/image-proxy?url=${encodeURIComponent(imageData.imageUrl)}`
    : '';

  return (
    <>
      <div
        className={`rounded-2xl border overflow-hidden shadow-xl ${
          isLight ? 'bg-white border-slate-300' : 'bg-[#070c18]/95 border-slate-700/80'
        }`}
      >
        <div
          className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
            <span
              className={`text-xs font-orbitron font-bold uppercase tracking-wider truncate ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn ? 'Official NASA Photograph' : 'Photographie Officielle NASA'}
            </span>
          </div>
          {imageData?.nasaId && (
            <span className="text-[10px] font-mono text-slate-400 shrink-0 truncate max-w-[140px]">
              {imageData.nasaId}
            </span>
          )}
        </div>

        <div className="relative bg-black aspect-[16/10] w-full overflow-hidden group">
          {displaySrc && !imgError ? (
            <>
              <img
                src={displaySrc}
                alt={imageData?.title || label}
                onError={() => setImgError(true)}
                onClick={() => {
                  soundEngine.playClickSound();
                  setLightboxOpen(true);
                }}
                className="w-full h-full object-cover object-center cursor-zoom-in group-hover:scale-[1.03] transition-transform duration-500"
              />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setLightboxOpen(true);
                }}
                className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-[11px] font-orbitron text-slate-100 hover:text-white cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 text-cyan-400" />
                <span>{isEn ? 'Expand' : 'Agrandir'}</span>
              </button>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/70">
              <ImageIcon className="w-8 h-8 text-slate-500" />
              <div className="text-xs font-orbitron text-slate-300">
                {loading
                  ? isEn
                    ? 'Fetching NASA archive image...'
                    : 'Chargement de l’image depuis la NASA...'
                  : label}
              </div>
              {!loading && (
                <button
                  type="button"
                  onClick={() => void load({ current: false })}
                  className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-orbitron text-slate-200 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isEn ? 'Retry NASA' : 'Réessayer NASA'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 text-[11px] space-y-0.5">
          <div className={`font-semibold truncate ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            {imageData?.title || label}
          </div>
          <div className="text-slate-400 font-mono text-[10px] truncate">
            {imageData
              ? `Source : ${imageData.center}${imageData.dateCreated ? ` · ${imageData.dateCreated.slice(0, 10)}` : ''} · Inclus dans la fiche PDF`
              : isEn
              ? 'NASA Image and Video Library'
              : 'Médiathèque officielle NASA (images-api.nasa.gov)'}
          </div>
        </div>
      </div>

      {lightboxOpen && displaySrc && !imgError && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-3">
              <div className="text-xs font-orbitron text-slate-200 truncate">
                {imageData?.title || label} — {imageData?.center || 'NASA'}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-lg bg-slate-900 hover:bg-red-600 border border-slate-700 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={displaySrc}
              alt={imageData?.title || label}
              className="max-h-[78vh] w-auto rounded-xl border border-slate-700 object-contain"
            />
            {imageData?.description && (
              <p className="text-xs text-slate-300 text-center max-w-3xl leading-relaxed">
                {imageData.description}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};
