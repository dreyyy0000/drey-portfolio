import { FadeIn } from './FadeIn';
import { AnimatedText } from './AnimatedText';
import { ContactButton } from './ContactButton';
import { LoopingBgVideo } from './LoopingBgVideo';

const ABOUT_BG_VIDEO_SRC = './assets/aistudio/motionsites-background-c5752ec9_51caf262.mp4';

const ABOUT_TEXT =
  'Meu nome é Drey, tenho 18 anos, sou da cidade de São Paulo e atualmente estou cursando Análise e Desenvolvimento de Sistemas (ADS) na FIAP. Como desenvolvedor Full Stack Júnior, trabalho na criação de websites modernos e venho me dedicando a explorar sites 3D interativos na web.';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative flex min-h-screen scroll-mt-4 flex-col items-center justify-center overflow-hidden bg-[#0C0C0C] px-5 py-20 sm:px-8 md:px-10"
    >
      {/* Vídeo em loop no fundo da seção Sobre Mim */}
      <LoopingBgVideo
        src={ABOUT_BG_VIDEO_SRC}
        fadeTop
        fadeBottom
        scrimClassName="bg-[#0C0C0C]/20"
      />

      {/* Superior esquerdo: Lua 3D flutuante */}
      <FadeIn
        delay={0.05}
        x={-48}
        y={0}
        duration={0.75}
        className="pointer-events-none absolute top-[4%] left-[1%] z-[1] w-[100px] opacity-65 select-none sm:left-[2%] sm:w-[150px] sm:opacity-100 md:left-[4%] md:w-[200px]"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
          alt=""
          aria-hidden="true"
          width={200}
          height={200}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="animate-float-a h-auto w-full object-contain"
        />
      </FadeIn>

      {/* Inferior esquerdo: Objeto 3D flutuante */}
      <FadeIn
        delay={0.12}
        x={-48}
        y={0}
        duration={0.75}
        className="pointer-events-none absolute bottom-[8%] left-[3%] z-[1] w-[95px] select-none sm:left-[6%] sm:w-[130px] md:left-[10%] md:w-[170px]"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
          alt=""
          aria-hidden="true"
          width={170}
          height={170}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="animate-float-b h-auto w-full object-contain"
        />
      </FadeIn>

      {/* Superior direito: Bloco 3D flutuante */}
      <FadeIn
        delay={0.08}
        x={48}
        y={0}
        duration={0.75}
        className="pointer-events-none absolute top-[4%] right-[1%] z-[1] w-[110px] select-none sm:right-[2%] sm:w-[150px] md:right-[4%] md:w-[200px]"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
          alt=""
          aria-hidden="true"
          width={200}
          height={200}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="animate-float-b h-auto w-full object-contain"
        />
      </FadeIn>

      {/* Inferior direito: Composição 3D flutuante */}
      <FadeIn
        delay={0.16}
        x={48}
        y={0}
        duration={0.75}
        className="pointer-events-none absolute right-[3%] bottom-[8%] z-[1] w-[120px] select-none sm:right-[6%] sm:w-[160px] md:right-[10%] md:w-[210px]"
      >
        <img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
          alt=""
          aria-hidden="true"
          width={210}
          height={210}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="animate-float-a h-auto w-full object-contain"
        />
      </FadeIn>

      {/* Conteúdo Centralizado */}
      <div className="relative z-10 flex flex-col items-center gap-14 sm:gap-16 md:gap-20">
        <div className="flex flex-col items-center gap-8 sm:gap-10 md:gap-12">
          <FadeIn delay={0} y={32}>
            <h2
              className="hero-heading text-center font-black uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 11vw, 150px)' }}
            >
              Sobre mim
            </h2>
          </FadeIn>

          <FadeIn delay={0.1} y={16}>
            <p className="text-center text-xs font-light uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
              18 anos &middot; São Paulo, SP &middot; <span translate="no">ADS</span> na <span translate="no">FIAP</span> &middot; Full Stack Júnior
            </p>
          </FadeIn>

          <AnimatedText
            text={ABOUT_TEXT}
            className="max-w-[600px] text-center font-medium leading-relaxed text-[#D7E2EA]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </div>

        <ContactButton />
      </div>
    </section>
  );
}
