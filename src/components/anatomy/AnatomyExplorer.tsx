import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Expand, Layers, Minimize2, RotateCcw } from 'lucide-react';
import anatomyData from '../../core/anatomy/anatomyData.generated.json';
import { MUSCLE_KNOWLEDGE } from '../../core/anatomy/muscleKnowledge';
import type {
  BodyView,
  InteractiveMuscleId,
  MuscleStimulusSummary,
  SexModel,
} from '../../core/types/domain';

interface AnatomyPartData {
  id: string;
  interactive: boolean;
  path: {
    left?: string[];
    right?: string[];
    common?: string[];
  };
  vectors: {
    left: [number, number];
    right: [number, number];
    common: [number, number];
  };
}

interface AnatomyModelView {
  normalizeTransform: string;
  outlinePath: string;
  parts: AnatomyPartData[];
}

interface AnatomyExplorerProps {
  sex: SexModel;
  onSexChange: (sex: SexModel) => void;
  view: BodyView;
  onViewChange: (view: BodyView) => void;
  selectedMuscle: InteractiveMuscleId | null;
  onSelectMuscle: (muscle: InteractiveMuscleId | null) => void;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  stimulusMap: Record<InteractiveMuscleId, MuscleStimulusSummary>;
}

const SPRING_CONFIG = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 26,
  mass: 0.9,
};

export const AnatomyExplorer: React.FC<AnatomyExplorerProps> = ({
  sex,
  onSexChange,
  view,
  onViewChange,
  selectedMuscle,
  onSelectMuscle,
  showHeatmap,
  onToggleHeatmap,
  stimulusMap,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredExpanded, setHoveredExpanded] = useState(false);
  const [manualExpanded, setManualExpanded] = useState(false);
  const [focusedMuscle, setFocusedMuscle] = useState<InteractiveMuscleId | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const isExpanded = hoveredExpanded || manualExpanded;

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  const currentModel: AnatomyModelView = useMemo(() => {
    return anatomyData[sex][view] as AnatomyModelView;
  }, [sex, view]);

  const activeMuscleId = focusedMuscle ?? selectedMuscle;
  const activeBrief = activeMuscleId ? MUSCLE_KNOWLEDGE[activeMuscleId] : null;
  const synergistSet = useMemo(() => {
    return new Set<InteractiveMuscleId>(activeBrief?.synergists ?? []);
  }, [activeBrief]);

  // Outer hover-intent zone with ~200ms exit hysteresis (L-001, L-003)
  const handleStagePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setHoveredExpanded(true);
  };

  const handleStagePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      setHoveredExpanded(false);
      setFocusedMuscle(null);
    }, 200);
  };

  const getMuscleFill = (id: string, isFocused: boolean, isSynergist: boolean) => {
    if (isFocused) return 'var(--accent-rust)';
    if (isSynergist) return 'var(--svg-synergist)';
    if (showHeatmap && id in stimulusMap) {
      const state = stimulusMap[id as InteractiveMuscleId].state;
      if (state === 'trained_today') return 'var(--accent-rust)';
      if (state === 'recovering') return 'var(--accent-ochre)';
      if (state === 'fresh') return 'var(--accent-green)';
    }
    return 'var(--svg-muscle-rest)';
  };

  const renderSidePaths = (
    part: AnatomyPartData,
    side: 'left' | 'right' | 'common',
    isHitLayer: boolean,
  ) => {
    const paths = part.path[side];
    if (!paths || paths.length === 0) return null;
    const id = part.id as InteractiveMuscleId;
    const isInteractive = part.interactive;
    const isFocused = isInteractive && (focusedMuscle === id || selectedMuscle === id);
    const isSynergist = isInteractive && !isFocused && synergistSet.has(id);

    const [dx, dy] = part.vectors[side] ?? [0, 0];
    const targetX = isExpanded ? dx : 0;
    const targetY = isExpanded ? dy : 0;

    if (isHitLayer) {
      if (!isInteractive) return null;
      return (
        <g
          key={`hit-${part.id}-${side}`}
          role="button"
          tabIndex={0}
          aria-label={`${MUSCLE_KNOWLEDGE[id]?.name ?? part.id} (${side})`}
          className="cursor-pointer focus:outline-none"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setFocusedMuscle(id);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setFocusedMuscle((cur) => (cur === id ? null : cur));
          }}
          onFocus={() => setFocusedMuscle(id)}
          onBlur={() => setFocusedMuscle((cur) => (cur === id ? null : cur))}
          onClick={() => onSelectMuscle(id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectMuscle(id);
            } else if (e.key === 'Escape') {
              setFocusedMuscle(null);
              onSelectMuscle(null);
            }
          }}
        >
          {paths.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="transparent"
              stroke="transparent"
              strokeWidth={14}
            />
          ))}
        </g>
      );
    }

    const fill = isInteractive ? getMuscleFill(part.id, isFocused, isSynergist) : 'var(--svg-silhouette)';
    const stroke = isFocused
      ? 'var(--ink-primary)'
      : isInteractive
        ? 'var(--svg-muscle-stroke)'
        : 'var(--border-strong)';

    return (
      <motion.g
        key={`vis-${part.id}-${side}`}
        className="anatomy-muscle-node"
        initial={false}
        animate={{
          x: targetX,
          y: targetY,
          scale: isFocused ? 1.04 : 1,
          opacity: isInteractive ? 1 : isExpanded ? 0.35 : 0.85,
        }}
        transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CONFIG}
      >
        {paths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill={fill}
            stroke={stroke}
            strokeWidth={isFocused ? 2.2 : 1.35}
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'fill 160ms ease, stroke 160ms ease' }}
          />
        ))}
      </motion.g>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Minimal Segmented Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Male / Female */}
          <div
            role="group"
            aria-label="Anatomical model sex"
            className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
          >
            {(['male', 'female'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onSexChange(option)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  sex === option
                    ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {/* Anterior / Posterior */}
          <div
            role="group"
            aria-label="Anatomical body view"
            className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onViewChange('anterior')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                view === 'anterior'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => onViewChange('posterior')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                view === 'posterior'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              Back
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Touch & Accessibility Separate / Assemble Toggle (L-003) */}
          <button
            type="button"
            aria-pressed={manualExpanded}
            onClick={() => setManualExpanded((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              manualExpanded
                ? 'border-[var(--accent-rust)] bg-[var(--accent-rust)] text-[var(--on-accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {manualExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            {manualExpanded ? 'Assemble Muscles' : 'Separate Muscles'}
          </button>

          {/* Live Recovery Heatmap Toggle */}
          <button
            type="button"
            aria-pressed={showHeatmap}
            onClick={onToggleHeatmap}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              showHeatmap
                ? 'border-[var(--accent-green)] bg-[var(--accent-green-soft)] text-[var(--accent-green)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Recovery Heatmap
          </button>
        </div>
      </div>

      {/* Botanical / Anatomical Stage */}
      <div
        onPointerEnter={handleStagePointerEnter}
        onPointerLeave={handleStagePointerLeave}
        className="relative flex min-h-[540px] flex-col items-center justify-center overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-8 md:min-h-[640px]"
      >
        {/* Subtle Plate Measurement Corner Marks */}
        <span className="font-mono-tabular pointer-events-none absolute left-4 top-4 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          PLATE {sex === 'male' ? 'I' : 'II'} / {view.toUpperCase()}
        </span>
        <span className="font-mono-tabular pointer-events-none absolute right-4 top-4 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          {isExpanded ? 'EXPLODED STATE' : 'COHESIVE REST'}
        </span>

        {/* Unobtrusive Anatomical Callout */}
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 sm:bottom-5 sm:left-5 sm:right-auto">
          {activeBrief ? (
            <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {activeBrief.name}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--accent-rust)]">
                  {stimulusMap[activeBrief.id]?.weeklySets ?? 0} sets / wk
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                {activeBrief.scientificName} · {activeBrief.movementPattern}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--ink-secondary)]">
              Hover figure to separate muscles. Click or Tab + Enter any muscle to inspect exercises.
            </div>
          )}
        </div>

        {/* Canonical Dual-Layer SVG */}
        <svg
          viewBox={anatomyData.canonicalViewBox}
          className="h-[460px] w-full max-w-[340px] select-none md:h-[560px] md:max-w-[400px]"
          role="img"
          aria-label={`Interactive ${sex} ${view} muscle anatomy diagram`}
        >
          <g transform={currentModel.normalizeTransform}>
            {/* Layer 1: Visual Outer Body Silhouette (ghosts cleanly during explosion) */}
            <motion.path
              d={currentModel.outlinePath}
              fill="var(--svg-silhouette)"
              stroke="var(--border-strong)"
              strokeWidth={1.75}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              initial={false}
              animate={{ opacity: isExpanded ? 0.25 : 0.92 }}
              transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 0.22 }}
            />

            {/* Layer 2: Animated Visual Muscle Cutout Layer (strictly non-interactive) */}
            <g pointerEvents="none">
              {currentModel.parts.map((part) => (
                <React.Fragment key={`vis-grp-${part.id}`}>
                  {renderSidePaths(part, 'common', false)}
                  {renderSidePaths(part, 'left', false)}
                  {renderSidePaths(part, 'right', false)}
                </React.Fragment>
              ))}
            </g>

            {/* Layer 3: Immobile Transparent Hit-Test Layer (zero hover flicker L-001) */}
            <g>
              {currentModel.parts.map((part) => (
                <React.Fragment key={`hit-grp-${part.id}`}>
                  {renderSidePaths(part, 'common', true)}
                  {renderSidePaths(part, 'left', true)}
                  {renderSidePaths(part, 'right', true)}
                </React.Fragment>
              ))}
            </g>
          </g>
        </svg>
      </div>

      {/* Heatmap / Synergist Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--accent-rust)]" />
          Selected / Trained Today
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--svg-synergist)]" />
          Synergist / Fresh
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--accent-ochre)]" />
          Recovering (24 to 48h)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--svg-muscle-rest)]" />
          Untrained Baseline
        </span>
      </div>
    </div>
  );
};
