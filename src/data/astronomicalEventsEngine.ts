import {
  METEOR_SHOWERS,
  ObservingLocation,
  calculateAltAz,
  calculateLocalSiderealTime,
  calculateMoonPhaseData,
} from './nightSkyData';

export type AstronomicalEventCategory =
  | 'eclipse'
  | 'meteor'
  | 'lunar'
  | 'conjunction';

export interface GeolocationSkyEvent {
  id: string;
  category: AstronomicalEventCategory;
  title: string;
  dateLabel: string;
  eventDate: Date;
  daysUntil: number;
  isUrgent: boolean;
  visibilityStatus: 'optimal' | 'partial' | 'not-visible';
  visibilityLabel: string;
  directionHint: string;
  summary: string;
  geolocatedAdvice: string;
}

interface KnownEclipseEntry {
  id: string;
  title: string;
  type: 'Éclipse totale de Lune' | 'Éclipse partielle de Lune' | 'Éclipse solaire annulaire' | 'Éclipse solaire totale';
  isoDate: string;
  dateDisplay: string;
  latMin: number;
  latMax: number;
  lonMin: number;
  lonMax: number;
  bestRegionLabel: string;
  summary: string;
}

const UPCOMING_ECLIPSES_CATALOG: KnownEclipseEntry[] = [
  {
    id: 'eclipse-lunar-2026-08',
    title: 'Éclipse partielle de Lune (Phase maximale 93%)',
    type: 'Éclipse partielle de Lune',
    isoDate: '2026-08-28T04:13:00Z',
    dateDisplay: '28 août 2026 · 04h13 UTC',
    latMin: -65,
    latMax: 75,
    lonMin: -120,
    lonMax: 35,
    bestRegionLabel: 'Amériques, Europe de l’Ouest & Afrique',
    summary: 'La Lune traverse quasi intégralement l’ombre terrestre, prenant une teinte cuivrée spectaculaire avant l’aube.',
  },
  {
    id: 'eclipse-solar-2027-02',
    title: 'Éclipse annulaire de Soleil (« Anneau de feu »)',
    type: 'Éclipse solaire annulaire',
    isoDate: '2027-02-06T16:00:00Z',
    dateDisplay: '6 février 2027 · 16h00 UTC',
    latMin: -58,
    latMax: 15,
    lonMin: -85,
    lonMax: 18,
    bestRegionLabel: 'Amérique du Sud, Atlantique Sud & Afrique de l’Ouest',
    summary: 'La Lune se place devant le Soleil sans le masquer complètement, formant un anneau lumineux parfait avec filtres certifiés.',
  },
  {
    id: 'eclipse-lunar-pen-2027-02',
    title: 'Éclipse pénombrale de Lune',
    type: 'Éclipse partielle de Lune',
    isoDate: '2027-02-20T23:12:00Z',
    dateDisplay: '20 février 2027 · 23h12 UTC',
    latMin: -65,
    latMax: 78,
    lonMin: -40,
    lonMax: 105,
    bestRegionLabel: 'Europe, Afrique & Asie de l’Ouest',
    summary: 'Subtile atténuation argentée du bord lunaire observable sans équipement particulier.',
  },
  {
    id: 'eclipse-solar-2027-08',
    title: 'Grande Éclipse Totale de Soleil (6 min 23 s)',
    type: 'Éclipse solaire totale',
    isoDate: '2027-08-02T10:07:00Z',
    dateDisplay: '2 août 2027 · 10h07 UTC',
    latMin: 5,
    latMax: 62,
    lonMin: -25,
    lonMax: 65,
    bestRegionLabel: 'Espagne Sud, Afrique du Nord, Méditerranée & Europe',
    summary: 'L’une des éclipses solaires totales les plus longues du XXIe siècle, visible totalement en Afrique du Nord et partiellement en Europe.',
  },
  {
    id: 'eclipse-lunar-2028-01',
    title: 'Éclipse partielle de Lune hivernale',
    type: 'Éclipse partielle de Lune',
    isoDate: '2028-01-12T04:13:00Z',
    dateDisplay: '12 janvier 2028 · 04h13 UTC',
    latMin: -55,
    latMax: 75,
    lonMin: -115,
    lonMax: 25,
    bestRegionLabel: 'Amériques & Europe Occidentale',
    summary: 'Éclipse lunaire visible aux premières heures matinales en Europe de l’Ouest et en Amérique du Nord.',
  },
  {
    id: 'eclipse-lunar-2028-12',
    title: 'Éclipse Totale de Lune du Réveillon',
    type: 'Éclipse totale de Lune',
    isoDate: '2028-12-31T16:52:00Z',
    dateDisplay: '31 décembre 2028 · 16h52 UTC',
    latMin: -45,
    latMax: 75,
    lonMin: -10,
    lonMax: 165,
    bestRegionLabel: 'Europe, Afrique, Asie & Australie',
    summary: 'Lune rousse totale visible au lever du soir en Europe et en pleine nuit sur l’Asie.',
  },
];

const RADIANT_RA_DEC: Record<string, { ra: number; dec: number }> = {
  Bouvier: { ra: 15.3, dec: 49.5 },
  Lyre: { ra: 18.1, dec: 34.0 },
  Verseau: { ra: 22.5, dec: -1.0 },
  Persée: { ra: 3.1, dec: 58.0 },
  Orion: { ra: 6.3, dec: 16.0 },
  Lion: { ra: 10.1, dec: 22.0 },
  Gémeaux: { ra: 7.5, dec: 33.0 },
  'Petite Ourse': { ra: 14.5, dec: 76.0 },
};

const UPCOMING_PLANET_CONJUNCTIONS = [
  {
    id: 'conj-jupiter-venus',
    title: 'Conjonction serrée Vénus – Jupiter',
    isoDate: '2026-12-18T18:30:00Z',
    dateDisplay: '18 décembre 2026 · Crépuscule du soir',
    ra: 19.2,
    dec: -22.5,
    summary: 'Les deux planètes les plus brillantes du ciel se rapprochent à moins de 1,5° au crépuscule.',
  },
  {
    id: 'conj-mars-saturne',
    title: 'Rapprochement Mars – Régulus & Saturne',
    isoDate: '2027-02-14T22:00:00Z',
    dateDisplay: '14 février 2027 · Soirée',
    ra: 10.4,
    dec: 12.0,
    summary: 'Alignement éclatant visible à l’œil nu vers l’Est en première partie de nuit.',
  },
  {
    id: 'opp-jupiter-2027',
    title: 'Opposition de Jupiter (Éclat maximal)',
    isoDate: '2027-02-10T23:00:00Z',
    dateDisplay: '10 février 2027 · Toute la nuit',
    ra: 9.6,
    dec: 15.3,
    summary: 'Jupiter passe à l’opposé exact du Soleil, brillant toute la nuit avec ses 4 lunes galiléennes visibles aux jumelles.',
  },
];

function getNextDateForMonthDay(refDate: Date, month1to12: number, day: number): Date {
  const candidate = new Date(Date.UTC(refDate.getUTCFullYear(), month1to12 - 1, day, 23, 0, 0));
  if (candidate.getTime() < refDate.getTime() - 2 * 86400000) {
    candidate.setUTCFullYear(refDate.getUTCFullYear() + 1);
  }
  return candidate;
}

export function computeGeolocatedSkyEvents(
  referenceDate: Date,
  location: ObservingLocation,
  horizonDays: number
): GeolocationSkyEvent[] {
  const events: GeolocationSkyEvent[] = [];
  const nowMs = referenceDate.getTime();
  const maxMs = nowMs + horizonDays * 86400000;

  // 1. Eclipses filtered & scored by observer latitude & longitude
  for (const ec of UPCOMING_ECLIPSES_CATALOG) {
    const dt = new Date(ec.isoDate);
    if (dt.getTime() < nowMs - 86400000 || dt.getTime() > maxMs) continue;

    const daysUntil = Math.max(0, Math.round((dt.getTime() - nowMs) / 86400000));
    const inLat = location.latitude >= ec.latMin && location.latitude <= ec.latMax;
    const inLon = location.longitude >= ec.lonMin && location.longitude <= ec.lonMax;

    let visibilityStatus: GeolocationSkyEvent['visibilityStatus'] = 'not-visible';
    let visibilityLabel = 'Hors zone de visibilité directe';
    let geolocatedAdvice = `Depuis ${location.name} (${location.latitude.toFixed(1)}°, ${location.longitude.toFixed(1)}°), cet événement se déroule sous l’horizon local. Zone optimale : ${ec.bestRegionLabel}.`;

    if (inLat && inLon) {
      visibilityStatus = 'optimal';
      visibilityLabel = `Visible depuis ${location.name}`;
      geolocatedAdvice = `Excellente nouvelle : vos coordonnées (${location.latitude.toFixed(1)}°, ${location.longitude.toFixed(1)}°) se situent dans la zone d’observation directe (${ec.bestRegionLabel}).`;
    } else if (
      Math.abs(location.latitude - (ec.latMin + ec.latMax) / 2) <= 55 &&
      (inLat || inLon)
    ) {
      visibilityStatus = 'partial';
      visibilityLabel = 'Visibilité partielle ou rase sur l’horizon';
      geolocatedAdvice = `Visibilité possible en bordure d’horizon depuis ${location.name}. Dégagez la vue vers le ${location.longitude < ec.lonMin ? 'Est' : 'Ouest'}.`;
    }

    events.push({
      id: ec.id,
      category: 'eclipse',
      title: ec.title,
      dateLabel: ec.dateDisplay,
      eventDate: dt,
      daysUntil,
      isUrgent: daysUntil <= 7 && visibilityStatus !== 'not-visible',
      visibilityStatus,
      visibilityLabel,
      directionHint: ec.type.includes('solaire') ? 'Soleil · Filtres ISO obligatoires' : 'Lune · Visible à l’œil nu',
      summary: ec.summary,
      geolocatedAdvice,
    });
  }

  // 2. Meteor Showers evaluated at observer latitude + LST around 01h00 local night
  for (const shower of METEOR_SHOWERS) {
    const peakDate = getNextDateForMonthDay(referenceDate, shower.peakMonth, shower.peakDay);
    if (peakDate.getTime() > maxMs) continue;

    const daysUntil = Math.max(0, Math.round((peakDate.getTime() - nowMs) / 86400000));
    const radiant = RADIANT_RA_DEC[shower.radiantConstellation] || { ra: 12, dec: 30 };

    // Approximate local 01:00 UTC offset from longitude
    const approxNightUtcHour = (25 - Math.round(location.longitude / 15) + 24) % 24;
    const nightEvalDate = new Date(peakDate);
    nightEvalDate.setUTCHours(approxNightUtcHour, 0, 0, 0);

    const lst = calculateLocalSiderealTime(nightEvalDate, location.longitude);
    const altAz = calculateAltAz(radiant.ra, radiant.dec, location.latitude, lst);
    const peakMoon = calculateMoonPhaseData(peakDate);

    let visibilityStatus: GeolocationSkyEvent['visibilityStatus'] = 'partial';
    let visibilityLabel = `Radiant à +${Math.round(altAz.altitudeDeg)}° (${altAz.compassDirection})`;
    if (altAz.altitudeDeg >= 30) {
      visibilityStatus = 'optimal';
      visibilityLabel = `Optimal à ${location.name} (+${Math.round(altAz.altitudeDeg)}° ${altAz.compassDirection})`;
    } else if (altAz.altitudeDeg <= 5) {
      visibilityStatus = 'not-visible';
      visibilityLabel = `Radiant très bas depuis ${location.latitude.toFixed(1)}°`;
    }

    events.push({
      id: `meteor-${shower.id}-${peakDate.getUTCFullYear()}`,
      category: 'meteor',
      title: `Pic des ${shower.name} (~${shower.zhr} météores/h)`,
      dateLabel: peakDate.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      eventDate: peakDate,
      daysUntil,
      isUrgent: daysUntil <= 5 && visibilityStatus !== 'not-visible',
      visibilityStatus,
      visibilityLabel,
      directionHint: `Radiant ${shower.radiantConstellation} · ${altAz.compassDirection}`,
      summary: `Essaim issu de ${shower.parentBody}. Rythme théorique au zénith : ${shower.zhr} étoiles filantes par heure.`,
      geolocatedAdvice: `À ${location.name}, le radiant culmine vers +${Math.round(altAz.altitudeDeg)}° direction ${altAz.compassDirection} vers 01h locale. Lune à ${peakMoon.illuminationPercent}% (${peakMoon.phaseName}).`,
    });
  }

  // 3. Upcoming Optimal Dark-Sky Window (Next New Moon & Full Moon)
  const synodicMs = 29.53058867 * 86400000;
  const refNewMoonMs = new Date('2000-01-06T18:14:00Z').getTime();
  const cyclesSince = Math.ceil((nowMs - refNewMoonMs) / synodicMs);
  const nextNewMoon = new Date(refNewMoonMs + cyclesSince * synodicMs);
  const daysToNewMoon = Math.max(0, Math.round((nextNewMoon.getTime() - nowMs) / 86400000));

  if (nextNewMoon.getTime() <= maxMs) {
    events.push({
      id: `new-moon-${nextNewMoon.toISOString().slice(0, 10)}`,
      category: 'lunar',
      title: 'Fenêtre Ciel Noir · Nouvelle Lune',
      dateLabel: nextNewMoon.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      eventDate: nextNewMoon,
      daysUntil: daysToNewMoon,
      isUrgent: daysToNewMoon <= 2,
      visibilityStatus: 'optimal',
      visibilityLabel: `Ciel idéal à ${location.name} (0% lune)`,
      directionHint: 'Tout le ciel · Objets Messier & Voie Lactée',
      summary:
        'Absence totale de pollution lumineuse lunaire : les galaxies, nébuleuses et pluies de météores atteignent leur contraste maximal.',
      geolocatedAdvice: `Depuis ${location.name} (alt. ${location.elevationM} m), privilégiez une vue éloignée des lumières urbaines entre 22h et 04h.`,
    });
  }

  // 4. Planetary Conjunctions & Oppositions
  for (const conj of UPCOMING_PLANET_CONJUNCTIONS) {
    const dt = new Date(conj.isoDate);
    if (dt.getTime() < nowMs - 86400000 || dt.getTime() > maxMs) continue;
    const daysUntil = Math.max(0, Math.round((dt.getTime() - nowMs) / 86400000));
    const lst = calculateLocalSiderealTime(dt, location.longitude);
    const altAz = calculateAltAz(conj.ra, conj.dec, location.latitude, lst);

    events.push({
      id: conj.id,
      category: 'conjunction',
      title: conj.title,
      dateLabel: conj.dateDisplay,
      eventDate: dt,
      daysUntil,
      isUrgent: daysUntil <= 5 && altAz.isVisible,
      visibilityStatus: altAz.altitudeDeg > 15 ? 'optimal' : altAz.altitudeDeg > 0 ? 'partial' : 'not-visible',
      visibilityLabel:
        altAz.altitudeDeg > 0
          ? `Visible à +${Math.round(altAz.altitudeDeg)}° (${altAz.compassDirection})`
          : `Sous l’horizon à l’heure exacte depuis ${location.name}`,
      directionHint: `Direction ${altAz.compassDirection}`,
      summary: conj.summary,
      geolocatedAdvice:
        altAz.altitudeDeg > 0
          ? `Repérez cet événement à +${Math.round(altAz.altitudeDeg)}° d’altitude vers le ${altAz.compassDirection} depuis ${location.name}.`
          : `Ajustez votre heure d’observation locale de quelques heures avant/après pour l’observer au-dessus de l’horizon de ${location.name}.`,
    });
  }

  return events.sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
}
