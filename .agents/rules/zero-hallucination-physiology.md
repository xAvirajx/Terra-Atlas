---
trigger: glob
glob: "src/core/physiology/**,src/core/nutrition/**,src/core/training/**"
---
# Zero-Hallucination Physiology & Calculation Rules

- All energy expenditure (Mifflin-St Jeor default, Katch-McArdle when measured BF% provided), macro floors (`>=0.7 g/kg` fat, protein ranges), and weekly adaptation logic MUST live in pure, unit-tested TypeScript functions.
- Never invent exercises or hotlink copyrighted third-party GIFs; reference ONLY bundled `free-exercise-db` records mapped 1:1 to SVG muscle IDs.
- Persist all weights in `kg` and heights in `cm` (canonical SI units); convert to `lbs`/`ft-in` exclusively at display/input boundaries (`L-004`).
- Include peer-reviewed citations and a clear non-medical educational disclaimer on weekly physiology digests.
