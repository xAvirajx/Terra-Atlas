<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero-light.svg">
  <img alt="Terra Atlas: Editorial Anatomy and Physiology Studio" src=".github/assets/hero-light.svg" width="100%">
</picture>

<br />

<h3>A tactile, local-first human anatomy atlas, evidence-based nutrition and training planner, daily stimulus logger, and ANSUR II parametric physique visualizer.</h3>

<p>
  Built with React 19, Vite 7, TypeScript 5.8, Tailwind CSS v4, Motion, and pure zero-DOM physiology engines.<br />
  Zero backend, zero accounts, zero runtime API keys.
</p>

<p>
  <a href="https://github.com/xAvirajx/Terra-Atlas/actions/workflows/ci.yml">
    <img alt="CI Status" src="https://img.shields.io/github/actions/workflow/status/xAvirajx/Terra-Atlas/ci.yml?branch=main&style=flat-square&label=CI&color=355E47&labelColor=1E1B18" />
  </a>
  <a href="https://github.com/xAvirajx/Terra-Atlas/actions/workflows/deploy-pages.yml">
    <img alt="GitHub Pages Deploy Status" src="https://github.com/xAvirajx/Terra-Atlas/actions/workflows/deploy-pages.yml/badge.svg" />
  </a>
  <img alt="Stack React Vite TypeScript" src="https://img.shields.io/badge/Stack-Vite%207%20%C2%B7%20React%2019%20%C2%B7%20TS%205.8-524B42?style=flat-square&labelColor=1E1B18" />
  <img alt="Architecture Local-First Zero Cost" src="https://img.shields.io/badge/Architecture-Local--First%20%C2%B7%20%240-355E47?style=flat-square&labelColor=1E1B18" />
  <img alt="876 Bundled Exercises" src="https://img.shields.io/badge/Exercises-876%20Bundled-524B42?style=flat-square&labelColor=1E1B18" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-A83D1D?style=flat-square&labelColor=1E1B18" />
</p>

<p>
  <a href="https://xavirajx.github.io/Terra-Atlas/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cta-github-pages-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/cta-github-pages-light.svg">
      <img alt="Launch Live App on GitHub Pages" src=".github/assets/cta-github-pages-light.svg" width="268" height="45">
    </picture>
  </a>
  &nbsp;
  <a href="https://terra-atlas-022.pages.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cta-cloudflare-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/cta-cloudflare-light.svg">
      <img alt="Open Cloudflare Edge Mirror" src=".github/assets/cta-cloudflare-light.svg" width="252" height="45">
    </picture>
  </a>
  &nbsp;
  <a href="#architecture">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cta-docs-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/cta-docs-light.svg">
      <img alt="Explore Docs and Architecture" src=".github/assets/cta-docs-light.svg" width="250" height="45">
    </picture>
  </a>
</p>

<p>
  <sub>
    <strong>Live Endpoints:</strong>
    <a href="https://xavirajx.github.io/Terra-Atlas/"><code>xavirajx.github.io/Terra-Atlas</code></a> (Primary GitHub Pages)
    &middot;
    <a href="https://terra-atlas-022.pages.dev"><code>terra-atlas-022.pages.dev</code></a> (Cloudflare Pages Edge Mirror)
  </sub>
</p>

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

<a id="interactive-preview"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-02-preview-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-02-preview-light.svg">
  <img alt="Plate 02: Interactive Preview" src=".github/assets/plate-02-preview-light.svg" width="100%">
</picture>

Terra Atlas launches with a two-path **Welcome Gate** (*Build My Own Profile* or *Explore with Demo Data First*) leading directly into the dual-gender **Interactive Anatomy Atlas** (`/`), pairing radial exploded muscle separation with an exercise drawer, regional nutrition planner, daily training logger, deterministic physiology digest, and Week 0 to Week 24 ANSUR II parametric physique morph.

<table width="100%">
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>Exploded Anatomy Atlas (<code>/</code>)</strong><br />
      <sub>Dual-gender anterior and posterior SVGs normalized in <code>-170 -80 1064 1680</code> space with immobile hover-intent hull, <code>Assembled | Separated</code> toggle, and 1:1 muscle-to-exercise inspection.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/atlas-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/atlas-light.png">
        <img alt="Terra Atlas desktop exploded anatomy view and exercise drawer" src=".github/assets/screenshots/atlas-light.png" width="430">
      </picture>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Nutrition &amp; Training Split (<code>/plan</code>)</strong><br />
      <sub>Mifflin-St Jeor and Katch-McArdle BMR, 50 kcal-rounded TDEE bands, macro floors, regional meal blueprints with 1-click meal swaps, and modality-matched training splits.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/plan-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/plan-light.png">
        <img alt="Terra Atlas nutrition and training split planner" src=".github/assets/screenshots/plan-light.png" width="430">
      </picture>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <strong>ANSUR II Physique Morph (<code>/physique</code>)</strong><br />
      <sub>Week 0 to Week 24 joint-anchored cubic-Bezier contour rig (<code>1 M + 38 C + Z</code>) driven by 14-region sports-science stimulus, training age, and Day-1 ghost comparison.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/physique-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/physique-light.png">
        <img alt="Terra Atlas Week 0 to Week 24 ANSUR II parametric physique projection" src=".github/assets/screenshots/physique-light.png" width="430">
      </picture>
    </td>
    <td width="50%" align="center" valign="top">
      <strong>Mobile Touch &amp; Responsive Studio (<code>390x844</code>)</strong><br />
      <sub>Pointer-aware two-tap muscle separation, scrollable Quick Muscle Chip Bar, non-clamping <code>&lt;NumericField&gt;</code> draft inputs, bottom sheet drawer, and zero horizontal overflow.</sub><br /><br />
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/mobile-atlas-dark.png">
        <source media="(prefers-color-scheme: light)" srcset=".github/assets/screenshots/mobile-atlas-light.png">
        <img alt="Terra Atlas mobile 390px anatomy and physique studio composite" src=".github/assets/screenshots/mobile-atlas-light.png" width="430">
      </picture>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

<a id="capabilities"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-03-capabilities-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-03-capabilities-light.svg">
  <img alt="Plate 03: Core Capabilities" src=".github/assets/plate-03-capabilities-light.svg" width="100%">
</picture>

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h4>1. Explodable Dual-Gender Anatomy Atlas</h4>
      <ul>
        <li>Male and Female Anterior/Posterior figures normalized from MIT <code>react-native-body-highlighter</code> v3.2.0 into a padded <code>-170 -80 1064 1680</code> SVG viewBox.</li>
        <li>Remediated anatomical geometry: split posterior <code>lats</code> and <code>middle-back</code>, added <code>abductors</code>, merged anterior <code>tibialis</code> into <code>calves</code>, and added female posterior head and ankle outlines.</li>
        <li>Immobile full-body hover-intent hull decoupled from radial <code>(dx, dy)</code> animated muscle cutouts with ~220ms hover-exit hysteresis, plus touch <code>Assembled | Separated</code> toggle, Quick Muscle Chip Bar, and <code>Tab</code> / <code>Enter</code> / <code>Escape</code> navigation.</li>
        <li>Live recovery heatmap overlay (<code>Trained &lt; 24h</code>, <code>Recovering 24-48h</code>, <code>Fresh 48h+</code>) computed from recent workout logs.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>2. 876-Exercise Public-Domain Catalog</h4>
      <ul>
        <li>Deterministic build-time ingestion from <code>yuhonas/free-exercise-db</code> (Unlicense) via <code>scripts/ingest-exercises.mjs</code>.</li>
        <li>1:1 mapping from dataset muscle names to all 19 <code>InteractiveMuscleId</code> targets, including posterior deltoid refinement.</li>
        <li>Dynamic filtering by owned equipment and training modality (<code>commercial_gym</code>, <code>home_dumbbells</code>, <code>calisthenics</code>, <code>cardio</code>, <code>hybrid</code>).</li>
        <li><code>MuscleDrawer</code> displays anatomical origin/insertion briefs, synergist/antagonist pairings, weekly set targets, and 1-tap quick workout logging.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>3. Evidence-Based Nutrition &amp; Training Engine</h4>
      <ul>
        <li><strong>BMR &amp; TDEE:</strong> Mifflin-St Jeor (1990) default with Katch-McArdle lean-mass override when measured body fat is supplied, TDEE confidence band rounded to 50 kcal, and 3-week empirical calibration prompts.</li>
        <li><strong>Macro Guardrails:</strong> Goal-specific calorie deltas, lean-mass-sparing protein targets, minimum fat floors (<code>&gt;= 0.7 g/kg</code>), and 1-week maintenance diet break guidance on prolonged deficits or 14-day plateaus.</li>
        <li><strong>Regional Meal Planner:</strong> Indian/South Asian, Mediterranean, and Western blueprints across 3 to 5 meals/day, 5 dietary patterns, allergen exclusions, and deterministic 1-click slot swaps.</li>
        <li><strong>Live Session Runner (<code>/workout</code>):</strong> Progressive targets, rest timer with gentle Web Audio chime, and automatic PR detection.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>4. Daily Logger, Physiology Digest &amp; Morph Rig</h4>
      <ul>
        <li><strong>Daily Log (<code>/log</code>):</strong> Record sets, reps, load, body weight, diet adherence, hydration, sleep hours, 12-week 84-day consistency heatmap, milestone stamps, and 1-to-5 subjective sliders.</li>
        <li><strong>Weekly Physiology Digest (<code>/physiology</code>):</strong> Deterministic phase rules across Weeks 1-2, Weeks 3-6, and Weeks 7-12+ with peer-reviewed citations and reactive glycogen, hunger, and plateau callouts.</li>
        <li><strong>ANSUR II Physique Rig (<code>/physique</code>):</strong> 5-stage, 14-region sports-science engine driving matched-point <code>1 M + 38 C + Z</code> cubic-Bezier silhouettes across Week 0 to Week 24 with Day-1 ghost and Regional Shape Attribution.</li>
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

<a id="architecture"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-04-architecture-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-04-architecture-light.svg">
  <img alt="Plate 04: Local-First Architecture" src=".github/assets/plate-04-architecture-light.svg" width="100%">
</picture>

Every domain calculation lives in zero-DOM TypeScript modules under `src/core/`, isolated from React components and browser storage adapters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/architecture-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/architecture-light.svg">
  <img alt="Terra Atlas 5-layer client-side architecture diagram" src=".github/assets/architecture-light.svg" width="100%">
</picture>

### Application Routes

| Route | Component | Responsibility |
| :--- | :--- | :--- |
| `/` | `AtlasHomePage` | Two-path `WelcomeGate`, Interactive Male/Female Anterior/Posterior Anatomy Explorer, recovery heatmap, and `MuscleDrawer` |
| `/onboarding` | `OnboardingWizard` | 5-step intake for biometrics, baseline physique, goal, equipment/modality, and dietary profile with live ANSUR II preview |
| `/plan` | `PlanOverview` | BMR/TDEE energy engine readout, macro targets, regional daily meal plan with 1-click swaps, and multi-day training split |
| `/log` | `DailyLogger` | Workout exercise/set/rep/load logging, body weight, hydration, adherence, 84-day consistency grid, and subjective sliders |
| `/workout` | `WorkoutSessionRunner` | Live set checkoff runner with progressive targets, automatic rest timer, Web Audio chime, and PR badge detection |
| `/physiology` | `PhysiologyDigestView` | Deterministic Weekly Physiology Digest ("What Is Changing Inside & Out") with peer-reviewed research citations |
| `/physique` | `PhysiqueVisualizer` | Week 0 to Week 24 ANSUR II matched-point cubic-Bezier silhouette morph, Day-1 ghost overlay, and Regional Shape Attribution |

<details>
<summary><strong>Directory Tree (Verified Repository Structure)</strong></summary>

```text
Terra-Atlas/
├── AGENTS.md                        # Root workflow rules, multi-agent roster, and guardrails
├── CHANGELOG.md                     # SemVer release history
├── CODE_OF_CONDUCT.md               # Contributor Covenant v2.1
├── CONTRIBUTING.md                  # Contributor workflow, scripts, and LESSONS guardrails
├── DESIGN.md                        # WCAG 2.1 earthy token & typography specification
├── IMPLEMENTATIONPROGRESS.md        # Phase 0-10 milestone tracker
├── LESSONS.md                       # Institutional bug & regression guardrails (L-001 to L-014)
├── LICENSE                          # MIT License (Copyright 2026 Aviraj / xAvirajx)
├── SECURITY.md                      # Local-first security model and disclosure process
├── SPEC.md                          # Locked v1.5 product and physiology specification
├── index.html                       # Document shell, PWA icons, and Google Fonts links
├── package.json                     # Dependencies and npm scripts
├── vite.config.ts                   # Vite 7 + React + Tailwind v4 configuration
├── vitest.config.ts                 # Vitest configuration
├── public/                          # favicon.svg, manifest.webmanifest, PWA PNG icons
├── scripts/
│   ├── extract-anatomy.mjs          # Ports & normalizes MIT v3.2.0 SVG geometry into -170 -80 1064 1680
│   └── ingest-exercises.mjs         # Normalizes 876 free-exercise-db records with 1:1 slug map
└── src/
    ├── App.tsx                      # React Router v7 route definitions
    ├── main.tsx                     # Application entry point
    ├── index.css                    # Tailwind v4 entry, mineral grain overlay, View Transition & SVG rules
    ├── styles/
    │   └── tokens.css               # Light (Travertine) and Dark (Basalt) CSS custom properties
    ├── pages/
    │   └── AtlasHomePage.tsx        # Primary anatomy atlas landing view & WelcomeGate host
    ├── state/
    │   └── AtlasContext.tsx         # App-wide profile, logs, demo isolation, View Transition theme & persistence
    ├── data/
    │   ├── exercises-raw.json       # Source public-domain yuhonas/free-exercise-db dump
    │   └── exercises.generated.json # Normalized 876-exercise catalog
    ├── components/
    │   ├── anatomy/                 # AnatomyExplorer.tsx, MuscleDrawer.tsx
    │   ├── common/                  # NumericField.tsx (mobile-safe draft numeric inputs)
    │   ├── layout/                  # AppShell.tsx, ProfileSettingsDrawer.tsx, TodaysFocusBar.tsx
    │   ├── logger/                  # DailyLogger.tsx
    │   ├── onboarding/              # OnboardingWizard.tsx, SpotlightTour.tsx, WelcomeGate.tsx
    │   ├── physiology/              # PhysiologyDigestView.tsx
    │   ├── physique/                # PhysiqueVisualizer.tsx, PhysiqueRigSvg.tsx, PhysiqueFigureSvg.tsx
    │   ├── plan/                    # PlanOverview.tsx
    │   └── workout/                 # WorkoutSessionRunner.tsx
    └── core/                        # Zero-DOM framework-agnostic domain engines
        ├── __tests__/core.test.ts   # Vitest suite covering units, numeric validation, nutrition, meals, digest
        ├── anatomy/                 # anatomyData.generated.json, muscleKnowledge.ts
        ├── exercises/               # exerciseCatalog.ts
        ├── nutrition/               # nutritionEngine.ts, mealPlanner.ts
        ├── physiology/              # weeklyDigest.ts, stimulusTracker.ts, milestones.ts
        ├── physique/                # skeletalRig.ts, bezierPathBuilder.ts, physiologyEngine.ts, exerciseMapper.ts, parametricRig.ts, constants.ts, types.ts, __tests__/physiqueEngine.test.ts
        ├── storage/                 # db.ts (IndexedDB terra_atlas_db + localStorage + JSON backup), demoData.ts
        ├── training/                # trainingEngine.ts, prTracker.ts
        ├── types/                   # domain.ts
        └── units/                   # units.ts, numericValidation.ts
```

</details>

<details>
<summary><strong>$0 Local-First Storage &amp; Mobile-Ready Core</strong></summary>

- **Zero Infrastructure Cost (`$0`):** Terra Atlas bundles its 876-exercise dataset and 19-muscle dual-gender SVG geometry directly into static Vite assets. No database server, auth service, or paid media API is required.
- **Browser Persistence (`src/core/storage/db.ts`):** State writes to IndexedDB (`terra_atlas_db`, object store `kv_store`) and mirrors to `localStorage` (`terra_profile_v1`, `terra_logs_v1`, `terra_theme_v1`), with `exportAtlasJson()` and `importAtlasJson()` for portable JSON backups and strict Demo Mode isolation (`appMode === 'demo'`).
- **Portable Pure Core (`src/core/`):** Nutrition math, meal planning, training split generation, stimulus tracking, and ANSUR II physique coordinates have zero DOM or React imports so native or hybrid shells (such as Capacitor or React Native) can consume `src/core/` directly.

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

<a id="design-system"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-05-design-system-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-05-design-system-light.svg">
  <img alt="Plate 05: Earthy Design System" src=".github/assets/plate-05-design-system-light.svg" width="100%">
</picture>

Terra Atlas pairs **Travertine &amp; Terracotta** (*Raw Linen &amp; Clay*, Light) and **Volcanic Basalt &amp; Ochre** (*Roasted Espresso &amp; Smoked Wood*, Dark) semantic tokens from `src/styles/tokens.css` and `DESIGN.md`, overlaid with a 2.6% `feTurbulence` mineral paper grain and `420ms` View Transitions circular reveal.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/design-system-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/design-system-light.svg">
  <img alt="Terra Atlas Light and Dark mineral color swatches and typography specimen" src=".github/assets/design-system-light.svg" width="100%">
</picture>

<details>
<summary><strong>Full Semantic Token &amp; Typography Reference (<code>src/styles/tokens.css</code>)</strong></summary>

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

- **Display (`h1`, `h2`, `h3`, `.font-display`):** `Bricolage Grotesque` (weights 400 to 800, `-0.02em` tracking)
- **Body &amp; UI:** `DM Sans` (synchronized across `DESIGN.md`, `index.html`, and `src/index.css` per `L-007`)
- **Tabular Telemetry (`.font-mono-tabular`):** `IBM Plex Mono` with `font-variant-numeric: tabular-nums`

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

<a id="quickstart"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-06-quickstart-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-06-quickstart-light.svg">
  <img alt="Plate 06: Quickstart and Deployment" src=".github/assets/plate-06-quickstart-light.svg" width="100%">
</picture>

```bash
# 1. Clone the repository
git clone https://github.com/xAvirajx/Terra-Atlas.git
cd Terra-Atlas

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

### Live Deployments (GitHub Pages &amp; Cloudflare Pages)

- **GitHub Pages (Primary):** [`https://xavirajx.github.io/Terra-Atlas/`](https://xavirajx.github.io/Terra-Atlas/)
  - Automated via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on every push to `main`.
  - Builds with `VITE_BASE_PATH=/Terra-Atlas/`, generates `dist/.nojekyll` and `dist/404.html` SPA client-side route fallback (`pathSegmentsToKeep = 1`), and publishes directly to GitHub Pages.
- **Cloudflare Pages (Edge Mirror):** [`https://terra-atlas-022.pages.dev`](https://terra-atlas-022.pages.dev)
  - Auto-deploys from `main` with standard root base path (`VITE_BASE_PATH=/` default in [`vite.config.ts`](vite.config.ts)).
  - Build command: `npm run build` &middot; Build output directory: `dist` &middot; Node.js: `22`.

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
node scripts/extract-anatomy.mjs   # Rebuild dual-gender SVG geometry into -170 -80 1064 1680
node scripts/ingest-exercises.mjs  # Normalize 876 free-exercise-db entries & verify 1:1 muscle mapping
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/divider-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/divider-light.svg">
  <img alt="" src=".github/assets/divider-light.svg" width="100%">
</picture>

<a id="roadmap"></a>
<a id="science-and-provenance"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/plate-07-roadmap-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/plate-07-roadmap-light.svg">
  <img alt="Plate 07: Roadmap and Science" src=".github/assets/plate-07-roadmap-light.svg" width="100%">
</picture>

### Shipped (`v1.5`)

- [x] Dual-gender anterior and posterior explodable SVG Anatomy Explorer (`-170 -80 1064 1680`) with immobile hover-intent hull, `Assembled | Separated` control, two-tap touch flow, and Quick Muscle Chip Bar
- [x] Bundled 876-exercise `free-exercise-db` catalog with 1:1 `InteractiveMuscleId` mapping and equipment filtering
- [x] 5-step onboarding wizard + Two-Path Welcome Gate + 6-step Spotlight Tour with canonical SI persistence (`kg`, `cm`) and non-clamping `<NumericField>` drafts
- [x] Pure zero-DOM Mifflin-St Jeor / Katch-McArdle energy engine, regional meal planner with 1-click meal swaps, modality splits, and live `/workout` session runner
- [x] Daily training &amp; bio-feedback logger linked to the live Anatomy Recovery Heatmap, 84-day consistency grid, PR tracker, and milestones
- [x] Deterministic Weekly Physiology Digest with peer-reviewed citations and Week 0 to Week 24 ANSUR II joint-anchored cubic-Bezier physique morph

### Planned

- [ ] Installable PWA service worker and offline asset precaching manifest
- [ ] Capacitor mobile shell reusing `src/core/` without rewriting domain calculations
- [ ] Expanded regional meal libraries and multi-week progressive overload deload charts

### Science and Provenance

- **Anatomical Geometry:** Derived and remediated from MIT-licensed [`react-native-body-highlighter`](https://www.npmjs.com/package/react-native-body-highlighter) (`v3.2.0`).
- **Anthropometric Rig:** Calibrated to **ANSUR II** / Winter (2009) joint landmarks with 5-stage, 14-region sports-science stimulus attenuation.
- **Exercise Catalog:** Bundled from public-domain [`yuhonas/free-exercise-db`](https://github.com/yuhonas/free-exercise-db) (Unlicense, 876 exercises).
- **Energy &amp; Physiology References:**
  - **Mifflin-St Jeor (1990)** and **Katch-McArdle** resting metabolic rate equations.
  - **Schubert et al. (2014):** Acute post-exercise appetite hormone meta-analysis (acylated ghrelin, PYY, PP, and GLP-1 trends).
  - **Damas et al. (2016):** Repeated-bout muscle damage attenuation and myofibrillar protein synthesis (MyoPS) shift toward structural hypertrophy.
  - **HERITAGE Family Study / Morton et al. (2018) / ISSN Position Stand (2026):** Long-horizon resting heart rate adaptation, protein + overload accretion, and energy economy / diet break context.

> [!NOTE]
> **Educational Disclaimer:** Terra Atlas is an educational anatomy, training, and nutrition modeling tool. Physiological timelines, calorie estimates, and parametric physique projections are illustrative ranges, not medical diagnosis or clinical advice.

### Contributing &amp; Governance

- [Contributing Guide](CONTRIBUTING.md) &middot; [Code of Conduct](CODE_OF_CONDUCT.md) &middot; [Security Policy](SECURITY.md) &middot; [Changelog](CHANGELOG.md)
- Issue Forms: [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) &middot; [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) &middot; [Anatomy &amp; Physiology Data Issue](.github/ISSUE_TEMPLATE/anatomy_data_issue.yml)

<br />

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/footer-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/footer-light.svg">
  <img alt="Terra Atlas Architectural Colophon" src=".github/assets/footer-light.svg" width="100%">
</picture>

<br />

<p>
  <a href="https://xavirajx.github.io/Terra-Atlas/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/footer-live-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/footer-live-light.svg">
      <img alt="Live App (GitHub Pages)" src=".github/assets/footer-live-light.svg" width="198" height="37">
    </picture>
  </a>
  &nbsp;
  <a href="https://github.com/xAvirajx/Terra-Atlas/issues">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/footer-issues-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/footer-issues-light.svg">
      <img alt="Report Issues" src=".github/assets/footer-issues-light.svg" width="198" height="37">
    </picture>
  </a>
  &nbsp;
  <a href="CONTRIBUTING.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/footer-contrib-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/footer-contrib-light.svg">
      <img alt="Contributing Guide" src=".github/assets/footer-contrib-light.svg" width="198" height="37">
    </picture>
  </a>
  &nbsp;
  <a href="LICENSE">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/footer-mit-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/footer-mit-light.svg">
      <img alt="MIT License" src=".github/assets/footer-mit-light.svg" width="198" height="37">
    </picture>
  </a>
</p>

</div>
