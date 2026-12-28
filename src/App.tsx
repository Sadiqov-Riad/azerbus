import { MotionConfig } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import ScrollToTop from './components/layout/ScrollToTop';
import Spinner from './components/ui/Spinner';
import AuthProvider from './context/AuthProvider';
import ToastProvider from './context/ToastProvider';
import Home from './pages/Home/Home';

// Everything except the home page is split into its own chunk.
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Tickets = lazy(() => import('./pages/Tickets'));
const Booking = lazy(() => import('./pages/Booking'));
const Account = lazy(() => import('./pages/Account'));
const Faq = lazy(() => import('./pages/Faq'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  const { t } = useTranslation();

  return (
    <div className="grid min-h-[60vh] place-items-center" role="status">
      <Spinner className="size-8 text-brand-600" />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

function Layout() {
  const { t } = useTranslation();

  return (
    <div id="app-shell" className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lift"
      >
        {t('common.skipToContent')}
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 pt-(--nav-h) outline-none print:pt-0">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/booking/:tripId" element={<Booking />} />
            <Route path="/account" element={<Account />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <ScrollToTop />
            <Layout />
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}
