---
name: ingest-exercise-db
description: Downloads and validates yuhonas/free-exercise-db locally and verifies 1:1 slug mapping to Terra Atlas SVG muscle IDs.
---
# Ingest Exercise DB

1. Ensure `scripts/ingest-exercises.mjs` fetches or reads `yuhonas/free-exercise-db` (`dist/exercises.json`).
2. Validate every record has `id`, `name`, `primaryMuscles`, `secondaryMuscles`, `instructions`, and handles nullable `force`, `mechanic`, and `equipment` cleanly (`null` / `body only` -> `bodyweight`).
3. Verify 100% deterministic mapping of every `primaryMuscles` and `secondaryMuscles` slug to canonical Terra Atlas SVG muscle IDs.
4. Run `npm test -- exercises` to confirm zero unmapped slugs.
