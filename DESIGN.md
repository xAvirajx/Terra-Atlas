# DESIGN.md — Brand Identity, Earthy Palette & UI Guidelines

> **NORTH STAR:** This application must feel like a **tactile, grounded, editorial physiology studio**—warm travertine parchment, terracotta oxide, eucalyptus sage, and volcanic basalt. It must **never** look like a generic AI-generated SaaS dashboard or neon gym app.

---

## 1. Brand Identity & Aesthetic Direction

* **Working Brand Name:** Terra Atlas (Editorial Anatomy & Physiology Studio)
* **Visual Archetype:** Grounded Earthy Editorial × Sculptural Anatomy Atlas.
* **Emotional Tone:** Calm, disciplined, tactile, scientifically trustworthy, human.
* **Material Inspiration:** Unbleached travertine paper, raw terracotta pottery, eucalyptus sage leaves, oiled walnut wood, volcanic basalt stone, fine technical ink illustrations.
* **Enforcement Frameworks:** Strictly obey **`design-taste-frontend`** (`tasteskill 2.5.1`) for editorial layout restraint and **`impeccable`** (`v4.12.0`, `npm run audit:slop`) for optical alignment, typography craft, contrast compliance, and deterministic anti-slop checks.

### Strictly Forbidden ("Anti-AI-Slop" Blacklist)
* **NEVER** use `Inter`, `Plus Jakarta Sans` (`L-007` flagged `[overused-font]` by `impeccable`), `Roboto`, or unstyled Tailwind blue (`#3B82F6`) buttons.
* **NEVER** use purple/violet/cyan gradients, neon dark glows, or frosted glassmorphism over colored blobs.
* **NEVER** use pure `#000000` black or blinding `#FFFFFF` white surfaces.
* **NEVER** use nested cards inside cards, side-tab accent borders on navigation/cards, or status-chip soup.
* **NEVER** use em-dashes (`—`) in UI copy (use crisp punctuation such as periods, colons, or middle dots `·`), vague AI headlines ("Unlock your potential today"), generic placeholder names, or placeholder-only form inputs.
* **NEVER** use bounce/elastic easing curves or window scroll listeners.

---

## 2. Earthy Color Palette & Semantic Tokens (WCAG 2.1 Verified)

Built around one single primary accent family (**Terracotta Oxide**) across the entire app, reserving **Eucalyptus Sage** strictly for recovery/synergists and **Ochre** strictly for fatigue/adaptation alerts. Canonical CSS custom properties live in `src/styles/tokens.css`.

### Light Mode — *Travertine & Terracotta* (Default Daytime Palette)

| Token Name | Hex | Verified Contrast & Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F4F1EA` | Primary page canvas (warm travertine stone) |
| `--bg-surface` | `#ECE7DC` | Elevated surface, sidebars, anatomy stage |
| `--bg-elevated` | `#FAF8F4` | Cards, drawers, inputs (warm parchment) |
| `--border-hairline` | `#D4CCC0` | Crisp 1px structural dividers & borders |
| `--border-strong` | `#A99D8D` | Active borders, focus rings, anatomical seam lines |
| `--ink-primary` | `#1E1B18` | Headings & primary text (`15.20:1` on canvas, `16.16:1` on card) |
| `--ink-secondary` | `#524B42` | Body copy, metadata, axis labels (`7.62:1` on canvas) |
| `--ink-muted` | `#6B6257` | Captions, eyebrows, disabled states (`5.30:1` on canvas, `4.85:1` on surface) |
| `--accent-rust` | `#A83D1D` | Primary CTAs, active muscle focus (`5.56:1` on canvas, `5.08:1` on surface, `5.91:1` on card) |
| `--accent-rust-hover` | `#8A3015` | Hover state for primary terracotta actions |
| `--on-accent` | `#FAF8F4` | Text on primary terracotta buttons (`5.91:1`, hover `7.87:1`) |
| `--accent-green` | `#355E47` | Recovery, synergist readiness, diet adherence (`6.55:1` on canvas) |
| `--accent-green-soft` | `#DDE6DF` | Soft sage wash for recovery/synergist badges |
| `--accent-wood` | `#7D5632` | Secondary warm wood structural markers |
| `--accent-ochre` | `#8E5A10` | Fatigue, hunger alerts, physiological cautions (`5.14:1` on canvas) |
| `--accent-ochre-soft` | `#F2E6CE` | Soft ochre container wash for cautions |
| `--svg-silhouette` | `#DFD8CB` | Outer body silhouette fill |
| `--svg-muscle-rest` | `#C9BFA9` | Resting muscle cutout fill |
| `--svg-muscle-stroke` | `#4A433B` | Muscle cutout stroke (`5.34:1` on resting muscle) |
| `--svg-synergist` | `#557862` | Highlighted synergist muscle fill (`4.38:1` UI on canvas) |

### Dark Mode — *Volcanic Basalt & Ochre*

| Token Name | Hex | Verified Contrast & Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#171512` | Primary dark canvas (volcanic basalt) |
| `--bg-surface` | `#211E1A` | Secondary panels, anatomy stage |
| `--bg-elevated` | `#2A2621` | Cards, drawers, active controls |
| `--border-hairline` | `#3E3831` | Crisp 1px structural dividers |
| `--border-strong` | `#5D544A` | Active outlines, anatomy seams |
| `--ink-primary` | `#F2EDE4` | Headings & primary copy (`15.63:1` on canvas, `12.89:1` on card) |
| `--ink-secondary` | `#BEB5A6` | Body copy, descriptions (`8.98:1` on canvas) |
| `--ink-muted` | `#9E9484` | Subtle captions & inactive controls (`6.09:1` on canvas, `5.02:1` on card) |
| `--accent-rust` | `#E87652` | Primary CTAs & active muscle focus (`6.20:1` on canvas, `5.65:1` on surface, `5.11:1` on card) |
| `--accent-rust-hover` | `#F08C6C` | Hover state for primary actions |
| `--on-accent` | `#171512` | Text on primary terracotta buttons (`6.20:1`) |
| `--accent-green` | `#76A888` | Recovery & synergist readiness (`6.70:1` on canvas, `5.53:1` on card) |
| `--accent-green-soft` | `#243129` | Soft tinted container for recovery/nutrition tags |
| `--accent-wood` | `#B58453` | Timeline markers & warm structural accents |
| `--accent-ochre` | `#DFA044` | Fatigue, hunger/soreness alerts (`8.03:1` on canvas) |
| `--accent-ochre-soft` | `#352A18` | Soft ochre container wash for cautions |
| `--svg-silhouette` | `#2D2823` | Outer body silhouette fill |
| `--svg-muscle-rest` | `#463F37` | Resting muscle cutout fill |
| `--svg-muscle-stroke` | `#A69C8C` | Muscle cutout stroke (`3.83:1` UI on resting muscle) |
| `--svg-synergist` | `#679678` | Highlighted synergist muscle fill (`5.39:1` UI on canvas) |

### Anatomical Recovery Heatmap Tokens (Both Themes)
* **Fresh / Ready (48h+):** `--accent-green` / `--svg-synergist`
* **Trained Today / Acute Stimulus (< 24h):** `--accent-rust`
* **Recovering (24 to 48h) / High Weekly Volume:** `--accent-ochre`
* **Untrained / Neutral Baseline:** `--svg-muscle-rest` with `--svg-muscle-stroke`

---

## 3. Typography System (Impeccable-Verified)

| Role | Font Family | Usage |
| :--- | :--- | :--- |
| **Display / Headings** | `'Bricolage Grotesque', system-ui, sans-serif` | Optical `12..96` variable `400–800`, subtle ink-trap character, `-0.02em` tracking at display sizes. |
| **Body / UI Copy** | `'DM Sans', system-ui, sans-serif` | Clean editorial sans (`400–700`), `16px` base, `1.55–1.65` line height, max `72ch` measure. Replaced `Plus Jakarta Sans` per `L-007`. |
| **Numeric Telemetry & Logs** | `'IBM Plex Mono', monospace` | Paired with `font-variant-numeric: tabular-nums` (`.font-mono-tabular`) for weights, reps, macros, calories, and weekly deltas. |

---

## 4. Layout, 8px Spacing Grid, Surface Craft & Motion

### Spacing Grid (`8px` Base Unit)
* **Micro gaps (`4px` / `8px`):** Badge padding, inline icon spacing, form label-to-input rhythm.
* **Compact controls (`12px` / `16px`):** Button padding, stacked list dividers, grid gutters.
* **Panel padding (`20px–28px`):** Cards, drawers, and onboarding/logger panels (`p-5` to `p-7`).
* **Section rhythm (`32px–64px`):** Asymmetric `lg:grid-cols-12` layout bands inside a max `1280px` desktop container (`px-6 md:px-10`).

### Tactile Surface Craft
* Apply a subtle `2.6%` opacity inline SVG `feTurbulence` mineral paper grain overlay (`pointer-events: none`, `.mineral-grain`) over `--bg-canvas`.
* Every form control (`<input>`, `<select>`, `<textarea>`) MUST have a persistent visible `<label>` bound with `htmlFor`/`id` and `caret-color: var(--accent-rust)`.

### Motion & Theme Transition Physics
* **Anatomy Spring (`MOTION_INTENSITY: 6`):** Tactile spring-damped anatomy separation (`stiffness: 240`, `damping: 26`, `mass: 0.9`) animating strictly compositor-safe `transform` and `opacity`.
* **SVG Transform Safety (`L-002`):** Apply `transform-box: fill-box; transform-origin: center;` (`.anatomy-muscle-node`) on animated SVG muscle paths.
* **Hover Stability (`L-001`, `L-008`):** Immobile full-body hover-intent envelope + `~220ms` exit hysteresis decoupled from animated muscle cutouts.
* **Theme Transition (`L-011`):** `420ms` (`cubic-bezier(0.22, 1, 0.36, 1)`) circular clip-path reveal from the toggle button origin via the View Transitions API (`document.startViewTransition`), with a scoped `450ms` `.theme-transitioning` CSS fallback (`background-color`, `color`, `border-color`, `fill`, `stroke`) removed immediately after completion.
* **Reduced Motion:** Strict `prefers-reduced-motion: reduce` fallback clamping all animation and transition durations to `0.01ms`.
