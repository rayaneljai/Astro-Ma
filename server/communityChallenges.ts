import { Express, Request, Response } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';

export interface CommunityReport {
  id: string;
  observerName: string;
  location: string;
  summary: string;
  contributionPoints: number;
  createdAt: number;
}

export interface CommunityContributor {
  observerName: string;
  location: string;
  points: number;
}

export interface ExclusiveBadgeInfo {
  id: string;
  name: string;
  nameEn: string;
  rarity: 'Rare' | 'Épique' | 'Légendaire';
  motif: 'meteor' | 'eclipse' | 'aurora' | 'lunar';
  description: string;
  descriptionEn: string;
}

export interface CommunityEventCampaign {
  id: string;
  title: string;
  titleEn: string;
  eventWindow: string;
  eventWindowEn: string;
  category: 'meteor' | 'eclipse' | 'aurora' | 'lunar';
  unitLabel: string;
  unitLabelEn: string;
  summary: string;
  summaryEn: string;
  targetGoal: number;
  currentProgress: number;
  participantCount: number;
  badge: ExclusiveBadgeInfo;
  reports: CommunityReport[];
  topContributors: CommunityContributor[];
  unlockedBy: string[];
  updatedAt: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const COMMUNITY_FILE = path.join(DATA_DIR, 'astroma-community.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getDefaultCampaigns(): CommunityEventCampaign[] {
  const now = Date.now();
  return [
    {
      id: 'global-meteor-watch',
      title: 'Veille Mondiale : Pluie d’Étoiles Filantes',
      titleEn: 'Global Watch: Meteor Shower Peak',
      eventWindow: 'Pic Géminides & Perséides · Fenêtre active',
      eventWindowEn: 'Geminids & Perseids Peak · Active Window',
      category: 'meteor',
      unitLabel: 'observations de météores',
      unitLabelEn: 'meteor sightings',
      summary:
        'Unissez vos comptages visuels et photographiques depuis tous les fuseaux horaires pour cartographier le taux horaire réel de l’essaim météoritique.',
      summaryEn:
        'Combine visual and camera meteor counts across time zones to chart the live global zenithal hourly rate.',
      targetGoal: 500,
      currentProgress: 445,
      participantCount: 128,
      badge: {
        id: 'badge-meteor-guardian',
        name: 'Observateur des Pluies Célestes',
        nameEn: 'Celestial Meteor Guardian',
        rarity: 'Épique',
        motif: 'meteor',
        description:
          'Décerné aux membres ayant contribué au recensement mondial lors d’un pic d’étoiles filantes.',
        descriptionEn:
          'Awarded to contributors who helped reach the global meteor shower census milestone.',
      },
      reports: [
        {
          id: 'rep-m1',
          observerName: 'Camille D.',
          location: 'Pic du Midi, France',
          summary: '18 météores brillants observés vers les Gémeaux en 40 minutes sous ciel pur.',
          contributionPoints: 25,
          createdAt: now - 3600_000,
        },
        {
          id: 'rep-m2',
          observerName: 'Marc-Antoine L.',
          location: 'Mont-Mégantic, Québec',
          summary: 'Bolide vert capturé au-dessus de l’horizon Est avec traînée persistante de 3 s.',
          contributionPoints: 15,
          createdAt: now - 7200_000,
        },
      ],
      topContributors: [
        { observerName: 'Camille D.', location: 'Pic du Midi', points: 145 },
        { observerName: 'Marc-Antoine L.', location: 'Mont-Mégantic', points: 110 },
        { observerName: 'Sora K.', location: 'Nagano', points: 95 },
      ],
      unlockedBy: [],
      updatedAt: now - 3600_000,
    },
    {
      id: 'global-eclipse-corona',
      title: 'Chaîne Planétaire : Éclipses Solaires 2026–2027',
      titleEn: 'Planetary Chain: Solar Eclipses 2026–2027',
      eventWindow: 'Préparation & Relevés de Couronne',
      eventWindowEn: 'Preparation & Solar Corona Logs',
      category: 'eclipse',
      unitLabel: 'relevés calibrés',
      unitLabelEn: 'calibrated solar logs',
      summary:
        'Rassemblez les mesures de luminosité ambiante, de température et les captures solaires filtrées lors des phases partielles et totales d’éclipse.',
      summaryEn:
        'Collect ambient brightness drops, temperature logs, and filtered solar imagery across eclipse totality corridors.',
      targetGoal: 600,
      currentProgress: 340,
      participantCount: 94,
      badge: {
        id: 'badge-solar-corona',
        name: 'Chasseur de Couronne Solaire',
        nameEn: 'Solar Corona Pathfinder',
        rarity: 'Légendaire',
        motif: 'eclipse',
        description:
          'Badge exclusif célébrant la collecte collaborative de données durant une éclipse solaire.',
        descriptionEn:
          'Exclusive emblem earned through collective scientific logging during a solar eclipse campaign.',
      },
      reports: [
        {
          id: 'rep-e1',
          observerName: 'Nadia B.',
          location: 'Séville, Espagne',
          summary: 'Calibration des filtres solaires ISO 12312-2 validée pour la totalité de 2027.',
          contributionPoints: 20,
          createdAt: now - 10800_000,
        },
      ],
      topContributors: [
        { observerName: 'Nadia B.', location: 'Séville', points: 130 },
        { observerName: 'Lucas M.', location: 'Toulouse', points: 115 },
      ],
      unlockedBy: [],
      updatedAt: now - 10800_000,
    },
    {
      id: 'global-aurora-alert',
      title: 'Réseau Sentinelle : Tempête Aurorale Kp 6+',
      titleEn: 'Sentinel Network: Geomagnetic Aurora Storm',
      eventWindow: 'Surveillance Solaire Continue',
      eventWindowEn: 'Live Solar Activity Watch',
      category: 'aurora',
      unitLabel: 'relevés auroraux',
      unitLabelEn: 'auroral sightings',
      summary:
        'Signalez la visibilité des aurores boréales et australes depuis votre latitude pour tracer en direct la limite sud de l’ovale auroral.',
      summaryEn:
        'Log aurora visibility from your latitude to trace the live equatorward reach of the auroral oval.',
      targetGoal: 450,
      currentProgress: 315,
      participantCount: 82,
      badge: {
        id: 'badge-aurora-sentinel',
        name: 'Sentinelle des Aurores',
        nameEn: 'Aurora Sentinel',
        rarity: 'Épique',
        motif: 'aurora',
        description:
          'Décerné à la communauté ayant cartographié collectivement une tempête géomagnétique.',
        descriptionEn:
          'Unlocked by the global community upon mapping a live geomagnetic storm event.',
      },
      reports: [
        {
          id: 'rep-a1',
          observerName: 'Freja H.',
          location: 'Tromsø, Norvège',
          summary: 'Rideau vert et couronne pourpre visibles jusqu’au zénith sous Kp 6.',
          contributionPoints: 25,
          createdAt: now - 5400_000,
        },
      ],
      topContributors: [
        { observerName: 'Freja H.', location: 'Tromsø', points: 155 },
        { observerName: 'Élodie R.', location: 'Rimouski', points: 85 },
      ],
      unlockedBy: [],
      updatedAt: now - 5400_000,
    },
    {
      id: 'global-lunar-eclipse-watch',
      title: 'Campagne Sélène : Éclipse de Lune & Cratères',
      titleEn: 'Selene Campaign: Lunar Eclipse & Craters',
      eventWindow: 'Observation Lunaire Mondiale',
      eventWindowEn: 'Global Lunar Watch',
      category: 'lunar',
      unitLabel: 'rapports sélènes',
      unitLabelEn: 'lunar reports',
      summary:
        'Évaluez collectivement la teinte cuivrée sur l’échelle de Danjon lors des éclipses lunaires et repérez les impacts météoritiques flash.',
      summaryEn:
        'Record Danjon copper-scale luminosity readings during lunar eclipses and monitor lunar impact flashes.',
      targetGoal: 400,
      currentProgress: 215,
      participantCount: 61,
      badge: {
        id: 'badge-selene-cartographer',
        name: 'Cartographe Sélène',
        nameEn: 'Selene Cartographer',
        rarity: 'Rare',
        motif: 'lunar',
        description:
          'Badge lunaire décerné aux participants de l’observation collective des éclipses de Lune.',
        descriptionEn:
          'Lunar badge awarded to participants of the global lunar eclipse observation drive.',
      },
      reports: [],
      topContributors: [
        { observerName: 'Hugo V.', location: 'Bruxelles', points: 105 },
      ],
      unlockedBy: [],
      updatedAt: now - 14400_000,
    },
  ];
}

function readCampaigns(): CommunityEventCampaign[] {
  ensureDataDir();
  try {
    if (!fs.existsSync(COMMUNITY_FILE)) {
      const defaults = getDefaultCampaigns();
      fs.writeFileSync(COMMUNITY_FILE, JSON.stringify(defaults, null, 2), 'utf8');
      return defaults;
    }
    const raw = fs.readFileSync(COMMUNITY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CommunityEventCampaign[];
    }
  } catch (err) {
    console.warn('Could not read community challenges store, resetting:', err);
  }
  const defaults = getDefaultCampaigns();
  writeCampaigns(defaults);
  return defaults;
}

function writeCampaigns(campaigns: CommunityEventCampaign[]) {
  ensureDataDir();
  fs.writeFileSync(COMMUNITY_FILE, JSON.stringify(campaigns, null, 2), 'utf8');
}

const connectedClients = new Map<WebSocket, { clientId: string; observerName: string }>();
let wssCommunity: WebSocketServer | null = null;

function broadcastCommunityState() {
  if (!wssCommunity) return;
  const campaigns = readCampaigns();
  const payload = JSON.stringify({
    type: 'community:state',
    campaigns,
    onlineObservers: connectedClients.size,
    serverTime: Date.now(),
  });
  wssCommunity.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function mutateContribute(input: {
  campaignId: string;
  observerName: string;
  location: string;
  amount: number;
  summary?: string;
}) {
  const campaigns = readCampaigns();
  const campaign = campaigns.find((c) => c.id === input.campaignId);
  if (!campaign) return null;

  const cleanName = input.observerName.trim().slice(0, 40) || 'Observateur';
  const cleanLocation = input.location.trim().slice(0, 50) || 'Terre';
  const safeAmount = Math.max(1, Math.min(50, Math.round(input.amount || 5)));

  const wasKnown = campaign.topContributors.some(
    (c) => c.observerName.toLowerCase() === cleanName.toLowerCase()
  );
  if (!wasKnown) {
    campaign.participantCount += 1;
  }

  campaign.currentProgress = Math.min(
    campaign.targetGoal * 3,
    campaign.currentProgress + safeAmount
  );

  const existing = campaign.topContributors.find(
    (c) => c.observerName.toLowerCase() === cleanName.toLowerCase()
  );
  if (existing) {
    existing.points += safeAmount;
    if (cleanLocation !== 'Terre') existing.location = cleanLocation;
  } else {
    campaign.topContributors.push({
      observerName: cleanName,
      location: cleanLocation,
      points: safeAmount,
    });
  }
  campaign.topContributors.sort((a, b) => b.points - a.points);
  campaign.topContributors = campaign.topContributors.slice(0, 20);

  if (input.summary && input.summary.trim().length > 0) {
    campaign.reports.unshift({
      id: `rep-${crypto.randomBytes(4).toString('hex')}`,
      observerName: cleanName,
      location: cleanLocation,
      summary: input.summary.trim().slice(0, 260),
      contributionPoints: safeAmount,
      createdAt: Date.now(),
    });
    campaign.reports = campaign.reports.slice(0, 30);
  }

  campaign.updatedAt = Date.now();
  writeCampaigns(campaigns);
  broadcastCommunityState();
  return campaign;
}

function mutateClaimBadge(campaignId: string, observerName: string) {
  const campaigns = readCampaigns();
  const campaign = campaigns.find((c) => c.id === campaignId);
  if (!campaign) return { error: 'Campagne introuvable.' as const };

  if (campaign.currentProgress < campaign.targetGoal) {
    return { error: 'L’objectif collectif mondial n’est pas encore atteint.' as const };
  }

  const cleanName = observerName.trim().slice(0, 40) || 'Observateur';
  if (!campaign.unlockedBy.some((n) => n.toLowerCase() === cleanName.toLowerCase())) {
    campaign.unlockedBy.push(cleanName);
    campaign.updatedAt = Date.now();
    writeCampaigns(campaigns);
    broadcastCommunityState();
  }

  return { campaign };
}

export function setupCommunityChallengesWs(server: http.Server) {
  const wss = new WebSocketServer({ noServer: true });
  wssCommunity = wss;

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '';
    if (reqUrl.startsWith('/ws/community-challenges')) {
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
    });

    ws.send(
      JSON.stringify({
        type: 'community:state',
        campaigns: readCampaigns(),
        onlineObservers: connectedClients.size,
        serverTime: Date.now(),
      })
    );
    broadcastCommunityState();

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'community:join') {
          connectedClients.set(ws, {
            clientId,
            observerName: String(msg.observerName || 'Observateur').trim().slice(0, 40),
          });
          broadcastCommunityState();
          return;
        }

        if (msg.type === 'community:contribute' && msg.campaignId) {
          const info = connectedClients.get(ws);
          mutateContribute({
            campaignId: String(msg.campaignId),
            observerName: String(msg.observerName || info?.observerName || 'Observateur'),
            location: String(msg.location || 'Terre'),
            amount: Number(msg.amount || 10),
            summary: typeof msg.summary === 'string' ? msg.summary : undefined,
          });
          return;
        }

        if (msg.type === 'community:claim_badge' && msg.campaignId) {
          const info = connectedClients.get(ws);
          mutateClaimBadge(
            String(msg.campaignId),
            String(msg.observerName || info?.observerName || 'Observateur')
          );
        }
      } catch (err) {
        console.warn('Invalid WS message on /ws/community-challenges:', err);
      }
    });

    ws.on('close', () => {
      connectedClients.delete(ws);
      broadcastCommunityState();
    });
  });
}

export function registerCommunityChallengeRoutes(app: Express) {
  app.get('/api/community', (_req: Request, res: Response) => {
    return res.json({
      campaigns: readCampaigns(),
      onlineObservers: connectedClients.size,
      serverTime: Date.now(),
    });
  });

  app.post('/api/community/campaigns/:id/contribute', (req: Request, res: Response) => {
    const { observerName, location, amount, summary } = req.body || {};
    const updated = mutateContribute({
      campaignId: req.params.id,
      observerName: String(observerName || 'Observateur'),
      location: String(location || 'Terre'),
      amount: Number(amount || 10),
      summary: typeof summary === 'string' ? summary : undefined,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Campagne introuvable.' });
    }
    return res.json({ campaign: updated, campaigns: readCampaigns() });
  });

  app.post('/api/community/campaigns/:id/claim-badge', (req: Request, res: Response) => {
    const observerName = String(req.body?.observerName || 'Observateur');
    const result = mutateClaimBadge(req.params.id, observerName);
    if ('error' in result) {
      return res.status(400).json({ error: result.error });
    }
    return res.json({ campaign: result.campaign, campaigns: readCampaigns() });
  });
}
