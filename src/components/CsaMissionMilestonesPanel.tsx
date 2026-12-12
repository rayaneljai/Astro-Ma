import React, { useState, useMemo } from 'react';
import { Flag, ExternalLink, Satellite, Calendar, Award } from 'lucide-react';
import {
  CSA_MISSION_MILESTONES,
  CsaMilestoneCategory,
} from '../data/planetaryAtmosphereCsaData';
import { soundEngine } from '../utils/audio';

interface CsaMissionMilestonesPanelProps {
  activeBodyId: string;
  activeBodyLabel: string;
  isLight: boolean;
  isEn: boolean;
}

type MilestoneFilter = 'relevant' | 'all' | CsaMilestoneCategory;

export const CsaMissionMilestonesPanel: React.FC<CsaMissionMilestonesPanelProps> = ({
  activeBodyId,
  activeBodyLabel,
  isLight,
  isEn,
}) => {
  const [filter, setFilter] = useState<MilestoneFilter>('relevant');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const relevantCount = useMemo(
    () =>
      CSA_MISSION_MILESTONES.filter((m) =>
        m.relatedBodies.includes(activeBodyId)
      ).length,
    [activeBodyId]
  );

  const visibleMilestones = useMemo(() => {
    const base =
      filter === 'all'
        ? CSA_MISSION_MILESTONES
        : filter === 'relevant'
        ? CSA_MISSION_MILESTONES.filter((m) =>
            m.relatedBodies.includes(activeBodyId)
          )
        : CSA_MISSION_MILESTONES.filter((m) => m.category === filter);

    if (base.length === 0 && filter === 'relevant') {
      return CSA_MISSION_MILESTONES;
    }

    // Prioritize relevant missions to the top when viewing 'all'
    if (filter === 'all') {
      return [...base].sort((a, b) => {
        const aRel = a.relatedBodies.includes(activeBodyId) ? 1 : 0;
        const bRel = b.relatedBodies.includes(activeBodyId) ? 1 : 0;
        return bRel - aRel;
      });
    }
    return base;
  }, [filter, activeBodyId]);

  const filterButtons: Array<{ id: MilestoneFilter; labelFr: string; labelEn: string }> = [
    ...(relevantCount > 0
      ? [
          {
            id: 'relevant' as const,
            labelFr: `Liées à ${activeBodyLabel} (${relevantCount})`,
            labelEn: `Linked to ${activeBodyLabel} (${relevantCount})`,
          },
        ]
      : []),
    {
      id: 'all',
      labelFr: `Chronologie ASC (${CSA_MISSION_MILESTONES.length})`,
      labelEn: `Full CSA Timeline (${CSA_MISSION_MILESTONES.length})`,
    },
    { id: 'planetary', labelFr: 'Planétaire', labelEn: 'Planetary' },
    { id: 'astronomy', labelFr: 'Astronomie', labelEn: 'Astronomy' },
    { id: 'robotics', labelFr: 'Robotique', labelEn: 'Robotics' },
    { id: 'human-flight', labelFr: 'Vols habités', labelEn: 'Human Flight' },
  ];

  return (
    <div
      className={`p-5 rounded-2xl border shadow-xl ${
        isLight
          ? 'bg-white border-red-200'
          : 'bg-slate-900/80 border-red-500/35'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
              isLight
                ? 'bg-red-100 border-red-300 text-red-700'
                : 'bg-red-950/80 border-red-500/40 text-red-300'
            }`}
          >
            <Flag className="w-4 h-4" />
          </div>
          <div>
            <h4
              className={`text-xs font-orbitron font-bold uppercase tracking-wider ${
                isLight ? 'text-red-700' : 'text-red-300'
              }`}
            >
              {isEn
                ? 'Canadian Space Agency (CSA) Mission Milestones'
                : 'Jalons des Missions — Agence spatiale canadienne (ASC)'}
            </h4>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {isEn
                ? 'Canadian instruments, robotics & astronauts advancing planetary exploration (1962–2026+)'
                : 'Instruments, robotique et astronautes canadiens au cœur de l’exploration spatiale (1962–2026+)'}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
        {filterButtons.map((btn) => {
          const isActive =
            filter === btn.id ||
            (relevantCount === 0 && filter === 'relevant' && btn.id === 'all');
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setFilter(btn.id);
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-orbitron font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                isActive
                  ? 'bg-red-600 text-white border-red-400'
                  : isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-red-400'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-red-500/40'
              }`}
            >
              {isEn ? btn.labelEn : btn.labelFr}
            </button>
          );
        })}
      </div>

      {/* Milestones List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {visibleMilestones.map((m) => {
          const isLinked = m.relatedBodies.includes(activeBodyId);
          const isExpanded = expandedId === m.id;
          return (
            <div
              key={m.id}
              className={`p-3.5 rounded-xl border transition-colors ${
                isLinked
                  ? isLight
                    ? 'bg-red-50/75 border-red-300'
                    : 'bg-red-950/25 border-red-500/45'
                  : isLight
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-slate-950/65 border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-mono tabular-nums text-[11px] font-bold shrink-0">
                    <Calendar className="w-3 h-3" />
                    {m.year}
                  </span>
                  <h5
                    className={`text-xs font-orbitron font-bold ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn ? m.titleEn : m.titleFr}
                  </h5>
                </div>

                {isLinked && (
                  <span
                    className={`text-[10px] font-orbitron font-bold uppercase px-2 py-0.5 rounded border shrink-0 ${
                      isLight
                        ? 'bg-white border-red-300 text-red-700'
                        : 'bg-red-900/50 border-red-400/50 text-red-200'
                    }`}
                  >
                    {activeBodyLabel}
                  </span>
                )}
              </div>

              <div
                className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-medium ${
                  isLight ? 'text-slate-600' : 'text-amber-300/90'
                }`}
              >
                <Satellite className="w-3.5 h-3.5 shrink-0 text-red-400" />
                <span>{isEn ? m.instrumentEn : m.instrumentFr}</span>
              </div>

              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isLight ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {isEn ? m.summaryEn : m.summaryFr}
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setExpandedId(isExpanded ? null : m.id);
                  }}
                  className={`text-[11px] font-orbitron font-semibold underline-offset-2 hover:underline cursor-pointer ${
                    isLight ? 'text-red-700' : 'text-red-400'
                  }`}
                >
                  {isExpanded
                    ? isEn
                      ? 'Hide scientific impact'
                      : 'Masquer l’impact scientifique'
                    : isEn
                    ? 'View impact & partners'
                    : 'Voir l’impact & partenaires'}
                </button>

                <a
                  href={isEn ? m.urlEn : m.urlFr}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playClickSound()}
                  className={`inline-flex items-center gap-1 text-[11px] font-orbitron font-semibold ${
                    isLight ? 'text-slate-600 hover:text-red-700' : 'text-slate-400 hover:text-red-300'
                  }`}
                >
                  <span>{isEn ? 'CSA Archive' : 'Dossier ASC'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {isExpanded && (
                <div
                  className={`mt-2.5 pt-2.5 border-t space-y-1.5 text-[11px] ${
                    isLight ? 'border-slate-200 text-slate-600' : 'border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className={isLight ? 'text-slate-800' : 'text-white'}>
                        {isEn ? 'Scientific Impact: ' : 'Impact scientifique : '}
                      </strong>
                      {isEn ? m.impactEn : m.impactFr}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                    <span>
                      {isEn ? 'Partners: ' : 'Partenaires : '}
                      {isEn ? m.partnerEn : m.partnerFr}
                    </span>
                    <span>
                      {isEn ? 'Status: ' : 'Statut : '}
                      {isEn ? m.statusEn : m.statusFr}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
