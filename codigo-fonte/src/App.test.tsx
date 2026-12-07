import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { ParticleTextBanner } from './components/ParticleTextBanner';
import { ParticleTechScene } from './components/ParticleTechScene';
import { PROFILE } from './config/profile';
import {
  type PointerFieldState,
  type TextParticle,
  stepSceneParticles,
  updateTextParticle,
} from './physics/particlePhysics';
import { sampleTechSceneFromPixels } from './physics/techSceneSampler';

vi.mock('./livingPortrait', () => ({
  initLivingPortrait: vi.fn(() => () => {}),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  class MockIntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

  class MockResizeObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
  vi.stubGlobal('ResizeObserver', MockResizeObserver);

  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: vi.fn().mockReturnValue(null),
  });

  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: vi.fn().mockResolvedValue(undefined),
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Drey Portfolio', () => {
  it('renderiza landmarks acessíveis, skip link e navegação principal', () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /pular para o conteúdo principal/i });
    expect(skipLink.getAttribute('href')).toBe('#main-content');

    const main = document.getElementById('main-content');
    expect(main).not.toBeNull();

    expect(screen.getByRole('link', { name: 'Sobre' }).getAttribute('href')).toBe('#about');
    expect(screen.getByRole('link', { name: 'Serviços' }).getAttribute('href')).toBe('#services');
    expect(screen.getByRole('link', { name: 'Projetos' }).getAttribute('href')).toBe('#projects');
  });

  it('exibe título principal, retrato com dimensões explícitas e seções principais', () => {
    render(<App />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent).toMatch(/oi, eu sou drey/i);

    const portrait = screen.getByAltText('Retrato interativo de Drey');
    expect(portrait.getAttribute('src')).toBe(PROFILE.portraitSrc);
    expect(portrait.getAttribute('width')).toBe('800');
    expect(portrait.getAttribute('height')).toBe('800');

    expect(screen.getByRole('heading', { name: /sobre mim/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /serviços/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /projetos/i })).toBeTruthy();
  });

  it('substitui a antiga galeria pela seção dupla integrada com frase e orientação corretas', () => {
    render(<App />);

    const particlesSection = document.getElementById('particles');
    expect(particlesSection).not.toBeNull();

    expect(screen.getByText(/ideias ganham vida em código\./i)).toBeTruthy();
    expect(screen.getByText(/passe o cursor ou toque para interagir\./i)).toBeTruthy();

    // Garante que nenhuma imagem da antiga galeria permanece no DOM
    expect(document.querySelector('img[src*="images.higgs.ai"]')).toBeNull();
    // Garante que a imagem de referência não aparece como <img> estática atrás dos pontos
    expect(particlesSection!.querySelector('img')).toBeNull();

    // Garante que a cena tecnológica ocupa toda a largura de lado a lado (sem max-w restritivo)
    const techStage =
      particlesSection!.querySelector('canvas.js-tech-particles')?.parentElement ??
      particlesSection!.querySelector('[role="img"]');
    expect(techStage).not.toBeNull();
    expect(techStage!.className).toContain('w-full');
    expect(techStage!.className).toContain('aspect-[1672/941]');
    expect(techStage!.className).not.toContain('max-w-');
  });

  it('inicializa os dois canvas 2D (.js-texto-part e .js-tech-particles) e aceita eventos de ponteiro', () => {
    const mockGradient = { addColorStop: vi.fn() };
    const mockCtx2d = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      drawImage: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      putImageData: vi.fn(),
      createImageData: vi.fn((w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(w * h * 4),
      })),
      measureText: vi.fn().mockReturnValue({ width: 120 }),
      createRadialGradient: vi.fn().mockReturnValue(mockGradient),
      getImageData: vi.fn().mockReturnValue({
        data: new Uint8ClampedArray(300 * 190 * 4),
      }),
      fillStyle: '#fff',
      textAlign: 'center',
      textBaseline: 'middle',
      font: '',
      globalCompositeOperation: 'source-over',
    };

    const spyCtx = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation((contextId: string) => {
        if (contextId === '2d') {
          return mockCtx2d as unknown as CanvasRenderingContext2D;
        }
        return null;
      });

    render(
      <>
        <ParticleTextBanner />
        <ParticleTechScene />
      </>,
    );

    const textCanvas = document.querySelector('canvas.js-texto-part') as HTMLCanvasElement | null;
    const techCanvas = document.querySelector('canvas.js-tech-particles') as HTMLCanvasElement | null;
    expect(textCanvas).not.toBeNull();
    expect(techCanvas).not.toBeNull();

    fireEvent.pointerDown(textCanvas!, { clientX: 80, clientY: 70 });
    fireEvent.pointerMove(textCanvas!, { clientX: 110, clientY: 85 });
    fireEvent.pointerLeave(textCanvas!);

    fireEvent.pointerDown(techCanvas!, { clientX: 400, clientY: 250 });
    fireEvent.pointerMove(techCanvas!, { clientX: 460, clientY: 260 });
    fireEvent.pointerLeave(techCanvas!);

    spyCtx.mockRestore();
  });

  it('move continuamente, repele e retorna elasticamente as partículas da frase superior', () => {
    const p: TextParticle = {
      ox: 100,
      oy: 80,
      x: 100,
      y: 80,
      vx: 0,
      vy: 0,
      size: 2,
      phase: 0.4,
      motion: 0.4,
      color: '#fff',
    };

    const idlePointer: PointerFieldState = { active: false, x: -999, y: -999, vx: 0, vy: 0 };
    updateTextParticle(p, idlePointer, 74, 1 / 60, 0.5, false);
    expect(Math.hypot(p.x - p.ox, p.y - p.oy)).toBeGreaterThan(0.01);

    const activePointer: PointerFieldState = { active: true, x: 85, y: 80, vx: 4, vy: 0 };
    for (let i = 0; i < 6; i++) {
      updateTextParticle(p, activePointer, 74, 1 / 60, 0.6 + i * 0.016, false);
    }
    expect(p.x).toBeGreaterThan(p.ox + 4);

    for (let i = 0; i < 90; i++) {
      updateTextParticle(p, idlePointer, 74, 1 / 60, 1.0 + i * 0.016, false);
    }
    expect(Math.hypot(p.x - p.ox, p.y - p.oy)).toBeLessThan(1.0);

    // Mesmo com softIdle (prefers-reduced-motion) ativo, o mouse continua repelindo as partículas
    for (let i = 0; i < 6; i++) {
      updateTextParticle(p, activePointer, 74, 1 / 60, 2.0 + i * 0.016, true);
    }
    expect(p.x).toBeGreaterThan(p.ox + 5);
  });

  it('converte pixels da cena tecnológica descartando fundo preto e aplica repulsão e retorno reais em qualquer região', () => {
    const w = 160;
    const h = 90;
    const rgba = new Uint8ClampedArray(w * h * 4);

    // Simula livros à esquerda (x: 15..35, y: 55..80), notebook no centro (x: 65..100, y: 35..70)
    // e fones à direita (x: 120..145, y: 45..72) sobre fundo completamente preto
    const drawRegion = (x0: number, y0: number, x1: number, y1: number, val: number) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = (y * w + x) * 4;
          rgba[idx] = val;
          rgba[idx + 1] = val;
          rgba[idx + 2] = val;
          rgba[idx + 3] = 255;
        }
      }
    };

    drawRegion(15, 55, 35, 80, 210); // Livros à esquerda
    drawRegion(65, 35, 100, 70, 240); // Notebook no centro
    drawRegion(120, 45, 145, 72, 190); // Fones à direita

    const buffers = sampleTechSceneFromPixels(rgba, {
      sampleWidth: w,
      sampleHeight: h,
      targetWidth: w,
      targetHeight: h,
      targetCount: 400,
      dustCount: 40,
    });

    expect(buffers).not.toBeNull();
    expect(buffers!.count).toBe(400);
    expect(buffers!.dustCount).toBe(40);

    // Garante que nenhuma partícula da cena foi gerada na faixa de fundo preto superior (y < 25)
    for (let i = 0; i < buffers!.count; i++) {
      expect(buffers!.oy[i]).toBeGreaterThan(25);
    }

    // Assenta partículas na posição original
    buffers!.x.set(buffers!.ox);
    buffers!.y.set(buffers!.oy);

    const idlePointer: PointerFieldState = { active: false, x: -999, y: -999, vx: 0, vy: 0 };

    // Sem mouse: partículas mantêm micro movimento autônomo contínuo
    stepSceneParticles(buffers!, idlePointer, 110, 1 / 60, 0.5, false);
    let maxIdleDrift = 0;
    for (let i = 0; i < buffers!.count; i++) {
      const d = Math.hypot(buffers!.x[i] - buffers!.ox[i], buffers!.y[i] - buffers!.oy[i]);
      maxIdleDrift = Math.max(maxIdleDrift, d);
    }
    expect(maxIdleDrift).toBeGreaterThan(0.01);

    // Testa repulsão nas 3 regiões: notebook (centro), livros (esquerda) e fones (direita)
    const testRegions = [
      { x: 82, y: 52, vx: 5, vy: 1 },
      { x: 25, y: 68, vx: -4, vy: 2 },
      { x: 132, y: 58, vx: 4, vy: -2 },
    ];

    for (const region of testRegions) {
      buffers!.x.set(buffers!.ox);
      buffers!.y.set(buffers!.oy);
      buffers!.vx.fill(0);
      buffers!.vy.fill(0);

      const activePtr: PointerFieldState = {
        active: true,
        x: region.x,
        y: region.y,
        vx: region.vx,
        vy: region.vy,
      };

      for (let stepIdx = 0; stepIdx < 8; stepIdx++) {
        stepSceneParticles(buffers!, activePtr, 45, 1 / 60, 0.8 + stepIdx * 0.016, false);
      }

      let maxRepel = 0;
      for (let i = 0; i < buffers!.count; i++) {
        if (Math.hypot(buffers!.ox[i] - region.x, buffers!.oy[i] - region.y) < 35) {
          const d = Math.hypot(buffers!.x[i] - buffers!.ox[i], buffers!.y[i] - buffers!.oy[i]);
          maxRepel = Math.max(maxRepel, d);
        }
      }
      expect(maxRepel).toBeGreaterThan(5);

      // Cursor se afasta -> partículas retornam elasticamente
      for (let stepIdx = 0; stepIdx < 120; stepIdx++) {
        stepSceneParticles(buffers!, idlePointer, 45, 1 / 60, 1.5 + stepIdx * 0.016, false);
      }

      let maxResidual = 0;
      for (let i = 0; i < buffers!.count; i++) {
        const d = Math.hypot(buffers!.x[i] - buffers!.ox[i], buffers!.y[i] - buffers!.oy[i]);
        maxResidual = Math.max(maxResidual, d);
      }
      expect(maxResidual).toBeLessThan(2.0);
    }
  });

  it('renderiza exatamente os 5 serviços e apenas os links GitHub e Instagram em Projetos', () => {
    render(<App />);

    for (const num of ['01', '02', '03', '04', '05']) {
      expect(screen.getByText(num)).toBeTruthy();
    }

    const projectsSection = document.getElementById('projects');
    expect(projectsSection).not.toBeNull();

    const projectLinks = projectsSection!.querySelectorAll('a');
    expect(projectLinks).toHaveLength(2);

    const githubLink = screen.getByRole('link', { name: 'GitHub' });
    expect(githubLink.getAttribute('href')).toBe(PROFILE.githubUrl);
    expect(githubLink.getAttribute('rel')).toBe('noopener noreferrer');

    const instagramLink = screen.getByRole('link', { name: 'Instagram' });
    expect(instagramLink.getAttribute('href')).toBe(PROFILE.instagramUrl);
    expect(instagramLink.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('inicia e mantém os 3 vídeos de fundo visíveis e em loop automático', () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play');
    render(<App />);

    const videos = Array.from(document.querySelectorAll('video'));
    expect(videos).toHaveLength(3);

    for (const v of videos) {
      expect(v.loop).toBe(true);
      expect(v.muted).toBe(true);
      expect(v.playsInline).toBe(true);
      expect(v.style.opacity).not.toBe('0');
    }
    expect(playSpy.mock.calls.length).toBeGreaterThanOrEqual(3);
  });

  it('usa apenas caminhos relativos ./assets/ compatíveis com VS Code Go Live e GitHub Pages', () => {
    expect(PROFILE.portraitSrc.startsWith('./assets/')).toBe(true);

    const activeAssets = [
      'drey_personagem_8fe0216c.png',
      'codecoisas_008b5187.png',
      'motionsites-background-9c9750ac_751b87b1.mp4',
      'motionsites-background-c5752ec9_51caf262.mp4',
      'motionsites-background-a01bd4c9_de7ba021.mp4',
    ];

    for (const filename of activeAssets) {
      const fullPath = path.resolve(process.cwd(), 'public/assets/aistudio', filename);
      expect(fs.existsSync(fullPath)).toBe(true);
    }
  });

  it('não emite avisos de reduced-motion no console ao renderizar mesmo quando o dispositivo prefere movimento reduzido', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const originalMatchMedia = window.matchMedia;

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    render(<App />);

    const reducedMotionWarnings = warnSpy.mock.calls.filter((args) =>
      String(args[0] ?? '').toLowerCase().includes('reduced motion'),
    );
    expect(reducedMotionWarnings).toHaveLength(0);

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: originalMatchMedia,
    });
    warnSpy.mockRestore();
  });

  it('possui README.md completo com pelo menos 5 conquistas e LICENSE para publicação no GitHub', () => {
    const readmePath = path.resolve(process.cwd(), 'README.md');
    const licensePath = path.resolve(process.cwd(), 'LICENSE');
    expect(fs.existsSync(readmePath)).toBe(true);
    expect(fs.existsSync(licensePath)).toBe(true);

    const readme = fs.readFileSync(readmePath, 'utf-8');
    expect(readme).toMatch(/Conquistas/i);
    expect(readme).toContain('dreyyy0000');
    const achievementRows = readme
      .split('\n')
      .filter((line) => line.includes('✅ Concluída') || line.includes('🔥 Em progresso'));
    expect(achievementRows.length).toBeGreaterThanOrEqual(5);
  });
});
