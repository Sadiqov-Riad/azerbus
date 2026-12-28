import type { IconType } from 'react-icons';

interface ServiceCardProps {
  icon: IconType;
  title: string;
  description: string;
  /** `h2` directly under the page title, `h3` inside a section with a heading of its own. */
  heading?: 'h2' | 'h3';
}

export default function ServiceCard({ icon: Icon, title, description, heading: Heading = 'h3' }: ServiceCardProps) {
  return (
    <article className="border-t-2 border-ink-900 pt-5">
      <Icon className="size-7 text-ink-900" aria-hidden />
      <Heading className="mt-4 text-xl font-bold text-ink-900">{title}</Heading>
      <p className="mt-1.5 text-pretty text-ink-600">{description}</p>
    </article>
  );
}
