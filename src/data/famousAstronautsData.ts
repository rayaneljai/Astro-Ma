import yuriGagarinImg from '../assets/images/astronaut_yuri_gagarin_1795898620328.jpg';
import valentinaTereshkovaImg from '../assets/images/astronaut_valentina_tereshkova_1795898621091.jpg';
import neilArmstrongImg from '../assets/images/astronaut_neil_armstrong_1795898621344.jpg';
import thomasPesquetImg from '../assets/images/astronaut_thomas_pesquet_1795898621436.jpg';
import chrisHadfieldImg from '../assets/images/astronaut_chris_hadfield_1795950416379.jpg';
import claudieHaignereImg from '../assets/images/astronaut_claudie_haignere_1795950416316.jpg';
import maeJemisonImg from '../assets/images/astronaut_mae_jemison_1795950417191.jpg';
import katherineJohnsonImg from '../assets/images/ground_katherine_johnson_1795950417674.jpg';
import margaretHamiltonImg from '../assets/images/ground_margaret_hamilton_1795950417361.jpg';
import geneKranzImg from '../assets/images/ground_gene_kranz_1795950418444.jpg';

export type PersonalityRoleCategory = 'astronaut' | 'ground-team';

export interface FamousAstronautInfographic {
  id: string;
  roleCategory: PersonalityRoleCategory;
  roleLabelFr: string;
  roleLabelEn: string;
  name: string;
  nationalityFr: string;
  nationalityEn: string;
  flag: string;
  era: string;
  agencyBadge: string;
  titleFr: string;
  titleEn: string;
  missionPrimary: string;
  missionDateFr: string;
  missionDateEn: string;
  portraitSrc: string;
  accentColor: string;
  accentBgClass: string;
  borderClass: string;
  quoteFr: string;
  quoteEn: string;
  summaryFr: string;
  summaryEn: string;
  infographicStats: Array<{
    labelFr: string;
    labelEn: string;
    valueFr: string;
    valueEn: string;
  }>;
  milestonesFr: Array<{ date: string; event: string }>;
  milestonesEn: Array<{ date: string; event: string }>;
  equipmentFr: string;
  equipmentEn: string;
  recordFr: string;
  recordEn: string;
}

export const FAMOUS_ASTRONAUTS_DATA: FamousAstronautInfographic[] = [
  {
    id: 'gagarine',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute / Cosmonaute',
    roleLabelEn: 'Astronaut / Cosmonaut',
    name: 'Youri Gagarine',
    nationalityFr: 'Union soviétique (URSS)',
    nationalityEn: 'Soviet Union (USSR)',
    flag: '🚀',
    era: '1934 – 1968',
    agencyBadge: 'Vostok / Programme Spatial Soviétique',
    titleFr: "Premier être humain dans l'espace",
    titleEn: 'First Human in Space',
    missionPrimary: 'Vostok 1 (Indicatif : Kedr / Cèdre)',
    missionDateFr: '12 avril 1961 — Baïkonour',
    missionDateEn: 'April 12, 1961 — Baikonur',
    portraitSrc: yuriGagarinImg,
    accentColor: '#f97316',
    accentBgClass: 'from-orange-950/80 via-slate-900 to-red-950/70',
    borderClass: 'border-orange-500/60',
    quoteFr:
      "« En contournant la Terre à bord de mon vaisseau spatial, j'ai vu combien notre planète est belle. Préservons et augmentons cette beauté, ne la détruisons pas ! »",
    quoteEn:
      '“Orbiting Earth in the spaceship, I saw how beautiful our planet is. People, let us preserve and increase this beauty, not destroy it!”',
    summaryFr:
      "Le 12 avril 1961 à 09h07 (heure de Moscou), au cri historique de « Poïekhali ! » (C'est parti !), Youri Gagarine décolle à bord de la capsule sphérique Vostok 3KA et accomplit une orbite complète autour de la Terre en 108 minutes, ouvrant l'ère des vols spatiaux habités.",
    summaryEn:
      'On April 12, 1961, shouting “Poyekhali!” (“Let’s go!”), Yuri Gagarin launched aboard Vostok 3KA, completing one full orbit around Earth in 108 minutes and inaugurating human spaceflight.',
    infographicStats: [
      { labelFr: 'Durée du vol', labelEn: 'Flight Duration', valueFr: '1 h 48 min (1 orbite)', valueEn: '1 h 48 m (1 orbit)' },
      { labelFr: 'Apogée orbitale', labelEn: 'Max Altitude', valueFr: '327 km d’altitude', valueEn: '327 km altitude' },
      { labelFr: 'Vitesse max', labelEn: 'Peak Velocity', valueFr: '28 260 km/h (Mach 23+)', valueEn: '28,260 km/h' },
      { labelFr: 'Scaphandre', labelEn: 'Spacesuit', valueFr: 'SK-1 orange pressurisé', valueEn: 'Orange SK-1 Pressure Suit' },
    ],
    milestonesFr: [
      { date: '1955', event: "Intègre l'école supérieure d'aviation militaire d'Orenbourg comme pilote de MiG-15." },
      { date: '1960', event: 'Sélectionné parmi 20 pilotes d’élite du premier détachement des cosmonautes.' },
      { date: '12 avril 1961', event: 'Vol historique Vostok 1 : premier humain en impesanteur, éjection en parachute à 7 km.' },
      { date: '12 avril', event: 'Date célébrée mondialement chaque année lors de la « Nuit de Youri » et Journée internationale du vol spatial.' },
    ],
    milestonesEn: [
      { date: '1955', event: 'Entered Orenburg Military Aviation School as a MiG-15 jet pilot.' },
      { date: '1960', event: 'Selected among the first 20 elite Soviet cosmonaut candidates.' },
      { date: 'April 12, 1961', event: 'Historic Vostok 1 flight: 108 minutes in orbit, parachuting safely after capsule re-entry.' },
      { date: 'April 12', event: 'Celebrated worldwide annually as Yuri’s Night and International Day of Human Space Flight.' },
    ],
    equipmentFr: 'Vaisseau sphérique Vostok 3KA (4,73 tonnes) à pilotage automatique télécommandé.',
    equipmentEn: 'Spherical Vostok 3KA spacecraft (4.73 t) controlled via automated ground-command telemetry.',
    recordFr: 'Premier vol spatial habité de l’histoire (1961)',
    recordEn: 'First crewed spaceflight in history (1961)',
  },
  {
    id: 'terechkova',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute / Cosmonaute',
    roleLabelEn: 'Astronaut / Cosmonaut',
    name: 'Valentina Terechkova',
    nationalityFr: 'Union soviétique (URSS)',
    nationalityEn: 'Soviet Union (USSR)',
    flag: '🛰️',
    era: 'Née en 1937',
    agencyBadge: 'Vostok 6 / Pionnière Mondiale',
    titleFr: "Première femme dans l'espace",
    titleEn: 'First Woman in Space',
    missionPrimary: 'Vostok 6 (Indicatif : Tchaïka / Mouette)',
    missionDateFr: '16 – 19 juin 1963',
    missionDateEn: 'June 16–19, 1963',
    portraitSrc: valentinaTereshkovaImg,
    accentColor: '#ec4899',
    accentBgClass: 'from-pink-950/80 via-slate-900 to-purple-950/70',
    borderClass: 'border-pink-500/60',
    quoteFr:
      "« Une fois que vous êtes allé dans l'espace, vous appréciez à quel point la Terre est petite et fragile. »",
    quoteEn:
      '“Once you’ve been in space, you appreciate how small and fragile the Earth is.”',
    summaryFr:
      "Ouvrière textile et parachutiste émérite comptabilisant plus de 120 sauts, Valentina Terechkova devint le 16 juin 1963 la première femme à voyager dans le cosmos à bord de Vostok 6. Elle effectua 48 révolutions terrestres en solitaire, soit plus de temps en orbite que tous les astronautes américains réunis à cette date.",
    summaryEn:
      'A textile worker and accomplished skydiver with over 120 jumps, Valentina Tereshkova became the first woman in space aboard Vostok 6 in June 1963—completing 48 solo orbits in nearly three days.',
    infographicStats: [
      { labelFr: 'Durée du vol', labelEn: 'Flight Duration', valueFr: '2 j 22 h 50 min (48 orbites)', valueEn: '2 d 22 h 50 m (48 orbits)' },
      { labelFr: 'Distance parcourue', labelEn: 'Distance Flown', valueFr: '1,97 million de km', valueEn: '1.97 million km' },
      { labelFr: 'Vol conjoint', labelEn: 'Joint Mission', valueFr: 'Rendez-vous optique avec Vostok 5', valueEn: 'Co-orbit with Vostok 5' },
      { labelFr: 'Qualification clé', labelEn: 'Core Skill', valueFr: '126 sauts en parachute', valueEn: '126 parachute jumps' },
    ],
    milestonesFr: [
      { date: '1959', event: 'Effectue ses premiers sauts en parachute à l’aéroclub de Iaroslavl.' },
      { date: '1962', event: 'Intègre le premier corps féminin de cosmonautes sélectionné par Sergueï Korolev.' },
      { date: '16 juin 1963', event: 'Décolle sur Vostok 6 et réalise des expériences biomédicales et photographiques d’horizon.' },
      { date: 'Héritage', event: 'Demeure à ce jour la seule femme de l’histoire à avoir effectué un vol spatial entièrement en solitaire.' },
    ],
    milestonesEn: [
      { date: '1959', event: 'Began competitive skydiving at the Yaroslavl Aviation Club.' },
      { date: '1962', event: 'Selected into the elite all-female cosmonaut corps by Sergei Korolev.' },
      { date: 'June 16, 1963', event: 'Launched aboard Vostok 6, logging biomedical telemetry and horizon photographs.' },
      { date: 'Legacy', event: 'Remains the only woman in history to have flown a completely solo orbital mission.' },
    ],
    equipmentFr: 'Vaisseau Vostok 3KA-8 & combinaison SK-2 adaptée pour vol solo prolongé.',
    equipmentEn: 'Vostok 3KA-8 capsule & SK-2 life-support suit configured for extended solo flight.',
    recordFr: 'Unique femme à avoir volé en solitaire dans l’espace',
    recordEn: 'Only woman to fly a solo orbital mission',
  },
  {
    id: 'armstrong',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute',
    roleLabelEn: 'Astronaut',
    name: 'Neil Armstrong',
    nationalityFr: 'États-Unis (NASA)',
    nationalityEn: 'United States (NASA)',
    flag: '🌕',
    era: '1930 – 2012',
    agencyBadge: 'NASA / Programme Apollo',
    titleFr: 'Premier humain à marcher sur la Lune',
    titleEn: 'First Human to Walk on the Moon',
    missionPrimary: 'Apollo 11 (Avec Buzz Aldrin & Michael Collins)',
    missionDateFr: '20 juillet 1969 — Mer de la Tranquillité',
    missionDateEn: 'July 20, 1969 — Sea of Tranquility',
    portraitSrc: neilArmstrongImg,
    accentColor: '#38bdf8',
    accentBgClass: 'from-slate-900 via-blue-950/70 to-slate-950',
    borderClass: 'border-cyan-400/60',
    quoteFr:
      "« C'est un petit pas pour un homme, mais un bond de géant pour l'humanité. »",
    quoteEn: '“That’s one small step for [a] man, one giant leap for mankind.”',
    summaryFr:
      "Ingénieur aéronautique, pilote d'essai sur l'avion-fusée hypersonique X-15 et commandant de Gemini 8 et d'Apollo 11, Neil Armstrong posa manuellement le module lunaire Eagle dans la Mer de la Tranquillité avec moins de 25 secondes de carburant restant avant de fouler le sol lunaire le 20 juillet 1969.",
    summaryEn:
      'Aeronautical engineer, X-15 test pilot, and commander of Gemini 8 and Apollo 11, Neil Armstrong manually piloted Lunar Module Eagle to touchdown with under 25 seconds of fuel left before stepping onto the Moon.',
    infographicStats: [
      { labelFr: 'Alunissage', labelEn: 'Touchdown', valueFr: '20 juillet 1969 à 20h17 UTC', valueEn: 'July 20, 1969 — 20:17 UTC' },
      { labelFr: 'Sortie lunaire (EVA)', labelEn: 'Lunar EVA', valueFr: '2 h 31 min à la surface', valueEn: '2 h 31 m on lunar surface' },
      { labelFr: 'Échantillons', labelEn: 'Samples', valueFr: '21,5 kg de roches lunaires', valueEn: '21.5 kg of lunar rocks' },
      { labelFr: 'Scaphandre', labelEn: 'Spacesuit', valueFr: 'Apollo A7L (11 couches isolantes)', valueEn: 'Apollo A7L Moon Suit' },
    ],
    milestonesFr: [
      { date: '1955–1962', event: 'Pilote d’essai légendaire de la NASA sur l’avion-fusée X-15 (Mach 5,74 / 63 km alt.).' },
      { date: '1966', event: 'Commandant de Gemini 8 : réalise le tout premier amarrage orbital de deux vaisseaux.' },
      { date: '20 juillet 1969', event: 'Contournement manuel d’un champ de rochers lors de la descente d’Eagle puis premier pas lunaire.' },
      { date: 'Science', event: 'Déploiement du réflecteur laser mesurant toujours aujourd’hui la distance Terre-Lune au millimètre près.' },
    ],
    milestonesEn: [
      { date: '1955–1962', event: 'Flew the hypersonic X-15 rocket plane to Mach 5.74 and 63 km altitude.' },
      { date: '1966', event: 'Commanded Gemini 8, accomplishing humanity’s first orbital spacecraft docking.' },
      { date: 'July 20, 1969', event: 'Took manual control of Eagle to dodge boulders before making the historic first Moonwalk.' },
      { date: 'Science', event: 'Deployed the lunar laser retroreflector still used today to measure Earth–Moon distance.' },
    ],
    equipmentFr: 'Module lunaire LM-5 « Eagle », lanceur Saturn V (110 m), combinaison A7L.',
    equipmentEn: 'Lunar Module LM-5 “Eagle”, Saturn V rocket (110 m), A7L lunar pressure suit.',
    recordFr: 'Premier pas humain sur un autre astre (1969)',
    recordEn: 'First human footsteps on another world (1969)',
  },
  {
    id: 'pesquet',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute',
    roleLabelEn: 'Astronaut',
    name: 'Thomas Pesquet',
    nationalityFr: 'France (ESA)',
    nationalityEn: 'France (ESA)',
    flag: '🇫🇷',
    era: 'Né en 1978',
    agencyBadge: 'ESA / Commandant Station Spatiale Internationale',
    titleFr: 'Commandant français de l’ISS & recordman européen EVA',
    titleEn: 'French ISS Commander & European EVA Leader',
    missionPrimary: 'Missions Proxima (2016) & Alpha (2021)',
    missionDateFr: '2016–2017 & 2021 (Expéditions 50/51 & 65/66)',
    missionDateEn: '2016–2017 & 2021 (Expeditions 50/51 & 65/66)',
    portraitSrc: thomasPesquetImg,
    accentColor: '#3b82f6',
    accentBgClass: 'from-blue-950/80 via-slate-900 to-indigo-950/70',
    borderClass: 'border-blue-400/60',
    quoteFr:
      "« De la Cupola, on réalise qu'il n'y a pas de frontières ni de Plan B : la Terre est une oasis précieuse perdue dans l'obscurité cosmique. »",
    quoteEn:
      '“From the Cupola, you see no borders and no Planet B—Earth is a fragile blue oasis floating in the cosmic dark.”',
    summaryFr:
      "Ingénieur aéronautique, pilote de ligne Airbus A320 et astronaute de l'Agence Spatiale Européenne (ESA), Thomas Pesquet a effectué deux missions de longue durée à bord de l'ISS (Soyouz MS-03 et Crew Dragon Endeavour) et est devenu en 2021 le premier Français à commander la Station Spatiale Internationale.",
    summaryEn:
      'Aerospace engineer, airline captain, and ESA astronaut Thomas Pesquet completed two long-duration ISS expeditions (Soyuz & Crew Dragon), becoming in 2021 the first French Commander of the International Space Station.',
    infographicStats: [
      { labelFr: 'Temps cumulé', labelEn: 'Total Time', valueFr: '396 jours 11 h dans l’espace', valueEn: '396 days 11 h in space' },
      { labelFr: 'Sorties EVA', labelEn: 'Spacewalks', valueFr: '6 sorties (39 h 54 min en vide)', valueEn: '6 EVAs (39 h 54 m total)' },
      { labelFr: 'Vaisseaux pilotés', labelEn: 'Spacecraft', valueFr: 'Soyouz MS-03 & Crew Dragon Alpha', valueEn: 'Soyuz MS-03 & Crew Dragon' },
      { labelFr: 'Commandement', labelEn: 'Command', valueFr: '1er Commandant français de l’ISS', valueEn: '1st French ISS Commander' },
    ],
    milestonesFr: [
      { date: '2009', event: 'Sélectionné parmi 8 413 candidats au corps des astronautes de l’ESA.' },
      { date: '2016–2017', event: 'Mission Proxima : 196 jours en orbite, plus de 100 expériences scientifiques et capture au Canadarm2.' },
      { date: '2021', event: 'Mission Alpha : pilote du vaisseau Crew Dragon Endeavour et 4 sorties extravéhiculaires pour installer les panneaux solaires iROSA.' },
      { date: '4 oct. 2021', event: 'Prend officiellement le commandement de l’ISS (Expédition 66).' },
    ],
    milestonesEn: [
      { date: '2009', event: 'Selected out of 8,413 applicants into the European Space Agency astronaut corps.' },
      { date: '2016–2017', event: 'Proxima mission: 196 days in orbit, 100+ experiments, and Canadarm2 robotics operations.' },
      { date: '2021', event: 'Alpha mission: flew Crew Dragon Endeavour and performed 4 EVAs installing new iROSA solar arrays.' },
      { date: 'Oct 4, 2021', event: 'Assumed official command of the International Space Station (Expedition 66).' },
    ],
    equipmentFr: 'Scaphandre EMU (EVA), combinaison SpaceX Crew Dragon, bras robotique Canadarm2 & observatoire Cupola.',
    equipmentEn: 'EMU Spacewalk suit, SpaceX Crew Dragon flight suit, Canadarm2 robotics & Cupola observatory.',
    recordFr: '396 jours cumulés & 1er Commandant français de l’ISS',
    recordEn: '396 cumulative days & 1st French ISS Commander',
  },
  {
    id: 'hadfield',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute',
    roleLabelEn: 'Astronaut',
    name: 'Chris Hadfield',
    nationalityFr: 'Canada (ASC / CSA)',
    nationalityEn: 'Canada (CSA / ASC)',
    flag: '🇨🇦',
    era: 'Né en 1959',
    agencyBadge: 'ASC / CSA • Commandant Expédition 35',
    titleFr: 'Premier Commandant canadien de l’ISS & spécialiste Canadarm2',
    titleEn: 'First Canadian ISS Commander & Canadarm2 Specialist',
    missionPrimary: 'STS-74, STS-100 & Expédition 34/35 (Soyouz TMA-07M)',
    missionDateFr: '1995, 2001 & 2012–2013',
    missionDateEn: '1995, 2001 & 2012–2013',
    portraitSrc: chrisHadfieldImg,
    accentColor: '#ef4444',
    accentBgClass: 'from-red-950/80 via-slate-900 to-rose-950/70',
    borderClass: 'border-red-500/60',
    quoteFr:
      "« Un astronaute est quelqu'un qui prépare l'impossible en comprenant chaque détail technique avant que l'imprévu ne survienne. »",
    quoteEn:
      '“An astronaut is someone who prepares for the impossible by mastering every technical detail before the unexpected happens.”',
    summaryFr:
      "Pilote d'essai et ingénieur en mécanique, Chris Hadfield fut le premier Canadien à effectuer une sortie extravéhiculaire pour installer le bras robotique Canadarm2 sur l'ISS (2001), puis devint en 2013 le premier Commandant canadien de la Station Spatiale Internationale.",
    summaryEn:
      'Test pilot and mechanical engineer Chris Hadfield became the first Canadian to walk in space while installing Canadarm2 on the ISS in 2001, and later served as the first Canadian Commander of the International Space Station.',
    infographicStats: [
      { labelFr: 'Temps cumulé', labelEn: 'Total Time', valueFr: '166 jours en orbite (3 vols)', valueEn: '166 days in orbit (3 flights)' },
      { labelFr: 'Sorties EVA', labelEn: 'Spacewalks', valueFr: '2 sorties (14 h 50 min)', valueEn: '2 EVAs (14 h 50 m)' },
      { labelFr: 'Robotique', labelEn: 'Robotics', valueFr: 'Installation de Canadarm2', valueEn: 'Installed Canadarm2' },
      { labelFr: 'Commandement', labelEn: 'Command', valueFr: 'Expédition 35 (ISS, 2013)', valueEn: 'Expedition 35 (ISS, 2013)' },
    ],
    milestonesFr: [
      { date: '1995', event: 'Mission STS-74 : seul Canadien à avoir visité la station russe Mir et manœuvré le premier Canadarm.' },
      { date: '2001', event: 'Mission STS-100 : première sortie extravéhiculaire d’un Canadien pour déployer Canadarm2.' },
      { date: '2013', event: 'Prend le commandement de l’ISS et partage la science spatiale avec des millions d’élèves depuis la Cupola.' },
    ],
    milestonesEn: [
      { date: '1995', event: 'STS-74: first Canadian to board Space Station Mir and operate Canadarm.' },
      { date: '2001', event: 'STS-100: first Canadian spacewalk to install Canadarm2 aboard the ISS.' },
      { date: '2013', event: 'Commanded ISS Expedition 35 and inspired millions globally with orbital science demonstrations.' },
    ],
    equipmentFr: 'Bras robotique Canadarm2 (ASC), scaphandre EMU et module d’observation Cupola.',
    equipmentEn: 'Canadarm2 robotic arm (CSA), EMU EVA suit, and ISS Cupola module.',
    recordFr: '1er Canadien à marcher dans l’espace & Commandant ISS',
    recordEn: '1st Canadian spacewalker & ISS Commander',
  },
  {
    id: 'haignere',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute',
    roleLabelEn: 'Astronaut',
    name: 'Claudie Haigneré',
    nationalityFr: 'France (CNES / ESA)',
    nationalityEn: 'France (CNES / ESA)',
    flag: '🇫🇷',
    era: 'Née en 1957',
    agencyBadge: 'CNES / ESA • Station Mir & ISS',
    titleFr: 'Première femme française dans l’espace & 1re Européenne à bord de l’ISS',
    titleEn: 'First French Woman in Space & 1st European Woman Aboard ISS',
    missionPrimary: 'Cassiopée (Mir, 1996) & Andromède (ISS, 2001)',
    missionDateFr: '1996 & octobre 2001',
    missionDateEn: '1996 & October 2001',
    portraitSrc: claudieHaignereImg,
    accentColor: '#a855f7',
    accentBgClass: 'from-purple-950/80 via-slate-900 to-indigo-950/70',
    borderClass: 'border-purple-400/60',
    quoteFr:
      "« L'exploration spatiale n'est pas une fuite hors de la Terre, c'est un laboratoire unique pour mieux comprendre la vie et notre avenir. »",
    quoteEn:
      '“Space exploration is not an escape from Earth; it is an extraordinary laboratory for understanding life and our shared future.”',
    summaryFr:
      'Médecin rhumatologue et docteure en neurosciences, Claudie Haigneré est sélectionnée par le CNES en 1985. Elle devient en 1996 la première femme française dans l’espace à bord de Mir, puis en 2001 la première femme européenne à séjourner à bord de la Station Spatiale Internationale en tant qu’ingénieure de bord Soyouz.',
    summaryEn:
      'Physician and neuroscientist Claudie Haigneré was selected by CNES in 1985, becoming the first French woman in space aboard Mir (1996) and the first European woman aboard the ISS (2001) as Soyuz Flight Engineer.',
    infographicStats: [
      { labelFr: 'Temps cumulé', labelEn: 'Total Time', valueFr: '25 j 14 h 22 min (2 vols)', valueEn: '25 d 14 h 22 m (2 flights)' },
      { labelFr: 'Stations visitées', labelEn: 'Stations', valueFr: 'Mir (1996) & ISS (2001)', valueEn: 'Mir (1996) & ISS (2001)' },
      { labelFr: 'Qualification Soyouz', labelEn: 'Soyuz Role', valueFr: 'Ingénieure de bord Soyouz TM-33', valueEn: 'Soyuz TM-33 Flight Engineer' },
      { labelFr: 'Domaine clé', labelEn: 'Research Field', valueFr: 'Neurosciences & physiologie', valueEn: 'Neuroscience & physiology' },
    ],
    milestonesFr: [
      { date: '1985', event: 'Sélectionnée parmi 1 000 candidats comme astronaute scientifique au CNES.' },
      { date: 'Août 1996', event: 'Mission Cassiopée sur Mir : expériences de biologie spatiale et physiologie cardiovasculaire.' },
      { date: 'Oct. 2001', event: 'Mission Andromède : première femme européenne à travailler dans la Station Spatiale Internationale.' },
    ],
    milestonesEn: [
      { date: '1985', event: 'Selected from 1,000 applicants as a CNES science astronaut.' },
      { date: 'August 1996', event: 'Cassiopée mission aboard Mir conducting cardiovascular and neurosensory experiments.' },
      { date: 'Oct 2001', event: 'Andromède mission: first European woman to work aboard the International Space Station.' },
    ],
    equipmentFr: 'Vaisseau Soyouz TM-24 / TM-33 et laboratoires biomédicaux en microgravité.',
    equipmentEn: 'Soyuz TM-24 / TM-33 spacecraft and orbital biomedical research racks.',
    recordFr: '1re Française dans l’espace & 1re Européenne sur l’ISS',
    recordEn: '1st French woman in space & 1st European woman on ISS',
  },
  {
    id: 'jemison',
    roleCategory: 'astronaut',
    roleLabelFr: 'Astronaute',
    roleLabelEn: 'Astronaut',
    name: 'Mae Jemison',
    nationalityFr: 'États-Unis (NASA)',
    nationalityEn: 'United States (NASA)',
    flag: '🇺🇸',
    era: 'Née en 1956',
    agencyBadge: 'NASA • Navette Endeavour STS-47',
    titleFr: 'Médecin, ingénieure & première femme noire dans l’espace',
    titleEn: 'Physician, Engineer & First Black Woman in Space',
    missionPrimary: 'STS-47 Spacelab-J (Navette Endeavour)',
    missionDateFr: '12 – 20 septembre 1992',
    missionDateEn: 'September 12–20, 1992',
    portraitSrc: maeJemisonImg,
    accentColor: '#f59e0b',
    accentBgClass: 'from-amber-950/80 via-slate-900 to-orange-950/70',
    borderClass: 'border-amber-400/60',
    quoteFr:
      "« Ne laissez jamais l'imagination des autres limiter jusqu'où la science et la curiosité peuvent vous porter. »",
    quoteEn:
      '“Never be limited by other people’s limited imaginations; science belongs to every curious mind.”',
    summaryFr:
      "Ingénieure chimiste et docteure en médecine ayant exercé en Afrique de l'Ouest, Mae Jemison fut sélectionnée par la NASA en 1987. À bord de la navette spatiale Endeavour en septembre 1992 (STS-47), elle mena 44 expériences de science des matériaux et de biologie cellulaire en microgravité.",
    summaryEn:
      'Chemical engineer and medical doctor who served with the Peace Corps in West Africa, Mae Jemison flew aboard Space Shuttle Endeavour (STS-47) in 1992, executing 44 materials science and life sciences experiments in orbit.',
    infographicStats: [
      { labelFr: 'Durée du vol', labelEn: 'Flight Duration', valueFr: '7 j 22 h 30 min (126 orbites)', valueEn: '7 d 22 h 30 m (126 orbits)' },
      { labelFr: 'Laboratoire', labelEn: 'Module', valueFr: 'Spacelab-J (44 expériences)', valueEn: 'Spacelab-J (44 experiments)' },
      { labelFr: 'Formation', labelEn: 'Background', valueFr: 'Génie chimique & Médecine', valueEn: 'Chemical Eng. & MD' },
      { labelFr: 'Vaisseau', labelEn: 'Spacecraft', valueFr: 'Navette Endeavour (OV-105)', valueEn: 'Space Shuttle Endeavour' },
    ],
    milestonesFr: [
      { date: '1987', event: 'Admise au Groupe 12 des astronautes de la NASA parmi 2 000 candidats.' },
      { date: '12 sept. 1992', event: 'Décolle sur STS-47 comme spécialiste de mission scientifique dans Spacelab-J.' },
      { date: 'Science', event: 'Dirige des études sur le mal des transports en orbite et la croissance osseuse en apesanteur.' },
    ],
    milestonesEn: [
      { date: '1987', event: 'Selected for NASA Astronaut Group 12 out of 2,000 applicants.' },
      { date: 'Sept 12, 1992', event: 'Launched aboard STS-47 Endeavour as Science Mission Specialist for Spacelab-J.' },
      { date: 'Research', event: 'Conducted biofeedback motion-sickness and bone-cell growth studies in microgravity.' },
    ],
    equipmentFr: 'Navette spatiale Endeavour, module pressurisé Spacelab-J, combinaison ACES.',
    equipmentEn: 'Space Shuttle Endeavour, pressurized Spacelab-J laboratory, launch/entry suit.',
    recordFr: 'Première femme afro-américaine en orbite (1992)',
    recordEn: 'First Black woman in orbit (1992)',
  },
  {
    id: 'johnson',
    roleCategory: 'ground-team',
    roleLabelFr: 'Équipe au Sol • Calcul Orbital',
    roleLabelEn: 'Ground Team • Orbital Mechanics',
    name: 'Katherine Johnson',
    nationalityFr: 'États-Unis (NASA Langley)',
    nationalityEn: 'United States (NASA Langley)',
    flag: '📐',
    era: '1918 – 2020',
    agencyBadge: 'NASA Langley • Dynamique des Trajectoires',
    titleFr: 'Mathématicienne des trajectoires Mercury, Apollo 11 & Navettes',
    titleEn: 'Orbital Trajectory Mathematician for Mercury & Apollo 11',
    missionPrimary: 'Friendship 7 (John Glenn) & Rendez-vous Lunaire Apollo 11',
    missionDateFr: '1953 – 1986 (33 ans au sol)',
    missionDateEn: '1953 – 1986 (33 years at NASA)',
    portraitSrc: katherineJohnsonImg,
    accentColor: '#10b981',
    accentBgClass: 'from-emerald-950/80 via-slate-900 to-teal-950/70',
    borderClass: 'border-emerald-500/60',
    quoteFr:
      "« Demandez à la jeune femme de vérifier les calculs de l'ordinateur. Si elle dit que les chiffres sont bons, alors je suis prêt à partir. » — John Glenn (1962)",
    quoteEn:
      '“Get the girl to check the numbers. If she says they’re good, then I’m ready to go.” — John Glenn (1962)',
    summaryFr:
      "Pilier de l'équipe au sol de la NASA à Langley, Katherine Johnson calcula à la main les équations de mécanique céleste de la fenêtre de lancement et de rentrée atmosphérique de Mercury (John Glenn en 1962), puis synchronisa le rendez-vous orbital entre le module lunaire Eagle et le vaisseau Apollo 11 en 1969.",
    summaryEn:
      'A cornerstone of NASA’s ground mathematics team at Langley, Katherine Johnson hand-verified the orbital mechanics for John Glenn’s 1962 Mercury flight and computed the critical lunar rendezvous trajectories for Apollo 11.',
    infographicStats: [
      { labelFr: 'Rôle au sol', labelEn: 'Ground Role', valueFr: 'Mathématicienne aérospatiale', valueEn: 'Aerospace Mathematician' },
      { labelFr: 'Mission clé 1', labelEn: 'Key Mission 1', valueFr: 'Rentrée orbitale Mercury-Atlas 6', valueEn: 'Mercury-Atlas 6 Re-entry' },
      { labelFr: 'Mission clé 2', labelEn: 'Key Mission 2', valueFr: 'Rendez-vous lunaire Apollo 11', valueEn: 'Apollo 11 Lunar Rendezvous' },
      { labelFr: 'Distinction', labelEn: 'Honor', valueFr: 'Médaille présidentielle (2015)', valueEn: 'Presidential Medal (2015)' },
    ],
    milestonesFr: [
      { date: '1953', event: 'Rejoint le laboratoire Langley (NACA, futur NASA) au sein de la division Flight Research.' },
      { date: '1961–1962', event: 'Calcule les trajectoires du premier vol américain (Alan Shepard) puis vérifie celles de John Glenn.' },
      { date: '1969–1970', event: 'Modélise les orbites lunaires d’Apollo 11 et les procédures de secours de retour sur Terre d’Apollo 13.' },
    ],
    milestonesEn: [
      { date: '1953', event: 'Joined NACA (later NASA) Langley Flight Research Division as a trajectory analyst.' },
      { date: '1961–1962', event: 'Computed Alan Shepard’s suborbital path and hand-verified IBM numbers for John Glenn.' },
      { date: '1969–1970', event: 'Calculated Apollo 11 lunar orbit synchronization and emergency Apollo 13 return charts.' },
    ],
    equipmentFr: 'Calculateurs électromécaniques Friden, tables éphémérides et systèmes IBM 7090.',
    equipmentEn: 'Friden electromechanical calculators, orbital ephemerides, and IBM 7090 verification.',
    recordFr: 'Calculs de précision vitaux pour Mercury, Apollo 11 & 13',
    recordEn: 'Mission-critical trajectory math for Mercury, Apollo 11 & 13',
  },
  {
    id: 'hamilton',
    roleCategory: 'ground-team',
    roleLabelFr: 'Équipe au Sol • Logiciel de Vol',
    roleLabelEn: 'Ground Team • Flight Software',
    name: 'Margaret Hamilton',
    nationalityFr: 'États-Unis (MIT / NASA)',
    nationalityEn: 'United States (MIT / NASA)',
    flag: '💻',
    era: 'Née en 1936',
    agencyBadge: 'MIT Instrumentation Lab / NASA Apollo',
    titleFr: 'Directrice du logiciel de vol Apollo & pionnière de la fiabilité temps réel',
    titleEn: 'Director of Apollo Flight Software & Real-Time Systems Pioneer',
    missionPrimary: 'Apollo Guidance Computer (AGC) — Alunissage Apollo 11',
    missionDateFr: '1964 – 1973 (Équipe logiciel au sol)',
    missionDateEn: '1964 – 1973 (Ground Software Team)',
    portraitSrc: margaretHamiltonImg,
    accentColor: '#06b6d4',
    accentBgClass: 'from-cyan-950/80 via-slate-900 to-blue-950/70',
    borderClass: 'border-cyan-500/60',
    quoteFr:
      "« Il n'y avait pas de seconde chance sur la Lune : notre logiciel devait détecter les erreurs en temps réel et prioriser l'essentiel pour sauver la mission. »",
    quoteEn:
      '“There was no second chance on the Moon: our software had to detect anomalies in real time and prioritize flight-critical tasks.”',
    summaryFr:
      "À la tête de la division d'ingénierie logicielle du MIT Instrumentation Laboratory pour le programme Apollo, Margaret Hamilton conçut l'architecture asynchrone à détection de priorité de l'ordinateur de bord (AGC). Le 20 juillet 1969, trois minutes avant l'alunissage d'Eagle, son système rejeta les tâches secondaires lors des alarmes 1202 et permit à Apollo 11 de se poser sain et sauf.",
    summaryEn:
      'Leading the MIT Software Engineering Division for NASA Apollo, Margaret Hamilton pioneered asynchronous, priority-driven flight software. Moments before Apollo 11’s lunar landing, her fault-tolerant architecture shed low-priority tasks during 1202 alarms, saving the touchdown.',
    infographicStats: [
      { labelFr: 'Rôle au sol', labelEn: 'Ground Role', valueFr: 'Directrice génie logiciel Apollo', valueEn: 'Apollo Software Lead' },
      { labelFr: 'Ordinateur ciblé', labelEn: 'Target Hardware', valueFr: 'AGC (72 Ko ROM à tores)', valueEn: 'AGC (72 KB Core Rope ROM)' },
      { labelFr: 'Moment décisif', labelEn: 'Crucial Save', valueFr: 'Alarme 1202 sauvée sur Apollo 11', valueEn: 'Saved Apollo 11 (Alarm 1202)' },
      { labelFr: 'Concept fondé', labelEn: 'Coined Term', valueFr: '« Software Engineering »', valueEn: '“Software Engineering”' },
    ],
    milestonesFr: [
      { date: '1965', event: 'Dirige l’équipe du MIT chargée du logiciel embarqué de guidage des vaisseaux Apollo.' },
      { date: '20 juillet 1969', event: 'L’architecture prioritaire de l’AGC absorbe une surcharge radar et évite l’abandon d’Apollo 11.' },
      { date: '2016', event: 'Reçoit la Médaille présidentielle de la Liberté pour l’invention du génie logiciel moderne.' },
    ],
    milestonesEn: [
      { date: '1965', event: 'Appointed head of MIT’s Apollo on-board flight software engineering division.' },
      { date: 'July 20, 1969', event: 'Her priority-scheduling executive saved Eagle from abort during lunar descent alarms 1201/1202.' },
      { date: '2016', event: 'Awarded the Presidential Medal of Freedom for establishing modern software engineering.' },
    ],
    equipmentFr: 'Apollo Guidance Computer (AGC), mémoire à tores tissés (rope memory) et code assembleur.',
    equipmentEn: 'Apollo Guidance Computer (AGC), woven core-rope ROM, and priority-executive assembly.',
    recordFr: 'Sauvetage logiciel de l’alunissage d’Apollo 11 (1969)',
    recordEn: 'Fault-tolerant flight software that saved Apollo 11 landing',
  },
  {
    id: 'kranz',
    roleCategory: 'ground-team',
    roleLabelFr: 'Équipe au Sol • Mission Control',
    roleLabelEn: 'Ground Team • Mission Control',
    name: 'Gene Kranz',
    nationalityFr: 'États-Unis (NASA Houston)',
    nationalityEn: 'United States (NASA Houston)',
    flag: '🎧',
    era: 'Né en 1933',
    agencyBadge: 'NASA JSC • Centre de Contrôle de Mission',
    titleFr: 'Directeur de Vol légendaire de Mission Control (Apollo 11 & 13)',
    titleEn: 'Legendary Apollo Flight Director at Houston Mission Control',
    missionPrimary: 'White Team — Apollo 11 (Eagle) & Sauvetage d’Apollo 13',
    missionDateFr: '1960 – 1994 (34 ans aux opérations au sol)',
    missionDateEn: '1960 – 1994 (34 years in Flight Operations)',
    portraitSrc: geneKranzImg,
    accentColor: '#eab308',
    accentBgClass: 'from-yellow-950/80 via-slate-900 to-amber-950/70',
    borderClass: 'border-yellow-500/60',
    quoteFr:
      "« Gardez votre sang-froid, vérifiez chaque paramètre avec méthode : nous n'avons jamais perdu un Américain dans l'espace, et cela n'arrivera pas sous ma garde. »",
    quoteEn:
      '“Let’s work the problem, people. Let’s not make things worse by guessing—stay sharp and bring them home.”',
    summaryFr:
      "Symbole des équipes de contrôle au sol de Houston avec son gilet blanc iconique, Gene Kranz coordonna en temps réel les ingénieurs de vol lors de l'alunissage tendu d'Apollo 11 en 1969, puis dirigea l'équipe « White Team » qui improvisa en 1970 le sauvetage miraculeux de l'équipage d'Apollo 13 après l'explosion d'un réservoir d'oxygène.",
    summaryEn:
      'An emblem of Houston Mission Control in his signature white vest, Gene Kranz led ground flight controllers during Apollo 11’s tense lunar descent and directed the White Team that engineered Apollo 13’s extraordinary rescue.',
    infographicStats: [
      { labelFr: 'Rôle au sol', labelEn: 'Ground Role', valueFr: 'Directeur de Vol (White Team)', valueEn: 'Flight Director (White Team)' },
      { labelFr: 'Missions clés', labelEn: 'Key Missions', valueFr: 'Gemini, Apollo 11 & Apollo 13', valueEn: 'Gemini, Apollo 11 & 13' },
      { labelFr: 'Décision critique', labelEn: 'Key Decision', valueFr: '« GO / NO-GO » alunissage 1969', valueEn: 'Apollo 11 GO/NO-GO call' },
      { labelFr: 'Poste', labelEn: 'Station', valueFr: 'MOCR Houston (FIDO, EECOM, GUIDO)', valueEn: 'Houston MOCR Console' },
    ],
    milestonesFr: [
      { date: '1965', event: 'Nommé Directeur de Vol sur Gemini IV pour la première sortie spatiale américaine.' },
      { date: '20 juillet 1969', event: 'Dirige la salle de contrôle lors des dernières secondes décisives de la descente d’Apollo 11.' },
      { date: 'Avril 1970', event: 'Orchestre avec les équipes au sol la survie énergétique et le retour sain et sauf d’Apollo 13.' },
    ],
    milestonesEn: [
      { date: '1965', event: 'Named Flight Director starting with Gemini IV, America’s first spacewalk.' },
      { date: 'July 20, 1969', event: 'Led Mission Control during Eagle’s final descent and historic lunar touchdown.' },
      { date: 'April 1970', event: 'Orchestrated power-down checklists and life-support jury-rigging to rescue Apollo 13.' },
    ],
    equipmentFr: 'Console de direction de vol (Houston MOCR), boucles audio de télémétrie & check-lists d’urgence.',
    equipmentEn: 'Houston MOCR Flight Director console, telemetry audio loops & emergency recovery procedures.',
    recordFr: 'Direction des équipes au sol pour Apollo 11 & sauvetage Apollo 13',
    recordEn: 'Directed ground teams for Apollo 11 & Apollo 13 rescue',
  },
];
