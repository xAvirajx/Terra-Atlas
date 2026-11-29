<#
.SYNOPSIS
  Configures repository About description, 12 curated Topics, and earthy mineral Labels
  for xAvirajx/Terra-Atlas via GitHub CLI (gh).
#>

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Repo = 'xAvirajx/Terra-Atlas'
$Description = 'Local-first editorial anatomy atlas, evidence-based nutrition & training planner, and parametric physique tracker.'
$Homepage = 'https://xAvirajx.github.io/Terra-Atlas/'

$Topics = @(
  'anatomy',
  'physiology',
  'fitness-tracker',
  'workout-planner',
  'nutrition',
  'svg-animation',
  'react',
  'typescript',
  'vite',
  'tailwindcss',
  'local-first',
  'indexeddb'
)

$Labels = @(
  @{ Name = 'bug';             Color = 'A83D1D'; Description = 'UI glitch, broken flow, or calculation bug' },
  @{ Name = 'enhancement';     Color = '355E47'; Description = 'New capability, workflow, or UX improvement' },
  @{ Name = 'anatomy-svg';     Color = '8E5A10'; Description = 'SVG anatomy geometry, explosion vectors, or hit-testing' },
  @{ Name = 'physiology-data'; Color = '8A3015'; Description = 'BMR/TDEE math, exercise DB mapping, or citations' },
  @{ Name = 'design-system';   Color = '557862'; Description = 'DESIGN.md tokens, contrast, typography, or anti-slop' },
  @{ Name = 'documentation';   Color = '524B42'; Description = 'README, guides, specs, or architectural docs' },
  @{ Name = 'ci-infra';        Color = '6B6257'; Description = 'GitHub Actions, Pages deployment, or tooling' },
  @{ Name = 'good first issue';Color = '2A2621'; Description = 'Scoped starter task for new contributors' }
)

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw 'GitHub CLI (gh) is not installed or not in PATH.'
}

gh auth status | Out-Null

Write-Host "Updating About description and homepage for $Repo..."
gh repo edit $Repo --description $Description --homepage $Homepage

Write-Host "Setting 12 curated topics for $Repo..."
$TopicsPayload = @{ names = $Topics } | ConvertTo-Json -Compress
$TopicsPayload | gh api --method PUT "repos/$Repo/topics" --input - | Out-Null

Write-Host "Applying earthy mineral labels for $Repo..."
foreach ($label in $Labels) {
  gh label create $label.Name `
    --repo $Repo `
    --color $label.Color `
    --description $label.Description `
    --force | Out-Null
  Write-Host "  [ok] $($label.Name) (#$($label.Color))"
}

Write-Host "Done. Branding applied to $Repo."
