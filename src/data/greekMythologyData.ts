import {
  GreekMythologyEntry,
  MythologyFolderId,
  MythologyFolderMeta,
  MythologyGroup,
  MYTHOLOGY_FOLDERS,
} from './greekMythologyTypes';
import { MYTHOLOGY_CONSTELLATIONS_AND_ZODIAC } from './greekMythologyConstellations';
import { MYTHOLOGY_MOONS_DWARFS_AND_PHENOMENA } from './greekMythologyMoonsAndCosmos';

export type { MythologyGroup, MythologyFolderId, MythologyFolderMeta, GreekMythologyEntry };
export { MYTHOLOGY_FOLDERS };

const CORE_MYTHOLOGY_ENTRIES: GreekMythologyEntry[] = [
  {
    id: 'sun',
    folder: 'planets',
    group: 'luminary',
    orderLabel: '00 · Étoile centrale',
    celestialNameFr: 'Le Soleil',
    celestialNameEn: 'The Sun',
    greekNameFr: 'Hélios (puis Apollon)',
    greekNameEn: 'Helios (later Apollo)',
    romanNameFr: 'Sol (et Apollon)',
    romanNameEn: 'Sol (and Apollo)',
    titleRoleFr: 'Titan du char solaire, dieu de la lumière et des arts',
    titleRoleEn: 'Titan of the solar chariot, god of light and arts',
    symbol: '☉',
    accentHex: '#f59e0b',
    greekOriginWord: 'Ἥλιος (Hēlios)',
    whyThisNameFr:
      'Pour les Grecs anciens, la traversée régulière du Soleil d’est en ouest chaque jour évoquait un char de feu tiré par quatre coursiers immortels.',
    whyThisNameEn:
      'To ancient Greeks, the Sun’s steady daily crossing from east to west evoked a blazing chariot pulled by four immortal steeds.',
    mythStoryFr:
      'Chaque matin, le Titan Hélios quittait son palais d’or à l’orient sur son quadrige enflammé pour illuminer la Terre avant de plonger dans le fleuve Océan le soir venu. Son fils Phaéton tenta un jour de conduire le char solaire, mais il perdit le contrôle des chevaux et manqua d’incendier la Terre, obligeant Zeus à l’arrêter d’un éclair. Plus tard, le culte solaire fusionna progressivement avec Apollon, dieu de la lumière, de la musique et de la prophétie.',
    mythStoryEn:
      'Every morning, Titan Helios left his golden eastern palace in a fiery chariot to light Earth before descending into Oceanus at dusk. His son Phaethon once tried to steer the chariot, lost control, and nearly scorched Earth until Zeus halted him with a thunderbolt. Over time, solar symbolism merged with Apollo, god of light, music, and prophecy.',
    astronomyFactFr:
      'Le Soleil concentre 99,86 % de toute la masse du Système solaire. C’est une étoile naine jaune de 1,39 million de km de diamètre dont le cœur atteint 15 millions de degrés.',
    astronomyFactEn:
      'The Sun holds 99.86% of the entire Solar System’s mass. It is a yellow dwarf star 1.39 million km wide whose core reaches 15 million degrees.',
    associatedMoonsFr: ['Aucune lune — mais 8 planètes gravitent autour de lui'],
    associatedMoonsEn: ['No moons — 8 planets orbit around it'],
    funFactFr:
      'Le mot français « hélium » vient directement d’Hélios, car ce gaz a été détecté dans le spectre du Soleil en 1868 avant même d’être découvert sur Terre !',
    funFactEn:
      'The element "helium" is named directly after Helios because it was detected in the Sun’s spectrum in 1868 before being found on Earth!',
  },
  {
    id: 'mercury',
    folder: 'planets',
    group: 'terrestrial',
    orderLabel: '01 · Planète tellurique',
    celestialNameFr: 'Mercure',
    celestialNameEn: 'Mercury',
    greekNameFr: 'Hermès',
    greekNameEn: 'Hermes',
    romanNameFr: 'Mercure (Mercurius)',
    romanNameEn: 'Mercury (Mercurius)',
    titleRoleFr: 'Messager ailé des dieux, dieu des voyageurs, des bergers et des voleurs',
    titleRoleEn: 'Winged messenger of the gods, patron of travelers, shepherds, and thieves',
    symbol: '☿',
    accentHex: '#94a3b8',
    greekOriginWord: 'Ἑρμῆς (Hermēs)',
    whyThisNameFr:
      'Mercure est la planète la plus proche du Soleil et celle qui se déplace le plus vite dans le ciel nocturne. Sa course fulgurante rappelait aux Anciens Hermès, chaussé de ses sandales ailées.',
    whyThisNameEn:
      'Mercury is closest to the Sun and moves fastest across our sky. Its rapid path reminded the ancients of Hermes rushing on winged sandals.',
    mythStoryFr:
      'Mercure est la planète la plus proche du Soleil, mais saviez-vous que son nom est inspiré d’un dieu romain lui-même inspiré du dieu grec Hermès ? Fils de Zeus et de la nymphe Maïa, Hermès est le dieu des voyageurs, du commerce, des bergers — et aussi surnommé le « dieu des voleurs ». Il doit ce titre à un exploit légendaire : alors qu’il était encore bébé dans son berceau, il échappa à la vigilance de sa mère, courut jusqu’en Piérie et vola le troupeau sacré de son demi-frère Apollon ! Pour effacer ses traces, il fit marcher les bêtes à reculons et fabriqua avec une carapace de tortue la toute première lyre. Séduit par la beauté de la musique, Apollon lui pardonna et lui offrit son célèbre caducée d’or.',
    mythStoryEn:
      'Mercury is the closest planet to the Sun, and its Roman name comes directly from the Greek god Hermes. Son of Zeus and the nymph Maia, Hermes is the god of travelers, commerce, shepherds — and playfully known as the god of thieves. As an infant, he slipped out of his cradle while his mother slept and stole the sacred herd of his half-brother Apollo! To hide their tracks, he walked the cattle backward and crafted the very first lyre from a tortoise shell. Enchanted by the instrument’s music, Apollo forgave Hermes and gifted him the golden caduceus.',
    astronomyFactFr:
      'Mercure boucle une orbite autour du Soleil en seulement 88 jours terrestres à une vitesse moyenne de 47,4 km/s (près de 170 000 km/h). Sans atmosphère épaisse, ses températures passent de -180 °C la nuit à +430 °C le jour.',
    astronomyFactEn:
      'Mercury completes one orbit around the Sun in just 88 Earth days at an average speed of 47.4 km/s. Without a thick atmosphere, temperatures swing from -180 °C at night to +430 °C by day.',
    associatedMoonsFr: ['Aucune lune naturelle'],
    associatedMoonsEn: ['No natural moons'],
    funFactFr:
      'Les Grecs pensaient au départ que Mercure était deux astres distincts : « Apollon » quand elle brillait le matin, et « Hermès » quand elle apparaissait le soir.',
    funFactEn:
      'Early Greeks once thought Mercury was two separate objects: "Apollo" when shining at dawn and "Hermes" when appearing at dusk.',
  },
  {
    id: 'venus',
    folder: 'planets',
    group: 'terrestrial',
    orderLabel: '02 · Planète tellurique',
    celestialNameFr: 'Vénus',
    celestialNameEn: 'Venus',
    greekNameFr: 'Aphrodite',
    greekNameEn: 'Aphrodite',
    romanNameFr: 'Vénus',
    romanNameEn: 'Venus',
    titleRoleFr: 'Déesse de la beauté, de l’amour et de la lumière matinale',
    titleRoleEn: 'Goddess of beauty, love, and morning radiance',
    symbol: '♀',
    accentHex: '#fbbf24',
    greekOriginWord: 'Ἀφροδίτη (Aphrodítē)',
    whyThisNameFr:
      'Après le Soleil et la Lune, Vénus est l’astre le plus éclatant du ciel. Sa splendeur pure a naturellement conduit Grecs et Romains à l’associer à la déesse de la beauté.',
    whyThisNameEn:
      'After the Sun and Moon, Venus is the brightest object in our sky, naturally inspiring Greeks and Romans to name it after the goddess of beauty.',
    mythStoryFr:
      'Selon le poète Hésiode, Aphrodite naquit de l’écume blanche de la mer près de Chypre (d’où son nom, dérivé d’« aphros », écume). Son apparition dans le ciel semblait si envoûtante que les Grecs la surnommaient « Phosphoros » (la porteuse de lumière) à l’aube et « Hespéros » au crépuscule, avant que Pythagore ne comprenne qu’il s’agissait d’une seule et même planète.',
    mythStoryEn:
      'According to Hesiod, Aphrodite was born from white sea foam near Cyprus ("aphros" meaning foam). So dazzling was her glow that Greeks called her "Phosphoros" (light-bringer) at dawn and "Hesperos" at dusk, until Pythagoras realized both were the same planet.',
    astronomyFactFr:
      'Sous sa beauté apparente se cache l’enfer thermique du Système solaire : un effet de serre emballé maintient sa surface à 465 °C sous 92 bars de pression, et elle tourne en sens rétrograde.',
    astronomyFactEn:
      'Beneath its serene glow lies the Solar System’s hottest surface: a runaway greenhouse effect traps heat at 465 °C under 92 bars of pressure, and Venus spins backward.',
    associatedMoonsFr: ['Aucune lune naturelle'],
    associatedMoonsEn: ['No natural moons'],
    funFactFr:
      'En hommage à Aphrodite/Vénus, presque tous les reliefs de Vénus (cratères, montagnes, plateaux) portent des noms de femmes célèbres ou de déesses mythologiques.',
    funFactEn:
      'In honor of Aphrodite/Venus, nearly every geological feature on Venus is named after famous women or mythological goddesses.',
  },
  {
    id: 'earth',
    folder: 'planets',
    group: 'terrestrial',
    orderLabel: '03 · Planète tellurique',
    celestialNameFr: 'La Terre',
    celestialNameEn: 'Earth',
    greekNameFr: 'Gaïa',
    greekNameEn: 'Gaia',
    romanNameFr: 'Tellus / Terra Mater',
    romanNameEn: 'Tellus / Terra Mater',
    titleRoleFr: 'Déesse primordiale, Terre-Mère de tous les dieux et du vivant',
    titleRoleEn: 'Primordial goddess, Mother Earth of all life and titans',
    symbol: '⊕',
    accentHex: '#38bdf8',
    greekOriginWord: 'Γαῖα (Gaĩa)',
    whyThisNameFr:
      'Contrairement aux autres planètes, le nom « Terre » ne vient pas d’un dieu de l’Olympe mais de la déesse romaine Terra (équivalente de la grecque Gaïa), qui désignait simplement le sol fertile.',
    whyThisNameEn:
      'Unlike the other planets, Earth’s name derives from Terra/Gaia — the primordial goddess symbolizing fertile ground and living nature.',
    mythStoryFr:
      'Dans la cosmogonie grecque racontée par Hésiode, après le Chaos originel surgit Gaïa, la Terre nourricière au vaste sein. À elle seule, elle engendra Ouranos (le ciel étoilé), les hautes montagnes et Pontos (la mer). De son union avec Ouranos naquirent les Titans, puis les grands dieux de l’Olympe. Gaïa protégeait toujours ses enfants, allant jusqu’à cacher le jeune Zeus en Crète pour le soustraire à la colère de Cronos.',
    mythStoryEn:
      'In Greek cosmogony, Gaia emerged right after primordial Chaos as the vast, nurturing Earth. She brought forth Uranus (the starry sky), the mountains, and Pontus (the sea). With Uranus she bore the Titans, ancestors of the Olympians, and she famously hid young Zeus in Crete to save him from Cronus.',
    astronomyFactFr:
      'La Terre est la seule planète connue à abriter la vie, des océans liquides stables en surface et une tectonique des plaques active, protégée par un puissant champ magnétique.',
    astronomyFactEn:
      'Earth is the only known world hosting life, stable liquid oceans, and active plate tectonics, shielded by a strong magnetic dipole.',
    associatedMoonsFr: ['La Lune (Séléné / Artémis)'],
    associatedMoonsEn: ['The Moon (Selene / Artemis)'],
    funFactFr:
      'Les mots « géographie », « géologie » et « géométrie » viennent tous du grec « Gê / Gaïa », la Terre.',
    funFactEn:
      'Words like "geography", "geology", and "geometry" all descend from the Greek root "Gē / Gaia".',
  },
  {
    id: 'moon',
    folder: 'planets',
    group: 'luminary',
    orderLabel: '03b · Satellite naturel',
    celestialNameFr: 'La Lune',
    celestialNameEn: 'The Moon',
    greekNameFr: 'Séléné (et Artémis)',
    greekNameEn: 'Selene (and Artemis)',
    romanNameFr: 'Luna (et Diane)',
    romanNameEn: 'Luna (and Diana)',
    titleRoleFr: 'Déesse titanide de l’astre nocturne et gardienne des marées',
    titleRoleEn: 'Moon Titaness and nocturnal guardian of tides',
    symbol: '☽',
    accentHex: '#cbd5e1',
    greekOriginWord: 'Σελήνη (Selḗnē)',
    whyThisNameFr:
      'Séléné signifie « éclat, splendeur » en grec ancien. Son cycle de 29,5 jours régissait les calendriers antiques, les récoltes et la navigation nocturne.',
    whyThisNameEn:
      'Selene means "brightness" in ancient Greek. Her 29.5-day cycle governed ancient calendars, harvests, and night navigation.',
    mythStoryFr:
      'Sœur d’Hélios et d’Éos (l’Aurore), Séléné parcourait la nuit sur un char d’argent tiré par deux chevaux blancs étincelants, un croissant lumineux couronnant son front. La légende raconte qu’elle tomba éperdument amoureuse du berger Endymion et demanda à Zeus de lui accorder le sommeil éternel afin qu’il demeure jeune à jamais et qu’elle puisse lui rendre visite chaque nuit. Plus tard, elle fut associée à la déesse chasseresse Artémis.',
    mythStoryEn:
      'Sister of Helios and Eos (Dawn), Selene glided through the night sky in a silver chariot drawn by two white horses, wearing a crescent crown. Myth tells that she fell in love with the shepherd Endymion and asked Zeus to grant him eternal sleep so she could visit him forever. Later, she became linked with Artemis, goddess of the hunt.',
    astronomyFactFr:
      'La Lune s’éloigne de la Terre d’environ 3,8 cm par an. Son attraction gravitationnelle est la principale responsable des marées océaniques terrestres.',
    astronomyFactEn:
      'The Moon recedes from Earth by about 3.8 cm every year, and its gravity drives Earth’s primary ocean tides.',
    associatedMoonsFr: ['Aucune lune — mais c’est le seul astre visité par l’être humain (Apollo)'],
    associatedMoonsEn: ['Only celestial body beyond Earth walked on by humans (Apollo)'],
    funFactFr:
      'Le programme lunaire actuel de la NASA s’appelle « Artemis » en hommage direct à la sœur jumelle d’Apollon (dont le nom a baptisé Apollo 11) !',
    funFactEn:
      'NASA’s current lunar return program is named "Artemis" — directly honoring the twin sister of Apollo!',
  },
  {
    id: 'mars',
    folder: 'planets',
    group: 'terrestrial',
    orderLabel: '04 · Planète tellurique',
    celestialNameFr: 'Mars',
    celestialNameEn: 'Mars',
    greekNameFr: 'Arès',
    greekNameEn: 'Ares',
    romanNameFr: 'Mars',
    romanNameEn: 'Mars',
    titleRoleFr: 'Dieu impétueux de la guerre, du courage et de la bataille',
    titleRoleEn: 'God of war, courage, and the battlefield',
    symbol: '♂',
    accentHex: '#ef4444',
    greekOriginWord: 'Ἄρης (Árēs)',
    whyThisNameFr:
      'La teinte rouge-rouille intense de Mars (due à l’oxyde de fer dans ses poussières) évoquait immédiatement le sang des combats et les flammes des batailles aux astronomes antiques.',
    whyThisNameEn:
      'Mars’s vivid rust-red hue (caused by iron oxide dust) immediately reminded ancient sky-watchers of battlefields and fire.',
    mythStoryFr:
      'Fils de Zeus et d’Héra, le dieu grec Arès personnifiait la fougue brutale du combat, redouté même des autres Olympiens. Quand il se rendait sur le champ de bataille, il était toujours escorté par ses deux fils jumeaux nés d’Aphrodite : Phobos (la Peur panique) et Déimos (la Terreur). Lorsque l’astronome Asaph Hall découvrit les deux lunes de Mars en 1877, il leur donna tout naturellement ces deux noms mythologiques !',
    mythStoryEn:
      'Son of Zeus and Hera, Greek god Ares embodied the fierce fury of combat. Whenever he rode into battle, he was accompanied by his twin sons born of Aphrodite: Phobos (Panic/Fear) and Deimos (Terror). When astronomer Asaph Hall discovered Mars’s two moons in 1877, he naturally named them after these mythological companions!',
    astronomyFactFr:
      'Mars abrite le plus grand volcan du Système solaire, Olympus Mons (26 km de haut), et le gigantesque canyon Valles Marineris, long de 4 000 km.',
    astronomyFactEn:
      'Mars hosts the tallest volcano in the Solar System, Olympus Mons (26 km high), and the vast Valles Marineris canyon (4,000 km long).',
    associatedMoonsFr: ['Phobos (la Peur)', 'Déimos (la Terreur)'],
    associatedMoonsEn: ['Phobos (Fear)', 'Deimos (Terror)'],
    funFactFr:
      'Chez les Romains, Mars était bien plus respecté qu’Arès chez les Grecs : il était aussi le protecteur des récoltes printanières et le père légendaire de Romulus et Rémus.',
    funFactEn:
      'Romans revered Mars far more than Greeks respected Ares, honoring him as protector of spring harvests and father of Romulus and Remus.',
  },
  {
    id: 'ceres',
    folder: 'dwarfs-asteroids',
    group: 'dwarf-cosmos',
    orderLabel: '04b · Planète naine (ceinture d’astéroïdes)',
    celestialNameFr: 'Cérès',
    celestialNameEn: 'Ceres',
    greekNameFr: 'Déméter',
    greekNameEn: 'Demeter',
    romanNameFr: 'Cérès',
    romanNameEn: 'Ceres',
    titleRoleFr: 'Déesse des moissons, de la fertilité et du cycle des saisons',
    titleRoleEn: 'Goddess of harvests, fertility, and the seasons',
    symbol: '⚳',
    accentHex: '#a3e635',
    greekOriginWord: 'Δημήτηρ (Dēmḗtēr)',
    whyThisNameFr:
      'Découverte en 1801 par l’astronome italien Giuseppe Piazzi depuis la Sicile, île consacrée à la déesse des moissons Cérès (Déméter), la planète naine fut baptisée en son honneur.',
    whyThisNameEn:
      'Discovered in 1801 from Sicily — an island sacred to the harvest goddess Ceres (Demeter) — the dwarf planet was named after her.',
    mythStoryFr:
      'Dans la mythologie grecque, Déméter donnait les récoltes et la fertilité à la terre. Lorsque sa fille Perséphone fut enlevée par Hadès dans les Enfers, la déesse plongea dans le chagrin et fit cesser toute végétation. Zeus négocia un partage : Perséphone passerait une partie de l’année avec Hadès (donnant l’automne et l’hiver) et reviendrait près de sa mère au printemps, ramenant les fleurs et les moissons.',
    mythStoryEn:
      'In Greek myth, Demeter blessed Earth with grain and abundance. When her daughter Persephone was abducted by Hades, grief caused Demeter to halt all growth. Zeus arranged a compromise: Persephone spends part of the year in the Underworld (autumn and winter) and returns to her mother in spring, renewing life.',
    astronomyFactFr:
      'Cérès est le plus gros objet de la ceinture principale d’astéroïdes entre Mars et Jupiter (940 km de diamètre) et recèle probablement de la saumure souterraine.',
    astronomyFactEn:
      'Ceres is the largest body in the main asteroid belt (940 km across) and shows signs of subsurface salty water reservoirs.',
    associatedMoonsFr: ['Aucune lune naturelle'],
    associatedMoonsEn: ['No natural moons'],
    funFactFr:
      'Le mot « céréale » (blé, maïs, riz) provient directement du nom romain Cérès.',
    funFactEn:
      'The English and French word "cereal" derives directly from the Roman goddess Ceres.',
  },
  {
    id: 'jupiter',
    folder: 'planets',
    group: 'giant',
    orderLabel: '05 · Géante gazeuse',
    celestialNameFr: 'Jupiter',
    celestialNameEn: 'Jupiter',
    greekNameFr: 'Zeus',
    greekNameEn: 'Zeus',
    romanNameFr: 'Jupiter (Jovis)',
    romanNameEn: 'Jupiter (Jovis)',
    titleRoleFr: 'Roi des dieux de l’Olympe, maître du ciel et de la foudre',
    titleRoleEn: 'King of the Olympian gods, master of sky and thunder',
    symbol: '♃',
    accentHex: '#f97316',
    greekOriginWord: 'Ζεύς (Zeús)',
    whyThisNameFr:
      'Plus vaste planète de tout le Système solaire et d’une majesté lumineuse imperturbable dans le ciel, elle ne pouvait porter d’autre nom que celui du souverain suprême des dieux.',
    whyThisNameEn:
      'As the largest planet of the Solar System moving majestically through the stars, it could only be named after the supreme king of gods.',
    mythStoryFr:
      'Zeus renversa son père Cronos pour régner depuis le mont Olympe avec son sceptre et ses éclairs forgés par les Cyclopes. Son tempérament légendaire se lit jusque dans la banlieue orbitale de Jupiter : ses quatre plus grandes lunes — découvertes par Galilée en 1610 — s’appellent Io, Europe, Ganymède et Callisto, toutes liées à des personnages enlevés ou transformés par Zeus ! Ainsi, la nymphe Io fut changée en génisse blanche, Europe fut emportée en Crète par un taureau blanc, et Ganymède fut élevé sur l’Olympe pour devenir l’échanson des dieux.',
    mythStoryEn:
      'Zeus overthrew his father Cronus to rule from Mount Olympus with thunderbolts forged by the Cyclopes. His famous myths literally orbit the planet Jupiter: the four large Galilean moons discovered in 1610 — Io, Europa, Ganymede, and Callisto — are named after mortals transformed or carried away by Zeus.',
    astronomyFactFr:
      'Jupiter est 11 fois plus large et 318 fois plus massive que la Terre. Elle tourne sur elle-même en moins de 10 heures et abrite la Grande Tache Rouge, un anticyclone géant vieux de plusieurs siècles.',
    astronomyFactEn:
      'Jupiter is 11 times wider and 318 times more massive than Earth. It spins in under 10 hours and hosts the Great Red Spot, a centuries-old giant storm.',
    associatedMoonsFr: ['Io (prêtresse)', 'Europe (princesse phénicienne)', 'Ganymède (échanson)', 'Callisto (nymphe changée en ourse)'],
    associatedMoonsEn: ['Io (priestess)', 'Europa (princess)', 'Ganymede (cupbearer)', 'Callisto (nymph)'],
    funFactFr:
      'La sonde spatiale de la NASA envoyée étudier Jupiter a été malicieusement baptisée « Juno » (Héra, l’épouse jalouse de Zeus), chargée de « percer les nuages » pour découvrir ce que Jupiter cachait !',
    funFactEn:
      'NASA cleverly named its Jupiter orbiter "Juno" (the Roman name of Hera, Zeus’s wife), sent to peer through Jupiter’s clouds and uncover what the god was hiding!',
  },
  {
    id: 'saturn',
    folder: 'planets',
    group: 'giant',
    orderLabel: '06 · Géante gazeuse',
    celestialNameFr: 'Saturne',
    celestialNameEn: 'Saturn',
    greekNameFr: 'Cronos',
    greekNameEn: 'Cronus',
    romanNameFr: 'Saturne',
    romanNameEn: 'Saturn',
    titleRoleFr: 'Roi des Titans, seigneur du temps long et de l’âge d’or',
    titleRoleEn: 'King of the Titans, lord of deep time and the golden age',
    symbol: '♄',
    accentHex: '#eab308',
    greekOriginWord: 'Κρόνος (Krónos)',
    whyThisNameFr:
      'À l’œil nu, Saturne était la planète la plus lente et la plus éloignée connue des Anciens (près de 30 ans pour faire le tour du ciel). Sa lenteur évoquait le vieux Titan Cronos et le passage implacable du temps.',
    whyThisNameEn:
      'Saturn was the slowest and most distant planet visible to the naked eye (nearly 30 years per orbit), evoking the ancient Titan Cronus and the slow march of time.',
    mythStoryFr:
      'Chef des Titans, Cronos (assimilé à Chronos, le temps) renversa son père Ouranos à l’aide d’une faucille. Mais craignant une prophétie annonçant que l’un de ses enfants le détrônerait à son tour, il les dévorait dès leur naissance ! Seul Zeus fut sauvé par sa mère Rhéa, qui tendit au Titan une pierre emmaillotée à la place du bébé. Devenu adulte, Zeus força Cronos à recracher ses frères et sœurs (Poséidon, Hadès, Héra, Déméter et Hestia) et l’emprisonna dans le Tartare.',
    mythStoryEn:
      'Leader of the Titans, Cronus overthrew his father Uranus with a sickle. Fearing a prophecy that his own child would usurp him, he swallowed his children at birth. Only Zeus was saved by his mother Rhea, who wrapped a stone in swaddling clothes instead. Grown up, Zeus forced Cronus to release his siblings and defeated the Titans.',
    astronomyFactFr:
      'Saturne possède les anneaux les plus spectaculaires du Système solaire (282 000 km de diamètre composés à 99 % de glace d’eau) et détient le record avec 274 lunes confirmées.',
    astronomyFactEn:
      'Saturn boasts the most spectacular rings in the Solar System (282,000 km wide, 99% water ice) and holds the record with 274 confirmed moons.',
    associatedMoonsFr: ['Titan (les géants primordiaux)', 'Rhéa (épouse de Cronos)', 'Encelade (géant)', 'Mimas', 'Japet'],
    associatedMoonsEn: ['Titan (elder gods)', 'Rhea (wife of Cronus)', 'Enceladus (giant)', 'Mimas', 'Iapetus'],
    funFactFr:
      'À Rome, les Saturnales (fêtes en l’honneur de Saturne en décembre) étaient un grand moment de joie où les rôles sociaux s’inversaient temporairement.',
    funFactEn:
      'In Rome, December’s Saturnalia honored Saturn with days of feasting and joyful role-reversal.',
  },
  {
    id: 'uranus',
    folder: 'planets',
    group: 'giant',
    orderLabel: '07 · Géante de glaces',
    celestialNameFr: 'Uranus',
    celestialNameEn: 'Uranus',
    greekNameFr: 'Ouranos',
    greekNameEn: 'Uranus / Ouranos',
    romanNameFr: 'Caelus (mais le nom grec fut conservé)',
    romanNameEn: 'Caelus (Greek name kept)',
    titleRoleFr: 'Dieu primordial du Ciel étoilé, père des Titans',
    titleRoleEn: 'Primordial god of the starry Sky, father of the Titans',
    symbol: '♅',
    accentHex: '#22d3ee',
    greekOriginWord: 'Οὐρανός (Ouranós)',
    whyThisNameFr:
      'Première planète découverte au télescope (par William Herschel en 1781), Uranus est la seule planète à porter directement un nom grec latinisé plutôt qu’un nom romain (Caelus).',
    whyThisNameEn:
      'The first planet discovered by telescope (William Herschel, 1781), Uranus is the only planet named after a Greek rather than a Roman deity (Caelus).',
    mythStoryFr:
      'Dans la théogonie grecque, Ouranos incarnait la voûte céleste elle-même, unissant chaque nuit sa sphère étoilée à Gaïa (la Terre). Comme il craignait la puissance de certains de ses enfants (les Cyclopes et les Géants aux cent bras), il les retenait enfermés dans les profondeurs de la Terre. Gaïa façonna alors une faucille en silex et confia à son fils Cronos la mission de séparer le Ciel de la Terre, donnant naissance au cycle des générations olympiennes.',
    mythStoryEn:
      'In Greek myth, Ouranos embodied the vault of heaven itself, arching over Gaia (Earth). Fearing the strength of his children, he hid them deep inside Earth until Gaia forged a flint sickle and urged Cronus to separate sky from earth.',
    astronomyFactFr:
      'Uranus est inclinée à 98° sur son orbite : elle semble « rouler » sur le côté autour du Soleil ! Chaque pôle connaît ainsi 42 ans de lumière continue suivis de 42 ans de nuit polaire.',
    astronomyFactEn:
      'Uranus is tilted 98° on its side, rolling around the Sun so each pole experiences 42 years of continuous sunlight followed by 42 years of night.',
    associatedMoonsFr: ['Titania, Obéron, Ariel, Umbriel, Miranda (hommage à Shakespeare & Pope)'],
    associatedMoonsEn: ['Titania, Oberon, Ariel, Umbriel, Miranda (Shakespeare & Pope characters)'],
    funFactFr:
      'Uranus possède un record insolite : ses 28 lunes ne portent pas des noms grecs, mais des noms de personnages de pièces de William Shakespeare et de poèmes d’Alexander Pope !',
    funFactEn:
      'Uranus breaks mythological tradition: its 28 moons are named after characters from Shakespeare plays and Alexander Pope poetry.',
  },
  {
    id: 'neptune',
    folder: 'planets',
    group: 'giant',
    orderLabel: '08 · Géante de glaces',
    celestialNameFr: 'Neptune',
    celestialNameEn: 'Neptune',
    greekNameFr: 'Poséidon',
    greekNameEn: 'Poseidon',
    romanNameFr: 'Neptune',
    romanNameEn: 'Neptune',
    titleRoleFr: 'Dieu des océans, des tempêtes et des tremblements de terre',
    titleRoleEn: 'God of the oceans, storms, and earthquakes',
    symbol: '♆',
    accentHex: '#3b82f6',
    greekOriginWord: 'Ποσειδῶν (Poseidôn)',
    whyThisNameFr:
      'Lorsque les astronomes découvrirent sa splendide teinte bleu profond en 1846 grâce aux calculs mathématiques d’Urbain Le Verrier, le dieu des mers s’imposa immédiatement.',
    whyThisNameEn:
      'When astronomers spotted its deep azure-blue glow in 1846 following mathematical predictions, naming it after the god of the sea was irresistible.',
    mythStoryFr:
      'Frère de Zeus et d’Hadès, Poséidon régnait sur les abysses océaniques depuis son palais sous-marin de cristal, armé de son célèbre trident capable de déchaîner des raz-de-marée ou de fendre les montagnes. Il était aussi vénéré comme le créateur du cheval. Sur Neptune, sa cour mythologique est parfaitement respectée : sa plus grande lune se nomme Triton, fils de Poséidon qui soufflait dans une conque marine pour calmer les flots.',
    mythStoryEn:
      'Brother of Zeus and Hades, Poseidon ruled the ocean depths with a trident able to unleash tempests and split mountains. Around Neptune, the marine mythology continues: its largest moon is Triton, son of Poseidon who blew a conch shell to calm raging seas.',
    astronomyFactFr:
      'Bien qu’éloignée de 4,5 milliards de km du Soleil, Neptune génère les vents les plus violents du Système solaire, atteignant 2 100 km/h — plus rapides que le son !',
    astronomyFactEn:
      'Though 4.5 billion km from the Sun, Neptune drives the fastest winds in the Solar System, exceeding 2,100 km/h — supersonic gusts.',
    associatedMoonsFr: ['Triton (fils de Poséidon)', 'Néréide (nymphes marines)', 'Protée (dieu marin)'],
    associatedMoonsEn: ['Triton (son of Poseidon)', 'Nereid (sea nymphs)', 'Proteus (sea god)'],
    funFactFr:
      'La lune Triton tourne dans le sens inverse de la rotation de Neptune, preuve qu’elle a été capturée dans la ceinture de Kuiper par la gravité du « dieu des mers » !',
    funFactEn:
      'Triton orbits backward relative to Neptune’s spin, proving it was captured from the Kuiper Belt by Neptune’s gravity.',
  },
  {
    id: 'pluto',
    folder: 'dwarfs-asteroids',
    group: 'dwarf-cosmos',
    orderLabel: '09 · Planète naine (Kuiper)',
    celestialNameFr: 'Pluton',
    celestialNameEn: 'Pluto',
    greekNameFr: 'Hadès (et Plouton)',
    greekNameEn: 'Hades (and Plouton)',
    romanNameFr: 'Pluton',
    romanNameEn: 'Pluto',
    titleRoleFr: 'Souverain du monde souterrain et des richesses enfouies',
    titleRoleEn: 'Ruler of the underworld and hidden earthly wealth',
    symbol: '♇',
    accentHex: '#c084fc',
    greekOriginWord: 'Πλούτων (Ploútōn)',
    whyThisNameFr:
      'Errant dans les ténèbres glacées bien au-delà de Neptune, cette planète naine évoquait le royaume invisible et obscur d’Hadès. C’est une fillette anglaise de 11 ans, Venetia Burney, qui proposa le nom « Pluton » en 1930.',
    whyThisNameEn:
      'Orbiting in icy darkness far beyond Neptune, it recalled the shadowed realm of Hades. Eleven-year-old Venetia Burney suggested the name "Pluto" in 1930.',
    mythStoryFr:
      'Lors du partage du monde après la victoire sur les Titans, Hadès reçut le royaume souterrain des ombres. Les Grecs le surnommaient souvent « Plouton » (le Riche) par euphémisme respectueux, car les métaux précieux et les semences reposent sous la terre. Pour atteindre son royaume, les âmes devaient traverser le fleuve Styx sur la barque du passeur Charon — exactement le nom donné à la grande lune qui accompagne Pluton dans une danse orbitale étroite.',
    mythStoryEn:
      'When the cosmos was divided after the Titans fell, Hades drew the underworld. Greeks often called him "Plouton" (the Wealthy) out of respect, since minerals and seeds lie underground. To enter his realm, souls crossed the river Styx aboard the ferryman Charon’s boat — the very name given to Pluto’s largest moon.',
    astronomyFactFr:
      'Pluton abrite un immense glacier d’azote en forme de cœur (Tombaugh Regio) et forme un système binaire avec sa lune Charon, deux fois moins grande qu’elle.',
    astronomyFactEn:
      'Pluto features a giant heart-shaped nitrogen glacier (Tombaugh Regio) and orbits a shared center of mass with its oversized moon Charon.',
    associatedMoonsFr: ['Charon (passeur du Styx)', 'Styx', 'Nix (la Nuit)', 'Kerbéros (Cerbère)', 'Hydre'],
    associatedMoonsEn: ['Charon (ferryman)', 'Styx', 'Nix (Night)', 'Kerberos', 'Hydra'],
    funFactFr:
      'Le nom « Pluton » commençait par les initiales P et L de Percival Lowell, l’astronome américain qui avait lancé la recherche de cette neuvième planète.',
    funFactEn:
      'The first two letters "P-L" of Pluto also honor Percival Lowell, who initiated the search for the distant world.',
  },
  {
    id: 'eris',
    folder: 'dwarfs-asteroids',
    group: 'dwarf-cosmos',
    orderLabel: '10 · Planète naine (disque épars)',
    celestialNameFr: 'Éris',
    celestialNameEn: 'Eris',
    greekNameFr: 'Éris',
    greekNameEn: 'Eris',
    romanNameFr: 'Discorde (Discordia)',
    romanNameEn: 'Discordia',
    titleRoleFr: 'Déesse de la discorde et de la rivalité',
    titleRoleEn: 'Goddess of discord and rivalry',
    symbol: '⯰',
    accentHex: '#e879f9',
    greekOriginWord: 'Ἔρις (Éris)',
    whyThisNameFr:
      'Sa découverte en 2005 déclencha un débat mondial explosif sur la définition d’une planète, menant au reclassement de Pluton en 2006. Impossible de trouver un nom plus juste qu’Éris, déesse de la discorde !',
    whyThisNameEn:
      'Its discovery in 2005 sparked a fierce global debate over what counts as a planet, resulting in Pluto’s reclassification in 2006 — earning the apt name Eris, goddess of discord.',
    mythStoryFr:
      'N’ayant pas été invitée au mariage royal de Thétis et Pélée, la déesse Éris lança sur la table du banquet une pomme d’or gravée « À la plus belle ». Héra, Athéna et Aphrodite se la disputèrent aussitôt, poussant le prince Pâris à trancher… ce qui déclencha la célèbre guerre de Troie.',
    mythStoryEn:
      'Snubbed from the wedding of Peleus and Thetis, Eris tossed a golden apple inscribed "To the fairest" among the guests. Hera, Athena, and Aphrodite argued over it, triggering the Judgment of Paris and eventually the Trojan War.',
    astronomyFactFr:
      'Plus massive que Pluton de 27 %, Éris met 559 ans terrestres à boucler une seule orbite autour du Soleil, s’éloignant jusqu’à 97 UA.',
    astronomyFactEn:
      'About 27% more massive than Pluto, Eris takes 559 Earth years to orbit the Sun, reaching up to 97 AU away.',
    associatedMoonsFr: ['Dysnomie (fille d’Éris, déesse de l’anarchie)'],
    associatedMoonsEn: ['Dysnomia (daughter of Eris, goddess of lawlessness)'],
    funFactFr:
      'Avant de recevoir officiellement le nom d’Éris, l’équipe de découvreurs l’avait surnommée « Xena », en référence à la série télévisée !',
    funFactEn:
      'Before receiving the official name Eris, its discoverers nicknamed it "Xena" after the TV series.',
  },
  {
    id: 'milky-way',
    folder: 'phenomena',
    group: 'dwarf-cosmos',
    orderLabel: '11 · Notre galaxie',
    celestialNameFr: 'La Voie lactée',
    celestialNameEn: 'The Milky Way',
    greekNameFr: 'Galaxías Kýklos (Héra & Héraclès)',
    greekNameEn: 'Galaxias Kyklos (Hera & Heracles)',
    romanNameFr: 'Via Lactea',
    romanNameEn: 'Via Lactea',
    titleRoleFr: 'Le ruban de lait céleste créé par la reine des dieux',
    titleRoleEn: 'The celestial river of milk spilled across the heavens',
    symbol: '✦',
    accentHex: '#818cf8',
    greekOriginWord: 'γαλαξίας (galaxías)',
    whyThisNameFr:
      'Le mot « galaxie » vient du grec ancien « gala » qui signifie littéralement « lait », à cause de la lueur laiteuse qui traverse la voûte nocturne par nuit claire.',
    whyThisNameEn:
      'The word "galaxy" comes directly from Greek "gala" (milk), describing the pale milky band arching across dark night skies.',
    mythStoryFr:
      'Selon le mythe grec, Zeus voulait rendre son fils Héraclès (né d’une mortelle) immortel en lui faisant boire le lait divin d’Héra pendant qu’elle dormait. Mais le nourrisson téta si vigoureusement qu’il réveilla la déesse ! En se dégageant brusquement, Héra fit jaillir une gerbe de lait immortel à travers la voûte céleste, traçant pour l’éternité le bandeau lumineux de notre Voie lactée.',
    mythStoryEn:
      'Myth says Zeus placed his infant son Heracles at the sleeping goddess Hera’s breast so the boy would drink immortal milk. The baby latched so strongly that Hera awoke in surprise, spilling a dazzling arc of milk across the heavens — forever creating the Milky Way.',
    astronomyFactFr:
      'Notre galaxie spirale barrée abrite entre 100 et 400 milliards d’étoiles et s’étend sur environ 105 700 années-lumière de diamètre.',
    astronomyFactEn:
      'Our barred spiral galaxy contains 100 to 400 billion stars and spans roughly 105,700 light-years across.',
    associatedMoonsFr: ['Galaxies satellites : Grand et Petit Nuage de Magellan'],
    associatedMoonsEn: ['Satellite galaxies: Large & Small Magellanic Clouds'],
    funFactFr:
      'Le chocolat « Milky Way » et le mot « galaxie » partagent exactement la même origine mythologique grecque !',
    funFactEn:
      'The English word "galaxy" and "Milky Way" are doublets sharing the very same Greek milk myth.',
  },
];

const FOLDER_ORDER = new Map<MythologyFolderId, number>(
  MYTHOLOGY_FOLDERS.map((folder, index) => [folder.id, index])
);

export const GREEK_MYTHOLOGY_ENTRIES: GreekMythologyEntry[] = [
  ...CORE_MYTHOLOGY_ENTRIES,
  ...MYTHOLOGY_MOONS_DWARFS_AND_PHENOMENA,
  ...MYTHOLOGY_CONSTELLATIONS_AND_ZODIAC,
].sort((a, b) => (FOLDER_ORDER.get(a.folder) ?? 99) - (FOLDER_ORDER.get(b.folder) ?? 99));

export function getMythologyEntriesByFolder(
  folderId: MythologyFolderId
): GreekMythologyEntry[] {
  return GREEK_MYTHOLOGY_ENTRIES.filter((entry) => entry.folder === folderId);
}

