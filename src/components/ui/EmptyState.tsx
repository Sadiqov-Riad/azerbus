import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

interface EmptyStateProps {
  icon: IconType;
  title: string;
  text?: string;
  /** `h1` when the message is all the page has to say. */
  heading?: 'h1' | 'h2';
  children?: ReactNode;
}

export default function EmptyState({ icon: Icon, title, text, heading: Heading = 'h2', children }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-lg bg-mist px-6 py-12 text-center">
      <Icon className="size-9 text-ink-900" aria-hidden />
      <Heading className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900">{title}</Heading>
      {text && <p className="mt-2 text-pretty text-ink-600">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
