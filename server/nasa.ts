import crypto from 'node:crypto';
import type { Express, Request, Response as ExpressResponse } from 'express';

export interface ApodItem {
  date: string;
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  thumbnailUrl?: string;
  mediaType: 'image' | 'video' | 'other';
  copyright?: string;
}

export interface NasaNewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
}

export interface NasaImageAsset {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string;
  center: string;
  imageUrl: string;
  keywords: string[];
}

export interface SolarFlareEvent {
  id: string;
  classType: string;
  severity: 'extreme' | 'strong' | 'moderate' | 'minor';
  beginTime: string;
  peakTime: string;
  endTime?: string;
  sourceLocation?: string;
  activeRegionNum?: number;
  note?: string;
  link?: string;
  origin: 'NASA DONKI' | 'NOAA GOES';
}

export interface SolarAlertNotice {
  id: string;
  issueTime: string;
  message: string;
  category: string;
}

export interface SolarCommsImpact {
  summary: string;
  hfRadio: string;
  gpsGnss: string;
  satellites: string;
  aurora: string;
}

export interface SolarAlertsPayload {
  statusLevel: 'calm' | 'moderate' | 'strong' | 'severe';
  scaleRadio: string;
  scaleGeo: string;
  kpIndex: number;
  xrayFluxWm2: number;
  xrayClassNow: string;
  latestFlare: SolarFlareEvent | null;
  flares: SolarFlareEvent[];
  alerts: SolarAlertNotice[];
  commsImpactFr: SolarCommsImpact;
  commsImpactEn: SolarCommsImpact;
  sources: string[];
  fetchedAt: string;
  usingDemoKey: boolean;
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const APOD_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes (APOD updates once daily)
const SOLAR_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const APOD_UPSTREAM_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes backoff on 429/503/timeout

interface ApodPayload {
  featured: ApodItem;
  recent: ApodItem[];
  fetchedAt: string;
  usingDemoKey: boolean;
  source?: string;
}

const apodCache = new Map<string, CacheEntry<ApodPayload>>();
const apodInFlight = new Map<string, Promise<ApodPayload>>();
let nasaApodCooldownUntil = 0;

let solarAlertsCache: CacheEntry<SolarAlertsPayload> | null = null;
let solarAlertsInFlight: Promise<SolarAlertsPayload> | null = null;
let nasaDonkiCooldownUntil = 0;

const newsCache = new Map<string, CacheEntry<{ articles: NasaNewsArticle[]; fetchedAt: string; sources: string[] }>>();
const mediaCache = new Map<string, CacheEntry<{ items: NasaImageAsset[]; fetchedAt: string; query: string }>>();

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDaysUtc(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return formatUtcDate(dt);
}

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const dt = new Date(`${val}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return false;
  // APOD started on 1995-06-16
  return val >= '1995-06-16' && val <= formatUtcDate(new Date(Date.now() + 86400000));
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&#8217;|&#x2019;/g, '’')
    .replace(/&#8216;|&#x2018;/g, '‘')
    .replace(/&#8220;|&#x201C;/g, '“')
    .replace(/&#8221;|&#x201D;/g, '”')
    .replace(/&#8211;|&#x2013;/g, '–')
    .replace(/&#8212;|&#x2014;/g, '—')
    .replace(/&#8230;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeApodRaw(raw: Record<string, unknown>): ApodItem {
  const mediaTypeRaw = String(raw.media_type || 'image');
  const mediaType: ApodItem['mediaType'] =
    mediaTypeRaw === 'image' ? 'image' : mediaTypeRaw === 'video' ? 'video' : 'other';

  return {
    date: String(raw.date || ''),
    title: String(raw.title || 'Astronomy Picture of the Day'),
    explanation: String(raw.explanation || ''),
    url: String(raw.url || ''),
    hdurl: typeof raw.hdurl === 'string' ? raw.hdurl : undefined,
    thumbnailUrl: typeof raw.thumbnail_url === 'string' ? raw.thumbnail_url : undefined,
    mediaType,
    copyright: typeof raw.copyright === 'string' ? raw.copyright.trim() : undefined,
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8500): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Astro-Ma-Observatory/1.0',
        Accept: 'application/json, application/xml, text/xml;q=0.9',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchApodRange(
  apiKey: string,
  startDate: string,
  endDate: string
): Promise<ApodItem[]> {
  const params = new URLSearchParams({
    api_key: apiKey,
    start_date: startDate,
    end_date: endDate,
    thumbs: 'true',
  });
  const resp = await fetchJsonWithTimeout(
    `https://api.nasa.gov/planetary/apod?${params.toString()}`
  );
  if (!resp.ok) {
    throw new Error(`NASA APOD HTTP ${resp.status}`);
  }
  const json = await resp.json();
  const list = Array.isArray(json) ? json : [json];
  return list
    .map((item) => normalizeApodRaw(item as Record<string, unknown>))
    .filter((item) => Boolean(item.date && item.url))
    .sort((a, b) => b.date.localeCompare(a.date));
}

async function fetchSingleApod(apiKey: string, date: string): Promise<ApodItem> {
  const params = new URLSearchParams({
    api_key: apiKey,
    date,
    thumbs: 'true',
  });
  const resp = await fetchJsonWithTimeout(
    `https://api.nasa.gov/planetary/apod?${params.toString()}`
  );
  if (!resp.ok) {
    throw new Error(`NASA APOD HTTP ${resp.status}`);
  }
  const json = (await resp.json()) as Record<string, unknown>;
  return normalizeApodRaw(json);
}

function isPlaceholderApod(item: ApodItem): boolean {
  return (
    item.title.trim().toLowerCase() === 'nasa science' ||
    item.url.includes('nasa-logo')
  );
}

function parseSnapiApodDateAndTitle(rawTitle: string, publishedAt: string): { date: string; title: string } {
  const m = rawTitle.match(/^APOD:\s*(\d{4})\s+([A-Za-z]+)\s+(\d{1,2})\s*[–-]\s*(.+)$/);
  if (m) {
    const [, year, monthName, day, cleanTitle] = m;
    const dt = new Date(`${monthName} ${day}, ${year} 12:00:00 UTC`);
    if (!Number.isNaN(dt.getTime())) {
      return {
        date: dt.toISOString().slice(0, 10),
        title: cleanTitle.trim(),
      };
    }
  }
  return {
    date: publishedAt.slice(0, 10),
    title: rawTitle.replace(/^APOD:\s*/i, '').trim(),
  };
}

async function enrichApodsIfNeeded(items: ApodItem[]): Promise<ApodItem[]> {
  if (!items.some(isPlaceholderApod)) {
    return items;
  }
  try {
    const resp = await fetchJsonWithTimeout(
      'https://api.spaceflightnewsapi.net/v4/articles/?news_site=NASA&search=APOD&limit=16'
    );
    if (!resp.ok) return items;
    const json = (await resp.json()) as {
      results?: Array<{
        title: string;
        url: string;
        image_url?: string;
        published_at: string;
      }>;
    };
    const byDate = new Map<string, { title: string; url: string; imageUrl?: string }>();
    for (const row of json.results || []) {
      const { date, title } = parseSnapiApodDateAndTitle(row.title || '', row.published_at || '');
      if (!date) continue;
      byDate.set(date, {
        title,
        url: row.url,
        imageUrl: row.image_url,
      });
    }

    return items.map((item) => {
      if (!isPlaceholderApod(item)) return item;
      const match = byDate.get(item.date);
      if (!match) return item;

      const hasRealImage = Boolean(match.imageUrl && !match.imageUrl.includes('nasa-logo'));
      return {
        ...item,
        title: match.title || item.title,
        url: hasRealImage ? match.imageUrl! : match.url,
        hdurl: hasRealImage ? match.imageUrl : undefined,
        mediaType: hasRealImage ? 'image' : 'video',
      };
    });
  } catch {
    return items;
  }
}

function cleanSnapiApodSummary(rawSummary: string): string {
  const cleaned = (rawSummary || '').replace(/\s+/g, ' ').trim();
  const marker = 'written by a professional astronomer.';
  const idx = cleaned.toLowerCase().indexOf(marker);
  if (idx !== -1) {
    return cleaned.slice(idx + marker.length).trim();
  }
  return cleaned;
}

async function fetchApodFallbackFromSnapi(targetDate?: string): Promise<ApodItem[]> {
  const items: ApodItem[] = [];
  const seenDates = new Set<string>();

  try {
    const resp = await fetchJsonWithTimeout(
      'https://api.spaceflightnewsapi.net/v4/articles/?news_site=NASA&search=APOD&limit=24',
      9000
    );
    if (resp.ok) {
      const json = (await resp.json()) as {
        results?: Array<{
          title?: string;
          summary?: string;
          url?: string;
          image_url?: string;
          published_at?: string;
        }>;
      };

      for (const row of json.results || []) {
        if (!row.title || !row.url) continue;
        const { date, title } = parseSnapiApodDateAndTitle(row.title, row.published_at || '');
        if (!date || seenDates.has(date)) continue;
        const imageUrl = row.image_url && !row.image_url.includes('nasa-logo') ? row.image_url : '';
        if (!imageUrl && !row.url) continue;

        seenDates.add(date);
        items.push({
          date,
          title: title || 'NASA Astronomy Picture of the Day',
          explanation:
            cleanSnapiApodSummary(row.summary || '') ||
            'Image astronomique quotidienne publiée par NASA Science (APOD).',
          url: imageUrl || row.url,
          hdurl: imageUrl || undefined,
          mediaType: imageUrl ? 'image' : 'other',
          copyright: 'NASA Science / APOD',
        });
      }
    }
  } catch {
    // try secondary image library fallback below
  }

  // If a specific historical date was requested that isn't in the last 24 APODs, query NASA Image Library
  if (targetDate && !items.some((item) => item.date === targetDate)) {
    try {
      const year = targetDate.slice(0, 4);
      const qParams = new URLSearchParams({
        q: 'Astronomy Picture of the Day',
        media_type: 'image',
        year_start: year,
        year_end: year,
        page_size: '6',
      });
      const resp = await fetchJsonWithTimeout(
        `https://images-api.nasa.gov/search?${qParams.toString()}`,
        8000
      );
      if (resp.ok) {
        const json = (await resp.json()) as {
          collection?: {
            items?: Array<{
              data?: Array<{
                title?: string;
                description?: string;
                date_created?: string;
                center?: string;
              }>;
              links?: Array<{ href?: string; rel?: string }>;
            }>;
          };
        };
        const match = (json.collection?.items || [])[0];
        const meta = match?.data?.[0];
        const imgUrl =
          match?.links?.find((l) => l.rel === 'preview')?.href || match?.links?.[0]?.href;
        if (meta?.title && imgUrl) {
          const safeUrl = imgUrl.replace(/^http:\/\//, 'https://');
          items.unshift({
            date: targetDate,
            title: meta.title,
            explanation: decodeHtmlEntities(meta.description || '').slice(0, 600),
            url: safeUrl,
            hdurl: safeUrl,
            mediaType: 'image',
            copyright: meta.center || 'NASA Image Library',
          });
        }
      }
    } catch {
      // ignore if secondary search fails
    }
  }

  return items.sort((a, b) => b.date.localeCompare(a.date));
}

function parseNasaRss(xml: string): NasaNewsArticle[] {
  const items: NasaNewsArticle[] = [];
  const seenIds = new Set<string>();
  const itemMatches = xml.match(/<item\b[^>]*>([\s\S]*?)<\/item>/gi) || [];

  for (const block of itemMatches.slice(0, 14)) {
    const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
    const pubDateMatch = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i);
    const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
    const mediaMatch =
      block.match(/<media:content\b[^>]*url=["']([^"']+)["']/i) ||
      block.match(/<enclosure\b[^>]*url=["']([^"']+)["']/i) ||
      block.match(/<media:thumbnail\b[^>]*url=["']([^"']+)["']/i);

    const title = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
    const url = linkMatch ? decodeHtmlEntities(linkMatch[1]) : '';
    if (!title || !url) continue;

    const urlHash = crypto.createHash('sha1').update(url).digest('base64url').slice(0, 16);
    const id = `rss-${urlHash}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    let publishedAt = new Date().toISOString();
    if (pubDateMatch) {
      const parsed = new Date(decodeHtmlEntities(pubDateMatch[1]));
      if (!Number.isNaN(parsed.getTime())) {
        publishedAt = parsed.toISOString();
      }
    }

    items.push({
      id,
      title,
      summary: descMatch ? decodeHtmlEntities(descMatch[1]).slice(0, 340) : '',
      url,
      imageUrl: mediaMatch ? mediaMatch[1] : undefined,
      publishedAt,
      source: 'NASA News Releases',
    });
  }

  return items;
}

export function registerNasaRoutes(app: Express): void {
  // GET /api/nasa/apod?date=YYYY-MM-DD&days=6&refresh=1
  app.get('/api/nasa/apod', async (req: Request, res: ExpressResponse) => {
    const rawDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    const rawDays = typeof req.query.days === 'string' ? parseInt(req.query.days, 10) : 6;
    const days = Number.isFinite(rawDays) ? Math.min(Math.max(rawDays, 1), 12) : 6;
    const forceRefresh = req.query.refresh === '1';

    if (rawDate && !isValidIsoDate(rawDate)) {
      return res.status(400).json({ error: 'Format de date invalide (attendu : YYYY-MM-DD).' });
    }

    const apiKey = process.env.NASA_API_KEY?.trim() || 'DEMO_KEY';
    const usingDemoKey = !process.env.NASA_API_KEY?.trim();
    const todayUtc = formatUtcDate(new Date());
    const cacheKey = rawDate || 'latest';
    const fetchDays = Math.max(days, 6);

    const slicePayload = (payload: ApodPayload): ApodPayload => ({
      ...payload,
      recent: payload.recent.slice(0, days),
    });

    if (!forceRefresh) {
      const cached = apodCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now() && cached.data.recent.length >= Math.min(days, 1)) {
        return res.json(slicePayload(cached.data));
      }
    }

    let pending = apodInFlight.get(cacheKey);
    if (!pending) {
      pending = (async (): Promise<ApodPayload> => {
        let recent: ApodItem[] = [];
        let featured: ApodItem | null = null;
        let source = 'NASA APOD API';

        const upstreamAllowed = Date.now() >= nasaApodCooldownUntil;

        if (upstreamAllowed) {
          try {
            if (rawDate) {
              featured = await fetchSingleApod(apiKey, rawDate);
              const start = addDaysUtc(rawDate, -(fetchDays - 1));
              try {
                recent = await fetchApodRange(apiKey, start, rawDate);
              } catch {
                recent = [featured];
              }
            } else {
              // Try ending today; only step back 1 day if NASA hasn't posted today's entry (404), NOT on 429/503/abort
              const candidates = [todayUtc, addDaysUtc(todayUtc, -1)];
              for (const endDate of candidates) {
                try {
                  const startDate = addDaysUtc(endDate, -(fetchDays - 1));
                  recent = await fetchApodRange(apiKey, startDate, endDate);
                  if (recent.length > 0) {
                    featured = recent[0];
                    break;
                  }
                } catch (err) {
                  const msg = (err as Error).message || '';
                  const isTransientOutage =
                    msg.includes('429') ||
                    msg.includes('503') ||
                    msg.includes('502') ||
                    msg.toLowerCase().includes('abort');
                  if (isTransientOutage) {
                    nasaApodCooldownUntil = Date.now() + APOD_UPSTREAM_COOLDOWN_MS;
                    break;
                  }
                }
              }
            }
          } catch (err) {
            const msg = (err as Error).message || '';
            if (
              msg.includes('429') ||
              msg.includes('503') ||
              msg.includes('502') ||
              msg.toLowerCase().includes('abort')
            ) {
              nasaApodCooldownUntil = Date.now() + APOD_UPSTREAM_COOLDOWN_MS;
            }
          }
        }

        // Secondary live source fallback (NASA Science APOD via Spaceflight News API / NASA Images)
        if (!featured) {
          const fallbackItems = await fetchApodFallbackFromSnapi(rawDate || undefined);
          if (fallbackItems.length > 0) {
            const exact = rawDate
              ? fallbackItems.find((item) => item.date === rawDate)
              : undefined;
            featured = exact || fallbackItems[0];
            recent = fallbackItems.slice(0, fetchDays);
            source = 'NASA Science / SNAPI APOD Mirror';
          }
        }

        if (featured) {
          const combined = await enrichApodsIfNeeded([featured, ...recent]);
          featured = combined[0];
          const seenDates = new Set<string>();
          recent = combined.slice(1).filter((item) => {
            if (!item.date || seenDates.has(item.date)) return false;
            seenDates.add(item.date);
            return true;
          });

          const payload: ApodPayload = {
            featured,
            recent,
            fetchedAt: new Date().toISOString(),
            usingDemoKey,
            source,
          };
          apodCache.set(cacheKey, {
            expiresAt: Date.now() + APOD_CACHE_TTL_MS,
            data: payload,
          });
          return payload;
        }

        const stale = apodCache.get(cacheKey) || apodCache.get('latest');
        if (stale) {
          return stale.data;
        }

        throw new Error('NASA APOD upstream et miroir temporairement indisponibles.');
      })().finally(() => {
        apodInFlight.delete(cacheKey);
      });

      apodInFlight.set(cacheKey, pending);
    }

    try {
      const payload = await pending;
      return res.json(slicePayload(payload));
    } catch (err) {
      console.warn('NASA APOD fallback exhausted:', (err as Error).message);
      return res.status(503).json({
        error:
          "Impossible de joindre l'API NASA APOD actuellement. Réessayez dans quelques instants.",
      });
    }
  });

  // GET /api/nasa/news?topic=all&refresh=1
  app.get('/api/nasa/news', async (req: Request, res: ExpressResponse) => {
    const rawTopic = typeof req.query.topic === 'string' ? req.query.topic.trim().slice(0, 60) : 'all';
    const forceRefresh = req.query.refresh === '1';
    const cacheKey = rawTopic.toLowerCase();

    if (!forceRefresh) {
      const cached = newsCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        return res.json(cached.data);
      }
    }

    const topicQueryMap: Record<string, string> = {
      all: '',
      mars: 'Mars',
      jwst: 'Webb',
      artemis: 'Artemis',
      exoplanets: 'Exoplanet',
    };
    const searchKeyword = topicQueryMap[cacheKey] ?? rawTopic;

    const snapiParams = new URLSearchParams({
      news_site: 'NASA',
      limit: '12',
    });
    if (searchKeyword) {
      snapiParams.set('search', searchKeyword);
    }

    const sources: string[] = [];
    const merged: NasaNewsArticle[] = [];

    const [snapiRes, rssRes] = await Promise.allSettled([
      fetchJsonWithTimeout(`https://api.spaceflightnewsapi.net/v4/articles/?${snapiParams.toString()}`),
      fetchJsonWithTimeout('https://www.nasa.gov/news-release/feed/'),
    ]);

    if (snapiRes.status === 'fulfilled' && snapiRes.value.ok) {
      try {
        const json = (await snapiRes.value.json()) as {
          results?: Array<{
            id: number;
            title: string;
            summary: string;
            url: string;
            image_url?: string;
            published_at: string;
            news_site?: string;
          }>;
        };
        if (Array.isArray(json.results)) {
          sources.push('NASA Science / Spaceflight News API');
          for (const item of json.results) {
            if (!item.title || !item.url) continue;
            if (item.title.startsWith('APOD:')) continue;
            merged.push({
              id: `snapi-${item.id}`,
              title: item.title,
              summary: (item.summary || '').replace(/\s+/g, ' ').trim().slice(0, 320),
              url: item.url,
              imageUrl:
                item.image_url && !item.image_url.includes('nasa-logo')
                  ? item.image_url
                  : undefined,
              publishedAt: item.published_at || new Date().toISOString(),
              source: item.news_site || 'NASA',
            });
          }
        }
      } catch {
        // ignore parse failure
      }
    }

    if (rssRes.status === 'fulfilled' && rssRes.value.ok) {
      try {
        const xml = await rssRes.value.text();
        let rssArticles = parseNasaRss(xml);
        if (searchKeyword) {
          const lower = searchKeyword.toLowerCase();
          rssArticles = rssArticles.filter(
            (a) =>
              a.title.toLowerCase().includes(lower) ||
              a.summary.toLowerCase().includes(lower)
          );
        }
        if (rssArticles.length > 0) {
          sources.push('NASA News Releases RSS');
          merged.push(...rssArticles);
        }
      } catch {
        // ignore parse failure
      }
    }

    if (merged.length === 0) {
      return res.status(502).json({
        error: 'Flux d’actualités NASA temporairement indisponible.',
      });
    }

    // Deduplicate by normalized URL and ID to guarantee unique React keys
    const seenUrls = new Set<string>();
    const seenIds = new Set<string>();
    const deduped: NasaNewsArticle[] = [];
    for (const article of merged) {
      const urlKey = article.url.replace(/\/+$/, '').toLowerCase();
      if (seenUrls.has(urlKey) || seenIds.has(article.id)) continue;
      seenUrls.add(urlKey);
      seenIds.add(article.id);
      deduped.push(article);
    }

    deduped.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const payload = {
      articles: deduped.slice(0, 14),
      fetchedAt: new Date().toISOString(),
      sources,
    };

    newsCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: payload,
    });

    return res.json(payload);
  });

  // GET /api/nasa/media?q=James%20Webb&refresh=1
  app.get('/api/nasa/media', async (req: Request, res: ExpressResponse) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    const query = rawQ || 'James Webb Nebula';
    const forceRefresh = req.query.refresh === '1';
    const cacheKey = query.toLowerCase();

    if (!forceRefresh) {
      const cached = mediaCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        return res.json(cached.data);
      }
    }

    try {
      const params = new URLSearchParams({
        q: query,
        media_type: 'image',
        page_size: '12',
      });
      const resp = await fetchJsonWithTimeout(
        `https://images-api.nasa.gov/search?${params.toString()}`
      );
      if (!resp.ok) {
        throw new Error(`NASA Image Library HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as {
        collection?: {
          items?: Array<{
            data?: Array<{
              nasa_id?: string;
              title?: string;
              description?: string;
              date_created?: string;
              center?: string;
              keywords?: string[];
            }>;
            links?: Array<{ href?: string; rel?: string }>;
          }>;
        };
      };

      const rawItems = json.collection?.items || [];
      const items: NasaImageAsset[] = [];

      for (const entry of rawItems) {
        const meta = entry.data?.[0];
        const previewLink = entry.links?.find((l) => l.rel === 'preview')?.href || entry.links?.[0]?.href;
        if (!meta?.nasa_id || !meta.title || !previewLink) continue;

        items.push({
          nasaId: meta.nasa_id,
          title: meta.title,
          description: (meta.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300),
          dateCreated: meta.date_created || '',
          center: meta.center || 'NASA',
          imageUrl: previewLink.replace(/^http:\/\//, 'https://'),
          keywords: Array.isArray(meta.keywords) ? meta.keywords.slice(0, 4) : [],
        });
      }

      const payload = {
        items,
        fetchedAt: new Date().toISOString(),
        query,
      };
      mediaCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data: payload,
      });
      return res.json(payload);
    } catch (err) {
      console.error('NASA Media Library error:', (err as Error).message);
      return res.status(502).json({
        error: "Impossible de charger la médiathèque NASA pour cette requête.",
      });
    }
  });

  // GET /api/nasa/image-proxy?url=https://images-assets.nasa.gov/...
  // Strictly allowlisted NASA hosts so client PDF export can embed real NASA images without CORS taint.
  const ALLOWED_NASA_IMAGE_HOSTS = new Set([
    'images-assets.nasa.gov',
    'apod.nasa.gov',
    'www.nasa.gov',
    'photojournal.jpl.nasa.gov',
    'assets.science.nasa.gov',
    'science.nasa.gov',
  ]);
  const MAX_PROXY_IMAGE_BYTES = 5 * 1024 * 1024;

  app.get('/api/nasa/image-proxy', async (req: Request, res: ExpressResponse) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    if (!rawUrl) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return res.status(400).json({ error: 'Invalid URL' });
    }
    if (parsed.protocol !== 'https:' || !ALLOWED_NASA_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return res.status(403).json({ error: 'Host not allowed' });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const upstream = await fetch(parsed.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent': 'AstroMaObservatory/1.0',
          Accept: 'image/jpeg,image/png,image/webp,image/*;q=0.8',
        },
      });
      if (!upstream.ok) {
        return res.status(502).json({ error: `Upstream HTTP ${upstream.status}` });
      }
      const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
      if (!contentType.startsWith('image/')) {
        return res.status(415).json({ error: 'Upstream response is not an image' });
      }
      const declaredLen = Number(upstream.headers.get('content-length') || '0');
      if (Number.isFinite(declaredLen) && declaredLen > MAX_PROXY_IMAGE_BYTES) {
        return res.status(413).json({ error: 'Image too large' });
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      if (buf.byteLength > MAX_PROXY_IMAGE_BYTES) {
        return res.status(413).json({ error: 'Image too large' });
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(buf);
    } catch (err) {
      console.warn('NASA image proxy error:', (err as Error).message);
      return res.status(502).json({ error: 'Failed to fetch NASA image' });
    } finally {
      clearTimeout(timer);
    }
  });

  // GET /api/nasa/solar-alerts?refresh=1
  app.get('/api/nasa/solar-alerts', async (req: Request, res: ExpressResponse) => {
    const forceRefresh = req.query.refresh === '1';
    const apiKey = process.env.NASA_API_KEY?.trim() || 'DEMO_KEY';
    const usingDemoKey = apiKey === 'DEMO_KEY';

    if (!forceRefresh && solarAlertsCache && solarAlertsCache.expiresAt > Date.now()) {
      return res.json(solarAlertsCache.data);
    }

    const fluxToXrayClass = (flux: number): string => {
      if (!Number.isFinite(flux) || flux <= 0) return 'B1.0';
      if (flux >= 1e-4) return `X${(flux / 1e-4).toFixed(1)}`;
      if (flux >= 1e-5) return `M${(flux / 1e-5).toFixed(1)}`;
      if (flux >= 1e-6) return `C${(flux / 1e-6).toFixed(1)}`;
      if (flux >= 1e-7) return `B${(flux / 1e-7).toFixed(1)}`;
      return `A${Math.max(1, flux / 1e-8).toFixed(1)}`;
    };

    const classToSeverity = (cls: string): SolarFlareEvent['severity'] => {
      const upper = cls.toUpperCase();
      if (upper.startsWith('X')) return 'extreme';
      if (upper.startsWith('M5') || upper.startsWith('M6') || upper.startsWith('M7') || upper.startsWith('M8') || upper.startsWith('M9')) {
        return 'strong';
      }
      if (upper.startsWith('M')) return 'moderate';
      return 'minor';
    };

    const classToRadioScale = (cls: string, peakFlux: number): string => {
      const upper = cls.toUpperCase();
      if (peakFlux >= 2e-3 || /^X2\d|^X[2-9]/.test(upper)) return 'R5';
      if (peakFlux >= 1e-3 || /^X1\d/.test(upper)) return 'R4';
      if (peakFlux >= 1e-4 || upper.startsWith('X')) return 'R3';
      if (peakFlux >= 5e-5 || /^M[5-9]/.test(upper)) return 'R2';
      if (peakFlux >= 1e-5 || upper.startsWith('M')) return 'R1';
      return 'R0';
    };

    const kpToGeoScale = (kp: number): string => {
      if (kp >= 9) return 'G5';
      if (kp >= 8) return 'G4';
      if (kp >= 7) return 'G3';
      if (kp >= 6) return 'G2';
      if (kp >= 5) return 'G1';
      return 'G0';
    };

    if (!solarAlertsInFlight) {
      solarAlertsInFlight = (async (): Promise<SolarAlertsPayload> => {
        const endDate = formatUtcDate(new Date());
        const startDate = addDaysUtc(endDate, -7);
        const sources: string[] = [];
        const flares: SolarFlareEvent[] = [];
        const alerts: SolarAlertNotice[] = [];
        let kpIndex = 2.0;
        let xrayFluxWm2 = 8e-7;
        let xrayClassNow = 'B8.0';
        let peakFluxRecent = 0;

        const shouldCallDonki = Date.now() >= nasaDonkiCooldownUntil;

        const [donkiRes, xrayRes, kpRes, swpcAlertsRes] = await Promise.allSettled([
          shouldCallDonki
            ? fetchJsonWithTimeout(
                `https://api.nasa.gov/DONKI/FLR?startDate=${startDate}&endDate=${endDate}&api_key=${encodeURIComponent(apiKey)}`,
                7000
              )
            : Promise.reject(new Error('NASA DONKI cooldown active')),
          fetchJsonWithTimeout('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json', 6500),
          fetchJsonWithTimeout('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', 6500),
          fetchJsonWithTimeout('https://services.swpc.noaa.gov/products/alerts.json', 6500),
        ]);

        if (donkiRes.status === 'fulfilled') {
          if (donkiRes.value.ok) {
            try {
              const raw = (await donkiRes.value.json()) as Array<{
                flrID?: string;
                classType?: string;
                beginTime?: string;
                peakTime?: string;
                endTime?: string;
                sourceLocation?: string;
                activeRegionNum?: number;
                note?: string;
                link?: string;
              }>;
              if (Array.isArray(raw)) {
                sources.push('NASA DONKI FLR API');
                for (const item of raw.slice().reverse().slice(0, 12)) {
                  const classType = String(item.classType || 'C1.0').trim();
                  flares.push({
                    id: String(item.flrID || `donki-${item.beginTime}-${classType}`),
                    classType,
                    severity: classToSeverity(classType),
                    beginTime: String(item.beginTime || new Date().toISOString()),
                    peakTime: String(item.peakTime || item.beginTime || new Date().toISOString()),
                    endTime: item.endTime ? String(item.endTime) : undefined,
                    sourceLocation: item.sourceLocation ? String(item.sourceLocation) : undefined,
                    activeRegionNum: typeof item.activeRegionNum === 'number' ? item.activeRegionNum : undefined,
                    note: item.note ? String(item.note).replace(/\s+/g, ' ').trim().slice(0, 260) : undefined,
                    link: item.link ? String(item.link) : 'https://kauai.ccmc.gsfc.nasa.gov/DONKI/',
                    origin: 'NASA DONKI',
                  });
                }
              }
            } catch {
              // ignore parse failure
            }
          } else if (donkiRes.value.status === 429 || donkiRes.value.status >= 500) {
            nasaDonkiCooldownUntil = Date.now() + APOD_UPSTREAM_COOLDOWN_MS;
          }
        } else if (shouldCallDonki) {
          nasaDonkiCooldownUntil = Date.now() + APOD_UPSTREAM_COOLDOWN_MS;
        }

        if (xrayRes.status === 'fulfilled' && xrayRes.value.ok) {
          try {
            const xrays = (await xrayRes.value.json()) as Array<{
              time_tag?: string;
              flux?: number;
              energy?: string;
            }>;
            if (Array.isArray(xrays)) {
              const longBand = xrays.filter((r) => r.energy === '0.1-0.8nm' && typeof r.flux === 'number');
              if (longBand.length > 0) {
                sources.push('NOAA GOES X-Ray Flux');
                const latest = longBand[longBand.length - 1];
                xrayFluxWm2 = latest.flux ?? xrayFluxWm2;
                xrayClassNow = fluxToXrayClass(xrayFluxWm2);
                let peakEntry = longBand[0];
                for (const entry of longBand) {
                  if ((entry.flux ?? 0) > (peakEntry.flux ?? 0)) {
                    peakEntry = entry;
                  }
                }
                peakFluxRecent = peakEntry.flux ?? xrayFluxWm2;
                if (flares.length === 0 && peakFluxRecent >= 1e-6) {
                  const peakClass = fluxToXrayClass(peakFluxRecent);
                  flares.push({
                    id: `goes-peak-${peakEntry.time_tag || Date.now()}`,
                    classType: peakClass,
                    severity: classToSeverity(peakClass),
                    beginTime: peakEntry.time_tag || new Date().toISOString(),
                    peakTime: peakEntry.time_tag || new Date().toISOString(),
                    note: `Mesure directe GOES-Primary bande 0.1–0.8 nm (${peakClass}).`,
                    link: 'https://www.swpc.noaa.gov/products/goes-x-ray-flux',
                    origin: 'NOAA GOES',
                  });
                }
              }
            }
          } catch {
            // ignore parse failure
          }
        }

        if (kpRes.status === 'fulfilled' && kpRes.value.ok) {
          try {
            const rows = (await kpRes.value.json()) as Array<string[]>;
            if (Array.isArray(rows) && rows.length > 1) {
              sources.push('NOAA Planetary Kp');
              const lastRow = rows[rows.length - 1];
              const parsedKp = parseFloat(lastRow[1] ?? '');
              if (Number.isFinite(parsedKp)) {
                kpIndex = parsedKp;
              }
            }
          } catch {
            // ignore parse failure
          }
        }

        if (swpcAlertsRes.status === 'fulfilled' && swpcAlertsRes.value.ok) {
          try {
            const rawAlerts = (await swpcAlertsRes.value.json()) as Array<{
              product_id?: string;
              issue_datetime?: string;
              message?: string;
            }>;
            if (Array.isArray(rawAlerts)) {
              sources.push('NOAA SWPC Alerts');
              for (const al of rawAlerts.slice(0, 6)) {
                const msg = String(al.message || '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
                if (!msg) continue;
                const prod = String(al.product_id || 'ALT');
                const category =
                  /XRA|R[1-5]/i.test(prod) || /Radio Blackout/i.test(msg)
                    ? 'Radio Blackout'
                    : /K0[4-9]|G[1-5]|Geomagnetic/i.test(msg + prod)
                      ? 'Géomagnétique'
                      : 'Solaire';
                alerts.push({
                  id: `${prod}-${al.issue_datetime || alerts.length}`,
                  issueTime: String(al.issue_datetime || new Date().toISOString()),
                  message: msg.slice(0, 280),
                  category,
                });
              }
            }
          } catch {
            // ignore parse failure
          }
        }

        if (sources.length === 0 && solarAlertsCache?.data) {
          return solarAlertsCache.data;
        }

        flares.sort((a, b) => new Date(b.peakTime).getTime() - new Date(a.peakTime).getTime());
        const latestFlare = flares[0] || null;
        const topClass = latestFlare?.classType || xrayClassNow;
        const scaleRadio = classToRadioScale(topClass, Math.max(xrayFluxWm2, peakFluxRecent));
        const scaleGeo = kpToGeoScale(kpIndex);

        let statusLevel: SolarAlertsPayload['statusLevel'] = 'calm';
        if (scaleRadio === 'R3' || scaleRadio === 'R4' || scaleRadio === 'R5' || kpIndex >= 7) {
          statusLevel = 'severe';
        } else if (scaleRadio === 'R2' || topClass.startsWith('M') || kpIndex >= 5) {
          statusLevel = 'strong';
        } else if (scaleRadio === 'R1' || topClass.startsWith('C') && kpIndex >= 4 || kpIndex >= 4) {
          statusLevel = 'moderate';
        }

        const commsImpactFr: SolarCommsImpact =
          statusLevel === 'severe'
            ? {
                summary: `Tempête solaire active (${topClass} · Kp ${kpIndex.toFixed(1)}). Perturbations sévères sur les liaisons radio HF et la précision GPS.`,
                hfRadio: 'Coupures radio HF majeures (3–30 MHz) sur la face éclairée de la Terre.',
                gpsGnss: 'Dérive ionosphérique marquée : erreurs de positionnement GPS/Galileo possibles.',
                satellites: 'Ralentissement orbital en orbite basse et charge électrostatique accrue.',
                aurora: 'Aurores polaires observables jusqu’aux latitudes moyennes (45°–55°).',
              }
            : statusLevel === 'strong'
              ? {
                  summary: `Éruption de classe ${topClass} détectée (Kp ${kpIndex.toFixed(1)}). Dégradations modérées à fortes des télécommunications.`,
                  hfRadio: 'Atténuation temporaire des ondes courtes HF sur les routes aériennes et maritimes.',
                  gpsGnss: 'Scintillation ionosphérique locale aux hautes latitudes.',
                  satellites: 'Corrections d’orientation nécessaires pour les satellites en orbite géostationnaire.',
                  aurora: 'Activité aurorale intense au-dessus de 55° de latitude.',
                }
              : statusLevel === 'moderate'
                ? {
                    summary: `Activité solaire modérée (${topClass} · Kp ${kpIndex.toFixed(1)}). Légères fluctuations ionosphériques sous surveillance.`,
                    hfRadio: 'Micro-évanouissements passagers sur les bandes radio HF diurnes.',
                    gpsGnss: 'Précision GNSS nominale avec faibles variations polaires.',
                    satellites: 'Opérations nominales ; surveillance accrue des capteurs de protons.',
                    aurora: 'Aurores visibles près du cercle polaire arctique.',
                  }
                : {
                    summary: `Météo spatiale calme (Flux actuel ${xrayClassNow} · Kp ${kpIndex.toFixed(1)}). Aucune perturbation majeure détectée.`,
                    hfRadio: 'Liaisons radio HF et VHF stables à l’échelle mondiale.',
                    gpsGnss: 'Signaux GPS, Galileo et liaisons aéronautiques nominaux.',
                    satellites: 'Environnement orbital nominal sans sursaut radiatif critique.',
                    aurora: 'Activité aurorale discrète confinée aux zones polaires (> 65°).',
                  };

        const commsImpactEn: SolarCommsImpact =
          statusLevel === 'severe'
            ? {
                summary: `Active solar storm (${topClass} · Kp ${kpIndex.toFixed(1)}). Severe HF radio blackouts and GNSS degradation.`,
                hfRadio: 'Wideband HF (3–30 MHz) radio blackouts across Earth’s sunlit hemisphere.',
                gpsGnss: 'Significant ionospheric drift affecting GPS/Galileo precision.',
                satellites: 'Increased LEO atmospheric drag and surface charging advisories.',
                aurora: 'Auroras potentially visible down to mid-latitudes (45°–55°).',
              }
            : statusLevel === 'strong'
              ? {
                  summary: `${topClass}-class solar flare activity (Kp ${kpIndex.toFixed(1)}). Moderate-to-strong communications impact.`,
                  hfRadio: 'Temporary HF shortwave fadeouts along aviation and maritime corridors.',
                  gpsGnss: 'Localized ionospheric scintillation at high latitudes.',
                  satellites: 'Minor attitude and star-tracker adjustments in high orbits.',
                  aurora: 'Bright auroral ovals active above 55° geomagnetic latitude.',
                }
              : statusLevel === 'moderate'
                ? {
                    summary: `Elevated solar activity (${topClass} · Kp ${kpIndex.toFixed(1)}). Minor ionospheric fluctuations under watch.`,
                    hfRadio: 'Brief low-level HF signal absorption on the sunlit side.',
                    gpsGnss: 'Nominal GNSS accuracy with minor polar scintillation.',
                    satellites: 'Nominal spacecraft operations under routine monitoring.',
                    aurora: 'Aurora active near the Arctic polar circle.',
                  }
                : {
                    summary: `Calm space weather (Current X-ray ${xrayClassNow} · Kp ${kpIndex.toFixed(1)}). Nominal global communications.`,
                    hfRadio: 'Global HF & VHF radio propagation nominal.',
                    gpsGnss: 'GPS & Galileo navigation signals nominal.',
                    satellites: 'Nominal radiation environment in LEO and GEO.',
                    aurora: 'Quiet aurora confined to high polar latitudes (> 65°).',
                  };

        const payload: SolarAlertsPayload = {
          statusLevel,
          scaleRadio,
          scaleGeo,
          kpIndex,
          xrayFluxWm2,
          xrayClassNow,
          latestFlare,
          flares,
          alerts,
          commsImpactFr,
          commsImpactEn,
          sources: sources.length > 0 ? sources : ['NASA DONKI / NOAA SWPC'],
          fetchedAt: new Date().toISOString(),
          usingDemoKey,
        };

        solarAlertsCache = {
          expiresAt: Date.now() + SOLAR_CACHE_TTL_MS,
          data: payload,
        };

        return payload;
      })().finally(() => {
        solarAlertsInFlight = null;
      });
    }

    try {
      const payload = await solarAlertsInFlight;
      return res.json(payload);
    } catch (err) {
      console.warn('Solar alerts upstream error:', (err as Error).message);
      return res.status(503).json({
        error: "Impossible de joindre les serveurs NASA DONKI / NOAA SWPC actuellement.",
      });
    }
  });
}
