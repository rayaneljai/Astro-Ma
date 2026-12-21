import React from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  Globe,
  Database,
  Server,
  Radio,
  Camera,
  Cookie,
  Lock,
  UserCheck,
  Users,
  Mail,
  FileText,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface PrivacyPolicyModalProps {
  onBack: () => void;
}

interface PolicySection {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  titleFr: string;
  titleEn: string;
  bodyFr: string;
  bodyEn: string;
  bulletsFr?: string[];
  bulletsEn?: string[];
  gridFr?: Array<{ label: string; value: string; colorClass: string }>;
  gridEn?: Array<{ label: string; value: string; colorClass: string }>;
  externalLink?: { labelFr: string; labelEn: string; href: string };
}

const POLICY_SECTIONS: PolicySection[] = [
  {
    id: 'scope',
    icon: Globe,
    accentClass: 'text-cyan-500',
    titleFr: '1. Identité, mission éducative et champ d’application',
    titleEn: '1. Identity, Educational Mission & Scope',
    bodyFr:
      'La présente politique de confidentialité explique de manière transparente comment l’application éducative et scientifique Astro-Ma collecte, utilise, stocke et protège vos informations lorsque vous explorez le Système solaire 3D, l’Observatoire, les actualités NASA, la mythologie grecque, les fiches PDF ou les fonctionnalités communautaires.',
    bodyEn:
      'This Privacy Policy transparently explains how the educational and scientific application Astro-Ma collects, uses, stores, and safeguards your information when exploring the 3D Solar System, Observatory, NASA live feed, Greek mythology module, PDF sheets, and community features.',
    bulletsFr: [
      'Astro-Ma est un projet à vocation éducative et de vulgarisation scientifique, sans publicité comportementale ni vente de données personnelles.',
      'La majorité des modules (simulation 3D, fiches planétaires, mythologie grecque, quiz, structure interne, export PDF) fonctionnent intégralement sans création de compte.',
      'Les données personnelles ne sont traitées que dans la stricte mesure nécessaire au fonctionnement des fonctionnalités que vous activez volontairement.',
    ],
    bulletsEn: [
      'Astro-Ma is an educational and scientific outreach project with no behavioral advertising and no sale of personal data.',
      'Most modules (3D simulation, planetary dossiers, Greek mythology, quizzes, internal structure, PDF export) work completely without creating an account.',
      'Personal data is processed strictly to deliver the optional features you explicitly choose to activate.',
    ],
  },
  {
    id: 'accounts',
    icon: UserCheck,
    accentClass: 'text-emerald-500',
    titleFr: '2. Données collectées et comptes utilisateurs (optionnels)',
    titleEn: '2. Data Collected & Optional User Accounts',
    bodyFr:
      'Si vous choisissez de créer un profil afin de synchroniser votre progression ou sauvegarder votre journal de bord, seules les données strictement utiles à votre espace personnel sont enregistrées.',
    bodyEn:
      'If you choose to create a profile to sync your progress or save your observation logbook, only the information strictly required for your personal workspace is recorded.',
    gridFr: [
      {
        label: 'Méthodes d’authentification',
        value:
          'Adresse e-mail & mot de passe haché, vérification OTP par numéro de téléphone, ou connexion OAuth Google / Microsoft (aucun mot de passe tiers stocké).',
        colorClass: 'text-cyan-400',
      },
      {
        label: 'Contenus créés par l’utilisateur',
        value:
          'Notes du Journal de bord, objets favoris, dossiers sauvegardés en Recherches Spatiales, résultats de quiz, badges et XP obtenus.',
        colorClass: 'text-emerald-400',
      },
      {
        label: 'Profil affiché en mode équipe',
        value:
          'Pseudonyme choisi et score de mission temporaire lors des défis communautaires ou séances d’observation partagée.',
        colorClass: 'text-amber-400',
      },
      {
        label: 'Ce que nous ne collectons pas',
        value:
          'Aucune donnée bancaire, aucun historique de navigation externe, aucun identifiant publicitaire et aucune donnée biométrique.',
        colorClass: 'text-rose-400',
      },
    ],
    gridEn: [
      {
        label: 'Authentication Methods',
        value:
          'Email & hashed password, phone OTP verification, or Google / Microsoft OAuth sign-in (third-party passwords are never stored).',
        colorClass: 'text-cyan-400',
      },
      {
        label: 'User-Generated Content',
        value:
          'Observation logbook notes, bookmarked celestial bodies, saved Space Research dossiers, quiz results, badges, and earned XP.',
        colorClass: 'text-emerald-400',
      },
      {
        label: 'Team Mode Display Profile',
        value:
          'Chosen nickname and temporary mission score during community challenges or shared observation sessions.',
        colorClass: 'text-amber-400',
      },
      {
        label: 'What We Do Not Collect',
        value:
          'No payment data, no external browsing history, no advertising identifiers, and no biometric profiles.',
        colorClass: 'text-rose-400',
      },
    ],
  },
  {
    id: 'local-storage',
    icon: Database,
    accentClass: 'text-sky-500',
    titleFr: '3. Stockage local sur votre appareil (localStorage & IndexedDB)',
    titleEn: '3. Local Device Storage (localStorage & IndexedDB)',
    bodyFr:
      'Pour offrir une navigation fluide, rapide et disponible hors-ligne, Astro-Ma stocke certaines informations directement dans votre navigateur. Ces données restent sur votre appareil et peuvent être effacées à tout moment depuis les paramètres du navigateur ou le bouton de purge du cache hors-ligne.',
    bodyEn:
      'To deliver a fast, smooth, and offline-capable experience, Astro-Ma stores certain data locally inside your browser. These records remain on your device and can be cleared anytime through your browser settings or the offline cache clear button.',
    bulletsFr: [
      'IndexedDB (cache hors-ligne ASC) : conservation locale des fiches planétaires de l’Agence spatiale canadienne afin de les consulter et exporter en PDF sans connexion internet.',
      'localStorage — préférences : thème visuel (sombre/clair), langue (FR/EN), réglages audio/voix de synthèse, paramètres graphiques et filtres actifs.',
      'localStorage — progression : favoris planétaires, succès débloqués, notes locales du journal et cache temporaire des métadonnées d’images NASA.',
      'Génération PDF locale : les fiches PDF (planètes, astres, mythologie, métier d’astronaute, structures internes) sont générées directement côté client dans votre navigateur et ne sont pas téléversées vers un serveur.',
    ],
    bulletsEn: [
      'IndexedDB (CSA offline cache): stores Canadian Space Agency planetary sheets locally so they can be browsed and exported to PDF without internet access.',
      'localStorage — preferences: visual theme (dark/light), language (FR/EN), audio/speech synthesis settings, graphics options, and active filters.',
      'localStorage — progress: planetary favorites, unlocked achievements, local logbook notes, and temporary NASA image metadata cache.',
      'Local PDF generation: PDF sheets (planets, celestial bodies, mythology, astronaut career, internal structures) are built directly inside your browser and are never uploaded to a server.',
    ],
  },
  {
    id: 'third-party-apis',
    icon: Server,
    accentClass: 'text-purple-500',
    titleFr: '4. Services tiers, sources scientifiques et proxy d’images NASA',
    titleEn: '4. Third-Party Services, Scientific Sources & NASA Image Proxy',
    bodyFr:
      'Afin d’afficher des données astronomiques authentiques et à jour, Astro-Ma interroge des API publiques officielles ainsi que des services spécialisés. Seules les requêtes techniques indispensables (ex. terme de recherche céleste ou date sélectionnée) sont transmises.',
    bodyEn:
      'To present authentic, up-to-date astronomical data, Astro-Ma queries official public APIs and specialized services. Only strictly required technical parameters (such as a celestial search term or selected date) are transmitted.',
    bulletsFr: [
      'NASA APOD & NASA Image and Video Library (api.nasa.gov / images-api.nasa.gov) : récupération de l’image astronomique du jour et des photographies officielles de chaque astre.',
      'Proxy d’images NASA interne (/api/nasa/image-proxy) : relais strictement restreint à une liste blanche de domaines officiels NASA/JPL afin d’afficher et intégrer les photographies dans vos fiches PDF sans erreur de sécurité CORS. Aucune image personnelle n’y transite et aucune URL arbitraire n’est acceptée.',
      'Météo spatiale (NASA DONKI & NOAA SWPC) : flux en temps réel des éruptions solaires, tempêtes géomagnétiques (indice Kp) et paramètres de radiation UV.',
      'Agence spatiale canadienne (ASC/CSA) : références documentaires publiques, missions canadiennes (Canadarm, RADARSAT, Artemis II) et fiches planétaires.',
      'Assistant IA (SolarX IA — Google Gemini, uniquement sur demande) : lorsqu’un utilisateur soumet volontairement une question à l’assistant IA, son message est transmis au service pour générer la réponse. Évitez de saisir des informations personnelles sensibles dans ces requêtes.',
    ],
    bulletsEn: [
      'NASA APOD & NASA Image and Video Library (api.nasa.gov / images-api.nasa.gov): retrieves the Astronomy Picture of the Day and official photographs for each celestial body.',
      'Internal NASA image proxy (/api/nasa/image-proxy): strictly restricted to an allowlist of official NASA/JPL domains to display and embed NASA photos inside PDF exports without CORS errors. No arbitrary URLs or personal images are accepted.',
      'Space weather (NASA DONKI & NOAA SWPC): real-time feeds for solar flares, geomagnetic storms (Kp index), and UV radiation indicators.',
      'Canadian Space Agency (CSA/ASC): public documentary references, Canadian mission milestones (Canadarm, RADARSAT, Artemis II), and planetary sheets.',
      'AI Assistant (SolarX AI — Google Gemini, on-demand only): when you voluntarily send a question, only that prompt is transmitted to generate a response. Please avoid entering sensitive personal details.',
    ],
    externalLink: {
      labelFr: 'Consulter la politique de confidentialité de l’ASC',
      labelEn: 'View the Canadian Space Agency Privacy Notice',
      href: 'https://www.asc-csa.gc.ca/',
    },
  },
  {
    id: 'realtime',
    icon: Radio,
    accentClass: 'text-indigo-500',
    titleFr: '5. Fonctionnalités temps réel et salles collaboratives',
    titleEn: '5. Real-Time Features & Collaborative Rooms',
    bodyFr:
      'Les défis d’équipe, le mode observation partagée et les tableaux communautaires utilisent des connexions temps réel (WebSockets) limitées à la durée de votre session.',
    bodyEn:
      'Team challenges, shared observation mode, and community leaderboards use ephemeral real-time connections (WebSockets) scoped to the active session.',
    bulletsFr: [
      'Les événements transmis concernent uniquement l’état de jeu ou de simulation (astre ciblé, progression du quiz, pseudonyme choisi et score).',
      'Ne saisissez jamais d’informations personnelles privées (nom complet, adresse, téléphone) comme pseudonyme de salle partagée.',
    ],
    bulletsEn: [
      'Transmitted events contain only game or simulation state (targeted celestial body, quiz progress, chosen nickname, and score).',
      'Never enter private personal information (full name, address, phone number) as a shared room nickname.',
    ],
  },
  {
    id: 'permissions',
    icon: Camera,
    accentClass: 'text-amber-500',
    titleFr: '6. Capteurs, microphone, caméra et géolocalisation (optionnels)',
    titleEn: '6. Optional Sensors: Microphone, Camera & Geolocation',
    bodyFr:
      'Certains modules immersifs peuvent demander l’autorisation d’accéder aux capteurs de votre appareil via les API standard du navigateur. Ces permissions sont toujours facultatives et révocables à tout moment.',
    bodyEn:
      'Certain immersive modules may request access to device sensors via standard browser APIs. These permissions are always optional and can be revoked anytime.',
    bulletsFr: [
      'Microphone (Navigation vocale) : utilisé uniquement pour reconnaître vos commandes vocales (Web Speech API) afin de naviguer entre les sections. Aucun enregistrement audio n’est archivé par Astro-Ma.',
      'Caméra & capteurs d’orientation (Mode Réalité Augmentée des constellations) : affichés en direct sur votre écran pour superposer les étoiles. Aucun flux vidéo ni capture caméra n’est transmis ni sauvegardé sur un serveur.',
      'Géolocalisation approximative (Carte du ciel nocturne) : utilisée uniquement pour calculer l’altitude et l’azimut des astres visibles au-dessus de votre horizon local.',
    ],
    bulletsEn: [
      'Microphone (Voice navigation): used strictly to recognize spoken commands (Web Speech API) to navigate between views. No audio recordings are archived by Astro-Ma.',
      'Camera & orientation sensors (AR Constellations mode): rendered live on your device to overlay constellations. No video stream or photo is uploaded or stored on any server.',
      'Approximate geolocation (Night sky map): used solely to compute the altitude and azimuth of celestial objects above your local horizon.',
    ],
  },
  {
    id: 'cookies',
    icon: Cookie,
    accentClass: 'text-orange-500',
    titleFr: '7. Cookies, traceurs et absence de publicité ciblée',
    titleEn: '7. Cookies, Trackers & Zero Targeted Advertising',
    bodyFr:
      'Astro-Ma n’utilise aucun cookie publicitaire tiers, aucun pixel de reciblage marketing et aucun outil de profilage commercial. Seuls les mécanismes techniques indispensables au maintien d’une session authentifiée ou à la mémorisation de vos préférences d’affichage sont employés.',
    bodyEn:
      'Astro-Ma uses no third-party advertising cookies, no marketing retargeting pixels, and no commercial profiling tools. Only strictly technical storage required for authenticated sessions or display preferences is used.',
  },
  {
    id: 'security',
    icon: Lock,
    accentClass: 'text-teal-500',
    titleFr: '8. Sécurité, chiffrement et durée de conservation',
    titleEn: '8. Security, Encryption & Data Retention',
    bodyFr:
      'Nous appliquons des mesures techniques raisonnables pour préserver la confidentialité et l’intégrité des données échangées.',
    bodyEn:
      'We apply reasonable technical safeguards to protect the confidentiality and integrity of exchanged data.',
    bulletsFr: [
      'Toutes les communications entre votre navigateur et les serveurs utilisent le protocole chiffré HTTPS / TLS.',
      'Le proxy d’images NASA applique une validation stricte du nom d’hôte, du protocole HTTPS, du type MIME image/*, un délai maximal d’expiration et une limite de taille.',
      'Les données locales (localStorage / IndexedDB) demeurent sur votre appareil jusqu’à leur suppression par vos soins ou la réinitialisation du cache.',
      'Les données liées à un compte optionnel sont conservées tant que le compte reste actif et sont supprimées sur demande expresse.',
    ],
    bulletsEn: [
      'All communications between your browser and servers use encrypted HTTPS / TLS connections.',
      'The NASA image proxy enforces strict hostname allowlisting, HTTPS-only URLs, image/* MIME validation, request timeouts, and size limits.',
      'Local data (localStorage / IndexedDB) stays on your device until you remove it or clear browser storage.',
      'Data tied to an optional account is kept while the account remains active and deleted upon explicit request.',
    ],
  },
  {
    id: 'rights',
    icon: FileText,
    accentClass: 'text-blue-500',
    titleFr: '9. Vos droits (RGPD, Loi 25 Québec & LPRPDE Canada)',
    titleEn: '9. Your Privacy Rights (GDPR, Quebec Law 25 & PIPEDA)',
    bodyFr:
      'Conformément aux principes internationaux de protection des renseignements personnels (RGPD en Europe, Loi 25 au Québec et LPRPDE au Canada), vous disposez des droits suivants :',
    bodyEn:
      'In accordance with international privacy frameworks (GDPR in Europe, Quebec Law 25, and Canada’s PIPEDA), you hold the following rights:',
    bulletsFr: [
      'Droit d’accès et d’information : connaître les données éventuellement associées à votre compte et la façon dont elles sont traitées.',
      'Droit de rectification : corriger vos notes du journal de bord, votre pseudonyme ou vos préférences à tout moment.',
      'Droit à la portabilité : exporter vos fiches planétaires, recherches et rapports directement au format PDF.',
      'Droit à l’effacement : supprimer vos données locales depuis votre navigateur ou demander la suppression définitive de votre compte.',
      'Droit d’opposition et retrait du consentement : désactiver les autorisations optionnelles (micro, caméra, géolocalisation, mode IA) sans perdre l’accès aux modules éducatifs.',
    ],
    bulletsEn: [
      'Right of access: know what data, if any, is tied to your account and how it is processed.',
      'Right of rectification: edit your logbook notes, nickname, or preferences at any time.',
      'Right to portability: export planetary dossiers, research reports, and mythology guides directly to PDF.',
      'Right to erasure: wipe local device records in your browser or request permanent account deletion.',
      'Right to object & withdraw consent: disable optional permissions (microphone, camera, geolocation, AI mode) without losing access to educational modules.',
    ],
  },
  {
    id: 'minors',
    icon: Users,
    accentClass: 'text-pink-500',
    titleFr: '10. Protection des jeunes publics et usage scolaire',
    titleEn: '10. Protection of Minors & Classroom Use',
    bodyFr:
      'Astro-Ma est conçu pour être sûr pour les élèves, enseignants et passionnés de tout âge. Aucune collecte intentionnelle de renseignements personnels sensibles auprès de mineurs n’est effectuée. En contexte scolaire ou familial, nous recommandons l’utilisation sans compte (mode local) et l’emploi de pseudonymes anonymes lors des quiz d’équipe.',
    bodyEn:
      'Astro-Ma is designed to be safe for students, educators, and enthusiasts of all ages. We do not knowingly collect sensitive personal information from minors. For classroom or family use, we recommend browsing without an account (local mode) and choosing anonymous nicknames during team quizzes.',
  },
  {
    id: 'contact',
    icon: Mail,
    accentClass: 'text-cyan-400',
    titleFr: '11. Mises à jour de cette politique et contact',
    titleEn: '11. Policy Updates & Contact',
    bodyFr:
      'Cette politique peut être mise à jour lorsque de nouvelles fonctionnalités scientifiques ou exigences réglementaires sont ajoutées à Astro-Ma. Pour toute question relative à la confidentialité, pour signaler un problème ou exercer vos droits d’accès et de suppression, contactez le responsable du projet :',
    bodyEn:
      'This policy may be updated as new scientific features or regulatory requirements are added to Astro-Ma. For any privacy inquiry, issue report, or access/deletion request, please contact the project maintainer:',
    bulletsFr: [
      'Contact confidentialité : rayaneljai.pro@gmail.com',
      'Délai de réponse indicatif : sous 30 jours calendaires.',
      'Dernière révision : décembre 2026.',
    ],
    bulletsEn: [
      'Privacy contact: rayaneljai.pro@gmail.com',
      'Target response time: within 30 calendar days.',
      'Last updated: December 2026.',
    ],
  },
];

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  return (
    <div className="w-full flex-1 flex flex-col max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Top Bar with back */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-cyan-600 hover:text-cyan-700'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-slate-500 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-500 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">
              {t('privacyMainMenu')}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span
              className={`text-xs font-bold tracking-widest uppercase font-orbitron ${
                isLight ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {t('privacyLegalTag')}
            </span>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {t('privacyTitle')}
            </h2>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
            isLight
              ? 'bg-white/90 border-slate-300 text-slate-700 shadow-sm'
              : 'bg-slate-900/80 border-slate-700 text-slate-300'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t('privacyLegalBadge')}</span>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`p-6 sm:p-8 rounded-2xl border shadow-2xl backdrop-blur-xl space-y-6 text-xs sm:text-sm leading-relaxed ${
          isLight
            ? 'bg-white/95 border-slate-300 text-slate-700'
            : 'bg-slate-900/85 border-slate-800 text-slate-300'
        }`}
      >
        {/* Summary Callout */}
        <div
          className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            isLight
              ? 'bg-cyan-50 border-cyan-200 text-slate-800'
              : 'bg-cyan-950/35 border-cyan-500/30 text-slate-200'
          }`}
        >
          <div className="space-y-0.5 max-w-2xl">
            <div className="font-orbitron font-bold text-xs uppercase tracking-wider text-cyan-400">
              {isEn ? 'Privacy at a Glance' : 'L’essentiel en un coup d’œil'}
            </div>
            <p className="text-xs leading-relaxed">
              {isEn
                ? 'Zero targeted ads · Zero data resale · Works offline without an account (IndexedDB) · Local browser-side PDF exports · Optional sensors under your control.'
                : 'Zéro publicité ciblée · Zéro revente de données · Consultation hors-ligne sans compte (IndexedDB) · Exports PDF générés localement · Capteurs optionnels sous votre contrôle.'}
            </p>
          </div>
          <span
            className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
              isLight
                ? 'bg-white border-cyan-300 text-cyan-800'
                : 'bg-slate-950/80 border-cyan-500/40 text-cyan-300'
            }`}
          >
            {isEn ? 'Updated: Dec 2026' : 'Révision : Déc. 2026'}
          </span>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-6">
          {POLICY_SECTIONS.map((section) => {
            const Icon = section.icon;
            const bullets = isEn ? section.bulletsEn : section.bulletsFr;
            const grid = isEn ? section.gridEn : section.gridFr;

            return (
              <section
                key={section.id}
                className={`pb-5 border-b last:border-b-0 last:pb-0 ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}
              >
                <h3
                  className={`text-sm sm:text-base font-bold font-orbitron mb-2 flex items-center gap-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${section.accentClass}`} />
                  <span>{isEn ? section.titleEn : section.titleFr}</span>
                </h3>

                <p className="leading-relaxed">
                  {isEn ? section.bodyEn : section.bodyFr}
                </p>

                {grid && grid.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {grid.map((item) => (
                      <div
                        key={item.label}
                        className={`p-3 rounded-xl border ${
                          isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-700'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className={`font-orbitron font-bold mb-1 ${item.colorClass}`}>
                          {item.label}
                        </div>
                        <div className="leading-relaxed">{item.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {bullets && bullets.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                            isLight ? 'bg-cyan-600' : 'bg-cyan-400'
                          }`}
                        />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.externalLink && (
                  <div className="mt-3">
                    <a
                      href={section.externalLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron text-xs font-semibold tracking-wider transition-all shadow-md ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                      }`}
                    >
                      <span>
                        {isEn
                          ? section.externalLink.labelEn
                          : section.externalLink.labelFr}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Footer Action */}
        <div
          className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}
        >
          <a
            href="mailto:rayaneljai.pro@gmail.com"
            className={`inline-flex items-center gap-2 text-xs font-mono transition-colors ${
              isLight
                ? 'text-cyan-700 hover:text-cyan-900'
                : 'text-cyan-400 hover:text-cyan-300'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>rayaneljai.pro@gmail.com</span>
          </a>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg hover:shadow-cyan-500/25"
          >
            {t('privacyCloseBtn')}
          </button>
        </div>
      </div>
    </div>
  );
};
