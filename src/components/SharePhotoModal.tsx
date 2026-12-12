import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Mail, 
  Copy, 
  Check, 
  Sparkles, 
  ExternalLink,
  Camera
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface SharePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageFileName?: string;
  sceneTitle?: string;
}

export const SharePhotoModal: React.FC<SharePhotoModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  imageFileName = `astroma-capture-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`,
  sceneTitle = 'Système Solaire 3D'
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!isOpen || !imageUrl) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://astro-ma.space';
  const defaultShareText = `🔭 Regardez cette vue cosmique de ${sceneTitle} capturée dans ASTRO-MA ! Explorez le Système Solaire en 3D interactive et découvrez le ciel nocturne en direct.`;

  // Quick temporary feedback message
  const showFeedback = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const openExternalSafe = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  // 1. Share on X (Twitter)
  const handleShareX = () => {
    soundEngine.playClickSound();
    const tweetText = `${defaultShareText} #Astronomie #Espace #AstroMa`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(currentUrl)}`;
    openExternalSafe(xUrl);
    showFeedback("Redirection vers X (Twitter)...");
  };

  // 2. Share on Facebook
  const handleShareFacebook = () => {
    soundEngine.playClickSound();
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodeURIComponent(defaultShareText)}`;
    openExternalSafe(fbUrl);
    showFeedback("Redirection vers Facebook...");
  };

  // 3. Share direct via Email (mailto)
  const handleShareEmail = () => {
    soundEngine.playClickSound();
    const subject = `Photo astronomique : ${sceneTitle} - ASTRO-MA`;
    const body = `Bonjour,\n\nRegarde cette vue céleste de ${sceneTitle} capturée depuis l'application d'astronomie ASTRO-MA !\n\nL'image a été téléchargée en haute résolution sur mon appareil.\n\nTu peux explorer l'observatoire 3D et le guide du ciel nocturne en temps réel à cette adresse :\n${currentUrl}\n\nBonne observation cosmique !`;
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    showFeedback("Client de messagerie ouvert.");
  };

  // 4. Native Device Web Share API (Mobile / Modern Browser)
  const handleNativeShare = async () => {
    soundEngine.playClickSound();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        // Try sharing the actual image file if supported
        let fileToShare: File | null = null;
        try {
          const res = await fetch(imageUrl);
          const blob = await res.blob();
          fileToShare = new File([blob], imageFileName, { type: 'image/png' });
        } catch (e) {
          // fetch failed, fallback to url sharing
        }

        if (fileToShare && navigator.canShare && navigator.canShare({ files: [fileToShare] })) {
          await navigator.share({
            title: `ASTRO-MA - ${sceneTitle}`,
            text: defaultShareText,
            files: [fileToShare],
            url: currentUrl
          });
          showFeedback("Partage effectué avec succès !");
          return;
        }

        // Fallback to text & URL share
        await navigator.share({
          title: `ASTRO-MA - ${sceneTitle}`,
          text: defaultShareText,
          url: currentUrl
        });
        showFeedback("Partagé avec succès !");
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          showFeedback("Le partage a été annulé.");
        }
      }
    } else {
      // Fallback: copy link
      handleCopyLink();
    }
  };

  // 5. Copy image directly to clipboard
  const handleCopyImageToClipboard = async () => {
    soundEngine.playClickSound();
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        setCopiedImage(true);
        showFeedback("Image copiée dans le presse-papier ! Vous pouvez la coller (Ctrl+V) directement.");
        setTimeout(() => setCopiedImage(false), 3000);
      } else {
        handleCopyLink();
      }
    } catch (err) {
      handleCopyLink();
    }
  };

  // 6. Copy link to clipboard
  const handleCopyLink = () => {
    soundEngine.playClickSound();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${defaultShareText} ${currentUrl}`);
      setCopiedLink(true);
      showFeedback("Lien et message copiés dans le presse-papier !");
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  // 7. Download image again
  const handleDownload = () => {
    soundEngine.playClickSound();
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = imageFileName;
    link.click();
    showFeedback("Photo téléchargée avec succès ! 💾");
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Container Card */}
      <div className="w-full max-w-lg rounded-3xl bg-[#070e1e]/95 border-2 border-cyan-500/50 text-white shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(6,182,212,0.3)] overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-900/60 bg-gradient-to-r from-cyan-950/70 via-slate-900/80 to-[#070e1e] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-400 flex items-center justify-center text-cyan-300 shadow-md">
              <Camera className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold font-orbitron text-white">
                Photo Céleste Capturée !
              </h3>
              <p className="text-[11px] text-cyan-300/80 font-orbitron">
                {sceneTitle} · Haute Résolution PNG
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer border border-slate-700"
            title="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          
          {/* Status Feedback pill */}
          {statusMsg && (
            <div className="p-2.5 rounded-xl bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-xs font-orbitron text-center shadow-lg animate-in fade-in duration-150 flex items-center justify-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Photo Thumbnail Preview */}
          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-black/60 aspect-video flex items-center justify-center group shadow-inner">
            <img 
              src={imageUrl} 
              alt={sceneTitle} 
              className="w-full h-full object-contain"
            />
            
            <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-cyan-500/40 text-[10px] font-orbitron text-cyan-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Téléchargement automatique actif</span>
            </div>

            <button
              onClick={handleDownload}
              className="absolute top-2 right-2 p-2 rounded-xl bg-black/70 hover:bg-cyan-950 border border-cyan-400/50 text-cyan-300 hover:text-white backdrop-blur-md transition-all cursor-pointer shadow-lg"
              title="Télécharger à nouveau l'image PNG"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Social Media Sharing Section */}
          <div>
            <div className="text-xs font-orbitron font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Partager sur les réseaux sociaux</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              
              {/* Partager sur X (Twitter) */}
              <button
                onClick={handleShareX}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#050914] hover:bg-black border border-slate-700 hover:border-slate-400 text-white font-orbitron text-xs font-bold transition-all cursor-pointer shadow-md group hover:scale-[1.02]"
                title="Partager cette vue sur X (anciennement Twitter)"
              >
                {/* Official X Logo SVG */}
                <svg className="w-4 h-4 fill-current text-white shrink-0" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                <span>Partager sur X</span>
              </button>

              {/* Partager sur Facebook */}
              <button
                onClick={handleShareFacebook}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#1877F2]/15 hover:bg-[#1877F2]/30 border border-[#1877F2]/40 hover:border-[#1877F2] text-[#4294ff] hover:text-white font-orbitron text-xs font-bold transition-all cursor-pointer shadow-md group hover:scale-[1.02]"
                title="Partager cette vue sur Facebook"
              >
                {/* Official Facebook Logo SVG */}
                <svg className="w-4 h-4 fill-current text-[#1877F2] group-hover:text-white shrink-0" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </button>

              {/* Partager par Email */}
              <button
                onClick={handleShareEmail}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white font-orbitron text-xs font-bold transition-all cursor-pointer shadow-md group hover:scale-[1.02]"
                title="Envoyer cette observation directement par Email"
              >
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Par Email</span>
              </button>

            </div>
          </div>

          {/* Device & Clipboard Tools */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            
            <div className="flex items-center gap-2">
              {/* Copy Image to Clipboard */}
              <button
                onClick={handleCopyImageToClipboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Copier l'image dans le presse-papier pour la coller où vous voulez (Discord, Slack, etc.)"
              >
                {copiedImage ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedImage ? "Image Copiée !" : "Copier l'Image"}</span>
              </button>

              {/* Copy link & text */}
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Copier le texte et le lien de l'application"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedLink ? "Lien Copié !" : "Copier le Lien"}</span>
              </button>
            </div>

            {/* Native Mobile Share if available */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleNativeShare}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold transition-all cursor-pointer shadow-md glow-cyan ml-auto"
                title="Ouvrir le menu de partage natif de votre système"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Partager via l'appareil</span>
              </button>
            )}

          </div>

        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-cyan-900/40 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>ASTRO-MA · Observatoire & Schéma 3D</span>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onClose();
            }}
            className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 cursor-pointer font-orbitron"
          >
            Fermer
          </button>
        </div>

      </div>

    </div>
  );
};
