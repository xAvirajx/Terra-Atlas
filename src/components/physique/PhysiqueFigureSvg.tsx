import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { PhysiqueRigPaths } from '../../core/physique/parametricRig';

interface PhysiqueFigureSvgProps {
  rig: PhysiqueRigPaths;
  baselineRig?: PhysiqueRigPaths;
  showGhostOverlay?: boolean;
  animateBreathing?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const PhysiqueFigureSvg: React.FC<PhysiqueFigureSvgProps> = ({
  rig,
  baselineRig,
  showGhostOverlay = false,
  animateBreathing = false,
  className = 'h-[360px] w-full max-w-[270px]',
  ariaLabel = 'Parametric human physique figure',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `terra-body-grad-${uid}`;
  const torsoShadeId = `terra-torso-shade-${uid}`;

  const FigureGroup = (
    <>
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--svg-muscle-rest)" stopOpacity="0.88" />
          <stop offset="48%" stopColor="var(--svg-silhouette)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--svg-muscle-rest)" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={torsoShadeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--svg-muscle-rest)" stopOpacity="0.34" />
          <stop offset="60%" stopColor="var(--svg-muscle-rest)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--svg-silhouette)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Optional Ghost Day-1 Contour Overlay */}
      {showGhostOverlay && baselineRig && (
        <g opacity={0.55} pointerEvents="none">
          <path
            d={baselineRig.leftArmPath}
            fill="none"
            stroke="var(--accent-wood)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <path
            d={baselineRig.rightArmPath}
            fill="none"
            stroke="var(--accent-wood)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <path
            d={baselineRig.silhouettePath}
            fill="none"
            stroke="var(--accent-wood)"
            strokeWidth={1.7}
            strokeDasharray="5 4"
          />
        </g>
      )}

      <motion.g
        style={{ transformOrigin: '180px 280px' }}
        animate={
          animateBreathing && !prefersReducedMotion
            ? { scaleY: [1, 1.005, 1] }
            : { scaleY: 1 }
        }
        transition={
          animateBreathing && !prefersReducedMotion
            ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.01 }
        }
      >
        {/* Natural tapered arms positioned seamlessly under deltoid crest */}
        <path
          d={rig.leftArmPath}
          fill={`url(#${bodyGradId})`}
          stroke="var(--svg-muscle-stroke)"
          strokeWidth={1.85}
          strokeLinejoin="round"
        />
        <path
          d={rig.rightArmPath}
          fill={`url(#${bodyGradId})`}
          stroke="var(--svg-muscle-stroke)"
          strokeWidth={1.85}
          strokeLinejoin="round"
        />

        {/* Core anatomical torso & lower body contour */}
        <path
          d={rig.silhouettePath}
          fill={`url(#${bodyGradId})`}
          stroke="var(--svg-muscle-stroke)"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Sculptural mineral depth shading */}
        <path d={rig.torsoShadingPath} fill={`url(#${torsoShadeId})`} pointerEvents="none" />

        {/* Graduated anatomical contour seams */}
        <g opacity={rig.definitionOpacity} pointerEvents="none">
          {rig.definitionPaths.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="var(--svg-muscle-stroke)"
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          ))}
        </g>
      </motion.g>
    </>
  );

  return (
    <svg viewBox={rig.viewBox} className={className} role="img" aria-label={ariaLabel}>
      {FigureGroup}
    </svg>
  );
};
