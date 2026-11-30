import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Activity, Compass, Expand, Minimize2, RotateCcw } from 'lucide-react';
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
  onSetHeatmap: (show: boolean) => void;
  stimulusMap: Record<InteractiveMuscleId, MuscleStimulusSummary>;
}

const SPRING_CONFIG = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 26,
  mass: 0.9,
};

const HOVER_EXIT_HYSTERESIS_MS = 220;

function formatRecency(hours: number | null): string {
  if (hours === null) return 'Not trained in past 7 days';
  if (hours < 24) return 'Trained within 24h (recovering)';
  if (hours <= 48) return `${Math.round(hours)}h ago (rebuilding)`;
  const days = Math.floor(hours / 24);
  return `${days}d ago (ready to train)`;
}

function isCoarseTouchEnvironment(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

export const AnatomyExplorer: React.FC<AnatomyExplorerProps> = ({
  sex,
  onSexChange,
  view,
  onViewChange,
  selectedMuscle,
  onSelectMuscle,
  showHeatmap,
  onSetHeatmap,
  stimulusMap,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredExpanded, setHoveredExpanded] = useState(false);
  const [manualExpanded, setManualExpanded] = useState(false);
  const [showTouchHint, setShowTouchHint] = useState(false);
  const [focusedMuscle, setFocusedMuscle] = useState<InteractiveMuscleId | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const isExpanded = hoveredExpanded || manualExpanded;

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  const currentModel: AnatomyModelView = useMemo(() => {
    return anatomyData[sex][view] as AnatomyModelView;
  }, [sex, view]);

  // Order Quick Muscle Chip Bar for mobile (<768px): current view's muscles first, then remaining muscles
  const quickMuscleChips = useMemo(() => {
    const viewMuscleIds: InteractiveMuscleId[] = [];
    const seen = new Set<InteractiveMuscleId>();
    for (const part of currentModel.parts) {
      if (part.interactive && part.id in MUSCLE_KNOWLEDGE) {
        const id = part.id as InteractiveMuscleId;
        if (!seen.has(id)) {
          seen.add(id);
          viewMuscleIds.push(id);
        }
      }
    }
    const remaining = (Object.keys(MUSCLE_KNOWLEDGE) as InteractiveMuscleId[]).filter(
      (id) => !seen.has(id),
    );
    return [...viewMuscleIds, ...remaining];
  }, [currentModel.parts]);

  const activeMuscleId = focusedMuscle ?? selectedMuscle;
  const activeBrief = activeMuscleId ? MUSCLE_KNOWLEDGE[activeMuscleId] : null;
  const activeStimulus = activeMuscleId ? stimulusMap[activeMuscleId] : null;

  const synergistSet = useMemo(() => {
    return new Set<InteractiveMuscleId>(activeBrief?.synergists ?? []);
  }, [activeBrief]);

  // Cancel collapse timer whenever mouse enters the immobile full-body envelope or any muscle hit target (L-001)
  const cancelExitTimer = () => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  };

  const handleFigurePointerEnter = (e: React.PointerEvent<SVGElement>) => {
    if (e.pointerType !== 'mouse') return;
    cancelExitTimer();
    setHoveredExpanded(true);
  };

  const handleFigurePointerLeave = (e: React.PointerEvent<SVGElement>) => {
    if (e.pointerType !== 'mouse') return;
    cancelExitTimer();
    exitTimerRef.current = window.setTimeout(() => {
      setHoveredExpanded(false);
      setFocusedMuscle(null);
    }, HOVER_EXIT_HYSTERESIS_MS);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    lastPointerTypeRef.current = e.pointerType || 'mouse';
  };

  const isTouchTap = () => lastPointerTypeRef.current !== 'mouse' || isCoarseTouchEnvironment();

  const handleFigureBackgroundClick = () => {
    if (!isExpanded && isTouchTap()) {
      setManualExpanded(true);
      setShowTouchHint(true);
    }
  };

  const handleMuscleClick = (id: InteractiveMuscleId, e: React.MouseEvent) => {
    e.stopPropagation();
    // Phone Two-Tap Flow (L-003): Tap 1 on assembled figure explodes muscles + reveals hint pill
    if (!isExpanded && isTouchTap()) {
      setManualExpanded(true);
      setShowTouchHint(true);
      return;
    }
    // Tap 2 (or desktop mouse click): open Muscle Detail Drawer / Bottom Sheet
    onSelectMuscle(id);
  };

  const setSeparatedMode = (expanded: boolean) => {
    setManualExpanded(expanded);
    if (!expanded) {
      setShowTouchHint(false);
    }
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
    partIdx: number,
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
        <motion.g
          key={`hit-${part.id}-${partIdx}-${side}`}
          role="button"
          tabIndex={0}
          aria-label={`${MUSCLE_KNOWLEDGE[id]?.name ?? part.id} (${side})`}
          className="cursor-pointer focus:outline-none"
          initial={false}
          animate={{ x: targetX, y: targetY }}
          transition={prefersReducedMotion ? { duration: 0.01 } : SPRING_CONFIG}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'mouse') return;
            cancelExitTimer();
            setHoveredExpanded(true);
            setFocusedMuscle(id);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== 'mouse') return;
            setFocusedMuscle((cur) => (cur === id ? null : cur));
          }}
          onFocus={() => setFocusedMuscle(id)}
          onBlur={() => setFocusedMuscle((cur) => (cur === id ? null : cur))}
          onClick={(e) => handleMuscleClick(id, e)}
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
              strokeWidth={22}
              strokeLinejoin="round"
            />
          ))}
        </motion.g>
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
        key={`vis-${part.id}-${partIdx}-${side}`}
        className="anatomy-muscle-node"
        initial={false}
        animate={{
          x: targetX,
          y: targetY,
          scale: isFocused ? 1.04 : 1,
          opacity: isInteractive ? 1 : isExpanded ? 0.34 : 0.85,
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
    <div className="flex min-w-0 flex-col gap-4">
      {/* Atlas Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3">
        <div
          data-tour-id="atlas-mode-toggle"
          role="group"
          aria-label="Atlas visualization mode"
          className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={!showHeatmap}
            onClick={() => onSetHeatmap(false)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !showHeatmap
                ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Explore Atlas
          </button>
          <button
            type="button"
            aria-pressed={showHeatmap}
            onClick={() => onSetHeatmap(true)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              showHeatmap
                ? 'bg-[var(--accent-green)] text-[var(--on-accent)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            Recovery Heatmap
          </button>
        </div>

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
                aria-pressed={sex === option}
                onClick={() => onSexChange(option)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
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
              aria-pressed={view === 'anterior'}
              onClick={() => onViewChange('anterior')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                view === 'anterior'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Front
            </button>
            <button
              type="button"
              aria-pressed={view === 'posterior'}
              onClick={() => onViewChange('posterior')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                view === 'posterior'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              Back
            </button>
          </div>

          {/* Tactile Segmented Control: Assembled | Separated (L-003) */}
          <div
            role="group"
            aria-label="Muscle separation state"
            className="inline-flex rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={!manualExpanded}
              onClick={() => setSeparatedMode(false)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                !manualExpanded
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Minimize2 className="h-3 w-3" />
              Assembled
            </button>
            <button
              type="button"
              aria-pressed={manualExpanded}
              onClick={() => setSeparatedMode(true)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                manualExpanded
                  ? 'bg-[var(--accent-rust)] text-[var(--on-accent)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Expand className="h-3 w-3" />
              Separated
            </button>
          </div>
        </div>
      </div>

      {/* Anatomical Stage */}
      <div
        data-tour-id="atlas-stage"
        className="relative flex min-h-[520px] flex-col items-center justify-between overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 pb-4 pt-11 sm:min-h-[620px] sm:justify-center sm:px-4 sm:py-8"
      >
        {/* Subtle Plate Measurement Corner Marks */}
        <span className="font-mono-tabular pointer-events-none absolute left-4 top-3.5 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          PLATE {sex === 'male' ? 'I' : 'II'} / {view.toUpperCase()}
        </span>
        <span className="font-mono-tabular pointer-events-none absolute right-4 top-3.5 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          {isExpanded ? 'EXPLODED STATE' : 'COHESIVE REST'}
        </span>

        {/* Touch Two-Tap Minimal Hint Pill */}
        {showTouchHint && isExpanded && (
          <div
            role="status"
            className="z-10 mb-1 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs text-[var(--ink-primary)] shadow-sm sm:absolute sm:top-10"
          >
            <span>Tap any muscle to inspect</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
            <button
              type="button"
              onClick={() => setSeparatedMode(false)}
              className="font-semibold text-[var(--accent-rust)] underline underline-offset-2"
            >
              Assemble
            </button>
          </div>
        )}

        {/* Canonical Multi-Layer SVG with Expanded Margin ViewBox */}
        <svg
          viewBox={anatomyData.canonicalViewBox}
          onPointerDown={handleSvgPointerDown}
          onClick={handleFigureBackgroundClick}
          className="h-[430px] w-full max-w-[366px] select-none touch-manipulation md:h-[560px] md:max-w-[460px]"
          role="img"
          aria-label={`Interactive ${sex} ${view} muscle anatomy diagram`}
        >
          {/* Canonical Immobile Full-Body Hover-Intent Zone (covers head-to-toe + exploded radius for all 4 models) */}
          <rect
            x={-110}
            y={10}
            width={944}
            height={1500}
            rx={160}
            fill="transparent"
            onPointerEnter={handleFigurePointerEnter}
            onPointerLeave={handleFigurePointerLeave}
            onPointerMove={handleFigurePointerEnter}
          />

          <g transform={currentModel.normalizeTransform}>
            {/* Layer 0: Silhouette-hugging hover-intent hull for peripheral arm/hand reach */}
            <path
              d={currentModel.outlinePath}
              fill="transparent"
              stroke="transparent"
              strokeWidth={240}
              strokeLinejoin="round"
              strokeLinecap="round"
              onPointerEnter={handleFigurePointerEnter}
              onPointerLeave={handleFigurePointerLeave}
              onPointerMove={handleFigurePointerEnter}
            />

            {/* Layer 1: Visual Outer Body Silhouette (ghosts cleanly during explosion) */}
            <motion.path
              d={currentModel.outlinePath}
              fill="var(--svg-silhouette)"
              stroke="var(--border-strong)"
              strokeWidth={1.75}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              initial={false}
              animate={{ opacity: isExpanded ? 0.24 : 0.92 }}
              transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 0.22 }}
            />

            {/* Layer 2: Animated Visual Muscle Cutout Layer (non-interactive) */}
            <g pointerEvents="none">
              {currentModel.parts.map((part, partIdx) => (
                <React.Fragment key={`vis-grp-${part.id}-${partIdx}`}>
                  {renderSidePaths(part, partIdx, 'common', false)}
                  {renderSidePaths(part, partIdx, 'left', false)}
                  {renderSidePaths(part, partIdx, 'right', false)}
                </React.Fragment>
              ))}
            </g>

            {/* Layer 3: Synchronized Per-Muscle Hit-Test Layer (tracks exploded position; Layer 0 owns expand stability) */}
            <g
              onPointerEnter={handleFigurePointerEnter}
              onPointerLeave={handleFigurePointerLeave}
            >
              {currentModel.parts.map((part, partIdx) => (
                <React.Fragment key={`hit-grp-${part.id}-${partIdx}`}>
                  {renderSidePaths(part, partIdx, 'common', true)}
                  {renderSidePaths(part, partIdx, 'left', true)}
                  {renderSidePaths(part, partIdx, 'right', true)}
                </React.Fragment>
              ))}
            </g>
          </g>
        </svg>

        {/* Crisp Non-Overlapping Micro-Label / Specimen Callout (docked cleanly below SVG on <640px) */}
        <div className="pointer-events-none z-10 mt-2 w-full sm:absolute sm:bottom-5 sm:left-5 sm:mt-0 sm:w-auto">
          {activeBrief ? (
            <div className="max-w-md rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2.5 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {activeBrief.name}
                </span>
                <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-rust)]">
                  {activeBrief.movementPattern}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                  {activeStimulus?.weeklySets ?? 0} sets / wk
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {showHeatmap
                  ? `${formatRecency(activeStimulus?.hoursSinceLastTrained ?? null)} · Tap to inspect`
                  : `${activeBrief.scientificName} · Target ${activeBrief.weeklySetTarget}`}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--ink-secondary)]">
              <span className="hidden md:inline">
                Hover anywhere on the body from head to toe to separate muscles. Click or Tab + Enter any muscle to inspect.
              </span>
              <span className="md:hidden">
                {isExpanded
                  ? 'Muscles separated. Tap any muscle or use the quick chips below.'
                  : 'Tap the figure to separate muscles, or use the quick chips below.'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile (<768px) Quick Muscle Chip Bar for one-tap thumb access to smaller muscles */}
      <div className="min-w-0 w-full md:hidden">
        <div className="mb-1.5 flex items-center justify-between px-0.5">
          <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Quick Muscle Jump ({view === 'anterior' ? 'Front' : 'Back'})
          </span>
          <span className="text-[11px] text-[var(--ink-muted)]">Swipe horizontally</span>
        </div>
        <div
          role="region"
          aria-label="Quick muscle selector"
          className="flex w-full max-w-full gap-2 overflow-x-auto pb-2"
        >
          {quickMuscleChips.map((id) => {
            const brief = MUSCLE_KNOWLEDGE[id];
            const isSelected = selectedMuscle === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMuscle(id)}
                className={`min-h-[40px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-rust)] bg-[var(--accent-rust)] text-[var(--on-accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {brief.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Heatmap / Synergist Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--accent-rust)]" />
          {showHeatmap ? 'Trained < 24h / Selected' : 'Selected Muscle'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--accent-ochre)]" />
          Rebuilding (24 to 48h)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--accent-green)]" />
          {showHeatmap ? 'Fresh / Ready (48h+)' : 'Synergist Pairing'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm border border-[var(--svg-muscle-stroke)] bg-[var(--svg-muscle-rest)]" />
          Untrained Baseline
        </span>
      </div>
    </div>
  );
};
