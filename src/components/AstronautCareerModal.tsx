import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UserCheck, 
  Award, 
  Sparkles, 
  Rocket, 
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface AstronautCareerModalProps {
  onBack: () => void;
}

const STAGES_EN = [
  {
    step: "01",
    title: "Selection & Required Profile",
    badge: "Under 0.1% accepted",
    desc: "Space agencies recruit outstanding scientists, test pilots, engineers, and physicians possessing remarkable psychological resilience.",
    details: [
      "Advanced university degree (Master's or Ph.D.) in STEM fields or medicine.",
      "Top cardiovascular fitness, 20/20 visual acuity (corrected), height between 1.49m and 1.90m.",
      "Fluent bilingualism (English/French) for CSA, Russian language proficiency for Soyuz/ISS operations.",
      "Demonstrated teamwork excellence under severe stress and long confinement."
    ]
  },
  {
    step: "02",
    title: "Ground Training (2 to 3 years)",
    badge: "Extreme conditions",
    desc: "Before mission assignment, astronaut candidates undergo intensive operational and physiological conditioning.",
    details: [
      "Neutral Buoyancy Laboratory (NBL): 6-million-liter pool where astronauts spend days in 145 kg EMU spacesuits rehearsing spacewalks.",
      "Human Centrifuge: Training to withstand G-forces up to 9 G during rocket ascent and atmospheric re-entry.",
      "Hostile Wilderness Survival: Winter survival courses in the Canadian boreal wilderness, rough sea egress, and speleology (CAVES program).",
      "T-38 Supersonic Flight: High-speed jet piloting to hone split-second reflexes and operational decision-making.",
      "Canadarm2 Piloting: Precision robotic simulations capturing incoming cargo spacecraft down to the millimeter."
    ]
  },
  {
    step: "03",
    title: "Life Aboard the ISS",
    badge: "400 km altitude at 28,000 km/h",
    desc: "The International Space Station orbits Earth every 90 minutes: the crew experiences 16 sunrises and sunsets every 24 hours.",
    details: [
      "Sleeping in Microgravity: Astronauts rest in private telephone-booth-sized cabins, zipped into wall-tethered sleeping bags.",
      "Space Food: Freeze-dried meals rehydrated with hot water and thermo-stabilized pouches. Salt and pepper are liquid to prevent floating grains.",
      "2 Hours Daily Exercise: Compulsory workout on cycle ergometer, harnessed treadmill, and ARED resistance device to counter muscle and bone loss.",
      "Frontier Science: Hundreds of concurrent experiments in protein crystallography, microbiology, quantum physics, and accelerated aging.",
      "Extravehicular Activity (EVA): Spacewalks lasting 7 to 8 hours into the vacuum of space, shielded solely by spacesuit at -150°C / +120°C."
    ]
  },
  {
    step: "04",
    title: "The Future: Heading to the Moon & Mars",
    badge: "Artemis & Gateway Program",
    desc: "A new era of human exploration begins, aiming for sustainable lunar surface settlements and deep-space journeys toward Mars.",
    details: [
      "Canadian astronaut Jeremy Hansen is assigned to Artemis II: first Canadian to journey around the Moon!",
      "Lunar Gateway space station in cislunar orbit, equipped with the AI-driven Canadarm3 robotic system from CSA.",
      "3-year human missions to Mars planned in coming decades, presenting immense radiation and medical autonomy challenges."
    ]
  }
];

const STAGES_FR = [
  {
    step: "01",
    title: "La Sélection & Profil Requis",
    badge: "Moins de 0.1% d'admis",
    desc: "Les agences spatiales sélectionnent des scientifiques, pilotes d'essai, ingénieurs et médecins d'exception dotés d'une résilience psychologique hors du commun.",
    details: [
      "Diplôme universitaire de haut niveau (Maîtrise ou Doctorat) en sciences dures, ingénierie ou médecine.",
      "Excellente condition cardiovasculaire, acuité visuelle 10/10 (ou corrigée), taille comprise entre 1m49 et 1m90.",
      "Bilinguisme parfait anglais/français pour l'ASC, maîtrise du russe indispensable pour les missions Soyouz/ISS.",
      "Aptitude au travail d'équipe sous stress extrême et isolement prolongé."
    ]
  },
  {
    step: "02",
    title: "L'Entraînement au Sol (2 à 3 ans)",
    badge: "Conditions extrêmes",
    desc: "Avant d'être assigné à un vol spatial, le candidat astronaute subit une préparation physique et opérationnelle intensive.",
    details: [
      "NBL (Laboratoire de flottabilité neutre) : Piscine de 6 millions de litres où les astronautes passent des journées en scaphandre EMU de 145 kg à répéter les gestes des sorties extravéhiculaires.",
      "Centrifugeuse humaine : Entraînement à supporter des forces d'accélération allant jusqu'à 9 G au lancement et lors de la rentrée atmosphérique.",
      "Survie en milieu hostile : Stages de survie en forêt boréale canadienne, en mer agitée, dans le désert et en spéléologie (programme CAVES).",
      "Vol supersonique en T-38 : Voler en jet à grande vitesse pour aiguiser les réflexes et la prise de décision rapide.",
      "Pilotage du Canadarm2 : Simulateurs robotiques avancés pour attraper les capsules à quelques centimètres près."
    ]
  },
  {
    step: "03",
    title: "La Vie à Bord de l'ISS",
    badge: "400 km d'altitude à 28 000 km/h",
    desc: "La Station spatiale internationale fait le tour de la Terre en 90 minutes : l'équipage assiste à 16 levers et couchers de soleil par 24 heures.",
    details: [
      "Sommeil en microgravité : Les astronautes dorment dans des cabines individuelles de la taille d'une cabine téléphonique, attachés dans des sacs de couchage fixés à la paroi.",
      "Alimentation spatiale : Plats lyophilisés réhydratés à l'eau chaude, nourriture thermostérilisée en sachets. Le sel et le poivre sont sous forme liquide pour ne pas flotter dans les yeux.",
      "2 heures de sport par jour : Obligatoire sur vélo ergonomique, tapis de course harnaché et presse à vide (ARED) pour éviter l'atrophie musculaire et la décalcification osseuse.",
      "Science de pointe : Des centaines d'expériences en cristallisation de protéines, microbiologie, physique quantique et étude du vieillissement accéléré.",
      "Sorties extravéhiculaires (EVA) : Des marches dans le vide spatial de 7 à 8 heures, protégés uniquement par leur scaphandre face à un vide à -150°C / +120°C."
    ]
  },
  {
    step: "04",
    title: "Le Futur : Cap sur la Lune et Mars",
    badge: "Programme Artemis & Gateway",
    desc: "Une nouvelle ère de missions habitées commence, visant l'installation permanente sur la surface lunaire et les préparatifs du voyage vers Mars.",
    details: [
      "L'astronaute canadien Jeremy Hansen est désigné pour la mission Artemis II : premier Canadien à voyager autour de la Lune !",
      "Station lunaire Gateway en orbite circumlunaire, équipée du bras robotique intelligent Canadarm3 de l'ASC.",
      "Missions martiennes de 3 ans prévues dans les décennies à venir, avec des défis colossaux en radiation cosmique et autonomie médicale."
    ]
  }
];

const CANADIAN_ASTRONAUTS_EN = [
  {
    name: "Chris Hadfield",
    role: "ISS Commander (Expedition 35)",
    achievements: "First Canadian to walk in space, first Canadian commander of the ISS. Globally celebrated for science communication and his viral recording of 'Space Oddity' aboard the station.",
    flightTime: "166 days in space, 2 EVAs (14h 50m)"
  },
  {
    name: "David Saint-Jacques",
    role: "Astronaut, Physician, Astrophysicist & Engineer",
    achievements: "Holds the record for the longest single space mission by a Canadian astronaut (204 days aboard the ISS). Conducted a 6.5-hour spacewalk and operated Canadarm2.",
    flightTime: "204 days in space"
  },
  {
    name: "Julie Payette",
    role: "Mission Specialist & Canadarm Operator",
    achievements: "Flew on Space Shuttles Discovery (STS-96) and Endeavour (STS-127), first Canadian to visit and assemble the nascent International Space Station.",
    flightTime: "25 days in space"
  },
  {
    name: "Jeremy Hansen",
    role: "Artemis II Lunar Mission Specialist",
    achievements: "Selected for NASA's historic Artemis II mission, he will become the first non-American human in history to venture into deep space around the Moon.",
    flightTime: "Training for historic lunar flight"
  },
  {
    name: "Jenni Gibbons & Joshua Kutryk",
    role: "New Generation of CSA Astronauts",
    achievements: "Joshua Kutryk will fly on the Starliner-1 mission to the ISS, and Jenni Gibbons serves as the official Canadian backup astronaut for Artemis II.",
    flightTime: "Assigned active missions"
  }
];

const CANADIAN_ASTRONAUTS_FR = [
  {
    name: "Chris Hadfield",
    role: "Commandant de l'ISS (Expédition 35)",
    achievements: "Premier Canadien à marcher dans l'espace, premier commandant canadien de l'ISS. Célèbre mondialement pour ses vidéos de vulgarisation scientifique et sa reprise de 'Space Oddity' à bord de la station.",
    flightTime: "166 jours dans l'espace, 2 sorties EVA (14h50)"
  },
  {
    name: "David Saint-Jacques",
    role: "Astronaute, médecin, astrophysicien et ingénieur",
    achievements: "Détient le record de la plus longue mission spatiale pour un astronaute de l'ASC (204 jours à bord de l'ISS). Il a effectué une sortie extravéhiculaire de 6h30 et manipulé le Canadarm2.",
    flightTime: "204 jours dans l'espace"
  },
  {
    name: "Julie Payette",
    role: "Spécialiste de mission & Opératrice Canadarm",
    achievements: "A volé sur les navettes Discovery (STS-96) et Endeavour (STS-127), première Canadienne à visiter et travailler sur l'ISS en cours de construction.",
    flightTime: "25 jours dans l'espace"
  },
  {
    name: "Jeremy Hansen",
    role: "Pilote de mission Artemis II",
    achievements: "Sélectionné pour la mission historique Artemis II de la NASA, il sera le tout premier être humain non américain à s'aventurer dans l'espace lointain autour de la Lune.",
    flightTime: "En préparation pour vol lunaire historique"
  },
  {
    name: "Jenni Gibbons & Joshua Kutryk",
    role: "Nouvelle génération d'astronautes de l'ASC",
    achievements: "Joshua Kutryk volera sur la mission Starliner-1 vers l'ISS, et Jenni Gibbons est assignée comme astronaute de réserve officielle pour Artemis II.",
    flightTime: "Missions assignées en cours"
  }
];

export const AstronautCareerModal: React.FC<AstronautCareerModalProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<'stages' | 'astronauts'>('stages');

  const stages = isEn ? STAGES_EN : STAGES_FR;
  const astronauts = isEn ? CANADIAN_ASTRONAUTS_EN : CANADIAN_ASTRONAUTS_FR;

  const heroSubtitle = isEn
    ? "From rigorous selection to the frontiers of deep space"
    : "De la sélection rigoureuse jusqu'aux confins de l'espace";

  const heroIntro = isEn
    ? "Becoming an astronaut is one of humanity's most demanding scientific endeavors. Fewer than 700 people have traveled to space since Yuri Gagarin in 1961. The Canadian Space Agency (CSA) stands as a foundational partner in this odyssey alongside NASA, ESA, and JAXA."
    : "Devenir astronaute est l'une des aventures humaines et scientifiques les plus exigeantes au monde. Moins de 700 êtres humains ont voyagé dans l'espace depuis Youri Gagarine en 1961. L'Agence Spatiale Canadienne (ASC) fait partie des partenaires majeurs de cette épopée avec la NASA, l'ESA et la JAXA.";

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* Top Bar with back to menu */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-yellow-900/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight 
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-yellow-500 hover:text-yellow-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-yellow-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-yellow-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-yellow-500 uppercase font-orbitron">{t('astroSectionTag')}</span>
            <h2 className={`text-lg sm:text-xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t('astroTitle')}
            </h2>
          </div>
        </div>

        {/* Tab switchers */}
        <div className={`flex items-center gap-2 p-1 rounded-xl border ${
          isLight ? 'bg-white/90 border-slate-300' : 'bg-slate-900/90 border-slate-800'
        }`}>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('stages');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'stages'
                ? 'bg-yellow-500 text-black shadow-md'
                : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('astroTabStages')}
          </button>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('astronauts');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'astronauts'
                ? 'bg-yellow-500 text-black shadow-md'
                : isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('astroTabCanadians')}
          </button>
        </div>
      </div>

      {/* Hero Presentation Banner */}
      <div className={`p-6 rounded-2xl border-2 shadow-2xl glow-yellow mb-8 ${
        isLight
          ? 'bg-gradient-to-r from-amber-50 via-white to-amber-50 border-amber-300'
          : 'bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-amber-950/80 border-yellow-400/50'
      }`}>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-yellow-950/90 border-2 border-yellow-400/60 flex items-center justify-center text-yellow-300 shrink-0 shadow-[0_0_20px_rgba(234,179,8,0.4)]">
            <Rocket className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-yellow-500 uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heroSubtitle}</span>
            </div>
            <h3 className={`text-2xl sm:text-3xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t('astroHeroTitle')}
            </h3>
            <p className={`text-xs sm:text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {heroIntro}
            </p>
          </div>
        </div>
      </div>

      {/* TAB 1: FORMATION, ENTRAÎNEMENT & VIE DANS L'ISS */}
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
                  <span className={`px-2.5 py-1 rounded-full border text-[11px] font-orbitron font-semibold ${
                    isLight ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-yellow-950/80 border-yellow-400/40 text-yellow-300'
                  }`}>
                    {stage.badge}
                  </span>
                </div>

                <h4 className={`text-lg font-bold font-orbitron mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {stage.title}
                </h4>

                <p className={`text-xs mb-4 leading-relaxed font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {stage.desc}
                </p>

                <div className={`space-y-2.5 pt-3 border-t ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
                  {stage.details.map((detail, idx) => (
                    <div key={idx} className={`flex items-start gap-2.5 text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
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

      {/* TAB 2: ASTRONAUTES CANADIENS EMBLÉMATIQUES */}
      {activeTab === 'astronauts' && (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className={`text-lg font-bold font-orbitron flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                <Award className="w-5 h-5 text-yellow-500" />
                <span>{t('astroPioneersTitle')}</span>
              </h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {t('astroPioneersDesc')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {astronauts.map((astro, i) => (
              <div
                key={i}
                className={`p-5 rounded-2xl border backdrop-blur-md shadow-xl flex flex-col justify-between ${
                  isLight
                    ? 'bg-white/95 border-amber-200 hover:border-amber-400'
                    : 'bg-slate-900/80 border-yellow-500/30 hover:border-yellow-400/60'
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-yellow-950/70 border border-yellow-500/40 flex items-center justify-center text-yellow-300 mb-3">
                    <UserCheck className="w-5 h-5" />
                  </div>

                  <h4 className={`text-lg font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {astro.name}
                  </h4>

                  <div className="text-xs font-semibold text-yellow-500 mt-0.5 mb-3 font-orbitron">
                    {astro.role}
                  </div>

                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    {astro.achievements}
                  </p>
                </div>

                <div className={`mt-4 pt-3 border-t text-[11px] font-orbitron flex items-center justify-between ${
                  isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800 text-slate-400'
                }`}>
                  <span>{t('astroFlightTimeLabel')}</span>
                  <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>{astro.flightTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
