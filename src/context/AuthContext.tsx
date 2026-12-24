import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  ObservationLog,
  loadLogsFromStorage,
  saveLogsToStorage,
} from '../data/astronautLogbookData';
import { deleteBackgroundForOwner } from '../utils/customBackgroundStore';

export type AuthProviderType = 'email' | 'phone' | 'google' | 'microsoft';

export interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  provider: AuthProviderType;
  avatarUrl?: string | null;
  createdAt: number;
}

export interface CloudUserData {
  logbook: ObservationLog[];
  researchBookmarks: string[];
  preferences?: {
    theme?: string;
    highContrast?: boolean;
    textSize?: string;
    reducedMotion?: boolean;
  };
  quizBestScore?: number;
  updatedAt: number;
}

export interface OAuthProvidersStatus {
  emailEnabled: boolean;
  phoneEnabled: boolean;
  smsProviderConfigured: boolean;
  google: {
    configured: boolean;
    callbackUrl: string;
  };
  microsoft: {
    configured: boolean;
    callbackUrl: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  providersStatus: OAuthProvidersStatus | null;
  researchBookmarks: string[];
  toggleResearchBookmark: (itemId: string) => void;
  syncLogbookLogs: (logs: ObservationLog[]) => Promise<void>;
  syncPreferences: (prefs: CloudUserData['preferences']) => Promise<void>;
  forceSyncNow: () => Promise<void>;
  registerWithEmail: (email: string, password: string, name?: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  requestPhoneCode: (
    phone: string
  ) => Promise<{ deliveryMode: 'sms' | 'preview'; previewCode?: string; phone: string }>;
  verifyPhoneCode: (phone: string, code: string, name?: string) => Promise<void>;
  startOAuthLogin: (
    provider: 'google' | 'microsoft'
  ) => Promise<{ configured: boolean; callbackUrl?: string; error?: string }>;
  oauthError: string | null;
  clearOAuthError: () => void;
  getAuthHeaders: () => HeadersInit;
  updateAvatar: (avatarUrl: string | null) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const BOOKMARKS_LOCAL_KEY = 'astroma_research_bookmarks_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mergeLogbooks(
  localLogs: ObservationLog[],
  serverLogs: ObservationLog[]
): ObservationLog[] {
  const byId = new Map<string, ObservationLog>();
  for (const log of localLogs) {
    if (log && log.id) byId.set(log.id, log);
  }
  for (const log of serverLogs) {
    if (!log || !log.id) continue;
    const existing = byId.get(log.id);
    if (!existing || (log.updatedAt || 0) >= (existing.updatedAt || 0)) {
      byId.set(log.id, log);
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
  );
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  // Session token kept strictly in React memory (never persisted in localStorage)
  const sessionTokenRef = useRef<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [providersStatus, setProvidersStatus] = useState<OAuthProvidersStatus | null>(
    null
  );
  const [oauthError, setOauthError] = useState<string | null>(null);
  const prefetchedOAuthUrlsRef = useRef<
    Partial<Record<'google' | 'microsoft', { url: string; fetchedAt: number }>>
  >({});

  const [researchBookmarks, setResearchBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return ['jwst', 'perseverance', 'saturn-v'];
  });

  const researchBookmarksRef = useRef<string[]>(researchBookmarks);

  useEffect(() => {
    researchBookmarksRef.current = researchBookmarks;
    try {
      localStorage.setItem(BOOKMARKS_LOCAL_KEY, JSON.stringify(researchBookmarks));
    } catch {
      // ignore
    }
  }, [researchBookmarks]);

  const buildAuthHeaders = useCallback((): HeadersInit => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (sessionTokenRef.current) {
      headers['Authorization'] = `Bearer ${sessionTokenRef.current}`;
    }
    return headers;
  }, []);

  const hydrateFromServerData = useCallback(
    async (serverData: CloudUserData | undefined, token?: string) => {
      if (token) sessionTokenRef.current = token;
      if (!serverData) return;

      const localLogs = loadLogsFromStorage();
      const serverLogs = Array.isArray(serverData.logbook)
        ? (serverData.logbook as ObservationLog[])
        : [];
      const mergedLogs = mergeLogbooks(localLogs, serverLogs);
      saveLogsToStorage(mergedLogs);

      const serverBookmarks = Array.isArray(serverData.researchBookmarks)
        ? serverData.researchBookmarks
        : [];
      const mergedBookmarks = Array.from(
        new Set([...researchBookmarksRef.current, ...serverBookmarks])
      );
      setResearchBookmarks(mergedBookmarks);
      setLastSyncedAt(serverData.updatedAt || Date.now());

      // Push merged state back so server stays up to date with any offline local entries
      try {
        await fetch('/api/user/data', {
          method: 'PUT',
          credentials: 'include',
          headers: buildAuthHeaders(),
          body: JSON.stringify({
            logbook: mergedLogs,
            researchBookmarks: mergedBookmarks,
          }),
        });
      } catch {
        // non-blocking
      }
    },
    [buildAuthHeaders]
  );

  const refreshSession = useCallback(async () => {
    try {
      const resp = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: buildAuthHeaders(),
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json.authenticated && json.user) {
          setUser(json.user);
          await hydrateFromServerData(json.data, json.sessionToken);
          return;
        }
      }
      setUser(null);
      sessionTokenRef.current = null;
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [buildAuthHeaders, hydrateFromServerData]);

  const prefetchOAuthUrl = useCallback(async (provider: 'google' | 'microsoft') => {
    try {
      const originParam = encodeURIComponent(window.location.origin);
      const resp = await fetch(
        `/api/auth/oauth/${provider}/url?origin=${originParam}`,
        { credentials: 'include' }
      );
      if (resp.ok) {
        const json = await resp.json();
        if (json.configured && typeof json.url === 'string') {
          prefetchedOAuthUrlsRef.current[provider] = {
            url: json.url,
            fetchedAt: Date.now(),
          };
        }
      }
    } catch {
      // ignore background prefetch errors
    }
  }, []);

  const fetchProviders = useCallback(async () => {
    try {
      const originParam = encodeURIComponent(window.location.origin);
      const resp = await fetch(`/api/auth/providers?origin=${originParam}`, {
        credentials: 'include',
      });
      if (resp.ok) {
        const data = (await resp.json()) as OAuthProvidersStatus;
        setProvidersStatus(data);
        if (data.google?.configured) void prefetchOAuthUrl('google');
        if (data.microsoft?.configured) void prefetchOAuthUrl('microsoft');
      }
    } catch {
      // ignore
    }
  }, [prefetchOAuthUrl]);

  useEffect(() => {
    refreshSession();
    fetchProviders();
  }, [refreshSession, fetchProviders]);

  // Listen for OAuth popup completion or error via postMessage
  useEffect(() => {
    const allowedOriginRegex =
      /^https?:\/\/([a-z0-9-]+\.)*(run\.app|localhost|127\.0\.0\.1)(:\d+)?$/i;
    const handleMessage = async (event: MessageEvent) => {
      if (!allowedOriginRegex.test(event.origin)) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        const msg =
          typeof event.data.error === 'string' && event.data.error.trim()
            ? event.data.error
            : "L'authentification externe a échoué.";
        setOauthError(msg);
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const ticket = typeof event.data.ticket === 'string' ? event.data.ticket : '';
        if (ticket) {
          try {
            const resp = await fetch('/api/auth/oauth/exchange', {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ticket }),
            });
            if (resp.ok) {
              const json = await resp.json();
              sessionTokenRef.current = json.sessionToken || null;
              setUser(json.user);
              setOauthError(null);
              await hydrateFromServerData(json.data, json.sessionToken);
              setIsAuthModalOpen(false);
              return;
            }
          } catch {
            // fallback to refreshSession below
          }
        }
        await refreshSession();
        setOauthError(null);
        setIsAuthModalOpen(false);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [refreshSession, hydrateFromServerData]);

  const persistToServer = useCallback(
    async (partial: Partial<CloudUserData>) => {
      if (!user) return;
      setIsSyncing(true);
      try {
        const resp = await fetch('/api/user/data', {
          method: 'PUT',
          credentials: 'include',
          headers: buildAuthHeaders(),
          body: JSON.stringify(partial),
        });
        if (resp.ok) {
          const json = await resp.json();
          setLastSyncedAt(json.data?.updatedAt || Date.now());
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [user, buildAuthHeaders]
  );

  const toggleResearchBookmark = useCallback(
    (itemId: string) => {
      setResearchBookmarks((prev) => {
        const next = prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId];
        if (user) {
          void persistToServer({ researchBookmarks: next });
        }
        return next;
      });
    },
    [user, persistToServer]
  );

  const syncLogbookLogs = useCallback(
    async (logs: ObservationLog[]) => {
      if (!user) return;
      await persistToServer({ logbook: logs });
    },
    [user, persistToServer]
  );

  const syncPreferences = useCallback(
    async (prefs: CloudUserData['preferences']) => {
      if (!user) return;
      await persistToServer({ preferences: prefs });
    },
    [user, persistToServer]
  );

  const forceSyncNow = useCallback(async () => {
    if (!user) return;
    const logs = loadLogsFromStorage();
    await persistToServer({
      logbook: logs,
      researchBookmarks,
    });
  }, [user, persistToServer, researchBookmarks]);

  const registerWithEmail = async (email: string, password: string, name?: string) => {
    const resp = await fetch('/api/auth/register', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json.error || 'Inscription impossible.');
    }
    sessionTokenRef.current = json.sessionToken || null;
    setUser(json.user);
    await hydrateFromServerData(json.data, json.sessionToken);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const resp = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json.error || 'Connexion impossible.');
    }
    sessionTokenRef.current = json.sessionToken || null;
    setUser(json.user);
    await hydrateFromServerData(json.data, json.sessionToken);
  };

  const requestPhoneCode = async (phone: string) => {
    const resp = await fetch('/api/auth/phone/request', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json.error || 'Envoi du code impossible.');
    }
    return {
      deliveryMode: json.deliveryMode as 'sms' | 'preview',
      previewCode: json.previewCode as string | undefined,
      phone: json.phone as string,
    };
  };

  const verifyPhoneCode = async (phone: string, code: string, name?: string) => {
    const resp = await fetch('/api/auth/phone/verify', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code, name }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      throw new Error(json.error || 'Code de vérification invalide.');
    }
    sessionTokenRef.current = json.sessionToken || null;
    setUser(json.user);
    await hydrateFromServerData(json.data, json.sessionToken);
  };

  const startOAuthLogin = async (provider: 'google' | 'microsoft') => {
    setOauthError(null);
    const cached = prefetchedOAuthUrlsRef.current[provider];
    const isFreshCache = cached && Date.now() - cached.fetchedAt < 4 * 60 * 1000;

    if (isFreshCache && cached) {
      delete prefetchedOAuthUrlsRef.current[provider];
      const popup = window.open(
        cached.url,
        `astroma_${provider}_oauth`,
        'width=560,height=680'
      );
      void prefetchOAuthUrl(provider);
      if (!popup) {
        return {
          configured: true,
          error:
            'La fenêtre contextuelle a été bloquée par votre navigateur. Veuillez autoriser les popups pour ce site.',
        };
      }
      return { configured: true };
    }

    const isKnownConfigured = Boolean(providersStatus?.[provider]?.configured);
    // Reserve popup synchronously on user gesture when provider is configured
    const reservedPopup = isKnownConfigured
      ? window.open('about:blank', `astroma_${provider}_oauth`, 'width=560,height=680')
      : null;

    const originParam = encodeURIComponent(window.location.origin);
    const resp = await fetch(
      `/api/auth/oauth/${provider}/url?origin=${originParam}`,
      { credentials: 'include' }
    );
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json.configured || !json.url) {
      if (reservedPopup && !reservedPopup.closed) reservedPopup.close();
      return {
        configured: false,
        callbackUrl: json.callbackUrl as string | undefined,
        error: json.error as string | undefined,
      };
    }

    if (reservedPopup && !reservedPopup.closed) {
      reservedPopup.location.replace(json.url);
      void prefetchOAuthUrl(provider);
      return { configured: true };
    }

    const popup = window.open(
      json.url,
      `astroma_${provider}_oauth`,
      'width=560,height=680'
    );
    void prefetchOAuthUrl(provider);
    if (!popup) {
      return {
        configured: true,
        error:
          'La fenêtre contextuelle a été bloquée par votre navigateur. Veuillez autoriser les popups pour ce site.',
      };
    }
    return { configured: true };
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
      });
    } catch {
      // ignore
    }
    sessionTokenRef.current = null;
    setUser(null);
    setLastSyncedAt(null);
  };

  const deleteAccount = async () => {
    const deletedUserId = user?.id;
    const resp = await fetch('/api/auth/account', {
      method: 'DELETE',
      credentials: 'include',
      headers: buildAuthHeaders(),
    });
    if (!resp.ok) {
      const json = await resp.json().catch(() => ({}));
      throw new Error(json.error || 'Suppression impossible.');
    }
    if (deletedUserId) {
      void deleteBackgroundForOwner(deletedUserId);
    }
    sessionTokenRef.current = null;
    setUser(null);
    setLastSyncedAt(null);
  };

  const updateAvatar = async (avatarUrl: string | null) => {
    const resp = await fetch('/api/user/avatar', {
      method: 'PUT',
      credentials: 'include',
      headers: buildAuthHeaders(),
      body: JSON.stringify({ avatarUrl }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json.user) {
      throw new Error(json.error || 'Impossible de mettre à jour la photo de profil.');
    }
    setUser(json.user as AuthUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isSyncing,
        lastSyncedAt,
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        providersStatus,
        researchBookmarks,
        toggleResearchBookmark,
        syncLogbookLogs,
        syncPreferences,
        forceSyncNow,
        registerWithEmail,
        loginWithEmail,
        requestPhoneCode,
        verifyPhoneCode,
        startOAuthLogin,
        oauthError,
        clearOAuthError: () => setOauthError(null),
        getAuthHeaders: buildAuthHeaders,
        updateAvatar,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
