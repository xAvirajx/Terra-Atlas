# Contributing to Terra Atlas

Thank you for contributing to Terra Atlas (`xAvirajx/Terra-Atlas`). Before modifying code or proposing changes, read the 5-file context architecture at the repository root so every contribution preserves the project's physiological accuracy, SVG stability, and earthy editorial design system.

## 1. Required Reading

Every contributor and coding assistant must review these five root files first:

1. `AGENTS.md` - Workflow rules, subagent roles, and zero-hallucination requirements.
2. `SPEC.md` - Locked v1.0 product scope, routes, anatomy requirements, and physiology rules.
3. `DESIGN.md` - WCAG 2.1 verified color tokens, typography, spacing, and anti-AI-slop rules.
4. `IMPLEMENTATIONPROGRESS.md` - Milestone status tracker and session changelog.
5. `LESSONS.md` - Institutional bug log and architectural guardrails (`L-001` through `L-006`).

## 2. Local Development Setup

### Prerequisites

- Node.js 20+ and npm
- Git

### Install and Run

```bash
git clone https://github.com/xAvirajx/Terra-Atlas.git
cd Terra-Atlas
npm install
npm run dev
```

### Verified Scripts (`package.json`)

| Command | Underlying Action | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Start local development server |
| `npm run build` | `tsc -b && vite build` | Type-check project references and build production bundle |
| `npm run preview` | `vite preview` | Preview built `dist/` bundle locally |
| `npm test` | `vitest run` | Run pure core unit tests once |
| `npm run test:watch` | `vitest` | Run Vitest in watch mode |
| `npm run lint` | `tsc --noEmit` | Strict TypeScript verification |
| `npm run audit:slop` | `npx impeccable detect src/` | Run automated design and anti-slop checks on `src/` |

### Data and Geometry Regeneration Scripts

If you update anatomical mappings or the bundled exercise catalog:

- `node scripts/extract-anatomy.mjs` - Rebuilds `src/core/anatomy/anatomyData.generated.json` from `react-native-body-highlighter` v3.2.0 (`724x1448` canonical viewBox, posterior `lats`/`middle-back` split, `abductors`, female posterior outlines, and radial `(dx, dy)` vectors).
- `node scripts/ingest-exercises.mjs` - Normalizes `src/data/exercises-raw.json` into `src/data/exercises.generated.json` and enforces 1:1 slug mapping to `InteractiveMuscleId`.

## 3. Architectural Guardrails

Follow these non-negotiable engineering rules across all pull requests:

1. **Zero-DOM Pure Domain Core (`src/core/`):** Keep all nutrition, meal planning, training split, physiology digest, stimulus tracking, unit conversion, and parametric physique calculations in pure TypeScript under `src/core/` with zero React or DOM dependencies.
2. **Zero Hallucinated Exercises or Claims:** Never invent exercises or hotlink third-party media APIs. Use only the bundled public-domain `free-exercise-db` catalog (`src/data/exercises.generated.json`). Ground any physiological insight in peer-reviewed literature with transparent citations and maintain the non-medical educational disclaimer.
3. **Canonical SI Storage (`L-004`):** Persist all internal body weights in `kg` and heights in `cm` inside `UserProfile` and `DailyLogEntry`. Perform `lbs` and `ft-in` conversions exclusively at input/display boundaries via `src/core/units/units.ts`.
4. **Non-Jitter Dual-Layer SVG Anatomy (`L-001`, `L-002`, `L-003`):** Keep the immobile transparent hit-test SVG layer and ~200ms hover-exit hysteresis decoupled from animated muscle `<path>` nodes. Retain `transform-box: fill-box; transform-origin: center;`, touch/keyboard toggle ("Separate / Assemble Muscles"), and `prefers-reduced-motion` support.
5. **Matched-Point Physique Topology (`L-006`):** Keep identical SVG path command topology and anchor counts between Week 0 and Week 24 in `src/core/physique/parametricRig.ts`.
6. **Strict Earthy Design Compliance (`L-005`):** Use semantic CSS custom properties from `src/styles/tokens.css` and `DESIGN.md`. Do not introduce `Inter`, `Roboto`, pure `#000000`/`#FFFFFF`, purple/cyan gradients, nested cards inside cards, placeholder-only inputs, or em-dashes in UI copy.

## 4. Submitting a Pull Request

1. Branch from `main` using a descriptive branch name (for example `fix/anatomy-hit-target` or `feat/mediterranean-snacks`).
2. Add or update unit tests in `src/core/__tests__/core.test.ts` for any domain logic changes.
3. Confirm all checks pass locally before opening a PR:
   ```bash
   npm run lint
   npm test
   npm run build
   npm run audit:slop
   ```
4. Verify UI changes manually in both **Light** (Travertine & Terracotta) and **Dark** (Volcanic Basalt & Ochre) themes across desktop (`1440px`) and mobile (`390px`) viewports.
5. Update `IMPLEMENTATIONPROGRESS.md` and `LESSONS.md` when milestones change or new pitfalls are resolved.
