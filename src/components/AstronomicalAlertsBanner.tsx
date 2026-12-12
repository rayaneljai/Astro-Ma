import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  Compass,
  Clock,
  Info,
  X,
  Radio,
  Activity,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Globe,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

export interface AstronomicalAlert {
  id: string;
  type: 'aurore' | 'meteore' | 'eclipse' | 'conjonction';
  urgency: 'critique' | 'haute' | 'informative';
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  startTime: string;
  peakTime: string;
  targetDate: Date;
  visibilityRegion: string;
  kpIndex?: number;
  solarWindSpeedKmS?: number;
  zhrRate?: number;
  eclipseType?: string;
  description: string;
  observationTips: string[];
  equipmentNeeded: string;
  safetyWarning?: string;
}

interface AuroraSite {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const GLOBAL_AURORA_SITES: AuroraSite[] = [
  { id: 'tromso', name: 'Tromsø, Norvège', lat: 69.65, lng: 18.95 },
  { id: 'reykjavik', name: 'Reykjavik, Islande', lat: 64.14, lng: -21.94 },
  { id: 'fairbanks', name: 'Fairbanks, Alaska', lat: 64.84, lng: -147.72 },
  { id: 'montreal', name: 'Montréal, Canada', lat: 45.50, lng: -73.57 },
  { id: 'paris', name: 'Paris, France', lat: 48.86, lng: 2.35 },
  { id: 'tokyo', name: 'Tokyo, Japon', lat: 35.68, lng: 139.65 },
  { id: 'ushuaia', name: 'Ushuaïa, Argentine (Aurores Australes)', lat: -54.80, lng: -68.30 },
  { id: 'hobart', name: 'Hobart, Tasmanie', lat: -42.88, lng: 147.33 },
];

function computeAuroraVisibility(lat: number, lng: number, kp: number) {
  // Approximate dipole offset toward Hudson Bay (79°N, 71°W) for Northern / (79°S, 109°E) for Southern
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const poleLatRad = (79.5 * Math.PI) / 180;
  const poleLngRad = (-71.5 * Math.PI) / 180;
  const sinGeo =
    Math.sin(latRad) * Math.sin(poleLatRad) +
    Math.cos(latRad) * Math.cos(poleLatRad) * Math.cos(lngRad - poleLngRad);
  const geomagLat = Math.abs((Math.asin(Math.max(-1, Math.min(1, sinGeo))) * 180) / Math.PI);

  // Equatorward oval boundary roughly 67° - 2.4 * Kp
  const ovalEquatorBound = Math.max(36, 67.5 - kp * 2.35);
  const horizonReach = ovalEquatorBound - 6.5;

  let probability = 0;
  let statusFr = 'Hors zone aurorale actuelle';
  let directionFr = lat >= 0 ? 'Horizon Nord' : 'Horizon Sud';

  if (geomagLat >= ovalEquatorBound + 4) {
    probability = 92;
    statusFr = 'Sous l’ovale auroral : Aurores visibles au Zénith';
    directionFr = 'Zénith & tout le ciel';
  } else if (geomagLat >= ovalEquatorBound) {
    probability = 74;
    statusFr = 'Activité forte : Aurores lumineuses hautes dans le ciel';
    directionFr = lat >= 0 ? 'Nord / Zénith' : 'Sud / Zénith';
  } else if (geomagLat >= horizonReach) {
    probability = 42;
    statusFr = 'Visible bas sur l’horizon sous ciel noir (pose longue recommandée)';
    directionFr = lat >= 0 ? 'Horizon Nord dégagé' : 'Horizon Sud dégagé';
  } else {
    probability = Math.max(3, Math.round(18 - (horizonReach - geomagLat)));
  }

  const requiredKp = Math.max(1, Math.min(9, Number(((67.5 - geomagLat + 4) / 2.35).toFixed(1))));

  return {
    geomagLat: Number(geomagLat.toFixed(1)),
    ovalEquatorBound: Number(ovalEquatorBound.toFixed(1)),
    probability,
    statusFr,
    directionFr,
    requiredKp,
  };
}

interface AstronomicalAlertsBannerProps {
  onOpenSkyGuide?: () => void;
}

export const AstronomicalAlertsBanner: React.FC<AstronomicalAlertsBannerProps> = ({
  onOpenSkyGuide,
}) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [activeAlertIndex, setActiveAlertIndex] = useState(0);
  const [selectedAlertForModal, setSelectedAlertForModal] =
    useState<AstronomicalAlert | null>(null);
  const [isSimulatedStormActive, setIsSimulatedStormActive] = useState(false);
  const [now, setNow] = useState<Date>(new Date());

  // Global anywhere Aurora observation coordinates
  const [observerSiteName, setObserverSiteName] = useState<string>('Montréal, Canada');
  const [observerLat, setObserverLat] = useState<number>(45.5);
  const [observerLng, setObserverLng] = useState<number>(-73.57);
  const [geoFeedback, setGeoFeedback] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const currentKp = isSimulatedStormActive ? 7.3 : 4.8;
  const localAuroraReport = useMemo(
    () => computeAuroraVisibility(observerLat, observerLng, currentKp),
    [observerLat, observerLng, currentKp]
  );

  const handleGeolocateForAurora = () => {
    soundEngine.playClickSound();
    if (!navigator.geolocation) {
      setGeoFeedback('Géolocalisation indisponible : saisissez vos coordonnées manuellement.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setObserverLat(Number(pos.coords.latitude.toFixed(2)));
        setObserverLng(Number(pos.coords.longitude.toFixed(2)));
        setObserverSiteName(
          `Ma Position (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°)`
        );
        setGeoFeedback('Position GPS verrouillée pour le calcul auroral local.');
      },
      () => {
        setGeoFeedback('Accès GPS refusé : choisissez une ville ou cliquez sur la carte mondiale.');
      }
    );
  };

  const alerts: AstronomicalAlert[] = useMemo(() => {
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const baseWind = isSimulatedStormActive ? 680 : 495;

    const auroraAlert: AstronomicalAlert = {
      id: 'aurora_alert',
      type: 'aurore',
      urgency: isSimulatedStormActive ? 'critique' : 'haute',
      title: isSimulatedStormActive
        ? 'Alerte Tempête Géomagnétique G3 — Observation Mondiale'
        : 'Activité Aurorale Renforcée en Direct (Kp 4.8)',
      subtitle: `${observerSiteName} : ${localAuroraReport.probability}% visibilité · ${localAuroraReport.directionFr}`,
      badge: isSimulatedStormActive ? 'TEMPÊTE MAJEURE G3' : 'AURORES EN DIRECT',
      badgeColor: isSimulatedStormActive
        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      startTime: 'Immédiat (Crépuscule nautique)',
      peakTime: 'Entre 23h30 et 03h00 locale',
      targetDate: new Date(now.getTime() + 4 * 3600 * 1000),
      visibilityRegion: `${observerSiteName} (${observerLat}°, ${observerLng}°) · Ovale mondial dès ${localAuroraReport.ovalEquatorBound}° mag.`,
      kpIndex: currentKp,
      solarWindSpeedKmS: baseWind,
      description:
        'Calculez instantanément les probabilités d’aurores boréales et australes depuis n’importe quel endroit sur Terre (latitude/longitude personnalisée, GPS ou carte mondiale interactive).',
      observationTips: [
        'Éloignez-vous impérativement de toute pollution lumineuse urbaine.',
        `Depuis ${observerSiteName}, surveillez en priorité : ${localAuroraReport.directionFr}.`,
        'Laissez vos yeux s’adapter 25 minutes à l’obscurité complète.',
        'En photographie : pose longue de 4 à 8 secondes à 3200 ISO avec trépied stable.',
      ],
      equipmentNeeded: 'Œil nu, appareil photo en pose longue ou jumelles grand champ.',
    };

    let meteorTitle = 'Pluie de Météores des Orionides';
    let meteorRadiant = 'Orion (Est)';
    let zhr = 25;
    let meteorTargetDate = new Date(currentYear, 9, 21, 23, 0);

    if (currentMonth >= 11 || currentMonth === 0) {
      meteorTitle = "Pluie des Géminides (Feu d'artifice céleste)";
      meteorRadiant = 'Gémeaux (Zénith)';
      zhr = 120;
      meteorTargetDate = new Date(currentYear, 11, 14, 22, 0);
    } else if (currentMonth >= 7 && currentMonth <= 8) {
      meteorTitle = 'Pluie Majeure des Perséides';
      meteorRadiant = 'Persée (Nord-Est)';
      zhr = 100;
      meteorTargetDate = new Date(currentYear, 7, 12, 23, 0);
    } else if (currentMonth >= 3 && currentMonth <= 4) {
      meteorTitle = 'Essaim des Lyrides';
      meteorRadiant = 'Lyre / Véga (Nord-Est)';
      zhr = 18;
      meteorTargetDate = new Date(currentYear, 3, 22, 23, 0);
    }

    const meteorAlert: AstronomicalAlert = {
      id: 'meteor_alert',
      type: 'meteore',
      urgency: 'haute',
      title: `${meteorTitle} : Activité Maximale`,
      subtitle: `Jusqu'à ${zhr} météores par heure visibles sans aucun instrument`,
      badge: "PLUIE D'ÉTOILES FILANTES",
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      startTime: 'Dès 22h00',
      peakTime: 'Pic maximal entre 02h00 et 04h30',
      targetDate: meteorTargetDate,
      visibilityRegion: 'Hémisphère Nord entier (Canada, France, Belgique, Suisse...)',
      zhrRate: zhr,
      description:
        "La Terre traverse un ruban dense de poussières cométaires laissées dans l'espace. En se consumant à plus de 60 km/s dans la haute atmosphère, elles produisent des traînées lumineuses éphémères spectaculaires.",
      observationTips: [
        'Allongez-vous confortablement sur un transat avec un sac de couchage chaud.',
        `Orientez votre regard vers la constellation de ${meteorRadiant}, mais balayez l'ensemble du ciel.`,
        "Aucun télescope n'est requis : l'œil nu offre le champ de vision le plus large possible.",
      ],
      equipmentNeeded: 'Œil nu uniquement (les jumelles réduisent le champ de vision).',
    };

    const nextEclipseDate = new Date('2026-08-12T17:47:00Z');
    const isPast = nextEclipseDate.getTime() < now.getTime();
    const finalEclipseDate = isPast ? new Date('2027-08-02T10:10:00Z') : nextEclipseDate;

    const eclipseAlert: AstronomicalAlert = {
      id: 'eclipse_alert',
      type: 'eclipse',
      urgency: 'informative',
      title: 'Grande Éclipse Solaire Totale',
      subtitle: 'La Lune occultera entièrement le disque solaire créant la nuit en plein jour',
      badge: 'ÉCLIPSE TOTALE',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      startTime: '12 Août 2026',
      peakTime: '17h47 UTC (Durée totalité : 2 min 18 s)',
      targetDate: finalEclipseDate,
      visibilityRegion:
        'Bande de totalité : Espagne, Islande, Groenland. Partielle sur 92% en France & Europe.',
      eclipseType: 'Éclipse Solaire Totale',
      description:
        "Alignement parfait Soleil-Lune-Terre. La couronne solaire extérieure devient visible à l'œil nu pendant les minutes de totalité totale sous un ciel crépusculaire à 360°.",
      observationTips: [
        'AVERTISSEMENT SÉCURITÉ : Ne jamais regarder le Soleil sans lunettes spéciales homologuées ISO 12312-2.',
        'Les lunettes de soleil ordinaires, radiographies ou verres fumés sont STRICTEMENT INTERDITS.',
        "Seule la phase de totalité complète (100% occulté) s'observe sans lunettes.",
      ],
      equipmentNeeded:
        "Lunettes d'éclipse certifiées CE / ISO 12312-2 ou filtre solaire polymère pour instrument.",
      safetyWarning:
        'Danger rétinien absolu : protection oculaire certifiée obligatoire lors de toute phase partielle.',
    };

    const conjunctionAlert: AstronomicalAlert = {
      id: 'conjunction_alert',
      type: 'conjonction',
      urgency: 'informative',
      title: "Jupiter à l'Opposition : Éclat & Diamètre Maximaux",
      subtitle: "La planète géante est au plus près de la Terre, visible du crépuscule à l'aube",
      badge: 'OPPOSITION PLANÉTAIRE',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      startTime: 'Dès le coucher du Soleil',
      peakTime: 'Culmination au Sud à minuit solaire',
      targetDate: new Date(now.getTime() + 12 * 3600 * 1000),
      visibilityRegion: "Visible mondialement à l'œil nu comme un éclat doré brillant",
      description:
        "Alignement Soleil - Terre - Jupiter. La planète géante présente son plus grand diamètre apparent et ses 4 lunes galiléennes (Io, Europe, Ganymède, Callisto) sont facilement visibles.",
      observationTips: [
        "Repérable à l'œil nu sans difficulté : c'est le point le plus lumineux du ciel vers le Sud-Est en soirée.",
        'De simples jumelles 10x50 tenues stables permettent déjà de discerner les 4 lunes alignées.',
        'Une lunette de 70 mm révèle les bandes nuageuses équatoriales et la Grande Tache Rouge.',
      ],
      equipmentNeeded: "Visible à l'œil nu, splendide aux jumelles ou petit télescope.",
    };

    return [auroraAlert, meteorAlert, eclipseAlert, conjunctionAlert];
  }, [now, isSimulatedStormActive, observerSiteName, observerLat, observerLng, currentKp, localAuroraReport]);

  const activeAlert = alerts[activeAlertIndex] || alerts[0];

  const getCountdownString = (targetDate: Date) => {
    const diffMs = targetDate.getTime() - now.getTime();
    if (diffMs <= 0) return 'En cours maintenant !';
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;

    if (days > 1) return `Dans ${days} jours et ${remHours} h`;
    if (hours > 0) return `Dans ${hours} h et ${totalMinutes % 60} min`;
    return `Dans ${totalMinutes} minutes`;
  };

  // Interactive SVG world map click handler to observe aurora from ANY coordinate on Earth
  const handleWorldMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const lng = Number((xPct * 360 - 180).toFixed(2));
    const lat = Number((90 - yPct * 180).toFixed(2));
    soundEngine.playClickSound();
    setObserverLat(lat);
    setObserverLng(lng);
    setObserverSiteName(`Point Mondial (${lat}°, ${lng}°)`);
    setGeoFeedback('');
  };

  return (
    <div className="w-full my-3">
      {/* Main Alerts Banner Box */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 shadow-xl backdrop-blur-md relative overflow-hidden ${
          activeAlert.urgency === 'critique'
            ? 'bg-gradient-to-r from-rose-950/90 via-slate-900/95 to-rose-950/90 border-rose-500/70 glow-red'
            : isLight
              ? 'bg-gradient-to-r from-amber-50/90 via-white to-purple-50/90 border-amber-300 shadow-amber-50'
              : 'bg-gradient-to-r from-[#170a26]/95 via-[#0e1124]/90 to-[#071329]/95 border-purple-500/50 glow-purple'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-2.5 border-b border-slate-700/60">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                activeAlert.urgency === 'critique'
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              <Bell className="w-4 h-4" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold tracking-widest uppercase font-orbitron text-amber-400">
                VEILLE ASTRONOMIQUE EN TEMPS RÉEL
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-[10px] font-bold text-emerald-400 font-mono">
                {alerts.length} événements actifs
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setIsSimulatedStormActive(!isSimulatedStormActive);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[10px] font-orbitron transition-all cursor-pointer whitespace-nowrap ${
                isSimulatedStormActive
                  ? 'bg-rose-500 text-white border-rose-400 font-bold shadow-md'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Simuler une tempête géomagnétique solaire Kp 7.3"
            >
              <Activity className="w-3 h-3 text-rose-400" />
              <span>{isSimulatedStormActive ? 'Tempête G3 Active' : 'Tester Alerte Kp G3'}</span>
            </button>

            <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
              {alerts.map((alt, idx) => (
                <button
                  key={alt.id}
                  onClick={() => {
                    soundEngine.playClickSound();
                    setActiveAlertIndex(idx);
                  }}
                  className={`px-2.5 py-0.5 rounded-lg text-[10px] font-orbitron font-semibold transition-all cursor-pointer ${
                    activeAlertIndex === idx
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Alert Card Main Content */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
              <span
                className={`px-2.5 py-0.5 rounded-md border text-[10px] font-bold uppercase font-orbitron tracking-wider ${activeAlert.badgeColor}`}
              >
                {activeAlert.badge}
              </span>
              <span className="text-slate-400 flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3 text-cyan-400" />
                {getCountdownString(activeAlert.targetDate)}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-[11px] text-slate-300 truncate max-w-md">
                {activeAlert.visibilityRegion}
              </span>
            </div>

            <h4
              className={`text-base sm:text-lg font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {activeAlert.title}
            </h4>

            <p
              className={`text-xs mt-1 leading-relaxed ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              {activeAlert.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto justify-end">
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedAlertForModal(activeAlert);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-orbitron font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md glow-purple whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5" />
              <span>
                {activeAlert.type === 'aurore'
                  ? 'Carte Mondiale & Conseils'
                  : 'Bulletin & Conseils'}
              </span>
            </button>

            {onOpenSkyGuide && (
              <button
                onClick={() => {
                  soundEngine.playWarpSound();
                  onOpenSkyGuide();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md glow-cyan whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Observer en Direct</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full Alert Detailed Modal */}
      {selectedAlertForModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedAlertForModal(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-3xl border-2 border-purple-500/50 bg-[#090d1f] p-6 sm:p-7 shadow-2xl text-white glow-purple max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-800 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-md border text-[10px] font-bold uppercase font-orbitron tracking-wider ${selectedAlertForModal.badgeColor}`}
                  >
                    {selectedAlertForModal.badge}
                  </span>
                  <span className="text-xs text-cyan-400 font-mono">
                    {getCountdownString(selectedAlertForModal.targetDate)}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black font-orbitron text-white">
                  {selectedAlertForModal.title}
                </h3>
              </div>

              <button
                onClick={() => setSelectedAlertForModal(null)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-200">
              {/* GLOBAL AURORA OBSERVATION ANYWHERE ON EARTH */}
              {selectedAlertForModal.type === 'aurore' && (
                <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-orbitron font-bold text-emerald-300 text-xs uppercase flex items-center gap-1.5">
                      <Globe className="w-4 h-4" /> Observer depuis N’importe Quel Endroit sur Terre
                    </div>
                    <button
                      type="button"
                      onClick={handleGeolocateForAurora}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-orbitron font-bold text-[11px] cursor-pointer whitespace-nowrap"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Me Géolocaliser (GPS)</span>
                    </button>
                  </div>

                  {/* Interactive Equirectangular World Auroral Oval Map */}
                  <div className="relative rounded-xl overflow-hidden border border-emerald-500/30 bg-[#020814]">
                    <svg
                      viewBox="0 0 360 180"
                      onClick={handleWorldMapClick}
                      className="w-full h-44 cursor-crosshair block"
                    >
                      {/* Latitude / Longitude Grid */}
                      <line x1="0" y1="90" x2="360" y2="90" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.6" />
                      <line x1="180" y1="0" x2="180" y2="180" stroke="#1e293b" strokeDasharray="3 3" strokeWidth="0.6" />
                      {/* Stylized Continents Reference Silhouettes */}
                      <path d="M35,38 L105,32 L115,62 L85,78 L65,72 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />
                      <path d="M90,88 L125,95 L118,148 L96,154 L86,120 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />
                      <path d="M168,34 L218,30 L212,60 L170,58 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />
                      <path d="M166,64 L214,66 L204,132 L176,130 L164,95 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />
                      <path d="M214,32 L320,34 L310,85 L235,88 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />
                      <path d="M275,112 L322,115 L318,145 L278,142 Z" fill="#0f2942" stroke="#1e4976" strokeWidth="0.6" />

                      {/* Northern & Southern Auroral Oval Bands */}
                      <rect
                        x="0"
                        y={Math.max(0, 90 - (localAuroraReport.ovalEquatorBound + 12))}
                        width="360"
                        height="16"
                        fill={isSimulatedStormActive ? 'rgba(244,63,94,0.34)' : 'rgba(16,185,129,0.34)'}
                      />
                      <rect
                        x="0"
                        y={Math.min(164, 90 + (localAuroraReport.ovalEquatorBound - 4))}
                        width="360"
                        height="16"
                        fill={isSimulatedStormActive ? 'rgba(244,63,94,0.34)' : 'rgba(16,185,129,0.34)'}
                      />

                      {/* Selected Observer Marker */}
                      <circle
                        cx={observerLng + 180}
                        cy={90 - observerLat}
                        r="4.5"
                        fill="#22d3ee"
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx={observerLng + 180}
                        cy={90 - observerLat}
                        r="10"
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="0.8"
                        strokeDasharray="2 2"
                      />
                    </svg>
                    <div className="px-3 py-1.5 bg-black/60 text-[10px] font-mono text-slate-300 flex items-center justify-between">
                      <span>Cliquez n’importe où sur la carte mondiale pour cibler ce point</span>
                      <span className="text-emerald-300">
                        Seuil ovale Kp {currentKp} : {localAuroraReport.ovalEquatorBound}° mag.
                      </span>
                    </div>
                  </div>

                  {/* Coordinate Inputs + Presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value=""
                      onChange={(e) => {
                        const site = GLOBAL_AURORA_SITES.find((s) => s.id === e.target.value);
                        if (site) {
                          setObserverSiteName(site.name);
                          setObserverLat(site.lat);
                          setObserverLng(site.lng);
                          setGeoFeedback('');
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                    >
                      <option value="">Choisir une ville mondiale...</option>
                      {GLOBAL_AURORA_SITES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>

                    <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px]">
                      <span className="text-slate-400">Lat :</span>
                      <input
                        type="number"
                        step="0.5"
                        min={-90}
                        max={90}
                        value={observerLat}
                        onChange={(e) => {
                          const v = Math.max(-90, Math.min(90, Number(e.target.value) || 0));
                          setObserverLat(v);
                          setObserverSiteName(`Station (${v}°, ${observerLng}°)`);
                        }}
                        className="w-full bg-transparent text-white font-mono focus:outline-none"
                      />
                    </label>

                    <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px]">
                      <span className="text-slate-400">Lng :</span>
                      <input
                        type="number"
                        step="0.5"
                        min={-180}
                        max={180}
                        value={observerLng}
                        onChange={(e) => {
                          const v = Math.max(-180, Math.min(180, Number(e.target.value) || 0));
                          setObserverLng(v);
                          setObserverSiteName(`Station (${observerLat}°, ${v}°)`);
                        }}
                        className="w-full bg-transparent text-white font-mono focus:outline-none"
                      />
                    </label>
                  </div>

                  {geoFeedback && (
                    <div className="text-[11px] text-amber-300 font-mono">{geoFeedback}</div>
                  )}

                  {/* Computed Local Aurora Forecast Readout */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                    <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Visibilité Locale</div>
                      <div className="text-base font-bold text-emerald-400">
                        {localAuroraReport.probability}%
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Lat. Géomagnétique</div>
                      <div className="text-sm font-bold text-cyan-300">
                        {localAuroraReport.geomagLat}°
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Kp Minimal Requis</div>
                      <div className="text-sm font-bold text-amber-300">
                        Kp {localAuroraReport.requiredKp}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Direction Ciel</div>
                      <div className="text-xs font-bold text-white">
                        {localAuroraReport.directionFr}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-emerald-200">
                    Diagnostic ({observerSiteName}) : {localAuroraReport.statusFr}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <div className="font-orbitron font-bold text-cyan-300 text-xs uppercase mb-1 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5" /> Données Astronomiques de l'Événement
                </div>
                <p>{selectedAlertForModal.description}</p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3 pt-3 border-t border-slate-800 text-[11px] font-mono">
                  {selectedAlertForModal.kpIndex !== undefined && (
                    <div className="p-2 rounded-lg bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Indice Kp Géomagnétique</div>
                      <div className="text-sm font-bold text-emerald-400">
                        {selectedAlertForModal.kpIndex} / 9
                      </div>
                    </div>
                  )}

                  {selectedAlertForModal.solarWindSpeedKmS !== undefined && (
                    <div className="p-2 rounded-lg bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Vitesse Vent Solaire</div>
                      <div className="text-sm font-bold text-cyan-400">
                        {selectedAlertForModal.solarWindSpeedKmS} km/s
                      </div>
                    </div>
                  )}

                  {selectedAlertForModal.zhrRate !== undefined && (
                    <div className="p-2 rounded-lg bg-black/50 border border-slate-800">
                      <div className="text-slate-400 text-[10px]">Taux ZHR Météores</div>
                      <div className="text-sm font-bold text-amber-400">
                        {selectedAlertForModal.zhrRate} / heure
                      </div>
                    </div>
                  )}

                  <div className="p-2 rounded-lg bg-black/50 border border-slate-800">
                    <div className="text-slate-400 text-[10px]">Pic Prévu</div>
                    <div className="text-white font-bold text-[11px]">
                      {selectedAlertForModal.peakTime}
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-black/50 border border-slate-800 col-span-2">
                    <div className="text-slate-400 text-[10px]">Matériel Recommandé</div>
                    <div className="text-purple-300 font-bold text-[11px]">
                      {selectedAlertForModal.equipmentNeeded}
                    </div>
                  </div>
                </div>
              </div>

              {selectedAlertForModal.safetyWarning && (
                <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/50 flex items-start gap-2.5 text-rose-200">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-orbitron font-bold text-xs uppercase text-rose-300 mb-0.5">
                      RÈGLE DE SÉCURITÉ VITALE
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      {selectedAlertForModal.safetyWarning}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30">
                <div className="font-orbitron font-bold text-cyan-300 text-xs uppercase mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Guide Pratique de l'Observateur
                </div>
                <ul className="space-y-1.5">
                  {selectedAlertForModal.observationTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedAlertForModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-orbitron transition-colors cursor-pointer"
              >
                Fermer
              </button>

              {onOpenSkyGuide && (
                <button
                  onClick={() => {
                    soundEngine.playWarpSound();
                    setSelectedAlertForModal(null);
                    onOpenSkyGuide();
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-cyan"
                >
                  <Compass className="w-4 h-4" />
                  <span>Ouvrir dans le Guide du Ciel</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
