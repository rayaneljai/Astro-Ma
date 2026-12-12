/**
 * Scientific & Mythological Star Catalog Metadata for the Interactive Star Map
 * Provides detailed physical telemetry and cultural history for named stars across constellations.
 */

export interface StarProfileMetadata {
  spectralClassFull: string;
  surfaceTempK: number;
  distanceLy: string;
  luminositySolar: string;
  scientificFr: string;
  scientificEn: string;
  mythologyFr: string;
  mythologyEn: string;
}

export const STAR_CATALOG_METADATA: Record<string, StarProfileMetadata> = {
  'Sirius': {
    spectralClassFull: 'A1V (Étoile blanche principale)',
    surfaceTempK: 9940,
    distanceLy: '8,6 al',
    luminositySolar: '25,4 × Soleil',
    scientificFr: 'Étoile la plus brillante du ciel nocturne (mag -1,46), formant un système binaire avec la naine blanche ultra-dense Sirius B.',
    scientificEn: 'Brightest star in the night sky (mag -1.46), paired in a binary orbit with the dense white dwarf Sirius B.',
    mythologyFr: 'Surnommée l’étoile du Chien ; en Égypte antique, son lever héliaque annonçait la crue fertile annuelle du Nil.',
    mythologyEn: 'Known as the Dog Star; in ancient Egypt its heliacal rising heralded the annual flooding of the Nile.',
  },
  'Bételgeuse': {
    spectralClassFull: 'M1-M2 Ia-ab (Supergéante rouge)',
    surfaceTempK: 3600,
    distanceLy: '548 al',
    luminositySolar: '126 000 × Soleil',
    scientificFr: 'Supergéante rouge colossale variable d’un rayon dépassant l’orbite de Mars ; candidate majeure à une explosion en supernova.',
    scientificEn: 'Pulsating red supergiant whose radius exceeds Mars’s orbit; expected to end as a Type II supernova.',
    mythologyFr: 'De l’arabe Yad al-Jauzā (« l’épaule du Géant »), marquant l’épaule droite du chasseur Orion.',
    mythologyEn: 'Derived from Arabic Yad al-Jauzā (“hand/shoulder of the Giant”), marking Orion’s eastern shoulder.',
  },
  'Rigel': {
    spectralClassFull: 'B8Ia (Supergéante bleue)',
    surfaceTempK: 12100,
    distanceLy: '863 al',
    luminositySolar: '120 000 × Soleil',
    scientificFr: 'Supergéante bleue brûlante éclairant la nébuleuse voisine de la Tête de Sorcière par son rayonnement ultraviolet intense.',
    scientificEn: 'Blazing blue supergiant illuminating the nearby Witch Head Nebula with fierce ultraviolet light.',
    mythologyFr: 'Signifie « le pied gauche du Géant » en arabe ; guides marins et explorateurs s’en servaient pour calibrer la latitude.',
    mythologyEn: 'Means “the Giant’s left foot” in Arabic; historically prized by celestial navigators across the oceans.',
  },
  'Bellatrix': {
    spectralClassFull: 'B2III (Géante bleue)',
    surfaceTempK: 21800,
    distanceLy: '250 al',
    luminositySolar: '9 211 × Soleil',
    scientificFr: 'Géante bleue très chaude consumant rapidement ses réserves d’hydrogène, environ 6 fois plus grande que le Soleil.',
    scientificEn: 'Hot blue giant rapidly burning through core hydrogen, roughly six times the solar radius.',
    mythologyFr: 'Nommée en latin « la Guerrière » ou « l’Amazone », formant l’épaule ouest d’Orion.',
    mythologyEn: 'Latin for “the Female Warrior”, forming the western shoulder of Orion the Hunter.',
  },
  'Alnitak': {
    spectralClassFull: 'O9.7Ib (Supergéante bleue triple)',
    surfaceTempK: 29500,
    distanceLy: '1 260 al',
    luminositySolar: '250 000 × Soleil',
    scientificFr: 'Système triple extrêmement énergétique ionisant la célèbre nébuleuse de la Flamme et la Tête de Cheval.',
    scientificEn: 'Ultraviolet-rich triple star system ionizing the neighboring Flame and Horsehead nebulae.',
    mythologyFr: 'Membre oriental des « Trois Rois Mages » formant le célèbre Baudrier d’Orion.',
    mythologyEn: 'Easternmost jewel of Orion’s Belt, known in many traditions as the Three Kings or Jacob’s Staff.',
  },
  'Alnilam': {
    spectralClassFull: 'B0Ia (Supergéante bleue)',
    surfaceTempK: 27000,
    distanceLy: '2 000 al',
    luminositySolar: '537 000 × Soleil',
    scientificFr: 'Une des étoiles les plus intrinsèquement lumineuses de notre bras galactique, entourée d’une bulle de vent stellaire rapide.',
    scientificEn: 'Among the most luminous supergiants in our galactic neighborhood, shedding mass via fierce stellar winds.',
    mythologyFr: 'De l’arabe Al-Niẓām (« le rang de perles »), trônant exactement au centre du Baudrier d’Orion.',
    mythologyEn: 'From Arabic Al-Niẓām (“string of pearls”), resting precisely at the center of Orion’s Belt.',
  },
  'Mintaka': {
    spectralClassFull: 'O9.5II (Binaire à éclipses multiple)',
    surfaceTempK: 29500,
    distanceLy: '1 200 al',
    luminositySolar: '190 000 × Soleil',
    scientificFr: 'Située presque exactement sur l’équateur céleste, se levant plein Est et se couchant plein Ouest.',
    scientificEn: 'Sits remarkably close to the celestial equator, rising due east and setting due west.',
    mythologyFr: 'De l’arabe Al-Manṭaqa (« la ceinture »), repère cardinal parfait pour les caravanes du désert.',
    mythologyEn: 'From Arabic Al-Manṭaqa (“the belt”), serving desert caravans for millennia as a pure east-west compass.',
  },
  'Polaris': {
    spectralClassFull: 'F7Ib (Céphéide supergéante jaune-blanche)',
    surfaceTempK: 6015,
    distanceLy: '433 al',
    luminositySolar: '1 260 × Soleil',
    scientificFr: 'Alignée à moins de 0,7° du pôle Nord céleste ; c’est aussi une étoile variable Céphéide servant d’étalon de distance.',
    scientificEn: 'Aligned within 0.7° of the north celestial pole and also a pulsating Cepheid variable distance anchor.',
    mythologyFr: 'La « Stella Maris » des navigateurs antiques, pivot immobile autour duquel semble tourner toute la voûte étoilée.',
    mythologyEn: 'Known as Stella Maris (“Star of the Sea”), the unmoving pivot of the northern sky.',
  },
  'Dubhé': {
    spectralClassFull: 'K0III (Géante orange binaire)',
    surfaceTempK: 4660,
    distanceLy: '123 al',
    luminositySolar: '316 × Soleil',
    scientificFr: 'Système binaire spectroscopique orangé marquant le bord supérieur de la Grande Casserole, pointant vers Polaris.',
    scientificEn: 'Orange giant binary system anchoring the outer lip of the Big Dipper pointing straight to Polaris.',
    mythologyFr: 'De l’arabe ẓahr ad-dubb al-akbar (« le dos du Grand Ours »), gardienne des cieux boréaux.',
    mythologyEn: 'From Arabic for “the back of the Great Bear”, one of the two timeless Pointer Stars.',
  },
  'Merak': {
    spectralClassFull: 'A1IVps (Sous-géante blanche)',
    surfaceTempK: 9377,
    distanceLy: '79,7 al',
    luminositySolar: '63 × Soleil',
    scientificFr: 'Étoile blanche rapide entourée d’un disque de poussières circumstellaires évoquant une ceinture de Kuiper naissante.',
    scientificEn: 'Hot white star surrounded by a warm debris disk reminiscent of an early Kuiper Belt.',
    mythologyFr: 'Signifie « les reins de l’Ourse » ; associée à Dubhé, elle trace le chemin vers l’Étoile Polaire.',
    mythologyEn: 'Arabic for “the loins of the Bear”; paired with Dubhe to guide travelers toward Polaris.',
  },
  'Alioth': {
    spectralClassFull: 'A1III-IVp (Étoile chimiquement particulière)',
    surfaceTempK: 9020,
    distanceLy: '82,6 al',
    luminositySolar: '102 × Soleil',
    scientificFr: 'Étoile la plus brillante de la Grande Ourse, dotée d’un champ magnétique oblique concentrant chrome et europium à ses pôles.',
    scientificEn: 'Brightest star of Ursa Major, possessing a strong tilted magnetic field creating chemical surface spots.',
    mythologyFr: 'Premier maillon de la queue de l’Ourse, jadis révérée comme l’étoile chef du Chariot céleste.',
    mythologyEn: 'Marks the root of the Great Bear’s tail and the first handle star of the Dipper.',
  },
  'Mizar': {
    spectralClassFull: 'A2V (Système quadruple)',
    surfaceTempK: 9000,
    distanceLy: '82,9 al',
    luminositySolar: '33,3 × Soleil',
    scientificFr: 'Première étoile double découverte au télescope (1617) ; forme avec Alcor un couple hiérarchique à 6 étoiles liées.',
    scientificEn: 'First binary resolved by telescope in 1617; forms a grand six-star hierarchy alongside visual companion Alcor.',
    mythologyFr: 'Le couple « Cheval et Cavalier » (Mizar et Alcor) servait autrefois de test d’acuité visuelle aux archers.',
    mythologyEn: 'Called “Horse and Rider” with Alcor, traditionally used by ancient armies to test keen eyesight.',
  },
  'Schedar': {
    spectralClassFull: 'K0IIIa (Géante orange)',
    surfaceTempK: 4552,
    distanceLy: '228 al',
    luminositySolar: '676 × Soleil',
    scientificFr: 'Géante évoluée 42 fois plus large que le Soleil ayant épuisé l’hydrogène de son cœur pour fusionner l’hélium.',
    scientificEn: 'Evolved orange giant 42 times wider than the Sun, fusing helium in its dense core.',
    mythologyFr: 'De l’arabe aṣ-ṣadr (« la poitrine »), ornant le cœur de la reine éthiopienne Cassiopée.',
    mythologyEn: 'From Arabic al-ṣadr (“the breast”), shining on the chest of Queen Cassiopeia.',
  },
  'Aldébaran': {
    spectralClassFull: 'K5III (Géante rouge-orange)',
    surfaceTempK: 3910,
    distanceLy: '65,3 al',
    luminositySolar: '439 × Soleil',
    scientificFr: 'Géante orange 44 fois plus vaste que le Soleil ; la sonde Pioneer 10 se dirige lentement vers sa région stellaire.',
    scientificEn: 'Swollen orange giant 44 times the Sun’s diameter; NASA’s Pioneer 10 spacecraft coasts toward its general direction.',
    mythologyFr: 'De l’arabe Al-Dabarān (« la Suivante »), car elle semble poursuivre l’amas des Pléiades à travers le ciel.',
    mythologyEn: 'Arabic for “the Follower”, perpetually trailing the Pleiades star cluster across the sky.',
  },
  'Véga': {
    spectralClassFull: 'A0Va (Étoile blanche en rotation rapide)',
    surfaceTempK: 9602,
    distanceLy: '25,0 al',
    luminositySolar: '40,1 × Soleil',
    scientificFr: 'Étoile étalon historique définissant la magnitude zéro ; elle tourne si vite (236 km/s) qu’elle est aplatie aux pôles.',
    scientificEn: 'Photometric standard defining zero magnitude; spins so rapidly (236 km/s) that it bulges markedly at its equator.',
    mythologyFr: '« L’Aigle plongeant » en arabe ; sera la future étoile Polaire de la Terre aux alentours de l’an 13 727.',
    mythologyEn: 'From Arabic “the Swooping Eagle”; Earth’s precession will make Vega the Pole Star around AD 13,727.',
  },
  'Altaïr': {
    spectralClassFull: 'A7V (Étoile blanche aplatie)',
    surfaceTempK: 7550,
    distanceLy: '16,7 al',
    luminositySolar: '10,6 × Soleil',
    scientificFr: 'L’une des étoiles les plus proches visibles à l’œil nu, effectuant un tour sur elle-même en moins de 9 heures.',
    scientificEn: 'One of Earth’s closest naked-eye stars, completing an entire rotation in under 9 hours.',
    mythologyFr: 'Dans la légende chinoise du Qixi, Altaïr (le Bouvier) rejoint Véga (la Tisserande) par-delà la rivière Voie lactée.',
    mythologyEn: 'In East Asian folklore, Altair (the Cowherd) crosses the Milky Way once a year to reunite with Vega.',
  },
  'Deneb': {
    spectralClassFull: 'A2Ia (Supergéante blanche)',
    surfaceTempK: 8525,
    distanceLy: '2 615 al',
    luminositySolar: '196 000 × Soleil',
    scientificFr: 'Colosse extraordinairement brillant visible à plus de 2 600 années-lumière avec autant d’éclat que les étoiles voisines.',
    scientificEn: 'Extraordinarily luminous supergiant shining brightly from more than 2,600 light-years away.',
    mythologyFr: 'De l’arabe Dhanab ad-Dajāja (« la queue de la Poule / du Cygne »), sommet nord du Triangle d’Été.',
    mythologyEn: 'Means “the tail of the Hen/Swan”, marking the northern vertex of the Summer Triangle.',
  },
  'Antarès': {
    spectralClassFull: 'M1.5Iab (Supergéante rouge binaire)',
    surfaceTempK: 3660,
    distanceLy: '550 al',
    luminositySolar: '75 900 × Soleil',
    scientificFr: 'Supergéante rouge d’un diamètre égal à 680 soleils ; si elle remplaçait notre Soleil, elle engloberait l’orbite de Mars.',
    scientificEn: 'Colossal red supergiant 680 times the Sun’s radius—large enough to swallow Mars if placed at our solar center.',
    mythologyFr: 'Son nom grec Ant-Ares signifie « la Rivale de Mars » en raison de son éclat rubis proche de l’écliptique.',
    mythologyEn: 'Greek for “Rival of Mars” due to its fierce crimson hue mirroring the Red Planet along the ecliptic.',
  },
  'Arcturus': {
    spectralClassFull: 'K1.5IIIpe (Géante rouge-orange)',
    surfaceTempK: 4286,
    distanceLy: '36,7 al',
    luminositySolar: '170 × Soleil',
    scientificFr: 'Étoile la plus brillante de l’hémisphère céleste Nord, traversant perpendiculairement le plan galactique à 122 km/s.',
    scientificEn: 'Brightest star of the northern celestial hemisphere, plunging steeply through the Milky Way disk at 122 km/s.',
    mythologyFr: 'En grec Arktouros (« le Gardien de l’Ourse »), veillant sans relâche derrière la Grande Ourse.',
    mythologyEn: 'Greek for “Guardian of the Bear”, forever trailing Ursa Major across the northern sky.',
  },
  'Capella': {
    spectralClassFull: 'G8III + G0III (Système quadruple)',
    surfaceTempK: 4970,
    distanceLy: '42,9 al',
    luminositySolar: '78,7 × Soleil',
    scientificFr: 'Duo serré de deux géantes jaunes orbitant en 104 jours, accompagné plus loin d’un couple de naines rouges.',
    scientificEn: 'Close pair of golden giant stars orbiting every 104 days, bound to a distant red dwarf pair.',
    mythologyFr: 'Signifie « la Petite Chèvre » en latin ; dans le mythe grec, c’est Amalthée qui nourrit Zeus enfant.',
    mythologyEn: 'Latin for “the Little She-Goat”, honoring Amalthea who nurtured infant Zeus on Mount Ida.',
  },
  'Procyon': {
    spectralClassFull: 'F5IV-V (Sous-géante jaune-blanche)',
    surfaceTempK: 6530,
    distanceLy: '11,5 al',
    luminositySolar: '6,9 × Soleil',
    scientificFr: 'Voisin stellaire très proche accompagné lui aussi d’une naine blanche compagnon (Procyon B).',
    scientificEn: 'Very close solar neighbor orbited by a faint white dwarf companion, Procyon B.',
    mythologyFr: 'Du grec Prokyōn (« Avant le Chien »), car cette étoile se lève juste avant Sirius aux latitudes méditerranéennes.',
    mythologyEn: 'Greek for “Before the Dog”, rising just ahead of Sirius across northern skies.',
  },
  'Spica': {
    spectralClassFull: 'B1III-IV (Binaire bleue serrée)',
    surfaceTempK: 25300,
    distanceLy: '250 al',
    luminositySolar: '20 512 × Soleil',
    scientificFr: 'Deux étoiles bleues massives orbitant en seulement 4 jours, si proches que leurs gravités les déforment en ellipsoïdes.',
    scientificEn: 'Pair of massive blue stars locked in a tight 4-day orbit, tidally distorted into egg shapes.',
    mythologyFr: '« L’Épi de blé » tenu par la déesse des moissons Déméter/Vierge, marquant le calendrier agricole antique.',
    mythologyEn: 'Latin for “Ear of Wheat”, held by the harvest goddess Virgo to mark ancient sowing calendars.',
  },
};

export function resolveStarMetadata(
  starName: string | undefined,
  spectralType: string | undefined,
  constellationName: string,
  constellationMythology: string,
  brightestFallbackDistanceLy: number
): StarProfileMetadata {
  if (starName) {
    const clean = starName.trim();
    const direct = STAR_CATALOG_METADATA[clean];
    if (direct) return direct;
    // Partial prefix match (e.g. "Polaris (Étoile Polaire)" or "Navi (Gamma Cas)")
    const matchedKey = Object.keys(STAR_CATALOG_METADATA).find(
      (k) => clean.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(clean.toLowerCase())
    );
    if (matchedKey) return STAR_CATALOG_METADATA[matchedKey];
  }

  const sp = (spectralType || 'A').charAt(0).toUpperCase();
  const spectralInfo: Record<string, { label: string; temp: number; lum: string }> = {
    O: { label: 'Classe O (Bleue ultra-chaude)', temp: 33000, lum: '90 000 × Soleil' },
    B: { label: 'Classe B (Géante / Naine bleue)', temp: 16500, lum: '4 500 × Soleil' },
    A: { label: 'Classe A (Étoile blanche)', temp: 8600, lum: '35 × Soleil' },
    F: { label: 'Classe F (Jaune-blanche)', temp: 6500, lum: '5,2 × Soleil' },
    G: { label: 'Classe G (Naine jaune type solaire)', temp: 5750, lum: '1,2 × Soleil' },
    K: { label: 'Classe K (Géante / Naine orangée)', temp: 4400, lum: '65 × Soleil' },
    M: { label: 'Classe M (Géante rouge froide)', temp: 3450, lum: '420 × Soleil' },
  };
  const info = spectralInfo[sp] || spectralInfo.A;

  return {
    spectralClassFull: info.label,
    surfaceTempK: info.temp,
    distanceLy: `~${brightestFallbackDistanceLy} al`,
    luminositySolar: info.lum,
    scientificFr: `Étoile membre de la figure principale de ${constellationName}. Sa couleur spectrale reflète une photosphère à ~${info.temp.toLocaleString('fr-FR')} K.`,
    scientificEn: `Key star tracing the asterism of ${constellationName}. Its spectral hue indicates a photosphere near ${info.temp.toLocaleString('en-US')} K.`,
    mythologyFr: constellationMythology,
    mythologyEn: `Part of the classical celestial lore of ${constellationName}.`,
  };
}
