import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Satellite,
  Search,
  CheckCircle2,
  PowerOff,
  Flame,
  RefreshCw,
  Award,
  Orbit,
  Volume2,
  Square,
  SlidersHorizontal,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import {
  GLOBAL_SATELLITE_SUMMARY,
  ORBIT_DISPOSAL_PRESETS,
  OrbitRegime,
  SATELLITES_CATALOG,
  SATELLITE_LIFECYCLE_STAGES,
  SATELLITE_RECORDS,
  SatelliteCatalogEntry,
  SatelliteMissionCategory,
  SatelliteOperationalStatus,
} from '../data/satellitesCatalogData';

interface SatellitesExplorerModalProps {
  onBack: () => void;
}

type SatelliteTab = 'registry' | 'lifecycle' | 'records';
type StatusFilter = 'all' | SatelliteOperationalStatus | 'all-deactivated';
type SatelliteSizeFilter = 'all' | 'micro' | 'medium' | 'heavy';
type SatelliteEnvironmentFilter =
  | 'all'
  | 'thermosphere-leo'
  | 'exosphere-meo-geo'
  | 'interplanetary-vacuum'
  | 'reentry';

export const SatellitesExplorerModal: React.FC<SatellitesExplorerModalProps> = ({
  onBack,
}) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [activeTab, setActiveTab] = useState<SatelliteTab>('registry');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SatelliteMissionCategory>('all');
  const [orbitFilter, setOrbitFilter] = useState<'all' | OrbitRegime>('all');
  const [sizeFilter, setSizeFilter] = useState<SatelliteSizeFilter>('all');
  const [environmentFilter, setEnvironmentFilter] = useState<SatelliteEnvironmentFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSatId, setSelectedSatId] = useState<string>(SATELLITES_CATALOG[0].id);

  // Lifecycle Tab states
  const [selectedStageStep, setSelectedStageStep] = useState<string>('01');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(ORBIT_DISPOSAL_PRESETS[0].id);

  const { isSupported: isSpeechSupported, isPlaying, currentId, speak, stop } =
    useSpeechSynthesis();

  const filteredSatellites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SATELLITES_CATALOG.filter((sat) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'all-deactivated'
          ? sat.status !== 'active'
          : sat.status === statusFilter;
      const matchesCat = categoryFilter === 'all' || sat.category === categoryFilter;
      const matchesOrbit = orbitFilter === 'all' || sat.orbitRegime === orbitFilter;

      const sizeBucket: SatelliteSizeFilter =
        sat.massKg < 500 ? 'micro' : sat.massKg <= 5000 ? 'medium' : 'heavy';
      const matchesSize = sizeFilter === 'all' || sizeBucket === sizeFilter;

      const envBucket: SatelliteEnvironmentFilter =
        sat.status === 'deactivated-deorbited'
          ? 'reentry'
          : sat.orbitRegime === 'LEO' || sat.orbitRegime === 'SSO'
          ? 'thermosphere-leo'
          : sat.orbitRegime === 'L1 / L2' || sat.orbitRegime === 'Espace Lointain'
          ? 'interplanetary-vacuum'
          : 'exosphere-meo-geo';
      const matchesEnv = environmentFilter === 'all' || envBucket === environmentFilter;

      const matchesSearch =
        !q ||
        sat.name.toLowerCase().includes(q) ||
        sat.agency.toLowerCase().includes(q) ||
        sat.cosparId.toLowerCase().includes(q) ||
        sat.summary.toLowerCase().includes(q) ||
        String(sat.launchYear).includes(q);
      return matchesStatus && matchesCat && matchesOrbit && matchesSize && matchesEnv && matchesSearch;
    });
  }, [statusFilter, categoryFilter, orbitFilter, sizeFilter, environmentFilter, searchQuery]);

  const selectedSatellite: SatelliteCatalogEntry = useMemo(() => {
    return (
      filteredSatellites.find((s) => s.id === selectedSatId) ||
      SATELLITES_CATALOG.find((s) => s.id === selectedSatId) ||
      filteredSatellites[0] ||
      SATELLITES_CATALOG[0]
    );
  }, [filteredSatellites, selectedSatId]);

  const counts = useMemo(() => {
    let active = 0;
    let deactOrbit = 0;
    let deactDeorbited = 0;
    for (const s of SATELLITES_CATALOG) {
      if (s.status === 'active') active++;
      else if (s.status === 'deactivated-in-orbit') deactOrbit++;
      else deactDeorbited++;
    }
    return {
      total: SATELLITES_CATALOG.length,
      active,
      deactOrbit,
      deactDeorbited,
      deactTotal: deactOrbit + deactDeorbited,
    };
  }, []);

  const selectedStage =
    SATELLITE_LIFECYCLE_STAGES.find((st) => st.step === selectedStageStep) ||
    SATELLITE_LIFECYCLE_STAGES[0];

  const selectedPreset =
    ORBIT_DISPOSAL_PRESETS.find((p) => p.id === selectedPresetId) ||
    ORBIT_DISPOSAL_PRESETS[0];

  const getStatusLabel = (status: SatelliteOperationalStatus): string => {
    if (status === 'active') return 'Actif en orbite';
    if (status === 'deactivated-in-orbit') return 'Désactivé (encore en orbite)';
    return 'Désactivé & Désorbité';
  };

  const getStatusToneClass = (status: SatelliteOperationalStatus): string => {
    if (status === 'active') {
      return isLight ? 'text-emerald-700' : 'text-emerald-400';
    }
    if (status === 'deactivated-in-orbit') {
      return isLight ? 'text-amber-700' : 'text-amber-400';
    }
    return isLight ? 'text-rose-700' : 'text-rose-400';
  };

  const getCategoryLabel = (cat: SatelliteMissionCategory): string => {
    switch (cat) {
      case 'science':
        return 'Sciences & Télescopes';
      case 'observation':
        return 'Observation & Météo';
      case 'telecom':
        return 'Télécommunications';
      case 'navigation':
        return 'Navigation GNSS';
      case 'station':
        return 'Station Habitée';
    }
  };

  const formatNum = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

  const handleSpeak = (id: string, text: string) => {
    soundEngine.playClickSound();
    if (isPlaying && currentId === id) {
      stop();
      return;
    }
    speak({ id, text, lang: 'fr', rate: 1.0 });
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Header Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              stop();
              onBack();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-orbitron font-semibold tracking-wider uppercase cursor-pointer transition-colors ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-sky-500 hover:text-sky-700'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-sky-400 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-sky-400" />
            <span>Menu Principal</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="text-xs font-mono text-sky-500 tracking-wide">
              08. Observatoire des Satellites
            </div>
            <h2
              className={`text-lg sm:text-2xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Satellites dans l&apos;Espace, Cycle de Vie &amp; Records
            </h2>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
            isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('registry');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-orbitron font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'registry'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : isLight
                ? 'text-slate-700 hover:text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Satellite className="w-3.5 h-3.5" />
            <span>Registre Complet</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('lifecycle');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-orbitron font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'lifecycle'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : isLight
                ? 'text-slate-700 hover:text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Cycle de Vie</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('records');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-orbitron font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'records'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : isLight
                ? 'text-slate-700 hover:text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Records Spatiaux</span>
          </button>
        </div>
      </div>

      {/* Global Orbital Census Ribbon */}
      <div
        className={`grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 p-4 rounded-2xl border font-mono tabular-nums ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#0b1120] border-slate-800 text-slate-100'
        }`}
      >
        <div>
          <div className="text-[11px] text-slate-400">
            Satellites lancés depuis Spoutnik 1 (1957)
          </div>
          <div className="text-xl sm:text-2xl font-bold mt-1">
            {formatNum(GLOBAL_SATELLITE_SUMMARY.totalLaunchedSince1957)}
            <span className="text-xs font-normal text-slate-400 ml-1.5">objets</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] text-emerald-500 font-semibold">
            ● Encore dans l&apos;espace (Actifs)
          </div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-emerald-500">
            {formatNum(GLOBAL_SATELLITE_SUMMARY.currentlyActiveInOrbit)}
            <span className="text-xs font-normal text-slate-400 ml-1.5">actifs</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] text-amber-500 font-semibold">
            ▲ Désactivés encore en orbite / cimetière
          </div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-amber-500">
            {formatNum(GLOBAL_SATELLITE_SUMMARY.deactivatedStillInOrbit)}
            <span className="text-xs font-normal text-slate-400 ml-1.5">inertes</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] text-rose-500 font-semibold">
            ✖ Désactivés &amp; Désorbités (Rentrée)
          </div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-rose-500">
            {formatNum(GLOBAL_SATELLITE_SUMMARY.deorbitedOrReentered)}
            <span className="text-xs font-normal text-slate-400 ml-1.5">désintégrés</span>
          </div>
        </div>
      </div>

      {/* ===================== TAB 1: FULL SATELLITE REGISTRY ===================== */}
      {activeTab === 'registry' && (
        <div className="space-y-4">
          {/* Filter Console */}
          <div
            className={`p-4 rounded-2xl border space-y-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b1120] border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Status Segmented Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  {
                    id: 'all' as StatusFilter,
                    label: `Tous (${counts.total})`,
                  },
                  {
                    id: 'active' as StatusFilter,
                    label: `Actifs dans l'espace (${counts.active})`,
                  },
                  {
                    id: 'deactivated-in-orbit' as StatusFilter,
                    label: `Désactivés en orbite (${counts.deactOrbit})`,
                  },
                  {
                    id: 'deactivated-deorbited' as StatusFilter,
                    label: `Désorbités (${counts.deactDeorbited})`,
                  },
                  {
                    id: 'all-deactivated' as StatusFilter,
                    label: `Tous désactivés (${counts.deactTotal})`,
                  },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setStatusFilter(btn.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      statusFilter === btn.id
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : isLight
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher satellite, agence, COSPAR, année..."
                  className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-sky-500'
                      : 'bg-slate-950 border-slate-700 text-slate-100 focus:border-sky-400'
                  }`}
                />
              </div>
            </div>

            {/* Category & Orbit Regime Secondary Filters */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-1.5 text-slate-400">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filtres :</span>
              </div>

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'all' | SatelliteMissionCategory)
                }
                aria-label="Filtrer par mission"
                className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                <option value="all">Toutes les missions</option>
                <option value="science">Sciences &amp; Télescopes</option>
                <option value="observation">Observation &amp; Météo</option>
                <option value="telecom">Télécommunications</option>
                <option value="navigation">Navigation GNSS</option>
                <option value="station">Stations Spatiales</option>
              </select>

              <select
                value={orbitFilter}
                onChange={(e) => setOrbitFilter(e.target.value as 'all' | OrbitRegime)}
                aria-label="Filtrer par régime orbital"
                className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                <option value="all">Toutes les orbites</option>
                <option value="LEO">LEO (Orbite Basse)</option>
                <option value="SSO">SSO (Héliosynchrone)</option>
                <option value="MEO">MEO (Orbite Moyenne)</option>
                <option value="GEO">GEO (Géostationnaire &amp; Cimetière)</option>
                <option value="HEO">HEO (Elliptique Haute)</option>
                <option value="L1 / L2">Points de Lagrange (L1 / L2)</option>
                <option value="Espace Lointain">Espace Lointain / Héliocentrique</option>
              </select>

              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value as SatelliteSizeFilter)}
                aria-label="Filtrer par taille ou masse"
                className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                <option value="all">Toutes tailles / masses</option>
                <option value="micro">Compact / Micro (&lt; 500 kg)</option>
                <option value="medium">Moyen (500 – 5 000 kg)</option>
                <option value="heavy">Lourd / Station (&gt; 5 000 kg)</option>
              </select>

              <select
                value={environmentFilter}
                onChange={(e) => setEnvironmentFilter(e.target.value as SatelliteEnvironmentFilter)}
                aria-label="Filtrer par milieu atmosphérique"
                className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800'
                    : 'bg-slate-900 border-slate-700 text-slate-200'
                }`}
              >
                <option value="all">Tous milieux atmosphériques</option>
                <option value="thermosphere-leo">Thermosphère ténue (LEO / SSO)</option>
                <option value="exosphere-meo-geo">Exosphère / Vide MEO-GEO-HEO</option>
                <option value="interplanetary-vacuum">Vide Interplanétaire (L1 / L2)</option>
                <option value="reentry">Rentrée atmosphérique terrestre</option>
              </select>

              {(statusFilter !== 'all' ||
                categoryFilter !== 'all' ||
                orbitFilter !== 'all' ||
                sizeFilter !== 'all' ||
                environmentFilter !== 'all' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setStatusFilter('all');
                    setCategoryFilter('all');
                    setOrbitFilter('all');
                    setSizeFilter('all');
                    setEnvironmentFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-xs font-mono cursor-pointer"
                >
                  Réinitialiser
                </button>
              )}

              <span className="ml-auto font-mono tabular-nums text-slate-400">
                {filteredSatellites.length} résultat(s) affiché(s)
              </span>
            </div>
          </div>

          {/* Asymmetric Split Console: Satellite List + Telemetry Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left List */}
            <div className="lg:col-span-7 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredSatellites.length === 0 ? (
                <div
                  className={`p-8 rounded-2xl border text-center text-sm ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-600'
                      : 'bg-[#0b1120] border-slate-800 text-slate-400'
                  }`}
                >
                  Aucun satellite ne correspond à vos filtres actuels.
                </div>
              ) : (
                filteredSatellites.map((sat) => {
                  const isSelected = selectedSatellite.id === sat.id;
                  return (
                    <button
                      key={sat.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setSelectedSatId(sat.id);
                      }}
                      className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                        isSelected
                          ? isLight
                            ? 'bg-sky-50 border-sky-500'
                            : 'bg-[#101c33] border-sky-400'
                          : isLight
                          ? 'bg-white border-slate-200 hover:border-sky-300'
                          : 'bg-[#0b1120] border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          {sat.status === 'active' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : sat.status === 'deactivated-in-orbit' ? (
                            <PowerOff className="w-4 h-4 text-amber-500 shrink-0" />
                          ) : (
                            <Flame className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                          <h3
                            className={`font-orbitron font-bold text-sm truncate ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {sat.name}
                          </h3>
                        </div>

                        <span
                          className={`text-xs font-semibold ${getStatusToneClass(
                            sat.status
                          )}`}
                        >
                          {getStatusLabel(sat.status)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums mb-1.5">
                        <span>{sat.agency}</span>
                        <span aria-hidden="true">·</span>
                        <span>Lancé {sat.launchYear}</span>
                        {sat.decommissionedYear && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Fin {sat.decommissionedYear}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{sat.orbitRegime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sat.altitudeKm}</span>
                      </div>

                      <p
                        className={`text-xs leading-relaxed line-clamp-2 ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {sat.summary}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Telemetry Inspector */}
            <div
              className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b1120] border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-mono text-sky-500 tabular-nums">
                    COSPAR {selectedSatellite.cosparId} · {getCategoryLabel(selectedSatellite.category)}
                  </div>
                  <h3
                    className={`text-lg font-black font-orbitron mt-1 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {selectedSatellite.name}
                  </h3>
                  <div
                    className={`text-xs font-semibold mt-1 ${getStatusToneClass(
                      selectedSatellite.status
                    )}`}
                  >
                    Statut : {getStatusLabel(selectedSatellite.status)}
                  </div>
                </div>

                {isSpeechSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeak(
                        `sat-${selectedSatellite.id}`,
                        `${selectedSatellite.name}. ${selectedSatellite.summary} Statut actuel : ${selectedSatellite.currentLocation}`
                      )
                    }
                    className={`p-2 rounded-xl border cursor-pointer shrink-0 ${
                      isPlaying && currentId === `sat-${selectedSatellite.id}`
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : isLight
                        ? 'bg-slate-100 border-slate-300 text-slate-700'
                        : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                    title="Écouter la fiche satellite"
                  >
                    {isPlaying && currentId === `sat-${selectedSatellite.id}` ? (
                      <Square className="w-4 h-4 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Precision Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums text-xs">
                <div
                  className={`p-3 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Orbite &amp; Altitude</div>
                  <div className="font-bold mt-0.5 text-sky-400">
                    {selectedSatellite.orbitRegime} · {selectedSatellite.altitudeKm}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Vitesse Orbitale</div>
                  <div className="font-bold mt-0.5">
                    {formatNum(selectedSatellite.speedKmH)} km/h
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Masse &amp; Lanceur</div>
                  <div className="font-bold mt-0.5">
                    {formatNum(selectedSatellite.massKg)} kg · {selectedSatellite.launcher}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Inclinaison</div>
                  <div className="font-bold mt-0.5">{selectedSatellite.inclinationDeg}</div>
                </div>
              </div>

              {/* SVG Orbital Position Diagram */}
              <div
                className={`p-3.5 rounded-xl border ${
                  isLight ? 'bg-slate-900 border-slate-300 text-slate-100' : 'bg-[#070b14] border-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400 mb-2">
                  <span>Schéma de Positionnement Orbital</span>
                  <span className="text-sky-400">{selectedSatellite.orbitRegime}</span>
                </div>
                <svg viewBox="0 0 320 96" className="w-full h-24" aria-hidden="true">
                  {/* Earth arc on left */}
                  <circle cx="18" cy="48" r="24" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                  <text x="18" y="84" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                    TERRE
                  </text>

                  {/* Orbit Regime Markers */}
                  {[
                    { key: 'LEO', x: 74, label: 'LEO' },
                    { key: 'SSO', x: 112, label: 'SSO' },
                    { key: 'MEO', x: 158, label: 'MEO' },
                    { key: 'GEO', x: 208, label: 'GEO' },
                    { key: 'HEO', x: 248, label: 'HEO' },
                    { key: 'L1 / L2', x: 282, label: 'L2' },
                    { key: 'Espace Lointain', x: 306, label: 'DEEP' },
                  ].map((zone) => {
                    const activeZone = selectedSatellite.orbitRegime === zone.key;
                    const dotColor =
                      selectedSatellite.status === 'active'
                        ? '#10b981'
                        : selectedSatellite.status === 'deactivated-in-orbit'
                        ? '#f59e0b'
                        : '#f43f5e';
                    return (
                      <g key={zone.key}>
                        <line
                          x1={zone.x}
                          y1="14"
                          x2={zone.x}
                          y2="68"
                          stroke={activeZone ? dotColor : '#1e293b'}
                          strokeWidth={activeZone ? '2' : '1'}
                          strokeDasharray={activeZone ? undefined : '2 3'}
                        />
                        {activeZone && (
                          <circle cx={zone.x} cy="41" r="6" fill={dotColor} stroke="#ffffff" strokeWidth="1.5" />
                        )}
                        <text
                          x={zone.x}
                          y="84"
                          textAnchor="middle"
                          fill={activeZone ? '#f8fafc' : '#64748b'}
                          fontSize="8"
                          fontFamily="monospace"
                          fontWeight={activeZone ? 'bold' : 'normal'}
                        >
                          {zone.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="font-orbitron font-bold text-[11px] text-sky-400 uppercase mb-1">
                    Situation Actuelle
                  </div>
                  <p className={isLight ? 'text-slate-700' : 'text-slate-200'}>
                    {selectedSatellite.currentLocation}
                    {selectedSatellite.endDateNote ? ` — ${selectedSatellite.endDateNote}` : ''}
                  </p>
                </div>

                <div>
                  <div className="font-orbitron font-bold text-[11px] text-emerald-400 uppercase mb-1">
                    Faits Marquants
                  </div>
                  <ul className="space-y-1 list-disc list-inside">
                    {selectedSatellite.achievements.map((item, idx) => (
                      <li key={idx} className={isLight ? 'text-slate-700' : 'text-slate-300'}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedSatellite.recordHighlight && (
                  <div
                    className={`p-3 rounded-xl border ${
                      isLight
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                    }`}
                  >
                    <div className="font-orbitron font-bold text-[10px] uppercase text-amber-500 mb-0.5">
                      Record Notoire
                    </div>
                    <p>{selectedSatellite.recordHighlight}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 2: SATELLITE LIFECYCLE ===================== */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-5">
          {/* Interactive 6-Stage Orbital Diagram & Selector */}
          <div
            className={`p-5 rounded-2xl border space-y-5 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b1120] border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3
                  className={`text-base sm:text-lg font-black font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  Les 6 Phases du Cycle de Vie d&apos;un Satellite
                </h3>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Cliquez sur une phase pour explorer les manœuvres d&apos;ingénierie de la salle blanche jusqu&apos;à la désorbitation ou l&apos;orbite cimetière.
                </p>
              </div>
            </div>

            {/* 6-Stage Button Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {SATELLITE_LIFECYCLE_STAGES.map((st) => {
                const active = st.step === selectedStage.step;
                return (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedStageStep(st.step);
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : isLight
                        ? 'bg-slate-50 border-slate-200 hover:border-sky-400 text-slate-800'
                        : 'bg-slate-900/90 border-slate-800 hover:border-sky-500 text-slate-200'
                    }`}
                  >
                    <div
                      className={`text-[10px] font-mono tabular-nums ${
                        active ? 'text-slate-900 font-bold' : 'text-sky-400'
                      }`}
                    >
                      {st.step}. {st.phaseCode}
                    </div>
                    <div className="text-xs font-orbitron font-bold mt-1 leading-snug">
                      {st.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Stage Engineering Console */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div
                className={`lg:col-span-7 p-5 rounded-2xl border space-y-4 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/90 border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-sky-400">
                      Phase {selectedStage.step} · {selectedStage.phaseCode} · Durée typique :{' '}
                      {selectedStage.durationTypical}
                    </div>
                    <h4
                      className={`text-lg font-black font-orbitron mt-1 ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {selectedStage.title}
                    </h4>
                  </div>

                  {isSpeechSupported && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(
                          `stage-${selectedStage.step}`,
                          `Phase ${selectedStage.step} : ${selectedStage.title}. ${selectedStage.summary}`
                        )
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 text-sky-400 text-xs font-orbitron cursor-pointer"
                    >
                      {isPlaying && currentId === `stage-${selectedStage.step}` ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Arrêter</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Écouter</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {selectedStage.summary}
                </p>

                <div>
                  <div className="text-xs font-orbitron font-bold text-sky-400 uppercase mb-2">
                    Opérations d&apos;Ingénierie Clés
                  </div>
                  <ul className="space-y-1.5 text-xs list-disc list-inside">
                    {selectedStage.engineeringTasks.map((task, idx) => (
                      <li key={idx} className={isLight ? 'text-slate-700' : 'text-slate-300'}>
                        {task}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-mono tabular-nums">
                  {selectedStage.keyMetrics.map((m, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border ${
                        isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">{m.label}</div>
                      <div className="text-sm font-bold text-emerald-400 mt-0.5">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive End-of-Life Disposal Simulator */}
              <div
                className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/90 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-amber-400 uppercase">
                  <Orbit className="w-4 h-4" />
                  <span>Simulateur de Fin de Vie Orbitale</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ORBIT_DISPOSAL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setSelectedPresetId(preset.id);
                      }}
                      className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer transition-colors ${
                        selectedPreset.id === preset.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                          : isLight
                          ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-amber-400'
                      }`}
                    >
                      <div>{preset.regime}</div>
                      <div className="text-[11px] font-mono tabular-nums opacity-85">
                        {formatNum(preset.altitudeKm)} km
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800 font-mono tabular-nums">
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">
                      Déclin naturel sans propulsion
                    </div>
                    <div className="font-bold text-amber-400 mt-0.5">
                      {selectedPreset.naturalDecay}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase text-slate-400">
                      Protocole réglementaire (5/25 ans)
                    </div>
                    <div className={`mt-0.5 font-sans ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                      {selectedPreset.endOfLifeProtocol}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">Delta-V fin de vie :</span>
                    <span className="font-bold text-sky-400">{selectedPreset.deltaVRequiredMs} m/s</span>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Destin physique</div>
                    <div className={`mt-0.5 font-sans ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                      {selectedPreset.thermalFate}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 3: SATELLITE RECORDS ===================== */}
      {activeTab === 'records' && (
        <div className="space-y-5">
          {/* Speed Benchmark Visualization */}
          <div
            className={`p-5 rounded-2xl border ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b1120] border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3
                  className={`text-base font-black font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  Comparatif de Vitesses Orbitales Records
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Échelle comparative en kilomètres par heure (km/h) entre orbite géostationnaire, LEO, interstellaire et périhélie solaire.
                </p>
              </div>
            </div>

            <div className="space-y-3 font-mono tabular-nums text-xs">
              {[
                { name: 'GOES-18 (GEO · 35 786 km)', speed: 11070, color: 'bg-sky-500' },
                { name: 'Station ISS (LEO · 418 km)', speed: 27580, color: 'bg-emerald-500' },
                { name: 'Voyager 1 (Milieu interstellaire)', speed: 61200, color: 'bg-violet-500' },
                { name: 'Parker Solar Probe (Couronne solaire)', speed: 692000, color: 'bg-amber-500' },
              ].map((bar) => {
                const widthPct = Math.max(4, Math.round((bar.speed / 692000) * 100));
                return (
                  <div key={bar.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className={isLight ? 'text-slate-800' : 'text-slate-200'}>
                        {bar.name}
                      </span>
                      <span className="font-bold text-sky-400">
                        {formatNum(bar.speed)} km/h
                      </span>
                    </div>
                    <div
                      className={`h-2.5 rounded-full overflow-hidden ${
                        isLight ? 'bg-slate-200' : 'bg-slate-900'
                      }`}
                    >
                      <div
                        className={`h-full rounded-full ${bar.color}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Records Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {SATELLITE_RECORDS.map((rec, idx) => (
              <div
                key={rec.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-3 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-[#0b1120] border-slate-800'
                }`}
              >
                <div>
                  <div className="text-[11px] font-mono text-amber-500 mb-1">
                    {String(idx + 1).padStart(2, '0')}. {rec.categoryTag} · {rec.yearEstablished}
                  </div>
                  <h4
                    className={`font-orbitron font-bold text-sm leading-snug ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {rec.recordTitle}
                  </h4>

                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 font-mono tabular-nums">
                    <div className="text-2xl font-black text-sky-500">
                      {rec.metricValue}
                      <span className="text-xs font-normal text-slate-400 ml-1.5">
                        {rec.metricUnit}
                      </span>
                    </div>
                    <div
                      className={`text-xs font-orbitron font-bold mt-1 ${
                        isLight ? 'text-slate-900' : 'text-slate-100'
                      }`}
                    >
                      {rec.winnerName} · <span className="text-slate-400 font-normal">{rec.agency}</span>
                    </div>
                  </div>

                  <p
                    className={`text-xs mt-3 leading-relaxed ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {rec.explanation}
                  </p>
                </div>

                <div
                  className={`pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px] ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {rec.comparisonNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
