export type Language = 'fr' | 'en';

export interface Translations {
  [key: string]: {
    fr: string;
    en: string;
  };
}

export const TRANSLATIONS: Translations = {
  // Brand & Header
  appName: {
    fr: "ASTRO-MA",
    en: "ASTRO-MA"
  },
  appSubtitle: {
    fr: "L'OBSERVATOIRE UNIVERSELLE",
    en: "THE UNIVERSAL OBSERVATORY"
  },
  edition: {
    fr: "Édition ASC / CSA",
    en: "CSA / ASC Edition"
  },
  soundActive: {
    fr: "Ambiance active",
    en: "Ambiance active"
  },
  soundMuted: {
    fr: "Audio désactivé",
    en: "Sound muted"
  },
  spaceQuiz: {
    fr: "Quiz Spatial",
    en: "Space Quiz"
  },
  settings: {
    fr: "Paramètres",
    en: "Settings"
  },
  theme: {
    fr: "Thème",
    en: "Theme"
  },
  themeDark: {
    fr: "Sombre",
    en: "Dark"
  },
  themeLight: {
    fr: "Clair",
    en: "Light"
  },
  themeSystem: {
    fr: "Système",
    en: "System"
  },
  language: {
    fr: "Langue",
    en: "Language"
  },
  langFr: {
    fr: "Français",
    en: "French"
  },
  langEn: {
    fr: "English",
    en: "English"
  },
  switchToEnglish: {
    fr: "Passer en Anglais",
    en: "Switch to French"
  },

  // Settings Modal
  settingsTitle: {
    fr: "Paramètres Globaux",
    en: "Global Settings"
  },
  settingsSubtitle: {
    fr: "Personnalisation de l'affichage, lisibilité et préférences",
    en: "Display customization, readability & user preferences"
  },
  appearanceSection: {
    fr: "Apparence & Visibilité",
    en: "Appearance & Visibility"
  },
  themeDesc: {
    fr: "Adaptez le contraste lumineux selon votre environnement (jour / nuit)",
    en: "Adjust luminous contrast based on your environment (day / night)"
  },
  darkCosmic: {
    fr: "Cosmique Sombre",
    en: "Cosmic Dark"
  },
  darkCosmicDesc: {
    fr: "Fond noir profond interstellaire & néons vibrants",
    en: "Deep interstellar black background & vibrant neons"
  },
  lightStarlight: {
    fr: "Observatoire Clair",
    en: "Starlight Light"
  },
  lightStarlightDesc: {
    fr: "Fond clair albâtre & lisibilité diurne maximale",
    en: "Bright starlight background & maximum daylight readability"
  },
  systemAuto: {
    fr: "Automatique (Système)",
    en: "Automatic (System)"
  },
  systemAutoDesc: {
    fr: "Synchronisé avec le thème de votre appareil",
    en: "Synchronized with your device's preferred color scheme"
  },
  readabilitySection: {
    fr: "Lisibilité & Accessibilité",
    en: "Readability & Accessibility"
  },
  highContrast: {
    fr: "Contraste Renforcé",
    en: "High Contrast"
  },
  highContrastDesc: {
    fr: "Renforce les bordures et la netteté du texte",
    en: "Sharpens card outlines and text readability"
  },
  textSize: {
    fr: "Taille du Texte",
    en: "Text Size"
  },
  textSizeNormal: {
    fr: "Normale (100%)",
    en: "Normal (100%)"
  },
  textSizeLarge: {
    fr: "Grande (110%)",
    en: "Large (110%)"
  },
  textSizeXLarge: {
    fr: "Très Grande (120%)",
    en: "Extra Large (120%)"
  },
  reducedMotion: {
    fr: "Réduction des Mouvements",
    en: "Reduced Motion"
  },
  reducedMotionDesc: {
    fr: "Limite les rotations et animations cinématiques",
    en: "Limits rotations and cinematic animations"
  },
  audioSection: {
    fr: "Audio & Ambiance Sonore",
    en: "Audio & Soundscape"
  },
  soundAmbianceDesc: {
    fr: "Effets sonores spatiaux et musique ambiante douce",
    en: "Spatial audio sound effects and relaxing ambient music"
  },
  languageSection: {
    fr: "Langue de l'Interface",
    en: "Interface Language"
  },
  languageDesc: {
    fr: "Basculez l'intégralité des menus, fiches et simulations en anglais ou français",
    en: "Toggle all menus, dossiers and 3D simulations between English and French"
  },
  saveAndClose: {
    fr: "Enregistrer & Fermer",
    en: "Save & Close"
  },

  // Main Menu
  menuBadge: {
    fr: "Observatoire Planétaire & Explorations Spatiales 3D",
    en: "Planetary Observatory & 3D Space Explorations"
  },
  card1Title: {
    fr: "SCHÉMA DU SYSTÈME SOLAIRE",
    en: "SOLAR SYSTEM MAP"
  },
  card1Desc: {
    fr: "Simulation 3D interactive en temps réel : 8 planètes, 50+ lunes, 11 planètes naines, 4 ceintures d'astéroïdes et anneaux orbitaux lumineux.",
    en: "Interactive real-time 3D simulation: 8 planets, 50+ moons, 11 dwarf planets, 4 asteroid belts, and glowing orbital rings."
  },
  card1Btn: {
    fr: "Lancer la Simulation",
    en: "Launch Simulation"
  },
  card2Title: {
    fr: "INFORMATION",
    en: "INFORMATION"
  },
  card2Desc: {
    fr: "Fiches complètes et infographies officielles de l'Agence Spatiale Canadienne (ASC/CSA). Accédez aux données scientifiques et liens officiels certifiés.",
    en: "Comprehensive dossiers and official Canadian Space Agency (CSA/ASC) infographics. Access certified scientific data and links."
  },
  card2Btn: {
    fr: "Consulter les Fiches",
    en: "Explore Dossiers"
  },
  card3Title: {
    fr: "EXPLORATION",
    en: "EXPLORATION"
  },
  card3Desc: {
    fr: "Pilotez les rovers martiens (Curiosity, Perseverance) et marchez en 360° sur la Terre (New York), Mars, la Lune, Vénus et Mercure avec scaphandre !",
    en: "Drive Martian rovers (Curiosity, Perseverance) and walk in 360° on Earth (New York), Mars, the Moon, Venus & Mercury in astronaut suit!"
  },
  card3Btn: {
    fr: "Marcher sur une Surface",
    en: "Enter 360° Walk"
  },
  card4Title: {
    fr: "MÉTIER D'ASTRONAUTE",
    en: "ASTRONAUT CAREER"
  },
  card4Desc: {
    fr: "Critères de sélection, entraînements physiques et mentaux extrêmes, survie, centrifugeuse et vie quotidienne dans la Station Spatiale Internationale (ISS).",
    en: "Selection criteria, extreme physical & mental training, survival, centrifuge, and daily life aboard the International Space Station (ISS)."
  },
  card4Btn: {
    fr: "Découvrir la Carrière",
    en: "Discover Career"
  },
  card5Title: {
    fr: "SOLARX IA",
    en: "SOLARX AI"
  },
  card5Desc: {
    fr: "Assistant virtuel expert en astrophysique et exploration spatiale. Posez vos questions sur l'univers, la vie extraterrestre, les missions et télescopes.",
    en: "Virtual assistant expert in astrophysics and space exploration. Ask questions about the universe, alien life, missions, and telescopes."
  },
  card5Btn: {
    fr: "Échanger avec SolarX",
    en: "Chat with SolarX"
  },
  card6Title: {
    fr: "STRUCTURE",
    en: "STRUCTURE"
  },
  card6Desc: {
    fr: "Explorez en 3D la structure interne et les couches (noyau, manteau, croûte) des 8 planètes et des planètes naines Pluton et Hauméa avec écorché et vue éclatée !",
    en: "Explore 3D internal structure and layers (core, mantle, crust) of all 8 planets and dwarf planets Pluto & Haumea with exploded views!"
  },
  card6Btn: {
    fr: "Voir les Structures",
    en: "View Structures"
  },
  footerCredit: {
    fr: "Données & ressources inspirées de l'",
    en: "Data & resources inspired by the "
  },
  footerCsaName: {
    fr: "Agence Spatiale Canadienne (ASC / CSA)",
    en: "Canadian Space Agency (CSA / ASC)"
  },
  footerQuiz: {
    fr: "Quiz du Système Solaire",
    en: "Solar System Quiz"
  },
  footerPrivacy: {
    fr: "Politique de Confidentialité",
    en: "Privacy Policy"
  },

  // Common Navigation & 3D Simulation
  backToMenu: {
    fr: "Menu Principal",
    en: "Main Menu"
  },
  fullscreen: {
    fr: "Plein Écran",
    en: "Fullscreen"
  },
  windowed: {
    fr: "Fenêtré",
    en: "Windowed"
  },
  recenter: {
    fr: "Recentrer (R)",
    en: "Recenter (R)"
  },
  orbits: {
    fr: "Orbites (O)",
    en: "Orbits (O)"
  },
  dwarfPlanets: {
    fr: "11 Naines (N)",
    en: "11 Dwarfs (N)"
  },
  moons: {
    fr: "50+ Lunes (M)",
    en: "50+ Moons (M)"
  },
  speed: {
    fr: "Vitesse",
    en: "Speed"
  },
  navigation: {
    fr: "Navigation",
    en: "Navigation"
  },
  navControlsTitle: {
    fr: "Navigation & Contrôles :",
    en: "Navigation & Controls:"
  },
  hoverFactHint: {
    fr: "Survol des astres : Infobulles interactives avec faits rapides",
    en: "Hover bodies: Interactive fast-facts tooltips"
  },
  clickInspectHint: {
    fr: "Clic sur un astre : Fiche d'exploration & verrouillage caméra",
    en: "Click on body: Detailed dossier & camera lock"
  },
  arrowsHint: {
    fr: "Flèches Clavier / Pavé D-Pad : Déplacement spatial naturel",
    en: "Arrow Keys / D-Pad: Natural spatial movement"
  },
  shortcutsHint: {
    fr: "Touche R : Recentrer • Touche O : Orbites • Touche M : Lunes • Touche N : Naines",
    en: "R Key: Recenter • O Key: Orbits • M Key: Moons • N Key: Dwarfs"
  },
  galaxyViewBanner: {
    fr: "VUE GALACTIQUE : VOIE LACTÉE",
    en: "GALACTIC VIEW: MILKY WAY"
  },

  // Tooltips & Metrics
  diameter: {
    fr: "Diamètre",
    en: "Diameter"
  },
  distance: {
    fr: "Distance",
    en: "Distance"
  },
  revolution: {
    fr: "Révolution",
    en: "Revolution"
  },
  temperature: {
    fr: "Température",
    en: "Temperature"
  },
  quickFactLabel: {
    fr: "Fait rapide :",
    en: "Quick fact:"
  },
  clickToInspect: {
    fr: "Clic pour inspecter",
    en: "Click to inspect"
  },
  surfaceWalk360: {
    fr: "Sol 360°",
    en: "360° Walk"
  },
  terrestrialPlanet: {
    fr: "Planète Tellurique",
    en: "Terrestrial Planet"
  },
  gasGiant: {
    fr: "Géante Gazeuse",
    en: "Gas Giant"
  },
  iceGiant: {
    fr: "Géante de Glaces",
    en: "Ice Giant"
  },
  dwarfPlanetCategory: {
    fr: "Planète Naine",
    en: "Dwarf Planet"
  },
  starCategory: {
    fr: "Étoile Naine Jaune (G2V)",
    en: "Yellow Dwarf Star (G2V)"
  },
  moonCategory: {
    fr: "Lune Naturelle",
    en: "Natural Moon"
  },

  // Voice Navigation
  voiceCommand: {
    fr: "Commande Vocale",
    en: "Voice Control"
  },
  voiceListening: {
    fr: "À l'écoute...",
    en: "Listening..."
  },
  voiceSaySomething: {
    fr: "Dites une commande...",
    en: "Say a command..."
  },
  voiceHint: {
    fr: "Exemples : 'Aller au Quiz', 'Schéma', 'Menu', 'Passer en anglais'",
    en: "Say: 'Navigate to Quiz', 'Simulation', 'Back to menu', 'Switch to French'"
  },
  voiceRecognized: {
    fr: "Commande reconnue :",
    en: "Command recognized:"
  },
  voiceNavigatingTo: {
    fr: "Navigation vers :",
    en: "Navigating to:"
  },
  voiceUnsupported: {
    fr: "Reconnaissance vocale non disponible sur ce navigateur",
    en: "SpeechRecognition API not supported on this browser"
  },
  voiceMicDenied: {
    fr: "Accès microphone refusé",
    en: "Microphone access denied"
  },
  voiceHelpTitle: {
    fr: "Navigation Vocale Mains Libres",
    en: "Hands-Free Voice Navigation"
  },
  voiceHelpDesc: {
    fr: "Contrôlez l'observatoire en parlant naturellement (français ou anglais) :",
    en: "Navigate the observatory using natural voice commands (English or French):"
  },
  voiceCommandNavigate: {
    fr: "'Naviguer vers [Section]' ou 'Aller à [Section]'",
    en: "'Navigate to [Section Name]' or 'Go to [Section]'"
  },
  voiceCommandMenu: {
    fr: "'Retour au menu' ou 'Menu'",
    en: "'Back to menu' or 'Menu'"
  },
  voiceCommandLang: {
    fr: "'Passer en anglais' / 'Passer en français'",
    en: "'Switch to English' / 'Switch to French'"
  },
  voiceCommandTheme: {
    fr: "'Mode clair' / 'Mode sombre'",
    en: "'Light mode' / 'Dark mode'"
  },

  // Quiz Modal UI
  quizTitle: {
    fr: "ASTROQUIZ",
    en: "ASTROQUIZ"
  },
  quizSubtitle: {
    fr: "Système Solaire",
    en: "Solar System"
  },
  quizHeroBadge: {
    fr: "Aventure Interactive",
    en: "Interactive Adventure"
  },
  quizHeroTitle: {
    fr: "Prouvez vos connaissances sur le Système Solaire",
    en: "Prove Your Knowledge of the Solar System"
  },
  quizHeroDesc: {
    fr: "Explorez les planètes, traquez les comètes et testez vos connaissances astronomiques. Saurez-vous devenir Commandant des Étoiles ?",
    en: "Explore planets, track comets, and test your astrophysics knowledge. Can you earn the rank of Star Commander?"
  },
  quizDifficultyTitle: {
    fr: "1. Niveau de difficulté",
    en: "1. Difficulty Level"
  },
  quizThemeTitle: {
    fr: "2. Thème du Quiz",
    en: "2. Quiz Category"
  },
  quizEasy: {
    fr: "Facile",
    en: "Easy"
  },
  quizMedium: {
    fr: "Moyen",
    en: "Medium"
  },
  quizExpert: {
    fr: "Expert",
    en: "Expert"
  },
  quizCatAll: {
    fr: "Tout Univers",
    en: "All Universe"
  },
  quizCatAllDesc: {
    fr: "Mélange global",
    en: "Global mix"
  },
  quizCatPlanets: {
    fr: "Planètes & Lunes",
    en: "Planets & Moons"
  },
  quizCatPlanetsDesc: {
    fr: "Astres & Géologie",
    en: "Bodies & Geology"
  },
  quizCatMissions: {
    fr: "Exploration",
    en: "Exploration"
  },
  quizCatMissionsDesc: {
    fr: "Sondes & Histoire",
    en: "Probes & History"
  },
  quizCatCuriosities: {
    fr: "Curiosités",
    en: "Curiosities"
  },
  quizStartBtn: {
    fr: "Démarrer la Mission",
    en: "Launch Mission"
  },
  quizScoreLabel: {
    fr: "Score",
    en: "Score"
  },
  quizAccuracyLabel: {
    fr: "Précision",
    en: "Accuracy"
  },
  quizTimeLabel: {
    fr: "Temps",
    en: "Time"
  },
  quizPlayAgain: {
    fr: "Rejouer",
    en: "Play Again"
  },
  quizChangeMode: {
    fr: "Changer de mode",
    en: "Change Mode"
  },
  quizExcellentAnswer: {
    fr: "Excellente réponse !",
    en: "Excellent answer!"
  },
  quizWrongAnswer: {
    fr: "Mauvaise réponse !",
    en: "Wrong answer!"
  },
  quizTimeUp: {
    fr: "Temps écoulé !",
    en: "Time is up!"
  },
  quizDidYouKnow: {
    fr: "Le saviez-vous ?",
    en: "Did you know?"
  },
  quizNextQuestion: {
    fr: "Question Suivante",
    en: "Next Question"
  },
  quizFooterText: {
    fr: "Quiz Astronomique • Odyssée du Système Solaire",
    en: "Astronomy Quiz • Solar System Odyssey"
  },
  quizRankCommander: {
    fr: "Commandant des Étoiles",
    en: "Star Commander"
  },
  quizRankCommanderDesc: {
    fr: "Connaissances parfaites du Cosmos ! L'ASC et la NASA vous réclament !",
    en: "Flawless knowledge of the cosmos! CSA and NASA want you on board!"
  },
  quizRankExplorer: {
    fr: "Explorateur Spatial",
    en: "Space Explorer"
  },
  quizRankExplorerDesc: {
    fr: "Excellentes compétences astronomiques ! Prêt pour l'orbite.",
    en: "Outstanding astronomical skills! Fully ready for orbit."
  },
  quizRankCadet: {
    fr: "Cadet Spatial",
    en: "Space Cadet"
  },
  quizRankCadetDesc: {
    fr: "Pas mal ! Encore quelques sessions d'entraînement théorique.",
    en: "Good effort! A few more flight simulations will get you there."
  },
  quizRankNovice: {
    fr: "Astronaute Novice",
    en: "Novice Astronaut"
  },
  quizRankNoviceDesc: {
    fr: "Un premier pas prometteur dans l'exploration spatiale !",
    en: "A promising first step into planetary exploration!"
  },

  // Additional Quiz Screen Strings
  quizInteractiveAdventure: {
    fr: "Aventure Interactive",
    en: "Interactive Odyssey"
  },
  quizHeroTitlePrefix: {
    fr: "Prouvez vos connaissances sur le ",
    en: "Test your knowledge of the "
  },
  quizHeroTitleHighlight: {
    fr: "Système Solaire",
    en: "Solar System"
  },
  quizHeroSubtitle: {
    fr: "Explorez les planètes, traquez les comètes et testez vos connaissances astronomiques. Saurez-vous devenir Commandant des Étoiles ?",
    en: "Explore planets, track comets, and challenge your astronomical knowledge. Will you become a Star Commander?"
  },
  quizBestScore: {
    fr: "Meilleur Score :",
    en: "Best Score:"
  },
  quizDifficultyStep: {
    fr: "1. Niveau de difficulté",
    en: "1. Difficulty Level"
  },
  quizDiffEasy: {
    fr: "Facile",
    en: "Easy"
  },
  quizDiffEasySub: {
    fr: "8 Q • 20s",
    en: "8 Q • 20s"
  },
  quizDiffMedium: {
    fr: "Moyen",
    en: "Medium"
  },
  quizDiffMediumSub: {
    fr: "10 Q • 15s",
    en: "10 Q • 15s"
  },
  quizDiffExpert: {
    fr: "Expert",
    en: "Expert"
  },
  quizDiffExpertSub: {
    fr: "10 Q • 10s",
    en: "10 Q • 10s"
  },
  quizThemeStep: {
    fr: "2. Thème du Quiz",
    en: "2. Quiz Theme"
  },
  quizThemeAll: {
    fr: "Tout Univers",
    en: "All Universe"
  },
  quizThemeAllSub: {
    fr: "Mélange global",
    en: "Complete mix"
  },
  quizThemePlanets: {
    fr: "Planètes & Lunes",
    en: "Planets & Moons"
  },
  quizThemePlanetsSub: {
    fr: "Astres & Géologie",
    en: "Bodies & Geology"
  },
  quizThemeMissions: {
    fr: "Exploration",
    en: "Exploration"
  },
  quizThemeMissionsSub: {
    fr: "Sondes & Histoire",
    en: "Probes & History"
  },
  quizSoundOn: {
    fr: "Sons On",
    en: "Sound On"
  },
  quizSoundOff: {
    fr: "Muet",
    en: "Muted"
  },
  quizBackToMenu: {
    fr: "Menu Principal",
    en: "Main Menu"
  },
  quizSolarSystemSubtitle: {
    fr: "Système Solaire",
    en: "Solar System"
  },

  // Privacy Policy Modal Translations
  privacyMainMenu: {
    fr: "Menu Principal",
    en: "Main Menu"
  },
  privacyLegalTag: {
    fr: "INFORMATIONS LÉGALES",
    en: "LEGAL INFORMATION"
  },
  privacyTitle: {
    fr: "CONFIDENTIALITÉ & MENTIONS",
    en: "PRIVACY & NOTICES"
  },
  privacyLegalBadge: {
    fr: "Protection des Données & Éthique",
    en: "Data Protection & Ethics"
  },
  privacySec1Title: {
    fr: "1. Comptes Utilisateurs, Connexion & Confidentialité",
    en: "1. User Accounts, Authentication & Privacy"
  },
  privacySec1Body: {
    fr: "Astro-Ma vous permet de créer un compte ou de vous connecter par adresse e-mail (mot de passe haché par scrypt avec sel unique), par numéro de téléphone (vérification par code unique temporaire), ou via votre compte Google ou Microsoft (protocole OAuth 2.0). Seules les informations strictement nécessaires à votre identification et à la sauvegarde de vos données d'observation (nom d'affichage, e-mail ou numéro de téléphone, notes du journal de bord, favoris de recherche et préférences d'interface) sont enregistrées. Aucun traceur publicitaire n'est utilisé et aucune donnée n'est vendue ou partagée à des fins commerciales.",
    en: "Astro-Ma lets you register or sign in via email (scrypt-hashed password with unique salt), phone number (one-time verification code), or Google / Microsoft accounts (OAuth 2.0). Only information strictly necessary for authentication and saving your observation data (display name, email or phone, logbook notes, research bookmarks, and interface preferences) is stored. No advertising trackers are used and no personal data is sold or shared commercially."
  },
  privacySec2Title: {
    fr: "2. Mention Spéciale : Agence Spatiale Canadienne (ASC / CSA)",
    en: "2. Special Mention: Canadian Space Agency (ASC / CSA)"
  },
  privacySec2Body: {
    fr: "Les infographies éducatives, données astronomiques et portraits d'astronautes présentés dans l'observatoire s'inspirent des documents officiels publiés par l'Agence Spatiale Canadienne (Canadian Space Agency). Le Canada joue un rôle pionnier dans l'exploration du cosmos, notamment par l'apport historique des bras robotiques Canadarm, Canadarm2, Canadarm3 et la participation prochaine de l'astronaute canadien Jeremy Hansen à la mission lunaire Artemis II.",
    en: "The educational infographics, astronomical data, and astronaut profiles featured in the observatory are inspired by official publications from the Canadian Space Agency (ASC / CSA). Canada plays a pioneering role in the exploration of the cosmos, notably through the historical contributions of Canadarm, Canadarm2, Canadarm3 robotic arms and Canadian astronaut Jeremy Hansen's upcoming participation in the Artemis II lunar mission."
  },
  privacyCsaBtn: {
    fr: "Site Officiel de l'ASC / CSA",
    en: "Official CSA / ASC Website"
  },
  privacySec3Title: {
    fr: "3. Stockage Sécurisé, Droits d'Exportation & Suppression",
    en: "3. Secure Storage, Export & Deletion Rights"
  },
  privacySec3Body: {
    fr: "Vos sessions sont protégées par des jetons signés (HMAC-SHA256) et des cookies sécurisés (HttpOnly). Les échanges avec l'assistant SolarX AI restent éphémères, et les rendus 3D WebGL ainsi que l'audio fonctionnent localement dans votre navigateur. Conformément aux bonnes pratiques de protection des données, vous pouvez exporter vos notes de journal à tout moment (JSON/TXT) et supprimer définitivement votre compte ainsi que toutes les données associées depuis la fenêtre Mon Compte.",
    en: "Sessions are protected with signed HMAC-SHA256 tokens and HttpOnly cookies. SolarX AI conversations remain ephemeral, and WebGL 3D/audio engines run locally in your browser. You may export your logbook entries at any time (JSON/TXT) and permanently delete your account and all saved data directly from your Account menu."
  },
  privacyCloseBtn: {
    fr: "Fermer et Retourner à l'Observatoire",
    en: "Close & Return to Observatory"
  },

  // Dynamic Real-time Astronomy Statistics Widgets
  statsTitle: {
    fr: "Télémétrie Astronomique en Temps Réel",
    en: "Live Astronomical Telemetry"
  },
  statsSubtitle: {
    fr: "Données orbitales calculées en direct & surveillance de l'espace",
    en: "Live calculated orbital ephemerides & space situational awareness"
  },
  statsLiveBadge: {
    fr: "EN DIRECT",
    en: "LIVE"
  },
  statsSource: {
    fr: "Source : Éphémérides JPL & CelesTrak / NORAD",
    en: "Source: JPL Ephemerides & CelesTrak / NORAD"
  },
  statsRefresh: {
    fr: "Actualiser",
    en: "Refresh"
  },
  statsRefreshed: {
    fr: "Actualisé",
    en: "Updated"
  },
  statsEarthSunTitle: {
    fr: "Distance Terre - Soleil",
    en: "Earth - Sun Distance"
  },
  statsEarthSunDesc: {
    fr: "Variation en temps réel selon l'orbite elliptique keplérienne",
    en: "Real-time variation along the Keplerian elliptical orbit"
  },
  statsLightTime: {
    fr: "Temps de trajet de la lumière",
    en: "Light travel time"
  },
  statsEarthSpeed: {
    fr: "Vitesse orbitale de la Terre",
    en: "Earth orbital speed"
  },
  statsSatellitesTitle: {
    fr: "Satellites en Orbite",
    en: "Satellites in Orbit"
  },
  statsSatellitesActive: {
    fr: "Satellites actifs",
    en: "Active satellites"
  },
  statsSatellitesDebris: {
    fr: "Débris spatiaux suivis (>10cm)",
    en: "Tracked space debris (>10cm)"
  },
  statsStarlink: {
    fr: "Constellation Starlink",
    en: "Starlink constellation"
  },
  statsEarthMoonTitle: {
    fr: "Distance Terre - Lune",
    en: "Earth - Moon Distance"
  },
  statsEarthMoonDesc: {
    fr: "Phase orbitale mensuelle",
    en: "Monthly orbital phase"
  },
  statsHumansInSpace: {
    fr: "Humains en Orbite",
    en: "Humans in Orbit"
  },
  statsHumansCrew: {
    fr: "À bord de l'ISS & Tiangong",
    en: "Aboard ISS & Tiangong"
  },
  statsSolarWind: {
    fr: "Vent Solaire",
    en: "Solar Wind"
  },
  statsSolarWindDesc: {
    fr: "Flux de particules solaires en direction de la Terre",
    en: "Solar particle stream heading towards Earth"
  },
  statsStatusCalm: {
    fr: "Activité géomagnétique calme",
    en: "Quiet geomagnetic activity"
  },
  statsViewDetails: {
    fr: "Voir télémétrie complète",
    en: "View full telemetry"
  },
  statsHideDetails: {
    fr: "Réduire télémétrie",
    en: "Collapse telemetry"
  },

  // Planetary Info Modal
  infoSectionTag: {
    fr: "02 / INFORMATION",
    en: "02 / INFORMATION"
  },
  infoTitle: {
    fr: "FICHES OFFICIELLES DU SYSTÈME SOLAIRE",
    en: "OFFICIAL SOLAR SYSTEM DOSSIERS"
  },
  infoCsaBadge: {
    fr: "Infographies Agence Spatiale Canadienne",
    en: "Canadian Space Agency Infographics"
  },
  planetDefTitle: {
    fr: "Qu'est-ce qu'une planète ? (Définition Fondamentale)",
    en: "What is a Planet? (Fundamental Definition)"
  },
  planetDefText: {
    fr: "« Une planète est un astre suffisamment lourd pour que les forces de sa propre gravité lui donnent une forme sphérique. Il existe deux grands types de planètes : les planètes gazeuses et les planètes telluriques. Les planètes telluriques ressemblent à la Terre : elles sont de petite taille et formées de roches, et contiennent surtout des matières solides comme le fer. Les planètes gazeuses peuvent avoir un noyau rocheux, mais sont surtout composées de grandes quantités de gaz comme l'hydrogène, l'hélium et le méthane. Elles sont beaucoup plus grosses que les planètes rocheuses. On appelle exoplanète toute planète en orbite d'une étoile autre que le Soleil. »",
    en: "« A planet is a celestial body sufficiently massive for its self-gravity to give it a spherical shape. There are two main categories: terrestrial planets and gas giants. Terrestrial planets resemble Earth: they are compact and rocky, containing mostly solids like iron. Gas giants may have a rocky core, but consist mainly of massive envelopes of hydrogen, helium, and methane. They are vastly larger than terrestrial worlds. An exoplanet is any planet orbiting a star other than our Sun. »"
  },
  zoomInfographic: {
    fr: "Agrandir l'infographie",
    en: "Expand Infographic"
  },
  sourceCsa: {
    fr: "Source : Agence spatiale canadienne (ASC / CSA) — Document éducatif officiel",
    en: "Source: Canadian Space Agency (CSA / ASC) — Official Educational Record"
  },
  distanceFromEarth: {
    fr: "Distance Terre :",
    en: "Distance to Earth:"
  },
  wantToExplore: {
    fr: "Envie d'explorer sa surface ?",
    en: "Want to explore its surface?"
  },
  view360Surface: {
    fr: "Vue Surface 360°",
    en: "360° Surface View"
  },
  metricRevolution: {
    fr: "Révolution",
    en: "Revolution"
  },
  metricRotation: {
    fr: "Rotation",
    en: "Rotation"
  },
  metricTemperature: {
    fr: "Température",
    en: "Temperature"
  },
  metricMoons: {
    fr: "Lunes",
    en: "Moons"
  },
  metricMoonsCount: {
    fr: "répertoriée(s)",
    en: "charted"
  },
  metricSizeRatio: {
    fr: "Taille / Terre",
    en: "Size / Earth"
  },
  metricWinds: {
    fr: "Vents",
    en: "Winds"
  },
  keyHighlights: {
    fr: "Points Clés & Découvertes Scientifiques",
    en: "Key Highlights & Scientific Discoveries"
  },
  officialResources: {
    fr: "Ressources Spatiales Officielles",
    en: "Official Space Resources"
  },
  consultOfficialDossier: {
    fr: "Consulter le dossier officiel",
    en: "Explore the official dossier"
  },
  onCsaWebsite: {
    fr: "sur l'ASC / CSA",
    en: "on CSA / ASC"
  },
  learnMore: {
    fr: "En savoir plus",
    en: "Learn More"
  },
  closeLightbox: {
    fr: "Fermer [✕]",
    en: "Close [✕]"
  },
  toggleInfographicEn: {
    fr: "Affiche en Anglais 🇬🇧",
    en: "English Infographic 🇬🇧"
  },
  toggleInfographicFr: {
    fr: "Affiche en Français 🇫🇷",
    en: "French Infographic 🇫🇷"
  },
  typeTerrestrial: {
    fr: "Planète tellurique (rocheuse)",
    en: "Terrestrial (rocky) planet"
  },
  typeGasGiant: {
    fr: "Géante gazeuse",
    en: "Gas giant"
  },
  typeIceGiant: {
    fr: "Géante de glaces",
    en: "Ice giant"
  },
  typeDwarf: {
    fr: "Planète naine",
    en: "Dwarf planet"
  },

  // Astronaut Career Modal
  astroSectionTag: {
    fr: "04 / GUIDE COMPLET",
    en: "04 / COMPLETE GUIDE"
  },
  astroTitle: {
    fr: "LE MÉTIER D'ASTRONAUTE",
    en: "THE ASTRONAUT CAREER"
  },
  astroTabStages: {
    fr: "Formation & Vie ISS",
    en: "Training & ISS Life"
  },
  astroTabCanadians: {
    fr: "Astronautes & Équipes au Sol",
    en: "Astronauts & Ground Teams"
  },
  astroHeroTitle: {
    fr: "L'Aventure Humaine la Plus Exigeante de l'Histoire",
    en: "History's Most Demanding Human Adventure"
  },
  astroPioneersTitle: {
    fr: "Astronautes & Équipes au Sol de Mission Control",
    en: "Astronauts & Ground Mission Control Teams"
  },
  astroPioneersDesc: {
    fr: "Découvrez les astronautes historiques et les ingénieurs, mathématiciennes et directeurs de vol sur Terre qui rendent chaque mission possible.",
    en: "Explore iconic astronauts alongside the Earth-based mathematicians, software engineers, and flight directors who make spaceflight possible."
  },
  astroFlightTimeLabel: {
    fr: "Temps dans l'espace :",
    en: "Time in space:"
  },

  // Planetary Structure Modal
  structSectionTag: {
    fr: "05 / GÉOPHYSIQUE",
    en: "05 / GEOPHYSICS"
  },
  structTitle: {
    fr: "ÉCORCHÉ 3D & COUCHES INTERNES",
    en: "3D CUTAWAY & INTERNAL LAYERS"
  },
  structGeophysicCard: {
    fr: "Fiche Géophysique",
    en: "Geophysical Sheet"
  },
  structRadius: {
    fr: "Rayon :",
    en: "Radius:"
  },
  structCoreTemp: {
    fr: "Température Cœur",
    en: "Core Temp"
  },
  structCorePressure: {
    fr: "Pression Cœur",
    en: "Core Pressure"
  },
  structKeyFeature: {
    fr: "Particularité majeure :",
    en: "Major distinctive feature:"
  },
  structInternalLayers: {
    fr: "Couches Internes",
    en: "Internal Layers"
  },
  structClickInspect: {
    fr: "Cliquez pour inspecter",
    en: "Click to inspect"
  },
  structChemicalComposition: {
    fr: "Composition Chimique :",
    en: "Chemical Composition:"
  },
  structGeophysicRole: {
    fr: "Rôle Géophysique :",
    en: "Geophysical Role:"
  },
  structEstimatedThickness: {
    fr: "Épaisseur estimée :",
    en: "Estimated thickness:"
  },
  structActiveModel: {
    fr: "Modèle 3D Actif",
    en: "Active 3D Model"
  },
  structSelectBody: {
    fr: "Sélectionnez un astre à disséquer",
    en: "Select a celestial body to dissect"
  },

  // Surface Exploration
  surfaceSectionTag: {
    fr: "03 / EXPLORATION 360°",
    en: "03 / 360° EXPLORATION"
  },
  surfaceTitle: {
    fr: "EXPLORATION DE SURFACE EN DIRECT",
    en: "LIVE SURFACE EXPLORATION"
  },
  surfaceSelectWorld: {
    fr: "Sélectionnez un monde :",
    en: "Select a world:"
  },
  surfaceGravity: {
    fr: "Gravité",
    en: "Gravity"
  },
  surfacePressure: {
    fr: "Pression",
    en: "Pressure"
  },
  surfaceSensation: {
    fr: "Sensation physique :",
    en: "Physical sensation:"
  },
  surfaceRoversProbes: {
    fr: "Rovers & Engins Spatiaux",
    en: "Rovers & Spacecraft"
  },
  surfaceStatusActive: {
    fr: "Actif",
    en: "Active"
  },
  surfaceStatusCompleted: {
    fr: "Mission terminée",
    en: "Mission completed"
  },
  surfaceKeyDiscovery: {
    fr: "Découverte clé :",
    en: "Key discovery:"
  },
  surfaceEquipment: {
    fr: "Équipements scientifiques :",
    en: "Scientific equipment:"
  },
  surfaceDistanceTraveled: {
    fr: "Parcours :",
    en: "Distance traveled:"
  },
  surfaceControls: {
    fr: "Commandes de marche :",
    en: "Walking controls:"
  },
  surfaceJump: {
    fr: "Espace : Sauter",
    en: "Space: Jump"
  },
  surfaceMove: {
    fr: "ZQSD / Flèches : Marcher",
    en: "WASD / Arrows: Walk"
  },
  surfaceLook: {
    fr: "Souris : Regarder 360°",
    en: "Mouse: Look 360°"
  },
  surfaceTargetLabel: {
    fr: "Site d'atterrissage :",
    en: "Landing site:"
  },

  // SolarX AI
  solarxSectionTag: {
    fr: "06 / INTELLIGENCE ARTIFICIELLE",
    en: "06 / ARTIFICIAL INTELLIGENCE"
  },
  solarxTitle: {
    fr: "COPILOTE ASTROPHYSIQUE SOLARX",
    en: "SOLARX ASTROPHYSICS COPILOT"
  },
  solarxSubtitle: {
    fr: "Posez vos questions scientifiques en temps réel",
    en: "Ask your scientific questions in real time"
  },
  solarxWelcome: {
    fr: "Bonjour et bienvenue à l'Observatoire Universelle Astro-Ma ! Je suis SolarX AI, votre copilote astrophysique. Posez-moi vos questions sur le Système Solaire, les 8 planètes, les lunes, les rovers, l'Agence Spatiale Canadienne ou le fonctionnement de l'observatoire 3D.",
    en: "Hello and welcome to the Astro-Ma Universal Observatory! I am SolarX AI, your astrophysics copilot. Ask me anything about the Solar System, the 8 planets, moons, rovers, the Canadian Space Agency, or the 3D observatory."
  },
  solarxInputPlaceholder: {
    fr: "Posez votre question à SolarX AI (ex: Pourquoi Vénus est si brûlante ?)...",
    en: "Ask SolarX AI a question (e.g. Why is Venus so hot?)..."
  },
  solarxSend: {
    fr: "Envoyer",
    en: "Send"
  },
  solarxResetChat: {
    fr: "Nouvelle conversation",
    en: "New conversation"
  },
  solarxDisclaimer: {
    fr: "SolarX AI utilise les données vérifiées de l'ASC, de la NASA et des éphémérides JPL.",
    en: "SolarX AI uses verified data from CSA, NASA, and JPL ephemerides."
  },
  solarxNetworkError: {
    fr: "Nos télescopes subissent une légère perturbation magnétique. N'hésitez pas à reposer votre question ou à explorer directement les fiches d'information !",
    en: "Our telescope array is experiencing a slight magnetic disturbance. Please retry your question or explore the planetary dossiers directly!"
  },

  // Voice Synthesis / Synthèse Vocale
  voiceNarration: {
    fr: "Synthèse vocale d'observation",
    en: "Observation Voice Narration"
  },
  playNarration: {
    fr: "Écouter la fiche",
    en: "Listen to dossier"
  },
  pauseNarration: {
    fr: "Mettre en pause",
    en: "Pause narration"
  },
  resumeNarration: {
    fr: "Reprendre",
    en: "Resume"
  },
  stopNarration: {
    fr: "Arrêter",
    en: "Stop"
  },
  voiceSpeaking: {
    fr: "Lecture vocale en cours...",
    en: "Narrating aloud..."
  },
  voicePaused: {
    fr: "Lecture en pause",
    en: "Narration paused"
  },
  readLogAloud: {
    fr: "Écouter l'entrée",
    en: "Listen to entry"
  },
  readLogAloudShort: {
    fr: "Écouter",
    en: "Listen"
  },
  voiceSpeed: {
    fr: "Vitesse vocale",
    en: "Voice speed"
  },
  voiceObservationGuide: {
    fr: "Assistance audio hands-free pour observation nocturne",
    en: "Hands-free audio assistance for night observation"
  },
};

export function getTranslation(key: string, lang: Language): string {
  const item = TRANSLATIONS[key];
  if (!item) return key;
  return item[lang] || item['fr'] || key;
}

export function formatLocalizedNumber(num: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(num);
}

