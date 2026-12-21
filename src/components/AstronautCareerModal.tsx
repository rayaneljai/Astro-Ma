import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Award,
  Sparkles,
  Rocket,
  BookOpen,
  Maximize2,
  X,
  Clock,
  ShieldCheck,
  Quote,
  Volume2,
  Play,
  Pause,
  Square,
  FileDown,
  Check,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import {
  FAMOUS_ASTRONAUTS_DATA,
  FamousAstronautInfographic,
  PersonalityRoleCategory,
} from '../data/famousAstronautsData';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { RadiationProtectionPanel } from './RadiationProtectionPanel';
import {
  exportAstronautCompletePdf,
  exportSingleAstronautPdf,
  loadImageAsPdfJpeg,
} from '../utils/pdfExporter';

interface AstronautCareerModalProps {
  onBack: () => void;
  onOpenLogbook?: () => void;
}

export const STAGES_EN = [
  {
    step: '01',
    title: 'Selection & Required Profile',
    badge: 'Under 0.1% accepted',
    desc: 'Space agencies recruit outstanding scientists, test pilots, engineers, and physicians possessing remarkable psychological resilience.',
    details: [
      "Advanced university degree (Master's or Ph.D.) in STEM fields or medicine.",
      'Top cardiovascular fitness, 20/20 visual acuity (corrected), height between 1.49m and 1.90m.',
      'Fluent bilingualism (English/French) for CSA/ESA, Russian language proficiency for Soyuz/ISS operations.',
      'Demonstrated teamwork excellence under severe stress and long confinement.',
    ],
  },
  {
    step: '02',
    title: 'Ground Training (2 to 3 years)',
    badge: 'Extreme conditions',
    desc: 'Before mission assignment, astronaut candidates undergo intensive operational and physiological conditioning.',
    details: [
      'Neutral Buoyancy Laboratory (NBL): 6-million-liter pool where astronauts spend days in 145 kg EMU spacesuits rehearsing spacewalks.',
      'Human Centrifuge: Training to withstand G-forces up to 9 G during rocket ascent and atmospheric re-entry.',
      'Hostile Wilderness Survival: Winter survival courses, rough sea egress, and speleology (ESA CAVES program).',
      'T-38 Supersonic Flight: High-speed jet piloting to hone split-second reflexes and operational decision-making.',
      'Robotic Arm Piloting: Precision Canadarm2 simulations capturing incoming cargo spacecraft down to the millimeter.',
    ],
  },
  {
    step: '03',
    title: 'Life Aboard the ISS',
    badge: '400 km altitude at 28,000 km/h',
    desc: 'The International Space Station orbits Earth every 90 minutes: the crew experiences 16 sunrises and sunsets every 24 hours.',
    details: [
      'Sleeping in Microgravity: Astronauts rest in private telephone-booth-sized cabins, zipped into wall-tethered sleeping bags.',
      'Space Food: Freeze-dried meals rehydrated with hot water and thermo-stabilized pouches. Salt and pepper are liquid.',
      '2 Hours Daily Exercise: Compulsory workout on cycle ergometer, harnessed treadmill, and ARED resistance device.',
      'Frontier Science: Hundreds of concurrent experiments in protein crystallography, microbiology, and physics.',
      'Extravehicular Activity (EVA): Spacewalks lasting 7 to 8 hours into vacuum at -150°C / +120°C.',
    ],
  },
  {
    step: '04',
    title: 'The Future: Heading to the Moon & Mars',
    badge: 'Artemis & Gateway Program',
    desc: 'A new era of human exploration begins, aiming for sustainable lunar settlements and deep-space journeys toward Mars.',
    details: [
      'Artemis II crewed lunar flyby prepares humanity for permanent south pole lunar bases.',
      'Lunar Gateway space station in cislunar orbit, equipped with international habitats and AI robotics.',
      '3-year human missions to Mars planned in coming decades with breakthroughs in propulsion and life support.',
    ],
  },
];

export const STAGES_FR = [
  {
    step: '01',
    title: 'La Sélection & Profil Requis',
    badge: "Moins de 0.1% d'admis",
    desc: "Les agences spatiales sélectionnent des scientifiques, pilotes d'essai, ingénieurs et médecins d'exception dotés d'une résilience psychologique hors du commun.",
    details: [
      'Diplôme universitaire de haut niveau (Maîtrise ou Doctorat) en sciences dures, ingénierie ou médecine.',
      'Excellente condition cardiovasculaire, acuité visuelle 10/10 (ou corrigée), taille comprise entre 1m49 et 1m90.',
      "Maîtrise de l'anglais indispensable et du russe requise pour les opérations à bord de l'ISS et Soyouz.",
      "Aptitude au travail d'équipe sous stress extrême et isolement prolongé.",
    ],
  },
  {
    step: '02',
    title: "L'Entraînement au Sol (2 à 3 ans)",
    badge: 'Conditions extrêmes',
    desc: "Avant d'être assigné à un vol spatial, le candidat astronaute subit une préparation physique et opérationnelle intensive.",
    details: [
      'NBL (Laboratoire de flottabilité neutre) : Piscine de 6 millions de litres où les astronautes répètent les sorties extravéhiculaires en scaphandre de 145 kg.',
      "Centrifugeuse humaine : Entraînement à supporter des forces d'accélération allant jusqu'à 9 G au lancement et à la rentrée atmosphérique.",
      'Survie en milieu hostile : Stages en forêt boréale, en mer agitée et en spéléologie souterraine (programme CAVES de l’ESA).',
      'Vol supersonique en jet : Piloter à grande vitesse pour aiguiser les réflexes et la prise de décision immédiate.',
      'Pilotage du Canadarm2 : Simulateurs robotiques avancés pour attraper les capsules à quelques millimètres près.',
    ],
  },
  {
    step: '03',
    title: "La Vie à Bord de l'ISS",
    badge: "400 km d'altitude à 28 000 km/h",
    desc: "La Station spatiale internationale fait le tour de la Terre en 90 minutes : l'équipage assiste à 16 levers et couchers de soleil par 24 heures.",
    details: [
      'Sommeil en microgravité : Cabines individuelles où les astronautes dorment sanglés dans des sacs de couchage fixés aux parois.',
      'Alimentation spatiale : Plats lyophilisés réhydratés et sachets thermostérilisés ; sel et poivre liquides pour éviter les grains flottants.',
      '2 heures de sport par jour : Vélo ergonomique, tapis roulant harnaché et presse ARED pour préserver os et muscles.',
      'Science de pointe : Cristallisation de protéines, biologie cellulaire, physique des fluides et observation de la Terre.',
      'Sorties extravéhiculaires (EVA) : Des marches dans le vide de 7 à 8 heures face à des écarts thermiques de -150°C à +120°C.',
    ],
  },
  {
    step: '04',
    title: 'Le Futur : Cap sur la Lune et Mars',
    badge: 'Programme Artemis & Gateway',
    desc: 'Une nouvelle ère de missions habitées commence, visant une présence durable autour de la Lune puis les premiers voyages vers Mars.',
    details: [
      "Le programme Artemis prépare l'installation de bases scientifiques durables au pôle Sud lunaire.",
      'Station orbitale lunaire Gateway dotée de modules pressurisés internationaux et de robotique autonome.',
      'Missions martiennes de 3 ans nécessitant autonomie médicale complète et boucliers anti-radiations.',
    ],
  },
];

export const AstronautCareerModal: React.FC<AstronautCareerModalProps> = ({
  onBack,
  onOpenLogbook,
}) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<'astronauts' | 'stages' | 'radiation'>('astronauts');
  const [roleFilter, setRoleFilter] = useState<'all' | PersonalityRoleCategory>('all');
  const [selectedInfographic, setSelectedInfographic] =
    useState<FamousAstronautInfographic | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [pdfFeedbackId, setPdfFeedbackId] = useState<string | null>(null);
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null);

  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    isPaused: isVoicePaused,
    currentId: voiceId,
    speak: speakVoice,
    togglePauseResume,
    stop: stopVoice,
    speechRate,
  } = useSpeechSynthesis();

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const stages = isEn ? STAGES_EN : STAGES_FR;

  const filteredPersonalities = FAMOUS_ASTRONAUTS_DATA.filter((item) =>
    roleFilter === 'all' ? true : item.roleCategory === roleFilter
  );
  const astronautCount = FAMOUS_ASTRONAUTS_DATA.filter(
    (item) => item.roleCategory === 'astronaut'
  ).length;
  const groundTeamCount = FAMOUS_ASTRONAUTS_DATA.filter(
    (item) => item.roleCategory === 'ground-team'
  ).length;

  const handleToggleAstronautSpeech = (astro: FamousAstronautInfographic) => {
    soundEngine.playClickSound();
    const audioId = `astro-${astro.id}`;
    if (voiceId === audioId && isVoicePlaying) {
      togglePauseResume();
      return;
    }

    const text = isEn
      ? `Astronaut infographic: ${astro.name}. ${astro.titleEn}. Mission: ${astro.missionPrimary}. ${astro.summaryEn} Key achievements: ${astro.milestonesEn
          .map((m) => `${m.date}: ${m.event}`)
          .join('. ')} Famous quote: ${astro.quoteEn}`
      : `Infographie astronaute : ${astro.name}. ${astro.titleFr}. Mission principale : ${astro.missionPrimary}. ${astro.summaryFr} Étapes clés : ${astro.milestonesFr
          .map((m) => `${m.date} : ${m.event}`)
          .join('. ')} Citation célèbre : ${astro.quoteFr}`;

    speakVoice({
      id: audioId,
      text,
      lang: language,
      rate: speechRate,
    });
  };

  const heroSubtitle = isEn
    ? 'From rigorous selection to the icons of human spaceflight'
    : "De la sélection rigoureuse aux grandes figures de l'espace";

  const heroIntro = isEn
    ? 'Becoming an astronaut is one of humanity’s most demanding scientific endeavors. Fewer than 700 humans have orbited Earth since Yuri Gagarin in 1961. Discover how astronauts train—and explore infographics of the pioneers who shaped space history.'
    : "Devenir astronaute est l'une des aventures humaines et scientifiques les plus exigeantes au monde. Moins de 700 êtres humains ont voyagé dans l'espace depuis Youri Gagarine en 1961. Découvrez leur formation et les infographies des pionniers légendaires.";

  const handleExportCompletePdf = () => {
    soundEngine.playClickSound();
    exportAstronautCompletePdf({
      heroTitle: t('astroHeroTitle'),
      heroIntro,
      stages,
      personalities: FAMOUS_ASTRONAUTS_DATA,
      isEn,
    });
    setPdfFeedbackId('complete');
    setTimeout(() => setPdfFeedbackId((prev) => (prev === 'complete' ? null : prev)), 2400);
  };

  const handleExportSinglePdf = async (astro: FamousAstronautInfographic) => {
    if (pdfBusyId === astro.id) return;
    soundEngine.playClickSound();
    setPdfBusyId(astro.id);
    try {
      const portraitImage = astro.portraitSrc
        ? await loadImageAsPdfJpeg(astro.portraitSrc, 600, 0.85)
        : null;
      exportSingleAstronautPdf({
        astro,
        isEn,
        portraitImage,
      });
      setPdfFeedbackId(astro.id);
      setTimeout(() => setPdfFeedbackId((prev) => (prev === astro.id ? null : prev)), 2400);
    } finally {
      setPdfBusyId(null);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-yellow-900/40'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              stopVoice();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-yellow-500 hover:text-yellow-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-yellow-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-yellow-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">
              {t('backToMenu')}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-yellow-500 uppercase font-orbitron">
              {t('astroSectionTag')}
            </span>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {t('astroTitle')}
            </h2>
          </div>
        </div>

        {/* Right action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCompletePdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md whitespace-nowrap"
            title={isEn ? 'Export complete astronaut career PDF' : 'Exporter tout le contenu Métier d’Astronaute en PDF'}
          >
            {pdfFeedbackId === 'complete' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isEn ? 'PDF Exported' : 'PDF exporté !'}</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" />
                <span>{isEn ? 'Full PDF Guide' : 'Dossier PDF Complet'}</span>
              </>
            )}
          </button>

          {onOpenLogbook && (
            <button
              onClick={() => {
                soundEngine.playClickSound();
                onOpenLogbook();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md glow-yellow"
              title="Ouvrir mon Journal de Bord d'observation spatiale"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isEn ? 'My Logbook' : 'Mon Journal de Bord'}</span>
            </button>
          )}

          {/* Tab switchers */}
          <div
            className={`flex flex-wrap items-center gap-1.5 p-1 rounded-xl border ${
              isLight ? 'bg-white/90 border-slate-300' : 'bg-slate-900/90 border-slate-800'
            }`}
          >
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('astronauts');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'astronauts'
                  ? 'bg-yellow-500 text-black shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('astroTabCanadians')}
            </button>
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('stages');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'stages'
                  ? 'bg-yellow-500 text-black shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('astroTabStages')}
            </button>
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('radiation');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'radiation'
                  ? 'bg-amber-500 text-black shadow-md'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Radiation Protection' : 'Protection Radiations'}
            </button>
            <button
              onClick={() => {
                soundEngine.playClickSound();
                stopVoice();
                onBack();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                isLight
                  ? 'text-amber-700 hover:bg-amber-100'
                  : 'text-amber-300 hover:bg-amber-950/60'
              }`}
              title={isEn ? 'Open Missions & Challenges on Home' : 'Accéder aux Missions & Défis sur la page d’accueil'}
            >
              {isEn ? 'Missions (Home)' : 'Missions (Accueil)'}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Presentation Banner */}
      <div
        className={`p-6 rounded-2xl border-2 shadow-2xl glow-yellow mb-8 ${
          isLight
            ? 'bg-gradient-to-r from-amber-50 via-white to-amber-50 border-amber-300'
            : 'bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-amber-950/80 border-yellow-400/50'
        }`}
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-yellow-950/90 border-2 border-yellow-400/60 flex items-center justify-center text-yellow-300 shrink-0 shadow-[0_0_20px_rgba(234,179,8,0.4)]">
            <Rocket className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-yellow-500 uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heroSubtitle}</span>
            </div>
            <h3
              className={`text-2xl sm:text-3xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {t('astroHeroTitle')}
            </h3>
            <p
              className={`text-xs sm:text-sm mt-2 leading-relaxed ${
                isLight ? 'text-slate-700' : 'text-slate-300'
              }`}
            >
              {heroIntro}
            </p>
          </div>
        </div>
      </div>

      {/* TAB 1: ASTRONAUTES & ÉQUIPES AU SOL */}
      {activeTab === 'astronauts' && (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3
                className={`text-lg sm:text-xl font-bold font-orbitron flex items-center gap-2 ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                <Award className="w-5 h-5 text-yellow-500" />
                <span>{t('astroPioneersTitle')}</span>
              </h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {t('astroPioneersDesc')}
              </p>
            </div>

            {/* Interactive Role Category Filter */}
            <div
              className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
                isLight ? 'bg-white border-slate-300' : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setRoleFilter('all');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  roleFilter === 'all'
                    ? 'bg-yellow-500 text-slate-950 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isEn ? `All (${FAMOUS_ASTRONAUTS_DATA.length})` : `Tous (${FAMOUS_ASTRONAUTS_DATA.length})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setRoleFilter('astronaut');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  roleFilter === 'astronaut'
                    ? 'bg-yellow-500 text-slate-950 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isEn ? `Astronauts (${astronautCount})` : `Astronautes (${astronautCount})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setRoleFilter('ground-team');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  roleFilter === 'ground-team'
                    ? 'bg-yellow-500 text-slate-950 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {isEn ? `Ground Teams (${groundTeamCount})` : `Équipes au Sol (${groundTeamCount})`}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPersonalities.map((astro) => {
              const imgFailed = failedImages[astro.id];
              const isSpeakingThis = isVoicePlaying && voiceId === `astro-${astro.id}`;

              return (
                <div
                  key={astro.id}
                  className={`rounded-2xl border-2 overflow-hidden shadow-2xl transition-all flex flex-col ${
                    isLight
                      ? 'bg-white border-amber-200 hover:border-amber-400'
                      : `bg-slate-950/90 ${astro.borderClass}`
                  }`}
                >
                  {/* Top Infographic Banner Header */}
                  <div
                    className={`px-5 py-3.5 border-b flex items-center justify-between gap-3 ${
                      isLight
                        ? 'bg-amber-50 border-amber-200'
                        : `bg-gradient-to-r ${astro.accentBgClass} border-slate-800`
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{astro.flag}</span>
                      <div>
                        <div className="text-[10px] font-orbitron font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1.5 flex-wrap">
                          <span>{isEn ? astro.roleLabelEn : astro.roleLabelFr}</span>
                          <span aria-hidden="true">·</span>
                          <span>{astro.agencyBadge}</span>
                        </div>
                        <h4
                          className={`text-xl font-black font-orbitron ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {astro.name}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] font-orbitron text-slate-400 uppercase">
                        {isEn ? astro.nationalityEn : astro.nationalityFr}
                      </div>
                      <div className="text-xs font-orbitron font-bold text-amber-300">
                        {astro.era}
                      </div>
                    </div>
                  </div>

                  {/* Body: Portrait + Quick Infographic Grid */}
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 flex-1">
                    {/* Portrait Frame */}
                    <div className="sm:col-span-5 flex flex-col gap-2">
                      <div
                        className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-inner group cursor-pointer"
                        onClick={() => {
                          soundEngine.playClickSound();
                          setSelectedInfographic(astro);
                        }}
                      >
                        {!imgFailed ? (
                          <img
                            src={astro.portraitSrc}
                            alt={`Infographie de ${astro.name}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [astro.id]: true }))
                            }
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-slate-800 to-slate-950">
                            <Rocket className="w-10 h-10 text-amber-400 mb-2" />
                            <span className="font-orbitron font-bold text-sm text-white">
                              {astro.name}
                            </span>
                            <span className="text-[11px] text-slate-400 mt-1">
                              {astro.missionPrimary}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
                          <div
                            className="text-[10px] font-orbitron font-bold uppercase tracking-wider"
                            style={{ color: astro.accentColor }}
                          >
                            {isEn ? astro.titleEn : astro.titleFr}
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] font-orbitron text-center px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
                        {astro.missionPrimary}
                      </div>
                    </div>

                    {/* Key Data & Chronology */}
                    <div className="sm:col-span-7 flex flex-col justify-between gap-3">
                      <div>
                        <p
                          className={`text-xs leading-relaxed mb-3 ${
                            isLight ? 'text-slate-700' : 'text-slate-300'
                          }`}
                        >
                          {isEn ? astro.summaryEn : astro.summaryFr}
                        </p>

                        {/* 2x2 Infographic Metrics */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          {astro.infographicStats.map((st, idx) => (
                            <div
                              key={idx}
                              className={`p-2 rounded-xl border ${
                                isLight
                                  ? 'bg-slate-50 border-slate-200'
                                  : 'bg-slate-900/80 border-slate-800'
                              }`}
                            >
                              <div className="text-[9px] font-orbitron uppercase text-slate-400">
                                {isEn ? st.labelEn : st.labelFr}
                              </div>
                              <div
                                className={`text-[11px] font-bold font-orbitron mt-0.5 ${
                                  isLight ? 'text-slate-900' : 'text-white'
                                }`}
                              >
                                {isEn ? st.valueEn : st.valueFr}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Quote Box */}
                        <div
                          className={`p-2.5 rounded-xl border text-[11px] italic flex items-start gap-2 ${
                            isLight
                              ? 'bg-amber-50/70 border-amber-200 text-slate-700'
                              : 'bg-slate-900/70 border-slate-800 text-amber-100/90'
                          }`}
                        >
                          <Quote
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: astro.accentColor }}
                          />
                          <span>{isEn ? astro.quoteEn : astro.quoteFr}</span>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
                        {isSpeechSupported && (
                          <button
                            onClick={() => handleToggleAstronautSpeech(astro)}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-orbitron font-semibold border transition-all cursor-pointer ${
                              isSpeakingThis
                                ? 'bg-amber-500 text-slate-950 border-amber-300'
                                : isLight
                                ? 'bg-slate-100 text-slate-700 border-slate-300 hover:border-amber-400'
                                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400'
                            }`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>
                              {isSpeakingThis
                                ? isVoicePaused
                                  ? t('resumeNarration')
                                  : t('pauseNarration')
                                : isEn
                                ? 'Listen'
                                : 'Écouter'}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={pdfBusyId === astro.id}
                          onClick={() => void handleExportSinglePdf(astro)}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-orbitron font-semibold border transition-all cursor-pointer ${
                            pdfFeedbackId === astro.id
                              ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                              : isLight
                              ? 'bg-slate-100 text-slate-700 border-slate-300 hover:border-amber-500'
                              : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-amber-400'
                          }`}
                          title={isEn ? 'Export astronaut PDF sheet' : 'Télécharger la fiche PDF'}
                        >
                          {pdfFeedbackId === astro.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Saved' : 'Exporté'}</span>
                            </>
                          ) : (
                            <>
                              <FileDown className="w-3.5 h-3.5" />
                              <span>{pdfBusyId === astro.id ? '...' : isEn ? 'PDF' : 'Fiche PDF'}</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            soundEngine.playClickSound();
                            setSelectedInfographic(astro);
                          }}
                          className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>
                            {isEn ? 'Full Infographic' : 'Infographie Complète'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: FORMATION, ENTRAÎNEMENT & VIE DANS L'ISS */}
      {activeTab === 'stages' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stages.map((stage) => (
            <div
              key={stage.step}
              className={`p-6 rounded-2xl border transition-all backdrop-blur-md shadow-xl flex flex-col justify-between ${
                isLight
                  ? 'bg-white/95 border-amber-200 hover:border-amber-400'
                  : 'bg-slate-900/80 border-yellow-500/30 hover:border-yellow-400/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-black font-orbitron text-yellow-500">
                    {stage.step}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-orbitron font-semibold ${
                      isLight
                        ? 'bg-amber-100 border-amber-300 text-amber-800'
                        : 'bg-yellow-950/80 border-yellow-400/40 text-yellow-300'
                    }`}
                  >
                    {stage.badge}
                  </span>
                </div>

                <h4
                  className={`text-lg font-bold font-orbitron mb-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {stage.title}
                </h4>

                <p
                  className={`text-xs mb-4 leading-relaxed font-medium ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  {stage.desc}
                </p>

                <div
                  className={`space-y-2.5 pt-3 border-t ${
                    isLight ? 'border-slate-200' : 'border-slate-800'
                  }`}
                >
                  {stage.details.map((detail, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 text-xs ${
                        isLight ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: PROTECTION CONTRE LES RADIATIONS */}
      {activeTab === 'radiation' && (
        <RadiationProtectionPanel isLight={isLight} isEn={isEn} />
      )}

      {/* FULLSCREEN ASTRONAUT INFOGRAPHIC POSTER MODAL */}
      {selectedInfographic && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedInfographic(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl border-2 bg-[#070b18] overflow-hidden shadow-2xl my-auto"
            style={{ borderColor: selectedInfographic.accentColor }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Poster Header */}
            <div
              className={`px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4 bg-gradient-to-r ${selectedInfographic.accentBgClass}`}
            >
              <div>
                <div className="text-[11px] font-orbitron font-bold uppercase tracking-widest text-amber-300">
                  {selectedInfographic.agencyBadge} •{' '}
                  {isEn
                    ? selectedInfographic.missionDateEn
                    : selectedInfographic.missionDateFr}
                </div>
                <h3 className="text-2xl sm:text-3xl font-black font-orbitron text-white">
                  {selectedInfographic.name}
                </h3>
                <p className="text-xs text-slate-200 mt-0.5">
                  {isEn
                    ? selectedInfographic.titleEn
                    : selectedInfographic.titleFr}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {isSpeechSupported && (
                  <button
                    onClick={() => handleToggleAstronautSpeech(selectedInfographic)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-orbitron font-bold cursor-pointer"
                  >
                    {isVoicePlaying && voiceId === `astro-${selectedInfographic.id}` ? (
                      isVoicePaused ? (
                        <Play className="w-3.5 h-3.5" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isVoicePlaying && voiceId === `astro-${selectedInfographic.id}`
                        ? isVoicePaused
                          ? t('resumeNarration')
                          : t('pauseNarration')
                        : isEn
                        ? 'Listen'
                        : 'Écouter'}
                    </span>
                  </button>
                )}

                {isVoicePlaying && (
                  <button
                    onClick={() => stopVoice()}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={pdfBusyId === selectedInfographic.id}
                  onClick={() => void handleExportSinglePdf(selectedInfographic)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-orbitron font-bold cursor-pointer whitespace-nowrap"
                >
                  {pdfFeedbackId === selectedInfographic.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'PDF Exported' : 'PDF exporté !'}</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{isEn ? 'PDF Sheet' : 'Fiche PDF'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setSelectedInfographic(null)}
                  className="p-2 rounded-lg bg-slate-900/90 hover:bg-red-600 text-white border border-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Poster Content Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start max-h-[78vh] overflow-y-auto">
              {/* Left: Portrait + Record Badge */}
              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 aspect-[3/4]">
                  {!failedImages[selectedInfographic.id] ? (
                    <img
                      src={selectedInfographic.portraitSrc}
                      alt={selectedInfographic.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-orbitron">
                      {selectedInfographic.name}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-2.5 text-xs">
                  <ShieldCheck
                    className="w-5 h-5 shrink-0"
                    style={{ color: selectedInfographic.accentColor }}
                  />
                  <div>
                    <div className="text-[10px] font-orbitron uppercase text-slate-400">
                      {isEn ? 'Historic Record' : 'Record Historique'}
                    </div>
                    <div className="font-bold text-white">
                      {isEn
                        ? selectedInfographic.recordEn
                        : selectedInfographic.recordFr}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Mission Infographic Timeline & Equipment */}
              <div className="md:col-span-7 flex flex-col gap-4">
                <p className="text-sm text-slate-200 leading-relaxed">
                  {isEn
                    ? selectedInfographic.summaryEn
                    : selectedInfographic.summaryFr}
                </p>

                {/* Metrics Bar */}
                <div className="grid grid-cols-2 gap-3">
                  {selectedInfographic.infographicStats.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-900/80 border border-slate-800"
                    >
                      <div className="text-[10px] font-orbitron uppercase text-slate-400">
                        {isEn ? st.labelEn : st.labelFr}
                      </div>
                      <div className="text-xs sm:text-sm font-bold font-orbitron text-white mt-0.5">
                        {isEn ? st.valueEn : st.valueFr}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Spacecraft & Suit Box */}
                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs">
                  <div className="text-[10px] font-orbitron uppercase text-amber-400 mb-1">
                    {isEn
                      ? 'Spacecraft & Flight Equipment'
                      : 'Vaisseau & Équipement de Vol'}
                  </div>
                  <div className="text-slate-200">
                    {isEn
                      ? selectedInfographic.equipmentEn
                      : selectedInfographic.equipmentFr}
                  </div>
                </div>

                {/* Milestones Timeline */}
                <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-orbitron font-bold uppercase text-amber-300 mb-3">
                    <Clock className="w-4 h-4" />
                    <span>
                      {isEn
                        ? 'Chronology & Career Milestones'
                        : 'Chronologie & Faits Marquants'}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {(isEn
                      ? selectedInfographic.milestonesEn
                      : selectedInfographic.milestonesFr
                    ).map((m, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-xs">
                        <span
                          className="px-2 py-0.5 rounded font-orbitron font-bold text-[10px] shrink-0 text-slate-950"
                          style={{ backgroundColor: selectedInfographic.accentColor }}
                        >
                          {m.date}
                        </span>
                        <span className="text-slate-300 leading-relaxed">
                          {m.event}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quote */}
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs italic text-amber-100 flex items-start gap-2">
                  <Quote className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? selectedInfographic.quoteEn
                      : selectedInfographic.quoteFr}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
