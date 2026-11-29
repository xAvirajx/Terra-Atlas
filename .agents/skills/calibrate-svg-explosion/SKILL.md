---
name: calibrate-svg-explosion
description: Validates dual-gender SVG anatomy viewBox normalization, radial explosion vectors (dx, dy), and non-jitter dual-layer rendering.
---
# Calibrate SVG Explosion

1. Verify `src/core/anatomy/anatomyRegistry.ts` normalizes Male/Female Anterior/Posterior geometries into one canonical viewBox with outer body silhouettes intact.
2. Confirm remediation of all v3 gaps: split `lats` vs `middle-back`, `abductors` present, female posterior head & ankle paths present.
3. Confirm every muscle group defines bounded `(dx, dy)` radial separation vectors away from the torso/limb centroid.
4. Confirm `AnatomyExplorer.tsx` renders an immobile transparent hit-test layer decoupled from the animated visual cutout layer.
