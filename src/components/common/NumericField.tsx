import React from 'react';
import type { NumericFieldKind } from '../../core/units/numericValidation';

export interface NumericFieldProps {
  id: string;
  name?: string;
  label: React.ReactNode;
  value: string;
  onChange: (nextRaw: string) => void;
  onBlur?: () => void;
  kind: NumericFieldKind;
  error?: string | null;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  compact?: boolean;
  labelClassName?: string;
  inputClassName?: string;
  containerClassName?: string;
}

/**
 * Mobile-safe controlled numeric input backed by raw string draft state (L-010).
 * Never clamps or overwrites user keystrokes inside onChange; reports validation
 * non-destructively via inline helper copy on blur or submit.
 */
export const NumericField = React.forwardRef<HTMLInputElement, NumericFieldProps>(
  (
    {
      id,
      name,
      label,
      value,
      onChange,
      onBlur,
      kind,
      error = null,
      hint,
      disabled = false,
      required = false,
      enterKeyHint = 'done',
      compact = false,
      labelClassName,
      inputClassName,
      containerClassName,
    },
    ref,
  ) => {
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;

    const describedByParts: string[] = [];
    if (hint) describedByParts.push(hintId);
    if (error) describedByParts.push(errorId);
    const describedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

    const baseInputClasses = compact
      ? 'font-mono-tabular w-full rounded border bg-[var(--bg-elevated)] px-2.5 py-2 text-base text-[var(--ink-primary)] transition-colors disabled:opacity-50 sm:py-1.5 sm:text-sm'
      : 'font-mono-tabular mt-1.5 min-h-[48px] w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] transition-colors disabled:opacity-50 sm:min-h-[42px] sm:text-sm';

    const borderClasses = error
      ? 'border-[var(--accent-rust)] focus:border-[var(--accent-rust)]'
      : 'border-[var(--border-hairline)] focus:border-[var(--accent-rust)]';

    return (
      <div className={containerClassName}>
        <label
          htmlFor={id}
          className={labelClassName ?? 'block text-sm font-medium text-[var(--ink-primary)]'}
        >
          {label}
        </label>

        {hint && (
          <span id={hintId} className="mt-0.5 block text-xs text-[var(--ink-muted)]">
            {hint}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          name={name ?? id}
          type="text"
          inputMode={kind === 'integer' ? 'numeric' : 'decimal'}
          pattern={kind === 'integer' ? '[0-9]*' : '[0-9]*[.,]?[0-9]*'}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint={enterKeyHint}
          required={required}
          disabled={disabled}
          value={value}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`${baseInputClasses} ${borderClasses} ${inputClassName ?? ''}`}
        />

        {error && (
          <p
            id={errorId}
            role="alert"
            className="mt-1 text-xs font-medium text-[var(--accent-rust)]"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

NumericField.displayName = 'NumericField';
