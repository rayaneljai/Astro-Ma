import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Calendar,
  MapPin,
  Navigation,
  BellPlus,
  BellRing,
  Check,
  Eclipse,
  Sparkles,
  Moon,
  Orbit,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { POPULAR_LOCATIONS } from '../data/nightSkyData';
import {
  AstronomicalEventCategory,
  GeolocationSkyEvent,
  computeGeolocatedSkyEvents,
} from '../data/astronomicalEventsEngine';
import {
  SavedUserGeolocation,
  getEffectiveGeolocation,
  saveUserGeolocation,
} from '../data/geoMissionsEngine';
import {
  addEventReminderToLogbook,
  loadLogsFromStorage,
  getEventReminderTag,
} from '../data/astronautLogbookData';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/audio';

interface AstronomicalCalendarPanelProps {
  isLight: boolean;
  onOpenLogbook?: () => void;
}

const CATEGORY_META: Record<
  AstronomicalEventCategory,
  { label: string; colorClass: string; dotColor: string }
> = {
  eclipse: {
    label: 'Éclipses',
    colorClass: 'text-rose-400',
    dotColor: '#fb7185',
  },
  meteor: {
    label: 'Pluies d’étoiles filantes',
    colorClass: 'text-amber-400',
    dotColor: '#fbbf24',
  },
  conjunction: {
    label: 'Conjonctions & Oppositions',
    colorClass: 'text-cyan-400',
    dotColor: '#38bdf8',
  },
  lunar: {
    label: 'Fenêtres lunaires',
    colorClass: 'text-indigo-400',
    dotColor: '#818cf8',
  },
};

const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function getCategoryIcon(cat: AstronomicalEventCategory) {
  switch (cat) {
    case 'eclipse':
      return Eclipse;
    case 'meteor':
      return Sparkles;
    case 'lunar':
      return Moon;
    case 'conjunction':
      return Orbit;
  }
}

export const AstronomicalCalendarPanel: React.FC<AstronomicalCalendarPanelProps> = ({
  isLight,
  onOpenLogbook,
}) => {
  const { user, syncLogbookLogs } = useAuth();

  const [location, setLocation] = useState<SavedUserGeolocation>(() =>
    getEffectiveGeolocation()
  );
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const [horizonDays, setHorizonDays] = useState<180 | 365 | 730>(730);
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | AstronomicalEventCategory
  >('all');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);

  // Calendar grid displayed month (defaults to current month or first upcoming event month)
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  });

  // Track which event IDs already have reminders in Astronaut Logbook
  const [savedReminderIds, setSavedReminderIds] = useState<Set<string>>(() => {
    const logs = loadLogsFromStorage();
    const ids = new Set<string>();
    for (const log of logs) {
      for (const tag of log.tags || []) {
        if (tag.startsWith('rappel:')) {
          ids.add(tag.replace('rappel:', ''));
        }
      }
    }
    return ids;
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const refreshSavedReminders = useCallback(() => {
    const logs = loadLogsFromStorage();
    const ids = new Set<string>();
    for (const log of logs) {
      for (const tag of log.tags || []) {
        if (tag.startsWith('rappel:')) {
          ids.add(tag.replace('rappel:', ''));
        }
      }
    }
    setSavedReminderIds(ids);
  }, []);

  useEffect(() => {
    const handler = () => refreshSavedReminders();
    window.addEventListener('astroma:logbook-updated', handler);
    return () => window.removeEventListener('astroma:logbook-updated', handler);
  }, [refreshSavedReminders]);

  const allEvents = useMemo(() => {
    return computeGeolocatedSkyEvents(new Date(), location, horizonDays);
  }, [location, horizonDays]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      if (categoryFilter !== 'all' && ev.category !== categoryFilter) return false;
      if (selectedMonthKey) {
        const key = `${ev.eventDate.getUTCFullYear()}-${String(
          ev.eventDate.getUTCMonth() + 1
        ).padStart(2, '0')}`;
        if (key !== selectedMonthKey) return false;
      }
      return true;
    });
  }, [allEvents, categoryFilter, selectedMonthKey]);

  // Quick month jump chips derived from actual upcoming events
  const eventMonths = useMemo(() => {
    const map = new Map<string, { key: string; label: string; count: number; date: Date }>();
    for (const ev of allEvents) {
      const y = ev.eventDate.getUTCFullYear();
      const m = ev.eventDate.getUTCMonth();
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          label: ev.eventDate.toLocaleDateString('fr-FR', {
            month: 'short',
            year: '2-digit',
            timeZone: 'UTC',
          }),
          count: 1,
          date: new Date(Date.UTC(y, m, 1)),
        });
      }
    }
    return Array.from(map.values());
  }, [allEvents]);

  // Build calendar grid cells for `calendarMonth`
  const calendarGrid = useMemo(() => {
    const year = calendarMonth.getUTCFullYear();
    const month = calendarMonth.getUTCMonth();
    const firstDay = new Date(Date.UTC(year, month, 1));
    // Monday-based weekday index (0 = Mon .. 6 = Sun)
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const eventsByDay = new Map<number, GeolocationSkyEvent[]>();
    for (const ev of allEvents) {
      if (
        ev.eventDate.getUTCFullYear() === year &&
        ev.eventDate.getUTCMonth() === month
      ) {
        const day = ev.eventDate.getUTCDate();
        const list = eventsByDay.get(day) || [];
        list.push(ev);
        eventsByDay.set(day, list);
      }
    }

    const cells: Array<{
      day: number | null;
      events: GeolocationSkyEvent[];
      isToday: boolean;
    }> = [];

    const now = new Date();
    const isCurrentMonth =
      now.getUTCFullYear() === year && now.getUTCMonth() === month;

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, events: [], isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        events: eventsByDay.get(d) || [],
        isToday: isCurrentMonth && now.getUTCDate() === d,
      });
    }
    return {
      monthLabel: firstDay.toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }),
      monthKey: `${year}-${String(month + 1).padStart(2, '0')}`,
      cells,
      monthEventsCount: Array.from(eventsByDay.values()).reduce(
        (acc, list) => acc + list.length,
        0
      ),
    };
  }, [calendarMonth, allEvents]);

  const handleUseBrowserGps = () => {
    soundEngine.playClickSound();
    if (!navigator.geolocation) {
      setGpsStatusMsg('Géolocalisation navigateur indisponible.');
      return;
    }
    setGpsLoading(true);
    setGpsStatusMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc: SavedUserGeolocation = {
          id: 'gps-custom',
          name: 'Position GPS Actuelle',
          country: 'Direct',
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
          elevationM: Math.round(pos.coords.altitude ?? 120),
          accuracyM: Math.round(pos.coords.accuracy),
          source: 'gps',
          updatedAt: Date.now(),
        };
        setLocation(nextLoc);
        saveUserGeolocation(nextLoc);
        setGpsLoading(false);
        setGpsStatusMsg(
          `Calibré sur ${nextLoc.latitude.toFixed(2)}°, ${nextLoc.longitude.toFixed(2)}°`
        );
      },
      () => {
        setGpsLoading(false);
        setGpsStatusMsg(
          'Accès GPS refusé — sélectionnez une station de référence ci-contre.'
        );
      },
      { enableHighAccuracy: false, timeout: 7000 }
    );
  };

  const handleSelectPresetLocation = (locId: string) => {
    const found = POPULAR_LOCATIONS.find((l) => l.id === locId);
    if (!found) return;
    soundEngine.playClickSound();
    const nextLoc: SavedUserGeolocation = {
      ...found,
      source: 'preset',
      updatedAt: Date.now(),
    };
    setLocation(nextLoc);
    saveUserGeolocation(nextLoc);
    setGpsStatusMsg(null);
  };

  const handleAddReminder = async (event: GeolocationSkyEvent) => {
    soundEngine.playClickSound();
    const res = addEventReminderToLogbook(event, location.name);
    if (res.added) {
      soundEngine.playVoiceSuccess();
      setSavedReminderIds((prev) => {
        const next = new Set(prev);
        next.add(event.id);
        return next;
      });
      if (user) {
        void syncLogbookLogs(res.logs);
      }
      setToastMsg(`Rappel enregistré dans le Journal de Bord : "${event.title}"`);
      setTimeout(() => setToastMsg(null), 4000);
    } else {
      setToastMsg('Cet événement possède déjà un rappel dans votre Journal de Bord.');
      setTimeout(() => setToastMsg(null), 3200);
    }
  };

  const handleStepMonth = (delta: number) => {
    soundEngine.playClickSound();
    setCalendarMonth(
      (prev) =>
        new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + delta, 1))
    );
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            isLight
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            <BellRing className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          {onOpenLogbook && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onOpenLogbook();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ouvrir le Journal</span>
            </button>
          )}
        </div>
      )}

      {/* Top Calibration & Horizon Controls */}
      <div
        className={`p-4 rounded-2xl border space-y-4 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold uppercase tracking-wider text-cyan-400">
              <Calendar className="w-4 h-4" />
              <span>Éphémérides &amp; Agenda Spatial</span>
            </div>
            <h3
              className={`text-lg font-bold font-orbitron mt-1 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Calendrier des Événements Astronomiques à Venir
            </h3>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Éclipses solaires et lunaires, pics d&apos;étoiles filantes, conjonctions planétaires et fenêtres de ciel noir calculés pour votre site d&apos;observation.
            </p>
          </div>

          {/* Observer Geolocation Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                value={
                  POPULAR_LOCATIONS.some((l) => l.id === location.id)
                    ? location.id
                    : 'custom'
                }
                onChange={(e) => handleSelectPresetLocation(e.target.value)}
                className="bg-transparent outline-none font-medium cursor-pointer"
                aria-label="Choisir une station d'observation"
              >
                {!POPULAR_LOCATIONS.some((l) => l.id === location.id) && (
                  <option value="custom">
                    {location.name} ({location.latitude.toFixed(1)}°,{' '}
                    {location.longitude.toFixed(1)}°)
                  </option>
                )}
                {POPULAR_LOCATIONS.map((loc) => (
                  <option
                    key={loc.id}
                    value={loc.id}
                    className={isLight ? 'text-slate-900' : 'bg-slate-900 text-white'}
                  >
                    {loc.name} ({loc.country})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleUseBrowserGps}
              disabled={gpsLoading}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isLight
                  ? 'bg-cyan-50 border-cyan-300 text-cyan-800 hover:bg-cyan-100'
                  : 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 hover:border-cyan-400'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{gpsLoading ? 'Localisation...' : 'Ma position GPS'}</span>
            </button>

            {onOpenLogbook && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onOpenLogbook();
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap ${
                  isLight
                    ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                    : 'bg-amber-950/50 border-amber-500/50 text-amber-300 hover:border-amber-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Journal ({savedReminderIds.size} rappels)</span>
              </button>
            )}
          </div>
        </div>

        {gpsStatusMsg && (
          <div className="text-xs font-mono text-cyan-400">{gpsStatusMsg}</div>
        )}

        {/* Filters Row: Category + Horizon */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/40">
          <div
            className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setCategoryFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tous ({allEvents.length})
            </button>
            {(Object.keys(CATEGORY_META) as AstronomicalEventCategory[]).map((cat) => {
              const Icon = getCategoryIcon(cat);
              const count = allEvents.filter((e) => e.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setCategoryFilter(cat);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-cyan-600 text-white'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{CATEGORY_META[cat].label}</span>
                  <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Horizon :</span>
            {([180, 365, 730] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setHorizonDays(days);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono tabular-nums cursor-pointer ${
                  horizonDays === days
                    ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                    : isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-700'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                {days === 730 ? '2 ans' : `${days} j`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Monthly Calendar + Event Timeline Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Monthly Astronomical Calendar Grid */}
        <div
          className={`lg:col-span-5 p-4 rounded-2xl border space-y-4 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleStepMonth(-1)}
              className={`p-2 rounded-lg border cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
              }`}
              aria-label="Mois précédent"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center">
              <div className="text-sm font-orbitron font-bold capitalize">
                {calendarGrid.monthLabel}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-cyan-400">
                {calendarGrid.monthEventsCount} événement(s) ce mois
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleStepMonth(1)}
              className={`p-2 rounded-lg border cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
              }`}
              aria-label="Mois suivant"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono uppercase text-slate-400">
            {WEEKDAYS_FR.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarGrid.cells.map((cell, idx) => {
              if (cell.day === null) {
                return <div key={`empty-${idx}`} className="h-11 rounded-lg" />;
              }
              const hasEvents = cell.events.length > 0;
              return (
                <button
                  key={`day-${cell.day}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (hasEvents) {
                      setSelectedMonthKey((prev) =>
                        prev === calendarGrid.monthKey ? null : calendarGrid.monthKey
                      );
                    }
                  }}
                  title={
                    hasEvents
                      ? cell.events.map((e) => e.title).join(' · ')
                      : undefined
                  }
                  className={`h-11 rounded-lg border flex flex-col items-center justify-center gap-0.5 text-xs font-mono tabular-nums transition-colors ${
                    hasEvents ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    hasEvents
                      ? isLight
                        ? 'bg-cyan-50 border-cyan-400 text-cyan-950 font-bold hover:bg-cyan-100'
                        : 'bg-cyan-950/50 border-cyan-500/60 text-white font-bold hover:border-cyan-400'
                      : cell.isToday
                      ? isLight
                        ? 'bg-slate-100 border-slate-400 text-slate-900 font-bold'
                        : 'bg-slate-800/80 border-slate-500 text-white font-bold'
                      : isLight
                      ? 'bg-slate-50/60 border-slate-200 text-slate-500'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-400'
                  }`}
                >
                  <span>{cell.day}</span>
                  {hasEvents && (
                    <span className="flex items-center gap-0.5">
                      {cell.events.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: CATEGORY_META[ev.category].dotColor }}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Jump to Active Event Months */}
          <div className="pt-3 border-t border-slate-800/40 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Mois à observer :</span>
              {selectedMonthKey && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectedMonthKey(null);
                  }}
                  className="text-cyan-400 hover:underline cursor-pointer"
                >
                  Tout afficher
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {eventMonths.slice(0, 10).map((m) => {
                const isSelected = selectedMonthKey === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setCalendarMonth(m.date);
                      setSelectedMonthKey((prev) => (prev === m.key ? null : m.key));
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums capitalize cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                        : isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                    }`}
                  >
                    {m.label} ({m.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="pt-2 border-t border-slate-800/40 grid grid-cols-2 gap-2 text-[11px]">
            {(Object.keys(CATEGORY_META) as AstronomicalEventCategory[]).map((cat) => (
              <div key={cat} className="flex items-center gap-2 text-slate-400">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_META[cat].dotColor }}
                />
                <span className="truncate">{CATEGORY_META[cat].label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Chronological Astronomical Events List with Logbook Reminder Action */}
        <div className="lg:col-span-7 space-y-3.5">
          {filteredEvents.length === 0 ? (
            <div
              className={`p-10 rounded-2xl border text-center ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <Calendar className="w-9 h-9 text-slate-500 mx-auto mb-3" />
              <div className="text-sm font-orbitron font-bold">
                Aucun événement pour cette sélection
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Réinitialisez le filtre mensuel ou élargissez l&apos;horizon temporel.
              </p>
            </div>
          ) : (
            filteredEvents.map((event) => {
              const Icon = getCategoryIcon(event.category);
              const meta = CATEGORY_META[event.category];
              const isSaved =
                savedReminderIds.has(event.id) ||
                loadLogsFromStorage().some((l) =>
                  l.tags?.includes(getEventReminderTag(event.id))
                );

              const visibilityColor =
                event.visibilityStatus === 'optimal'
                  ? 'text-emerald-400'
                  : event.visibilityStatus === 'partial'
                  ? 'text-amber-400'
                  : 'text-slate-400';

              const visibilityGlyph =
                event.visibilityStatus === 'optimal'
                  ? '●'
                  : event.visibilityStatus === 'partial'
                  ? '▲'
                  : '■';

              return (
                <div
                  key={event.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-colors ${
                    isLight
                      ? 'bg-white border-slate-200 hover:border-cyan-500'
                      : 'bg-[#0b101d] border-slate-800 hover:border-cyan-500/60'
                  }`}
                >
                  {/* Unboxed Typographic Metadata Kicker */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${meta.colorClass}`} />
                      <span className={`font-orbitron font-semibold ${meta.colorClass}`}>
                        {meta.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {event.daysUntil === 0
                          ? 'Aujourd’hui'
                          : `Dans ${event.daysUntil} j`}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className={`font-medium ${visibilityColor}`}>
                        {visibilityGlyph} {event.visibilityLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setCalendarMonth(
                          new Date(
                            Date.UTC(
                              event.eventDate.getUTCFullYear(),
                              event.eventDate.getUTCMonth(),
                              1
                            )
                          )
                        );
                      }}
                      className="text-[11px] font-mono text-cyan-400 hover:underline cursor-pointer"
                    >
                      {event.dateLabel}
                    </button>
                  </div>

                  <h4
                    className={`text-base font-bold font-orbitron ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {event.title}
                  </h4>

                  <p
                    className={`text-xs leading-relaxed mt-2 ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {event.summary}
                  </p>

                  <div
                    className={`mt-3 p-3 rounded-xl border text-xs space-y-1 ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-400">
                      <Compass className="w-3.5 h-3.5 shrink-0" />
                      <span>{event.directionHint}</span>
                    </div>
                    <div>{event.geolocatedAdvice}</div>
                  </div>

                  {/* Action Bar: Add Reminder to Astronaut Logbook */}
                  <div className="mt-4 pt-3 border-t border-slate-800/40 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      Station : {location.name} ({location.latitude.toFixed(1)}°,{' '}
                      {location.longitude.toFixed(1)}°)
                    </span>

                    <div className="flex items-center gap-2">
                      {isSaved ? (
                        <>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-orbitron font-semibold">
                            <Check className="w-3.5 h-3.5" />
                            <span>Rappel enregistré dans le Journal</span>
                          </span>
                          {onOpenLogbook && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClickSound();
                                onOpenLogbook();
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 text-xs font-orbitron font-semibold cursor-pointer"
                            >
                              <span>Voir</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddReminder(event)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-bold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BellPlus className="w-3.5 h-3.5" />
                          <span>Ajouter un rappel au Journal de Bord</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
