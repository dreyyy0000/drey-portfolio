import { Github, Instagram } from 'lucide-react';
import { FadeIn } from './FadeIn';
import { Magnet } from './Magnet';
import { LoopingBgVideo } from './LoopingBgVideo';
import { PROFILE } from '../config/profile';

const PROJECTS_BG_VIDEO_SRC = './assets/aistudio/motionsites-background-a01bd4c9_de7ba021.mp4';

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative z-10 -mt-10 flex min-h-[82vh] scroll-mt-4 flex-col items-center justify-center overflow-hidden rounded-t-[40px] bg-[#0C0C0C] px-5 py-24 sm:-mt-12 sm:min-h-[88vh] sm:rounded-t-[50px] sm:px-8 sm:py-32 md:-mt-14 md:min-h-screen md:rounded-t-[60px] md:px-10 md:py-36"
    >
      {/* Vídeo 60fps em loop contínuo no fundo da seção Projetos */}
      <LoopingBgVideo
        src={PROJECTS_BG_VIDEO_SRC}
        scrimClassName="bg-[#0C0C0C]/30"
        fadeTop
        fadeBottom
      />

      <div className="relative z-10 flex w-full flex-col items-center">
        <FadeIn delay={0} y={32}>
          <h2
            className="hero-heading mb-14 text-center font-black uppercase leading-none tracking-tight sm:mb-16 md:mb-20"
            style={{ fontSize: 'clamp(3rem, 11vw, 150px)' }}
          >
            Projetos
          </h2>
        </FadeIn>

        <FadeIn delay={0.08} y={20}>
          <div className="flex items-center justify-center gap-8 sm:gap-12">
            <Magnet padding={52} magnetStrength={3.2}>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="group touch-manipulation flex h-20 w-20 items-center justify-center rounded-full border border-[#D7E2EA]/35 bg-[#0C0C0C]/55 text-[#D7E2EA] backdrop-blur-sm transition-[transform,border-color,background-color,color] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:border-[#D7E2EA] hover:bg-[#D7E2EA]/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:h-24 sm:w-24 md:h-28 md:w-28"
              >
                <Github aria-hidden="true" className="h-9 w-9 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 sm:h-11 sm:w-11 md:h-12 md:w-12" />
              </a>
            </Magnet>

            <Magnet padding={52} magnetStrength={3.2}>
              <a
                href={PROFILE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="group touch-manipulation flex h-20 w-20 items-center justify-center rounded-full border border-[#D7E2EA]/35 bg-[#0C0C0C]/55 text-[#D7E2EA] backdrop-blur-sm transition-[transform,border-color,background-color,color] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:border-[#D7E2EA] hover:bg-[#D7E2EA]/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:h-24 sm:w-24 md:h-28 md:w-28"
              >
                <Instagram aria-hidden="true" className="h-9 w-9 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 sm:h-11 sm:w-11 md:h-12 md:w-12" />
              </a>
            </Magnet>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
