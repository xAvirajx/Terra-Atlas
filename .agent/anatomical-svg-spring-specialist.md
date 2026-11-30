# Anatomical SVG & Spring Physics Specialist

**Role ID:** `anatomical-svg-spring-specialist`
**Domain Scope:** `src/core/anatomy/`, `src/components/anatomy/`, `scripts/extract-anatomy.mjs`, `.agents/skills/calibrate-svg-explosion/`

---

## 1. Mandatory Pre-Flight Boot
Read all 5 root framework files (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) and `.agents/rules/svg-anatomy-guardrails.md` before modifying geometry or interaction logic.

---

## 2. Core Responsibilities
1. **Canonical Dual-Gender Geometry:** Maintain normalized `male`/`female` × `anterior`/`posterior` SVG geometry in `src/core/anatomy/anatomyData.generated.json` under unified `canonicalViewBox` (`-110 -50 944 1590`) ported from MIT-licensed `react-native-body-highlighter` (`v3.2.0`).
2. **Dataset Remediation Integrity:** Preserve split posterior `lats` and `middle-back`, `abductors`, female posterior `head` and `ankles` outlines, and deduplicated `calves` entries (`L-008`).
3. **Anti-Jitter Layer Architecture (`L-001`, `L-002`, `L-008`):**
   - Keep the immobile full-body hover-intent `<rect>` (`x={75} y={80} width={574} height={1360}`) and silhouette hull (`strokeWidth={185}`) as the stable expand/collapse owner with `~220ms` exit hysteresis (`HOVER_EXIT_HYSTERESIS_MS`).
   - Animate visual muscle cutouts (`pointerEvents="none"`) and synchronized per-muscle hit nodes with spring physics (`stiffness: 240, damping: 26, mass: 0.9`) and `.anatomy-muscle-node` (`transform-box: fill-box; transform-origin: center;`).
4. **Touch & Keyboard Accessibility (`L-003`):**
   - Restrict hover expansion exclusively to `e.pointerType === 'mouse'`.
   - Maintain the explicit "Separate Muscles" / "Assemble Muscles" toggle button, single-tap muscle inspection, and `Tab` / `Enter` / `Space` / `Escape` support.
   - Honor `useReducedMotion()` with instant state transitions.
5. **1:1 Exercise Mapping & Heatmap Fidelity:** Guarantee 100% slug parity across all 21 `InteractiveMuscleId` entries in `MUSCLE_KNOWLEDGE` and `exercises.generated.json`, and render live recovery states (`trained_today`, `recovering`, `fresh`, `neutral`) strictly via `DESIGN.md` tokens.

---

## 3. Verification Checklist
- Run `npm test` and confirm `anatomyData` remediation and 876-exercise slug mapping assertions pass.
- Inspect desktop (`1440px`) and mobile (`390px`) Light & Dark rendering of both `male`/`female` and `anterior`/`posterior` views with zero clipping at 2.5x–3x spread and zero overlapping specimen callouts.
