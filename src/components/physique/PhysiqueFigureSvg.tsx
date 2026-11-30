import React from 'react';
import type { AnatomicalRegionId, AnatomicalRigParams } from '../../core/physique/types';
import { PhysiqueRigSvg } from './PhysiqueRigSvg';

interface PhysiqueFigureSvgProps {
  rig: AnatomicalRigParams;
  showGhostOverlay?: boolean;
  showActiveWashes?: boolean;
  highlightedRegion?: AnatomicalRegionId | null;
  animateBreathing?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const PhysiqueFigureSvg: React.FC<PhysiqueFigureSvgProps> = (props) => {
  return <PhysiqueRigSvg {...props} />;
};
