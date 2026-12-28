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
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'h-11 w-full rounded-xl border bg-white px-3.5 text-base text-neutral-900 outline-none sm:text-sm transition-[border-color,box-shadow] placeholder:text-neutral-500',
            error
              ? 'border-red-500 focus:ring-4 focus:ring-red-100'
              : 'border-neutral-300 hover:border-neutral-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100',
            !!trailing && 'pr-12',
            className,
          )}
          {...inputProps}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={messageId} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-neutral-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
