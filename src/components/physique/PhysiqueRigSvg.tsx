import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ALL_REGION_IDS } from '../../core/physique/constants';
import type { AnatomicalRegionId, AnatomicalRigParams } from '../../core/physique/types';

interface PhysiqueRigSvgProps {
  rig: AnatomicalRigParams;
  showGhostOverlay?: boolean;
  showActiveWashes?: boolean;
  highlightedRegion?: AnatomicalRegionId | null;
  animateBreathing?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const PhysiqueRigSvg: React.FC<PhysiqueRigSvgProps> = ({
  rig,
  showGhostOverlay = false,
  showActiveWashes = true,
  highlightedRegion = null,
  animateBreathing = false,
  className = 'h-[400px] w-full max-w-[260px]',
  ariaLabel = 'Joint-anchored biomechanical physique projection',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `terra-rig-grad-${uid}`;
  const clipId = `terra-rig-clip-${uid}`;

  const isAnterior = rig.view === 'anterior';
  const op = rig.subsurfaceOpacities;
  const strokes = rig.paths.subsurfaceStrokes;

  const activeRegionsToShade = ALL_REGION_IDS.filter((regionId) => {
    const mask = rig.paths.regionHighlightMasks[regionId];
    if (!mask) return false;
    if (highlightedRegion === regionId) return true;
    if (!showActiveWashes) return false;
    return (rig.activeRegionIntensities[regionId] ?? 0) > 0;
  });

  return (
    <svg viewBox={rig.viewBox} className={className} role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id={bodyGradId} x1="18%" y1="4%" x2="86%" y2="96%">
          <stop offset="0%" stopColor="var(--physique-fill-top)" />
          <stop offset="100%" stopColor="var(--physique-fill-bottom)" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={rig.paths.bodySilhouetteD} />
        </clipPath>
      </defs>

      {/* Subtle studio floor anchor */}
      <ellipse
        cx={rig.skeleton.cx}
        cy={rig.skeleton.ySole + 4}
        rx={54}
        ry={5}
        fill="var(--physique-contour)"
        opacity={0.14}
        pointerEvents="none"
      />

      {/* Day-1 Ghost Contour Overlay aligned to identical skeletal anchors & armPose */}
      {showGhostOverlay && (
        <path
          d={rig.paths.day1GhostSilhouetteD}
          fill="none"
          stroke="var(--physique-ghost)"
          strokeWidth={1.1}
          strokeDasharray="4 4"
          opacity={0.42}
          pointerEvents="none"
        />
      )}

      <motion.g
        style={{ transformOrigin: `${rig.skeleton.cx}px 360px` }}
        animate={
          animateBreathing && !prefersReducedMotion
            ? { scaleY: [1, 1.004, 1] }
            : { scaleY: 1 }
        }
        transition={
          animateBreathing && !prefersReducedMotion
            ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.01 }
        }
      >
        {/* Main M + 38 C symmetric silhouette */}
        <path
          d={rig.paths.bodySilhouetteD}
          fill={`url(#${bodyGradId})`}
          stroke="var(--physique-contour)"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />

        {/* Clipped subsurface washes and hairline anatomical contour strokes */}
        <g clipPath={`url(#${clipId})`} pointerEvents="none">
          {activeRegionsToShade.map((regionId) => {
            const mask = rig.paths.regionHighlightMasks[regionId];
            if (!mask) return null;
            const isFocused = highlightedRegion === regionId;
            const fillOpacity = isFocused
              ? 0.28
              : rig.activeRegionIntensities[regionId] ?? 0.12;
            return (
              <path
                key={regionId}
                d={mask}
                fill="var(--physique-wash)"
                opacity={fillOpacity}
              />
            );
          })}

          {isAnterior ? (
            <>
              <path
                d={strokes.clavicles}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.1}
                strokeLinecap="round"
                opacity={op.clavicles}
              />
              <path
                d={strokes.upperPecShelf}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.1}
                strokeLinecap="round"
                opacity={op.upperPecShelf}
              />
              <path
                d={strokes.pecUnderside}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.15}
                strokeLinecap="round"
                opacity={op.pecUnderside}
              />
              <path
                d={strokes.deltoidSeam}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.1}
                strokeLinecap="round"
                opacity={op.deltoidSeam}
              />
              <path
                d={strokes.lineaAlbaAbs}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.05}
                strokeLinecap="round"
                opacity={op.lineaAlbaAbs}
              />
              <path
                d={strokes.serratusRibs}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.0}
                strokeLinecap="round"
                opacity={op.serratusRibs}
              />
              <path
                d={strokes.quadVMOSweep}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.1}
                strokeLinecap="round"
                opacity={op.quadVMOSweep}
              />
            </>
          ) : (
            <>
              <path
                d={strokes.trapScapula}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.1}
                strokeLinecap="round"
                opacity={op.trapScapula}
              />
              <path
                d={strokes.deltoidSeam}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.0}
                strokeLinecap="round"
                opacity={op.deltoidSeam * 0.55}
              />
              <path
                d={strokes.gluteFoldPost}
                fill="none"
                stroke="var(--physique-contour)"
                strokeWidth={1.15}
                strokeLinecap="round"
                opacity={op.gluteFoldPost}
              />
            </>
          )}
        </g>

        {/* Articulated 5-digit open-cuff hands & grounded arched feet (cover internal bridges cleanly) */}
        <path
          d={rig.paths.leftHandD}
          fill={`url(#${bodyGradId})`}
          stroke="var(--physique-contour)"
          strokeWidth={1.45}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={rig.paths.rightHandD}
          fill={`url(#${bodyGradId})`}
          stroke="var(--physique-contour)"
          strokeWidth={1.45}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={rig.paths.leftFootD}
          fill={`url(#${bodyGradId})`}
          stroke="var(--physique-contour)"
          strokeWidth={1.45}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={rig.paths.rightFootD}
          fill={`url(#${bodyGradId})`}
          stroke="var(--physique-contour)"
          strokeWidth={1.45}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
};
