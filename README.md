<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero-light.svg">
  <img alt="Terra Atlas: Editorial Anatomy and Physiology Tracker" src=".github/assets/hero-light.svg" width="100%">
</picture>

<br />

<h3>A tactile, local-first human anatomy atlas, evidence-based nutrition and training planner, daily stimulus logger, and parametric physique visualizer.</h3>

<p>
  Built with React 19, Vite 7, TypeScript 5.8, Tailwind CSS v4, Motion, and pure zero-DOM physiology engines.<br />
  Zero backend, zero accounts, zero runtime API keys.
</p>

<p>
  <a href="https://github.com/xAvirajx/Terra-Atlas/actions/workflows/ci.yml">
    <img alt="CI Status" src="https://img.shields.io/github/actions/workflow/status/xAvirajx/Terra-Atlas/ci.yml?branch=main&style=flat-square&label=CI&color=355E47&labelColor=1E1B18" />
  </a>
  <img alt="Stack React Vite TypeScript" src="https://img.shields.io/badge/Stack-Vite%207%20%C2%B7%20React%2019%20%C2%B7%20TS%205.8-524B42?style=flat-square&labelColor=1E1B18" />
  <img alt="Architecture Local-First Zero Cost" src="https://img.shields.io/badge/Architecture-Local--First%20%C2%B7%20%240-355E47?style=flat-square&labelColor=1E1B18" />
  <img alt="876 Bundled Exercises" src="https://img.shields.io/badge/Exercises-876%20Bundled-524B42?style=flat-square&labelColor=1E1B18" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-A83D1D?style=flat-square&labelColor=1E1B18" />
</p>

<p>
  <a href="#interactive-preview">Preview</a> &middot;
  <a href="#capabilities">Capabilities</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#design-system">Design System</a> &middot;
  <a href="#quickstart">Quickstart</a> &middot;
  <a href="#roadmap">Roadmap</a> &middot;
  <a href="#science-and-provenance">Science &amp; Provenance</a>
</p>

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Interactive Preview

Terra Atlas opens directly into the dual-gender Interactive Anatomy Atlas (`/`), pairing radial exploded muscle separation with an exercise drawer, regional nutrition planner, daily training logger, deterministic physiology digest, and Week 0 to Week 24 parametric silhouette morph.

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Exploded Anatomy Atlas (<code>/</code>)</strong><br />
      <sub>Dual-gender anterior and posterior 724x1448 SVG models with decoupled immobile hit-test paths, ~200ms hover hysteresis, and 1:1 muscle-to-exercise inspection.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/atlas-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/atlas-light.png">
        <img alt="Terra Atlas desktop exploded anatomy view and exercise drawer" src=".github/assets/screenshots/atlas-light.png" width="100%">
      </picture>
    </td>
    <td width="50%" valign="top">
      <strong>Nutrition &amp; Training Split (<code>/plan</code>)</strong><br />
      <sub>Mifflin-St Jeor and Katch-McArdle BMR, 50 kcal-rounded TDEE bands, macro floors, regional menus, and equipment-matched splits.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/plan-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/plan-light.png">
        <img alt="Terra Atlas nutrition and training split planner" src=".github/assets/screenshots/plan-light.png" width="100%">
      </picture>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Parametric Physique Morph (<code>/physique</code>)</strong><br />
      <sub>Week 0 to Week 24 matched-point cubic-Bezier SVG contour rig driven by baseline somatotype, goal, adherence, and logged volume.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/physique-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/physique-light.png">
        <img alt="Terra Atlas Week 0 to Week 24 parametric physique projection" src=".github/assets/screenshots/physique-light.png" width="100%">
      </picture>
    </td>
    <td width="50%" valign="top">
      <strong>Mobile Anatomy &amp; Touch Toggle (<code>/</code> at 390px)</strong><br />
      <sub>Pointer-aware interaction with an explicit Separate / Assemble Muscles toggle, bottom sheet drawer, and keyboard navigation.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/mobile-atlas-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/mobile-atlas-light.png">
        <img alt="Terra Atlas mobile anatomy viewport" src=".github/assets/screenshots/mobile-atlas-light.png" width="100%">
      </picture>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Capabilities

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>1. Explodable Dual-Gender Anatomy Atlas</h4>
      <ul>
        <li>Male and Female Anterior/Posterior figures normalized into a canonical <code>724x1448</code> SVG viewBox.</li>
        <li>Remediated <code>react-native-body-highlighter</code> v3.2.0 geometry: split posterior <code>lats</code> and <code>middle-back</code>, added <code>abductors</code>, and added female posterior head and ankle outlines.</li>
        <li>Immobile transparent hit-test layer decoupled from radial <code>(dx, dy)</code> animated muscle cutouts with ~200ms hover-exit hysteresis, plus touch toggle and <code>Tab</code> / <code>Enter</code> / <code>Escape</code> support.</li>
        <li>Live recovery heatmap overlay (<code>Fresh</code>, <code>Trained Today</code>, <code>Recovering</code>) calculated from recent workout logs.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>2. 876-Exercise Public-Domain Catalog</h4>
      <ul>
        <li>Deterministic build-time ingestion from <code>yuhonas/free-exercise-db</code> (Unlicense) via <code>scripts/ingest-exercises.mjs</code>.</li>
        <li>1:1 mapping from dataset muscle names to all 19 <code>InteractiveMuscleId</code> targets, including posterior deltoid refinement.</li>
        <li>Dynamic filtering by owned equipment and training modality (<code>commercial_gym</code>, <code>home_dumbbells</code>, <code>calisthenics</code>, <code>cardio</code>, <code>hybrid</code>).</li>
        <li>Muscle drawer displays anatomical origin/insertion briefs, synergist/antagonist pairings, weekly set targets, and quick workout logging.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>3. Evidence-Based Nutrition &amp; Training Engine</h4>
      <ul>
        <li><strong>BMR &amp; TDEE:</strong> Mifflin-St Jeor (1990) default with Katch-McArdle lean-mass override when measured body fat is provided, TDEE confidence band rounded to 50 kcal, and 3-week empirical calibration prompts.</li>
        <li><strong>Macro Guardrails:</strong> Goal-specific calorie deltas, lean-mass-sparing protein targets, minimum fat floors (<code>&gt;= 0.7 g/kg</code>), and 1-week maintenance diet break suggestions on prolonged deficits or 14-day plateaus.</li>
        <li><strong>Regional Meal Planner:</strong> Indian/South Asian, Mediterranean, and Western blueprints across 3 to 5 meals/day, 5 dietary patterns (Omnivore, Vegetarian, Eggetarian, Vegan, Pescatarian), and allergen exclusions.</li>
        <li><strong>Training Journey:</strong> Multi-week splits (2 to 6 days/week) with double-progression cues built exclusively from bundled exercises.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>4. Daily Logger, Physiology Digest &amp; Morph Rig</h4>
      <ul>
        <li><strong>Daily Log (<code>/log</code>):</strong> Record sets, reps, load, body weight, diet adherence, hydration, sleep hours, and subjective 1 to 5 ratings for hunger, energy, and soreness.</li>
        <li><strong>Weekly Physiology Digest (<code>/physiology</code>):</strong> Deterministic phase rules across Weeks 1 to 2, Weeks 3 to 6, and Weeks 7 to 12+ with inline peer-reviewed citations and reactive callouts for glycogen water swings, elevated hunger, or plateaus.</li>
        <li><strong>Parametric Physique Rig (<code>/physique</code>):</strong> Matched-point closed SVG contour interpolation across Week 0 to Week 24 with Play/Pause scrubbing and Day-1 ghost comparison.</li>
        <li><strong>Canonical SI Storage:</strong> Internal persistence strictly in <code>kg</code> and <code>cm</code> with boundary conversion to <code>lbs</code> and <code>ft/in</code>.</li>
      </ul>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Architecture

Every domain calculation lives in zero-DOM TypeScript modules under `src/core/`, isolated from React components and browser storage adapters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/architecture-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/architecture-light.svg">
  <img alt="Terra Atlas 5-layer client-side architecture diagram" src=".github/assets/architecture-light.svg" width="100%">
</picture>

### Application Routes

| Route | Component | Responsibility |
| :--- | :--- | :--- |
| `/` | `AtlasHomePage` | Interactive Male/Female Anterior/Posterior Anatomy Explorer, recovery heatmap, and `MuscleDrawer` |
| `/onboarding` | `OnboardingWizard` | 5-step intake for biometrics, baseline physique, goal, equipment/modality, and dietary profile |
| `/plan` | `PlanOverview` | BMR/TDEE energy engine readout, macro targets, regional daily meal plan, and multi-day training split |
| `/log` | `DailyLogger` | Workout exercise/set/rep/load logging, body weight, hydration, adherence, and subjective sliders |
| `/physiology` | `PhysiologyDigestView` | Deterministic Weekly Physiology Digest ("What Is Changing Inside &amp; Out") with research citations |
| `/physique` | `PhysiqueVisualizer` | Week 0 to Week 24 matched-point parametric SVG silhouette morph and Day-1 ghost overlay |

<details>
<summary><strong>Directory Tree (Verified Repository Structure)</strong></summary>

```text
Terra-Atlas/
├── AGENTS.md                        # Root workflow rules and behavioral guardrails
├── CHANGELOG.md                     # SemVer release history
├── CODE_OF_CONDUCT.md               # Contributor Covenant v2.1
├── CONTRIBUTING.md                  # Contributor workflow, scripts, and LESSONS guardrails
├── DESIGN.md                        # WCAG 2.1 earthy token & typography specification
├── IMPLEMENTATIONPROGRESS.md        # Phase 0-8 milestone tracker
├── LESSONS.md                       # Institutional bug & regression guardrails (L-001 to L-006)
├── LICENSE                          # MIT License (Copyright 2026 Aviraj / xAvirajx)
├── SECURITY.md                      # Local-first security model and disclosure process
├── SPEC.md                          # Locked v1.0 product and physiology specification
├── index.html                       # Document shell and Google Fonts links
├── package.json                     # Dependencies and npm scripts
├── vite.config.ts                   # Vite 7 + React + Tailwind v4 configuration
├── vitest.config.ts                 # Vitest configuration
├── scripts/
│   ├── extract-anatomy.mjs          # Ports & normalizes MIT v3.2.0 SVG geometry into 724x1448
│   └── ingest-exercises.mjs         # Normalizes 876 free-exercise-db records with 1:1 slug map
└── src/
    ├── App.tsx                      # React Router v7 route definitions
    ├── main.tsx                     # Application entry point
    ├── index.css                    # Tailwind v4 entry, mineral grain overlay, SVG transform rules
    ├── styles/
    │   └── tokens.css               # Light (Travertine) and Dark (Basalt) CSS custom properties
    ├── pages/
    │   └── AtlasHomePage.tsx        # Primary anatomy atlas landing view
    ├── state/
    │   └── AtlasContext.tsx         # App-wide profile, logs, theme, and persistence context
    ├── data/
    │   ├── exercises-raw.json       # Source public-domain yuhonas/free-exercise-db dump
    │   └── exercises.generated.json # Normalized 876-exercise catalog
    ├── components/
    │   ├── anatomy/                 # AnatomyExplorer.tsx, MuscleDrawer.tsx
    │   ├── layout/                  # AppShell.tsx
    │   ├── logger/                  # DailyLogger.tsx
    │   ├── onboarding/              # OnboardingWizard.tsx
    │   ├── physiology/              # PhysiologyDigestView.tsx
    │   ├── physique/                # PhysiqueVisualizer.tsx
    │   └── plan/                    # PlanOverview.tsx
    └── core/                        # Zero-DOM framework-agnostic domain engines
        ├── __tests__/core.test.ts   # Vitest suite covering units, nutrition, meals, digest, morph
        ├── anatomy/                 # anatomyData.generated.json, muscleKnowledge.ts
        ├── exercises/               # exerciseCatalog.ts
        ├── nutrition/               # nutritionEngine.ts, mealPlanner.ts
        ├── physiology/              # weeklyDigest.ts, stimulusTracker.ts
        ├── physique/                # parametricRig.ts
        ├── storage/                 # db.ts (IndexedDB terra_atlas_db + localStorage + JSON backup)
        ├── training/                # trainingEngine.ts
        ├── types/                   # domain.ts
        └── units/                   # units.ts (canonical kg/cm SI conversions)
```

</details>

<details>
<summary><strong>$0 Local-First Storage &amp; Mobile-Ready Core</strong></summary>

- **Zero Infrastructure Cost (`$0`):** Terra Atlas bundles its 876-exercise dataset and 19-muscle dual-gender SVG geometry directly into static Vite assets. No database server, auth service, or paid media API is required.
- **Browser Persistence (`src/core/storage/db.ts`):** State writes to IndexedDB (`terra_atlas_db`, object store `kv_store`) and mirrors to `localStorage` (`terra_profile_v1`, `terra_logs_v1`, `terra_theme_v1`), with `exportAtlasJson()` and `importAtlasJson()` for portable JSON backups.
- **Portable Pure Core (`src/core/`):** Nutrition math, meal planning, training split generation, stimulus tracking, and parametric physique coordinates have zero DOM or React imports so native or hybrid shells (such as Capacitor or React Native) can consume `src/core/` directly.

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Design System

Terra Atlas pairs **Travertine &amp; Terracotta** (Light) and **Volcanic Basalt &amp; Ochre** (Dark) semantic tokens from `src/styles/tokens.css` and `DESIGN.md`, overlaid with a 2.6% `feTurbulence` mineral paper grain.

| Role / Token | Light (Travertine &amp; Terracotta) | Dark (Volcanic Basalt &amp; Ochre) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4F1EA` | `#171512` | Primary page canvas |
| `--bg-surface` | `#ECE7DC` | `#211E1A` | Anatomy stage, secondary surfaces |
| `--bg-elevated` | `#FAF8F4` | `#2A2621` | Drawers, cards, form inputs |
| `--border-hairline` | `#D4CCC0` | `#3E3831` | 1px structural hairlines |
| `--ink-primary` | `#1E1B18` | `#F2EDE4` | Headings and primary copy |
| `--ink-secondary` | `#524B42` | `#BEB5A6` | Body copy and metadata |
| `--ink-muted` | `#6B6257` | `#9E9484` | Eyebrows, captions, inactive tabs |
| `--accent-rust` | `#A83D1D` | `#E87652` | Primary actions, active muscle, Trained Today |
| `--accent-green` | `#355E47` | `#76A888` | Synergists, adherence, Fresh recovery state |
| `--accent-ochre` | `#8E5A10` | `#DFA044` | Recovering / High Volume, fatigue &amp; plateau alerts |
| `--svg-silhouette` | `#DFD8CB` | `#2D2823` | Outer anatomical contour fill |
| `--svg-muscle-rest` | `#C9BFA9` | `#463F37` | Resting muscle cutout fill |

### Typography Stack

- **Display (`h1`, `h2`, `h3`, `.font-display`):** `Bricolage Grotesque` (weights 400 to 800, `-0.02em` tracking)
- **Body &amp; UI:** `DM Sans` (active in `index.html` and `src/index.css`; `DESIGN.md` specifies `Plus Jakarta Sans`)
- **Tabular Telemetry (`.font-mono-tabular`):** `IBM Plex Mono` with `font-variant-numeric: tabular-nums`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Quickstart

```bash
# 1. Clone the repository
git clone https://github.com/xAvirajx/Terra-Atlas.git
cd Terra-Atlas

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

### Development &amp; Verification Commands

```bash
npm run lint         # Strict TypeScript check (tsc --noEmit)
npm test             # Run Vitest unit suite (vitest run)
npm run test:watch   # Watch mode (vitest)
npm run build        # Type-check project & build production bundle (tsc -b && vite build)
npm run preview      # Preview production bundle locally
npm run audit:slop   # Run Impeccable anti-slop detector on src/ (npx impeccable detect src/)
```

### Asset &amp; Dataset Regeneration

```bash
node scripts/extract-anatomy.mjs   # Rebuild dual-gender SVG geometry from react-native-body-highlighter
node scripts/ingest-exercises.mjs  # Normalize 876 free-exercise-db entries & verify 1:1 muscle mapping
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Roadmap

### Shipped (`v1.0.0`)

- [x] Dual-gender anterior and posterior explodable SVG Anatomy Explorer (`724x1448`) with decoupled hit-test geometry and ~200ms hover hysteresis
- [x] Bundled 876-exercise `free-exercise-db` catalog with 1:1 `InteractiveMuscleId` mapping and equipment filtering
- [x] 5-step onboarding wizard with canonical SI persistence (`kg`, `cm`) and boundary imperial conversions
- [x] Pure zero-DOM Mifflin-St Jeor / Katch-McArdle energy engine, regional meal planner (Indian/South Asian, Mediterranean, Western), and modality training splits
- [x] Daily training and bio-feedback logger linked to the live Anatomy Recovery Heatmap
- [x] Deterministic Weekly Physiology Digest with peer-reviewed citations and Week 0 to Week 24 matched-point parametric physique morph

### Planned

- [ ] Installable PWA service worker and offline asset precaching manifest
- [ ] Capacitor mobile shell reusing `src/core/` without rewriting domain calculations
- [ ] Expanded regional meal libraries and multi-week progressive overload deload charts

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

## Science and Provenance

- **Anatomical Geometry:** Derived and remediated from MIT-licensed [`react-native-body-highlighter`](https://www.npmjs.com/package/react-native-body-highlighter) (`v3.2.0`).
- **Exercise Catalog:** Bundled from public-domain [`yuhonas/free-exercise-db`](https://github.com/yuhonas/free-exercise-db) (Unlicense, 876 exercises).
- **Energy &amp; Physiology References:**
  - **Mifflin-St Jeor (1990)** and **Katch-McArdle** resting metabolic rate equations.
  - **Schubert et al. (2014):** Acute post-exercise appetite hormone meta-analysis (acylated ghrelin, PYY, PP, and GLP-1 trends).
  - **Damas et al. (2016):** Repeated-bout muscle damage attenuation and myofibrillar protein synthesis (MyoPS) shift toward structural hypertrophy.
  - **HERITAGE Family Study / Morton et al. (2018) / ISSN Position Stand (2026):** Long-horizon resting heart rate adaptation, protein + overload accretion, and energy economy / diet break context.

> [!NOTE]
> **Educational Disclaimer:** Terra Atlas is an educational anatomy, training, and nutrition modeling tool. Physiological timelines, calorie estimates, and parametric physique projections are illustrative ranges, not medical diagnosis or clinical advice.

## Contributing &amp; License

- [Contributing Guide](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security Policy](SECURITY.md) · [Changelog](CHANGELOG.md)
- Issue Forms: [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) · [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) · [Anatomy &amp; Physiology Data Issue](.github/ISSUE_TEMPLATE/anatomy_data_issue.yml)
- [MIT License](LICENSE) · Copyright &copy; 2026 Aviraj (`xAvirajx`)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>
