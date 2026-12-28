import { cn } from '../../lib/cn';
import Container from './Container';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Extra room at the bottom, for pages that overlap a card (e.g. the search form) onto the banner. */
  overlap?: boolean;
}

/** Title band of the inner pages. It starts under the transparent navigation bar. */
export default function PageHeader({ title, subtitle, overlap }: PageHeaderProps) {
  return (
    <header className="vt-band -mt-(--nav-h) bg-sea pt-(--nav-h) print:hidden">
      <Container className={cn('pt-8 sm:pt-12', overlap ? 'pb-24 sm:pb-28' : 'pb-10 sm:pb-14')}>
        <h1 className="vt-title w-fit text-4xl leading-[1.05] font-extrabold tracking-tight text-balance wrap-break-word hyphens-auto text-ink-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-lg text-pretty text-ink-700">{subtitle}</p>}
      </Container>
    </header>
  );
}
