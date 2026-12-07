<div align="center">

# 🌌 Drey — Portfólio Full Stack & Experiências Web 3D

**Portfólio interativo de Andrey Lucas (Drey), 18 anos — São Paulo, SP · Estudante de ADS na FIAP · Desenvolvedor Full Stack Júnior.**

<p>
  <img src="https://img.shields.io/badge/React-19-0C0C0C?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-0C0C0C?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-0C0C0C?style=for-the-badge&logo=vite&logoColor=646CFF" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0C0C0C?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/WebGL-GLSL_Shaders-0C0C0C?style=for-the-badge&logo=webgl&logoColor=990000" alt="WebGL" />
  <img src="https://img.shields.io/badge/Canvas_2D-60fps_Physics-0C0C0C?style=for-the-badge&logo=html5&logoColor=E34F26" alt="Canvas 2D" />
  <img src="https://img.shields.io/badge/Vitest-11_Passed-0C0C0C?style=for-the-badge&logo=vitest&logoColor=6E9F18" alt="Vitest" />
  <img src="https://img.shields.io/badge/License-Apache_2.0-0C0C0C?style=for-the-badge&logo=apache&logoColor=D22128" alt="Apache 2.0" />
</p>

> **"IDEIAS GANHAM VIDA EM CÓDIGO."**

[🎯 Visão Geral](#-visão-geral-do-projeto) • [🧭 Seções do Site](#-tour-completo-pelas-seções-do-site) • [⚙️ Engenharia & Física](#️-arquitetura-visual-física-e-performance) • [🏆 Conquistas](#-conquistas--metas-no-github) • [🚀 Como Rodar](#-como-executar-localmente) • [🌍 GitHub Pages](#-como-publicar-no-github-pages) • [📬 Contato](#-contato--redes)

</div>

---

## 🎯 Visão Geral do Projeto

Este repositório reúne o código completo do meu portfólio pessoal, desenvolvido para unir **design editorial moderno**, **gráficos em tempo real na GPU** e **física interativa em 60fps** dentro de uma experiência fluida para desktop e dispositivos móveis.

O projeto foi construído com foco em **zero dependências pesadas desnecessárias no runtime**, código modular em **TypeScript estrito**, acessibilidade semântica e caminhos relativos (`./assets/`) compatíveis diretamente com **VS Code Live Server** e **GitHub Pages**.

### 🎨 Identidade Visual & Tipografia

| Elemento | Especificação | Aplicação no Site |
| :--- | :--- | :--- |
| **Fundo Principal** | `#0C0C0C` | Base editorial escura nas seções *Hero*, *Partículas*, *Sobre* e *Projetos* |
| **Texto & Prata Metálico** | `#D7E2EA` / `#BBCCD7` | Tipografia principal, links, gradientes metálicos dos títulos |
| **Seção de Contraste** | `#E8EFF6` + `#0C0C0C` | Quebra luminosa na seção *Serviços* sobre shader orgânico |
| **Acento Interativo** | Gradiente Neon `#18011F → #B600A8 → #BE4C00` | Botão magnético `Contact Me` com brilho e contorno branco |
| **Tipografia** | `Kanit` (Pesos `300` a `900`) | Títulos monumentais em caixa alta e leitura editorial limpa |

---

## 🧭 Tour Completo pelas Seções do Site

A página é dividida em **5 seções conectadas**, cada uma com sua própria atmosfera visual e mecânica de interação:

### 1. 👁️ Topo (`HeroSection.tsx`) — Identidade & Retrato Vivo WebGL
- **Navegação Superior**: links diretos para `#about`, `#services`, `#projects` e contato externo com estados visíveis de foco por teclado.
- **Título Monumental**: `OI, EU SOU DREY` em tipografia responsiva com gradiente vertical metálico.
- **Retrato Vivo Interativo (`src/livingPortrait.js`)**:
  - **Recorte Inteligente em Alta Definição**: *flood-fill* automático pelas bordas da imagem até `2048px` preservando fios de cabelo, óculos e iluminação original.
  - **Piscada Anatômica Natural**: shader GLSL (`applyAnatomicalBlink`) calibrado nas coordenadas exatas dos dois olhos sob as lentes dos óculos, movendo a pálpebra superior (`~82%`), a pálpebra inferior (`~18%`) e sombra natural de cílios em intervalos orgânicos.
  - **Malha Elástica `72×72` a `240Hz`**: ao clicar/tocar e arrastar no rosto, a pele reage com elasticidade realista e retorna suavemente sem dobramentos (`untangle()`), ancorando pescoço, óculos e topo do cabelo.
- **Rodapé da Hero**: resumo de perfil (`Dev Full Stack Júnior de São Paulo · ADS na FIAP · Websites & Sites 3D`), botão magnético `Contact Me` e vídeo de fundo em loop contínuo de `60fps`.

### 2. ✨ Seção Dupla de Partículas (`ParticleShowcaseSection.tsx`)
Substitui galerias estáticas por duas simulações físicas complementares construídas do zero em **Canvas 2D**:
- **Elemento Superior — Frase em Partículas (`ParticleTextBanner.tsx` · `.js-texto-part`)**:
  - Rasteriza dinamicamente `"IDEIAS GANHAM VIDA EM CÓDIGO."` (adaptando automaticamente para 1 ou 2 linhas conforme a largura da tela).
  - Converte cada pixel opaco em partículas luminosas individuais que oscilam suavemente, **repelem com força direcional ao passar o mouse ou tocar** e retornam com física de mola elástica.
- **Elemento Inferior — Cenário Tecnológico Full-Width (`ParticleTechScene.tsx` · `.js-tech-particles`)**:
  - Amostra a composição tecnológica monocromática na resolução nativa nítida (`1672×941`) filtrando o fundo preto e preservando contornos finos (notebook com código, livros *Clean Code / Design Patterns / System Design / Algorithms*, planta, caneca `</>`, smartphone, mouse, fones de ouvido, garrafa e ícones de linguagens/ferramentas).
  - Gera até **64.000 partículas estruturais + 450 partículas de poeira atmosférica** ocupando **100% da largura da tela (lado a lado)**, renderizadas pixel a pixel com `Uint32Array` + `ImageData` em `60fps`.

### 3. 🧑‍💻 Sobre Mim (`AboutSection.tsx`) — Narrativa & Flutuação 3D
- Vídeo ambiente contínuo no fundo integrado por degradês superior e inferior.
- Quatro elementos visuais 3D nos cantos com animação assíncrona pura de GPU (`animate-float-a` / `animate-float-b`).
- Texto biográfico revelado progressivamente palavra por palavra conforme a rolagem da página (`AnimatedText.tsx` com `useScroll` + `useSpring`).

### 4. 🌊 Serviços (`ServicesSection.tsx`) — Shader GLSL na GPU
- Contraste claro (`#E8EFF6`) com cantos superiores arredondados e **fundo orgânico em tempo real (`ShaderBackground.tsx`)** renderizado via WebGL em 3 oitavas de onda que reagem suavemente ao movimento do mouse.
- Apresenta **5 frentes de atuação numeradas (`01` a `05`)**:
  1. **Desenvolvimento Full Stack** — Front-end ao back-end com bancos de dados, autenticação e regras escaláveis.
  2. **Websites Modernos & UI** — Interfaces responsivas com React, TypeScript e tipografia editorial.
  3. **Experiências Web 3D** — Sites interativos com WebGL, shaders e profundidade espacial.
  4. **APIs & Integrações** — Servidores Node.js, rotas REST seguras e consumo de serviços externos.
  5. **Animações & Performance** — Micro-interações em `60fps` compostas diretamente na GPU.

### 5. 🚀 Projetos (`ProjectsSection.tsx`) — Conexão Direta
- Terceiro vídeo contínuo em loop no fundo com transição suave.
- Links magnéticos (`Magnet.tsx`) em estilo *glassmorphism* para **GitHub** e **Instagram**, configurados com `target="_blank"` e `rel="noopener noreferrer"`.

---

## ⚙️ Arquitetura Visual, Física e Performance

| Pilar Técnico | Como foi implementado neste projeto |
| :--- | :--- |
| **Zero Alocações por Frame** | `ParticleTechScene` e `livingPortrait` usam `Float32Array`, `Uint8Array`, `Uint16Array` e `Uint32Array` pré-alocados, evitando *Garbage Collection* e engasgos |
| **Animações na GPU** | Uso exclusivo de `transform: translate3d(...)`, `opacity` e shaders WebGL, sem causar *reflow* ou *layout shift* |
| **Gestão de Aba & Energia** | Listeners `visibilitychange` e `IntersectionObserver` pausam loops pesados e vídeos fora de foco, retomando automaticamente ao voltar |
| **Acessibilidade & SEO** | Skip link (`Pular para o conteúdo principal`), landmarks `<main>` / `<header>` / `<nav>`, textos alternativos `sr-only`, `aria-label` e JSON-LD (`Schema.org Person`) |
| **Qualidade & Testes** | Tipagem estrita (`tsc --noEmit --noUnusedLocals --noUnusedParameters`) + **11 testes automatizados** com **Vitest** e **Testing Library** |

---

## 🏆 Conquistas & Metas no GitHub

Painel de conquistas técnicas e marcos atingidos no desenvolvimento e publicação deste portfólio:

| Emblema | Conquista | Descrição da Meta Alcançada | Status |
| :---: | :--- | :--- | :---: |
| 🚀 | **Launch Ready** | Build otimizado com caminhos relativos (`./assets/`), pronto para **GitHub Pages** e **VS Code Live Server** | ✅ Concluída |
| ⚡ | **Quickdraw 60fps** | Motor de partículas com `Uint32Array` e vídeos contínuos rodando fluidamente sem engasgos | ✅ Concluída |
| 🧠 | **GLSL & Physics Crafter** | Implementação própria de shaders WebGL, piscada anatômica e malha elástica `240Hz` | ✅ Concluída |
| 🎨 | **Editorial Craft & UX** | Design system consistente (`#0C0C0C`, `#D7E2EA`, `#E8EFF6`, `Kanit`) com responsividade total | ✅ Concluída |
| 🧪 | **Test Guardian** | Compilação estrita em TypeScript + suíte de **11 testes automatizados** validando física, DOM e assets | ✅ Concluída |
| 🦈 | **Clean Repo & Docs** | Repositório completo com `README.md`, `LICENSE` (`Apache-2.0`), `.gitignore` e arquitetura modular | ✅ Concluída |
| 🎓 | **FIAP ADS Explorer** | Evolução contínua em Análise e Desenvolvimento de Sistemas e experiências Web 3D em São Paulo | 🔥 Em progresso |

### 📊 Troféus & Estatísticas do Perfil (`@dreyyy0000`)

<div align="center">

[![GitHub Trophies](https://github-profile-trophy.vercel.app/?username=dreyyy0000&theme=onedark&no-frame=true&no-bg=true&margin-w=10&column=7)](https://github.com/dreyyy0000)

![Drey GitHub Stats](https://github-readme-stats.vercel.app/api?username=dreyyy0000&show_icons=true&theme=dark&bg_color=0C0C0C&title_color=BBCCD7&text_color=D7E2EA&icon_color=61DAFB&hide_border=true)
![Top Languages](https://github-readme-stats.vercel.app/api/top-languages/?username=dreyyy0000&layout=compact&theme=dark&bg_color=0C0C0C&title_color=BBCCD7&text_color=D7E2EA&hide_border=true)

</div>

<details>
<summary>💡 <strong>Guia rápido para liberar as medalhas nativas na barra lateral do GitHub</strong></summary>

1. **⚡ Quickdraw**: abra uma *Issue* no repositório (ex.: *"Checklist pós-deploy"*) e feche-a em menos de 5 minutos.
2. **🦈 Pull Shark**: crie uma nova branch, faça uma pequena edição, abra um *Pull Request* para `main` e faça o *Merge* (com 2 PRs aceitos a medalha aparece no perfil).
3. **🚀 YOLO**: faça o *Merge* de um *Pull Request* aberto por você sem solicitar revisão de terceiros.
4. **👥 Pair Extraordinaire**: faça um commit dentro de um *Pull Request* mergeado adicionando `Co-authored-by: Nome <email>` na mensagem do commit.
5. **⭐ Starstruck**: desbloqueada quando um repositório público seu recebe 16 estrelas ou mais.

</details>

---

## 🛠️ Tecnologias Utilizadas

| Categoria | Tecnologias |
| :--- | :--- |
| **Interface & Estado** | React 19, TypeScript, Tailwind CSS v4, Lucide React |
| **Animação & Física** | Motion (`motion/react`), WebGL (GLSL), Canvas 2D (`ImageData` / `Uint32Array`), Física de Mola |
| **Build & Bundling** | Vite 8 (Rolldown code-splitting para `vendor-react` e `vendor-motion`) |
| **Testes & Qualidade** | Vitest 5, Testing Library (`@testing-library/react`), JSDOM |

---

## 📂 Estrutura do Projeto

```text
├── index.html                        # Versão compilada pronta para Live Server e GitHub Pages
├── assets/                           # Bundles JS/CSS e mídias ativas em ./assets/aistudio/
├── README.md                         # Documentação completa do projeto e conquistas
├── LICENSE                           # Licença Apache 2.0
└── codigo-fonte/                     # Código-fonte completo para desenvolvimento
    ├── index.html                    # Entrada HTML com SEO, OpenGraph e JSON-LD
    ├── package.json                  # Dependências e scripts (dev, build, lint, test)
    ├── vite.config.ts                # Configuração Vite com base './' e chunk splitting
    ├── vitest.config.ts              # Ambiente JSDOM para testes automatizados
    └── src/
        ├── App.tsx                   # Estrutura principal e landmarks de acessibilidade
        ├── App.test.tsx              # Suíte com 11 testes unitários e de integração
        ├── livingPortrait.js         # Engine WebGL 240Hz de piscada e malha elástica facial
        ├── main.tsx                  # Ponto de entrada React 19
        ├── index.css                 # Tailwind v4 e animações CSS compostas na GPU
        ├── config/
        │   └── profile.ts            # Dados de perfil e links oficiais de Andrey Lucas
        ├── physics/
        │   ├── particlePhysics.ts    # Física de repulsão, velocidade e mola das partículas
        │   └── techSceneSampler.ts   # Amostrador de luminância/bordas em resolução nativa
        └── components/
            ├── HeroSection.tsx
            ├── ParticleShowcaseSection.tsx
            ├── ParticleTextBanner.tsx
            ├── ParticleTechScene.tsx
            ├── AboutSection.tsx
            ├── ServicesSection.tsx
            ├── ShaderBackground.tsx
            ├── ProjectsSection.tsx
            ├── LoopingBgVideo.tsx
            ├── ContactButton.tsx
            ├── AnimatedText.tsx
            ├── FadeIn.tsx
            └── Magnet.tsx
```

---

## 🚀 Como Executar Localmente

### Opção 1 — VS Code Live Server (Sem instalar nada)
1. Extraia o arquivo `.zip` em uma pasta no computador.
2. Abra a pasta extraída no **VS Code**.
3. Clique com o botão direito sobre `index.html` (na raiz) e selecione **Open with Live Server**.

### Opção 2 — Ambiente de Desenvolvimento (`codigo-fonte/`)
> 💡 *Para rodar o build de desenvolvimento a partir de `codigo-fonte/`, certifique-se de que a pasta `assets/aistudio/` da raiz também esteja acessível em `codigo-fonte/public/assets/aistudio/`.*

```bash
# 1. Acesse a pasta do código-fonte
cd codigo-fonte

# 2. Instale as dependências
npm install

# 3. Inicie o servidor local (http://localhost:3000)
npm run dev

# 4. Rode os testes e a checagem de tipos
npm test
npm run lint

# 5. Gere o build final de produção em dist/
npm run build
```

---

## 🌍 Como Publicar no GitHub Pages

1. Crie um repositório **público** no GitHub (ex.: `portfolio-drey`).
2. Envie **todos** os arquivos extraídos da raiz (`index.html`, `assets/`, `README.md`, `LICENSE` e `codigo-fonte/`) para a branch **`main`**.
3. No repositório, acesse **Settings → Pages**.
4. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
5. Escolha **`main`** e a pasta **`/ (root)`**, depois clique em **Save**.
6. Em instantes o portfólio ficará disponível online e o `README.md` completo aparecerá na página principal do repositório.

---

## 📄 Licença

Distribuído sob a licença **Apache 2.0**. Consulte o arquivo [`LICENSE`](./LICENSE) para mais informações.

---

## 📬 Contato & Redes

<div align="left">

- 👤 **Desenvolvedor:** Andrey Lucas (Drey) — 18 anos · São Paulo, SP
- 🎓 **Formação:** Análise e Desenvolvimento de Sistemas (ADS) — FIAP
- 🐙 **GitHub:** [github.com/dreyyy0000](https://github.com/dreyyy0000)
- 📸 **Instagram:** [@dreyyy_0001](https://www.instagram.com/dreyyy_0001/)
- 📧 **E-mail:** `andreyyllucas@gmail.com`

</div>

---

<div align="center">
  Feito com 💻, WebGL, física de partículas e café em São Paulo — por <strong>Andrey Lucas (Drey)</strong>.
</div>
#   d r e y - p o r t f o l i o  
 