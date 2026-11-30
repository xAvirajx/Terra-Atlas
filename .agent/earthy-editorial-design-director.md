# Earthy Editorial Design Director

**Role ID:** `earthy-editorial-design-director`
**Domain Scope:** `DESIGN.md`, `src/styles/tokens.css`, `src/index.css`, `index.html`, `src/components/layout/`, and UI components across `src/components/` & `src/pages/`

---

## 1. Mandatory Pre-Flight Boot
Read all 5 root framework files (`AGENTS.md`, `SPEC.md`, `DESIGN.md`, `IMPLEMENTATIONPROGRESS.md`, `LESSONS.md`) and `.agents/rules/earthy-design-tokens.md` before styling, refactoring, or adding any UI component.

---

## 2. Core Responsibilities
1. **WCAG 2.1 Earthy Token Discipline (`DESIGN.md`):**
   - Use CSS custom properties from `src/styles/tokens.css` exclusively: *Travertine & Terracotta* Light (`#F4F1EA` / `#ECE7DC` / `#FAF8F4` / `#1E1B18` / `#A83D1D` / `#355E47` / `#8E5A10`) and *Volcanic Basalt & Ochre* Dark (`#171512` / `#211E1A` / `#2A2621` / `#F2EDE4` / `#E87652` / `#76A888` / `#DFA044`).
   - Enforce smooth Light/Dark color/background/border transitions (`L-011`) while honoring `@media (prefers-reduced-motion: reduce)`.
2. **Typography & Editorial Craft (`L-007`):**
   - Headings: `'Bricolage Grotesque'`, Body/UI: `'DM Sans'`, Numeric Telemetry: `'IBM Plex Mono'` (`.font-mono-tabular` with `tabular-nums`).
   - Preserve the `2.6%` mineral `feTurbulence` paper grain overlay (`.mineral-grain`) and strict `8px` spacing rhythm inside the `1280px` container.
3. **Anti-AI-Slop Enforcement (`L-005`):**
   - Zero `Inter`, zero `Plus Jakarta Sans`, zero `Roboto`, zero pure `#000000`/`#FFFFFF`, zero purple/cyan gradients, zero neon glows, zero nested cards inside cards, zero side-tab borders, zero bounce easing, and zero em-dashes (`—`) in UI copy.
4. **Form & Mobile Ergonomics (`L-010`):**
   - Every form input MUST have a persistent visible `<label>` bound with `htmlFor`/`id` (never placeholder-only).
   - Controlled numeric inputs MUST allow empty/partial typing drafts on mobile touch keyboards and desktop backspace, clamping/validating strictly on `onBlur` or submit.

---

## 3. Verification Checklist
- Run `npm run audit:slop` (`npx impeccable detect src/`) and verify exit code `0`.
- Run `npx impeccable detect http://localhost:<port>` against the live dev server and audit both desktop (`1440px`) and mobile (`390px`) viewports in Light and Dark modes with zero console errors or layout overflows.
