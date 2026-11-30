import React, { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Columns2, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import {
  buildPhysiqueInputFromProfile,
  computeRegionalBreakdown,
  estimateWaistContourDeltaCm,
  simulatePhysique,
} from '../../core/physique/physiologyEngine';
import { solveRigGeometry } from '../../core/physique/skeletalRig';
import type { AnatomicalRegionId, BodyView, TrainingAge } from '../../core/physique/types';
import { formatWeight } from '../../core/units/units';
import { PhysiqueRigSvg } from './PhysiqueRigSvg';

function easeOutCubicBezier(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 2.2);
}

const TRAINING_AGE_OPTIONS: Array<{ id: TrainingAge; label: string }> = [
  { id: 'novice', label: 'Novice' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export const PhysiqueVisualizer: React.FC = () => {
  const { profile, logs, nutritionPlan, trainingJourney, updateProfile } = useAtlas();
  const prefersReducedMotion = useReducedMotion();

  const [week, setWeek] = useState<number>(12);
  const [view, setView] = useState<BodyView>('anterior');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<'ghost' | 'side_by_side'>('ghost');
  const [showGhostOverlay, setShowGhostOverlay] = useState<boolean>(true);
  const [highlightedRegion, setHighlightedRegion] = useState<AnatomicalRegionId | null>(null);
  const [trainingAgeOverride, setTrainingAgeOverride] = useState<TrainingAge | undefined>(
    profile.trainingAge,
  );

  // Sync trainingAge override if user changes profile externally
  useEffect(() => {
    setTrainingAgeOverride(profile.trainingAge);
  }, [profile.trainingAge]);

  const { input, isColdStart } = useMemo(
    () =>
      buildPhysiqueInputFromProfile(
        profile,
        logs,
        nutritionPlan,
        trainingJourney,
        trainingAgeOverride,
      ),
    [profile, logs, nutritionPlan, trainingJourney, trainingAgeOverride],
  );

  // Memoize Week 0 baseline morph and Side-by-Side Week 0 rig so Week 0..24 scrubbing stays 60fps
  const baselineMorph = useMemo(() => simulatePhysique(input, 0), [input]);
  const baselineRig = useMemo(
    () => solveRigGeometry(input, baselineMorph, baselineMorph, view, true),
    [input, baselineMorph, view],
  );

  const activeMorph = useMemo(() => simulatePhysique(input, week), [input, week]);
  const activeRig = useMemo(
    () => solveRigGeometry(input, activeMorph, baselineMorph, view, true),
    [input, activeMorph, baselineMorph, view],
  );

  const breakdown = useMemo(
    () => computeRegionalBreakdown(input, activeMorph),
    [input, activeMorph],
  );

  const waistDeltaCm = useMemo(() => estimateWaistContourDeltaCm(activeMorph), [activeMorph]);

  const shoulderToWaistRatio = useMemo(
    () =>
      Math.round(
        (activeRig.geometryAudit.deltoidOuterX / Math.max(20, activeRig.geometryAudit.waistX)) *
          100,
      ) / 100,
    [activeRig.geometryAudit],
  );

  // Smooth RAF journey playback using cubic-bezier(0.22, 1, 0.36, 1) feel, disabled under reduced-motion
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    let frameId = 0;
    const durationMs = 4600;
    const startWeek = week >= 23.8 ? 0 : week;
    const startProgress = startWeek / 24;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, startProgress + (elapsed / durationMs) * (1 - startProgress));
      const eased = easeOutCubicBezier(t);
      const nextWeek = Math.min(24, Math.round(eased * 24 * 4) / 4);
      setWeek(nextWeek);
      if (t >= 1) {
        setIsPlaying(false);
        setWeek(24);
        return;
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // Intentionally omit `week` so playback advances smoothly from `startWeek`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, prefersReducedMotion]);

  const handleTogglePlay = () => {
    if (prefersReducedMotion) return;
    if (week >= 23.8) setWeek(0);
    setIsPlaying((p) => !p);
  };

  const handleTrainingAgeSelect = (ta: TrainingAge) => {
    setTrainingAgeOverride(ta);
    if (profile.trainingAge !== ta) {
      void updateProfile({ ...profile, trainingAge: ta }, false, false);
    }
  };

  const weightFormatted = formatWeight(activeMorph.projectedWeightKg, profile.unitPreference);
  const startWeightFormatted = formatWeight(input.weightKg, profile.unitPreference);
  const weightDeltaKg = activeMorph.projectedWeightKg - input.weightKg;
  const weightDeltaDisplay =
    profile.unitPreference === 'imperial'
      ? `${weightDeltaKg >= 0 ? '+' : ''}${(weightDeltaKg * 2.20462).toFixed(1)} lb`
      : `${weightDeltaKg >= 0 ? '+' : ''}${weightDeltaKg.toFixed(1)} kg`;

  const topGrowthRegions = breakdown.filter((b) => Math.abs(b.csaPct) >= 0.4 || b.weeklyFractionalSets >= 1).slice(0, 6);

  return (
    <div data-tour-id="physique-stage" className="min-w-0 space-y-8">
      {/* Header & Top Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="min-w-0">
          <span className="font-mono-tabular block text-[11px] uppercase tracking-widest text-[var(--accent-rust)]">
            {isColdStart
              ? 'Projected From Prescribed Split · 0 Logged Workouts'
              : `Live Exercise Stimulus · ${Math.round(input.stimulusMap.totalResistanceSets)} Working Sets/Wk`}
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
            Biomechanical Physique Studio
          </h1>
          <p className="mt-1.5 max-w-[68ch] text-sm text-[var(--ink-secondary)]">
            ANSUR II joint-anchored silhouette driven by your {Math.round(profile.heightCm)} cm frame,{' '}
            {startWeightFormatted.label}, {input.startingBfPct.toFixed(1)}% baseline BF,{' '}
            {input.dailyCalorieDeltaKcal >= 0 ? '+' : ''}
            {Math.round(input.dailyCalorieDeltaKcal)} kcal/day target, and{' '}
            {Math.round(input.adherenceRatio * 100)}% adherence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Front / Back View Toggle */}
          <div
            role="group"
            aria-label="Anatomical view"
            className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
          >
            {(['anterior', 'posterior'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  view === v
                    ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {v === 'anterior' ? 'Front' : 'Back'}
              </button>
            ))}
          </div>

          {/* Day-1 Ghost Toggle (in single view) */}
          {compareMode === 'ghost' && (
            <button
              type="button"
              aria-pressed={showGhostOverlay}
              onClick={() => setShowGhostOverlay((g) => !g)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                showGhostOverlay
                  ? 'border-[var(--accent-wood)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5 text-[var(--accent-wood)]" />
              Day 1 Ghost {showGhostOverlay ? 'On' : 'Off'}
            </button>
          )}

          {/* Side-by-Side Toggle */}
          <button
            type="button"
            aria-pressed={compareMode === 'side_by_side'}
            onClick={() => setCompareMode((m) => (m === 'ghost' ? 'side_by_side' : 'ghost'))}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <Columns2 className="h-3.5 w-3.5" />
            {compareMode === 'ghost' ? 'Side-by-Side' : 'Single View'}
          </button>
        </div>
      </div>

      {/* Main Studio Stage + Regional Shape Breakdown Panel */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-7">
          {compareMode === 'side_by_side' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--physique-stage-bg)] px-4 py-6">
                <span className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                  Week 0 · Baseline ({view === 'anterior' ? 'Front' : 'Back'})
                </span>
                <PhysiqueRigSvg
                  rig={baselineRig}
                  showGhostOverlay={false}
                  showActiveWashes={false}
                  animateBreathing={false}
                  className="h-[360px] w-full max-w-[230px] md:h-[430px] md:max-w-[250px]"
                  ariaLabel={`Week 0 baseline ${profile.sex} ${view} figure`}
                />
              </div>

              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--physique-stage-bg)] px-4 py-6">
                <span className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                  Week {Math.round(week)} · Projected ({view === 'anterior' ? 'Front' : 'Back'})
                </span>
                <PhysiqueRigSvg
                  rig={activeRig}
                  showGhostOverlay={false}
                  highlightedRegion={highlightedRegion}
                  animateBreathing={!isPlaying}
                  className="h-[360px] w-full max-w-[230px] md:h-[430px] md:max-w-[250px]"
                  ariaLabel={`Week ${Math.round(week)} projected ${profile.sex} ${view} figure`}
                />
              </div>
            </div>
          ) : (
            <div className="relative flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--physique-stage-bg)] px-4 py-6">
              <span className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
                {week < 0.25
                  ? `Week 0 · Starting Anchor (${view === 'anterior' ? 'Front' : 'Back'})`
                  : `Week ${week % 1 === 0 ? week : week.toFixed(1)} · ${view === 'anterior' ? 'Anterior' : 'Posterior'}${showGhostOverlay ? ' · Dashed = Day 1' : ''}`}
              </span>
              <PhysiqueRigSvg
                rig={activeRig}
                showGhostOverlay={showGhostOverlay && week > 0.1}
                highlightedRegion={highlightedRegion}
                animateBreathing={!isPlaying}
                className="h-[400px] w-full max-w-[250px] md:h-[480px] md:max-w-[280px]"
                ariaLabel={`Week ${Math.round(week)} ${profile.sex} ${view} anatomical morph`}
              />
            </div>
          )}

          {/* Scrubbable Week 0 -> 24 Timeline Ruler */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="physique-week-scrubber"
                className="font-display text-base font-semibold text-[var(--ink-primary)]"
              >
                Timeline Scrubber:{' '}
                <span className="font-mono-tabular text-[var(--accent-rust)]">
                  Week {week % 1 === 0 ? week : week.toFixed(1)}
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(prefersReducedMotion)}
                  onClick={handleTogglePlay}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-rust-hover)] disabled:opacity-40"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play Journey'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setWeek(0);
                  }}
                  aria-label="Reset timeline to Week 0"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <input
              id="physique-week-scrubber"
              type="range"
              min={0}
              max={24}
              step={0.25}
              value={week}
              onChange={(e) => {
                setIsPlaying(false);
                setWeek(Number(e.target.value));
              }}
              className="mt-4 w-full accent-[var(--accent-rust)]"
            />

            <div className="font-mono-tabular mt-2 flex justify-between text-[11px] text-[var(--ink-muted)]">
              {[0, 4, 8, 12, 16, 20, 24].map((mark) => (
                <button
                  key={mark}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setWeek(mark);
                  }}
                  className={`min-h-[32px] rounded px-2 py-0.5 transition-colors ${
                    Math.round(week) === mark
                      ? 'font-semibold text-[var(--accent-rust)]'
                      : 'hover:text-[var(--ink-primary)]'
                  }`}
                >
                  W{mark}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Telemetry & Regional Shape Breakdown Rail */}
        <aside className="min-w-0 space-y-5 lg:col-span-5">
          {/* Training Age Calibration & Whole-Body Composition */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                Composition & Proportions
              </h2>
              <div
                role="group"
                aria-label="Training age modifier"
                className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
              >
                {TRAINING_AGE_OPTIONS.map((ta) => (
                  <button
                    key={ta.id}
                    type="button"
                    onClick={() => handleTrainingAgeSelect(ta.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      input.trainingAge === ta.id
                        ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {ta.label}
                  </button>
                ))}
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[var(--border-hairline)] pt-4 text-sm">
              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Projected Weight</dt>
                <dd className="font-mono-tabular mt-0.5 text-base font-semibold text-[var(--ink-primary)]">
                  {weightFormatted.label}{' '}
                  <span className="text-xs font-normal text-[var(--ink-muted)]">
                    ({weightDeltaDisplay})
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Body Fat %</dt>
                <dd className="font-mono-tabular mt-0.5 text-base font-semibold text-[var(--ink-primary)]">
                  {activeMorph.projectedBfPct.toFixed(1)}%{' '}
                  <span className="text-xs font-normal text-[var(--ink-muted)]">
                    ({activeMorph.projectedBfPct - input.startingBfPct >= 0 ? '+' : ''}
                    {(activeMorph.projectedBfPct - input.startingBfPct).toFixed(1)} pp)
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Lean Mass Shift (FFM)</dt>
                <dd
                  className={`font-mono-tabular mt-0.5 text-base font-semibold ${
                    activeMorph.deltaFfmKg >= 0
                      ? 'text-[var(--accent-green)]'
                      : 'text-[var(--accent-ochre)]'
                  }`}
                >
                  {activeMorph.deltaFfmKg >= 0 ? '+' : ''}
                  {activeMorph.deltaFfmKg.toFixed(2)} kg
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Fat Mass Shift (FM)</dt>
                <dd
                  className={`font-mono-tabular mt-0.5 text-base font-semibold ${
                    activeMorph.deltaFmKg <= 0
                      ? 'text-[var(--accent-green)]'
                      : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {activeMorph.deltaFmKg >= 0 ? '+' : ''}
                  {activeMorph.deltaFmKg.toFixed(2)} kg
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Shoulder / Waist Ratio</dt>
                <dd className="font-mono-tabular mt-0.5 text-base font-semibold text-[var(--ink-primary)]">
                  {shoulderToWaistRatio.toFixed(2)} : 1
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[var(--ink-secondary)]">Waist Contour Shift</dt>
                <dd
                  className={`font-mono-tabular mt-0.5 text-base font-semibold ${
                    waistDeltaCm <= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {waistDeltaCm > 0 ? '+' : ''}
                  {waistDeltaCm.toFixed(1)} cm
                </dd>
              </div>
            </dl>
          </div>

          {/* Regional Shape Breakdown Panel */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                Regional Shape Attribution
              </h2>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                Hover row to highlight
              </span>
            </div>

            <div className="mt-3 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div>
                  <span className="font-semibold text-[var(--ink-primary)]">Waist Contour</span>
                  <p className="text-[var(--ink-secondary)]">
                    {input.dailyCalorieDeltaKcal < -100
                      ? `Caloric Deficit (${Math.round(input.dailyCalorieDeltaKcal)} kcal/d) + ${Math.round(input.adherenceRatio * 100)}% Adherence`
                      : input.dailyCalorieDeltaKcal > 100
                        ? `Lean Surplus (+${Math.round(input.dailyCalorieDeltaKcal)} kcal/d) + ${Math.round(input.adherenceRatio * 100)}% Adherence`
                        : `Eucaloric Recomp + ${Math.round(input.adherenceRatio * 100)}% Adherence`}
                  </p>
                </div>
                <span
                  className={`font-mono-tabular shrink-0 font-semibold ${
                    waistDeltaCm <= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-ochre)]'
                  }`}
                >
                  {waistDeltaCm > 0 ? '+' : ''}
                  {waistDeltaCm.toFixed(1)} cm
                </span>
              </div>

              {topGrowthRegions.map((item) => {
                const isActive = highlightedRegion === item.regionId;
                const driverLabel =
                  item.drivers.length > 0
                    ? `${item.drivers.slice(0, 2).join(' + ')} · ${item.weeklyFractionalSets.toFixed(1)} sets/wk`
                    : item.weeklyFractionalSets > 0
                      ? `${item.weeklyFractionalSets.toFixed(1)} fractional sets/wk`
                      : input.cardioMinutesPerWeek > 0 && input.stimulusMap.totalResistanceSets < 8
                        ? 'Aerobic cut without RT stimulus'
                        : '0 direct sets/wk';

                return (
                  <button
                    key={item.regionId}
                    type="button"
                    onMouseEnter={() => setHighlightedRegion(item.regionId)}
                    onMouseLeave={() => setHighlightedRegion(null)}
                    onFocus={() => setHighlightedRegion(item.regionId)}
                    onBlur={() => setHighlightedRegion(null)}
                    onClick={() =>
                      setHighlightedRegion((prev) => (prev === item.regionId ? null : item.regionId))
                    }
                    className={`flex w-full items-center justify-between gap-3 py-2.5 text-left text-xs transition-colors ${
                      isActive ? 'bg-[var(--bg-surface)] px-2 -mx-2 rounded-lg' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[var(--ink-primary)]">{item.label}</span>
                      <p className="break-words text-[var(--ink-secondary)]">{driverLabel}</p>
                    </div>
                    <span
                      className={`font-mono-tabular shrink-0 font-semibold ${
                        item.csaPct >= 0 ? 'text-[var(--accent-rust)]' : 'text-[var(--accent-ochre)]'
                      }`}
                    >
                      {item.csaPct >= 0 ? '+' : ''}
                      {item.csaPct.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Non-Medical Educational Transparency Note */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <strong className="block font-semibold text-[var(--ink-primary)]">
              Evidence-Based Physiological Estimate (Non-Medical)
            </strong>
            <p className="mt-1.5">
              This projection models median published adaptations across volume dose-response, RIR effort, energy balance, and ANSUR II skeletal framing. Real human hypertrophy exhibits substantial genetic variance (-11% to +30% across 20 to 24 week trials); treat this as an educational trajectory rather than a clinical guarantee.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
