# AGENTS.md — Root Development Orchestrator

> **MANDATORY SESSION BOOT RULE:** Every AI agent, sub-agent, and coding assistant working in this repository **MUST read all 5 framework files** (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) before proposing plans, modifying code, or generating assets. This contract is reinforced automatically by `.agents/rules/00-project-boot-orchestrator.md`.

---

## 1. The 5-File Context Architecture

1. **`AGENTS.md`** — Root workflow rules, skill audit registry, multi-agent roster, non-negotiable engineering behaviors, and session execution loop.
2. **`SPEC.md`** — Single source of truth for product scope, locked architectural decisions, Features 1–6, validation rules, edge cases, and the `grill-me` interrogation queue.
3. **`DESIGN.md`** — Visual identity, WCAG 2.1 verified earthy color tokens (*Travertine & Terracotta* Light / *Volcanic Basalt & Ochre* Dark), typography (`Bricolage Grotesque`, `DM Sans`, `IBM Plex Mono`), 8px spacing grid, motion physics, theme transitions, and anti-AI-slop enforcement.
4. **`IMPLEMENTATIONPROGRESS.md`** — Live traffic-light status tracker (`🟢 Done`, `🟡 In Progress`, `🔴 Pending`, `⚫ Abandoned`) reconciled against the actual codebase across Phases 0–10.
5. **`LESSONS.md`** — Persistent institutional memory of bugs, regressions, and architectural guardrails (`L-001` through `L-011+`).

---

## 2. Pre-Flight Skill Audit & Available Tooling

Before inventing custom workflows or UI patterns, verify and invoke installed workspace skills in `.agents/skills/`:

| Capability | Workspace Skill / Tool | Status | Purpose |
| :--- | :--- | :--- | :--- |
| **Requirement Grilling** | `grill-me` / `grilling` / `grill-with-docs` | Installed | Stress-test unresolved product/engineering questions in `SPEC.md`. |
| **Spec-Driven Delivery** | `speckit-*` + `.specify/` | Initialized | Structured spec, plan, tasks, and constitution workflows (optional global CLI: `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`). |
| **Frontend Taste & Restraint** | `design-taste-frontend` (`tasteskill 2.5.1`) | Installed | Enforce editorial layout, section pacing, and high signal-to-noise craft. |
| **Anti-Slop & Visual Audit** | `impeccable` (`v4.12.0`) + `npm run audit:slop` | Installed | Deterministic regex + live DOM anti-slop checks (`npx impeccable detect`). |
| **SVG Anatomy Calibration** | `calibrate-svg-explosion` | Installed | Validate viewBox normalization, `(dx, dy)` spread vectors, and dual-layer hit-testing. |
| **Exercise Data Ingestion** | `ingest-exercise-db` | Installed | Validate 876 `free-exercise-db` records and 1:1 SVG muscle slug mapping. |
| **Design Token Verification** | `verify-earthy-tokens` | Installed | Audit `DESIGN.md` CSS custom properties and typography compliance across `src/`. |

---

## 3. Multi-Agent Roster

### A. Active Antigravity Subagents (`.agents/agents/`)
* **`anatomy-svg-engineer`** — Owns `src/core/anatomy/`, `src/components/anatomy/`, viewBox normalization (`-170 -80 1064 1680`), radial `(dx, dy)` explosion vectors, decoupled hit-test geometry (`L-001`, `L-002`, `L-008`, `L-012`), and 1:1 `free-exercise-db` slug coverage.
* **`physiology-nutrition-auditor`** — Owns `src/core/nutrition/`, `src/core/training/`, `src/core/physiology/`, and Vitest suites for Mifflin-St Jeor, Katch-McArdle, macro floors, regional meal generation, and peer-reviewed weekly adaptation digests.
* **`anti-slop-design-verifier`** — Runs `npm run audit:slop` (`npx impeccable detect src/`) and live DOM scans, audits `DESIGN.md` tokens and typography (`L-005`, `L-007`), checks WCAG 2.1 contrast, and verifies desktop (`1440px`) and mobile (`390px`) Light/Dark rendering.

### B. Domain Specialist Personas (`.agent/`)
* **`anatomical-svg-spring-specialist`** (`.agent/anatomical-svg-spring-specialist.md`) — Deep specialist for dual-gender SVG path hygiene, spring damping (`stiffness: 240, damping: 26, mass: 0.9`), touch ergonomics (`L-003`), and full-body hover-intent stability (`L-008`).
* **`exercise-science-physiology-advisor`** (`.agent/exercise-science-physiology-advisor.md`) — Audits energy expenditure math, refeed/plateau thresholds, hypertrophy volume guidelines, and peer-reviewed weekly adaptation citations.
* **`procedural-avatar-morph-engineer`** (`.agent/procedural-avatar-morph-engineer.md`) — Owns `src/core/physique/parametricRig.ts` and `src/components/physique/`, enforcing matched-point cubic-Bézier topology parity (`L-006`) and proportional 7.7-head biomechanics (`L-009`).
* **`earthy-editorial-design-director`** (`.agent/earthy-editorial-design-director.md`) — Enforces `DESIGN.md` Travertine/Basalt tokens, `Bricolage Grotesque` + `DM Sans` + `IBM Plex Mono`, smooth theme transitions (`L-011`), mobile form ergonomics (`L-010`), and zero-slop UI restraint.

---

## 4. Mandatory Behavioral Rules

1. **Zero Hallucination Tolerance:**
   * Never invent exercises or hotlink copyrighted third-party GIF APIs; use ONLY the locally bundled public-domain `free-exercise-db` catalog (`876` records in `src/data/exercises.generated.json`).
   * Never invent fake physiological claims or unsupported medical promises; ground weekly insights strictly in peer-reviewed exercise physiology with transparent source tooltips and a non-medical educational disclaimer.
   * All nutrition, training, anatomy data, physique geometry, and physiology calculations must live in pure, unit-tested TypeScript modules (`src/core/`) with zero DOM/browser dependencies.
2. **Canonical Unit Storage (`L-004`):** Persist all internal weights in `kg` and heights in `cm` (SI units). Convert to `lbs` / `ft-in` exclusively at display and input-parser boundaries.
3. **Anti-Jitter & Mobile Anatomy Rules (`L-001`, `L-002`, `L-003`, `L-008`):** Keep an immobile full-body hover-intent envelope decoupled from moving visual muscle layers, apply `transform-box: fill-box; transform-origin: center;`, gate hover expansion to fine pointers (`e.pointerType === 'mouse'`), and provide an explicit "Separate / Assemble Muscles" toggle plus keyboard navigation (`Tab`, `Enter`, `Escape`).
4. **Mobile Numeric Input Safety (`L-010`):** Never clamp or coerce empty controlled `<input type="number">` strings to a minimum/fallback value inside `onChange`; allow free clearing/typing via draft string state and validate/clamp cleanly on `onBlur` or form submit.
5. **Strict Design Compliance (`L-005`, `L-007`, `L-011`):** Every UI element must pull color, spacing, border, transition, and typography tokens strictly from `DESIGN.md`. Zero Inter, zero Plus Jakarta Sans, zero purple/cyan gradients, zero em-dashes in UI copy, zero placeholder-only inputs.
6. **Atomic Progress & Lesson Sync:** Update `IMPLEMENTATIONPROGRESS.md` honestly as milestones change state, and immediately append newly discovered bugs, root causes, and prevention rules to `LESSONS.md`.

---

## 5. Standard Session Execution Loop

1. **Boot:** Read all 5 framework files (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`).
2. **Reconcile:** Verify claimed progress against actual files in `src/` and current test/lint output before proposing changes.
3. **Plan / Grill:** Surface ambiguities using `grill-me` or `/plan` before modifying application code.
4. **Implement:** Keep pure domain logic in `src/core/`, design tokens in `src/styles/tokens.css`, and UI components strictly aligned with `DESIGN.md`.
5. **Verify:** Run `npm test`, `npm run lint` (`tsc --noEmit`), `npm run build`, `npm run audit:slop` (`npx impeccable detect src/`), and live Browser QA (desktop `1440px` + mobile `390px`, Light & Dark modes) before marking any phase `🟢 Done`.
6. **Sync:** Record verified progress in `IMPLEMENTATIONPROGRESS.md` and new lessons in `LESSONS.md`.
