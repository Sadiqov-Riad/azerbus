import { cn } from '../../lib/cn';

interface SectionHeadingProps {
  title: string;
  /** Highlighted in the brand colour, rendered after `title`. */
  accent?: string;
  eyebrow?: string;
  description?: string;
  align?: 'center' | 'left';
  className?: string;
}

export default function SectionHeading({
  title,
  accent,
  eyebrow,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="mb-3 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-bold tracking-tight text-balance text-neutral-900 sm:text-4xl">
        {title}
        {accent && <> <span className="text-brand-600">{accent}</span></>}
      </h2>
      {description && <p className="mt-3 text-base text-pretty text-neutral-600 sm:text-lg">{description}</p>}
    </div>
  );
}
