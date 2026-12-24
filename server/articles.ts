import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';

export type ArticleCategory =
  | 'planetes'
  | 'missions'
  | 'astrophysique'
  | 'observation'
  | 'canada';

export interface ArticleSource {
  id: string;
  label: string;
  url: string;
  agency?: string;
}

export interface StoredAstronomyArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  origin: 'official' | 'community';
  agency: string;
  authorName: string;
  authorId: string | null;
  authorAvatar?: string | null;
  imageUrl?: string | null;
  sources: ArticleSource[];
  publishedAt: string;
  createdAt: number;
}

interface PersistedArticlesStore {
  articles: StoredAstronomyArticle[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const ARTICLES_STORE_PATH = path.resolve(DATA_DIR, 'astroma-articles.json');

const ALLOWED_CATEGORIES = new Set<ArticleCategory>([
  'planetes',
  'missions',
  'astrophysique',
  'observation',
  'canada',
]);

const CURATED_OFFICIAL_ARTICLES: StoredAstronomyArticle[] = [
  {
    id: 'official-asc-artemis-2',
    title: 'Artemis II : le Canada en route autour de la Lune avec Jeremy Hansen',
    summary:
      'L’Agence spatiale canadienne (ASC) participe à la première mission habitée autour de la Lune depuis Apollo 17 grâce à l’astronaute Jeremy Hansen.',
    content:
      'Dans le cadre du programme Artemis, la mission Artemis II emportera quatre astronautes autour de la Lune afin de tester les systèmes de navigation, de support de vie et de communication de la capsule Orion dans l’espace lointain.\n\nLe Canada devient ainsi le deuxième pays au monde à envoyer un astronaute au-delà de l’orbite terrestre basse. Cette participation s’appuie sur la contribution majeure du Canada au programme lunaire : le futur système robotique intelligent Canadarm3, conçu pour assurer la maintenance de la station orbitale Gateway.\n\nLes données recueillies pendant ce vol de dix jours prépareront directement les futurs alunissages habités au pôle Sud lunaire, où les scientifiques cherchent à étudier la glace d’eau piégée dans les cratères perpétuellement ombragés.',
    category: 'canada',
    origin: 'official',
    agency: 'ASC / CSA',
    authorName: 'Agence spatiale canadienne',
    authorId: null,
    sources: [
      {
        id: 'src-asc-1',
        label: 'ASC — La mission Artemis II',
        url: 'https://www.asc-csa.gc.ca/fra/astronomie/exploration-lune/artemis-ii.asp',
        agency: 'ASC / CSA',
      },
      {
        id: 'src-nasa-artemis',
        label: 'NASA — Artemis II Mission Overview',
        url: 'https://www.nasa.gov/mission/artemis-ii/',
        agency: 'NASA',
      },
    ],
    publishedAt: '2025-11-18T12:00:00.000Z',
    createdAt: Date.parse('2025-11-18T12:00:00.000Z'),
  },
  {
    id: 'official-nasa-jwst-exoplanets',
    title: 'James Webb : cartographier l’atmosphère des exoplanètes rocheuses',
    summary:
      'Grâce à sa sensibilité infrarouge exceptionnelle, le télescope spatial James Webb (NASA, ESA, ASC) sonde la composition chimique de mondes situés à des dizaines d’années-lumière.',
    content:
      'Lancé avec la participation scientifique et instrumentale majeure du Canada (notamment les instruments FGS et NIRISS conçus pour l’ASC), le télescope spatial James Webb transforme notre compréhension des systèmes planétaires.\n\nLorsque des exoplanètes passent devant leur étoile hôte, la lumière filtrée à travers leur atmosphère porte la signature spectrale de molécules clés telles que la vapeur d’eau, le dioxyde de carbone ou le méthane. Les spectrographes de Webb permettent aujourd’hui d’analyser ces transits avec une précision inédite.\n\nCes observations aident les astrophysiciens à déterminer quelles planètes telluriques orbitant autour de naines rouges parviennent à conserver une atmosphère malgré les éruptions stellaires intenses.',
    category: 'astrophysique',
    origin: 'official',
    agency: 'NASA · ASC · ESA',
    authorName: 'NASA / ASC',
    authorId: null,
    sources: [
      {
        id: 'src-jwst-nasa',
        label: 'NASA — James Webb Space Telescope',
        url: 'https://science.nasa.gov/mission/webb/',
        agency: 'NASA',
      },
      {
        id: 'src-jwst-asc',
        label: 'ASC — Télescope spatial James Webb (contribution canadienne)',
        url: 'https://www.asc-csa.gc.ca/fra/satellites/jwst/',
        agency: 'ASC / CSA',
      },
    ],
    publishedAt: '2025-12-04T09:30:00.000Z',
    createdAt: Date.parse('2025-12-04T09:30:00.000Z'),
  },
  {
    id: 'official-nasa-perseverance-mars',
    title: 'Perseverance dans le cratère Jezero : sur les traces d’un ancien delta martien',
    summary:
      'Le rover de la NASA poursuit le prélèvement de carottes sédimentaires destinées à révéler l’histoire hydrologique de Mars il y a plus de 3,5 milliards d’années.',
    content:
      'Depuis son atterrissage spectaculaire dans le cratère Jezero, le rover Perseverance explore un ancien delta formé par des rivières qui alimentaient autrefois un vaste lac martien.\n\nSes instruments d’analyse minéralogique et de fluorescence aux rayons X identifient des argiles, des carbonates et des minéraux hydratés particulièrement favorables à la préservation d’éventuelles biosignatures microscopiques.\n\nChaque échantillon scellé dans les tubes en titane ultra-propres enrichit la documentation scientifique sur l’évolution climatique de Mars, passée d’un monde humide et tempéré à un désert froid balayé par les poussières.',
    category: 'planetes',
    origin: 'official',
    agency: 'NASA / JPL',
    authorName: 'NASA Science',
    authorId: null,
    sources: [
      {
        id: 'src-mars-pers',
        label: 'NASA — Mars 2020 Perseverance Rover',
        url: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
        agency: 'NASA',
      },
    ],
    publishedAt: '2026-01-12T15:00:00.000Z',
    createdAt: Date.parse('2026-01-12T15:00:00.000Z'),
  },
  {
    id: 'official-esa-europa-juice',
    title: 'Cap sur les lunes glacées de Jupiter : Europa Clipper et JUICE',
    summary:
      'Deux sondes complémentaires de la NASA et de l’ESA se dirigent vers Jupiter pour sonder les océans liquides cachés sous la croûte d’Europe, Ganymède et Callisto.',
    content:
      'Au-delà de la ceinture d’astéroïdes, la chaleur produite par les forces de marée de Jupiter maintient d’immenses océans d’eau liquide sous des kilomètres de glace à la surface de plusieurs lunes galiléennes.\n\nLes missions Europa Clipper (NASA) et JUICE (ESA) utiliseront des radars pénétrant la glace, des magnétomètres et des spectromètres de poussière pour mesurer l’épaisseur de la croûte glacée, la salinité de l’océan interne et l’existence d’échanges chimiques avec le noyau rocheux.\n\nComprendre ces mondes océaniques élargit considérablement le concept de zone habitable dans notre Système solaire et au-delà.',
    category: 'missions',
    origin: 'official',
    agency: 'ESA · NASA',
    authorName: 'ESA / NASA',
    authorId: null,
    sources: [
      {
        id: 'src-nasa-ec',
        label: 'NASA — Europa Clipper Mission',
        url: 'https://science.nasa.gov/mission/europa-clipper/',
        agency: 'NASA',
      },
      {
        id: 'src-esa-juice',
        label: 'ESA — Juice (Jupiter Icy Moons Explorer)',
        url: 'https://www.esa.int/Science_Exploration/Space_Science/Juice',
        agency: 'ESA',
      },
    ],
    publishedAt: '2026-02-02T11:20:00.000Z',
    createdAt: Date.parse('2026-02-02T11:20:00.000Z'),
  },
  {
    id: 'official-asc-osiris-rex',
    title: 'Échantillons de Bennu : des indices chimiques sur les origines de l’eau terrestre',
    summary:
      'L’analyse des poussières rapportées de l’astéroïde Bennu, rendue possible notamment par l’altimètre laser canadien OLA, révèle des minéraux riches en carbone et en eau.',
    content:
      'La mission OSIRIS-REx a livré sur Terre les fragments intacts de l’astéroïde carboné Bennu. Pour cartographier cet astre avec une précision centimétrique et sélectionner le site de prélèvement, l’équipe s’est appuyée sur l’altimètre laser OLA fourni par l’Agence spatiale canadienne.\n\nEn échange de cette contribution instrumentale, les chercheurs canadiens reçoivent une part dédiée des échantillons rapportés pour les analyser dans les laboratoires universitaires du pays.\n\nCes grains primitifs, vieux de 4,5 milliards d’années, constituent une archive précieuse sur la formation des planètes telluriques et l’apport de molécules organiques prébiotiques sur la jeune Terre.',
    category: 'canada',
    origin: 'official',
    agency: 'ASC / NASA',
    authorName: 'ASC / NASA',
    authorId: null,
    sources: [
      {
        id: 'src-asc-osiris',
        label: 'ASC — Mission OSIRIS-REx et l’instrument OLA',
        url: 'https://www.asc-csa.gc.ca/fra/satellites/osiris-rex/',
        agency: 'ASC / CSA',
      },
      {
        id: 'src-nasa-osiris',
        label: 'NASA — OSIRIS-REx Sample Return',
        url: 'https://science.nasa.gov/mission/osiris-rex/',
        agency: 'NASA',
      },
    ],
    publishedAt: '2026-02-19T14:15:00.000Z',
    createdAt: Date.parse('2026-02-19T14:15:00.000Z'),
  },
  {
    id: 'official-asc-aurora-weather',
    title: 'Météo spatiale et aurores boréales : surveiller le cycle solaire 25',
    summary:
      'Alors que le Soleil traverse une période d’activité magnétique soutenue, les observatoires spatiaux suivent les éjections de masse coronale responsables des aurores polaires.',
    content:
      'Lorsque des éruptions solaires puissantes projettent des nuages de plasma vers la Terre, l’interaction avec la magnétosphère déclenche des tempêtes géomagnétiques mesurées par l’indice Kp.\n\nAu Canada comme en Europe du Nord, ces événements produisent des aurores boréales spectaculaires visibles parfois à des latitudes inhabituelles, mais peuvent également perturber les télécommunications haute fréquence, la précision GPS et les réseaux électriques.\n\nLes agences spatiales coordonnent donc un suivi permanent en temps réel afin d’anticiper les alertes solaires et de protéger les astronautes et satellites en orbite.',
    category: 'observation',
    origin: 'official',
    agency: 'ASC / NOAA',
    authorName: 'Observatoire Spatial',
    authorId: null,
    sources: [
      {
        id: 'src-asc-aurora',
        label: 'ASC — Météo spatiale et aurores boréales',
        url: 'https://www.asc-csa.gc.ca/fra/astronomie/aurores-boreales/',
        agency: 'ASC / CSA',
      },
      {
        id: 'src-noaa-swpc',
        label: 'NOAA — Space Weather Prediction Center',
        url: 'https://www.swpc.noaa.gov/',
        agency: 'NOAA',
      },
    ],
    publishedAt: '2026-03-01T18:00:00.000Z',
    createdAt: Date.parse('2026-03-01T18:00:00.000Z'),
  },
  {
    id: 'official-iau-nomenclature-exoplanets',
    title: 'Nomenclature céleste : comment l’UAI nomme étoiles, constellations et exoplanètes',
    summary:
      'L’Union astronomique internationale (UAI / IAU) fixe les règles officielles permettant aux chercheurs du monde entier d’identifier sans ambiguïté chaque astre.',
    content:
      'Fondée en 1919, l’Union astronomique internationale (UAI) est l’unique autorité scientifique reconnue à l’échelle mondiale pour attribuer des désignations officielles aux planètes, lunes, astéroïdes, cratères et exoplanètes.\n\nLes campagnes mondiales NameExoWorlds permettent également d’associer des noms culturels et historiques aux systèmes exoplanétaires découverts par les grands observatoires terrestres et spatiaux.\n\nL’UAI coordonne également la délimitation exacte des 88 constellations modernes afin d’assurer une cartographie universelle du ciel nocturne pour les astronomes professionnels et amateurs.',
    category: 'astrophysique',
    origin: 'official',
    agency: 'UAI / IAU',
    authorName: 'Union astronomique internationale',
    authorId: null,
    sources: [
      {
        id: 'src-iau-home',
        label: 'UAI / IAU — Union astronomique internationale (site officiel)',
        url: 'https://www.iau.org/',
        agency: 'UAI / IAU',
      },
      {
        id: 'src-nasa-exo',
        label: 'NASA Science — Exoplanets Exploration',
        url: 'https://science.nasa.gov/exoplanets/',
        agency: 'NASA',
      },
    ],
    publishedAt: '2026-03-10T10:00:00.000Z',
    createdAt: Date.parse('2026-03-10T10:00:00.000Z'),
  },
  {
    id: 'official-cnes-supercam-euclid',
    title: 'De SuperCam sur Mars au télescope Euclid : l’exploration spatiale selon le CNES',
    summary:
      'Le Centre national d’études spatiales (CNES) pilote des contributions majeures en planétologie martienne et en cosmologie, de la surface de Jezero aux galaxies lointaines.',
    content:
      'À Toulouse, les équipes du Centre national d’études spatiales (CNES) suivent quotidiennement les opérations de la partie française de SuperCam, l’œil laser et microphone embarqué sur le rover Perseverance dans le cratère Jezero sur Mars.\n\nSuperCam analyse à distance la composition chimique des roches martiennes et enregistre même les sons acoustiques de la planète rouge, révélant la vitesse et l’atténuation des ondes sonores dans son atmosphère fine de CO₂.\n\nEn parallèle, le CNES joue un rôle de premier plan dans la mission européenne Euclid, conçue pour cartographier la géométrie de l’Univers et mieux comprendre l’énergie noire et la matière noire.',
    category: 'missions',
    origin: 'official',
    agency: 'CNES · ESA',
    authorName: 'Centre national d’études spatiales',
    authorId: null,
    sources: [
      {
        id: 'src-cnes-home',
        label: 'CNES — Centre national d’études spatiales (portail officiel)',
        url: 'https://cnes.fr/',
        agency: 'CNES',
      },
      {
        id: 'src-cnes-nasa-mars',
        label: 'NASA — Mars 2020 Perseverance & SuperCam',
        url: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
        agency: 'NASA',
      },
    ],
    publishedAt: '2026-03-15T14:30:00.000Z',
    createdAt: Date.parse('2026-03-15T14:30:00.000Z'),
  },
  {
    id: 'official-crts-observation-terre',
    title: 'Observation spatiale au Maroc : les missions du CRTS et des satellites Mohammed VI',
    summary:
      'Le Centre Royal de Télédétection Spatiale (CRTS) exploite l’imagerie satellitaire à haute résolution pour suivre le climat, les ressources en eau et les risques naturels.',
    content:
      'Basé à Rabat, le Centre Royal de Télédétection Spatiale (CRTS) coordonne le programme national de télédétection et diffuse des données d’observation de la Terre indispensables à la recherche scientifique et à la gestion territoriale.\n\nGrâce au couple de satellites optiques à haute résolution Mohammed VI-A et Mohammed VI-B placés en orbite héliosynchrone, les équipes suivent de près l’évolution des zones agricoles, des forêts, du littoral et des épisodes hydrologiques ou sismiques.\n\nCes capacités spatiales complémentaires des grands programmes internationaux renforcent l’observation continue de notre planète depuis l’espace.',
    category: 'observation',
    origin: 'official',
    agency: 'CRTS',
    authorName: 'Centre Royal de Télédétection Spatiale',
    authorId: null,
    sources: [
      {
        id: 'src-crts-home',
        label: 'CRTS — Centre Royal de Télédétection Spatiale (Maroc)',
        url: 'https://www.crts.gov.ma/',
        agency: 'CRTS',
      },
      {
        id: 'src-esa-eo',
        label: 'ESA — Observing the Earth',
        url: 'https://www.esa.int/Applications/Observing_the_Earth',
        agency: 'ESA',
      },
    ],
    publishedAt: '2026-03-20T09:00:00.000Z',
    createdAt: Date.parse('2026-03-20T09:00:00.000Z'),
  },
];

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readCommunityArticles(): StoredAstronomyArticle[] {
  ensureDataDir();
  if (!fs.existsSync(ARTICLES_STORE_PATH)) return [];
  try {
    const raw = fs.readFileSync(ARTICLES_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedArticlesStore>;
    return Array.isArray(parsed.articles) ? parsed.articles : [];
  } catch {
    return [];
  }
}

function writeCommunityArticles(articles: StoredAstronomyArticle[]): void {
  ensureDataDir();
  const tmpPath = `${ARTICLES_STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  const payload: PersistedArticlesStore = { articles };
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpPath, ARTICLES_STORE_PATH);
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

export interface ArticleRequestUser {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export function registerArticleRoutes(
  app: Express,
  getRequestUser: (req: Request) => ArticleRequestUser | null
): void {
  app.get('/api/articles', (_req: Request, res: Response) => {
    const community = readCommunityArticles();
    const combined = [...community, ...CURATED_OFFICIAL_ARTICLES].sort(
      (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
    );
    return res.json({ articles: combined });
  });

  app.post('/api/articles', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = cleanText((body as Record<string, unknown>).title, 160);
    const summary = cleanText((body as Record<string, unknown>).summary, 360);
    const content = cleanText((body as Record<string, unknown>).content, 12000);
    const rawCategory = cleanText((body as Record<string, unknown>).category, 40) as ArticleCategory;
    const rawImageUrl = (body as Record<string, unknown>).imageUrl;
    const rawSources = (body as Record<string, unknown>).sources;

    if (title.length < 5) {
      return res.status(400).json({ error: 'Le titre doit contenir au moins 5 caractères.' });
    }
    if (summary.length < 15) {
      return res.status(400).json({ error: 'Le résumé doit contenir au moins 15 caractères.' });
    }
    if (content.length < 40) {
      return res.status(400).json({ error: 'Le contenu doit contenir au moins 40 caractères.' });
    }
    if (!ALLOWED_CATEGORIES.has(rawCategory)) {
      return res.status(400).json({ error: 'Catégorie d’article invalide.' });
    }

    // Strict mandatory source citation validation
    if (!Array.isArray(rawSources) || rawSources.length === 0) {
      return res.status(400).json({
        error: 'Vous devez obligatoirement citer au moins une source (titre et URL http/https).',
      });
    }

    const validatedSources: ArticleSource[] = [];
    for (const src of rawSources.slice(0, 8)) {
      if (!src || typeof src !== 'object') continue;
      const srcObj = src as Record<string, unknown>;
      const label = cleanText(srcObj.label, 160);
      const url = cleanText(srcObj.url, 500);
      const agency = cleanText(srcObj.agency, 80);
      if (label.length < 2 || !isSafeHttpUrl(url)) {
        return res.status(400).json({
          error:
            'Chaque source citée doit inclure un titre valide et une URL commençant par https:// ou http://.',
        });
      }
      validatedSources.push({
        id: crypto.randomUUID(),
        label,
        url,
        agency: agency || undefined,
      });
    }

    if (validatedSources.length === 0) {
      return res.status(400).json({
        error: 'Au moins une source valide est obligatoire pour publier un article.',
      });
    }

    let safeImageUrl: string | null = null;
    if (typeof rawImageUrl === 'string' && rawImageUrl.trim()) {
      if (!isSafeHttpUrl(rawImageUrl)) {
        return res.status(400).json({
          error: 'L’URL de l’image doit commencer par https:// ou http://.',
        });
      }
      safeImageUrl = rawImageUrl.trim();
    }

    const reqUser = getRequestUser(req);
    const providedAuthor = cleanText((body as Record<string, unknown>).authorName, 80);
    const now = Date.now();

    const newArticle: StoredAstronomyArticle = {
      id: `community-${crypto.randomUUID()}`,
      title,
      summary,
      content,
      category: rawCategory,
      origin: 'community',
      agency: validatedSources[0].agency || 'Communauté Astro-Ma',
      authorName: reqUser?.name || providedAuthor || 'Explorateur Astro-Ma',
      authorId: reqUser?.id ?? null,
      authorAvatar: reqUser?.avatarUrl ?? null,
      imageUrl: safeImageUrl,
      sources: validatedSources,
      publishedAt: new Date(now).toISOString(),
      createdAt: now,
    };

    const existing = readCommunityArticles();
    const updated = [newArticle, ...existing].slice(0, 200);
    writeCommunityArticles(updated);

    return res.status(201).json({ article: newArticle });
  });

  app.delete('/api/articles/:id', (req: Request, res: Response) => {
    const reqUser = getRequestUser(req);
    if (!reqUser) {
      return res.status(401).json({ error: 'Connexion requise pour supprimer un article.' });
    }
    const targetId = String(req.params.id || '');
    const existing = readCommunityArticles();
    const article = existing.find((a) => a.id === targetId);
    if (!article) {
      return res.status(404).json({ error: 'Article introuvable.' });
    }
    if (!article.authorId || article.authorId !== reqUser.id) {
      return res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres articles.' });
    }
    const next = existing.filter((a) => a.id !== targetId);
    writeCommunityArticles(next);
    return res.json({ deleted: true });
  });
}
