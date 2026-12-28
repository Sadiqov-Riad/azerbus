import Container from './Container';
import Logo from './Logo';
import PageSkeleton from './PageSkeleton';

/** What `shell.html` shows until JavaScript arrives, for pages that have no HTML of their own. */
export default function ShellSkeleton({ pathname }: { pathname: string }) {
  return (
    <div data-skeleton aria-hidden>
      <div className="fixed inset-x-0 top-0 h-(--nav-h)">
        <Container className="flex h-full items-center text-ink-900">
          <Logo />
        </Container>
      </div>
      <div className="pt-(--nav-h)">
        <PageSkeleton pathname={pathname} />
      </div>
    </div>
  );
}
