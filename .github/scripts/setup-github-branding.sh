#!/usr/bin/env bash
set -euo pipefail

REPO="xAvirajx/Terra-Atlas"
DESCRIPTION="Local-first editorial anatomy atlas, evidence-based nutrition & training planner, and parametric physique tracker."
HOMEPAGE="https://xAvirajx.github.io/Terra-Atlas/"

if ! command -v gh >/dev/null 2>&1; then
  echo "Error: GitHub CLI (gh) is not installed or not in PATH." >&2
  exit 1
fi

gh auth status >/dev/null

echo "Updating About description and homepage for ${REPO}..."
gh repo edit "${REPO}" --description "${DESCRIPTION}" --homepage "${HOMEPAGE}"

echo "Setting 12 curated topics for ${REPO}..."
gh api --method PUT "repos/${REPO}/topics" \
  -f "names[]=anatomy" \
  -f "names[]=physiology" \
  -f "names[]=fitness-tracker" \
  -f "names[]=workout-planner" \
  -f "names[]=nutrition" \
  -f "names[]=svg-animation" \
  -f "names[]=react" \
  -f "names[]=typescript" \
  -f "names[]=vite" \
  -f "names[]=tailwindcss" \
  -f "names[]=local-first" \
  -f "names[]=indexeddb" >/dev/null

echo "Applying earthy mineral labels for ${REPO}..."
apply_label() {
  local name="$1"
  local color="$2"
  local desc="$3"
  gh label create "${name}" \
    --repo "${REPO}" \
    --color "${color}" \
    --description "${desc}" \
    --force >/dev/null
  echo "  [ok] ${name} (#${color})"
}

apply_label "bug"              "A83D1D" "UI glitch, broken flow, or calculation bug"
apply_label "enhancement"      "355E47" "New capability, workflow, or UX improvement"
apply_label "anatomy-svg"      "8E5A10" "SVG anatomy geometry, explosion vectors, or hit-testing"
apply_label "physiology-data"  "8A3015" "BMR/TDEE math, exercise DB mapping, or citations"
apply_label "design-system"    "557862" "DESIGN.md tokens, contrast, typography, or anti-slop"
apply_label "documentation"    "524B42" "README, guides, specs, or architectural docs"
apply_label "ci-infra"         "6B6257" "GitHub Actions, Pages deployment, or tooling"
apply_label "good first issue" "2A2621" "Scoped starter task for new contributors"

echo "Done. Branding applied to ${REPO}."
