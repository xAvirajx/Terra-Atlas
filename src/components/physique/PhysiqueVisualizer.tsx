import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Columns2, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import {
  buildParametricPhysiquePaths,
  getBaselineParams,
  projectPhysiqueParams,
} from '../../core/physique/parametricRig';

export const PhysiqueVisualizer: React.FC = () => {
  const { profile, logs, muscleStimulus } = useAtlas();
  const prefersReducedMotion = useReducedMotion();

  const [week, setWeek] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<'ghost' | 'side_by_side'>('ghost');

  // Compute live adherence & upper/lower load bias from logged sessions
  const liveTelemetry = useMemo(() => {
    const recent = logs.slice(0, 14);
    const adherencePct =
      recent.length > 0
        ? recent.reduce((sum, l) => sum + l.dietAdherencePct, 0) / recent.length
        : 85;

    const upperIds = ['chest', 'lats', 'middle-back', 'front-deltoids', 'back-deltoids', 'biceps', 'triceps'] as const;
    const lowerIds = ['quadriceps', 'hamstring', 'gluteal', 'abductors', 'calves'] as const;

    const upperSets = upperIds.reduce((s, id) => s + (muscleStimulus[id]?.weeklySets ?? 0), 0);
    const lowerSets = lowerIds.reduce((s, id) => s + (muscleStimulus[id]?.weeklySets ?? 0), 0);

    const upperLoadBias = Math.min(0.18, upperSets * 0.004);
    const lowerLoadBias = Math.min(0.18, lowerSets * 0.004);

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
    () => getBaselineParams(profile.baselinePhysique),
    [profile.baselinePhysique],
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
      ),
    [profile.baselinePhysique, profile.goal, profile.modality, week, liveTelemetry],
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

  const renderFigureSvg = (rig: typeof projectedRig, showGhostOverlay: boolean, caption: string) => (
    <div className="relative flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-6">
      <span className="font-mono-tabular mb-2 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
        {caption}
      </span>
      <svg
        viewBox="0 0 320 480"
        className="h-[360px] w-full max-w-[260px] md:h-[420px] md:max-w-[300px]"
        role="img"
        aria-label={`Parametric vector physique projection: ${caption}`}
      >
        {/* Optional Ghost Day-1 Contour Overlay */}
        {showGhostOverlay && week > 0.2 && (
          <g opacity={0.55} pointerEvents="none">
            <path
              d={baselineRig.silhouettePath}
              fill="none"
              stroke="var(--accent-wood)"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
            <path
              d={baselineRig.leftArmPath}
              fill="none"
              stroke="var(--accent-wood)"
              strokeWidth={1.4}
              strokeDasharray="5 4"
            />
            <path
              d={baselineRig.rightArmPath}
              fill="none"
              stroke="var(--accent-wood)"
              strokeWidth={1.4}
              strokeDasharray="5 4"
            />
          </g>
        )}

        {/* Active Projected Rig with understated ambient breathing */}
        <motion.g
          style={{ transformOrigin: '160px 260px' }}
          animate={
            prefersReducedMotion
              ? { scaleY: 1 }
              : { scaleY: [1, 1.006, 1] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path
            d={rig.leftArmPath}
            fill="var(--svg-silhouette)"
            stroke="var(--svg-muscle-stroke)"
            strokeWidth={2}
          />
          <path
            d={rig.rightArmPath}
            fill="var(--svg-silhouette)"
            stroke="var(--svg-muscle-stroke)"
            strokeWidth={2}
          />
          <path
            d={rig.silhouettePath}
            fill="var(--svg-silhouette)"
            stroke="var(--svg-muscle-stroke)"
            strokeWidth={2.2}
          />
          {/* Anatomical definition lines */}
          <g opacity={rig.definitionOpacity}>
            {rig.definitionPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke="var(--accent-rust)"
                strokeWidth={1.4}
                strokeLinecap="round"
              />
            ))}
          </g>
        </motion.g>
      </svg>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)] md:text-4xl">
            Parametric Physique Projection
          </h1>
          <p className="mt-1.5 max-w-[66ch] text-sm text-[var(--ink-secondary)]">
            Stylized vector morph calibrated from your Week 0 baseline ({profile.baselinePhysique.replace(/_/g, ' ')}), target goal ({profile.goal.replace(/_/g, ' ')}), and logged adherence ({Math.round(liveTelemetry.adherencePct)}%).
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
              {renderFigureSvg(baselineRig, false, 'WEEK 0 · BASELINE')}
              {renderFigureSvg(projectedRig, false, `WEEK ${Math.round(week)} · PROJECTED`)}
            </div>
          ) : (
            renderFigureSvg(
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
              This vector figure is an illustrative geometric model reflecting target energy balance, training emphasis, and logged adherence. It is not a guaranteed clinical outcome or medical photograph.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
