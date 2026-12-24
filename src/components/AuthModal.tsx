import React, { useState } from 'react';
import {
  X,
  Mail,
  Phone,
  ShieldCheck,
  Cloud,
  RefreshCw,
  LogOut,
  Trash2,
  Check,
  AlertCircle,
  Lock,
  User as UserIcon,
  KeyRound,
  BookOpen,
  Bookmark,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import { loadLogsFromStorage } from '../data/astronautLogbookData';
import { PersonalBackgroundSettings } from './PersonalBackgroundSettings';
import { UserAvatarSettings } from './UserAvatarSettings';

type AuthTab = 'email' | 'phone' | 'providers';

export const AuthModal: React.FC = () => {
  const {
    user,
    isAuthModalOpen,
    closeAuthModal,
    providersStatus,
    researchBookmarks,
    isSyncing,
    lastSyncedAt,
    forceSyncNow,
    registerWithEmail,
    loginWithEmail,
    requestPhoneCode,
    verifyPhoneCode,
    startOAuthLogin,
    oauthError,
    clearOAuthError,
    logout,
    deleteAccount,
  } = useAuth();
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [activeTab, setActiveTab] = useState<AuthTab>('email');
  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');

  // Email fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone OTP fields
  const [phoneInput, setPhoneInput] = useState('');
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [phoneStep, setPhoneStep] = useState<'input' | 'verify'>('input');
  const [otpCode, setOtpCode] = useState('');
  const [previewOtpNotice, setPreviewOtpNotice] = useState<string | null>(null);

  // Feedback states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [oauthSetupInfo, setOauthSetupInfo] = useState<{
    provider: 'google' | 'microsoft';
    callbackUrl: string;
    message: string;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copiedCallback, setCopiedCallback] = useState(false);

  if (!isAuthModalOpen) return null;

  const resetErrors = () => {
    setErrorMsg(null);
    setOauthSetupInfo(null);
    clearOAuthError();
  };

  const displayError = errorMsg || oauthError;

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetErrors();
    setSubmitting(true);
    try {
      if (emailMode === 'register') {
        await registerWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
      soundEngine.playVoiceSuccess();
      setPassword('');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    resetErrors();
    setSubmitting(true);
    try {
      const result = await requestPhoneCode(phoneInput);
      setNormalizedPhone(result.phone);
      setPhoneStep('verify');
      if (result.deliveryMode === 'preview' && result.previewCode) {
        setPreviewOtpNotice(result.previewCode);
      } else {
        setPreviewOtpNotice(null);
      }
      soundEngine.playClickSound();
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    resetErrors();
    setSubmitting(true);
    try {
      await verifyPhoneCode(normalizedPhone || phoneInput, otpCode, name);
      soundEngine.playVoiceSuccess();
      setOtpCode('');
      setPreviewOtpNotice(null);
      setPhoneStep('input');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuthClick = async (provider: 'google' | 'microsoft') => {
    soundEngine.playClickSound();
    resetErrors();
    setSubmitting(true);
    try {
      const res = await startOAuthLogin(provider);
      if (!res.configured) {
        setOauthSetupInfo({
          provider,
          callbackUrl:
            res.callbackUrl ||
            `${window.location.origin}/api/auth/oauth/${provider}/callback`,
          message:
            res.error ||
            `La connexion / inscription ${provider === 'google' ? 'Google' : 'Microsoft'} nécessite les clés client OAuth sur le serveur.`,
        });
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCallback = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCallback(true);
      setTimeout(() => setCopiedCallback(false), 2000);
    } catch {
      // ignore
    }
  };

  const localLogsCount = loadLogsFromStorage().length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        onClick={() => {
          soundEngine.playClickSound();
          closeAuthModal();
        }}
        className="fixed inset-0 bg-black/75 backdrop-blur-md"
      />

      <div
        className={`relative w-full max-w-lg rounded-2xl border p-6 shadow-2xl z-10 my-auto ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#080d1b] border-slate-700 text-slate-100'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`flex items-start justify-between pb-4 mb-5 border-b ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isLight
                  ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                  : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
              }`}
            >
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-orbitron">
                {user ? 'Compte Observateur' : 'Connexion & Sauvegarde'}
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {user
                  ? 'Synchronisation sécurisée de vos notes et favoris'
                  : 'Sauvegardez votre journal de bord et vos recherches'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              closeAuthModal();
            }}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'hover:bg-slate-100 text-slate-500'
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SIGNED-IN VIEW */}
        {user ? (
          <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1">
            <div
              className={`p-4 rounded-xl border ${
                isLight
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 font-orbitron font-bold text-base shrink-0">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="font-orbitron font-bold text-sm">{user.name}</div>
                    <div
                      className={`text-xs flex items-center gap-1.5 mt-0.5 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      <span>{user.email || user.phone || 'Compte connecté'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">Méthode : {user.provider}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Synced Data Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className={`p-3.5 rounded-xl border ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Journal de Bord</span>
                </div>
                <div className="text-xl font-mono font-bold tabular-nums">
                  {localLogsCount} notes
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Bookmark className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Recherches sauvées</span>
                </div>
                <div className="text-xl font-mono font-bold tabular-nums">
                  {researchBookmarks.length} dossiers
                </div>
              </div>
            </div>

            <div
              className={`flex items-center justify-between text-xs px-3 py-2 rounded-lg border ${
                isLight
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {lastSyncedAt
                    ? `Dernière sauvegarde : ${new Date(lastSyncedAt).toLocaleTimeString('fr-FR')}`
                    : 'Prêt pour la synchronisation'}
                </span>
              </span>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => {
                  soundEngine.playClickSound();
                  void forceSyncNow();
                }}
                className="flex items-center gap-1 font-semibold underline cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Synchroniser</span>
              </button>
            </div>

            {/* Photo de profil (Import ou avatars cosmiques) */}
            <UserAvatarSettings />

            {/* Fond d'écran personnel lié à cet AstroCompte */}
            <PersonalBackgroundSettings />

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer mon compte</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteAccount();
                        setConfirmDelete(false);
                        closeAuthModal();
                      } catch (err) {
                        setErrorMsg((err as Error).message);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  soundEngine.playClickSound();
                  await logout();
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-orbitron font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Se déconnecter</span>
              </button>
            </div>
          </div>
        ) : (
          /* SIGN-IN / REGISTER VIEW */
          <div className="space-y-4">
            {/* Method Tabs */}
            <div
              className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${
                isLight
                  ? 'bg-slate-100 border-slate-200'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  resetErrors();
                  setActiveTab('email');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'email'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>E-mail</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  resetErrors();
                  setActiveTab('phone');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'phone'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Téléphone</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  resetErrors();
                  setActiveTab('providers');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'providers'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Google / MS</span>
              </button>
            </div>

            {displayError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{displayError}</span>
              </div>
            )}

            {/* TAB 1: EMAIL & PASSWORD */}
            {activeTab === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
                    {emailMode === 'login'
                      ? 'Accédez à votre espace Astro-Ma'
                      : 'Créer un nouveau compte observateur'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetErrors();
                      setEmailMode(emailMode === 'login' ? 'register' : 'login');
                    }}
                    className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                  >
                    {emailMode === 'login' ? "S'inscrire" : 'Déjà un compte ?'}
                  </button>
                </div>

                {emailMode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Nom d'explorateur (optionnel)
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Camille Tremblay"
                        className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                          isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                            : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                        }`}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium mb-1">Adresse e-mail</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="explorateur@exemple.com"
                      className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                        isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Mot de passe (min. 8 caractères)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                        isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? 'Traitement...'
                    : emailMode === 'login'
                    ? 'Se connecter'
                    : 'Créer mon compte'}
                </button>

                <div className="pt-2">
                  <div className="relative flex items-center justify-center my-2">
                    <div
                      className={`absolute inset-x-0 h-px ${
                        isLight ? 'bg-slate-200' : 'bg-slate-800'
                      }`}
                    />
                    <span
                      className={`relative px-2.5 text-[11px] ${
                        isLight
                          ? 'bg-white text-slate-500'
                          : 'bg-[#080d1b] text-slate-400'
                      }`}
                    >
                      {emailMode === 'register'
                        ? "Ou s'inscrire rapidement avec"
                        : 'Ou continuer avec'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleOAuthClick('google')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-800'
                          : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-white'
                      }`}
                    >
                      <span className="w-5 h-5 rounded bg-white text-slate-900 font-bold flex items-center justify-center border border-slate-200 text-[11px]">
                        G
                      </span>
                      <span>Google</span>
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleOAuthClick('microsoft')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        isLight
                          ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-800'
                          : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-white'
                      }`}
                    >
                      <span className="w-5 h-5 rounded bg-[#0078D4] text-white font-bold flex items-center justify-center text-[11px]">
                        M
                      </span>
                      <span>Microsoft</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* TAB 2: PHONE OTP */}
            {activeTab === 'phone' && (
              <div className="space-y-3.5">
                {phoneStep === 'input' ? (
                  <form onSubmit={handlePhoneRequest} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Nom d'explorateur (nouveau compte)
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Alex Moreau"
                        className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                          isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                            : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Numéro de téléphone (format international)
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="+33 6 12 34 56 78 ou +1 514 555 0199"
                          className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                            isLight
                              ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                              : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                          }`}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? 'Envoi...' : 'Recevoir le code de vérification'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handlePhoneVerify} className="space-y-3.5">
                    <div
                      className={`p-3 rounded-xl border text-xs ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300'
                      }`}
                    >
                      Code envoyé pour <strong>{normalizedPhone}</strong>.
                      {previewOtpNotice && (
                        <div className="mt-2 p-2 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300">
                          Mode prévisualisation (sans passerelle SMS configurée) — Code généré :{' '}
                          <span className="font-mono font-bold text-sm">{previewOtpNotice}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Code à 6 chiffres
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        pattern="\d{6}"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="123456"
                        className={`w-full px-3 py-2.5 rounded-xl border text-center font-mono text-base tracking-[0.4em] outline-none ${
                          isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                            : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneStep('input');
                          setOtpCode('');
                          setPreviewOtpNotice(null);
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs cursor-pointer"
                      >
                        Modifier le numéro
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {submitting ? 'Vérification...' : 'Valider et se connecter'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 3: GOOGLE & MICROSOFT OAUTH */}
            {activeTab === 'providers' && (
              <div className="space-y-3">
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Inscrivez-vous ou connectez-vous en un clic avec votre compte Google ou Microsoft : votre compte Astro-Ma est créé automatiquement lors de la première connexion.
                </p>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleOAuthClick('google')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-800'
                      : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-white text-slate-900 font-bold flex items-center justify-center border border-slate-200">
                      G
                    </span>
                    <span>S&apos;inscrire ou continuer avec Google</span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {providersStatus?.google.configured ? 'Prêt' : 'Config. requise'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleOAuthClick('microsoft')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    isLight
                      ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-800'
                      : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#0078D4] text-white font-bold flex items-center justify-center">
                      M
                    </span>
                    <span>S&apos;inscrire ou continuer avec Microsoft</span>
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {providersStatus?.microsoft.configured ? 'Prêt' : 'Config. requise'}
                  </span>
                </button>
              </div>
            )}

            {oauthSetupInfo && (
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                }`}
              >
                <div className="font-semibold">{oauthSetupInfo.message}</div>
                <div>
                  Variables serveur attendues (Secrets) :{' '}
                  <code className="font-mono">
                    {oauthSetupInfo.provider === 'google'
                      ? 'GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET'
                      : 'MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET'}
                  </code>
                </div>
                <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-black/30 font-mono text-[11px] break-all">
                  <span>{oauthSetupInfo.callbackUrl}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCallback(oauthSetupInfo.callbackUrl)}
                    className="px-2 py-1 rounded bg-slate-800 text-white shrink-0 cursor-pointer"
                  >
                    {copiedCallback ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      'Copier'
                    )}
                  </button>
                </div>
              </div>
            )}

            <div
              className={`pt-3 border-t flex items-center gap-2 text-[11px] ${
                isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800 text-slate-400'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                Mots de passe hachés (scrypt), jetons sécurisés et confidentialité garantie sans traceurs publicitaires.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
