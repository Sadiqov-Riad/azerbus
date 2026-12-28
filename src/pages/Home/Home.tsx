import CtaBanner from '../../components/home/CtaBanner';
import HowItWorks from '../../components/home/HowItWorks';
import PopularRoutes from '../../components/home/PopularRoutes';
import ServicesSection from '../../components/home/ServicesSection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Hero from './Hero';

export default function Home() {
  useDocumentTitle();

  return (
    <>
      <Hero />
      <PopularRoutes />
      <HowItWorks />
      <ServicesSection />
      <CtaBanner />
    </>
  );
}
