/**
 * disciplines.js — cadastro das disciplinas e dos seus materiais.
 *
 * ► COMO CADASTRAR UMA DISCIPLINA
 *   Acrescente um objeto ao array `disciplines` com a forma:
 *
 *   {
 *     id:       "slug-sem-acento",        // usado na URL: disciplina.html?d=<id>
 *     name:     "Nome exibido",
 *     code:     "COD-000",                // código/sigla (opcional)
 *     icon:     "server",                 // nome de ícone (ver assets/js/core/icons.js)
 *     hue:      161,                      // ângulo de matiz OKLCH (0–360)
 *     area:     "desenvolvimento-web",    // área a que pertence (opcional)
 *     level:    "Graduação",
 *     semester: "2026.2",
 *     workload: "80h",
 *     summary:  "Uma frase sobre a disciplina.",
 *     pedagogia: "Como ela difere das outras da mesma área.",  // opcional
 *     tags:     ["Node.js", "REST"],      // tecnologias — entram na pesquisa
 *     syllabus: { ... },                  // apresentação e ementa (ver abaixo)
 *     resources: [ ... ]                  // materiais exclusivos (ver abaixo)
 *   }
 *
 * ► DISCIPLINAS QUE COMPARTILHAM MATERIAIS
 *
 *   Quando duas disciplinas usam os mesmos materiais, elas declaram a mesma
 *   `area` (ver data/areas.js) e os materiais são cadastrados UMA vez no
 *   acervo da área (data/acervo-web.js), com `disciplinas: [...]`. A página de
 *   cada disciplina junta os dois lados: o que está em `resources` aqui mais o
 *   que o acervo marcou para ela. Nunca copie um material de uma disciplina
 *   para a outra — acrescente o segundo id ao array `disciplinas` do item.
 *
 * ► COMO CADASTRAR UM MATERIAL (item de `resources`)
 *
 *   {
 *     title:       "Título do material",
 *     section:     "slides",   // id de seção — ver assets/js/core/taxonomy.js
 *     type:        "pdf",      // id de tipo   — ver assets/js/core/taxonomy.js
 *     url:         "https://...",
 *     description: "Resumo curto do conteúdo.",
 *     updated:     "2026-09-14",  // ISO (AAAA-MM-DD); alimenta "adicionados recentemente"
 *     tags:        ["Python"],    // opcional
 *     demo:        true,          // marque como demonstrativo enquanto não houver link real
 *     enabled:     false          // anuncia o material sem publicá-lo ainda
 *   }
 *
 * ► COMO ANUNCIAR UM MATERIAL QUE AINDA NÃO FOI POSTADO
 *
 *   Há dois jeitos de deixar um item visível na página porém SEM link:
 *
 *     demo: true      → selo "Demonstrativo". Exemplo de estrutura; não existe
 *                       e não vai existir como arquivo.
 *     enabled: false  → selo "Em breve". Material real, já anunciado à turma,
 *                       que ainda não foi postado. Quando publicar, basta
 *                       preencher a `url` e remover a linha `enabled`.
 *
 *   Omitir o campo (ou usar `enabled: true`) deixa o item clicável. Os dois
 *   estados valem também para `data/library.js` e aparecem na pesquisa global,
 *   onde a sugestão leva à página da disciplina em vez de um link quebrado.
 */

export const disciplines = [
  /* ======================================================================
     1. Organização de Computadores
     ====================================================================== */
  {
    id: "orgcomp",
    name: "Organização de Computadores",
    icon: "braces",
    hue: 263,
    level: "Graduação — TADS",
    semester: "2º semestre",
    workload: "33h",
    summary:
      "Fundamentos de Organização de Computadores: memória, barramentos, ULA, " +
      "CPU, unidade de controle e linguagem de montagem.",
    tags: ["asm", "CPU", "Arquitetura de Computadores"],

    syllabus: {
      description:
        "Estrutura básica de computadores. A Unidade Central de Processamento. " +
        "Estruturas de barramentos. Organização de memória. Sistemas de " +
        "entrada/saída. Suporte ao sistema operacional. Padrões de " +
        "arquiteturas. Introdução a arquiteturas dedicadas. Linguagem de " +
        "montagem.",
      objectives: [
        "Entender a organização de computadores, seus componentes e " +
        "desenvolver uma visão crítica sobre os requisitos de desempenho " +
        "associados a um sistema computacional.",
      ],
      units: [
        {
          title: "Circuitos combinacionais e sequenciais",
          topics: [
            "Portas Lógicas, Multiplexadores, Registradores",
            "Decodificadores",
            "Flip-flops, Memória",
          ],
        },
        {
          title: "Arquitetura Hipotética 1 - Neander",
          topics: [
            "Organização, Arquitetura",
            "Assembler, mnemônicos",
            "Uso do simulador",
          ],
        },
        {
          title: "Arquitetura Hipotética 2 - Aurora / Luna",
          topics: [
            "Organização",
            "Assembler",
            
          ],
        },
        {
          title: "Arquitetura Hipotética 3 - Wakatta8bits (sistema completo)",
          topics: [
            "CPU, memória e E/S mapeada em memória",
            "Pilha, sub-rotinas e interrupções",
            "Vídeo (PPU), som (APU) e controles",
            "Do C ao Assembly: compilador Wakatta C",
          ],
        },
        {
          title: "MIPS - Monoclico",
          topics: [
            "Organização",
            "Datapath",
            "Assembler",
          ],
        },
      ],
      evaluation:
        "Um artigo (100%) no primeiro bimestre e uma apresentação (100%) no " +
        "segundo bimestre. Pré-requisito do componente: Fundamentos da " +
        "Computação. Área de formação: Ciência da Computação. 2 aulas " +
        "semanais, 40 horas-aula.",
      bibliography: [
        "TANENBAUM, Andrew S.; AUSTIN, Todd. Organização estruturada de " +
        "computadores. 6. ed. São Paulo, SP: Pearson Prentice Hall, 2013. " +
        "xii, 449 p. ISBN 9788581435398.",

        "MONTEIRO, Mário A. Introdução à organização de computadores. 5. ed. " +
        "Rio de Janeiro, RJ: LTC, c2007. xiv, 698 p. ISBN 9788521615439.",

        "WEBER, Raul Fernando. Fundamentos de arquitetura de computadores. " +
        "4. ed. Porto Alegre, RS: Bookman, 2012. ISBN 9788540701427. " +
        "(Livros Didáticos Informática UFRGS, 8).",
      ],
    },

    resources: [
      /* --- Primeiro contato do aluno com a disciplina: manter no topo ---
         As páginas são geradas no projeto SimuladorDeCircuitos
         (node tools/publicar-teaching-hub.mjs); não editar a cópia. */
      {
        title: "Comece por aqui — Aprenda experimentando (13 missões)",
        section: "materiais",
        type: "exercise",
        url: "docs/OC/laboratorio-arquitetura-digital/aprender/index.html",
        description:
          "Primeiro exercício da disciplina: missões curtas nos três " +
          "simuladores, da porta AND à memória, com correção na hora e " +
          "explicação dos erros. Funciona no celular.",
        updated: "2026-12-29",
        tags: ["Primeiros passos", "Circuitos digitais", "Simulador"],
      },
      {
        title: "Simulador 1 — Circuitos combinacionais",
        section: "materiais",
        type: "tool",
        url: "docs/OC/laboratorio-arquitetura-digital/combinacionais/index.html",
        description:
          "Portas lógicas por fora e em transistores CMOS, somadores com " +
          "carry e overflow, comparadores, multiplexadores, decodificador " +
          "e circuitos prontos.",
        updated: "2026-12-29",
        tags: ["Circuitos digitais", "Portas lógicas", "Simulador"],
      },
      {
        title: "Simulador 2 — Circuitos sequenciais",
        section: "materiais",
        type: "tool",
        url: "docs/OC/laboratorio-arquitetura-digital/sequenciais/index.html",
        description:
          "Latches, flip-flops por dentro, clock, diagrama temporal, " +
          "registradores e contadores.",
        updated: "2026-12-29",
        tags: ["Circuitos digitais", "Flip-flops", "Simulador"],
      },
      {
        title: "Simulador 3 — Memória digital",
        section: "materiais",
        type: "tool",
        url: "docs/OC/laboratorio-arquitetura-digital/memoria/index.html",
        description:
          "Leitura e escrita passo a passo, MAR e MDR, decodificador, " +
          "matriz de células e a diferença entre SRAM e DRAM.",
        updated: "2026-12-29",
        tags: ["Circuitos digitais", "Memória", "Simulador"],
      },
      {
        title: "Próximo passo — Neander-IFRS, simulador no navegador",
        section: "materiais",
        type: "tool",
        url: "docs/OC/neander-ifrs.html",
        description:
          "Depois da memória, o processador que a usa: o MAR e o MDR do " +
          "Simulador 3 aparecem aqui como REM e RDM. " +
          "Simulador do Neander com montador (rótulos, ORG, DB, DS, EQU), " +
          "execução por instrução ou por microciclo com o caminho de dados " +
          "animado, memória editável, rastro de execução e arquivos .mem do " +
          "WNeander. Funciona no celular.",
        updated: "2026-12-16",
        tags: ["Neander", "asm"],
      },

      {
        title: "Apostila — Representação de dados e aritmética binária",
        section: "materiais",
        type: "pdf",
        url: "docs/OC/apostila-representacao-de-dados.html",
        description:
          "Bases numéricas, conversões, complemento de dois, overflow e os " +
          "códigos de condição N e Z. Com exercícios resolvidos.",
        updated: "2026-11-26",
        tags: ["Aritmética binária", "Complemento de dois"],
      },
      {
        title: "Guia de programação em Assembly Neander",
        section: "materiais",
        type: "doc",
        url: "docs/OC/guia-assembly-neander.html",
        description:
          "Convenções da disciplina, padrões para subtração, condicionais e " +
          "laços, erros frequentes e lista de verificação para entrega.",
        updated: "2026-11-26",
        tags: ["Neander", "asm", "Boas práticas"],
      },
      {
        title: "Simulador NEANDER em javascript",
        section: "materiais",
        type: "tool",
        url: "https://elmord.org/code/neander/plain/neander.html",
        description: "Simulador Neander.",
        updated: "2026-11-23",
        tags: ["Neander"],
        demo: false,
      },

      /* --- Arquitetura hipotética 2: AURORA-8 (unidade 3 da ementa) --- */
      {
        title: "AURORA-8 — simulador e montador no navegador",
        section: "materiais",
        type: "tool",
        url: "docs/OC/aurora-8-simulador.html",
        description:
          "Simulador da AURORA-8 com montador integrado: escreva o programa, " +
          "monte, acompanhe a listagem e o rastro de execução, e inspecione " +
          "os 256 bytes de memória. Executa passo a passo ou em cinco " +
          "velocidades, com console de entrada e saída.",
        updated: "2026-12-07",
        tags: ["Aurora-8", "asm"],
      },
      {
        title: "AURORA-8 — especificação da arquitetura",
        section: "materiais",
        type: "pdf",
        url: "docs/OC/aurora-8-especificacao.pdf",
        description:
          "Especificação completa da arquitetura didática de 8 bits com " +
          "mnemônicos em português, em 24 páginas. Parte das lacunas do " +
          "Neander — pilha, sub-rotinas e endereçamento indexado — para " +
          "chegar a vetores e cadeias de caracteres de forma natural.",
        updated: "2026-12-07",
        tags: ["Aurora-8", "asm"],
      },

      /* --- Ponte entre as hipotéticas de 8 bits e o MIPS: LUMA-16 --- */
      {
        title: "LUMA-16 — emulador didático no navegador",
        section: "materiais",
        type: "tool",
        url: "docs/OC/luma-16-emulador.html",
        description:
          "Emulador da LUMA-16 com montador, tela de 64×48 em 16 cores, " +
          "teclado e joystick. Mostra registradores, pilha, memória e " +
          "símbolos durante a execução, e traz a referência das instruções " +
          "e das chamadas de sistema na própria página.",
        updated: "2026-12-07",
        tags: ["LUMA-16", "asm"],
      },
      {
        title: "LUMA-16 — datasheet da arquitetura",
        section: "materiais",
        type: "pdf",
        url: "docs/OC/luma-16-datasheet.pdf",
        description:
          "Datasheet de 20 páginas do computador didático de 16 bits: 8 " +
          "registradores, 29 instruções em cinco formatos, pilha, " +
          "sub-rotinas e chamadas de sistema para tela, som e entrada. " +
          "Fica entre Neander/Ramses e o MIPS, com exemplos até um jogo " +
          "completo em assembly.",
        updated: "2026-12-07",
        tags: ["LUMA-16", "asm"],
      },

      /* --- Arquitetura hipotética 3: WAKATTA8BITS — a ferramenta mais avançada da disciplina --- */
      {
        title: "Wakatta8bits — laboratório de arquitetura e jogos de 8 bits",
        section: "materiais",
        type: "tool",
        url: "docs/OC/wakatta8bits/index.html",
        description:
          "A ferramenta mais completa da disciplina: um computador de 8 bits " +
          "inteiro no navegador, inspirado nos consoles dos anos 1980 — CPU, " +
          "64 KB de memória, vídeo com tiles e sprites, som de 4 canais e " +
          "controles. IDE com Assembly e um compilador C próprio (Wakatta C), " +
          "execução passo a passo com destaque dos registradores e bytes de " +
          "memória alterados, barramento, C → Assembly, 31 exemplos (com um cubo 3D) e 10 jogos (um em 3D, com 64 fases). " +
          "Documentação em 30 capítulos, com exercícios e guia do professor.",
        updated: "2026-12-29",
        tags: ["Wakatta8bits", "asm", "C", "CPU", "Jogos"],
      },

      {
        title: "Apresentação da disciplina",
        section: "slides",
        type: "slides",
        url: "",
        description:
          "Plano de ensino, cronograma e critérios de avaliação do semestre.",
        updated: "2026-11-26",
        tags: ["Apresentação"],
        enabled: false,
      },
      {
        title: "Aula 1 — Introdução à Arquitetura de Computadores",
        section: "slides",
        type: "slides",
        url: "docs/OC/OC - Introdução.pdf",
        description:
          "Aula de abertura: histórico e evolução da arquitetura de computadores.",
        updated: "2026-11-26",
        tags: ["Arquitetura de Computadores"],
      },
      {
        title: "Lógica Digital e Álgebra Booleana",
        section: "slides",
        type: "slides",
        url: "docs/OC/oc-logica-digital-algebra-booleana.pdf",
        description:
          "Conceitos de lógica digital, portas lógicas e álgebra booleana. " +
          "A Parte I cobre lógica digital; a Parte II, álgebra booleana, a " +
          "partir do slide 29.",
        updated: "2026-11-26",
        tags: ["Lógica digital", "Álgebra booleana"],
      },
      {
        title: "Mapas de Veitch-Karnaugh",
        section: "slides",
        type: "slides",
        url: "docs/OC/oc-mapas-karnaugh.pdf",
        description:
          "Minimização de expressões lógicas por inspeção visual, da tabela " +
          "verdade ao mapa.",
        updated: "2026-11-26",
        tags: ["Lógica digital", "Karnaugh"],
      },
      {
        title: "Circuitos Combinacionais",
        section: "slides",
        type: "slides",
        url: "docs/OC/circuitos_combinacionaisAPNP.pdf",
        description:
          "Portas lógicas, multiplexadores e decodificadores. Material da " +
          "Profa. Grace S. Deaecto (UNICAMP).",
        updated: "2026-11-26",
        tags: ["Circuitos combinacionais"],
      },
      {
        title: "Circuitos Combinacionais — notas de aula",
        section: "slides",
        type: "slides",
        url: "docs/OC/oc-circuitos-combinacionais-notas.pdf",
        description:
          "Combinação de portas lógicas, circuitos sem armazenamento e " +
          "aplicações em tomada de decisão.",
        updated: "2026-11-26",
        tags: ["Circuitos combinacionais"],
      },
      {
        title: "Circuitos Sequenciais",
        section: "slides",
        type: "slides",
        url: "docs/OC/circuitos_sequenciais.pdf",
        description:
          "Realimentação e estado interno, circuitos síncronos e assíncronos, " +
          "flip-flops.",
        updated: "2026-11-26",
        tags: ["Circuitos sequenciais"],
      },
      {
        title: "Circuitos Sequenciais — notas de aula",
        section: "slides",
        type: "slides",
        url: "docs/OC/oc-circuitos-sequenciais-notas.pdf",
        description:
          "Realimentação e estado interno, tempo de propagação e temporização " +
          "dos sinais.",
        updated: "2026-11-26",
        tags: ["Circuitos sequenciais"],
      },
      {
        title: "Neander — Parte 1: arquitetura e organização",
        section: "slides",
        type: "slides",
        url: "docs/OC/OrganizacaoNeander(1).pdf",
        description:
          "Características da arquitetura Neander, elementos de organização e " +
          "transferências entre registradores por instrução. Material do " +
          "Prof. José Luís Güntzel (UFPel).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Neander — Parte 2: instruções e sinais de controle",
        section: "slides",
        type: "slides",
        url: "docs/OC/OrganizacaoNeander(2).pdf",
        description:
          "Conjunto de instruções do Neander, transferências agrupadas por " +
          "registrador destino e sinais de controle de cada uma. Material do " +
          "Prof. José Luís Güntzel (UFPel).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Neander — conjunto de instruções e assembler",
        section: "slides",
        type: "slides",
        url: "docs/OC/neander_assembler.pdf",
        description:
          "Organização do Neander e programação em assembler, com a tabela de " +
          "mnemônicos.",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "MIPS — introdução e formato de instruções",
        section: "slides",
        type: "slides",
        url: "docs/OC/MIPS-Intro-Formato-Instruções.pdf",
        description:
          "Arquitetura MIPS, registradores e os formatos R, I e J. Material do " +
          "Prof. Carlos Bazilio (UFF).",
        updated: "2026-11-26",
        tags: ["MIPS", "asm"],
      },
      {
        title: "MIPS — caminho de dados monociclo",
        section: "slides",
        type: "slides",
        url: "docs/OC/MIPS_Monociclo.pdf",
        description:
          "Construção do caminho de dados monociclo para lw, sw, aritméticas, " +
          "beq e j. Material de Ivan Saraiva Silva.",
        updated: "2026-11-26",
        tags: ["MIPS", "Datapath"],
      },
      {
        title: "MIPS — multiciclo: bloco operativo",
        section: "slides",
        type: "slides",
        url: "docs/OC/MIPS_Multiciclo.pdf",
        description:
          "Decomposição do monociclo em multiciclo e execução passo a passo das " +
          "instruções. Material do Prof. José Luís Güntzel (UFPel).",
        updated: "2026-11-26",
        tags: ["MIPS", "Datapath"],
      },
      {
        title: "MIPS — multiciclo: controle microprogramado",
        section: "slides",
        type: "slides",
        url: "docs/OC/Parte10-ControleMultiprogramacao.pdf",
        description:
          "Projeto do bloco de controle multiciclo por microprogramação. " +
          "Material do Prof. José Luís Güntzel (UFPel).",
        updated: "2026-11-26",
        tags: ["MIPS", "Unidade de Controle"],
      },
      {
        title: "Slides — Sistemas de numeração e representação de dados",
        section: "slides",
        type: "slides",
        url: "docs/OC/slides-sistemas-de-numeracao.html",
        description:
          "Apresentação de 13 slides da Unidade 1: bases numéricas, " +
          "hexadecimal, complemento de dois, overflow e códigos de condição. " +
          "Navegação por teclado ou toque.",
        updated: "2026-11-26",
        tags: ["Aritmética binária", "Complemento de dois"],
      },
      {
        title: "TADS-organizacao_de_computadores",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/TADS-organizacao_de_computadores",
        description:
          "Repositório com os PDFs de apoio da disciplina — circuitos, Neander " +
          "e MIPS — reunidos para download.",
        updated: "2026-11-26",
        tags: ["Arquitetura de Computadores", "Git"],
      },
      {
        title: "Introdução à Organização de Computadores",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=m_TVoKsulXk",
        description:
          "Videoaula de abertura da disciplina. Gravada em 2020 para o ensino " +
          "remoto (25 min).",
        updated: "2026-11-26",
        tags: ["Arquitetura de Computadores"],
      },
      {
        title: "Introdução aos Circuitos Combinacionais",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=T9XoU0ya6x8",
        description:
          "Acompanha os slides de circuitos combinacionais. Gravada em 2020 " +
          "para o ensino remoto (28 min).",
        updated: "2026-11-26",
        tags: ["Circuitos combinacionais"],
      },
      {
        title: "Circuitos Sequenciais",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=x24e-98Wwyc",
        description:
          "Acompanha os slides de circuitos sequenciais. Gravada em 2020 para " +
          "o ensino remoto (21 min).",
        updated: "2026-11-26",
        tags: ["Circuitos sequenciais"],
      },
      {
        title: "Introdução ao Neander — parte 1/3",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=gQDby4Q67zI",
        description:
          "Primeira parte da apresentação da arquitetura Neander. Gravada em " +
          "2020 para o ensino remoto (6 min).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Introdução ao Neander — parte 2/3",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=avryI5quQHk",
        description:
          "Segunda parte da apresentação da arquitetura Neander. Gravada em " +
          "2020 para o ensino remoto (17 min).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Introdução ao Neander — parte 3/3",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=m2AVZwJMiA0",
        description:
          "Terceira parte da apresentação da arquitetura Neander. Gravada em " +
          "2020 para o ensino remoto (30 min).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Instruções e assembler do Neander",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=tA-rM9roYxE",
        description:
          "Conjunto de instruções e programação em assembler. Gravada em 2020 " +
          "para o ensino remoto (21 min).",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "Simuladores NEANDER e sua prática",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=VwXMof8Wc6o",
        description:
          "Demonstração do simulador, complementando a ferramenta indicada nos " +
          "materiais. Gravada em 2020 para o ensino remoto (6 min).",
        updated: "2026-11-26",
        tags: ["Neander"],
      },
      {
        title: "Desvio condicional no Neander — parte 1",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=T3D5AfaJ8K4",
        description:
          "Acompanha os exercícios resolvidos de assembler Neander. Gravada em " +
          "2020 para o ensino remoto (23 min).",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "Como implementar um while no Neander",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=-yLYefWLrvE",
        description:
          "Acompanha os exercícios resolvidos de assembler Neander. Gravada em " +
          "2020 para o ensino remoto (23 min).",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "Neander — while com comparação",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=b3GAaT92Ysk",
        description:
          "Acompanha os exercícios resolvidos de assembler Neander. Gravada em " +
          "2020 para o ensino remoto (6 min).",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "Introdução ao MIPS — semântica e formato de instruções",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=5hnnMUvEUZU",
        description:
          "Acompanha os slides de introdução ao MIPS. Gravada em 2020 para o " +
          "ensino remoto (29 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "asm"],
      },
      {
        title: "MIPS Monociclo",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=c9UB_P7o88k",
        description:
          "Acompanha os slides do caminho de dados monociclo. Gravada em 2020 " +
          "para o ensino remoto (50 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "Datapath"],
      },
      {
        title: "Período de relógio do MIPS Monociclo",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=k7Pi_rBtKMQ",
        description:
          "Relação entre o período de relógio e as instruções. Gravada em 2020 " +
          "para o ensino remoto (2 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "Datapath"],
      },
      {
        title: "MIPS Multiciclo",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=o7IUdQyTkAE",
        description:
          "Acompanha os slides do bloco operativo multiciclo. Gravada em 2020 " +
          "para o ensino remoto (23 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "Datapath"],
      },
      {
        title: "Microprogramação no MIPS",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=44VX9FZtHrY",
        description:
          "Acompanha os slides de controle microprogramado. Gravada em 2020 " +
          "para o ensino remoto (25 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "Unidade de Controle"],
      },
      {
        title: "Assembler MIPS — vetor",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=8y4-Ea17r9c",
        description:
          "Manipulação de vetores em assembler MIPS. Gravada em 2020 para o " +
          "ensino remoto (27 min).",
        updated: "2026-11-26",
        tags: ["MIPS", "asm"],
      },
      {
        title: "Playlist — Organização de Computadores no canal",
        section: "videoaulas",
        type: "video",
        url: "",
        description:
          "Agrupamento das 17 videoaulas da disciplina em uma playlist única " +
          "do canal, para assistir na sequência. A organizar.",
        updated: "2026-11-26",
        tags: ["Videoaulas"],
        enabled: false,
      },
      {
        title: "Tutorial oficial da linguagem Python",
        section: "documentacao",
        type: "doc",
        url: "https://docs.python.org/pt-br/3/tutorial/",
        description:
          "Referência oficial em português, usada como consulta durante as aulas.",
        updated: "2026-08-20",
        tags: ["Python"],
      },
      {
        title: "Exercícios resolvidos — assembler Neander",
        section: "codigo",
        type: "exercise",
        url: "docs/OC/oc-exercicios-assembler-neander.pdf",
        description:
          "Tradução passo a passo de estruturas de C para assembler Neander: " +
          "condicionais, laços while, do-while e for. Cada exercício traz o " +
          "mapeamento da memória e o código comentado.",
        updated: "2026-11-26",
        tags: ["Neander", "asm"],
      },
      {
        title: "Exercícios resolvidos — assembler Ramses",
        section: "codigo",
        type: "exercise",
        url: "docs/OC/oc-exercicios-assembler-ramses.pdf",
        description:
          "Exercícios em assembler Ramses: laços e percurso de vetor com os " +
          "registradores A e B, incluindo o uso da diretiva ORG e o mapeamento " +
          "das variáveis na memória.",
        updated: "2026-11-26",
        tags: ["Ramses", "asm"],
      },
      {
        title: "Traço de execução comentado",
        section: "codigo",
        type: "code",
        url: "docs/OC/traco-de-execucao-comentado.html",
        description:
          "O ciclo de instrução passo a passo e o método de traço aplicado " +
          "para localizar um defeito real num programa Neander.",
        updated: "2026-11-26",
        tags: ["Neander", "Depuração"],
      },
      {
        title: "Lista de exercícios — Assembly Neander",
        section: "atividades",
        type: "exercise",
        url: "docs/OC/lista-exercicios-neander.html",
        description:
          "Dez exercícios progressivos com gabarito comentado: operações, " +
          "decisões, laços, multiplicação e divisão por somas sucessivas.",
        updated: "2026-11-26",
        tags: ["Neander", "asm", "Exercícios"],
      },
      {
        title: "Trabalho prático — Calculadora de expressões no Neander",
        section: "atividades",
        type: "exercise",
        url: "docs/OC/trabalho-pratico-neander.html",
        description:
          "Especificação, requisitos, critérios de avaliação e rubrica do " +
          "trabalho do bimestre, em duplas.",
        updated: "2026-11-26",
        tags: ["Neander", "Projeto", "Avaliação"],
      },
    ],
  },

  /* ======================================================================
     2. Desenvolvimento de Aplicativos Web I
     Ementa oficial: PPC do Curso Superior de Tecnologia em Análise e
     Desenvolvimento de Sistemas — IFRS Campus Rio Grande.
     ====================================================================== */
  {
    id: "backend",
    name: "Desenvolvimento de Aplicativos Web I (TADS)",
    icon: "server",
    hue: 161,
    area: "desenvolvimento-web",
    level: "Graduação — TADS",
    semester: "4º semestre",
    workload: "66h",
    summary:
      "Arquitetura da web, protocolo HTTP e servidor, linguagem de script no " +
      "servidor, dados de sessão, integração com SGBDs e noções de frameworks.",
    /* Como esta disciplina se diferencia da outra da mesma área — exibido no
       cartão de escolha da página da área. */
    pedagogia:
      "Trilha de graduação, semestral, em dois bimestres. Mesmo conteúdo de " +
      "Programação Web Back-End em ritmo condensado: PHP, CodeIgniter de " +
      "forma rápida e Laravel — exclusivo desta disciplina — no 1º " +
      "bimestre; Node.js, Express, JWT e Neon no 2º, com um olhar sobre " +
      "NestJS e FastAPI.",
    /* Níveis do acervo recomendados a esta turma — alimentam a seção
       "Recomendados para esta turma". Ver `nivel` em data/acervo-web.js. */
    niveisSugeridos: ["intermediario", "avancado"],
    tags: ["PHP", "CodeIgniter", "Laravel", "Node.js", "Express", "JWT"],

    syllabus: {
      description:
        "Arquitetura da web. Noções do protocolo HTTP e funcionamento de um " +
        "servidor web. Linguagem de script para desenvolvimento web no " +
        "servidor. Dados de sessão. Integração com SGBDs e outras fontes de " +
        "dados. Noções de web frameworks.",
      objectives: [
        "Compreender os fundamentos, princípios, técnicas e arquiteturas dos " +
        "aplicativos web, e saber projetá-los e implementá-los.",
      ],
      units: [
        {
          title: "1º bimestre — PHP, CodeIgniter e Laravel",
          topics: [
            "Arquitetura da web, protocolo HTTP e servidor web",
            "PHP básico: script no servidor, formulários e dados de sessão",
            "Integração com o MySQL",
            "CodeIgniter de forma rápida: rotas, controller, model e view",
            "Laravel (exclusivo desta disciplina): MVC, Blade e CRUD",
          ],
        },
        {
          title: "2º bimestre — Node.js, Express e JWT",
          topics: [
            "Node.js e Express: rotas, middlewares e organização em camadas",
            "API REST que produz e consome JSON",
            "Banco de dados PostgreSQL na nuvem com Neon",
            "Autenticação com JWT e proteção de rotas",
            "Apenas uma olhada, sem atividade avaliativa: NestJS e FastAPI (Python)",
          ],
        },
      ],
      evaluation:
        "Pré-requisitos do componente: Design de Interação, Programação " +
        "Orientada a Objetos e Implementação e Operação de Bancos de Dados. " +
        "Área de formação: Desenvolvimento de Aplicativos. 4 aulas semanais, " +
        "80 horas-aula.",
      bibliography: [
        "SKLAR, D. Aprendendo PHP: introdução amigável à linguagem mais " +
        "popular da web. São Paulo, SP: Novatec, 2016. 448 p. " +
        "ISBN 9788575225189.",

        "DALL'OGLIO, Pablo. PHP: programando com orientação a objetos. 3. ed. " +
        "São Paulo, SP: Novatec, 2015. 549 p. ISBN 9788575224656.",

        "POWERS, Shelley. Aprendendo Node: usando JavaScript no servidor. " +
        "São Paulo, SP: Novatec, 2017. 312 p. ISBN 9788575225400.",

        "SARAIVA, Maurício de Oliveira. Desenvolvimento de sistemas com PHP. " +
        "Porto Alegre, RS: SAGAH, 2018. ISBN 9788595023222. (complementar)",
      ],
    },

    /* Os materiais desta disciplina vivem no acervo compartilhado da área
       Desenvolvimento Web — data/acervo-web.js —, onde cada item declara
       `disciplinas: ["backend", ...]`. Assim um material usado nas duas
       disciplinas é cadastrado uma única vez. `resources` continua valendo
       para material exclusivo desta turma (basta acrescentar itens aqui).  */
    resources: [],
  },

  /* ======================================================================
     3. Desenvolvimento Mobile
     ====================================================================== */
  {
    id: "mobile",
    name: "Programação Móvel",
    icon: "smartphone",
    hue: 312,
    level: "Ensino Médio Integrado — Informática para Internet",
    semester: "4º ano",
    workload: "100h",
    summary:
      "Fundamentos de plataformas móveis, interfaces e interatividade, gestos " +
      "e sensores, acesso a serviços web e implantação de aplicativos.",
    tags: ["React Native", "Expo", "JavaScript", "UI mobile", "Sensores"],

    syllabus: {
      description:
        "Estudos sobre: introdução e fundamentos de plataformas móveis. " +
        "Interfaces e interatividade em aplicativos móveis. Utilização de " +
        "gestos e sensores. Acesso a serviços web. Empacotamento e implantação " +
        "de aplicativos móveis.",
      objectives: ["Desenvolver aplicações para dispositivos móveis."],
      units: [
        {
          title: "Fundamentos de plataformas móveis",
          topics: [
            "Introdução ao desenvolvimento para dispositivos móveis",
            "Plataformas e ambiente de desenvolvimento",
          ],
        },
        {
          title: "Interfaces e interatividade",
          topics: [
            "Componentes de interface em aplicativos móveis",
            "Estilização e composição de telas",
            "Navegação entre telas e estado da aplicação",
          ],
        },
        {
          title: "Gestos e sensores",
          topics: [
            "Utilização de gestos",
            "Acesso a sensores do dispositivo",
            "Permissões de uso de recursos",
          ],
        },
        {
          title: "Serviços web e implantação",
          topics: [
            "Acesso a serviços web",
            "Empacotamento de aplicativos móveis",
            "Implantação e distribuição",
          ],
        },
      ],
      evaluation:
        "Componente do 4º ano do curso técnico integrado em Informática para " +
        "Internet. 100 horas-relógio, 120 horas-aula.",
      bibliography: [
        "LECHETA, Ricardo. Google Android: aprenda a criar aplicações para " +
        "dispositivos móveis com o Android SDK. 3. ed. São Paulo: Novatec, 2013.",

        "LOPES, Sérgio. Aplicações mobile híbridas com Cordova e PhoneGap. " +
        "1. ed. São Paulo: Casa do Código, 2016.",

        "STARK, Jonathan. Construindo aplicativos Android com HTML, CSS e " +
        "JavaScript. 1. ed. São Paulo: Novatec, 2012.",

        "NEIL, Theresa. Padrões de design para aplicativos móveis. 1. ed. " +
        "São Paulo: Novatec, 2012. (complementar)",

        "Documentação oficial do React Native — reactnative.dev/docs",
      ],
    },

    resources: [
      {
        title: "Guia de configuração do ambiente — React Native com Expo",
        section: "materiais",
        type: "doc",
        url: "docs/PMOVEL/guia-ambiente-react-native.html",
        description:
          "Instalação passo a passo em Windows, Linux e macOS, com solução " +
          "dos problemas de rede, firewall e versão de SDK.",
        updated: "2026-11-26",
        tags: ["Expo", "Ambiente"],
      },
      {
        title: "Slides — Componentes e estilização",
        section: "slides",
        type: "slides",
        url: "docs/PMOVEL/slides-componentes-e-estilizacao.html",
        description:
          "Apresentação de 12 slides: componentes nativos, StyleSheet, " +
          "Flexbox no celular, FlatList e área de toque.",
        updated: "2026-11-26",
        tags: ["React Native", "UI mobile"],
      },
      {
        title: "Slides — Navegação entre telas",
        section: "slides",
        type: "slides",
        url: "docs/PMOVEL/slides-navegacao-entre-telas.html",
        description:
          "Apresentação de 11 slides: a metáfora da pilha, passagem de " +
          "parâmetros, navigate versus push, abas e menu lateral.",
        updated: "2026-11-26",
        tags: ["React Native", "Navegação"],
      },
      {
        title: "reactnative_flatlist_mycomponent",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/reactnative_flatlist_mycomponent",
        description:
          "Lista com FlatList renderizando um componente próprio, com os dados " +
          "passados por propriedade.",
        updated: "2026-11-26",
        tags: ["React Native", "UI mobile"],
      },
      {
        title: "navigation_example_react_native",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/navigation_example_react_native",
        description:
          "Navegação em pilha com duas telas e títulos de rota, usando React " +
          "Navigation.",
        updated: "2026-11-26",
        tags: ["React Native", "Navegação"],
      },
      {
        title: "navigation_stack_send_data_example",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/navigation_stack_send_data_example",
        description:
          "Evolução do exemplo anterior: passagem de objetos como parâmetro " +
          "entre telas.",
        updated: "2026-11-26",
        tags: ["React Native", "Navegação"],
      },
      {
        title: "BasicMobileDrawer",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/BasicMobileDrawer",
        description:
          "Navegação por menu lateral (drawer), com a API estática do React " +
          "Navigation.",
        updated: "2026-11-26",
        tags: ["React Native", "Navegação"],
      },
      {
        title: "ContextReactNative",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/ContextReactNative",
        description:
          "Estado global com Context API: provedor de tema consumido por um " +
          "componente de tela.",
        updated: "2026-11-26",
        tags: ["React Native", "Estado"],
      },
      {
        title: "cartApp_com_AsynStorage",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/cartApp_com_AsynStorage",
        description:
          "Carrinho de compras combinando Context API e navegação nativa em " +
          "pilha.",
        updated: "2026-11-26",
        tags: ["React Native", "Estado"],
      },
      {
        title: "DragonBallZReactNative2026",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/DragonBallZReactNative2026",
        description:
          "Consumo de API REST com Axios, carregando personagens em FlatList " +
          "com componente de cartão.",
        updated: "2026-11-26",
        tags: ["React Native", "API REST"],
      },
      {
        title: "Camera2026REACTNATIVE",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Camera2026REACTNATIVE",
        description:
          "Uso da câmera com expo-camera, incluindo o fluxo de pedido de " +
          "permissão.",
        updated: "2026-11-26",
        tags: ["React Native", "Expo"],
      },
      {
        title: "acelerometro_react_native",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/acelerometro_react_native",
        description:
          "Leitura do acelerômetro com expo-sensors, atualizando a cada 50 ms.",
        updated: "2026-11-26",
        tags: ["React Native", "Expo"],
      },
      {
        title: "geoExampleLocationMAP_REACT_NATIVE",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/geoExampleLocationMAP_REACT_NATIVE",
        description:
          "Geolocalização com expo-location e mapa com marcador via " +
          "react-native-maps.",
        updated: "2026-11-26",
        tags: ["React Native", "Expo"],
      },
      {
        title: "Playlist — Programação Móvel no canal",
        section: "videoaulas",
        type: "video",
        url: "",
        description:
          "Agrupamento das videoaulas de React Native em uma playlist única " +
          "do canal. A organizar.",
        updated: "2026-11-26",
        tags: ["Videoaulas"],
        enabled: false,
      },
      {
        title: "Exemplo comentado — consumo de API com estados",
        section: "codigo",
        type: "code",
        url: "docs/PMOVEL/exemplo-consumo-api.html",
        description:
          "Os quatro estados de uma busca — carregando, erro, vazio e " +
          "sucesso — com cancelamento ao sair da tela e puxar para atualizar.",
        updated: "2026-11-26",
        tags: ["React Native", "API REST"],
      },
      {
        title: "Atividade — Tela de listagem com busca",
        section: "atividades",
        type: "exercise",
        url: "docs/PMOVEL/atividade-tela-de-listagem.html",
        description:
          "Lista filtrável com FlatList, componente próprio e estado vazio. " +
          "Avaliada por rubrica de cinco critérios.",
        updated: "2026-11-26",
        tags: ["React Native", "UI mobile"],
      },
      {
        title: "Documentação oficial do React Native",
        section: "documentacao",
        type: "doc",
        url: "https://reactnative.dev/docs/getting-started",
        description: "Referência de componentes, APIs e guias da plataforma.",
        updated: "2026-08-15",
        tags: ["React Native"],
      },
      {
        title: "Documentação oficial do Expo",
        section: "documentacao",
        type: "doc",
        url: "https://docs.expo.dev/",
        description:
          "Ferramentas de desenvolvimento, builds e serviços usados na disciplina.",
        updated: "2026-08-15",
        tags: ["Expo"],
      },
    ],
  },

  /* ======================================================================
     4. Tópicos em Análise de Sistemas
     ====================================================================== */
  {
    id: "analise-sistemas",
    name: "Tópicos em Análise de Sistemas",
    icon: "workflow",
    hue: 56,
    level: "Graduação — TADS",
    semester: "6º semestre",
    workload: "33h",
    summary:
      "Sistemas de apoio à decisão, business intelligence, verificação e " +
      "validação, testes automatizados e tópicos emergentes na análise de " +
      "sistemas e negócios.",
    tags: [
      "Business intelligence",
      "Apoio à decisão",
      "Verificação e validação",
      "Testes automatizados",
      "Qualidade de software",
    ],

    syllabus: {
      description:
        "Noções de sistemas de apoio à decisão, business intelligence, " +
        "verificação e validação, testes automatizados e tópicos emergentes na " +
        "análise de sistemas e negócios.",
      objectives: [
        "Conhecer os conceitos e saber empregar as ferramentas, metodologias e " +
        "tecnologias da atualidade no campo da Análise de Sistemas.",
      ],
      units: [
        {
          title: "Sistemas de apoio à decisão",
          topics: [
            "Noções de sistemas de apoio à decisão",
            "Informação para a tomada de decisão",
          ],
        },
        {
          title: "Business intelligence",
          topics: [
            "Conceitos de business intelligence",
            "Análise de dados aplicada ao negócio",
          ],
        },
        {
          title: "Verificação e validação",
          topics: [
            "Conceitos de verificação e validação",
            "Qualidade de software aplicada",
          ],
        },
        {
          title: "Testes automatizados e tópicos emergentes",
          topics: [
            "Testes automatizados",
            "Tópicos emergentes na análise de sistemas e negócios",
          ],
        },
      ],
      evaluation:
        "Pré-requisito do componente: Qualidade de Software. Área de formação: " +
        "Análise de Sistemas. 2 aulas semanais, 40 horas-aula.",
      bibliography: [
        "KOSCIANSKI, André; SOARES, Michel dos Santos. Qualidade de software: " +
        "aprenda as metodologias e técnicas mais modernas para o " +
        "desenvolvimento de software. 2. ed. São Paulo, SP: Novatec, 2007. " +
        "395 p. ISBN 9788575221129.",

        "PRESSMAN, Roger S. Engenharia de software: uma abordagem profissional. " +
        "7. ed. Porto Alegre, RS: McGraw-Hill, 2011. 780 p. " +
        "ISBN 9788563308337.",

        "SOMMERVILLE, Ian. Engenharia de software. 9. ed. São Paulo, SP: " +
        "Pearson Prentice Hall, c2011. 529 p. ISBN 9788579361081.",

        "PRIKLADNICKI, Rafael; WILL, Renato; MILANI, Fabiano. Métodos ágeis " +
        "para desenvolvimento de software. Porto Alegre, RS: Bookman, 2014. " +
        "312 p. ISBN 9788582602072. (complementar)",
      ],
    },

    resources: [
      {
        title: "Engenharia de Prompt — material de aula",
        section: "materiais",
        type: "link",
        url: "https://ewbriao1978.github.io/engenharia_de_prompt_aula/",
        description:
          "Página de acesso à apresentação sobre engenharia de prompt: " +
          "conceitos fundamentais, técnicas avançadas, casos práticos e " +
          "orientações de uso. Atende à unidade de tópicos emergentes.",
        updated: "2026-11-26",
        tags: ["Tópicos emergentes", "IA"],
      },
      {
        title: "engenharia_de_prompt_aula",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/engenharia_de_prompt_aula",
        description:
          "Código-fonte da página de engenharia de prompt, em HTML.",
        updated: "2026-11-26",
        tags: ["Tópicos emergentes", "HTML"],
      },
      {
        title: "Guia de verificação e validação",
        section: "materiais",
        type: "doc",
        url: "docs/TAS/guia-verificacao-e-validacao.html",
        description:
          "A distinção entre verificar e validar, custo do defeito por fase, " +
          "técnicas estáticas e dinâmicas, pirâmide de testes e critérios de " +
          "aceitação testáveis.",
        updated: "2026-11-26",
        tags: ["Verificação e validação", "Qualidade de software"],
      },
      {
        title: "Estudo de caso — Apoio à decisão numa rede de livrarias",
        section: "materiais",
        type: "pdf",
        url: "docs/TAS/estudo-de-caso-bi.html",
        description:
          "Caso que acompanha a unidade: quatro decisões de negócio, " +
          "modelagem dimensional em esquema estrela e os limites do BI.",
        updated: "2026-11-26",
        tags: ["Business intelligence", "Apoio à decisão"],
      },
      {
        title: "Slides — Apoio à decisão e business intelligence",
        section: "slides",
        type: "slides",
        url: "docs/TAS/slides-apoio-a-decisao-e-bi.html",
        description:
          "Apresentação de 13 slides: operacional versus analítico, ETL, " +
          "esquema estrela, fato e dimensão, e o que o BI não resolve.",
        updated: "2026-11-26",
        tags: ["Business intelligence", "Apoio à decisão"],
      },
      {
        title: "Slides — Testes automatizados",
        section: "slides",
        type: "slides",
        url: "docs/TAS/slides-testes-automatizados.html",
        description:
          "Apresentação de 13 slides: pirâmide de testes, anatomia de um " +
          "teste, valores-limite, a armadilha da cobertura e testes instáveis.",
        updated: "2026-11-26",
        tags: ["Testes automatizados", "Qualidade de software"],
      },
      {
        title: "Repositório de exemplos da disciplina",
        section: "repositorios",
        type: "repo",
        url: "",
        description:
          "Suíte de testes do estudo de caso e scripts de carga do modelo " +
          "dimensional, para acompanhar as atividades. A publicar.",
        updated: "2026-11-26",
        tags: ["Testes automatizados"],
        enabled: false,
      },
      {
        title: "Playlist — Tópicos em Análise de Sistemas",
        section: "videoaulas",
        type: "video",
        url: "",
        description:
          "Videoaulas da disciplina sobre apoio à decisão, V&V e testes " +
          "automatizados. A gravar.",
        updated: "2026-11-26",
        tags: ["Videoaulas"],
        enabled: false,
      },
      {
        title: "Exemplo comentado — uma suíte de testes do zero",
        section: "codigo",
        type: "code",
        url: "docs/TAS/exemplo-testes-automatizados.html",
        description:
          "Testando uma regra de desconto: três defeitos reais encontrados " +
          "numa função de oito linhas, incluindo a armadilha do ponto " +
          "flutuante com dinheiro.",
        updated: "2026-11-26",
        tags: ["Testes automatizados"],
      },
      {
        title: "Atividade — Plano de testes e verificação de requisitos",
        section: "atividades",
        type: "exercise",
        url: "docs/TAS/atividade-plano-de-testes.html",
        description:
          "Oito requisitos mal escritos para avaliar e reescrever, casos de " +
          "teste por valores-limite e estratégia de automação. Com rubrica.",
        updated: "2026-11-26",
        tags: ["Verificação e validação", "Testes automatizados"],
      },
      {
        title: "Especificação oficial da UML (OMG)",
        section: "documentacao",
        type: "doc",
        url: "https://www.omg.org/spec/UML/",
        description:
          "Fonte normativa da notação; consulta pontual para dúvidas de sintaxe.",
        updated: "2026-08-10",
        tags: ["UML"],
      },
      {
        title: "Guia do Scrum (versão oficial em português)",
        section: "documentacao",
        type: "doc",
        url: "https://scrumguides.org/",
        description: "Texto curto que fundamenta a unidade de processo.",
        updated: "2026-08-10",
        tags: ["Métodos ágeis"],
      },
    ],
  },

  /* ======================================================================
     5. Programação Web Back-End
     ====================================================================== */
  {
    id: "web-backend",
    name: "Programação Web Back-End (Integrado)",
    icon: "globe",
    hue: 110,
    area: "desenvolvimento-web",
    level: "Ensino Médio Integrado — Informática para Internet",
    semester: "3º ano",
    workload: "166h",
    /* Como esta disciplina se diferencia da outra da mesma área — exibido no
       cartão de escolha da página da área. */
    pedagogia:
      "Trilha do Médio Integrado, anual, em três trimestres. Mesmo conteúdo " +
      "de Desenvolvimento Web I, exceto Laravel: PHP e MySQL, CodeIgniter, " +
      "Node.js e Express com Neon ou Supabase, JWT, middlewares e CORS, e " +
      "fecha com a apresentação do NestJS e o trabalho final.",
    /* Níveis do acervo recomendados a esta turma — alimentam a seção
       "Recomendados para esta turma". Ver `nivel` em data/acervo-web.js. */
    niveisSugeridos: ["introdutorio", "intermediario"],
    summary:
      "Arquitetura da web, servidor, protocolo HTTP, arquitetura em camadas, " +
      "frameworks e integração com bancos de dados através de APIs.",
    tags: ["PHP", "MySQL", "CodeIgniter", "Node.js", "Express", "JWT"],

    syllabus: {
      description:
        "Estudos sobre: arquitetura da web. Instalação e configuração de " +
        "servidor web. Protocolo HTTP. Linguagens de programação e utilitários " +
        "para desenvolvimento web no servidor. Arquitetura em camadas. " +
        "Utilização de bibliotecas e frameworks. Integração com bancos de " +
        "dados e outras aplicações através de APIs.",
      objectives: [
        "Desenvolver aplicações web acessíveis na intranet e na internet.",
      ],
      units: [
        {
          title: "1º trimestre — PHP, MySQL e introdução ao CodeIgniter",
          topics: [
            "PHP básico, com revisão de HTML e CSS",
            "Conexão com o banco de dados MySQL",
            "Criação de uma aplicação CRUD",
            "Introdução ao CodeIgniter",
          ],
        },
        {
          title: "2º trimestre — CodeIgniter e Node.js",
          topics: [
            "CodeIgniter: controller, model, view e CRUD",
            "Node.js e Express",
            "Banco de dados PostgreSQL na nuvem com Neon ou Supabase",
          ],
        },
        {
          title: "3º trimestre — Segurança, integração e trabalho final",
          topics: [
            "Autenticação com JWT e middlewares",
            "CORS: exemplo de um front-end conectado ao back-end",
            "Apresentação do NestJS",
            "Trabalho final",
          ],
        },
      ],
      evaluation:
        "Por trimestre: trabalho pontual de desenvolvimento (30%), trabalho de " +
        "programação de um sistema completo integrado a banco de dados (60%) " +
        "e avaliação qualitativa de interação (10%).",
      bibliography: [
        "DALL'OGLIO, Pablo. PHP: programando com orientação a objetos. 2. ed. " +
        "São Paulo: Novatec, 2009.",

        "DAVIS, Michele; PHILLIPS, Jon. Aprendendo PHP & MySQL. 1. ed. " +
        "Rio de Janeiro: Alta Books, 2008.",

        "MITCHELL, Lorna. Web Services em PHP: APIs para a web moderna. " +
        "1. ed. São Paulo: Novatec, 2013.",

        "GABARDO, Ademir. PHP e MVC com CodeIgniter. 1. ed. São Paulo: " +
        "Novatec, 2012. (complementar)",

        "PEREIRA, Caio. Aplicações web real-time com Node.js. Casa do Código, " +
        "2013. (indicada no plano de ensino do componente)",
      ],
    },

    /* Os materiais desta disciplina vivem no acervo compartilhado da área
       Desenvolvimento Web — data/acervo-web.js —, onde cada item declara
       `disciplinas: ["web-backend", ...]`. Assim um material usado nas duas
       disciplinas é cadastrado uma única vez. `resources` continua valendo
       para material exclusivo desta turma (basta acrescentar itens aqui).  */
    resources: [],
  },
];

/** Acesso direto por id — usado pela página de disciplina. */
export const disciplineById = Object.fromEntries(
  disciplines.map((discipline) => [discipline.id, discipline])
);
