import { LazyMotion, MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';
import AuthProvider from './context/AuthProvider';
import ToastProvider from './context/ToastProvider';

const loadMotion = () => import('./lib/motionFeatures').then((module) => module.default);

/** Everything around the pages. The router comes from outside: the browser and the prerenderer use different ones. */
export default function App({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
