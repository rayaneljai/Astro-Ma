import React, { useState, useEffect } from 'react';
import { PlanetData } from '../data/solarSystemData';
import { Language } from '../utils/i18n';
import { Sparkles, Maximize2, Globe, Orbit, Scale, Flame, Thermometer, Wind, Compass } from 'lucide-react';

interface PlanetaryInfographicViewProps {
  planet: PlanetData;
  language: Language;
  onExpandLightbox?: () => void;
  isLightbox?: boolean;
}

// Complete localized infographic metadata matching official Canadian Space Agency records
interface PlanetInfographicSpec {
  englishName: string;
  frenchName: string;
  sizeRatioEn: string;
  sizeRatioFr: string;
  massRatioEn: string;
  massRatioFr: string;
  yearValue: string;
  yearUnitEn: string;
  yearUnitFr: string;
  yearDescEn: string;
  yearDescFr: string;
  dayValue: string;
  dayUnitEn: string;
  dayUnitFr: string;
  dayDescEn: string;
  dayDescFr: string;
  tempValue: string;
  tempUnitEn: string;
  tempUnitFr: string;
  tempDescEn: string;
  tempDescFr: string;
  distanceRangeEn: string;
  distanceRangeFr: string;
  distanceDescEn: string;
  distanceDescFr: string;
  card1TitleEn: string;
  card1TitleFr: string;
  card1TextEn: string;
  card1TextFr: string;
  card2TitleEn: string;
  card2TitleFr: string;
  card2TextEn: string;
  card2TextFr: string;
  card3TitleEn: string;
  card3TitleFr: string;
  card3TextEn: string;
  card3TextFr: string;
}

const INFOGRAPHIC_SPECS: Record<string, PlanetInfographicSpec> = {
  mercury: {
    englishName: 'MERCURY',
    frenchName: 'MERCURE',
    sizeRatioEn: '2/5 THE SIZE OF EARTH',
    sizeRatioFr: '2/5 DE LA TAILLE DE LA TERRE',
    massRatioEn: '1/20 THE MASS OF EARTH',
    massRatioFr: '1/20 DE LA MASSE DE LA TERRE',
    yearValue: '88',
    yearUnitEn: 'ONE YEAR ON MERCURY',
    yearUnitFr: 'UNE ANNÉE SUR MERCURE',
    yearDescEn: 'Number of Earth days required for Mercury to orbit the Sun.',
    yearDescFr: 'Nombre de jours terrestres nécessaires à la révolution de Mercure autour du Soleil.',
    dayValue: '59',
    dayUnitEn: 'ONE DAY ON MERCURY',
    dayUnitFr: 'UN JOUR SUR MERCURE',
    dayDescEn: 'Number of Earth days required for one complete rotation on its axis.',
    dayDescFr: 'Nombre de jours terrestres nécessaires à une rotation complète sur son axe.',
    tempValue: '178',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Average temperature. Reaches up to 430 °C by day, plunging to -180 °C at night.',
    tempDescFr: 'Température moyenne. Le jour, elle peut s\'élever à 430 °C et la nuit, descendre à -180 °C.',
    distanceRangeEn: 'FROM 77 TO 222 MILLION KM',
    distanceRangeFr: 'DE 77 À 222 MILLIONS DE KM',
    distanceDescEn: 'Distance between Mercury and Earth depending on their orbital positions.',
    distanceDescFr: 'Distance entre Mercure et la Terre selon son orbite.',
    card1TitleEn: 'SMALLEST PLANET',
    card1TitleFr: 'LA PLUS PETITE',
    card1TextEn: 'Mercury is the smallest planet in the solar system, only ~40% larger than the Moon.',
    card1TextFr: 'Mercure est la plus petite planète du Système solaire. Elle n\'est qu\'environ 40% plus grosse que la Lune.',
    card2TitleEn: 'BIG SUN',
    card2TitleFr: 'GROS SOLEIL',
    card2TextEn: 'From Mercury, the Sun appears up to three times larger in the sky than from Earth.',
    card2TextFr: 'Sur Mercure, le Soleil peut sembler jusqu\'à trois fois plus gros que sur Terre.',
    card3TitleEn: 'NO MOONS',
    card3TitleFr: 'PAS DE LUNE',
    card3TextEn: 'Of all planets in the solar system, only Mercury and Venus have no natural moons.',
    card3TextFr: 'De toutes les planètes du Système solaire, seules Mercure et Vénus n\'ont pas de lune.'
  },
  venus: {
    englishName: 'VENUS',
    frenchName: 'VÉNUS',
    sizeRatioEn: '19/20 THE SIZE OF EARTH',
    sizeRatioFr: '19/20 DE LA TAILLE DE LA TERRE',
    massRatioEn: '4/5 THE MASS OF EARTH',
    massRatioFr: '4/5 DE LA MASSE DE LA TERRE',
    yearValue: '225',
    yearUnitEn: 'ONE YEAR ON VENUS',
    yearUnitFr: 'UNE ANNÉE SUR VÉNUS',
    yearDescEn: 'Number of Earth days to complete one orbit around the Sun.',
    yearDescFr: 'Nombre de jours terrestres pour effectuer un tour complet autour du Soleil.',
    dayValue: '243',
    dayUnitEn: 'ONE DAY ON VENUS',
    dayUnitFr: 'UN JOUR SUR VÉNUS',
    dayDescEn: 'Number of Earth days for one rotation. A day on Venus is longer than its year!',
    dayDescFr: 'Nombre de jours terrestres pour une rotation. Un jour y est plus long qu\'une année !',
    tempValue: '465',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Constant surface furnace day and night, hot enough to melt lead metal.',
    tempDescFr: 'Fournaise permanente jour et nuit, assez chaude pour faire fondre le plomb.',
    distanceRangeEn: 'FROM 38 TO 261 MILLION KM',
    distanceRangeFr: 'DE 38 À 261 MILLIONS DE KM',
    distanceDescEn: 'Closest planetary approach to Earth in our solar system.',
    distanceDescFr: 'Planète la plus proche de la Terre au plus fort de leur rapprochement.',
    card1TitleEn: 'HOTTEST PLANET',
    card1TitleFr: 'PLANÈTE LA PLUS CHAUDE',
    card1TextEn: 'Runaway greenhouse effect caused by a dense CO2 atmosphere and sulfuric acid clouds.',
    card1TextFr: 'Effet de serre emballé causé par une atmosphère dense de CO2 et d\'acide sulfurique.',
    card2TitleEn: 'RETROGRADE ROTATION',
    card2TitleFr: 'ROTATION RÉTROGRADE',
    card2TextEn: 'Venus spins backwards: the Sun rises in the west and sets in the east.',
    card2TextFr: 'Vénus tourne à l\'envers : le Soleil se lève à l\'ouest et se couche à l\'est.',
    card3TitleEn: 'CRUSHING PRESSURE',
    card3TitleFr: 'PRESSION ÉCRASANTE',
    card3TextEn: 'Atmospheric pressure of 92 bars at surface, equivalent to 900 meters deep underwater on Earth.',
    card3TextFr: 'Pression atmosphérique de 92 bars, équivalant à 900 m de profondeur sous l\'océan terrestre.'
  },
  earth: {
    englishName: 'EARTH',
    frenchName: 'LA TERRE',
    sizeRatioEn: '1X (REFERENCE SIZE, 12,742 KM)',
    sizeRatioFr: '1X (TAILLE DE RÉFÉRENCE, 12 742 KM)',
    massRatioEn: '1X (REFERENCE MASS, 5.97 × 10²⁴ KG)',
    massRatioFr: '1X (MASSE DE RÉFÉRENCE, 5.97 × 10²⁴ KG)',
    yearValue: '365',
    yearUnitEn: 'ONE YEAR ON EARTH',
    yearUnitFr: 'UNE ANNÉE SUR TERRE',
    yearDescEn: '365.26 days required for our orbital revolution around the Sun.',
    yearDescFr: '365,26 jours nécessaires à la révolution orbitale autour du Soleil.',
    dayValue: '24',
    dayUnitEn: 'HOURS PER DAY',
    dayUnitFr: 'HEURES PAR JOUR',
    dayDescEn: '23 hours 56 minutes and 4 seconds for one sidereal rotation.',
    dayDescFr: '23 heures 56 minutes et 4 secondes pour une rotation sidérale.',
    tempValue: '15',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Global average surface temperature, ranging from -89 °C to +57 °C.',
    tempDescFr: 'Température moyenne globale en surface, oscillant entre -89 °C et +57 °C.',
    distanceRangeEn: '149.6 MILLION KM FROM SUN',
    distanceRangeFr: '149,6 MILLIONS DE KM DU SOLEIL',
    distanceDescEn: '1 Astronomical Unit (AU), the fundamental cosmic yardstick.',
    distanceDescFr: '1 Unité Astronomique (UA), étalon fondamental des distances cosmiques.',
    card1TitleEn: 'OCEAN WORLD',
    card1TitleFr: 'MONDE OCÉANIQUE',
    card1TextEn: '71% of Earth\'s surface is covered with liquid water oceans, nurturing all known life.',
    card1TextFr: '71% de la surface est recouverte d\'océans d\'eau liquide, berceau de toute vie connue.',
    card2TitleEn: 'MAGNETOSPHERE',
    card2TitleFr: 'MAGNÉTOSPHÈRE',
    card2TextEn: 'A dynamic liquid iron core creates a protective magnetic shield generating northern auroras.',
    card2TextFr: 'Un noyau de fer liquide en fusion génère un bouclier magnétique produisant les aurores boréales.',
    card3TitleEn: 'ONE MOON',
    card3TitleFr: 'UNE SEULE LUNE',
    card3TextEn: 'The Moon stabilizes Earth\'s axial tilt at 23.4°, creating regular biological seasons.',
    card3TextFr: 'La Lune stabilise l\'axe d\'inclinaison à 23,4°, garantissant la régularité des saisons.'
  },
  mars: {
    englishName: 'MARS',
    frenchName: 'MARS',
    sizeRatioEn: '1/2 THE SIZE OF EARTH',
    sizeRatioFr: '2 FOIS PLUS PETITE QUE LA TERRE',
    massRatioEn: '1/10 THE MASS OF EARTH',
    massRatioFr: '10 FOIS PLUS LÉGÈRE QUE LA TERRE',
    yearValue: '687',
    yearUnitEn: 'ONE YEAR ON MARS',
    yearUnitFr: 'UNE ANNÉE SUR MARS',
    yearDescEn: 'Number of Earth days required to orbit the Sun once.',
    yearDescFr: 'Nombre de jours terrestres pour accomplir une révolution complète.',
    dayValue: '24.6',
    dayUnitEn: 'HOURS PER DAY (SOL)',
    dayUnitFr: 'HEURES PAR SOL',
    dayDescEn: 'One Martian sol lasts 24 hours, 39 minutes, and 35 seconds.',
    dayDescFr: 'Un sol martien dure 24 heures, 39 minutes et 35 secondes.',
    tempValue: '-55',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Average surface temperature. Up to +20 °C at equator in summer, down to -100 °C at night.',
    tempDescFr: 'Température moyenne. Jusqu\'à +20 °C l\'été à l\'équateur, jusqu\'à -100 °C la nuit.',
    distanceRangeEn: 'FROM 56 TO 401 MILLION KM',
    distanceRangeFr: 'DE 56 À 401 MILLIONS DE KM',
    distanceDescEn: 'Distance to Earth fluctuates widely along its elliptical orbit.',
    distanceDescFr: 'Distance à la Terre fluctuant grandement selon la mécanique orbitale.',
    card1TitleEn: 'OLYMPUS MONS',
    card1TitleFr: 'MONT OLYMPE',
    card1TextEn: 'Tallest volcano in the solar system, towering 26 km high — three times Mount Everest.',
    card1TextFr: 'Plus grand volcan bouclier du Système solaire, culminant à 26 km (3x l\'Everest).',
    card2TitleEn: 'VALLES MARINERIS',
    card2TitleFr: 'VALLES MARINERIS',
    card2TextEn: 'Grand canyon stretching over 4,000 km long and up to 7 km deep across the red planet.',
    card2TextFr: 'Canyon titanesque de 4 000 km de long et 7 km de profondeur.',
    card3TitleEn: 'WATER & ICE',
    card3TitleFr: 'EAU & GLACE',
    card3TextEn: 'Water ice is abundant at polar ice caps and trapped beneath the Martian regolith.',
    card3TextFr: 'Glace d\'eau abondante aux calottes polaires et piégée sous le régolithe martien.'
  },
  jupiter: {
    englishName: 'JUPITER',
    frenchName: 'JUPITER',
    sizeRatioEn: '11X THE SIZE OF EARTH',
    sizeRatioFr: '11 FOIS LA TAILLE DE LA TERRE',
    massRatioEn: '318X THE MASS OF EARTH',
    massRatioFr: '318 FOIS LA MASSE DE LA TERRE',
    yearValue: '12',
    yearUnitEn: 'EARTH YEARS PER REVOLUTION',
    yearUnitFr: 'ANNÉES TERRESTRES',
    yearDescEn: 'Takes nearly 12 Earth years to complete its expansive journey around the Sun.',
    yearDescFr: 'Prend près de 12 années terrestres pour boucler son périple autour du Soleil.',
    dayValue: '9.9',
    dayUnitEn: 'HOURS PER ROTATION',
    dayUnitFr: 'HEURES PAR ROTATION',
    dayDescEn: 'Fastest spinning planet in our solar system: one full rotation in under 10 hours.',
    dayDescFr: 'Rotation sur son axe la plus rapide de tout le Système solaire (~10h).',
    tempValue: '-145',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Average cloud deck temperature; core reaches tens of thousands of degrees.',
    tempDescFr: 'Température au sommet des nuages ; le cœur atteint des dizaines de milliers de degrés.',
    distanceRangeEn: 'FROM 588 TO 928 MILLION KM',
    distanceRangeFr: 'DE 588 À 928 MILLIONS DE KM',
    distanceDescEn: 'Orbiting at an average distance of 778 million km from the Sun.',
    distanceDescFr: 'Orbite à une distance moyenne de 778 millions de km du Soleil.',
    card1TitleEn: 'KING OF PLANETS',
    card1TitleFr: 'GÉANTE SUPRÊME',
    card1TextEn: 'More massive than all other planets in the solar system combined multiplied by 1.5.',
    card1TextFr: 'Plus massive que toutes les autres planètes réunies multipliées par 1,5.',
    card2TitleEn: 'GREAT RED SPOT',
    card2TitleFr: 'GRANDE TACHE ROUGE',
    card2TextEn: 'A monstrous cyclonic storm active for over 350 years, wider than planet Earth.',
    card2TextFr: 'Anticyclone titanesque actif depuis plus de 350 ans, plus large que la Terre.',
    card3TitleEn: '95 MOONS',
    card3TitleFr: '95 LUNES',
    card3TextEn: 'Ganymede is the largest moon in the solar system, even larger than planet Mercury.',
    card3TextFr: 'Ganymède est la plus grosse lune du Système solaire, plus grande que Mercure.'
  },
  saturn: {
    englishName: 'SATURN',
    frenchName: 'SATURNE',
    sizeRatioEn: '9X THE SIZE OF EARTH',
    sizeRatioFr: '9 FOIS LA TAILLE DE LA TERRE',
    massRatioEn: '95X THE MASS OF EARTH',
    massRatioFr: '95 FOIS LA MASSE DE LA TERRE',
    yearValue: '29',
    yearUnitEn: 'EARTH YEARS PER REVOLUTION',
    yearUnitFr: 'ANNÉES TERRESTRES',
    yearDescEn: 'Takes 29.4 Earth years to complete one wide orbit around the Sun.',
    yearDescFr: 'Nécessite 29,4 années terrestres pour accomplir son orbite autour du Soleil.',
    dayValue: '10.7',
    dayUnitEn: 'HOURS PER ROTATION',
    dayUnitFr: 'HEURES PAR ROTATION',
    dayDescEn: 'Rapid rotation gives Saturn an oblate, flattened shape at its poles.',
    dayDescFr: 'Rotation ultra-rapide aplatissant visiblement la planète à ses pôles.',
    tempValue: '-178',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Frigid cloud layers of liquid and crystalline ammonia and methane.',
    tempDescFr: 'Atmosphère glaciale de cristaux d\'ammoniac et de méthane en suspension.',
    distanceRangeEn: '1.2 TO 1.7 BILLION KM',
    distanceRangeFr: 'DE 1,2 À 1,7 MILLIARD DE KM',
    distanceDescEn: 'Sixth planet from the Sun, orbiting at 1.4 billion km.',
    distanceDescFr: 'Sixième planète du Système solaire, à 1,4 milliard de km du Soleil.',
    card1TitleEn: 'MAJESTIC RINGS',
    card1TitleFr: 'ANNEAUX MAJESTUEUX',
    card1TextEn: 'Rings span 282,000 km across but are only about 10 meters thick, composed of 99% pure water ice.',
    card1TextFr: 'Anneaux s\'étendant sur 282 000 km pour seulement quelques dizaines de mètres d\'épaisseur, faits à 99% d\'eau pure.',
    card2TitleEn: 'FLOATS ON WATER',
    card2TitleFr: 'FLOTTE SUR L\'EAU',
    card2TextEn: 'Saturn has the lowest density of any planet (0.69 g/cm³) — it would float in a giant bathtub!',
    card2TextFr: 'Densité inférieure à celle de l\'eau liquide (0,69 g/cm³) : elle flotterait dans un bain assez grand !',
    card3TitleEn: '274 MOONS RECORD',
    card3TitleFr: 'RECORD DE 274 LUNES',
    card3TextEn: 'Officially recognized moon king. Titan has a thick atmosphere and lakes of liquid methane.',
    card3TextFr: 'Record officiel absolu de lunes. Titan possède une atmosphère dense et des lacs d\'hydrocarbures.'
  },
  uranus: {
    englishName: 'URANUS',
    frenchName: 'URANUS',
    sizeRatioEn: '4X THE SIZE OF EARTH',
    sizeRatioFr: '4 FOIS LA TAILLE DE LA TERRE',
    massRatioEn: '15X THE MASS OF EARTH',
    massRatioFr: '15 FOIS LA MASSE DE LA TERRE',
    yearValue: '84',
    yearUnitEn: 'EARTH YEARS PER REVOLUTION',
    yearUnitFr: 'ANNÉES TERRESTRES',
    yearDescEn: 'Each pole gets 42 years of continuous sunlight followed by 42 years of darkness.',
    yearDescFr: 'Chaque pôle connaît 42 années d\'ensoleillement ininterrompu suivies de 42 ans de nuit.',
    dayValue: '17.2',
    dayUnitEn: 'HOURS PER ROTATION',
    dayUnitFr: 'HEURES PAR ROTATION',
    dayDescEn: 'Retrograde rotation spinning sideways relative to its orbital plane.',
    dayDescFr: 'Rotation rétrograde roulant littéralement sur son flanc orbital.',
    tempValue: '-197',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Coldest planetary atmosphere in the solar system, plunging down to -224 °C.',
    tempDescFr: 'Atmosphère la plus glaciale du Système solaire, descendant jusqu\'à -224 °C.',
    distanceRangeEn: '2.6 TO 3.1 BILLION KM',
    distanceRangeFr: 'DE 2,6 À 3,1 MILLIARDS DE KM',
    distanceDescEn: 'Discovered in 1781 by William Herschel using a telescope.',
    distanceDescFr: 'Découverte en 1781 par William Herschel au télescope.',
    card1TitleEn: 'TILTED 98 DEGREES',
    card1TitleFr: 'INCLINÉE À 98 DEGRÉS',
    card1TextEn: 'Its axis of rotation is nearly parallel to its orbit, likely caused by a primordial cosmic impact.',
    card1TextFr: 'Son axe de rotation est presque horizontal, résultat probable d\'un cataclysme cosmique préhistorique.',
    card2TitleEn: 'CYAN ATMOSPHERE',
    card2TitleFr: 'LUEUR CYAN',
    card2TextEn: 'Atmospheric methane absorbs red light, reflecting an ethereal aquamarine cyan glow.',
    card2TextFr: 'Le méthane gazeux absorbe les longueurs d\'onde rouges, donnant cette lueur bleu cyan immaculée.',
    card3TitleEn: '13 DARK RINGS',
    card3TitleFr: '13 ANNEAUX SOMBRES',
    card3TextEn: 'Surrounded by 13 narrow dark rings and 28 moons named after Shakespearean characters.',
    card3TextFr: 'Entourée de 13 anneaux étroits et de 28 lunes portant des noms d\'œuvres de Shakespeare.'
  },
  neptune: {
    englishName: 'NEPTUNE',
    frenchName: 'NEPTUNE',
    sizeRatioEn: '4X THE SIZE OF EARTH',
    sizeRatioFr: '4 FOIS LA TAILLE DE LA TERRE',
    massRatioEn: '17X THE MASS OF EARTH',
    massRatioFr: '17 FOIS LA MASSE DE LA TERRE',
    yearValue: '165',
    yearUnitEn: 'EARTH YEARS PER REVOLUTION',
    yearUnitFr: 'ANNÉES TERRESTRES',
    yearDescEn: 'Completed its first full orbit since discovery in 2011.',
    yearDescFr: 'A achevé sa première orbite complète depuis sa découverte en 2011.',
    dayValue: '16',
    dayUnitEn: 'HOURS PER ROTATION',
    dayUnitFr: 'HEURES PAR ROTATION',
    dayDescEn: 'Fast rotation drives supersonic wind jets and violent atmospheric storms.',
    dayDescFr: 'Rotation rapide engendrant des tempêtes cycloniques violentes.',
    tempValue: '-201',
    tempUnitEn: 'DEGREES CELSIUS',
    tempUnitFr: 'DEGRÉS CELSIUS',
    tempDescEn: 'Icy mantle of water, ammonia, and methane ices over an Earth-sized rocky core.',
    tempDescFr: 'Manteau de glaces d\'eau, d\'ammoniac et de méthane sur un noyau rocheux terrestre.',
    distanceRangeEn: '4.3 TO 4.7 BILLION KM',
    distanceRangeFr: 'DE 4,3 À 4,7 MILLIARDS DE KM',
    distanceDescEn: 'Furthest recognized major planet from the Sun (30 AU).',
    distanceDescFr: 'Planète majeure la plus éloignée du Soleil (30 Unités Astronomiques).',
    card1TitleEn: 'SUPERSONIC WINDS',
    card1TitleFr: 'VENTS SUPERSONIQUES',
    card1TextEn: 'Winds reach 2,000 km/h — the fastest recorded in the entire solar system.',
    card1TextFr: 'Bourrasques atteignant 2 000 km/h, les plus violentes de tout le Système solaire.',
    card2TitleEn: 'DISCOVERED BY MATH',
    card2TitleFr: 'DÉCOUVERTE PAR LE CALCUL',
    card2TextEn: 'Predicted by Urbain Le Verrier through mathematical orbital calculations before ever being observed.',
    card2TextFr: 'Prédite par déduction mathématique par Le Verrier avant toute observation télescopique.',
    card3TitleEn: 'GEYSERS ON TRITON',
    card3TitleFr: 'GEYSERS SUR TRITON',
    card3TextEn: 'Triton is a captured retrograde moon with cryovolcanoes shooting liquid nitrogen geysers.',
    card3TextFr: 'Triton est une lune rétrograde couverte de cryovolcans crachant de l\'azote liquide.'
  }
};

export const PlanetaryInfographicView: React.FC<PlanetaryInfographicViewProps> = ({
  planet,
  language,
  onExpandLightbox,
  isLightbox = false
}) => {
  // Allow user to toggle between English and French version on the image itself, defaulting to global language setting
  const [activeLang, setActiveLang] = useState<Language>(language);

  // Sync with global language setting when changed
  useEffect(() => {
    setActiveLang(language);
  }, [language]);

  const spec = INFOGRAPHIC_SPECS[planet.id] || INFOGRAPHIC_SPECS.mercury;
  const isEn = activeLang === 'en';

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Top Graphic Language Toggle Bar */}
      <div className="flex items-center justify-between px-2 py-1 bg-slate-950/70 border border-slate-800 rounded-lg text-xs">
        <div className="flex items-center gap-1.5 text-slate-300 font-orbitron text-[11px]">
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isEn ? 'Infographic Language:' : 'Langue de l\'affiche :'}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveLang('en')}
            className={`px-2.5 py-0.5 rounded text-[11px] font-orbitron font-semibold transition-all cursor-pointer ${
              isEn
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            English 🇬🇧
          </button>
          <button
            onClick={() => setActiveLang('fr')}
            className={`px-2.5 py-0.5 rounded text-[11px] font-orbitron font-semibold transition-all cursor-pointer ${
              !isEn
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            Français 🇫🇷
          </button>
        </div>
      </div>

      {/* Main Infographic Poster Rendering */}
      <div className={`relative rounded-2xl overflow-hidden border-2 shadow-2xl bg-black ${
        isEn ? 'border-cyan-500/50 glow-cyan' : 'border-red-500/50 glow-red'
      }`}>
        
        {/* If French selected, render the authentic French CSA poster */}
        {!isEn ? (
          <div className="relative group">
            <img
              src={planet.image}
              alt={`Infographie officielle ASC de ${planet.frenchName}`}
              className={`w-full h-auto object-contain ${
                isLightbox ? 'max-h-[85vh]' : 'cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-200'
              }`}
              onClick={onExpandLightbox}
            />
            {!isLightbox && onExpandLightbox && (
              <button
                onClick={onExpandLightbox}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 hover:text-white backdrop-blur-md cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Agrandir l'infographie</span>
              </button>
            )}
          </div>
        ) : (
          /* If English selected, render the pixel-perfect localized English CSA poster */
          <div 
            className={`relative w-full aspect-[4/3] sm:aspect-[16/11] p-4 sm:p-6 flex flex-col justify-between text-white font-sans select-none overflow-hidden bg-cover bg-center ${
              isLightbox ? 'max-h-[85vh] max-w-5xl mx-auto' : ''
            }`}
            style={{
              backgroundColor: '#03050c',
              backgroundImage: 'radial-gradient(ellipse at 25% 40%, rgba(20, 35, 60, 0.45) 0%, rgba(3, 5, 12, 0.95) 75%)',
            }}
            onClick={onExpandLightbox}
          >
            {/* Cosmic star dust background */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                backgroundImage: 'radial-gradient(1.5px 1.5px at 40px 60px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 160px 120px, #93c5fd, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 280px 240px, #fef08a, rgba(0,0,0,0)), radial-gradient(1px 1px at 450px 80px, #ffffff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 600px 320px, #38bdf8, rgba(0,0,0,0))',
                backgroundSize: '400px 400px',
              }}
            />

            {/* Top Bar: CSA Logo & Title */}
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-5 flex items-center justify-center text-red-500">
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                      <path d="M12 2L13.8 8.6L20 8.6L15 12.4L16.8 19L12 15.2L7.2 19L9 12.4L4 8.6L10.2 8.6L12 2Z" />
                    </svg>
                  </div>
                  <span className="text-[10px] tracking-wider text-slate-300 font-orbitron uppercase">
                    CANADIAN SPACE AGENCY
                  </span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black font-orbitron tracking-wider text-white drop-shadow-[0_2px_12px_rgba(255,255,255,0.4)]">
                  {spec.englishName}
                </h1>
                <div className="text-[11px] font-orbitron tracking-widest text-cyan-400 mt-0.5">
                  OFFICIAL SOLAR SYSTEM INFOGRAPHIC
                </div>
              </div>

              {/* Top Right: Planetary Scale Comparison vs Earth */}
              <div className="flex items-center gap-3 bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl backdrop-blur-sm">
                <div className="text-right">
                  <div className="text-[10px] text-cyan-300 font-bold uppercase font-orbitron">
                    {spec.englishName}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-white">
                    {spec.sizeRatioEn}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {spec.massRatioEn}
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-400/40 flex items-center justify-center text-blue-300">
                  <Scale className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Center Area: Celestial Globe + Primary 3 Telemetry Boxes */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center my-auto">
              
              {/* Left/Center: Realistic Planet Sphere with dynamic glow */}
              <div className="md:col-span-5 flex flex-col items-center justify-center relative">
                <div 
                  className="w-36 h-36 sm:w-52 sm:h-52 rounded-full relative shadow-[0_0_50px_rgba(6,182,212,0.35)] flex items-center justify-center overflow-hidden border border-white/20"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${planet.colors.glow} 0%, ${planet.colors.primary} 45%, ${planet.colors.secondary} 85%, #05070f 100%)`,
                  }}
                >
                  {/* Subtle surface cloud/terrain texture shading */}
                  <div 
                    className="absolute inset-0 opacity-40 mix-blend-overlay"
                    style={{
                      backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(255,255,255,0.8), transparent 60%)',
                    }}
                  />
                  {/* Atmospheric terminator shadow */}
                  <div 
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(105deg, transparent 40%, rgba(0,0,0,0.8) 75%, #000 100%)',
                    }}
                  />
                </div>

                {/* Distance Badge */}
                <div className="mt-3 text-center bg-slate-950/80 border border-slate-800 px-3 py-1 rounded-full">
                  <span className="text-[10px] text-cyan-300 font-orbitron font-semibold uppercase">
                    {spec.distanceRangeEn}
                  </span>
                  <div className="text-[9px] text-slate-400">
                    {spec.distanceDescEn}
                  </div>
                </div>
              </div>

              {/* Right: 3 Official CSA Telemetry Metric Boxes */}
              <div className="md:col-span-7 grid grid-cols-3 gap-2.5">
                
                {/* Metric 1: Year Duration */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between backdrop-blur-sm">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black font-orbitron text-amber-400">
                      {spec.yearValue}
                    </div>
                    <div className="text-[10px] sm:text-xs font-bold text-white font-orbitron uppercase tracking-wider mt-0.5">
                      {spec.yearUnitEn}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-2 leading-tight">
                    {spec.yearDescEn}
                  </p>
                </div>

                {/* Metric 2: Day Duration */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between backdrop-blur-sm">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black font-orbitron text-cyan-400">
                      {spec.dayValue}
                    </div>
                    <div className="text-[10px] sm:text-xs font-bold text-white font-orbitron uppercase tracking-wider mt-0.5">
                      {spec.dayUnitEn}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-2 leading-tight">
                    {spec.dayDescEn}
                  </p>
                </div>

                {/* Metric 3: Average Temperature */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between backdrop-blur-sm">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black font-orbitron text-rose-400">
                      {spec.tempValue}
                    </div>
                    <div className="text-[10px] sm:text-xs font-bold text-white font-orbitron uppercase tracking-wider mt-0.5">
                      {spec.tempUnitEn}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-2 leading-tight">
                    {spec.tempDescEn}
                  </p>
                </div>

              </div>

            </div>

            {/* Bottom Row: 3 Scientific Highlights Cards + Canadian Flag Wordmark */}
            <div className="relative z-10 pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full sm:w-auto flex-1">
                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] font-bold font-orbitron text-amber-300 uppercase">
                    {spec.card1TitleEn}
                  </div>
                  <div className="text-[10px] text-slate-300 leading-tight mt-0.5">
                    {spec.card1TextEn}
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] font-bold font-orbitron text-cyan-300 uppercase">
                    {spec.card2TitleEn}
                  </div>
                  <div className="text-[10px] text-slate-300 leading-tight mt-0.5">
                    {spec.card2TextEn}
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="text-[10px] font-bold font-orbitron text-rose-300 uppercase">
                    {spec.card3TitleEn}
                  </div>
                  <div className="text-[10px] text-slate-300 leading-tight mt-0.5">
                    {spec.card3TextEn}
                  </div>
                </div>
              </div>

              {/* Official Canada wordmark with red flag */}
              <div className="flex items-center gap-2 pl-2 shrink-0">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-black/60 border border-slate-800 text-[11px] font-bold tracking-wider text-slate-200">
                  <span className="w-3.5 h-2.5 bg-red-600 inline-flex items-center justify-center text-[7px] text-white">🇨🇦</span>
                  <span>Canada</span>
                </div>
              </div>

            </div>

            {!isLightbox && onExpandLightbox && (
              <button
                onClick={onExpandLightbox}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 hover:text-white backdrop-blur-md cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Expand Infographic</span>
              </button>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
