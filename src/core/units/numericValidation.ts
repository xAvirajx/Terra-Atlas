export type NumericFieldKind = 'integer' | 'decimal';

export interface NumericFieldSpec {
  kind: NumericFieldKind;
  min: number;
  max: number;
  required?: boolean;
  label: string;
  unit?: string;
}

export interface NumericValidationResult {
  valid: boolean;
  value: number | undefined;
  error: string | null;
}

const INTEGER_RE = /^\d+$/;
const DECIMAL_RE = /^\d+(?:\.\d+)?$/;

function capitalizeLabel(label: string): string {
  if (!label) return 'Value';
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Parse and validate a raw user-typed numeric string without mutating the draft.
 * Used on blur and form submission / step-advance (L-010).
 */
export function parseAndValidateNumericDraft(
  raw: string,
  spec: NumericFieldSpec,
): NumericValidationResult {
  const trimmed = raw.trim().replace(',', '.');
  const unitSuffix = spec.unit ? ` ${spec.unit}` : '';
  const rangeText = `${spec.min} to ${spec.max}${unitSuffix}`;
  const title = capitalizeLabel(spec.label);

  if (trimmed === '') {
    if (spec.required) {
      return {
        valid: false,
        value: undefined,
        error: `${title} is required (${rangeText}).`,
      };
    }
    return { valid: true, value: undefined, error: null };
  }

  const pattern = spec.kind === 'integer' ? INTEGER_RE : DECIMAL_RE;
  if (!pattern.test(trimmed)) {
    return {
      valid: false,
      value: undefined,
      error:
        spec.kind === 'integer'
          ? `${title} must be a whole number (${rangeText}).`
          : `${title} must be a valid number (${rangeText}).`,
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < spec.min || parsed > spec.max) {
    return {
      valid: false,
      value: undefined,
      error: `${title} must be between ${spec.min} and ${spec.max}${unitSuffix}.`,
    };
  }

  return { valid: true, value: parsed, error: null };
}

/**
 * Format a numeric value cleanly for initial draft state without trailing decimal noise.
 */
export function formatNumericDraft(value: number | undefined, maxDecimals = 1): string {
  if (value === undefined || !Number.isFinite(value)) return '';
  const factor = Math.pow(10, maxDecimals);
  return String(Math.round(value * factor) / factor);
}
