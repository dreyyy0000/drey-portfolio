import { ParticleTextBanner } from './ParticleTextBanner';
import { ParticleTechScene } from './ParticleTechScene';

export function ParticleShowcaseSection() {
  return (
    <section
      id="particles"
      aria-label="Experiência interativa de partículas em código e tecnologia"
      className="relative overflow-hidden bg-[#0C0C0C] pt-20 pb-14 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20"
    >
      {/* Brilho sutil compartilhado para integrar frase e cena no mesmo ambiente */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 36% at 50% 20%, rgba(165, 220, 255, 0.045) 0%, transparent 72%), radial-gradient(ellipse 85% 55% at 50% 72%, rgba(215, 226, 234, 0.035) 0%, transparent 78%)',
        }}
      />

      {/* Degradê de integração suave com as seções vizinhas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0C0C0C] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0C0C0C] to-transparent"
      />

      <div className="relative z-10 flex w-full flex-col items-center gap-4 sm:gap-6">
        {/* Primeiro elemento: frase horizontal formada por partículas */}
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8 md:px-10">
          <ParticleTextBanner />
        </div>

        {/* Orientação central */}
        <p className="px-4 text-center text-[11px] font-light uppercase tracking-[0.22em] text-[#D7E2EA]/55 sm:text-xs">
          PASSE O CURSOR OU TOQUE PARA INTERAGIR.
        </p>

        {/* Segundo elemento: cena tecnológica ocupando todo o espaço de lado a lado desta seção */}
        <div className="w-full pt-1 sm:pt-2">
          <ParticleTechScene />
        </div>
      </div>
    </section>
  );
}
