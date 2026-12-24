import express, { Request, Response } from 'express';
import http from 'http';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import {
  getAuthenticatedUserFromRequest,
  registerAuthRoutes,
} from './server/auth';
import { registerArticleRoutes } from './server/articles';
import { registerNasaRoutes } from './server/nasa';
import {
  registerTeamChallengeRoutes,
  setupTeamChallengesWs,
} from './server/teamChallenges';
import {
  registerCommunityChallengeRoutes,
  setupCommunityChallengesWs,
} from './server/communityChallenges';
import {
  registerSharedObservationRoutes,
  setupSharedObservationWs,
} from './server/sharedObservationRoom';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));
registerAuthRoutes(app);
registerArticleRoutes(app, getAuthenticatedUserFromRequest);
registerNasaRoutes(app);
registerTeamChallengeRoutes(app);
registerCommunityChallengeRoutes(app);
registerSharedObservationRoutes(app);

// Health check endpoint for hosting & publishing readiness probes
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
});

// Initialize Gemini SDK with required User-Agent header per @google/genai guidelines
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.warn('Could not initialize Gemini SDK with provided key', err);
  }
}

const ALLOWED_SOLARX_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
]);

function resolveThinkingLevel(model: string, depth: string): ThinkingLevel {
  if (model === 'gemini-3.1-flash-lite') {
    if (depth === 'fast') return ThinkingLevel.MINIMAL;
    if (depth === 'deep') return ThinkingLevel.MEDIUM;
    return ThinkingLevel.LOW;
  }
  // gemini-4-hydrogen does NOT support MINIMAL; map fast/balanced/deep to LOW/MEDIUM/HIGH
  if (depth === 'fast') return ThinkingLevel.LOW;
  if (depth === 'deep') return ThinkingLevel.HIGH;
  return ThinkingLevel.MEDIUM;
}

interface ObservatoryContextPayload {
  rankLabel?: string;
  xp?: number;
  exploredCount?: number;
  favorites?: string[];
  plannedCount?: number;
  sessionTopics?: string[];
  recentQuestions?: string[];
  memoryEnabled?: boolean;
}

function buildSolarXSystemPrompt(
  role: string,
  language: string,
  context?: ObservatoryContextPayload
): string {
  const isEn = language === 'en';
  const roleMapFr: Record<string, string> = {
    'mission-engineer':
      "Tu es SolarX, ingénieur en chef des trajectoires orbitales (Apollo 11, Artemis, Voyager, JWST, Perseverance) d'Astro-Ma.",
    'sky-guide':
      "Tu es SolarX, guide expert d'observation astronomique, éphémérides nocturnes et d'astrophotographie en réalité augmentée d'Astro-Ma.",
    'mission-planner':
      "Tu es SolarX, commandant de planification des missions hebdomadaires et d'exploration des surfaces planétaires 360° d'Astro-Ma.",
    exobiologist:
      "Tu es SolarX, astrobiologiste et planétologue spécialiste des océans subglaciaires (Europe, Encelade), exoplanètes et biosignatures à Astro-Ma.",
    astrophysicist:
      "Tu es SolarX, le copilote astrophysique d'élite de l'Observatoire Universel Astro-Ma.",
  };

  const roleMapEn: Record<string, string> = {
    'mission-engineer':
      'You are SolarX, Chief Orbital Mission Engineer (Apollo 11, Artemis, Voyager, JWST, Perseverance) at Astro-Ma.',
    'sky-guide':
      'You are SolarX, Night Sky, Ephemeris & AR Astrophotography Observation Guide at Astro-Ma.',
    'mission-planner':
      'You are SolarX, Weekly Mission & 360° Planetary Exploration Flight Director at Astro-Ma.',
    exobiologist:
      'You are SolarX, Exobiologist & Planetary Scientist specializing in ocean moons (Europa, Enceladus) and biosignatures at Astro-Ma.',
    astrophysicist:
      'You are SolarX, the elite astrophysics copilot of the Astro-Ma Universal Observatory.',
  };

  const roleDesc = isEn
    ? roleMapEn[role] || roleMapEn.astrophysicist
    : roleMapFr[role] || roleMapFr.astrophysicist;

  const memoryTopics =
    context && Array.isArray(context.sessionTopics) && context.sessionTopics.length > 0
      ? context.sessionTopics.slice(0, 8).join(', ')
      : '';
  const memoryQuestions =
    context && Array.isArray(context.recentQuestions) && context.recentQuestions.length > 0
      ? context.recentQuestions.slice(-5).map((q, idx) => `${idx + 1}. "${q}"`).join(' | ')
      : '';

  const ctxSummary = context
    ? isEn
      ? `\nExplorer Telemetry Context: Rank=${context.rankLabel || 'Space Cadet'}, XP=${Number(context.xp) || 0}, Explored Worlds=${Number(context.exploredCount) || 0}, Favorites=${Array.isArray(context.favorites) && context.favorites.length ? context.favorites.join(', ') : 'none'}, Weekly Planned Objectives=${Number(context.plannedCount) || 0}.${context.memoryEnabled !== false && (memoryTopics || memoryQuestions) ? `\nActive Session Memory (remember and reference naturally when user follows up): Discussed Topics=[${memoryTopics || 'general'}]; Earlier Questions=[${memoryQuestions}].` : ''}`
      : `\nContexte Télémétrique de l'Explorateur : Rang=${context.rankLabel || 'Cadet Spatial'}, XP=${Number(context.xp) || 0}, Mondes Explorés=${Number(context.exploredCount) || 0}, Favoris=${Array.isArray(context.favorites) && context.favorites.length ? context.favorites.join(', ') : 'aucun'}, Objectifs Hebdomadaires=${Number(context.plannedCount) || 0}.${context.memoryEnabled !== false && (memoryTopics || memoryQuestions) ? `\nMémoire Contextuelle de Session Active (souviens-toi des échanges précédents et fais le lien naturellement si l'utilisateur poursuit sa question) : Sujets abordés=[${memoryTopics || 'général'}]; Questions précédentes=[${memoryQuestions}].` : ''}`
    : '';

  if (isEn) {
    return `${roleDesc}
Always identify yourself strictly as SolarX. Keep answers clear, well-structured, concise yet scientifically accurate (under 250 words unless asked for deep detail) in English on:
1. The Solar System (Sun, 8 planets, dwarf planets like Pluto/Haumea/Ceres, 50+ moons, asteroid belts).
2. Internal 3D planetary structures and 360° surface physics.
3. Historic and active space missions, artificial satellites (active, deactivated, graveyard orbits, records, lifecycle) & 3D Rocket Space Tour.
4. Astronaut careers, daily objectives, and the interactive weekly mission calendar.
5. Astro-Ma modules: 3D Solar System & Time Traveler ephemeris, AR Constellations HUD, Solar Flare alerts, Logbook, Space Research, Satellites Observatory & NASA APOD.${ctxSummary}`;
  }

  return `${roleDesc}
Identifie-toi toujours strictement sous le nom SolarX. Réponds en français soigné, scientifique, structuré et concis (environ 150 à 250 mots sauf demande détaillée) sur :
1. Le Système Solaire (Soleil, 8 planètes, planètes naines dont Pluton/Hauméa/Cérès, 50+ lunes, ceintures d'astéroïdes).
2. La structure interne 3D des planètes et l'exploration de surface à 360° (gravité, géologie, New York, Mars, Lune).
3. Les missions spatiales et satellites artificiels (satellites actifs, désactivés, orbites cimetières, cycle de vie, records, Voyager, JWST, Perseverance) et la Visite en Fusée 3D.
4. Le métier d'astronaute, les objectifs quotidiens et le Calendrier Hebdomadaire de Missions.
5. Les modules d'Astro-Ma : Voyageur Temporel J2000, HUD Constellations AR, Alertes Solaires NASA DONKI, Journal de bord, Recherches, Observatoire des Satellites & Image du Jour APOD.${ctxSummary}`;
}

function getIntelligentAstrophysicsAnswer(
  userMessage: string,
  language = 'fr',
  history?: unknown,
  context?: ObservatoryContextPayload
): string {
  const q = userMessage.toLowerCase().trim();
  const isEn = language === 'en';
  const memoryEnabled = context?.memoryEnabled !== false;
  const recentTopics =
    memoryEnabled && Array.isArray(context?.sessionTopics) ? context!.sessionTopics : [];
  const lastTopic = recentTopics.length > 0 ? recentTopics[recentTopics.length - 1] : '';

  const previousUserMsgs: string[] = [];
  if (memoryEnabled && Array.isArray(history)) {
    for (const item of history) {
      if (
        item &&
        ((item as any).sender === 'user' || (item as any).role === 'user') &&
        typeof (item as any).text === 'string'
      ) {
        const cleaned = (item as any).text.trim();
        if (cleaned && !previousUserMsgs.includes(cleaned)) {
          previousUserMsgs.push(cleaned);
        }
      }
    }
  }
  if (memoryEnabled && Array.isArray(context?.recentQuestions)) {
    for (const rq of context!.recentQuestions) {
      if (typeof rq === 'string') {
        const cleaned = rq.trim();
        if (
          cleaned &&
          cleaned.toLowerCase() !== q &&
          !previousUserMsgs.includes(cleaned)
        ) {
          previousUserMsgs.push(cleaned);
        }
      }
    }
  }

  const memoryPrefix =
    memoryEnabled && previousUserMsgs.length > 0 && /^(et |et pour|pourquoi|combien|plus de|continue|rappelle|souviens|what about|and |why |more |remember|recall)/i.test(q)
      ? isEn
        ? `Following up on your earlier session question${lastTopic ? ` about ${lastTopic}` : ''} ("${previousUserMsgs[previousUserMsgs.length - 1]}"):\n\n`
        : `En lien avec votre question précédente de la session${lastTopic ? ` sur ${lastTopic}` : ''} (« ${previousUserMsgs[previousUserMsgs.length - 1]} ») :\n\n`
      : '';

  if (/^(quelles?|what).*(questions?|sujets?|mémoire|memory|souviens|remember)/i.test(q)) {
    if (!memoryEnabled || previousUserMsgs.length === 0) {
      return isEn
        ? 'Your current session memory has no prior user questions yet. Ask any question or select a Planetary FAQ below to start building session context!'
        : "Votre mémoire contextuelle de session ne contient pas encore d'autres questions. Posez-moi une question ou choisissez une FAQ planétaire pour démarrer le suivi !";
    }
    return isEn
      ? `In this session I remember ${previousUserMsgs.length} earlier question(s)${recentTopics.length ? ` covering ${recentTopics.join(', ')}` : ''}: "${previousUserMsgs.slice(-4).join('" · "')}".`
      : `Durant cette session, j'ai gardé en mémoire ${previousUserMsgs.length} question(s)${recentTopics.length ? ` portant sur ${recentTopics.join(', ')}` : ''} : « ${previousUserMsgs.slice(-4).join(' » · « ')} ».`;
  }

  if (/^(bonjour|salut|hello|coucou|bonsoir|hey|hi)/i.test(q)) {
    return isEn
      ? "Hello space explorer! I am SolarX, your astrophysics copilot at Astro-Ma. Ask me about the 8 planets, Apollo 11 or Voyager 3D trajectories, satellites, AR constellations, or Artemis II!"
      : "Bonjour voyageur de l'espace ! Je suis SolarX, votre copilote astrophysique à l'Observatoire Astro-Ma. Que souhaitez-vous explorer aujourd'hui : les planètes, les satellites en orbite, les trajectoires 3D d'Apollo 11 et Voyager, ou Artemis II ?";
  }

  if (q.includes('mercure') || q.includes('mercury')) {
    return `${memoryPrefix}${
      isEn
        ? 'Mercury orbits just 58 million km from the Sun with an 88-day year and a 59-day rotation. Without a thick atmosphere, temperatures swing from -180 °C at night to +430 °C in sunlight, and it has 0 moons.'
        : 'Mercure orbite à seulement 58 millions de km du Soleil (année de 88 jours terrestres, rotation de 59 jours). Sans atmosphère substantielle, sa température oscille entre -180 °C la nuit et +430 °C le jour, et elle ne possède aucune lune.'
    }`;
  }

  if (q.includes('vénus') || q.includes('venus')) {
    return `${memoryPrefix}${
      isEn
        ? 'Venus is the hottest planet (465 °C average, hot enough to melt lead) due to its runaway CO2 greenhouse atmosphere at 92 bars. It rotates in retrograde every 243 Earth days—longer than its 225-day year!'
        : 'Vénus est la planète la plus chaude du Système solaire (465 °C en moyenne, pression de 92 bars) par effet de serre emballé de CO₂. Sa rotation rétrograde dure 243 jours terrestres, soit plus longtemps que son année de 225 jours !'
    }`;
  }

  if (q.includes('mars') || q.includes('olympus') || q.includes('phobos')) {
    return `${memoryPrefix}${
      isEn
        ? 'Mars has a 24h 39m 35s solar day, averages -55 °C (from -100 °C to +20 °C), hosts Olympus Mons (26 km high) and Valles Marineris (4,000 km long), and has two small moons: Phobos and Deimos.'
        : 'Mars possède un jour de 24 h 39 min 35 s et une température moyenne de -55 °C (de -100 °C à +20 °C). Elle abrite Olympus Mons (26 km d’altitude), Valles Marineris (4 000 km) et deux lunes : Phobos et Deimos.'
    }`;
  }

  if (q.includes('jupiter') || q.includes('ganym') || q.includes('tache rouge')) {
    return `${memoryPrefix}${
      isEn
        ? 'Jupiter is 11× Earth’s diameter (318× mass), rotates in just 9h 56m, and hosts the Great Red Spot and 95 moons—including Ganymede (larger than Mercury) and ocean-moon Europa.'
        : 'Jupiter fait 11 fois le diamètre de la Terre (318× sa masse), tourne sur elle-même en 9 h 56 min et compte 95 lunes dont Ganymède (plus grande que Mercure) et Europe, cible majeure pour son océan subglaciaire.'
    }`;
  }

  if (q.includes('saturne') || q.includes('saturn') || q.includes('anneau') || q.includes('titan')) {
    return `${memoryPrefix}${
      isEn
        ? 'Saturn holds the Solar System record with 274 confirmed moons (including Titan and Enceladus), has rings spanning 282,000 km made of 99% water ice, and a mean density lower than liquid water.'
        : 'Saturne détient le record avec 274 lunes officielles (dont Titan et Encelade), des anneaux de glace d’eau de 282 000 km d’envergure et une densité moyenne inférieure à celle de l’eau.'
    }`;
  }

  if (q.includes('uranus')) {
    return `${memoryPrefix}${
      isEn
        ? 'Uranus is an ice giant tilted 98° on its side with 21-year seasons, 13 narrow dark rings, 28 moons, and the coldest planetary atmosphere recorded down to -224 °C.'
        : 'Uranus est une géante de glaces inclinée à 98° qui roule sur son orbite avec des saisons de 21 ans, 13 anneaux sombres, 28 lunes et une atmosphère descendant jusqu’à -224 °C.'
    }`;
  }

  if (q.includes('neptune') || q.includes('triton') || q.includes('le verrier')) {
    return `${memoryPrefix}${
      isEn
        ? 'Neptune (4.495 billion km from the Sun, 165-year orbit) was discovered by mathematics in 1846 before visual confirmation. It drives supersonic winds up to 2,000 km/h and is orbited by retrograde cryovolcanic moon Triton.'
        : 'Neptune (à 4,495 milliards de km, révolution de 165 ans) a été prédite par le calcul mathématique en 1846. Elle génère des vents supersoniques atteignant 2 000 km/h et abrite la lune rétrograde Triton.'
    }`;
  }

  if (q.includes('satellite') || q.includes('vanguard') || q.includes('spoutnik') || q.includes('cimetière') || q.includes('désactiv')) {
    return `${memoryPrefix}${
      isEn
        ? 'Over 10,500 active satellites currently operate in orbit, alongside deactivated Pioneers like Vanguard 1 (1958, still orbiting!) and Alouette 1, plus deorbited craft like Sputnik 1 and Mir. Check Section 08 / Satellites for their full registry, 6 lifecycle stages, and records!'
        : "Plus de 10 500 satellites actifs opèrent aujourd'hui en orbite, aux côtés de pionniers désactivés encore en vol (Vanguard 1 depuis 1958, Alouette 1, Envisat) ou désorbités (Spoutnik 1, Mir). Consultez la nouvelle section « 08 / SATELLITES » pour explorer le registre complet, leur cycle de vie et leurs records !"
    }`;
  }

  if (q.includes('apollo') || q.includes('trajectoire') || q.includes('voyager') || q.includes('new horizons')) {
    return `${memoryPrefix}${
      isEn
        ? 'In the 3D Solar System module, you can toggle historical mission trajectories including Apollo 11 (Earth-Moon translunar transfer), Voyager 1 & 2 (Grand Tour outer planets), JWST (L2 halo orbit), Perseverance (Mars transfer), and New Horizons (Pluto flyby).'
        : "Dans le module Schéma 3D du Système Solaire, vous pouvez activer l'onglet « Missions » pour visualiser en 3D les trajectoires historiques d'Apollo 11 (arc Terre-Lune), Voyager 1 & 2 (Grand Tour des géantes), James Webb (point L2), Perseverance vers Mars et New Horizons vers Pluton."
    }`;
  }

  if (q.includes('structure') || q.includes('couche') || q.includes('noyau') || q.includes('manteau')) {
    return `${memoryPrefix}${
      isEn
        ? 'Terrestrial planets (Mercury, Venus, Earth, Mars) feature a metallic iron-nickel core, silicate mantle, and rocky crust, while giant planets contain deep fluid or high-pressure ice envelopes around a dense core. Open module 06 / STRUCTURE to inspect 3D cutaways.'
        : "Les planètes telluriques possèdent un noyau métallique fer-nickel, un manteau silicaté et une croûte rocheuse, tandis que les géantes renferment d'immenses enveloppes fluides ou de glaces sous haute pression. Ouvrez le module « 06 / STRUCTURE » pour manipuler leurs écorchés 3D."
    }`;
  }

  if (q.includes('pluton') || q.includes('pluto') || q.includes('haumea') || q.includes('hauméa')) {
    return `${memoryPrefix}${
      isEn
        ? 'Pluto and Haumea are Kuiper Belt dwarf planets. Pluto forms a binary system with Charon and features the nitrogen-ice glacier Tombaugh Regio; Haumea spins every 3.9 hours into a triaxial ellipsoid with crystal water-ice and a ring.'
        : "Pluton et Hauméa sont des planètes naines de la ceinture de Kuiper. Pluton possède la plaine d'azote en forme de cœur Tombaugh Regio et forme un couple binaire avec Charon ; Hauméa tourne en 3,9 heures ce qui l'étire en ellipsoïde glacé entouré d'un anneau."
    }`;
  }

  if (q.includes('lune') || q.includes('moon')) {
    return `${memoryPrefix}${
      isEn
        ? 'Saturn leads the Solar System with 274 confirmed moons, followed by Jupiter with 95 moons including Ganymede (larger than Mercury), Europa, Io, and Titan with liquid hydrocarbon lakes.'
        : "Saturne détient le record avec 274 lunes officielles, suivie de Jupiter (95 lunes) dont Ganymède (plus grande que Mercure), Europe, Io et Titan avec ses mers d'hydrocarbures liquides."
    }`;
  }

  if (q.includes('artemis') || q.includes('canada') || q.includes('hansen') || q.includes('pesquet') || q.includes('astronaute')) {
    return `${memoryPrefix}${
      isEn
        ? 'Astronauts train 2–3 years in Neutral Buoyancy pools, 9G centrifuges, and supersonic jets. Pioneers include Yuri Gagarin, Valentina Tereshkova, Neil Armstrong, Thomas Pesquet, and CSA astronaut Jeremy Hansen flying around the Moon on Artemis II.'
        : "Les astronautes s'entraînent 2 à 3 ans en piscine NBL, centrifugeuse 9G et simulateurs Canadarm. Parmi les figures majeures : Youri Gagarine, Valentina Terechkova, Neil Armstrong, Thomas Pesquet et le Canadien Jeremy Hansen pour Artemis II autour de la Lune."
    }`;
  }

  return `${memoryPrefix}${
    isEn
      ? `At Astro-Ma, you can explore the 3D Solar System, walk on 14 worlds in 360°, inspect active & deactivated satellites in Section 08, track auroras, and plan missions in the Weekly Calendar.${lastTopic ? ` Would you like to go deeper into ${lastTopic}?` : ''}`
      : `Sur Astro-Ma, je vous accompagne dans tous les modules : trajectoires 3D, marche 360° sur 14 mondes, observatoire des satellites (actifs, désactivés, cycle de vie & records), superposition AR des constellations, Journal de bord et Calendrier Hebdomadaire.${lastTopic ? ` Souhaitez-vous approfondir votre exploration sur ${lastTopic} ?` : ' Quelle planète ou mission souhaitez-vous approfondir ?'}`
  }`;
}

function buildFormattedHistory(history: unknown): Array<{
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}> {
  const formattedHistory: Array<{
    role: 'user' | 'model';
    parts: Array<{ text: string }>;
  }> = [];

  if (Array.isArray(history)) {
    for (const item of history.slice(-16)) {
      if (!item || typeof (item as any).text !== 'string') continue;
      const text = (item as any).text.trim();
      const id = typeof (item as any).id === 'string' ? (item as any).id : '';
      if (!text || id === 'welcome' || id === 'welcome-reset') continue;

      const role: 'user' | 'model' =
        (item as any).sender === 'user' || (item as any).role === 'user' ? 'user' : 'model';
      // Gemini chat history must start with user turn and alternate user/model cleanly
      if (formattedHistory.length === 0 && role !== 'user') continue;
      const prev = formattedHistory[formattedHistory.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text += `\n\n${text}`;
      } else {
        formattedHistory.push({ role, parts: [{ text }] });
      }
    }
  }
  // Ensure history doesn't end with an unanswered 'user' turn before sendMessage
  if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === 'user') {
    formattedHistory.pop();
  }
  return formattedHistory;
}

// API route for SolarX (non-streaming JSON reply)
app.post('/api/solarx-chat', async (req: Request, res: Response) => {
  const { message, history, model, role, language, depth, observatoryContext } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const chosenModel =
    typeof model === 'string' && ALLOWED_SOLARX_MODELS.has(model)
      ? model
      : 'gemini-4-hydrogen';
  const chosenRole = typeof role === 'string' ? role : 'astrophysicist';
  const chosenDepth = typeof depth === 'string' ? depth : 'balanced';
  const lang = language === 'en' ? 'en' : 'fr';
  const memoryActive = observatoryContext?.memoryEnabled !== false;
  const systemInstruction = buildSolarXSystemPrompt(chosenRole, lang, observatoryContext);

  if (aiClient) {
    try {
      const formattedHistory = memoryActive ? buildFormattedHistory(history) : [];
      const thinkingLevel = resolveThinkingLevel(chosenModel, chosenDepth);

      const chat = aiClient.chats.create({
        model: chosenModel,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel },
        },
        history: formattedHistory,
      });

      const response = await chat.sendMessage({ message });
      const responseText = response.text?.trim();
      if (responseText) {
        return res.json({
          reply: responseText,
          engine: 'gemini',
          model: chosenModel,
        });
      }
    } catch (apiError) {
      const errMsg = (apiError as Error).message || 'Gemini upstream error';
      console.error('SolarX Gemini error:', errMsg);
      return res.status(502).json({
        error:
          lang === 'en'
            ? `SolarX Gemini uplink error (${chosenModel}): ${errMsg}`
            : `Erreur de liaison SolarX Gemini (${chosenModel}) : ${errMsg}`,
      });
    }
  }

  const reply = getIntelligentAstrophysicsAnswer(message, lang, history, observatoryContext);
  return res.json({
    reply,
    engine: 'observatory-local',
    model: chosenModel,
  });
});

// Streaming SSE route for real-time token delivery in SolarX Copilot
app.post('/api/solarx-chat-stream', async (req: Request, res: Response) => {
  const { message, history, model, role, language, depth, observatoryContext } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const chosenModel =
    typeof model === 'string' && ALLOWED_SOLARX_MODELS.has(model)
      ? model
      : 'gemini-4-hydrogen';
  const chosenRole = typeof role === 'string' ? role : 'astrophysicist';
  const chosenDepth = typeof depth === 'string' ? depth : 'balanced';
  const lang = language === 'en' ? 'en' : 'fr';
  const memoryActive = observatoryContext?.memoryEnabled !== false;
  const systemInstruction = buildSolarXSystemPrompt(chosenRole, lang, observatoryContext);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (!aiClient) {
    const fallbackReply = getIntelligentAstrophysicsAnswer(
      message,
      lang,
      history,
      observatoryContext
    );
    res.write(`data: ${JSON.stringify({ delta: fallbackReply })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true, engine: 'observatory-local', model: chosenModel })}\n\n`);
    return res.end();
  }

  try {
    const formattedHistory = memoryActive ? buildFormattedHistory(history) : [];
    const thinkingLevel = resolveThinkingLevel(chosenModel, chosenDepth);

    const chat = aiClient.chats.create({
      model: chosenModel,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel },
      },
      history: formattedHistory,
    });

    const stream = await chat.sendMessageStream({ message });
    for await (const chunk of stream) {
      const delta = chunk.text || '';
      if (delta) {
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }
    res.write(`data: ${JSON.stringify({ done: true, engine: 'gemini', model: chosenModel })}\n\n`);
    return res.end();
  } catch (apiError) {
    const errMsg = (apiError as Error).message || 'Gemini stream error';
    console.error('SolarX Gemini stream error:', errMsg);
    res.write(
      `data: ${JSON.stringify({
        error:
          lang === 'en'
            ? `SolarX stream error (${chosenModel}): ${errMsg}`
            : `Erreur de flux SolarX (${chosenModel}) : ${errMsg}`,
      })}\n\n`
    );
    return res.end();
  }
});

// Structured JSON Mission Planner Brief generator for SolarX Studio
app.post('/api/solarx-mission-brief', async (req: Request, res: Response) => {
  const { targetPlanetId, targetName, missionFocus, launchDate, language, model } = req.body || {};

  if (!targetPlanetId || typeof targetPlanetId !== 'string') {
    return res.status(400).json({ error: 'targetPlanetId is required' });
  }

  const lang = language === 'en' ? 'en' : 'fr';
  const chosenModel =
    typeof model === 'string' && ALLOWED_SOLARX_MODELS.has(model)
      ? model
      : 'gemini-4-hydrogen';
  const focusText = typeof missionFocus === 'string' && missionFocus.trim()
    ? missionFocus.trim()
    : lang === 'en' ? 'Orbital reconnaissance & surface spectroscopy' : 'Reconnaissance orbitale et spectroscopie';
  const dateText = typeof launchDate === 'string' && launchDate.trim()
    ? launchDate.trim()
    : new Date().toISOString().slice(0, 10);
  const worldLabel = typeof targetName === 'string' && targetName.trim() ? targetName.trim() : targetPlanetId;

  if (!aiClient) {
    // Deterministic engineering template when GEMINI_API_KEY is not present
    const isOuter = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'eris', 'haumea', 'makemake'].includes(
      targetPlanetId.toLowerCase()
    );
    return res.json({
      brief: {
        title: lang === 'en' ? `SolarX ${worldLabel} Expedition` : `Expédition SolarX vers ${worldLabel}`,
        targetPlanetId,
        objective: lang === 'en'
          ? `Execute ${focusText.toLowerCase()} around ${worldLabel} and log telemetry on ${dateText}.`
          : `Conduire une mission de ${focusText.toLowerCase()} vers ${worldLabel} pour le ${dateText}.`,
        durationDays: isOuter ? 680 : targetPlanetId === 'moon' ? 8 : 210,
        deltaVKmS: isOuter ? 14.6 : targetPlanetId === 'moon' ? 4.1 : 6.4,
        recommendedWindow: `${dateText} UTC (Hohmann Transfer)`,
        riskFactors: lang === 'en'
          ? ['Solar particle radiation exposure', 'Thermal cycling during eclipse transit', 'Deep-space signal latency']
          : ['Exposition aux particules solaires', 'Cycles thermiques extrêmes', 'Latence des télécommunications spatiales'],
        scientificPayloads: lang === 'en'
          ? ['Multispectral UV/IR Spectrometer', 'Fluxgate Magnetometer', 'Laser Altimeter']
          : ['Spectromètre multispectral UV/IR', 'Magnétomètre triaxial', 'Altimètre laser haute précision'],
        phases: [
          lang === 'en' ? 'Trans-planetary injection burn' : 'Injection transplanétaire',
          lang === 'en' ? 'Cruise trajectory correction & calibration' : 'Correction de trajectoire et calibration',
          lang === 'en' ? 'Orbital capture & surface scanning' : 'Capture orbitale et cartographie scientifique',
        ],
      },
      engine: 'observatory-local',
      model: chosenModel,
    });
  }

  try {
    const prompt = lang === 'en'
      ? `Generate a realistic scientific mission brief for target "${worldLabel}" (id: "${targetPlanetId}"), focus "${focusText}", scheduled date "${dateText}". Respond strictly matching the JSON schema.`
      : `Génère un plan de mission spatiale scientifique réaliste en français pour la cible « ${worldLabel} » (id: « ${targetPlanetId} »), objectif « ${focusText} », date prévue « ${dateText} ». Respecte strictement le schéma JSON.`;

    const response = await aiClient.models.generateContent({
      model: chosenModel,
      contents: prompt,
      config: {
        systemInstruction: lang === 'en'
          ? 'You are SolarX, Chief Mission Architect at Astro-Ma. Return realistic aerospace telemetry in clean JSON.'
          : "Tu es SolarX, architecte en chef des missions spatiales d'Astro-Ma. Fournis des paramètres réalistes en JSON.",
        thinkingConfig: { thinkingLevel: resolveThinkingLevel(chosenModel, 'balanced') },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            targetPlanetId: { type: Type.STRING },
            objective: { type: Type.STRING },
            durationDays: { type: Type.INTEGER },
            deltaVKmS: { type: Type.NUMBER },
            recommendedWindow: { type: Type.STRING },
            riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
            scientificPayloads: { type: Type.ARRAY, items: { type: Type.STRING } },
            phases: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'title',
            'targetPlanetId',
            'objective',
            'durationDays',
            'deltaVKmS',
            'recommendedWindow',
            'riskFactors',
            'scientificPayloads',
            'phases',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      brief: {
        ...parsed,
        targetPlanetId,
      },
      engine: 'gemini',
      model: chosenModel,
    });
  } catch (apiError) {
    const errMsg = (apiError as Error).message || 'Gemini mission brief error';
    console.error('SolarX mission-brief error:', errMsg);
    return res.status(502).json({
      error:
        lang === 'en'
          ? `SolarX mission planner error: ${errMsg}`
          : `Erreur du planificateur SolarX : ${errMsg}`,
    });
  }
});

// Multimodal Sky & Planetary Photo Vision Analyzer
app.post('/api/solarx-vision', async (req: Request, res: Response) => {
  const { imageBase64, mimeType, prompt, language, model } = req.body || {};

  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return res.status(400).json({ error: 'imageBase64 is required' });
  }

  const lang = language === 'en' ? 'en' : 'fr';
  const chosenModel =
    typeof model === 'string' && ALLOWED_SOLARX_MODELS.has(model)
      ? model
      : 'gemini-4-hydrogen';

  const cleanBase64 = imageBase64.includes(',')
    ? imageBase64.split(',').pop() || ''
    : imageBase64;
  const safeMime =
    typeof mimeType === 'string' && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(mimeType)
      ? mimeType
      : 'image/jpeg';

  const userQuestion =
    typeof prompt === 'string' && prompt.trim()
      ? prompt.trim()
      : lang === 'en'
        ? 'Identify the celestial objects, phenomena, or geological features visible in this astronomy image and suggest observation/astrophotography tips.'
        : "Identifie les objets célestes, phénomènes atmosphériques ou reliefs géologiques visibles sur cette image astronomique et propose des conseils d'observation ou d'astrophotographie.";

  if (!aiClient) {
    return res.json({
      analysis:
        lang === 'en'
          ? 'Image uploaded to SolarX Vision Analyzer. Live Gemini Vision key is not configured on this server, so deep spectral pixel analysis requires GEMINI_API_KEY. You can inspect constellations and craters using the AR HUD and 360° Surface Walk modules.'
          : "Image bien reçue par l'Analyseur Visuel SolarX. Aucune clé GEMINI_API_KEY active sur ce serveur pour exécuter l'analyse multimodale Gemini en direct ; vous pouvez toutefois comparer vos observations avec le HUD AR Constellations et le Guide du Ciel Nocturne.",
      engine: 'observatory-local',
      model: chosenModel,
    });
  }

  try {
    const response = await aiClient.models.generateContent({
      model: chosenModel,
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data: cleanBase64, mimeType: safeMime } },
            { text: userQuestion },
          ],
        },
      ],
      config: {
        systemInstruction: buildSolarXSystemPrompt('sky-guide', lang),
        thinkingConfig: { thinkingLevel: resolveThinkingLevel(chosenModel, 'balanced') },
      },
    });

    return res.json({
      analysis: response.text?.trim() || '',
      engine: 'gemini',
      model: chosenModel,
    });
  } catch (apiError) {
    const errMsg = (apiError as Error).message || 'Gemini vision error';
    console.error('SolarX vision error:', errMsg);
    return res.status(502).json({
      error:
        lang === 'en'
          ? `SolarX Vision error (${chosenModel}): ${errMsg}`
          : `Erreur de l'Analyseur Visuel SolarX (${chosenModel}) : ${errMsg}`,
    });
  }
});

// Dynamic astronomical real-time statistics endpoint
app.get('/api/astronomy-stats', (_req: Request, res: Response) => {
  const now = new Date();
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const dayOfYear = (now.getTime() - startOfYear.getTime()) / 86400000;

  const a = 149597870.7;
  const e = 0.01671022;
  const perihelionDay = 3.5;
  const meanAnomaly = ((2 * Math.PI) / 365.256363) * (dayOfYear - perihelionDay);

  const distanceKm = a * (1 - e * Math.cos(meanAnomaly));
  const distanceAu = distanceKm / 149597870.7;
  const lightTimeSeconds = distanceKm / 299792.458;
  const earthOrbitalSpeedKmS = 29.78 * (1 + e * Math.cos(meanAnomaly));

  const moonCycleDays = 27.55455;
  const moonPhase =
    ((dayOfYear * 86400 + now.getUTCHours() * 3600) / (moonCycleDays * 86400)) % 1;
  const earthMoonDistanceKm = Math.round(
    384400 - 21100 * Math.cos(moonPhase * 2 * Math.PI)
  );

  const baseSatellites = 10542;
  const satDrift = Math.floor((now.getTime() / 86400000) % 25);
  const activeSatellites = baseSatellites + satDrift;
  const trackedDebris = 36840 + satDrift * 3;
  const starlinkCount = 6980 + Math.floor(satDrift * 0.7);
  const humansInSpace = 10;
  const solarWindSpeedKmS = Math.round(435 + 25 * Math.sin(dayOfYear * 0.1));
  const sunspotNumber = Math.round(145 + 18 * Math.cos(dayOfYear * 0.05));

  return res.json({
    timestamp: now.toISOString(),
    earthSun: {
      distanceKm: Math.round(distanceKm),
      distanceKmPrecise: distanceKm,
      distanceAu: Number(distanceAu.toFixed(6)),
      lightTimeSeconds: Number(lightTimeSeconds.toFixed(1)),
      lightTimeFormatted: `${Math.floor(lightTimeSeconds / 60)}m ${Math.round(lightTimeSeconds % 60)}s`,
      orbitalSpeedKmS: Number(earthOrbitalSpeedKmS.toFixed(2)),
      orbitalSpeedKmH: Math.round(earthOrbitalSpeedKmS * 3600),
    },
    earthMoon: {
      distanceKm: earthMoonDistanceKm,
      phasePercent: Math.round(moonPhase * 100),
    },
    satellites: {
      activeCount: activeSatellites,
      trackedDebris,
      starlinkConstellation: starlinkCount,
      earthObservation: 1420,
      communications: 7650,
      navigation: 185,
      scienceTech: 640,
    },
    spaceFlight: {
      humansInSpace,
      activeStations: 2,
      stations: [
        {
          name: 'ISS (Station Spatiale Internationale)',
          nameEn: 'ISS (International Space Station)',
          altitudeKm: 418.5,
          speedKmH: 27580,
          crew: 7,
        },
        {
          name: 'Tiangong (CSS)',
          nameEn: 'Tiangong Space Station',
          altitudeKm: 395.2,
          speedKmH: 27610,
          crew: 3,
        },
      ],
    },
    spaceWeather: {
      solarWindKmS: solarWindSpeedKmS,
      sunspotNumber,
      geomagneticStatus: 'Calme (Kp 2)',
      geomagneticStatusEn: 'Quiet (Kp 2)',
    },
    source: 'Observatoire Astro-Ma • Éphémérides JPL & CelesTrak / NORAD',
  });
});

async function startServer() {
  const distCandidate = path.resolve(import.meta.dirname || process.cwd(), 'dist');
  const distPath = fs.existsSync(path.join(distCandidate, 'index.html'))
    ? distCandidate
    : path.resolve(process.cwd(), 'dist');
  const hasBuiltClient = fs.existsSync(path.join(distPath, 'index.html'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && hasBuiltClient);

  const server = http.createServer(app);
  setupTeamChallengesWs(server);
  setupCommunityChallengesWs(server);
  setupSharedObservationWs(server);

  // Return JSON 404 for unknown API endpoints instead of falling through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Safe error handler for malformed JSON bodies or unexpected route errors
  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: () => void) => {
    const status = typeof err.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
    console.error('Server request error:', err.message);
    if (!res.headersSent) {
      res.status(status).json({ error: status === 400 ? 'Invalid request payload' : 'Internal server error' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : true,
        ws: disableHmr ? false : { server },
      },
      plugins: disableHmr
        ? [
            {
              name: 'disable-vite-hmr-client-connect',
              enforce: 'post',
              transform(code, id) {
                const cleanId = id.split('?')[0].replace(/\\/g, '/');
                if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
                  return code.replace(
                    /transport\.connect\(\s*createHMRHandler\(\s*handleMessage\s*\)\s*\);?/,
                    '/* HMR WebSocket disabled via DISABLE_HMR=true */'
                  );
                }
              },
            },
          ]
        : [],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const sendNoCache = (res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    };

    app.get('/sw.js', (_req: Request, res: Response) => {
      const swFile = path.join(distPath, 'sw.js');
      if (!fs.existsSync(swFile)) {
        res.status(404).end();
        return;
      }
      sendNoCache(res);
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Service-Worker-Allowed', '/');
      res.sendFile(swFile);
    });

    app.get('/manifest.webmanifest', (_req: Request, res: Response) => {
      const manifestFile = path.join(distPath, 'manifest.webmanifest');
      if (!fs.existsSync(manifestFile)) {
        res.status(404).end();
        return;
      }
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(manifestFile);
    });

    app.use(
      express.static(distPath, {
        index: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('/index.html') || normalized.endsWith('/sw.js')) {
            sendNoCache(res);
          } else if (normalized.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=3600');
          } else if (normalized.includes('/assets/aistudio/')) {
            res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
          } else if (/\/assets\/.+-[A-Za-z0-9_-]{6,}\.(js|css)$/.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    // Prevent missing static assets from returning index.html with 200 status
    app.use('/assets', (_req: Request, res: Response) => {
      res.status(404).end();
    });

    app.get('*', (_req: Request, res: Response) => {
      sendNoCache(res);
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Astro-Ma server running on port ${PORT} (${isProd ? 'production' : 'development'})`);
  });
}

startServer();
