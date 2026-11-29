export type UnitSystem = 'metric' | 'imperial';

export const KG_TO_LBS = 2.2046226218;
export const CM_PER_INCH = 2.54;

/**
 * Convert canonical kg to display unit (rounded to 1 decimal for UI).
 */
export function formatWeight(kg: number, system: UnitSystem): { value: number; unit: string; label: string } {
  if (system === 'imperial') {
    const lbs = Math.round(kg * KG_TO_LBS * 10) / 10;
    return { value: lbs, unit: 'lb', label: `${lbs.toFixed(1)} lb` };
  }
  const rounded = Math.round(kg * 10) / 10;
  return { value: rounded, unit: 'kg', label: `${rounded.toFixed(1)} kg` };
}

/**
 * Parse weight input from user's chosen unit into canonical SI kg (L-004).
 */
export function parseWeightToKg(rawValue: number, system: UnitSystem): number {
  if (!Number.isFinite(rawValue) || rawValue <= 0) return 0;
  if (system === 'imperial') {
    return rawValue / KG_TO_LBS;
  }
  return rawValue;
}

/**
 * Convert canonical cm to ft/in display components.
 */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

/**
 * Parse feet & inches into canonical SI cm (L-004).
 */
export function feetInchesToCm(feet: number, inches: number): number {
  const safeFeet = Number.isFinite(feet) ? Math.max(0, feet) : 0;
  const safeInches = Number.isFinite(inches) ? Math.max(0, inches) : 0;
  return (safeFeet * 12 + safeInches) * CM_PER_INCH;
}

export function formatHeight(cm: number, system: UnitSystem): string {
  if (system === 'imperial') {
    const { feet, inches } = cmToFeetInches(cm);
    return `${feet} ft ${inches} in`;
  }
  return `${Math.round(cm)} cm`;
}
