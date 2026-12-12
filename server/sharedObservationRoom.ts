import { Express, Request, Response } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';

export interface ObservationHelpComment {
  id: string;
  author: string;
  tag: 'Identification' | 'Réglage Optique' | 'Conseil Ciel';
  text: string;
  createdAt: number;
}

export interface SharedObservationCapture {
  id: string;
  broadcasterName: string;
  location: string;
  imageDataUrl: string;
  targetName: string;
  arFilter: string;
  azimuth: number;
  altitude: number;
  caption: string;
  helpRequested: boolean;
  helpResolved: boolean;
  applauseCount: number;
  comments: ObservationHelpComment[];
  createdAt: number;
}

export interface RoomObserverPresence {
  clientId: string;
  observerName: string;
  location: string;
  targetLabel: string;
  isStreaming: boolean;
  joinedAt: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const ROOM_FILE = path.join(DATA_DIR, 'astroma-observation-room.json');
const MAX_CAPTURES = 24;
const MAX_IMAGE_DATA_LEN = 750_000;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readCaptures(): SharedObservationCapture[] {
  ensureDataDir();
  if (!fs.existsSync(ROOM_FILE)) {
    fs.writeFileSync(ROOM_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(ROOM_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Recover safely from malformed file
  }
  return [];
}

function writeCaptures(captures: SharedObservationCapture[]) {
  ensureDataDir();
  fs.writeFileSync(ROOM_FILE, JSON.stringify(captures, null, 2), 'utf-8');
}

let wssRoom: WebSocketServer | null = null;
const connectedClients = new Map<WebSocket, RoomObserverPresence>();

function getPresenceList(): RoomObserverPresence[] {
  return Array.from(connectedClients.values()).slice(0, 50);
}

function broadcastRoomState() {
  if (!wssRoom) return;
  const payload = JSON.stringify({
    type: 'room:state',
    captures: readCaptures(),
    onlineObservers: getPresenceList(),
    onlineCount: connectedClients.size,
    serverTime: Date.now(),
  });
  wssRoom.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function sanitizeImageDataUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_IMAGE_DATA_LEN) return null;
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function mutateBroadcastCapture(input: {
  id?: string;
  broadcasterName: string;
  location: string;
  imageDataUrl: string;
  targetName: string;
  arFilter: string;
  azimuth: number;
  altitude: number;
  caption: string;
  helpRequested: boolean;
}) {
  const validImage = sanitizeImageDataUrl(input.imageDataUrl);
  if (!validImage) {
    return { error: 'Image invalide ou trop volumineuse pour la diffusion en direct.' as const };
  }

  const captures = readCaptures();
  const safeId =
    typeof input.id === 'string' && input.id.trim().length > 0
      ? input.id.trim().slice(0, 64)
      : `cap-${crypto.randomBytes(5).toString('hex')}`;

  // Idempotency check
  const existing = captures.find((c) => c.id === safeId);
  if (existing) {
    return { capture: existing };
  }

  const entry: SharedObservationCapture = {
    id: safeId,
    broadcasterName: String(input.broadcasterName || 'Observateur').trim().slice(0, 40) || 'Observateur',
    location: String(input.location || 'Terre').trim().slice(0, 50) || 'Terre',
    imageDataUrl: validImage,
    targetName: String(input.targetName || 'Voûte Céleste').trim().slice(0, 60) || 'Voûte Céleste',
    arFilter: String(input.arFilter || 'spectral').trim().slice(0, 30) || 'spectral',
    azimuth: Number.isFinite(input.azimuth) ? Math.round(input.azimuth) : 0,
    altitude: Number.isFinite(input.altitude) ? Math.round(input.altitude) : 45,
    caption: String(input.caption || '').trim().slice(0, 240),
    helpRequested: Boolean(input.helpRequested),
    helpResolved: false,
    applauseCount: 0,
    comments: [],
    createdAt: Date.now(),
  };

  const next = [entry, ...captures].slice(0, MAX_CAPTURES);
  writeCaptures(next);
  broadcastRoomState();
  return { capture: entry };
}

function mutateAddHelpComment(input: {
  captureId: string;
  commentId?: string;
  author: string;
  tag: ObservationHelpComment['tag'];
  text: string;
}) {
  const cleanText = String(input.text || '').trim().slice(0, 260);
  if (!cleanText) return { error: 'Message requis.' as const };

  const captures = readCaptures();
  const target = captures.find((c) => c.id === input.captureId);
  if (!target) return { error: 'Capture introuvable.' as const };

  const safeCommentId =
    typeof input.commentId === 'string' && input.commentId.trim().length > 0
      ? input.commentId.trim().slice(0, 64)
      : `hlp-${crypto.randomBytes(4).toString('hex')}`;

  if (target.comments.some((c) => c.id === safeCommentId)) {
    return { capture: target };
  }

  const allowedTags: Array<ObservationHelpComment['tag']> = [
    'Identification',
    'Réglage Optique',
    'Conseil Ciel',
  ];
  const safeTag = allowedTags.includes(input.tag) ? input.tag : 'Identification';

  target.comments.push({
    id: safeCommentId,
    author: String(input.author || 'Astronome').trim().slice(0, 40) || 'Astronome',
    tag: safeTag,
    text: cleanText,
    createdAt: Date.now(),
  });
  target.comments = target.comments.slice(-30);

  writeCaptures(captures);
  broadcastRoomState();
  return { capture: target };
}

function mutateApplaudCapture(captureId: string) {
  const captures = readCaptures();
  const target = captures.find((c) => c.id === captureId);
  if (!target) return null;
  target.applauseCount = (target.applauseCount || 0) + 1;
  writeCaptures(captures);
  broadcastRoomState();
  return target;
}

function mutateResolveHelp(captureId: string) {
  const captures = readCaptures();
  const target = captures.find((c) => c.id === captureId);
  if (!target) return null;
  target.helpResolved = true;
  writeCaptures(captures);
  broadcastRoomState();
  return target;
}

export function setupSharedObservationWs(server: http.Server) {
  const wss = new WebSocketServer({ noServer: true });
  wssRoom = wss;

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '';
    if (reqUrl.startsWith('/ws/shared-observation')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    const clientId = crypto.randomBytes(4).toString('hex');
    connectedClients.set(ws, {
      clientId,
      observerName: `Observateur-${Math.floor(100 + Math.random() * 899)}`,
      location: 'Terre',
      targetLabel: 'Ciel nocturne',
      isStreaming: false,
      joinedAt: Date.now(),
    });

    ws.send(
      JSON.stringify({
        type: 'room:state',
        captures: readCaptures(),
        onlineObservers: getPresenceList(),
        onlineCount: connectedClients.size,
        serverTime: Date.now(),
      })
    );
    broadcastRoomState();

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'room:presence') {
          const prev = connectedClients.get(ws);
          if (prev) {
            connectedClients.set(ws, {
              ...prev,
              observerName:
                String(msg.observerName || prev.observerName).trim().slice(0, 40) ||
                prev.observerName,
              location:
                String(msg.location || prev.location).trim().slice(0, 50) || prev.location,
              targetLabel:
                String(msg.targetLabel || prev.targetLabel).trim().slice(0, 60) ||
                prev.targetLabel,
              isStreaming: Boolean(msg.isStreaming),
            });
            broadcastRoomState();
          }
          return;
        }

        if (msg.type === 'capture:broadcast') {
          const prev = connectedClients.get(ws);
          mutateBroadcastCapture({
            id: typeof msg.id === 'string' ? msg.id : undefined,
            broadcasterName: String(msg.broadcasterName || prev?.observerName || 'Observateur'),
            location: String(msg.location || prev?.location || 'Terre'),
            imageDataUrl: String(msg.imageDataUrl || ''),
            targetName: String(msg.targetName || 'Voûte Céleste'),
            arFilter: String(msg.arFilter || 'spectral'),
            azimuth: Number(msg.azimuth ?? 0),
            altitude: Number(msg.altitude ?? 45),
            caption: String(msg.caption || ''),
            helpRequested: Boolean(msg.helpRequested),
          });
          return;
        }

        if (msg.type === 'capture:help' && msg.captureId) {
          const prev = connectedClients.get(ws);
          mutateAddHelpComment({
            captureId: String(msg.captureId),
            commentId: typeof msg.commentId === 'string' ? msg.commentId : undefined,
            author: String(msg.author || prev?.observerName || 'Astronome'),
            tag: msg.tag as ObservationHelpComment['tag'],
            text: String(msg.text || ''),
          });
          return;
        }

        if (msg.type === 'capture:applaud' && msg.captureId) {
          mutateApplaudCapture(String(msg.captureId));
          return;
        }

        if (msg.type === 'capture:resolve' && msg.captureId) {
          mutateResolveHelp(String(msg.captureId));
        }
      } catch {
        // Ignore malformed WS payloads
      }
    });

    ws.on('close', () => {
      connectedClients.delete(ws);
      broadcastRoomState();
    });
  });
}

export function registerSharedObservationRoutes(app: Express) {
  app.get('/api/observation-room', (_req: Request, res: Response) => {
    return res.json({
      captures: readCaptures(),
      onlineObservers: getPresenceList(),
      onlineCount: connectedClients.size,
      serverTime: Date.now(),
    });
  });

  app.post('/api/observation-room/broadcast', (req: Request, res: Response) => {
    const body = req.body || {};
    const result = mutateBroadcastCapture({
      id: typeof body.id === 'string' ? body.id : undefined,
      broadcasterName: String(body.broadcasterName || 'Observateur'),
      location: String(body.location || 'Terre'),
      imageDataUrl: String(body.imageDataUrl || ''),
      targetName: String(body.targetName || 'Voûte Céleste'),
      arFilter: String(body.arFilter || 'spectral'),
      azimuth: Number(body.azimuth ?? 0),
      altitude: Number(body.altitude ?? 45),
      caption: String(body.caption || ''),
      helpRequested: Boolean(body.helpRequested),
    });
    if ('error' in result) {
      return res.status(400).json({ error: result.error });
    }
    return res.status(201).json({ capture: result.capture });
  });

  app.post('/api/observation-room/captures/:id/help', (req: Request, res: Response) => {
    const { author, tag, text, commentId } = req.body || {};
    const result = mutateAddHelpComment({
      captureId: String(req.params.id),
      commentId: typeof commentId === 'string' ? commentId : undefined,
      author: String(author || 'Astronome'),
      tag: tag as ObservationHelpComment['tag'],
      text: String(text || ''),
    });
    if ('error' in result) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ capture: result.capture });
  });

  app.post('/api/observation-room/captures/:id/applaud', (req: Request, res: Response) => {
    const updated = mutateApplaudCapture(String(req.params.id));
    if (!updated) {
      return res.status(404).json({ error: 'Capture introuvable.' });
    }
    return res.json({ capture: updated });
  });

  app.post('/api/observation-room/captures/:id/resolve', (req: Request, res: Response) => {
    const updated = mutateResolveHelp(String(req.params.id));
    if (!updated) {
      return res.status(404).json({ error: 'Capture introuvable.' });
    }
    return res.json({ capture: updated });
  });
}
