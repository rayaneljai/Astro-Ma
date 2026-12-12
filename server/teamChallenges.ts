import { Express, Request, Response } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';

export interface TeamTask {
  id: string;
  label: string;
  labelEn: string;
  points: number;
  completed: boolean;
  completedBy?: string;
  completedAt?: number;
}

export interface TeamNote {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

export interface TeamContribution {
  memberName: string;
  points: number;
}

export interface TeamChallengeMission {
  id: string;
  title: string;
  titleEn: string;
  domain: 'Lunaires' | 'Exoplanètes' | 'Mars' | 'Héliophysique' | 'Système Solaire';
  difficulty: 'Stratégique' | 'Avancé' | 'Critique';
  summary: string;
  summaryEn: string;
  targetPoints: number;
  currentPoints: number;
  tasks: TeamTask[];
  notes: TeamNote[];
  contributors: TeamContribution[];
  createdBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface OnlineSquadMember {
  clientId: string;
  name: string;
  role: string;
  joinedAt: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const TEAMS_FILE = path.join(DATA_DIR, 'astroma-teams.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getDefaultMissions(): TeamChallengeMission[] {
  const now = Date.now();
  return [
    {
      id: 'artemis-lunar-base',
      title: 'Projet Artemis : Base Polaire Lunaire',
      titleEn: 'Project Artemis: Lunar South Pole Base',
      domain: 'Lunaires',
      difficulty: 'Critique',
      summary:
        'Coordonnez la cartographie des cratères ombragés du pôle Sud lunaire, l’extraction de glace d’eau et la mise en service du bras Canadarm3 sur Gateway.',
      summaryEn:
        'Coordinate South Pole shadowed crater mapping, water-ice extraction analysis, and Canadarm3 deployment on Lunar Gateway.',
      targetPoints: 500,
      currentPoints: 185,
      tasks: [
        {
          id: 't-art-1',
          label: 'Cartographier le cratère Shackleton (glace permanente)',
          labelEn: 'Map Shackleton crater permanent water-ice deposits',
          points: 110,
          completed: true,
          completedBy: 'Cmdt. Pesquet',
          completedAt: now - 7200_000,
        },
        {
          id: 't-art-2',
          label: 'Valider le protocole robotique Canadarm3 / Gateway',
          labelEn: 'Validate Canadarm3 / Gateway orbital robotics protocol',
          points: 130,
          completed: false,
        },
        {
          id: 't-art-3',
          label: 'Analyser le régolithe pour production d’oxygène ISRU',
          labelEn: 'Analyze lunar regolith for ISRU oxygen extraction',
          points: 120,
          completed: false,
        },
        {
          id: 't-art-4',
          label: 'Déployer le bouclier anti-radiations solaires de l’habitat',
          labelEn: 'Deploy habitat solar radiation shielding array',
          points: 140,
          completed: false,
        },
      ],
      notes: [
        {
          id: 'n-art-1',
          author: 'Cmdt. Pesquet',
          text: 'Relevés altimétriques LRO confirmés sur la crête de Shackleton : ensoleillement à 86% pour les panneaux solaires.',
          createdAt: now - 5400_000,
        },
      ],
      contributors: [
        { memberName: 'Cmdt. Pesquet', points: 110 },
        { memberName: 'Dr. Saint-Jacques', points: 75 },
      ],
      createdBy: 'Astro-Ma Command',
      createdAt: now - 86400_000,
      updatedAt: now - 5400_000,
    },
    {
      id: 'jwst-exoplanets',
      title: 'Réseau Exoplanètes JWST & Biosignatures',
      titleEn: 'JWST Exoplanet Network & Biosignatures',
      domain: 'Exoplanètes',
      difficulty: 'Critique',
      summary:
        'Analysez en équipe les spectres de transmission infrarouges des mondes TRAPPIST-1e et K2-18b pour identifier vapeur d’eau, méthane et CO₂.',
      summaryEn:
        'Collaboratively analyze infrared transmission spectra of TRAPPIST-1e and K2-18b for water vapor, methane, and CO2.',
      targetPoints: 600,
      currentPoints: 240,
      tasks: [
        {
          id: 't-jwst-1',
          label: 'Calibrer le spectrographe NIRSpec (2,5 – 5,0 µm)',
          labelEn: 'Calibrate NIRSpec spectrograph (2.5 – 5.0 µm)',
          points: 140,
          completed: true,
          completedBy: 'Équipe STScI',
          completedAt: now - 10800_000,
        },
        {
          id: 't-jwst-2',
          label: 'Modéliser le spectre atmosphérique de TRAPPIST-1e',
          labelEn: 'Model TRAPPIST-1e atmospheric transmission spectrum',
          points: 160,
          completed: false,
        },
        {
          id: 't-jwst-3',
          label: 'Confirmer les raies d’absorption méthane / DMS sur K2-18b',
          labelEn: 'Verify methane / DMS absorption bands on K2-18b',
          points: 150,
          completed: false,
        },
        {
          id: 't-jwst-4',
          label: 'Publier l’atlas spectral multi-observatoires',
          labelEn: 'Publish multi-observatory spectral atlas',
          points: 150,
          completed: false,
        },
      ],
      notes: [
        {
          id: 'n-jwst-1',
          author: 'Équipe STScI',
          text: 'Transit #4 enregistré avec un rapport signal/bruit exceptionnel autour de K2-18b.',
          createdAt: now - 3600_000,
        },
      ],
      contributors: [
        { memberName: 'Équipe STScI', points: 140 },
        { memberName: 'Observatoire Québec', points: 100 },
      ],
      createdBy: 'Astro-Ma Command',
      createdAt: now - 172800_000,
      updatedAt: now - 3600_000,
    },
    {
      id: 'mars-sample-jezero',
      title: 'Mars Sample Return : Delta du Cratère Jezero',
      titleEn: 'Mars Sample Return: Jezero Crater Delta',
      domain: 'Mars',
      difficulty: 'Avancé',
      summary:
        'Sélectionnez les carottes sédimentaires les plus prometteuses de Perseverance et planifiez le rendez-vous orbital de retour vers la Terre.',
      summaryEn:
        'Select top sedimentary core samples from Perseverance and coordinate orbital sample-return rendezvous.',
      targetPoints: 550,
      currentPoints: 150,
      tasks: [
        {
          id: 't-mars-1',
          label: 'Trier les tubes de roche argileuse du delta de Jezero',
          labelEn: 'Rank clay-rich rock core tubes from Jezero delta',
          points: 150,
          completed: true,
          completedBy: 'JPL Rovers',
          completedAt: now - 14400_000,
        },
        {
          id: 't-mars-2',
          label: 'Calculer la fenêtre de lancement Hohmann Mars → Terre',
          labelEn: 'Compute Mars → Earth Hohmann return launch window',
          points: 130,
          completed: false,
        },
        {
          id: 't-mars-3',
          label: 'Tester l’enceinte de confinement biologique niveau 4',
          labelEn: 'Test planetary protection level-4 containment vessel',
          points: 140,
          completed: false,
        },
        {
          id: 't-mars-4',
          label: 'Valider l’atterrissage de précision dans l’Utah',
          labelEn: 'Validate precision re-entry capsule recovery corridor',
          points: 130,
          completed: false,
        },
      ],
      notes: [],
      contributors: [{ memberName: 'JPL Rovers', points: 150 }],
      createdBy: 'Astro-Ma Command',
      createdAt: now - 259200_000,
      updatedAt: now - 14400_000,
    },
    {
      id: 'solar-shield-l1',
      title: 'Bouclier Solaire L1 & Météo Géomagnétique',
      titleEn: 'L1 Solar Shield & Geomagnetic Space Weather',
      domain: 'Héliophysique',
      difficulty: 'Stratégique',
      summary:
        'Surveillez les éjections de masse coronale (CME) au point de Lagrange L1 pour protéger les satellites et prédire les aurores mondiales.',
      summaryEn:
        'Monitor coronal mass ejections at Lagrange L1 to safeguard satellites and forecast global auroral ovals.',
      targetPoints: 450,
      currentPoints: 95,
      tasks: [
        {
          id: 't-sol-1',
          label: 'Relever la vitesse du vent solaire au point L1 (> 500 km/s)',
          labelEn: 'Record solar wind velocity telemetry at Lagrange L1',
          points: 95,
          completed: true,
          completedBy: 'Veille Kp',
          completedAt: now - 4000_000,
        },
        {
          id: 't-sol-2',
          label: 'Cartographier l’expansion de l’ovale auroral (Kp 5 à 7)',
          labelEn: 'Map auroral oval latitude reach for Kp 5–7 storms',
          points: 120,
          completed: false,
        },
        {
          id: 't-sol-3',
          label: 'Mettre les télescopes en orbite géostationnaire en mode sûr',
          labelEn: 'Trigger safe-mode alerts for geostationary observatories',
          points: 115,
          completed: false,
        },
        {
          id: 't-sol-4',
          label: 'Diffuser le bulletin auroral mondial en temps réel',
          labelEn: 'Publish live global aurora visibility forecast',
          points: 120,
          completed: false,
        },
      ],
      notes: [],
      contributors: [{ memberName: 'Veille Kp', points: 95 }],
      createdBy: 'Astro-Ma Command',
      createdAt: now - 345600_000,
      updatedAt: now - 4000_000,
    },
  ];
}

function readMissions(): TeamChallengeMission[] {
  ensureDataDir();
  try {
    if (!fs.existsSync(TEAMS_FILE)) {
      const defaults = getDefaultMissions();
      fs.writeFileSync(TEAMS_FILE, JSON.stringify(defaults, null, 2), 'utf8');
      return defaults;
    }
    const raw = fs.readFileSync(TEAMS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as TeamChallengeMission[];
    }
  } catch (err) {
    console.warn('Could not read teams store, resetting defaults:', err);
  }
  const defaults = getDefaultMissions();
  writeMissions(defaults);
  return defaults;
}

function writeMissions(missions: TeamChallengeMission[]) {
  ensureDataDir();
  fs.writeFileSync(TEAMS_FILE, JSON.stringify(missions, null, 2), 'utf8');
}

const activeMembers = new Map<WebSocket, OnlineSquadMember>();
let wssInstance: WebSocketServer | null = null;

function getOnlineMembersList(): OnlineSquadMember[] {
  return Array.from(activeMembers.values());
}

function broadcastTeamState() {
  if (!wssInstance) return;
  const missions = readMissions();
  const payload = JSON.stringify({
    type: 'team:state',
    missions,
    onlineMembers: getOnlineMembersList(),
    serverTime: Date.now(),
  });
  wssInstance.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function addContributorPoints(
  mission: TeamChallengeMission,
  memberName: string,
  delta: number
) {
  const cleanName = memberName.trim().slice(0, 40) || 'Astronaute';
  const existing = mission.contributors.find(
    (c) => c.memberName.toLowerCase() === cleanName.toLowerCase()
  );
  if (existing) {
    existing.points = Math.max(0, existing.points + delta);
  } else if (delta > 0) {
    mission.contributors.push({ memberName: cleanName, points: delta });
  }
  mission.contributors.sort((a, b) => b.points - a.points);
}

function mutateToggleTask(missionId: string, taskId: string, memberName: string) {
  const missions = readMissions();
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) return null;
  const task = mission.tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const cleanAuthor = memberName.trim().slice(0, 40) || 'Astronaute';
  if (task.completed) {
    task.completed = false;
    delete task.completedBy;
    delete task.completedAt;
    mission.currentPoints = Math.max(0, mission.currentPoints - task.points);
    addContributorPoints(mission, cleanAuthor, -task.points);
  } else {
    task.completed = true;
    task.completedBy = cleanAuthor;
    task.completedAt = Date.now();
    mission.currentPoints = Math.min(
      mission.targetPoints * 2,
      mission.currentPoints + task.points
    );
    addContributorPoints(mission, cleanAuthor, task.points);
  }
  mission.updatedAt = Date.now();
  writeMissions(missions);
  broadcastTeamState();
  return mission;
}

function mutateContribute(missionId: string, memberName: string, points: number) {
  const missions = readMissions();
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) return null;

  const safePoints = Math.max(5, Math.min(100, Math.round(points || 25)));
  const cleanAuthor = memberName.trim().slice(0, 40) || 'Astronaute';
  mission.currentPoints = Math.min(mission.targetPoints * 2, mission.currentPoints + safePoints);
  addContributorPoints(mission, cleanAuthor, safePoints);
  mission.updatedAt = Date.now();
  writeMissions(missions);
  broadcastTeamState();
  return mission;
}

function mutateAddNote(missionId: string, author: string, text: string) {
  const cleanText = text.trim().slice(0, 320);
  if (!cleanText) return null;
  const missions = readMissions();
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) return null;

  const cleanAuthor = author.trim().slice(0, 40) || 'Astronaute';
  mission.notes.unshift({
    id: `note-${crypto.randomBytes(4).toString('hex')}`,
    author: cleanAuthor,
    text: cleanText,
    createdAt: Date.now(),
  });
  mission.notes = mission.notes.slice(0, 25);
  mission.updatedAt = Date.now();
  writeMissions(missions);
  broadcastTeamState();
  return mission;
}

function mutateCreateMission(input: {
  title: string;
  summary: string;
  domain?: TeamChallengeMission['domain'];
  difficulty?: TeamChallengeMission['difficulty'];
  targetPoints?: number;
  createdBy?: string;
  tasks?: string[];
}) {
  const cleanTitle = input.title.trim().slice(0, 90);
  const cleanSummary = input.summary.trim().slice(0, 320);
  if (!cleanTitle || !cleanSummary) return null;

  const missions = readMissions();
  const now = Date.now();
  const rawTasks = (input.tasks || [])
    .map((t) => t.trim())
    .filter((t) => t.length > 2)
    .slice(0, 5);

  const taskLabels =
    rawTasks.length > 0
      ? rawTasks
      : [
          'Acquisition des données télémétriques initiales',
          'Analyse spectrale & modélisation collaborative',
          'Validation scientifique & rapport de mission',
        ];

  const targetPoints = Math.max(200, Math.min(1200, Number(input.targetPoints) || 400));
  const perTask = Math.max(40, Math.round(targetPoints / (taskLabels.length + 1)));
  const creator = (input.createdBy || 'Commandant').trim().slice(0, 40);

  const newMission: TeamChallengeMission = {
    id: `team-${crypto.randomBytes(4).toString('hex')}`,
    title: cleanTitle,
    titleEn: cleanTitle,
    domain: input.domain || 'Système Solaire',
    difficulty: input.difficulty || 'Avancé',
    summary: cleanSummary,
    summaryEn: cleanSummary,
    targetPoints,
    currentPoints: 0,
    tasks: taskLabels.map((lbl, idx) => ({
      id: `task-${now}-${idx}`,
      label: lbl,
      labelEn: lbl,
      points: perTask,
      completed: false,
    })),
    notes: [
      {
        id: `note-${now}`,
        author: creator,
        text: 'Mission coopérative initialisée. L’équipage peut désormais réclamer et valider les objectifs.',
        createdAt: now,
      },
    ],
    contributors: [],
    createdBy: creator,
    createdAt: now,
    updatedAt: now,
  };

  missions.unshift(newMission);
  writeMissions(missions);
  broadcastTeamState();
  return newMission;
}

export function setupTeamChallengesWs(server: http.Server) {
  const wss = new WebSocketServer({ noServer: true });
  wssInstance = wss;

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url || '';
    if (reqUrl.startsWith('/ws/team-challenges')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    const defaultMember: OnlineSquadMember = {
      clientId: crypto.randomBytes(4).toString('hex'),
      name: `Explorateur-${Math.floor(100 + Math.random() * 899)}`,
      role: 'Spécialiste Charge Utile',
      joinedAt: Date.now(),
    };
    activeMembers.set(ws, defaultMember);

    // Send initial authoritative state immediately
    ws.send(
      JSON.stringify({
        type: 'team:state',
        missions: readMissions(),
        onlineMembers: getOnlineMembersList(),
        selfClientId: defaultMember.clientId,
        serverTime: Date.now(),
      })
    );
    broadcastTeamState();

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'team:join') {
          const current = activeMembers.get(ws) || defaultMember;
          activeMembers.set(ws, {
            ...current,
            name: String(msg.name || current.name).trim().slice(0, 40) || current.name,
            role: String(msg.role || current.role).trim().slice(0, 40) || current.role,
          });
          broadcastTeamState();
          return;
        }

        if (msg.type === 'team:toggle_task' && msg.missionId && msg.taskId) {
          const member = activeMembers.get(ws);
          mutateToggleTask(
            String(msg.missionId),
            String(msg.taskId),
            String(msg.memberName || member?.name || 'Astronaute')
          );
          return;
        }

        if (msg.type === 'team:contribute' && msg.missionId) {
          const member = activeMembers.get(ws);
          mutateContribute(
            String(msg.missionId),
            String(msg.memberName || member?.name || 'Astronaute'),
            Number(msg.points || 25)
          );
          return;
        }

        if (msg.type === 'team:note' && msg.missionId && msg.text) {
          const member = activeMembers.get(ws);
          mutateAddNote(
            String(msg.missionId),
            String(msg.author || member?.name || 'Astronaute'),
            String(msg.text)
          );
          return;
        }

        if (msg.type === 'team:create_mission' && msg.title && msg.summary) {
          const member = activeMembers.get(ws);
          mutateCreateMission({
            title: String(msg.title),
            summary: String(msg.summary),
            domain: msg.domain,
            difficulty: msg.difficulty,
            targetPoints: Number(msg.targetPoints || 400),
            createdBy: String(msg.createdBy || member?.name || 'Commandant'),
            tasks: Array.isArray(msg.tasks) ? msg.tasks.map(String) : undefined,
          });
        }
      } catch (err) {
        console.warn('Invalid WS message on /ws/team-challenges:', err);
      }
    });

    ws.on('close', () => {
      activeMembers.delete(ws);
      broadcastTeamState();
    });
  });
}

export function registerTeamChallengeRoutes(app: Express) {
  app.get('/api/teams', (_req: Request, res: Response) => {
    return res.json({
      missions: readMissions(),
      onlineMembers: getOnlineMembersList(),
      serverTime: Date.now(),
    });
  });

  app.post('/api/teams/missions', (req: Request, res: Response) => {
    const { title, summary, domain, difficulty, targetPoints, createdBy, tasks } = req.body || {};
    if (!title || !summary) {
      return res.status(400).json({ error: 'Titre et résumé requis.' });
    }
    const created = mutateCreateMission({
      title: String(title),
      summary: String(summary),
      domain,
      difficulty,
      targetPoints: Number(targetPoints || 400),
      createdBy: String(createdBy || 'Commandant'),
      tasks: Array.isArray(tasks) ? tasks.map(String) : undefined,
    });
    if (!created) {
      return res.status(400).json({ error: 'Paramètres de mission invalides.' });
    }
    return res.status(201).json({ mission: created, missions: readMissions() });
  });

  app.post('/api/teams/missions/:id/tasks/:taskId/toggle', (req: Request, res: Response) => {
    const memberName = String(req.body?.memberName || 'Astronaute');
    const updated = mutateToggleTask(req.params.id, req.params.taskId, memberName);
    if (!updated) {
      return res.status(404).json({ error: 'Mission ou objectif introuvable.' });
    }
    return res.json({ mission: updated, missions: readMissions() });
  });

  app.post('/api/teams/missions/:id/contribute', (req: Request, res: Response) => {
    const memberName = String(req.body?.memberName || 'Astronaute');
    const points = Number(req.body?.points || 25);
    const updated = mutateContribute(req.params.id, memberName, points);
    if (!updated) {
      return res.status(404).json({ error: 'Mission introuvable.' });
    }
    return res.json({ mission: updated, missions: readMissions() });
  });

  app.post('/api/teams/missions/:id/notes', (req: Request, res: Response) => {
    const author = String(req.body?.author || 'Astronaute');
    const text = String(req.body?.text || '');
    const updated = mutateAddNote(req.params.id, author, text);
    if (!updated) {
      return res.status(400).json({ error: 'Note vide ou mission introuvable.' });
    }
    return res.json({ mission: updated, missions: readMissions() });
  });
}
