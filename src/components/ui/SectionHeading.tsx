import { cn } from '../../lib/cn';

interface SectionHeadingProps {
  title: string;
  description?: string;
  className?: string;
}

export default function SectionHeading({ title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance text-ink-900 sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-lg text-pretty text-ink-600">{description}</p>}
    </div>
  );
}
