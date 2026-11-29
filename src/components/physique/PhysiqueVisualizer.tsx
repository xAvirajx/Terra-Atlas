import React, { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Columns2, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import {
  buildParametricPhysiquePaths,
  getBaselineParams,
  projectPhysiqueParams,
} from '../../core/physique/parametricRig';
import { PhysiqueFigureSvg } from './PhysiqueFigureSvg';

export const PhysiqueVisualizer: React.FC = () => {
  const { profile, logs, muscleStimulus } = useAtlas();
  const prefersReducedMotion = useReducedMotion();

  const [week, setWeek] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<'ghost' | 'side_by_side'>('ghost');

  const biometrics = useMemo(
    () => ({
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      bodyFatPercent: profile.bodyFatPercent,
    }),
    [profile.heightCm, profile.weightKg, profile.bodyFatPercent],
  );

  // Compute live adherence & upper/lower load bias from logged sessions
  const liveTelemetry = useMemo(() => {
    const recent = logs.slice(0, 14);
    const adherencePct =
      recent.length > 0
        ? recent.reduce((sum, l) => sum + l.dietAdherencePct, 0) / recent.length
        : 85;

    const upperIds = [
      'chest',
      'lats',
      'middle-back',
      'front-deltoids',
      'back-deltoids',
      'biceps',
      'triceps',
    ] as const;
    const lowerIds = ['quadriceps', 'hamstring', 'gluteal', 'abductors', 'calves'] as const;

    const upperSets = upperIds.reduce((s, id) => s + (muscleStimulus[id]?.weeklySets ?? 0), 0);
    const lowerSets = lowerIds.reduce((s, id) => s + (muscleStimulus[id]?.weeklySets ?? 0), 0);

    const upperLoadBias = Math.min(0.2, upperSets * 0.004);
    const lowerLoadBias = Math.min(0.2, lowerSets * 0.004);

    return { adherencePct, upperLoadBias, lowerLoadBias, upperSets, lowerSets };
  }, [logs, muscleStimulus]);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setWeek((prev) => {
        const next = prev + dt * 5.2;
        if (next >= 24) {
          setIsPlaying(false);
          return 24;
        }
        return next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, prefersReducedMotion]);

  const baselineParams = useMemo(
    () => getBaselineParams(profile.baselinePhysique, biometrics),
    [profile.baselinePhysique, biometrics],
  );

  const baselineRig = useMemo(
    () => buildParametricPhysiquePaths(profile.sex, baselineParams, baselineParams),
    [profile.sex, baselineParams],
  );

  const projectedParams = useMemo(
    () =>
      projectPhysiqueParams(
        profile.baselinePhysique,
        profile.goal,
        profile.modality,
        week,
        liveTelemetry.adherencePct,
        liveTelemetry.upperLoadBias,
        liveTelemetry.lowerLoadBias,
        biometrics,
      ),
    [profile.baselinePhysique, profile.goal, profile.modality, week, liveTelemetry, biometrics],
  );

  const projectedRig = useMemo(
    () => buildParametricPhysiquePaths(profile.sex, projectedParams, baselineParams),
    [profile.sex, projectedParams, baselineParams],
  );

  const handleTogglePlay = () => {
    if (prefersReducedMotion) return;
    if (week >= 23.8) setWeek(0);
    setIsPlaying((p) => !p);
  };

  const renderFigureStage = (
    rig: typeof projectedRig,
    showGhostOverlay: boolean,
    caption: string,
  ) => (
    <div className="relative flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-6">
      <span className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
        {caption}
      </span>
      <PhysiqueFigureSvg
        rig={rig}
        baselineRig={baselineRig}
        showGhostOverlay={showGhostOverlay && week > 0.2}
        animateBreathing
        className="h-[380px] w-full max-w-[270px] md:h-[440px] md:max-w-[310px]"
        ariaLabel={`Parametric vector physique projection: ${caption}`}
      />
    </div>
  );

  return (
    <div data-tour-id="physique-stage" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
            Parametric Physique Projection
          </h1>
          <p className="mt-1.5 max-w-[66ch] text-sm text-[var(--ink-secondary)]">
            Sculptural vector morph calibrated from your height ({Math.round(profile.heightCm)} cm), weight ({Math.round(profile.weightKg)} kg), Week 0 baseline ({profile.baselinePhysique.replace(/_/g, ' ')}), goal ({profile.goal.replace(/_/g, ' ')}), and logged adherence ({Math.round(liveTelemetry.adherencePct)}%).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCompareMode((m) => (m === 'ghost' ? 'side_by_side' : 'ghost'))}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            {compareMode === 'ghost' ? <Columns2 className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {compareMode === 'ghost' ? 'Side-by-Side View' : 'Ghost Day-1 Overlay'}
          </button>
        </div>
      </div>

      {/* Main Studio Stage + Telemetry Rail */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {compareMode === 'side_by_side' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {renderFigureStage(baselineRig, false, 'WEEK 0 · BASELINE')}
              {renderFigureStage(projectedRig, false, `WEEK ${Math.round(week)} · PROJECTED`)}
            </div>
          ) : (
            renderFigureStage(
              projectedRig,
              true,
              week < 0.5
                ? 'WEEK 0 · WHERE YOU STARTED'
                : `WEEK ${Math.round(week)} · PROJECTED TRAJECTORY (DASHED = DAY 1)`,
            )
          )}

          {/* Scrubbable Timeline Ruler */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="physique-week-scrubber"
                className="font-display text-base font-semibold text-[var(--ink-primary)]"
              >
                Timeline Scrubber:{' '}
                <span className="font-mono-tabular text-[var(--accent-rust)]">
                  Week {Math.round(week)}
                </span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(prefersReducedMotion)}
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-rust)] px-3.5 py-1.5 text-xs font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-rust-hover)] disabled:opacity-40"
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
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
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
              step={0.5}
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
                  className={`rounded px-1.5 py-0.5 ${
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

        {/* Trajectory Metrics & Guardrail Notice */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              Projected Silhouette Delta
            </h2>
            <dl className="mt-4 space-y-3 border-t border-[var(--border-hairline)] pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[var(--ink-secondary)]">Shoulder / Waist Ratio</dt>
                <dd className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                  {projectedRig.metrics.shoulderToWaistRatio.toFixed(2)} : 1
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--ink-secondary)]">Projected Lean Shift</dt>
                <dd className="font-mono-tabular font-semibold text-[var(--accent-green)]">
                  {projectedRig.metrics.leanMassDeltaKg >= 0 ? '+' : ''}
                  {projectedRig.metrics.leanMassDeltaKg.toFixed(1)} kg eq.
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--ink-secondary)]">Projected Adiposity Delta</dt>
                <dd className="font-mono-tabular font-semibold text-[var(--accent-rust)]">
                  {projectedRig.metrics.estimatedBfDeltaPct > 0 ? '+' : ''}
                  {projectedRig.metrics.estimatedBfDeltaPct.toFixed(1)}%
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--ink-secondary)]">Logged Upper / Lower Sets</dt>
                <dd className="font-mono-tabular text-[var(--ink-primary)]">
                  {Math.round(liveTelemetry.upperSets)} / {Math.round(liveTelemetry.lowerSets)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <strong className="block font-semibold text-[var(--ink-primary)]">
              Illustrative Physiological Projection
            </strong>
            <p className="mt-1.5">
              This vector figure is an illustrative geometric model reflecting target energy balance, biometrics, training emphasis, and logged adherence. It is not a guaranteed clinical outcome or medical photograph.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
