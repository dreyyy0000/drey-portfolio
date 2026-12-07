import { FadeIn } from './FadeIn';
import { ContactButton } from './ContactButton';
import { LoopingBgVideo } from './LoopingBgVideo';
import { PROFILE } from '../config/profile';

const HERO_BG_VIDEO_SRC = './assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4';

export function HeroSection() {
  return (
    <section
      className="relative flex h-screen min-h-[640px] flex-col justify-between bg-[#0C0C0C]"
      style={{ overflowX: 'clip' }}
    >
      {/* Vídeo animado em loop no fundo da seção superior */}
      <LoopingBgVideo src={HERO_BG_VIDEO_SRC} fadeBottom />

      {/* Barra de Navegação */}
      <FadeIn
        immediate
        delay={0.2}
        y={-16}
        duration={0.7}
        as="header"
        className="relative z-20 w-full px-6 pt-6 md:px-10 md:pt-8"
      >
        <nav aria-label="Navegação principal" className="flex w-full items-center justify-between gap-4">
          <a
            href="#about"
            className="touch-manipulation rounded-sm text-sm font-medium uppercase tracking-wider text-[#D7E2EA] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] md:text-lg lg:text-[1.35rem]"
          >
            Sobre
          </a>
          <a
            href="#services"
            className="touch-manipulation rounded-sm text-sm font-medium uppercase tracking-wider text-[#D7E2EA] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] md:text-lg lg:text-[1.35rem]"
          >
            Serviços
          </a>
          <a
            href="#projects"
            className="touch-manipulation rounded-sm text-sm font-medium uppercase tracking-wider text-[#D7E2EA] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] md:text-lg lg:text-[1.35rem]"
          >
            Projetos
          </a>
          <a
            href={PROFILE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-manipulation rounded-sm text-sm font-medium uppercase tracking-wider text-[#D7E2EA] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] md:text-lg lg:text-[1.35rem]"
          >
            Contato
          </a>
        </nav>
      </FadeIn>

      {/* Título Monumental */}
      <div className="pointer-events-none relative z-[1] w-full select-none overflow-hidden px-3 sm:px-6">
        <FadeIn immediate delay={0.1} y={24} duration={0.8}>
          <h1 className="hero-heading mt-4 w-full whitespace-nowrap text-center text-[10.8vw] font-black uppercase leading-none tracking-tight sm:mt-2 sm:text-[11vw] md:-mt-2 md:text-[11.2vw] lg:text-[11.4vw]">
            Oi, eu sou <span translate="no">Drey</span>
          </h1>
        </FadeIn>
      </div>

      {/* Retrato Vivo Interativo de Drey */}
      <div className="hero-portrait-wrap" id="magnetWrap">
        <FadeIn immediate delay={0.05} y={16} duration={0.8}>
          <div className="hero-portrait-inner" id="magnetInner">
            <img
              id="faceFallback"
              src={PROFILE.portraitSrc}
              alt="Retrato interativo de Drey"
              width={800}
              height={800}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-contain"
              style={{ visibility: 'hidden' }}
            />
            <canvas id="faceGl" aria-hidden="true"></canvas>
          </div>
        </FadeIn>
      </div>

      {/* Barra Inferior */}
      <div className="relative z-20 mt-auto flex items-end justify-between gap-4 px-6 pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn immediate delay={0.32} y={16} duration={0.7}>
          <p
            className="max-w-[190px] font-light uppercase leading-snug tracking-wide text-[#D7E2EA] sm:max-w-[260px] md:max-w-[320px]"
            style={{ fontSize: 'clamp(0.75rem, 1.3vw, 1.35rem)' }}
          >
            dev full stack júnior de são paulo · <span translate="no">ads</span> na <span translate="no">fiap</span> · websites &amp; sites 3d
          </p>
        </FadeIn>

        <FadeIn immediate delay={0.42} y={16} duration={0.7}>
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  );
}
