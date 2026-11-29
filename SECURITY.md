# Security Policy

## Architecture and Privacy Posture

Terra Atlas is a 100% client-side, local-first web application:

- **Zero backend servers or user accounts:** All biometric inputs, meal blueprints, workout logs, and physique projections are computed locally in TypeScript modules (`src/core/`).
- **Local storage only:** User profile and daily log data remain in the browser via IndexedDB (`terra_atlas_db`) and `localStorage`, with explicit user-triggered JSON export and import (`exportAtlasJson` / `importAtlasJson`).
- **Zero runtime external API calls:** The 876-exercise catalog (`src/data/exercises.generated.json`) and dual-gender SVG anatomy paths (`src/core/anatomy/anatomyData.generated.json`) are bundled at build time. The only external browser network requests are Google Fonts stylesheets declared in `index.html`.

## Supported Versions

Security updates are applied to the active release series on the `main` branch:

| Version | Supported |
| :--- | :--- |
| `1.0.x` (`main`) | Yes |
| `< 1.0.0` | No |

## Reporting a Vulnerability

Do **not** open a public GitHub issue for unpatched security vulnerabilities.

Instead, report suspected vulnerabilities privately using GitHub Private Vulnerability Reporting:

1. Navigate to `https://github.com/xAvirajx/Terra-Atlas/security/advisories/new`.
2. Provide a clear summary, reproduction steps, affected files (for example `src/core/storage/db.ts` or SVG rendering components), and potential impact.
3. Allow up to 72 hours for initial triage and confirmation, followed by coordinated remediation and release notes in `CHANGELOG.md`.

## Security Scope

Reports are especially welcome for:

- Unsafe parsing or prototype/state injection in JSON backup imports (`importAtlasJson`).
- Cross-site scripting (XSS) vectors in rendered exercise text, user names, or SVG path handling.
- Dependency vulnerabilities in build tooling or bundled packages (`package.json` / `package-lock.json`).
- Supply-chain issues in asset build scripts (`scripts/extract-anatomy.mjs`, `scripts/ingest-exercises.mjs`).

## Educational Disclaimer

Terra Atlas provides evidence-based physiology and nutrition estimates for educational and self-tracking purposes only. It is not a medical device and does not provide clinical diagnosis or medical advice.
