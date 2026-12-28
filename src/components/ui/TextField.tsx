import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  /** Rendered inside the field on the right, e.g. a show/hide password toggle. */
  trailing?: ReactNode;
}

export default function TextField({ label, error, hint, trailing, className, ...inputProps }: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium text-ink-800">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'h-12 w-full rounded-md border bg-surface px-3.5 text-base text-ink-900 outline-none transition-[border-color,box-shadow] placeholder:text-ink-500',
            error
              ? 'border-red-500 focus:ring-1 focus:ring-red-500'
              : 'border-ink-400 hover:border-ink-600 focus:border-ink-900 focus:ring-1 focus:ring-ink-900',
            !!trailing && 'pr-12',
            className,
          )}
          {...inputProps}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={messageId} className="mt-1.5 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-sm text-ink-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
