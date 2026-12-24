import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, NextFunction, Request, Response } from 'express';

export type AuthProvider = 'email' | 'phone' | 'google' | 'microsoft';

export interface StoredUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  provider: AuthProvider;
  providerSubjectId?: string;
  passwordSalt?: string;
  passwordHash?: string;
  avatarUrl?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface UserSavedData {
  logbook: unknown[];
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

interface OtpChallenge {
  phone: string;
  codeHash: string;
  salt: string;
  expiresAt: number;
  attempts: number;
}

interface OAuthStateEntry {
  provider: 'google' | 'microsoft';
  redirectUri: string;
  openerOrigin: string;
  codeVerifier: string;
  expiresAt: number;
}

interface OAuthExchangeTicket {
  userId: string;
  provider: 'google' | 'microsoft';
  isNewUser: boolean;
  expiresAt: number;
}

interface PersistedAuthStore {
  users: StoredUser[];
  userData: Record<string, UserSavedData>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'astroma-users.json');

// Ephemeral fallback secret per process run if SESSION_SECRET is not provided
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_COOKIE_NAME = 'astroma_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const otpChallenges = new Map<string, OtpChallenge>();
const oauthStates = new Map<string, OAuthStateEntry>();
const oauthExchangeTickets = new Map<string, OAuthExchangeTicket>();
const revokedTokenIds = new Set<string>();

function cleanupExpiredOAuthMaps(): void {
  const now = Date.now();
  for (const [key, entry] of oauthStates.entries()) {
    if (now > entry.expiresAt) oauthStates.delete(key);
  }
  for (const [key, ticket] of oauthExchangeTickets.entries()) {
    if (now > ticket.expiresAt) oauthExchangeTickets.delete(key);
  }
}

function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function encodeScriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function decodeJwtPayloadClaims(jwtToken: string | undefined): Record<string, unknown> {
  if (!jwtToken || typeof jwtToken !== 'string') return {};
  const parts = jwtToken.split('.');
  if (parts.length !== 3 || !parts[1]) return {};
  try {
    const parsed = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readStore(): PersistedAuthStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    return { users: [], userData: {} };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      userData:
        parsed.userData && typeof parsed.userData === 'object' ? parsed.userData : {},
    };
  } catch (err) {
    console.warn('Could not read user store, starting clean:', (err as Error).message);
    return { users: [], userData: {} };
  }
}

function writeStore(store: PersistedAuthStore): void {
  ensureDataDir();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashSecret(value: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(value, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySecret(value: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashSecret(value, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface SessionPayload {
  uid: string;
  jti: string;
  exp: number;
}

function signSessionToken(userId: string): string {
  const payload: SessionPayload = {
    uid: userId,
    jti: crypto.randomBytes(12).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!payload.uid || !payload.jti || !payload.exp) return null;
    if (Date.now() > payload.exp) return null;
    if (revokedTokenIds.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) cookies[key] = val;
  }
  return cookies;
}

function setSessionCookie(res: Response, token: string): void {
  // AI Studio iframe runs over HTTPS and requires SameSite=None; Secure; Partitioned
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email || null,
    phone: user.phone || null,
    provider: user.provider,
    avatarUrl: user.avatarUrl || null,
    createdAt: user.createdAt,
  };
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed.length > 180) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(trimmed) ? trimmed : null;
}

function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\s\-().]/g, '').trim();
  // Accept +countrycode + digits or standard 8-15 digit phone format
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  if (/^0[1-9]\d{8,11}$/.test(cleaned)) return `+33${cleaned.slice(1)}`;
  if (/^\d{8,15}$/.test(cleaned)) return `+${cleaned}`;
  return null;
}

function isValidAppOrigin(origin: string): boolean {
  return /^https?:\/\/([a-z0-9-]+\.)*(run\.app|localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function resolveAppBaseUrl(req: Request): string {
  const clientOrigin = typeof req.query.origin === 'string' ? req.query.origin.trim() : '';
  if (clientOrigin && isValidAppOrigin(clientOrigin)) {
    return clientOrigin.replace(/\/+$/, '');
  }
  const forwardedHost = (req.headers['x-forwarded-host'] as string) || '';
  const hostHeader = (req.get('host') || '').trim();
  const effectiveHost = (forwardedHost.split(',')[0] || hostHeader).trim();
  if (effectiveHost) {
    const proto = ((req.headers['x-forwarded-proto'] as string) || req.protocol || 'https')
      .split(',')[0]
      .trim();
    const candidate = `${proto}://${effectiveHost}`.replace(/\/+$/, '');
    if (isValidAppOrigin(candidate)) {
      return candidate;
    }
  }
  const envUrl = process.env.APP_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

function getOAuthProviderConfig(provider: 'google' | 'microsoft') {
  if (provider === 'google') {
    const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
    return {
      configured: Boolean(clientId && clientSecret),
      clientId,
      clientSecret,
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      scope: 'openid email profile',
    };
  }
  const clientId = (process.env.MICROSOFT_CLIENT_ID || '').trim();
  const clientSecret = (process.env.MICROSOFT_CLIENT_SECRET || '').trim();
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    authorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    scope: 'openid email profile User.Read',
  };
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
  sessionPayload?: SessionPayload;
}

function isAllowedOrigin(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // Same-origin non-CORS or server call
  const appUrl = process.env.APP_URL;
  if (appUrl && origin === appUrl.replace(/\/+$/, '')) return true;
  return /^https?:\/\/([a-z0-9-]+\.)*(run\.app|localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.method !== 'GET' && !req.headers.authorization && !isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Origine de requête non autorisée.' });
  }
  const token = extractTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expirée ou invalide.' });
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === payload.uid);
  if (!user) {
    return res.status(401).json({ error: 'Compte utilisateur introuvable.' });
  }
  req.authUser = user;
  req.sessionPayload = payload;
  return next();
}

export function getAuthenticatedUserFromRequest(
  req: Request
): { id: string; name: string; avatarUrl?: string | null } | null {
  const token = extractTokenFromRequest(req);
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const store = readStore();
  const user = store.users.find((u) => u.id === payload.uid);
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    avatarUrl: user.avatarUrl || null,
  };
}

export function registerAuthRoutes(app: Express): void {
  // Provider availability & callback configuration notice
  app.get('/api/auth/providers', (req: Request, res: Response) => {
    const baseUrl = resolveAppBaseUrl(req);
    const google = getOAuthProviderConfig('google');
    const microsoft = getOAuthProviderConfig('microsoft');
    return res.json({
      emailEnabled: true,
      phoneEnabled: true,
      smsProviderConfigured: Boolean(process.env.SMS_WEBHOOK_URL),
      google: {
        configured: google.configured,
        callbackUrl: `${baseUrl}/api/auth/oauth/google/callback`,
      },
      microsoft: {
        configured: microsoft.configured,
        callbackUrl: `${baseUrl}/api/auth/oauth/microsoft/callback`,
      },
    });
  });

  // Current signed-in user
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return res.status(200).json({ authenticated: false });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.status(200).json({ authenticated: false });
    }
    const store = readStore();
    const user = store.users.find((u) => u.id === payload.uid);
    if (!user) {
      return res.status(200).json({ authenticated: false });
    }
    const savedData = store.userData[user.id] || {
      logbook: [],
      researchBookmarks: [],
      updatedAt: Date.now(),
    };
    return res.json({
      authenticated: true,
      user: sanitizeUser(user),
      data: savedData,
      sessionToken: token,
    });
  });

  // Email Sign-Up
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { email: rawEmail, password, name } = req.body || {};
    const email = normalizeEmail(rawEmail);
    if (!email) {
      return res.status(400).json({ error: 'Adresse e-mail invalide.' });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res
        .status(400)
        .json({ error: 'Le mot de passe doit contenir entre 8 et 128 caractères.' });
    }

    const displayName =
      typeof name === 'string' && name.trim().length >= 2
        ? name.trim().slice(0, 60)
        : email.split('@')[0];

    const store = readStore();
    const existing = store.users.find(
      (u) => u.email && u.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      return res
        .status(409)
        .json({ error: 'Un compte existe déjà avec cette adresse e-mail.' });
    }

    const { salt, hash } = hashSecret(password);
    const now = Date.now();
    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      name: displayName,
      email,
      provider: 'email',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      updatedAt: now,
    };

    store.users.push(newUser);
    store.userData[newUser.id] = {
      logbook: [],
      researchBookmarks: [],
      updatedAt: now,
    };
    writeStore(store);

    const token = signSessionToken(newUser.id);
    setSessionCookie(res, token);

    return res.status(201).json({
      user: sanitizeUser(newUser),
      data: store.userData[newUser.id],
      sessionToken: token,
    });
  });

  // Email Sign-In
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email: rawEmail, password } = req.body || {};
    const email = normalizeEmail(rawEmail);
    if (!email || typeof password !== 'string') {
      return res.status(400).json({ error: 'E-mail ou mot de passe manquant.' });
    }

    const store = readStore();
    const user = store.users.find(
      (u) =>
        u.email &&
        u.email.toLowerCase() === email.toLowerCase() &&
        u.passwordSalt &&
        u.passwordHash
    );

    if (!user || !user.passwordSalt || !user.passwordHash) {
      return res.status(401).json({ error: 'Identifiants e-mail ou mot de passe incorrects.' });
    }

    const valid = verifySecret(password, user.passwordSalt, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants e-mail ou mot de passe incorrects.' });
    }

    const token = signSessionToken(user.id);
    setSessionCookie(res, token);

    return res.json({
      user: sanitizeUser(user),
      data: store.userData[user.id] || {
        logbook: [],
        researchBookmarks: [],
        updatedAt: Date.now(),
      },
      sessionToken: token,
    });
  });

  // Phone Sign-In Step 1: Request 6-digit verification code
  app.post('/api/auth/phone/request', async (req: Request, res: Response) => {
    const { phone: rawPhone } = req.body || {};
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      return res.status(400).json({
        error: 'Numéro de téléphone invalide. Utilisez le format international (ex: +33612345678).',
      });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const { salt, hash } = hashSecret(code);
    otpChallenges.set(phone, {
      phone,
      codeHash: hash,
      salt,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0,
    });

    const smsWebhook = process.env.SMS_WEBHOOK_URL;
    if (smsWebhook && /^https:\/\//i.test(smsWebhook)) {
      try {
        await fetch(smsWebhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: phone,
            message: `Astro-Ma : votre code de vérification est ${code} (valable 5 min).`,
          }),
        });
        return res.json({
          sent: true,
          phone,
          deliveryMode: 'sms',
        });
      } catch (err) {
        console.warn('SMS webhook delivery error:', (err as Error).message);
      }
    }

    // No SMS provider configured: return preview verification code explicitly for transparent test verification
    return res.json({
      sent: true,
      phone,
      deliveryMode: 'preview',
      previewCode: code,
    });
  });

  // Phone Sign-In Step 2: Verify 6-digit OTP
  app.post('/api/auth/phone/verify', (req: Request, res: Response) => {
    const { phone: rawPhone, code, name } = req.body || {};
    const phone = normalizePhone(rawPhone);
    if (!phone || typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ error: 'Numéro ou code de vérification à 6 chiffres invalide.' });
    }

    const challenge = otpChallenges.get(phone);
    if (!challenge) {
      return res.status(400).json({ error: 'Aucun code actif. Veuillez en demander un nouveau.' });
    }
    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(phone);
      return res.status(400).json({ error: 'Code expiré. Veuillez demander un nouveau code.' });
    }
    if (challenge.attempts >= 5) {
      otpChallenges.delete(phone);
      return res.status(429).json({ error: 'Trop de tentatives. Demandez un nouveau code.' });
    }

    challenge.attempts += 1;
    const isCodeValid = verifySecret(code.trim(), challenge.salt, challenge.codeHash);
    if (!isCodeValid) {
      return res.status(401).json({ error: 'Code de vérification incorrect.' });
    }

    otpChallenges.delete(phone);

    const store = readStore();
    let user = store.users.find((u) => u.phone === phone);
    const now = Date.now();
    if (!user) {
      const displayName =
        typeof name === 'string' && name.trim().length >= 2
          ? name.trim().slice(0, 60)
          : `Explorateur ${phone.slice(-4)}`;
      user = {
        id: `usr_${crypto.randomUUID()}`,
        name: displayName,
        phone,
        provider: 'phone',
        createdAt: now,
        updatedAt: now,
      };
      store.users.push(user);
      store.userData[user.id] = {
        logbook: [],
        researchBookmarks: [],
        updatedAt: now,
      };
      writeStore(store);
    }

    const token = signSessionToken(user.id);
    setSessionCookie(res, token);

    return res.json({
      user: sanitizeUser(user),
      data: store.userData[user.id] || {
        logbook: [],
        researchBookmarks: [],
        updatedAt: now,
      },
      sessionToken: token,
    });
  });

  // OAuth Authorization URL builder (Google & Microsoft)
  app.get('/api/auth/oauth/:provider/url', (req: Request, res: Response) => {
    const provider = req.params.provider;
    if (provider !== 'google' && provider !== 'microsoft') {
      return res.status(400).json({ error: 'Fournisseur OAuth non supporté.' });
    }

    cleanupExpiredOAuthMaps();

    const config = getOAuthProviderConfig(provider);
    const baseUrl = resolveAppBaseUrl(req);
    const redirectUri = `${baseUrl}/api/auth/oauth/${provider}/callback`;

    if (!config.configured) {
      return res.status(503).json({
        configured: false,
        provider,
        callbackUrl: redirectUri,
        error:
          provider === 'google'
            ? 'Connexion / inscription Google non configurée sur le serveur (GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET requis).'
            : 'Connexion / inscription Microsoft non configurée sur le serveur (MICROSOFT_CLIENT_ID et MICROSOFT_CLIENT_SECRET requis).',
      });
    }

    const state = crypto.randomBytes(24).toString('hex');
    const { codeVerifier, codeChallenge } = generatePkcePair();
    oauthStates.set(state, {
      provider,
      redirectUri,
      openerOrigin: baseUrl,
      codeVerifier,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: config.scope,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      prompt: 'select_account',
    });

    if (provider === 'google') {
      params.set('access_type', 'online');
    } else {
      params.set('response_mode', 'query');
    }

    return res.json({
      configured: true,
      callbackUrl: redirectUri,
      url: `${config.authorizeUrl}?${params.toString()}`,
    });
  });

  // Exchange one-time OAuth callback ticket for an in-memory Bearer session token + cookie
  app.post('/api/auth/oauth/exchange', (req: Request, res: Response) => {
    cleanupExpiredOAuthMaps();
    const ticket = typeof req.body?.ticket === 'string' ? req.body.ticket.trim() : '';
    if (!ticket) {
      return res.status(400).json({ error: 'Jeton OAuth manquant.' });
    }

    const entry = oauthExchangeTickets.get(ticket);
    oauthExchangeTickets.delete(ticket);
    if (!entry || Date.now() > entry.expiresAt) {
      return res.status(401).json({ error: 'Session OAuth expirée. Veuillez réessayer.' });
    }

    const store = readStore();
    const user = store.users.find((u) => u.id === entry.userId);
    if (!user) {
      return res.status(401).json({ error: 'Compte utilisateur introuvable.' });
    }

    const sessionToken = signSessionToken(user.id);
    setSessionCookie(res, sessionToken);

    return res.json({
      user: sanitizeUser(user),
      data: store.userData[user.id] || {
        logbook: [],
        researchBookmarks: [],
        updatedAt: Date.now(),
      },
      sessionToken,
      isNewUser: entry.isNewUser,
    });
  });

  // OAuth Callback handler (handles trailing slash variations)
  app.get(
    [
      '/api/auth/oauth/:provider/callback',
      '/api/auth/oauth/:provider/callback/',
    ],
    async (req: Request, res: Response) => {
      const provider = req.params.provider;
      if (provider !== 'google' && provider !== 'microsoft') {
        return res.status(400).send('Fournisseur invalide.');
      }

      const providerLabel = provider === 'google' ? 'Google' : 'Microsoft';
      const sendPopupError = (status: number, friendlyMessage: string, targetOrigin = '*') => {
        const payload = encodeScriptJson({
          type: 'OAUTH_AUTH_ERROR',
          provider,
          error: friendlyMessage,
        });
        return res.status(status).send(`
          <html>
            <body style="background:#04050d;color:#f87171;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;padding:1.5rem;text-align:center;">
              <div style="max-width:420px;">
                <h3 style="margin-bottom:0.5rem;">Échec de l'authentification ${escapeHtml(providerLabel)}</h3>
                <p style="font-size:13px;color:#cbd5e1;line-height:1.5;">${escapeHtml(friendlyMessage)}</p>
              </div>
              <script>
                try {
                  if (window.opener) {
                    window.opener.postMessage(${payload}, ${encodeScriptJson(targetOrigin)});
                  }
                } catch (e) {}
                setTimeout(() => window.close(), 2200);
              </script>
            </body>
          </html>
        `);
      };

      const { code, state, error: oauthError, error_description: oauthErrorDesc } = req.query;
      const savedState = typeof state === 'string' ? oauthStates.get(state) : undefined;
      if (typeof state === 'string') {
        oauthStates.delete(state);
      }
      const targetOrigin =
        savedState?.openerOrigin && isValidAppOrigin(savedState.openerOrigin)
          ? savedState.openerOrigin
          : '*';

      if (oauthError) {
        const detail =
          typeof oauthErrorDesc === 'string' && oauthErrorDesc.trim()
            ? oauthErrorDesc.trim()
            : String(oauthError);
        const msg =
          String(oauthError) === 'access_denied'
            ? `Autorisation ${providerLabel} annulée par l'utilisateur.`
            : `Refus du fournisseur ${providerLabel} : ${detail}`;
        return sendPopupError(400, msg, targetOrigin);
      }

      if (typeof state !== 'string' || typeof code !== 'string') {
        return sendPopupError(400, 'Paramètres OAuth manquants dans la réponse du fournisseur.', targetOrigin);
      }

      if (!savedState || savedState.provider !== provider || Date.now() > savedState.expiresAt) {
        return sendPopupError(
          400,
          'Session OAuth expirée ou invalide. Veuillez relancer la connexion.',
          targetOrigin
        );
      }

      const config = getOAuthProviderConfig(provider);
      if (!config.configured) {
        return sendPopupError(
          503,
          `Fournisseur ${providerLabel} non configuré sur le serveur.`,
          targetOrigin
        );
      }

      try {
        const tokenBody = new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code,
          redirect_uri: savedState.redirectUri,
          grant_type: 'authorization_code',
          code_verifier: savedState.codeVerifier,
        });

        const tokenResp = await fetch(config.tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: tokenBody.toString(),
        });

        const tokenJson = (await tokenResp.json().catch(() => ({}))) as {
          access_token?: string;
          id_token?: string;
          error?: string;
          error_description?: string;
        };

        if (!tokenResp.ok || !tokenJson.access_token) {
          console.error(
            `OAuth ${provider} token exchange error (${tokenResp.status}):`,
            tokenJson.error || 'unknown',
            tokenJson.error_description || ''
          );
          const hint =
            tokenJson.error === 'redirect_uri_mismatch' ||
            String(tokenJson.error_description || '').includes('redirect_uri')
              ? `URI de redirection non autorisée (${savedState.redirectUri}). Vérifiez la configuration OAuth.`
              : `Échec de l'échange OAuth auprès de ${providerLabel} (${tokenJson.error || tokenResp.status}).`;
          return sendPopupError(400, hint, targetOrigin);
        }

        const accessToken = tokenJson.access_token;
        const idClaims = decodeJwtPayloadClaims(tokenJson.id_token);

        let subjectId = '';
        let displayName = '';
        let email: string | undefined;
        let emailVerified = false;

        if (provider === 'google') {
          const profileResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (!profileResp.ok) {
            throw new Error(`Google profile fetch failed (${profileResp.status})`);
          }
          const profile = (await profileResp.json()) as {
            sub?: string;
            id?: string;
            name?: string;
            email?: string;
            email_verified?: boolean;
          };
          subjectId = String(profile.sub || profile.id || idClaims.sub || '');
          email =
            normalizeEmail(profile.email) ||
            normalizeEmail(idClaims.email) ||
            undefined;
          emailVerified = Boolean(profile.email_verified ?? idClaims.email_verified);
          displayName =
            profile.name ||
            (typeof idClaims.name === 'string' ? idClaims.name : '') ||
            (email ? email.split('@')[0] : 'Explorateur Google');
        } else {
          let msProfile: {
            id?: string;
            displayName?: string;
            mail?: string;
            otherMails?: string[];
            userPrincipalName?: string;
          } = {};
          const graphResp = await fetch(
            'https://graph.microsoft.com/v1.0/me?$select=id,displayName,mail,otherMails,userPrincipalName',
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          if (graphResp.ok) {
            msProfile = (await graphResp.json()) as typeof msProfile;
          }

          let oidcProfile: {
            sub?: string;
            name?: string;
            email?: string;
            preferred_username?: string;
          } = {};
          if (!msProfile.id || (!msProfile.mail && !msProfile.userPrincipalName)) {
            const oidcResp = await fetch('https://graph.microsoft.com/oidc/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` },
            }).catch(() => null);
            if (oidcResp && oidcResp.ok) {
              oidcProfile = (await oidcResp.json()) as typeof oidcProfile;
            }
          }

          subjectId = String(
            msProfile.id ||
              oidcProfile.sub ||
              idClaims.oid ||
              idClaims.sub ||
              ''
          );
          email =
            normalizeEmail(msProfile.mail) ||
            normalizeEmail(msProfile.otherMails?.[0]) ||
            normalizeEmail(oidcProfile.email) ||
            normalizeEmail(idClaims.email) ||
            normalizeEmail(oidcProfile.preferred_username) ||
            normalizeEmail(idClaims.preferred_username) ||
            normalizeEmail(msProfile.userPrincipalName) ||
            undefined;
          emailVerified = Boolean(email && (idClaims.email_verified !== false));
          displayName =
            msProfile.displayName ||
            oidcProfile.name ||
            (typeof idClaims.name === 'string' ? idClaims.name : '') ||
            (email ? email.split('@')[0] : 'Explorateur Microsoft');
        }

        if (!subjectId) {
          throw new Error(`Identifiant utilisateur ${providerLabel} manquant`);
        }

        const store = readStore();
        let user = store.users.find(
          (u) => u.provider === provider && u.providerSubjectId === subjectId
        );
        if (!user && email && emailVerified) {
          user = store.users.find(
            (u) => u.email && u.email.toLowerCase() === email.toLowerCase()
          );
        }

        let isNewUser = false;
        const now = Date.now();
        if (!user) {
          isNewUser = true;
          user = {
            id: `usr_${crypto.randomUUID()}`,
            name: displayName.trim().slice(0, 60) || `Explorateur ${providerLabel}`,
            email,
            provider,
            providerSubjectId: subjectId,
            createdAt: now,
            updatedAt: now,
          };
          store.users.push(user);
          store.userData[user.id] = {
            logbook: [],
            researchBookmarks: [],
            updatedAt: now,
          };
        } else {
          user.updatedAt = now;
          if (!user.providerSubjectId) user.providerSubjectId = subjectId;
          if (!user.email && email) user.email = email;
        }
        writeStore(store);

        const sessionToken = signSessionToken(user.id);
        setSessionCookie(res, sessionToken);

        // Also issue a single-use ticket so the parent iframe retrieves its Bearer session reliably
        const ticket = crypto.randomBytes(24).toString('hex');
        oauthExchangeTickets.set(ticket, {
          userId: user.id,
          provider,
          isNewUser,
          expiresAt: Date.now() + 90 * 1000,
        });

        const successPayload = encodeScriptJson({
          type: 'OAUTH_AUTH_SUCCESS',
          provider,
          ticket,
          isNewUser,
        });

        return res.send(`
          <html>
            <body style="background:#04050d;color:#e2e8f0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
              <div style="text-align:center;">
                <p style="font-size:15px;">${isNewUser ? 'Inscription' : 'Connexion'} ${escapeHtml(providerLabel)} réussie.</p>
                <p style="font-size:12px;color:#94a3b8;">Fermeture automatique de la fenêtre...</p>
              </div>
              <script>
                if (window.opener) {
                  window.opener.postMessage(${successPayload}, ${encodeScriptJson(targetOrigin)});
                  window.close();
                } else {
                  window.location.href = '/';
                }
              </script>
            </body>
          </html>
        `);
      } catch (err) {
        console.error('OAuth callback error:', (err as Error).message);
        return sendPopupError(
          500,
          `Impossible de finaliser l'authentification ${providerLabel}. Veuillez réessayer.`,
          targetOrigin
        );
      }
    }
  );

  // Logout
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractTokenFromRequest(req);
    if (token) {
      const payload = verifySessionToken(token);
      if (payload) {
        revokedTokenIds.add(payload.jti);
      }
    }
    clearSessionCookie(res);
    return res.json({ success: true });
  });

  // Delete account and user data
  app.delete('/api/auth/account', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const store = readStore();
    store.users = store.users.filter((u) => u.id !== user.id);
    delete store.userData[user.id];
    writeStore(store);

    if (req.sessionPayload) {
      revokedTokenIds.add(req.sessionPayload.jti);
    }
    clearSessionCookie(res);
    return res.json({ deleted: true });
  });

  // Get authenticated user's persisted data
  app.get('/api/user/data', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const store = readStore();
    const data = store.userData[user.id] || {
      logbook: [],
      researchBookmarks: [],
      updatedAt: Date.now(),
    };
    return res.json({ data });
  });

  // Save authenticated user's data
  app.put('/api/user/data', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body || {};
    const store = readStore();
    const existing: UserSavedData = store.userData[user.id] || {
      logbook: [],
      researchBookmarks: [],
      updatedAt: Date.now(),
    };

    const nextData: UserSavedData = {
      logbook: Array.isArray(body.logbook) ? body.logbook.slice(0, 500) : existing.logbook,
      researchBookmarks: Array.isArray(body.researchBookmarks)
        ? body.researchBookmarks.filter((id: unknown) => typeof id === 'string').slice(0, 200)
        : existing.researchBookmarks,
      preferences:
        body.preferences && typeof body.preferences === 'object'
          ? {
              theme:
                typeof body.preferences.theme === 'string'
                  ? body.preferences.theme
                  : existing.preferences?.theme,
              highContrast:
                typeof body.preferences.highContrast === 'boolean'
                  ? body.preferences.highContrast
                  : existing.preferences?.highContrast,
              textSize:
                typeof body.preferences.textSize === 'string'
                  ? body.preferences.textSize
                  : existing.preferences?.textSize,
              reducedMotion:
                typeof body.preferences.reducedMotion === 'boolean'
                  ? body.preferences.reducedMotion
                  : existing.preferences?.reducedMotion,
            }
          : existing.preferences,
      quizBestScore:
        typeof body.quizBestScore === 'number'
          ? Math.max(body.quizBestScore, existing.quizBestScore || 0)
          : existing.quizBestScore,
      updatedAt: Date.now(),
    };

    store.userData[user.id] = nextData;
    writeStore(store);

    return res.json({ data: nextData });
  });

  // Save or remove user profile photo (validated raster base64 data URL only, never SVG)
  app.put('/api/user/avatar', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const authUser = req.authUser!;
    const rawAvatar = req.body?.avatarUrl;

    if (rawAvatar !== null && typeof rawAvatar !== 'string') {
      return res.status(400).json({ error: 'Format d’image de profil invalide.' });
    }

    let nextAvatar: string | null = null;
    if (typeof rawAvatar === 'string' && rawAvatar.trim()) {
      const cleaned = rawAvatar.trim();
      if (cleaned.length > 650_000) {
        return res.status(400).json({ error: 'Image trop volumineuse (max ~450 Ko).' });
      }
      if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(cleaned)) {
        return res
          .status(400)
          .json({ error: 'Format non supporté. Utilisez PNG, JPEG ou WebP.' });
      }
      nextAvatar = cleaned;
    }

    const store = readStore();
    const target = store.users.find((u) => u.id === authUser.id);
    if (!target) {
      return res.status(404).json({ error: 'Compte utilisateur introuvable.' });
    }
    target.avatarUrl = nextAvatar;
    target.updatedAt = Date.now();
    writeStore(store);

    return res.json({ user: sanitizeUser(target) });
  });
}
