# AGENTS.md — Root Development Orchestrator

> **MANDATORY SESSION BOOT RULE:** Every AI agent, sub-agent, and coding assistant working in this repository **MUST read all 5 framework files** (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) before proposing plans, modifying code, or generating assets.

---

## 1. The 5-File Context Architecture

1. **`AGENTS.md`** — Root workflow rules, required skills, agent roster, and non-negotiable engineering behaviors.
2. **`SPEC.md`** — Single source of truth for product scope, locked architectural decisions, anatomy specs, physiology data rules, edge cases, and user journeys.
3. **`DESIGN.md`** — Visual identity, WCAG-verified earthy color tokens (Travertine & Terracotta / Volcanic Basalt & Ochre), typography (`Bricolage Grotesque`, `Plus Jakarta Sans`, `IBM Plex Mono`), spacing, and anti-AI-slop enforcement.
4. **`IMPLEMENTATIONPROGRESS.md`** — Live traffic-light status tracker showing done, active, pending, or abandoned work.
5. **`LESSONS.md`** — Persistent institutional memory of bugs, regressions, and architectural guardrails.

---

## 2. Custom Antigravity Subagents (`.agents/agents/`)

* **`anatomy-svg-engineer`** — Ports and normalizes dual-gender anterior/posterior SVG anatomy geometry, builds radial `(dx, dy)` explosion vectors, enforces dual-layer non-jitter hit-testing, and verifies 1:1 `free-exercise-db` slug coverage.
* **`physiology-nutrition-auditor`** — Implements and unit-tests pure TypeScript engines for Mifflin-St Jeor, Katch-McArdle, macro floors, regional meal generation, and deterministic weekly adaptation rules; rejects ungrounded claims.
* **`anti-slop-design-verifier`** — Runs `npx impeccable detect src/`, validates WCAG 2.1 contrast tokens, checks `design-taste-frontend` criteria, and runs Browser Subagent visual checks across desktop (`1440px`) and mobile (`390px`) viewports in both light and dark modes.

---

## 3. Mandatory Behavioral Rules

1. **Zero Hallucination Tolerance:**
   * Never invent exercises or hotlink copyrighted third-party GIF APIs; use ONLY the bundled public-domain `free-exercise-db` catalog.
   * Never invent fake physiological claims or unsupported medical promises; ground weekly insights strictly in peer-reviewed exercise physiology with transparent source tooltips and a non-medical educational disclaimer.
   * All nutrition and training calculations must live in pure, unit-tested TypeScript modules (`src/core/`).
2. **Canonical Unit Storage (`L-004`):** Persist all internal weights in `kg` and heights in `cm` (SI units). Convert to `lbs` / `ft-in` exclusively at display and input-parser boundaries.
3. **Anti-Jitter & Mobile Anatomy Rules (`L-001`, `L-002`, `L-003`):** Decouple the immobile transparent SVG hit-test layer (+ ~200ms outer hover-intent hysteresis) from the animated visual cutout layer; provide an explicit "Separate / Assemble Muscles" toggle for touch devices and keyboard navigation (`Tab`, `Enter`, `Escape`).
4. **Strict Design Compliance (`L-005`):** Every UI element must pull color, spacing, border, and typography tokens strictly from `DESIGN.md`. Zero Inter font, zero purple/cyan gradients, zero em-dashes in UI copy, zero placeholder-only inputs.
5. **Atomic Progress & Lesson Sync:** Update `IMPLEMENTATIONPROGRESS.md` as milestones change state, and immediately append newly discovered bugs/fixes to `LESSONS.md`.
