import { GreekMythologyEntry } from './greekMythologyTypes';

export const MYTHOLOGY_CONSTELLATIONS_AND_ZODIAC: GreekMythologyEntry[] = [
  // =========================================================================
  // DOSSIER 4 — GRANDES CONSTELLATIONS MYTHOLOGIQUES (12)
  // =========================================================================
  {
    id: 'orion',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C01 · Constellation équatoriale',
    celestialNameFr: 'Orion',
    celestialNameEn: 'Orion',
    greekNameFr: 'Ōríōn (géant chasseur)',
    greekNameEn: 'Orion (giant hunter)',
    romanNameFr: 'Orion',
    romanNameEn: 'Orion',
    titleRoleFr: 'Le grand chasseur géant fils de Poséidon',
    titleRoleEn: 'The giant hunter, son of Poseidon',
    symbol: '🏹',
    accentHex: '#60a5fa',
    greekOriginWord: 'Ὠρίων (Ōríōn)',
    whyThisNameFr:
      'Avec ses trois étoiles alignées formant une ceinture lumineuse et ses deux épaules géantes (Bételgeuse et Rigel), la silhouette humaine d’Orion est la plus spectaculaire du ciel d’hiver.',
    whyThisNameEn:
      'With three aligned belt stars and blazing shoulder/foot stars (Betelgeuse and Rigel), Orion’s hunter silhouette dominates winter skies.',
    mythStoryFr:
      'Fils de Poséidon et chasseur d’une stature gigantesque, Orion se vanta un jour de pouvoir tuer tous les animaux de la Terre. Irritée par son orgueil, Gaïa envoya un scorpion géant le piquer au talon. Zeus plaça Orion parmi les étoiles mais plaça aussi le Scorpion à l’opposé exact du ciel : lorsqu’Orion se couche à l’ouest, le Scorpion se lève à l’est, pour qu’ils ne se croisent plus jamais !',
    mythStoryEn:
      'Son of Poseidon and a mighty giant hunter, Orion boasted he could slay every creature on Earth. Offended, Gaia sent a giant scorpion whose sting felled him. Zeus set both among the stars on opposite sides of the sky: as Orion sets in the west, Scorpius rises in the east so they never meet again.',
    astronomyFactFr:
      'Orion abrite deux supergéantes emblématiques : Bételgeuse (rouge, environ 700 fois le rayon du Soleil) et Rigel (bleue, 120 000 fois plus lumineuse que le Soleil), ainsi que la célèbre nébuleuse d’Orion (M42), véritable pouponnière d’étoiles.',
    astronomyFactEn:
      'Orion hosts iconic supergiants Betelgeuse (red) and Rigel (blue), plus the Orion Nebula (M42), one of the closest active star-forming regions to Earth.',
    associatedMoonsFr: ['Bételgeuse (épaule)', 'Rigel (pied)', 'Alnitak, Alnilam & Mintaka (ceinture)', 'Nébuleuse d’Orion (M42)'],
    associatedMoonsEn: ['Betelgeuse', 'Rigel', 'Belt stars: Alnitak, Alnilam, Mintaka', 'Orion Nebula (M42)'],
    funFactFr:
      'L’étoile Sirius (le Grand Chien) suit fidèlement Orion dans le ciel : dans la mythologie grecque, c’est le chien de chasse d’Orion !',
    funFactEn:
      'Sirius in Canis Major trails faithfully behind Orion — representing the hunter’s loyal dog.',
  },
  {
    id: 'ursa-major',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C02 · Constellation boréale',
    celestialNameFr: 'La Grande Ourse',
    celestialNameEn: 'Ursa Major',
    greekNameFr: 'Callisto (Megálē Árktos)',
    greekNameEn: 'Callisto (Megale Arktos)',
    romanNameFr: 'Ursa Major',
    romanNameEn: 'Ursa Major',
    titleRoleFr: 'La nymphe Callisto transformée en ourse céleste',
    titleRoleEn: 'The nymph Callisto transformed into a celestial bear',
    symbol: '🐻',
    accentHex: '#93c5fd',
    greekOriginWord: 'Ἄρκτος (Árktos)',
    whyThisNameFr:
      'Le grec « arktos » signifie « ours » : c’est de la Grande et de la Petite Ourse, visibles toute l’année au nord, que vient directement le mot « Arctique » !',
    whyThisNameEn:
      'Greek "arktos" means "bear" — the Arctic literally takes its name from the northern bear constellations.',
    mythStoryFr:
      'Callisto était une magnifique nymphe compagne d’Artémis, déesse chasseresse. Séduite par Zeus, elle donna naissance à un fils nommé Arcas. Folle de jalousie, Héra la transforma en ourse sauvage. Des années plus tard, Arcas devenu chasseur croisa l’ourse dans la forêt et faillit la tuer sans reconnaître sa mère. Zeus intervint in extremis en les élevant tous deux dans le ciel pour former la Grande et la Petite Ourse.',
    mythStoryEn:
      'Callisto, a nymph attending Artemis, bore Zeus a son named Arcas. Jealous Hera turned her into a bear. Years later, Arcas nearly hunted his own mother in the forest; Zeus intervened and placed them together in the sky as the Great Bear and Little Bear.',
    astronomyFactFr:
      'Les 7 étoiles les plus brillantes forment la célèbre « Grande Casserole ». En prolongeant par 5 la distance entre Dubhe et Mérak, on trouve directement l’étoile Polaire !',
    astronomyFactEn:
      'Its seven brightest stars form the Big Dipper. Extending a line from Merak through Dubhe points straight to Polaris, the North Star.',
    associatedMoonsFr: ['Dubhe', 'Mérak', 'Mizar & Alcor (couple d’étoiles)', 'Galaxies M81 & M82'],
    associatedMoonsEn: ['Dubhe', 'Merak', 'Mizar & Alcor (visual binary)', 'M81 & M82 galaxies'],
    funFactFr:
      'Les Romains y voyaient sept bœufs de labour (« septem triones »), ce qui a donné le mot français « septentrional » (du nord) !',
    funFactEn:
      'Romans saw seven plowing oxen ("septem triones"), giving rise to the French word "septentrional" for northern.',
  },
  {
    id: 'ursa-minor',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C03 · Constellation circumpolaire',
    celestialNameFr: 'La Petite Ourse',
    celestialNameEn: 'Ursa Minor',
    greekNameFr: 'Arcas (Mikrá Árktos)',
    greekNameEn: 'Arcas (Mikra Arktos)',
    romanNameFr: 'Ursa Minor',
    romanNameEn: 'Ursa Minor',
    titleRoleFr: 'Arcas, fils de Callisto, gardien du pôle Nord céleste',
    titleRoleEn: 'Arcas, son of Callisto, guardian of the north celestial pole',
    symbol: '✦',
    accentHex: '#bae6fd',
    greekOriginWord: 'Μικρὰ Ἄρκτος',
    whyThisNameFr:
      'Sa forme de petite casserole rappelle la Grande Ourse, juste à côté d’elle autour du pôle Nord céleste.',
    whyThisNameEn:
      'Its smaller dipper mirrors the Great Bear beside it around the north celestial pole.',
    mythStoryFr:
      'Après avoir été placé dans les étoiles avec sa mère Callisto, Arcas devint la Petite Ourse. La déesse Héra, toujours furieuse de voir la mère et le fils honorés dans le ciel, pria les dieux marins Téthys et Océan de leur interdire de jamais se baigner dans les flots — raison mythologique pour laquelle les Ourses ne descendent jamais sous l’horizon aux latitudes boréales.',
    mythStoryEn:
      'Set beside his mother Callisto, Arcas became Ursa Minor. Still resentful, Hera persuaded Oceanus and Tethys never to let them dip beneath the sea — explaining why circumpolar bears never set in northern skies.',
    astronomyFactFr:
      'Au bout du manche de la Petite Ourse brille Polaris (l’étoile Polaire), située à moins de 0,7° de l’axe de rotation nord de la Terre — le repère historique de tous les marins.',
    astronomyFactEn:
      'At the tip of its tail sits Polaris, within 0.7° of Earth’s north rotational axis — humanity’s historic navigational beacon.',
    associatedMoonsFr: ['Polaris (α UMi, étoile Polaire)', 'Kochab (ancienne étoile polaire)', 'Pherkad'],
    associatedMoonsEn: ['Polaris (North Star)', 'Kochab (past pole star)', 'Pherkad'],
    funFactFr:
      'À cause de la précession des équinoxes (cycle de 25 800 ans), l’étoile Polaire changera : vers l’an 14 000, ce sera Véga !',
    funFactEn:
      'Because of Earth’s axial precession (25,800-year cycle), Vega will become the North Star around 14,000 CE.',
  },
  {
    id: 'cassiopeia',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C04 · Constellation boréale',
    celestialNameFr: 'Cassiopée',
    celestialNameEn: 'Cassiopeia',
    greekNameFr: 'Kassiópeia (reine d’Éthiopie)',
    greekNameEn: 'Cassiopeia (queen of Aethiopia)',
    romanNameFr: 'Cassiopeia',
    romanNameEn: 'Cassiopeia',
    titleRoleFr: 'La reine vaniteuse attachée à son trône tournoyant',
    titleRoleEn: 'The boastful queen bound to her turning throne',
    symbol: 'W',
    accentHex: '#c4b5fd',
    greekOriginWord: 'Κασσιόπεια',
    whyThisNameFr:
      'Ses cinq étoiles brillantes forment un grand « W » ou « M » reconnaissable immédiatement dans le ciel boréal, évoquant la silhouette d’un trône.',
    whyThisNameEn:
      'Its five bright stars draw a crisp "W" or "M" in the northern sky, symbolizing the queen’s celestial throne.',
    mythStoryFr:
      'Épouse du roi Céphée et mère d’Andromède, Cassiopée commit l’erreur fatale de proclamer qu’elle et sa fille étaient plus belles que les Néréides (nymphes marines). Furieux, Poséidon envoya le monstre marin Cétus ravager le royaume et obligea Céphée à sacrifier Andromède. Pour punir l’orgueil de Cassiopée, elle fut attachée à son trône dans le ciel : une moitié de l’année, elle tourne littéralement la tête en bas autour du pôle !',
    mythStoryEn:
      'Wife of Cepheus and mother of Andromeda, Cassiopeia boasted that they surpassed the Nereids in beauty. Outraged, Poseidon sent the sea monster Cetus against the kingdom. As eternal punishment, Cassiopeia sits bound to a chair that circles the pole — spending half the night upside down.',
    astronomyFactFr:
      'Cassiopée se situe en pleine Voie lactée et contient des amas ouverts superbes (M52, M103) ainsi que les restes de la célèbre supernova observée par Tycho Brahe en 1572.',
    astronomyFactEn:
      'Lying along the Milky Way, Cassiopeia holds open star clusters (M52, M103) and the remnant of Tycho’s 1572 supernova.',
    associatedMoonsFr: ['Schedar', 'Caph', 'Gamma Cassiopeiae', 'Supernova de Tycho (SN 1572)'],
    associatedMoonsEn: ['Schedar', 'Caph', 'Gamma Cassiopeiae', 'Tycho’s Supernova Remnant'],
    funFactFr:
      'Si vous observiez le Soleil depuis l’étoile Alpha du Centaure, il apparaîtrait comme une brillante étoile supplémentaire prolongeant le « W » de Cassiopée !',
    funFactEn:
      'Viewed from Alpha Centauri, our own Sun would shine as a bright extra star extending Cassiopeia’s famous "W".',
  },
  {
    id: 'andromeda',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C05 · Constellation boréale',
    celestialNameFr: 'Andromède',
    celestialNameEn: 'Andromeda',
    greekNameFr: 'Androméda (princesse)',
    greekNameEn: 'Andromeda (princess)',
    romanNameFr: 'Andromeda',
    romanNameEn: 'Andromeda',
    titleRoleFr: 'La princesse enchaînée sauvée par Persée',
    titleRoleEn: 'The chained princess rescued by Perseus',
    symbol: '⛓',
    accentHex: '#a78bfa',
    greekOriginWord: 'Ἀνδρομέδα',
    whyThisNameFr:
      'Voisinant Cassiopée, Céphée, Persée et Pégase, cet ensemble forme une véritable fresque mythologique complète visible chaque automne.',
    whyThisNameEn:
      'Neighboring Cassiopeia, Cepheus, Perseus, and Pegasus, Andromeda completes an entire royal myth etched across autumn skies.',
    mythStoryFr:
      'Pour apaiser la colère de Poséidon déclenchée par la vantardise de sa mère Cassiopée, la princesse Andromède fut enchaînée à un rocher au bord de la mer pour être livrée au monstre marin Cétus. Alors qu’elle attendait son sort, le héros Persée — chevauchant les airs après avoir vaincu Méduse — l’aperçut, terrassa le monstre et délivra Andromède avant de l’épouser.',
    mythStoryEn:
      'To appease Poseidon after her mother Cassiopeia’s boast, Princess Andromeda was chained to a seaside cliff for the monster Cetus. Returning from slaying Medusa, Perseus saw her, defeated the beast, and freed and married her.',
    astronomyFactFr:
      'La constellation abrite la galaxie d’Andromède (M31), à 2,5 millions d’années-lumière : c’est la grande galaxie spirale la plus proche de la Voie lactée et l’objet le plus lointain visible à l’œil nu !',
    astronomyFactEn:
      'Andromeda hosts the Andromeda Galaxy (M31), 2.5 million light-years away — our nearest major spiral neighbor and the farthest object visible to the naked eye.',
    associatedMoonsFr: ['Galaxie d’Andromède (M31)', 'Alpheratz', 'Mirach', 'Almach (étoile double colorée)'],
    associatedMoonsEn: ['Andromeda Galaxy (M31)', 'Alpheratz', 'Mirach', 'Almach (colorful binary)'],
    funFactFr:
      'Dans environ 4,5 milliards d’années, la galaxie d’Andromède et notre Voie lactée fusionneront pour former une galaxie géante surnommée « Milkomeda » !',
    funFactEn:
      'In about 4.5 billion years, Andromeda and the Milky Way will merge into a giant galaxy nicknamed "Milkomeda".',
  },
  {
    id: 'perseus',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C06 · Constellation boréale',
    celestialNameFr: 'Persée',
    celestialNameEn: 'Perseus',
    greekNameFr: 'Perseús (héros fils de Zeus)',
    greekNameEn: 'Perseus (hero, son of Zeus)',
    romanNameFr: 'Perseus',
    romanNameEn: 'Perseus',
    titleRoleFr: 'Le héros vainqueur de la Gorgone Méduse',
    titleRoleEn: 'The hero who vanquished Medusa',
    symbol: '⚔',
    accentHex: '#38bdf8',
    greekOriginWord: 'Περσεύς (Perseús)',
    whyThisNameFr:
      'Persée tient dans sa main l’étoile variable Algol — surnommée « l’œil clignant de Méduse » — et se situe tout près d’Andromède et de Cassiopée.',
    whyThisNameEn:
      'Perseus holds the eerie winking star Algol — representing Medusa’s eye — right beside Andromeda and Cassiopeia.',
    mythStoryFr:
      'Armé des sandales ailées d’Hermès, du casque d’invisibilité d’Hadès et du bouclier miroir poli d’Athéna, Persée affronta la Gorgone Méduse dont le regard pétrifiait quiconque croisait ses yeux. En l’observant uniquement dans le reflet de son bouclier, il lui trancha la tête, donna involontairement naissance au cheval ailé Pégase et utilisa ensuite la tête de Méduse pour sauver Andromède.',
    mythStoryEn:
      'Armed with Hermes’s winged sandals, Hades’s helm of invisibility, and Athena’s mirrored shield, Perseus slew Medusa by looking only at her reflection. On his flight home, he rescued Andromeda from the sea monster Cetus.',
    astronomyFactFr:
      'C’est de la direction de Persée que semblent jaillir chaque été en août les célèbres « Perséides », l’une des plus belles pluies d’étoiles filantes de l’année (débris de la comète Swift-Tuttle).',
    astronomyFactEn:
      'Every August, the famous Perseid meteor shower radiates from Perseus as Earth passes through dust left by comet Swift-Tuttle.',
    associatedMoonsFr: ['Algol (« l’œil de Méduse », binaire à éclipses)', 'Mirfak', 'Pluie d’étoiles filantes des Perséides', 'Double Amas de Persée'],
    associatedMoonsEn: ['Algol (eclipsing binary)', 'Mirfak', 'Perseid meteor shower', 'Double Cluster'],
    funFactFr:
      'Les astronomes antiques avaient déjà remarqué qu’Algol change d’éclat tous les 2,87 jours : ils y voyaient le regard sinistre de la Gorgone qui clignote !',
    funFactEn:
      'Ancient sky-watchers noticed Algol dimming every 2.87 days and pictured it as the blinking eye of Medusa.',
  },
  {
    id: 'cepheus',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C07 · Constellation circumpolaire',
    celestialNameFr: 'Céphée',
    celestialNameEn: 'Cepheus',
    greekNameFr: 'Kēpheús (roi d’Éthiopie)',
    greekNameEn: 'Cepheus (king of Aethiopia)',
    romanNameFr: 'Cepheus',
    romanNameEn: 'Cepheus',
    titleRoleFr: 'Le roi époux de Cassiopée et père d’Andromède',
    titleRoleEn: 'King, husband of Cassiopeia, father of Andromeda',
    symbol: '♛',
    accentHex: '#818cf8',
    greekOriginWord: 'Κηφεύς (Kēpheús)',
    whyThisNameFr:
      'Dessinant une silhouette de maison ou de couronne royale juste au-dessus de Cassiopée, il complète le couple royal du mythe d’Andromède.',
    whyThisNameEn:
      'Shaped like a royal crown or simple house beside Cassiopeia, Cepheus completes the mythological royal family.',
    mythStoryFr:
      'Roi sage mais pris au piège par la vantardise de son épouse Cassiopée, Céphée dut consulter l’oracle d’Ammon pour sauver son royaume menacé par le monstre Cétus. Contraint de sacrifier sa propre fille Andromède, il fut soulagé par l’arrivée héroïque de Persée. Pour honorer cette grande épreuve familiale, les dieux immortalisèrent toute la famille dans le ciel boréal.',
    mythStoryEn:
      'Caught between Poseidon’s wrath and his queen’s boastfulness, King Cepheus reluctantly ordered Andromeda sacrificed to save his people before Perseus intervened. The entire royal family was placed among the northern stars.',
    astronomyFactFr:
      'L’étoile Delta Cephei, située dans cette constellation, a donné son nom aux « Céphéides » : des étoiles pulsantes qui permettent de mesurer précisément les distances dans l’Univers !',
    astronomyFactEn:
      'Delta Cephei gave its name to Cepheid variable stars — cosmic "standard candles" used to measure galactic distances.',
    associatedMoonsFr: ['Alderamin', 'Delta Cephei (étalon cosmique)', 'Étoile Grenat (Mu Cephei)'],
    associatedMoonsEn: ['Alderamin', 'Delta Cephei (cosmic yardstick)', 'Garnet Star (Mu Cephei)'],
    funFactFr:
      'C’est grâce aux Céphéides étudiées par Henrietta Swan Leavitt et Edwin Hubble qu’on a prouvé que les galaxies existaient au-delà de la Voie lactée !',
    funFactEn:
      'Using Cepheid stars discovered by Henrietta Swan Leavitt, Edwin Hubble proved Andromeda lies far beyond the Milky Way.',
  },
  {
    id: 'pegasus',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C08 · Constellation d’automne',
    celestialNameFr: 'Pégase',
    celestialNameEn: 'Pegasus',
    greekNameFr: 'Pḗgasos (cheval ailé)',
    greekNameEn: 'Pegasus (winged horse)',
    romanNameFr: 'Pegasus',
    romanNameEn: 'Pegasus',
    titleRoleFr: 'Le destrier ailé immortel né du sang de Méduse',
    titleRoleEn: 'The immortal winged stallion born from Medusa’s blood',
    symbol: '🪽',
    accentHex: '#67e8f9',
    greekOriginWord: 'Πήγασος (Pḗgasos)',
    whyThisNameFr:
      'Son grand « Carré de Pégase » est l’un des repères les plus faciles à trouver en automne et touche directement la constellation d’Andromède.',
    whyThisNameEn:
      'The Great Square of Pegasus forms an unmistakable autumn landmark directly joined to Andromeda.',
    mythStoryFr:
      'Lorsque Persée trancha la tête de la Gorgone Méduse, le sang qui toucha l’écume fit jaillir le magnifique cheval ailé Pégase. Dompté par le héros Bellérophon grâce à une bride d’or offerte par Athéna, il terrassa la Chimère. Plus tard, lorsque Bellérophon tenta orgueilleusement de monter sur l’Olympe, Zeus envoya un taon le faire chuter, mais accueillit Pégase dans les écuries divines pour porter ses éclairs.',
    mythStoryEn:
      'Sprung from Medusa’s blood, winged Pegasus carried hero Bellerophon against the Chimera. When Bellerophon tried to fly onto Olympus, Zeus halted the rider but kept noble Pegasus to carry his thunderbolts among the stars.',
    astronomyFactFr:
      'En 1995, c’est autour de l’étoile 51 Pegasi — dans la constellation de Pégase — que fut découverte la toute première exoplanète en orbite autour d’une étoile semblable au Soleil !',
    astronomyFactEn:
      'In 1995, 51 Pegasi b — the first exoplanet found around a Sun-like star — was discovered right inside Pegasus.',
    associatedMoonsFr: ['Grand Carré de Pégase', '51 Pegasi b (1re exoplanète historique)', 'Amas globulaire M15'],
    associatedMoonsEn: ['Great Square of Pegasus', '51 Pegasi b (historic exoplanet)', 'M15 globular cluster'],
    funFactFr:
      'La découverte de 51 Pegasi b dans Pégase a valu le prix Nobel de physique 2019 à Michel Mayor et Didier Queloz.',
    funFactEn:
      'Discovering 51 Pegasi b won Michel Mayor and Didier Queloz the 2019 Nobel Prize in Physics.',
  },
  {
    id: 'hercules',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C09 · Constellation d’été',
    celestialNameFr: 'Hercule',
    celestialNameEn: 'Hercules',
    greekNameFr: 'Hēraklēs (héros aux 12 travaux)',
    greekNameEn: 'Heracles (hero of the 12 labors)',
    romanNameFr: 'Hercules',
    romanNameEn: 'Hercules',
    titleRoleFr: 'Le plus célèbre des demi-dieux grecs, agenouillé face au Dragon',
    titleRoleEn: 'Greece’s greatest demigod, kneeling beside Draco',
    symbol: '🦁',
    accentHex: '#f59e0b',
    greekOriginWord: 'Ἡρακλῆς (Hēraklês)',
    whyThisNameFr:
      'Les étoiles de la constellation dessinent le héros agenouillé levant sa massue, le pied posé près de la tête du dragon Ladon.',
    whyThisNameEn:
      'The star pattern depicts a kneeling warrior lifting his club, one foot placed near the head of the dragon Draco.',
    mythStoryFr:
      'Fils de Zeus et d’Alcmène, Héraclès accomplit douze travaux légendaires : vaincre le lion de Némée, terrasser l’Hydre, ou encore cueillir les pommes d’or du jardin des Hespérides gardées par le dragon Ladon. À sa mort terrestre, Zeus l’éleva parmi les immortels et grava sa silhouette agenouillée en plein ciel, perpétuant son face-à-face avec le Dragon.',
    mythStoryEn:
      'Son of Zeus and Alcmene, Heracles completed twelve impossible labors including slaying the Nemean Lion and retrieving the golden apples guarded by Draco. After his mortal life, Zeus placed him eternally among the stars.',
    astronomyFactFr:
      'Hercule est la 5e plus grande constellation du ciel et abrite M13, le plus beau et brillant amas globulaire de l’hémisphère Nord (plus de 300 000 étoiles).',
    astronomyFactEn:
      'Hercules is the fifth largest constellation and houses M13, the brightest globular star cluster in the northern sky (300,000+ stars).',
    associatedMoonsFr: ['Grand Amas d’Hercule (M13)', 'Kornephoros', 'Rasalgethi', 'Apex solaire (direction où file le Soleil)'],
    associatedMoonsEn: ['Great Hercules Cluster (M13)', 'Kornephoros', 'Rasalgethi', 'Solar apex'],
    funFactFr:
      'En 1974, le radiotélescope d’Arecibo a envoyé le célèbre message radio interstellaire de l’humanité précisément vers l’amas M13 dans Hercule !',
    funFactEn:
      'In 1974, the Arecibo radio telescope beamed humanity’s famous interstellar message directly toward M13 in Hercules.',
  },
  {
    id: 'lyra',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C10 · Constellation d’été',
    celestialNameFr: 'La Lyre',
    celestialNameEn: 'Lyra',
    greekNameFr: 'Orphée, Hermès & Apollon',
    greekNameEn: 'Orpheus, Hermes & Apollo',
    romanNameFr: 'Lyra',
    romanNameEn: 'Lyra',
    titleRoleFr: 'L’instrument sacré inventé par Hermès et joué par Orphée',
    titleRoleEn: 'The sacred lyre crafted by Hermes and played by Orpheus',
    symbol: '♪',
    accentHex: '#22d3ee',
    greekOriginWord: 'Λύρα (Lýra)',
    whyThisNameFr:
      'Petite mais dominée par l’éblouissante Véga, cette constellation relie directement l’histoire d’Hermès (Mercure) au poète Orphée.',
    whyThisNameEn:
      'Compact yet crowned by dazzling Vega, Lyra connects baby Hermes’s invention directly to the myth of Orpheus.',
    mythStoryFr:
      'C’est Hermès enfant qui fabriqua la toute première lyre avec une carapace de tortue et la donna à son frère Apollon pour se faire pardonner le vol de son troupeau ! Apollon la transmit ensuite au musicien Orphée, dont les chants étaient si bouleversants qu’ils charmaient les bêtes sauvages, les rivières et même Hadès dans les Enfers. À la mort d’Orphée, Zeus plaça la lyre enchantée parmi les étoiles.',
    mythStoryEn:
      'Infant Hermes invented the first lyre from a tortoise shell and gifted it to Apollo after stealing his cattle. Apollo passed it to Orpheus, whose music softened even Hades’s heart. After Orpheus died, Zeus set the lyre among the stars.',
    astronomyFactFr:
      'Véga est la 5e étoile la plus brillante du ciel nocturne (à seulement 25 années-lumière). La Lyre abrite aussi la célèbre nébuleuse annulaire M57 (l’Anneau de la Lyre).',
    astronomyFactEn:
      'Vega is the sky’s fifth brightest star (25 light-years away), and Lyra also frames the iconic Ring Nebula (M57).',
    associatedMoonsFr: ['Véga (α Lyrae)', 'Nébuleuse de l’Anneau (M57)', 'Triangle d’été (avec Déneb & Altaïr)'],
    associatedMoonsEn: ['Vega', 'Ring Nebula (M57)', 'Summer Triangle asterism'],
    funFactFr:
      'La Lyre montre le lien entre plusieurs mythes grecs : Mercure (Hermès), le Soleil (Apollon) et les étoiles d’été partagent cette même légende musicale !',
    funFactEn:
      'Lyra ties together Hermes (Mercury), Apollo (Sun), and Orpheus in one musical celestial thread.',
  },
  {
    id: 'cygnus',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C11 · Constellation d’été',
    celestialNameFr: 'Le Cygne',
    celestialNameEn: 'Cygnus',
    greekNameFr: 'Kýknos (Zeus ou Orphée)',
    greekNameEn: 'Cycnus (Zeus or Orpheus)',
    romanNameFr: 'Cygnus',
    romanNameEn: 'Cygnus',
    titleRoleFr: 'L’oiseau gracieux planant en plein cœur de la Voie lactée',
    titleRoleEn: 'The graceful swan gliding along the Milky Way',
    symbol: '🦢',
    accentHex: '#e2e8f0',
    greekOriginWord: 'Κύκνος (Kýknos)',
    whyThisNameFr:
      'Surnommée la « Croix du Nord », elle déploie clairement des ailes et un long cou suivant exactement le ruban laiteux de la Voie lactée.',
    whyThisNameEn:
      'Also called the Northern Cross, its outstretched wings glide straight down the band of the Milky Way.',
    mythStoryFr:
      'Plusieurs légendes grecques entourent le Cygne : dans l’une, Zeus prit l’apparence d’un cygne majestueux pour approcher la reine Léda (donnant naissance à Hélène et aux jumeaux Gémeaux) ; dans une autre, Orphée lui-même aurait été changé en cygne pour chanter éternellement à côté de sa lyre.',
    mythStoryEn:
      'One myth identifies Cygnus as Zeus disguised as a swan visiting Leda (mother of the Gemini twins); another depicts Orpheus transformed into a swan singing beside his celestial lyre.',
    astronomyFactFr:
      'Sa queue est marquée par la supergéante Déneb (~200 000 fois plus lumineuse que le Soleil). Le Cygne héberge également Cygnus X-1, le tout premier trou noir stellaire identifié de l’histoire !',
    astronomyFactEn:
      'Its tail star Deneb shines roughly 200,000 times brighter than the Sun, and Cygnus harbors Cygnus X-1 — the first widely confirmed black hole.',
    associatedMoonsFr: ['Déneb', 'Albiréo (étoile double bleu & or)', 'Cygnus X-1 (trou noir)', 'Nébuleuse Amérique du Nord'],
    associatedMoonsEn: ['Deneb', 'Albireo (gold/blue binary)', 'Cygnus X-1 black hole', 'North America Nebula'],
    funFactFr:
      'Albiréo, au bout du bec du Cygne, est l’une des plus belles étoiles doubles au télescope : l’une est jaune d’or et l’autre bleu saphir.',
    funFactEn:
      'Albireo at the swan’s beak splits into a stunning gold-and-blue double star in small telescopes.',
  },
  {
    id: 'draco',
    folder: 'constellations',
    group: 'dwarf-cosmos',
    orderLabel: 'C12 · Constellation circumpolaire',
    celestialNameFr: 'Le Dragon',
    celestialNameEn: 'Draco',
    greekNameFr: 'Ládōn (dragon aux cent têtes)',
    greekNameEn: 'Ladon (guardian dragon)',
    romanNameFr: 'Draco',
    romanNameEn: 'Draco',
    titleRoleFr: 'Le dragon gardien des pommes d’or des Hespérides',
    titleRoleEn: 'The dragon guarding the golden apples of the Hesperides',
    symbol: '🐉',
    accentHex: '#34d399',
    greekOriginWord: 'Δράκων (Drákōn)',
    whyThisNameFr:
      'Cette longue chaîne sinueuse d’étoiles s’enroule littéralement entre la Grande et la Petite Ourse comme un dragon enroulé autour d’un pommier.',
    whyThisNameEn:
      'This winding ribbon of stars coils right between the Great Bear and Little Bear like a dragon wrapped around a sacred tree.',
    mythStoryFr:
      'Chargé par Héra de protéger les précieuses pommes d’or d’immortalité dans le jardin des Hespérides, le dragon Ladon ne dormait jamais. Lorsque le héros Héraclès vint accomplir son onzième travail, il abattit le gardien. Émue par sa fidélité, Héra plaça son dragon dans les étoiles juste au pied d’Hercule.',
    mythStoryEn:
      'Set by Hera to guard the golden apples of immortality, the sleepless dragon Ladon was slain by Heracles during his eleventh labor. Hera placed her loyal guardian eternally in the sky beside the hero.',
    astronomyFactFr:
      'Il y a près de 5 000 ans (à l’époque des pyramides d’Égypte), c’est l’étoile Thuban du Dragon qui était l’étoile Polaire !',
    astronomyFactEn:
      'Nearly 5,000 years ago when Egypt’s Great Pyramid was built, Draco’s star Thuban served as the North Star.',
    associatedMoonsFr: ['Thuban (étoile polaire antique)', 'Eltanin', 'Nébuleuse de l’Œil de Chat (NGC 6543)'],
    associatedMoonsEn: ['Thuban (ancient pole star)', 'Eltanin', 'Cat’s Eye Nebula'],
    funFactFr:
      'Le mot grec « drákōn » signifie « au regard perçant » : il évoque la vigilance perpétuelle de la créature.',
    funFactEn:
      'Greek "drákōn" comes from a root meaning "keen-sighted", referencing the dragon’s sleepless watch.',
  },

  // =========================================================================
  // DOSSIER 5 — LES 12 CONSTELLATIONS DU ZODIAQUE GREC (12)
  // =========================================================================
  {
    id: 'aries',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z01 · Zodiaque (Printemps)',
    celestialNameFr: 'Le Bélier',
    celestialNameEn: 'Aries',
    greekNameFr: 'Kriós (Bélier à la Toison d’or)',
    greekNameEn: 'Krios (Ram of the Golden Fleece)',
    romanNameFr: 'Aries',
    romanNameEn: 'Aries',
    titleRoleFr: 'Le bélier ailé doré qui inspira la quête des Argonautes',
    titleRoleEn: 'The golden flying ram of the Golden Fleece',
    symbol: '♈',
    accentHex: '#f87171',
    greekOriginWord: 'Κριός (Kriós)',
    whyThisNameFr:
      'Premier signe historique du zodiaque grec antique, quand le Soleil marquait l’équinoxe de printemps il y a plus de 2 000 ans.',
    whyThisNameEn:
      'First sign of the classical Greek zodiac, marking the spring equinox more than 2,000 years ago.',
    mythStoryFr:
      'Pour sauver les jeunes princes Phrixos et Hellé d’un sacrifice injuste, la déesse néphélide Néphélé leur envoya Chrysomallos, un bélier magique à la toison d’or envoyé par Hermès. Hellé tomba en chemin (donnant son nom au détroit d’Hellespont), mais Phrixos parvint en Colchide et sacrifia le bélier à Zeus, qui le plaça dans le ciel. Sa célèbre toison d’or devint plus tard le but de la légendaire expédition de Jason et des Argonautes.',
    mythStoryEn:
      'Sent by Hermes to rescue Phrixus and Helle, the golden-fleeced ram carried them across the sea. Phrixus reached Colchis safely and honored Zeus, whose ram ascended to the stars while its fleece inspired Jason and the Argonauts.',
    astronomyFactFr:
      'Constellation discrète mais célèbre, le Bélier compte l’étoile géante orange Hamal (« l’agneau ») et Sheratan, facilement visibles en automne et hiver.',
    astronomyFactEn:
      'A compact constellation led by the orange giant Hamal and Sheratan.',
    associatedMoonsFr: ['Hamal (α Arietis)', 'Sheratan', 'Point vernal historique'],
    associatedMoonsEn: ['Hamal', 'Sheratan', 'Historical vernal equinox'],
    funFactFr:
      'À cause de la précession terrestre, le point de l’équinoxe de printemps a glissé du Bélier vers les Poissons depuis l’Antiquité grecque.',
    funFactEn:
      'Due to axial precession, the spring equinox has shifted from Aries into Pisces since ancient Greece.',
  },
  {
    id: 'taurus',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z02 · Zodiaque',
    celestialNameFr: 'Le Taureau',
    celestialNameEn: 'Taurus',
    greekNameFr: 'Taûros (Zeus métamorphosé)',
    greekNameEn: 'Tauros (Zeus in disguise)',
    romanNameFr: 'Taurus',
    romanNameEn: 'Taurus',
    titleRoleFr: 'Le taureau blanc divin qui enleva la princesse Europe',
    titleRoleEn: 'The divine white bull that carried off Princess Europa',
    symbol: '♉',
    accentHex: '#fb923c',
    greekOriginWord: 'Ταῦρος (Taûros)',
    whyThisNameFr:
      'Ses deux cornes longues encadrent un « V » d’étoiles brillantes (les Hyades) dominé par l’œil rouge flamboyant Aldébaran.',
    whyThisNameEn:
      'Long starry horns crown a V-shaped face (the Hyades) lit by the fiery red eye Aldebaran.',
    mythStoryFr:
      'Tombé amoureux de la princesse phénicienne Europe, Zeus se métamorphosa en un taureau blanc magnifique et doux qui se coucha à ses pieds sur la plage. Lorsqu’Europe s’assit curieusement sur son dos, il s’élança dans les vagues et la transporta jusqu’à l’île de Crète. En mémoire de cette aventure (qui a donné son nom au continent européen !), Zeus plaça l’effigie du Taureau dans le zodiaque.',
    mythStoryEn:
      'Zeus transformed into a dazzling white bull to approach Phoenician princess Europa and carried her across the sea to Crete — lending her name to the continent of Europe and placing the bull in the zodiac.',
    astronomyFactFr:
      'Le Taureau contient deux des plus célèbres amas ouverts visibles à l’œil nu (les Pléiades et les Hyades) ainsi que la nébuleuse du Crabe (M1), vestige d’une supernova de l’an 1054.',
    astronomyFactEn:
      'Taurus hosts two iconic naked-eye star clusters (Pleiades and Hyades) plus the Crab Nebula (M1), remnant of the 1054 supernova.',
    associatedMoonsFr: ['Aldébaran (l’œil rouge)', 'Amas des Pléiades (M45)', 'Amas des Hyades', 'Nébuleuse du Crabe (M1)'],
    associatedMoonsEn: ['Aldebaran', 'Pleiades (M45)', 'Hyades', 'Crab Nebula (M1)'],
    funFactFr:
      'Dans le ciel, le Taureau et le continent Europe (ainsi que la lune de Jupiter Europe !) partagent exactement la même légende grecque.',
    funFactEn:
      'Taurus, the continent of Europe, and Jupiter’s icy moon Europa all trace back to this single Greek myth.',
  },
  {
    id: 'gemini',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z03 · Zodiaque',
    celestialNameFr: 'Les Gémeaux',
    celestialNameEn: 'Gemini',
    greekNameFr: 'Diós-kouroi (Castor & Pollux)',
    greekNameEn: 'Dioscuri (Castor & Pollux)',
    romanNameFr: 'Gemini',
    romanNameEn: 'Gemini',
    titleRoleFr: 'Les frères jumeaux inséparables, protecteurs des marins',
    titleRoleEn: 'The inseparable twin brothers, patrons of sailors',
    symbol: '♊',
    accentHex: '#facc15',
    greekOriginWord: 'Δίδυμοι (Dídymoi)',
    whyThisNameFr:
      'Deux étoiles brillantes de luminosité presque égale côte à côte — Castor et Pollux — dessinent instantanément deux silhouettes jumelles main dans la main.',
    whyThisNameEn:
      'Two nearly matched bright stars — Castor and Pollux — naturally evoke twin brothers standing side by side.',
    mythStoryFr:
      'Castor (mortel, cavalier d’exception) et Pollux (fils immortel de Zeus, boxeur invincible) étaient les célèbres jumeaux Dioscures, compagnons des Argonautes. Lorsque Castor fut mortellement blessé, Pollux — inconsolable — supplia Zeus de partager sa propre immortalité avec son frère. Touché par un tel amour fraternel, Zeus leur accorda de passer un jour sur l’Olympe et un jour aux Enfers ensemble, puis les immortalisa dans les étoiles.',
    mythStoryEn:
      'When mortal Castor fell in battle, his immortal twin Pollux begged Zeus to share his immortality. Moved by their devotion, Zeus united them forever side by side in the sky.',
    astronomyFactFr:
      'Pollux est la plus brillante des deux (une géante orange à 34 années-lumière possédant une exoplanète), tandis que Castor est en réalité un fascinant système de 6 étoiles liées entre elles !',
    astronomyFactEn:
      'Pollux is an orange giant hosting an exoplanet, while Castor is actually a remarkable six-star system bound by gravity.',
    associatedMoonsFr: ['Castor (système sextuple)', 'Pollux', 'Pluie d’étoiles filantes des Géminides (décembre)'],
    associatedMoonsEn: ['Castor (6-star system)', 'Pollux', 'Geminid meteor shower (December)'],
    funFactFr:
      'Les marins grecs et romains considéraient l’apparition de Castor et Pollux (et le feu de Saint-Elme) comme le signe d’une mer bientôt apaisée.',
    funFactEn:
      'Ancient sailors revered the twins as protectors who calmed storms at sea.',
  },
  {
    id: 'cancer',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z04 · Zodiaque',
    celestialNameFr: 'Le Cancer',
    celestialNameEn: 'Cancer',
    greekNameFr: 'Karkínos (le crabe géant)',
    greekNameEn: 'Karkinos (giant crab)',
    romanNameFr: 'Cancer',
    romanNameEn: 'Cancer',
    titleRoleFr: 'Le crabe loyal envoyé par Héra contre Héraclès',
    titleRoleEn: 'The loyal crab sent by Hera against Heracles',
    symbol: '♋',
    accentHex: '#a3e635',
    greekOriginWord: 'Καρκίνος (Karkínos)',
    whyThisNameFr:
      'C’est dans cette constellation que passait le Soleil lors du solstice d’été dans l’Antiquité — d’où le nom géographique « Tropique du Cancer » !',
    whyThisNameEn:
      'The Sun reached its northernmost summer solstice point here in antiquity — giving Earth’s "Tropic of Cancer" its name.',
    mythStoryFr:
      'Lors du deuxième travail d’Héraclès (combattre la terrifiante Hydre de Lerne aux multiples têtes), la déesse Héra envoya un crabe géant nommé Karkinos pour pincer le talon du héros et le distraire. Héraclès écrasa vite la créature d’un coup de pied, mais Héra — admirant le courage désespéré du petit crabe — lui offrit une place honorable dans le zodiaque.',
    mythStoryEn:
      'During Heracles’s fight against the Hydra of Lerna, Hera sent the giant crab Karkinos to nip his heel. Though quickly defeated, the crab’s devotion earned it a place among the zodiac stars.',
    astronomyFactFr:
      'Bien que ses étoiles soient peu lumineuses, le Cancer abrite un joyau observable aux jumelles : M44, l’amas de la Crèche (ou de la Ruche), regroupant plus de 1 000 étoiles.',
    astronomyFactEn:
      'Though faint to the eye, Cancer holds the gorgeous Beehive Cluster (M44), a swarm of over 1,000 stars visible in binoculars.',
    associatedMoonsFr: ['Amas de la Crèche (M44 / Praesepe)', 'Amas M67', 'Tropique du Cancer'],
    associatedMoonsEn: ['Beehive Cluster (M44)', 'M67 cluster', 'Tropic of Cancer'],
    funFactFr:
      'En latin, « cancer » signifie tout simplement « crabe » (le nom grec « karkinos » a aussi donné « carcinome » en médecine).',
    funFactEn:
      'Latin "cancer" literally means crab, matching Greek "karkinos".',
  },
  {
    id: 'leo',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z05 · Zodiaque',
    celestialNameFr: 'Le Lion',
    celestialNameEn: 'Leo',
    greekNameFr: 'Léōn (Lion de Némée)',
    greekNameEn: 'Leon (Nemean Lion)',
    romanNameFr: 'Leo',
    romanNameEn: 'Leo',
    titleRoleFr: 'Le lion invulnérable du premier travail d’Héraclès',
    titleRoleEn: 'The invulnerable lion of Heracles’s first labor',
    symbol: '♌',
    accentHex: '#f59e0b',
    greekOriginWord: 'Λέων (Léōn)',
    whyThisNameFr:
      'Facile à reconnaître grâce à son « point d’interrogation inversé » (la Faucille) formant la crinière royale et le cœur brillant Régulus.',
    whyThisNameEn:
      'Immediately recognizable by the backward question-mark "Sickle" forming its mane and bright heart star Regulus.',
    mythStoryFr:
      'Terreur de la vallée de Némée, ce lion monstrueux possédait une peau si épaisse qu’aucune flèche ni épée ne pouvait la percer. Pour son tout premier travail, Héraclès l’affronta à mains nues dans sa caverne, l’étouffa puis utilisa les propres griffes du fauve pour revêtir sa fameuse peau impénétrable. Zeus immortalisa le roi des animaux au ciel.',
    mythStoryEn:
      'With hide impervious to bronze and iron, the Nemean Lion was defeated bare-handed by Heracles as his first labor. Zeus honored the fearsome beast by placing Leo among the zodiac stars.',
    astronomyFactFr:
      'Le Lion abrite le célèbre « Triplet du Lion » (trois galaxies spirales M65, M66, NGC 3628) et donne son nom à l’essaim des Léonides, capable de véritables tempêtes d’étoiles filantes.',
    astronomyFactEn:
      'Leo contains the Leo Triplet of spiral galaxies and lends its name to the famous Leonid meteor shower.',
    associatedMoonsFr: ['Régulus (« petit roi »)', 'Denebola', 'Triplet du Lion', 'Étoiles filantes des Léonides (novembre)'],
    associatedMoonsEn: ['Regulus', 'Denebola', 'Leo Triplet galaxies', 'Leonid meteors (November)'],
    funFactFr:
      'Régulus tourne tellement vite sur elle-même (1 rotation en 16 heures !) qu’elle est fortement aplatie comme une citrouille !',
    funFactEn:
      'Regulus spins so rapidly (once every ~16 hours) that centrifugal force visibly flattens its equator.',
  },
  {
    id: 'virgo',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z06 · Zodiaque',
    celestialNameFr: 'La Vierge',
    celestialNameEn: 'Virgo',
    greekNameFr: 'Astrée / Dicé (ou Perséphone)',
    greekNameEn: 'Astraea / Dike (or Persephone)',
    romanNameFr: 'Virgo',
    romanNameEn: 'Virgo',
    titleRoleFr: 'Déesse de la justice céleste et des moissons',
    titleRoleEn: 'Goddess of celestial justice and harvests',
    symbol: '♍',
    accentHex: '#e879f9',
    greekOriginWord: 'Παρθένος (Parthénos)',
    whyThisNameFr:
      'Représentée tenant un épi de blé symbolisé par l’étoile Spica (« l’épi »), elle marquait la saison des récoltes dans le monde méditerranéen.',
    whyThisNameEn:
      'Pictured holding a sheaf of wheat marked by bright star Spica, Virgo signaled harvest season.',
    mythStoryFr:
      'Astrée, fille de Zeus et de Thémis, fut la toute dernière immortelle à rester parmi les humains durant l’Âge d’or. Déçue par la guerre et l’injustice grandissante de l’Âge de fer, elle s’envola vers les cieux où elle devint la Vierge, portant juste à côté d’elle la Balance de la Justice. D’autres récits l’associent à Déméter ou sa fille Perséphone, liée aux récoltes.',
    mythStoryEn:
      'Astraea, goddess of innocence and justice, was the last immortal to leave Earth when the Golden Age faded. Rising to the stars as Virgo, she sits beside Libra’s scales — also linked by some poets to harvest goddess Demeter and Persephone.',
    astronomyFactFr:
      'Deuxième plus grande constellation du ciel entier, la Vierge abrite l’immense amas de galaxies de la Vierge (plus de 1 300 galaxies !) et le trou noir supermassif M87 photographié pour la première fois en 2019.',
    astronomyFactEn:
      'The sky’s second largest constellation, Virgo contains the Virgo Cluster of 1,300+ galaxies and supermassive black hole M87*.',
    associatedMoonsFr: ['Spica (l’Épi)', 'Amas de galaxies de la Vierge', 'Trou noir M87*', 'Galaxie du Sombrero (M104)'],
    associatedMoonsEn: ['Spica', 'Virgo Galaxy Cluster', 'M87* Black Hole', 'Sombrero Galaxy (M104)'],
    funFactFr:
      'C’est dans la constellation de la Vierge que se trouve la toute première image directe d’un trou noir jamais prise par l’humanité (M87*, Event Horizon Telescope).',
    funFactEn:
      'Humanity’s first-ever direct photograph of a black hole (M87*) sits right inside Virgo.',
  },
  {
    id: 'libra',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z07 · Zodiaque',
    celestialNameFr: 'La Balance',
    celestialNameEn: 'Libra',
    greekNameFr: 'Zygós (Balance de Thémis)',
    greekNameEn: 'Zygos (Scales of Themis)',
    romanNameFr: 'Libra',
    romanNameEn: 'Libra',
    titleRoleFr: 'La balance de justice brandie par Astrée/Dicé',
    titleRoleEn: 'The scales of justice held beside Virgo',
    symbol: '♎',
    accentHex: '#2dd4bf',
    greekOriginWord: 'Ζυγός (Zygós)',
    whyThisNameFr:
      'Seule constellation du zodiaque représentant un objet (et non un être vivant), elle évoque aussi l’égalité jour/nuit de l’équinoxe d’automne.',
    whyThisNameEn:
      'The only inanimate object in the zodiac, recalling the balanced day and night of the autumn equinox.',
    mythStoryFr:
      'À l’origine, les anciens Grecs considéraient ces étoiles comme les pinces géantes du Scorpion voisin ! Plus tard, elles devinrent la Balance sacrée de Thémis (et de sa fille Dicé/Astrée, la Vierge), qui pesait les actes des mortels pour garantir la justice cosmique et l’harmonie de l’Univers.',
    mythStoryEn:
      'Earlier Greeks viewed these stars as the claws of neighboring Scorpius; later traditions dedicated them as the golden scales of Themis and Astraea weighing human deeds.',
    astronomyFactFr:
      'Les noms arabes de ses deux étoiles principales témoignent encore de l’ancien lien avec le Scorpion : Zubenelgenubi (« pince sud ») et Zubeneschamali (« pince nord »).',
    astronomyFactEn:
      'Its brightest stars still remember Scorpius in their Arabic names: Zubenelgenubi ("southern claw") and Zubeneschamali ("northern claw").',
    associatedMoonsFr: ['Zubeneschamali (étoile teintée vert/bleu)', 'Zubenelgenubi', 'HD 140283 (« étoile Mathusalem »)'],
    associatedMoonsEn: ['Zubeneschamali', 'Zubenelgenubi', 'Methuselah Star (HD 140283)'],
    funFactFr:
      'La Balance héberge HD 140283, surnommée l’étoile Mathusalem : l’une des plus vieilles étoiles connues, presque aussi âgée que l’Univers lui-même !',
    funFactEn:
      'Libra hosts HD 140283 ("Methuselah"), one of the oldest known stars in the universe.',
  },
  {
    id: 'scorpius',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z08 · Zodiaque (Été)',
    celestialNameFr: 'Le Scorpion',
    celestialNameEn: 'Scorpius',
    greekNameFr: 'Skorpíos',
    greekNameEn: 'Skorpios',
    romanNameFr: 'Scorpius',
    romanNameEn: 'Scorpius',
    titleRoleFr: 'Le scorpion géant envoyé contre le chasseur Orion',
    titleRoleEn: 'The giant scorpion sent to humble Orion',
    symbol: '♏',
    accentHex: '#ef4444',
    greekOriginWord: 'Σκορπίος (Skorpíos)',
    whyThisNameFr:
      'Sa queue recourbée plongeant vers la Voie lactée et son cœur rouge sang (Antarès) en font l’une des rares constellations qui ressemblent vraiment à leur nom.',
    whyThisNameEn:
      'Its curving tail and fiery heart Antares make Scorpius one of the few constellations closely matching its namesake.',
    mythStoryFr:
      'Lorsque le chasseur Orion proclama avec arrogance qu’il allait exterminer toute vie sauvage sur Terre, Gaïa (ou Artémis selon les versions) fit surgir un scorpion géant pour le piquer mortellement. En récompense, le Scorpion reçut une place parmi les constellations du zodiaque, diamétralement opposé à Orion afin que leur duel ne puisse jamais reprendre.',
    mythStoryEn:
      'After Orion boasted he would wipe out all beasts on Earth, Gaia (or Artemis) sent a giant scorpion whose sting slew him. Both were set opposite one another across the sky.',
    astronomyFactFr:
      'Son étoile phare Antarès signifie littéralement « rival de Mars » (« Anti-Arès » en grec !) car sa couleur rouge flamboyante rivalise avec la planète Mars lorsqu’elles passent près l’une de l’autre.',
    astronomyFactEn:
      'Heart star Antares literally means "rival of Mars" ("Anti-Ares") in Greek because its fierce red glow matches the Red Planet.',
    associatedMoonsFr: ['Antarès (supergéante rouge)', 'Shaula (le dard)', 'Amas M6 (Papillon) & M7'],
    associatedMoonsEn: ['Antares (red supergiant)', 'Shaula (the stinger)', 'Butterfly Cluster (M6) & M7'],
    funFactFr:
      'Si Antarès était placée à la place du Soleil, sa surface engloutirait Mercure, Vénus, la Terre et Mars !',
    funFactEn:
      'If Antares replaced our Sun, it would swallow Mercury, Venus, Earth, and Mars.',
  },
  {
    id: 'sagittarius',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z09 · Zodiaque (Été)',
    celestialNameFr: 'Le Sagittaire',
    celestialNameEn: 'Sagittarius',
    greekNameFr: 'Chiron (ou Crotos, centaure archer)',
    greekNameEn: 'Chiron (or Crotus, centaur archer)',
    romanNameFr: 'Sagittarius',
    romanNameEn: 'Sagittarius',
    titleRoleFr: 'L’archer céleste visant le cœur du Scorpion et le centre galactique',
    titleRoleEn: 'The celestial archer aiming at the galactic core',
    symbol: '♐',
    accentHex: '#a855f7',
    greekOriginWord: 'Τοξότης (Toxótēs)',
    whyThisNameFr:
      'Bien qu’on le repère souvent grâce à son astérisme de la « Théière », son arc bandé pointe droit vers Antarès (le Scorpion) et vers le cœur de notre galaxie.',
    whyThisNameEn:
      'Often spotted via the "Teapot" asterism, its drawn bow aims straight toward Antares and the center of the Milky Way.',
    mythStoryFr:
      'La tradition associe le Sagittaire tantôt au centaure sage Chiron — médecin, astronome et précepteur d’Héraclès, d’Achille et de Jason — tantôt au satyre Crotos, inventeur de l’arc et ami des Muses. Chez Chiron, blessé par erreur par une flèche empoisonnée, Zeus mit fin à ses souffrances éternelles en l’élevant parmi les étoiles.',
    mythStoryEn:
      'Linked either to Chiron — wise centaur mentor of Achilles, Heracles, and Jason — or archer Crotus, Zeus placed this noble archer eternally among the zodiac stars.',
    astronomyFactFr:
      'C’est exactement dans la direction du Sagittaire que se trouve le centre de la Voie lactée et son trou noir supermassif Sagittarius A*, à 26 000 années-lumière de la Terre !',
    astronomyFactEn:
      'Sagittarius points directly toward the Milky Way’s center and its supermassive black hole, Sagittarius A* (26,000 light-years away).',
    associatedMoonsFr: ['Sagittarius A* (trou noir central)', 'Nébuleuse de la Lagune (M8)', 'Nébuleuse Trifide (M20)', 'Astérisme de la Théière'],
    associatedMoonsEn: ['Sagittarius A*', 'Lagoon Nebula (M8)', 'Trifid Nebula (M20)', 'Teapot asterism'],
    funFactFr:
      'En regardant vers le Sagittaire une nuit d’été sans pollution lumineuse, on contemple directement la partie la plus dense et la plus lumineuse de notre galaxie !',
    funFactEn:
      'Gazing toward Sagittarius on a clear summer night looks straight into the glowing core of our galaxy.',
  },
  {
    id: 'capricornus',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z10 · Zodiaque',
    celestialNameFr: 'Le Capricorne',
    celestialNameEn: 'Capricornus',
    greekNameFr: 'Aigókērōs (Pan ou Amalthée)',
    greekNameEn: 'Aigokeros (Pan or Amalthea)',
    romanNameFr: 'Capricornus',
    romanNameEn: 'Capricornus',
    titleRoleFr: 'La chèvre à queue de poisson liée à l’enfance de Zeus',
    titleRoleEn: 'The sea-goat tied to Zeus’s childhood and Pan',
    symbol: '♑',
    accentHex: '#4ade80',
    greekOriginWord: 'Αἰγόκερως (Aigókerōs)',
    whyThisNameFr:
      'Son nom donne le célèbre « Tropique du Capricorne », là où le Soleil brillait au solstice d’hiver dans l’Antiquité grecque.',
    whyThisNameEn:
      'It lends its name to Earth’s "Tropic of Capricorn", marking the ancient winter solstice.',
    mythStoryFr:
      'Deux légendes se croisent : celle de la chèvre nourricière Amalthée qui éleva Zeus caché en Crète (sa corne brisée devint la « corne d’abondance ») ; et celle du dieu Pan aux pattes de bouc qui, fuyant le monstre Typhon en plongeant dans le Nil, ne parvint à transformer que la moitié inférieure de son corps en poisson, créant cette curieuse créature chèvre-poisson.',
    mythStoryEn:
      'Linked to Amalthea (the goat that nursed baby Zeus, source of the cornucopia) and Pan (who dove into the Nile to flee Typhon, turning half-fish), giving rise to the mythical sea-goat.',
    astronomyFactFr:
      'Constellation discrète du ciel d’automne, le Capricorne abrite le bel amas globulaire M30 et l’étoile Deneb Algedi (« la queue de la chèvre »).',
    astronomyFactEn:
      'A modest autumn zodiac constellation featuring globular cluster M30 and Deneb Algedi.',
    associatedMoonsFr: ['Deneb Algedi', 'Algedi', 'Amas globulaire M30', 'Tropique du Capricorne'],
    associatedMoonsEn: ['Deneb Algedi', 'Algedi', 'M30 globular cluster', 'Tropic of Capricorn'],
    funFactFr:
      'En 1846, c’est exactement dans la constellation du Capricorne que la planète Neptune fut observée pour la toute première fois au télescope !',
    funFactEn:
      'Neptune was first spotted by telescope inside Capricornus in 1846.',
  },
  {
    id: 'aquarius',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z11 · Zodiaque',
    celestialNameFr: 'Le Verseau',
    celestialNameEn: 'Aquarius',
    greekNameFr: 'Hydrochóos (Ganymède / Deucalion)',
    greekNameEn: 'Hydrochoos (Ganymede / Deucalion)',
    romanNameFr: 'Aquarius',
    romanNameEn: 'Aquarius',
    titleRoleFr: 'Le porteur d’eau céleste versant le nectar divin',
    titleRoleEn: 'The celestial water-bearer pouring divine nectar',
    symbol: '♒',
    accentHex: '#0ea5e9',
    greekOriginWord: 'Ὑδροχόος (Hydrokhóos)',
    whyThisNameFr:
      'Dans le calendrier grec antique, le Soleil traversait le Verseau au cœur de la saison des pluies hivernales — d’où l’image de l’amphore versant de l’eau.',
    whyThisNameEn:
      'In ancient Greece, the Sun crossed Aquarius during the rainy winter season, inspiring the pouring water-bearer.',
    mythStoryFr:
      'Le plus souvent identifié au jeune prince troyen Ganymède — enlevé sur l’Olympe par Zeus sous forme d’aigle pour servir l’ambroisie et le nectar aux dieux — le Verseau est aussi parfois lié à Deucalion, le survivant du grand déluge envoyé par Zeus pour renouveler l’humanité.',
    mythStoryEn:
      'Most often identified as Ganymede — the Trojan youth pouring nectar for the Olympians — or Deucalion, survivor of Zeus’s great flood.',
    astronomyFactFr:
      'Le Verseau héberge l’une des plus célèbres et proches nébuleuses planétaires : la nébuleuse de l’Hélice (NGC 7293), surnommée « l’Œil de Dieu » !',
    astronomyFactEn:
      'Aquarius hosts the spectacular Helix Nebula (NGC 7293), famously nicknamed the "Eye of God".',
    associatedMoonsFr: ['Nébuleuse de l’Hélice (NGC 7293)', 'Nébuleuse Saturne (NGC 7009)', 'TRAPPIST-1 (7 exoplanètes)'],
    associatedMoonsEn: ['Helix Nebula', 'Saturn Nebula', 'TRAPPIST-1 exoplanet system'],
    funFactFr:
      'Le célèbre système TRAPPIST-1 et ses 7 exoplanètes de taille terrestre (dont plusieurs potentiellement habitables) se trouvent dans le Verseau !',
    funFactEn:
      'The remarkable TRAPPIST-1 system with seven Earth-sized exoplanets lies in Aquarius.',
  },
  {
    id: 'pisces',
    folder: 'zodiac',
    group: 'dwarf-cosmos',
    orderLabel: 'Z12 · Zodiaque',
    celestialNameFr: 'Les Poissons',
    celestialNameEn: 'Pisces',
    greekNameFr: 'Ichthýes (Aphrodite & Éros)',
    greekNameEn: 'Ichthyes (Aphrodite & Eros)',
    romanNameFr: 'Pisces',
    romanNameEn: 'Pisces',
    titleRoleFr: 'Aphrodite et Éros changés en poissons pour échapper à Typhon',
    titleRoleEn: 'Aphrodite and Eros transformed into fish to flee Typhon',
    symbol: '♓',
    accentHex: '#38bdf8',
    greekOriginWord: 'Ἰχθύες (Ichthýes)',
    whyThisNameFr:
      'Deux cordons d’étoiles délicats reliés par un nœud brillant (Alrescha) évoquent deux poissons attachés ensemble nageant dans le courant céleste.',
    whyThisNameEn:
      'Two delicate star cords tied by a knot (Alrescha) depict two fish swimming together.',
    mythStoryFr:
      'Lorsque le terrifiant monstre Typhon surgit pour attaquer les dieux de l’Olympe, la déesse Aphrodite (Vénus) et son fils Éros (Cupidon) plongèrent dans l’Euphrate et se changèrent en poissons pour lui échapper. Afin de ne pas se perdre dans les eaux agitées, ils se lièrent par la queue avec un ruban — exactement le « nœud » visible entre les deux poissons du ciel.',
    mythStoryEn:
      'Fleeing the monstrous Typhon, Aphrodite and her son Eros leapt into the Euphrates and turned into fish, tying their tails together with a cord so they would never lose each other.',
    astronomyFactFr:
      'Depuis deux millénaires, c’est dans la constellation des Poissons que se trouve aujourd’hui le point vernal (l’emplacement exact du Soleil à l’équinoxe de printemps).',
    astronomyFactEn:
      'Today, the vernal equinox — the Sun’s position on the first day of northern spring — lies inside Pisces.',
    associatedMoonsFr: ['Alrescha (« la corde »)', 'Galaxie spirale M74', 'Point vernal actuel'],
    associatedMoonsEn: ['Alrescha ("the cord")', 'M74 spiral galaxy', 'Current vernal equinox'],
    funFactFr:
      'Le mot grec « ichthýs » signifie « poisson » — et c’est en hommage à ce mythe qu’Aphrodite et son fils clôturent le grand cercle annuel du zodiaque.',
    funFactEn:
      'Greek "ichthys" simply means "fish", ending the classic 12-part zodiac circle with Aphrodite’s escape.',
  },
];
