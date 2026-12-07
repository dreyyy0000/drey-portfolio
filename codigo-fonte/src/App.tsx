/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { HeroSection } from './components/HeroSection';
import { ParticleShowcaseSection } from './components/ParticleShowcaseSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { ProjectsSection } from './components/ProjectsSection';
import { initLivingPortrait } from './livingPortrait';
import { PROFILE } from './config/profile';

export default function App() {
  useEffect(() => {
    const cleanup = initLivingPortrait(PROFILE.portraitSrc);
    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="never">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#D7E2EA] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0C0C0C] focus:outline-none focus:ring-2 focus:ring-white"
      >
        Pular para o conteúdo principal
      </a>
      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[#0C0C0C] text-[#D7E2EA] outline-none"
        style={{ overflowX: 'clip' }}
      >
        <HeroSection />
        <ParticleShowcaseSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
      </main>
    </MotionConfig>
  );
}
