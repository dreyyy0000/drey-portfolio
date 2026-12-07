import { FadeIn } from './FadeIn';
import { ShaderBackground } from './ShaderBackground';

const SERVICES = [
  {
    number: '01',
    name: 'Desenvolvimento Full Stack',
    description:
      'Construção de aplicações web completas do front-end ao back-end, integrando bancos de dados, autenticação e regras de negócio escaláveis.',
  },
  {
    number: '02',
    name: 'Websites Modernos & UI',
    description:
      'Criação de interfaces responsivas e bem estruturadas com foco em React, TypeScript, tipografia editorial e experiência fluida em qualquer dispositivo.',
  },
  {
    number: '03',
    name: 'Experiências Web 3D',
    description:
      'Desenvolvimento e experimentação de sites 3D interativos com WebGL, shaders e profundidade espacial para transformar páginas em vitrines memoráveis.',
  },
  {
    number: '04',
    name: 'APIs & Integrações',
    description:
      'Estruturação de servidores Node.js, rotas REST seguras e consumo de serviços externos para conectar interfaces a dados reais.',
  },
  {
    number: '05',
    name: 'Animações & Performance',
    description:
      'Micro-interações e transições de scroll em 60fps usando propriedades compostas na GPU para manter o site leve, rápido e sem engasgos.',
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative scroll-mt-4 overflow-hidden rounded-t-[40px] bg-[#E8EFF6] px-5 py-20 pb-28 text-[#0C0C0C] sm:rounded-t-[50px] sm:px-8 sm:py-24 sm:pb-36 md:rounded-t-[60px] md:px-10 md:py-32 md:pb-44"
    >
      {/* Fundo WebGL com ondas organicas em shader na GPU */}
      <ShaderBackground />

      <div className="relative z-10">
        <FadeIn delay={0} y={32}>
          <h2
            className="mb-14 text-center font-black uppercase leading-none tracking-tight text-[#0C0C0C] sm:mb-20 md:mb-24"
            style={{ fontSize: 'clamp(3rem, 11vw, 150px)' }}
          >
            Serviços
          </h2>
        </FadeIn>

        <div className="mx-auto max-w-5xl">
          {SERVICES.map((service, i) => (
            <FadeIn
              key={service.number}
              delay={i * 0.06}
              y={24}
              className="group flex flex-col gap-4 border-b border-[#0C0C0C]/15 py-8 transition-[transform,border-color] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] hover:translate-x-2 hover:border-[#0C0C0C]/35 last:border-b-0 sm:flex-row sm:items-center sm:gap-10 sm:py-10 md:gap-14 md:py-12"
            >
              <span
                className="shrink-0 font-black leading-none text-[#0C0C0C] tabular-nums transition-opacity duration-300 group-hover:opacity-80"
                style={{ fontSize: 'clamp(3rem, 9.5vw, 130px)' }}
              >
                {service.number}
              </span>

              <div className="flex flex-col gap-2">
                <h3
                  className="font-medium uppercase text-[#0C0C0C]"
                  style={{ fontSize: 'clamp(1rem, 2.1vw, 2rem)' }}
                >
                  {service.name}
                </h3>
                <p
                  className="max-w-2xl font-light leading-relaxed text-[#0C0C0C]/80"
                  style={{ fontSize: 'clamp(0.85rem, 1.5vw, 1.2rem)' }}
                >
                  {service.description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
