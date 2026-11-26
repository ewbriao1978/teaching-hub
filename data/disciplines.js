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
 *     level:    "Graduação",
 *     semester: "2026.2",
 *     workload: "80h",
 *     summary:  "Uma frase sobre a disciplina.",
 *     tags:     ["Node.js", "REST"],      // tecnologias — entram na pesquisa
 *     syllabus: { ... },                  // apresentação e ementa (ver abaixo)
 *     resources: [ ... ]                  // materiais (ver abaixo)
 *   }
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
    name: "Desenvolvimento de Aplicativos Web I",
    icon: "server",
    hue: 161,
    level: "Graduação — TADS",
    semester: "4º semestre",
    workload: "66h",
    summary:
      "Arquitetura da web, protocolo HTTP e servidor, linguagem de script no " +
      "servidor, dados de sessão, integração com SGBDs e noções de frameworks.",
    tags: ["Node.js", "Express", "Prisma", "HTTP", "Sessão", "SGBD"],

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
          title: "Arquitetura da web e servidor",
          topics: [
            "Arquitetura da web",
            "Noções do protocolo HTTP",
            "Funcionamento de um servidor web",
          ],
        },
        {
          title: "Script no servidor",
          topics: [
            "Linguagem de script para desenvolvimento web no servidor",
            "Modelo de execução do Node.js",
            "Módulos, npm e scripts de projeto",
          ],
        },
        {
          title: "Sessão e integração com dados",
          topics: [
            "Dados de sessão",
            "Integração com SGBDs e outras fontes de dados",
            "Autenticação e proteção de rotas",
          ],
        },
        {
          title: "Noções de web frameworks",
          topics: [
            "Rotas, middlewares e organização em camadas",
            "Uso de ORM para acesso a dados",
            "Aplicações que produzem e consomem JSON",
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

    resources: [
      {
        title: "Roteiro do projeto incremental",
        section: "materiais",
        type: "doc",
        url: "docs/DWEB1/roteiro-projeto-incremental.html",
        description:
          "As três entregas do semestre: servidor e requisições, persistência " +
          "e sessão, framework e camadas. Com requisitos e pesos.",
        updated: "2026-11-26",
        tags: ["Projeto", "Avaliação"],
      },
      {
        title: "Checklist de revisão de aplicação web",
        section: "materiais",
        type: "pdf",
        url: "docs/DWEB1/checklist-revisao-aplicacao-web.html",
        description:
          "A lista usada na correção: HTTP e status, validação, banco, " +
          "autenticação, organização e segredos de configuração.",
        updated: "2026-11-26",
        tags: ["Boas práticas", "Segurança"],
      },
      {
        title: "Slides — O ciclo da requisição: middlewares e erros",
        section: "slides",
        type: "slides",
        url: "docs/DWEB1/slides-middlewares-e-erros.html",
        description:
          "Apresentação de 12 slides: a requisição como esteira, next(), " +
          "ordem dos middlewares e tratamento central de erros.",
        updated: "2026-11-26",
        tags: ["Express", "Node.js"],
      },
      {
        title: "Aula0EXPRESS_INTEGRADO_2026",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula0EXPRESS_INTEGRADO_2026",
        description:
          "Servidor Express mínimo — ponto de partida da disciplina.",
        updated: "2026-11-26",
        tags: ["Express", "Node.js"],
      },
      {
        title: "Aula1SemBancoDeDadosNodeINTEGRADO2026",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula1SemBancoDeDadosNodeINTEGRADO2026",
        description:
          "Express com bcrypt, ainda sem banco de dados: hash de senha.",
        updated: "2026-11-26",
        tags: ["Express", "Segurança"],
      },
      {
        title: "aula-basico-controller-nodejs-API",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/aula-basico-controller-nodejs-API",
        description: "Organização da API em controllers.",
        updated: "2026-11-26",
        tags: ["Express", "REST"],
      },
      {
        title: "Aula-middleware",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula-middleware",
        description:
          "Middlewares com Express e renderização de views com Handlebars.",
        updated: "2026-11-26",
        tags: ["Express", "Node.js"],
      },
      {
        title: "Aula1-CRUD_PROG_WEBBACKEND",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula1-CRUD_PROG_WEBBACKEND",
        description: "CRUD completo com o ORM Sequelize e MySQL.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },
      {
        title: "local_postgreSQL_prisma",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/local_postgreSQL_prisma",
        description:
          "Prisma com PostgreSQL e adapter pg — o banco previsto na ementa.",
        updated: "2026-11-26",
        tags: ["Prisma", "PostgreSQL"],
      },
      {
        title: "Aula-prisma-Integrado2026-uma-tabela",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula-prisma-Integrado2026-uma-tabela",
        description: "Primeiro contato com o Prisma, modelando uma única tabela.",
        updated: "2026-11-26",
        tags: ["Prisma", "Express"],
      },
      {
        title: "VIDEOPRISMA-two-tables",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/VIDEOPRISMA-two-tables",
        description:
          "Prisma com duas tabelas relacionadas. Acompanha a videoaula homônima.",
        updated: "2026-11-26",
        tags: ["Prisma", "Express"],
      },
      {
        title: "nestNeonPrisma7.10",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/nestNeonPrisma7.10",
        description: "NestJS com Prisma 7.10 e adapter Neon.",
        updated: "2026-11-26",
        tags: ["NestJS", "Prisma"],
      },
      {
        title: "NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca",
        description:
          "API REST de biblioteca com NestJS 11, Prisma 7.10, JWT e Guard " +
          "global; quatro tabelas com relações 1:1 e 1:N, código comentado. " +
          "É o projeto da série de videoaulas de NestJS.",
        updated: "2026-11-26",
        tags: ["NestJS", "Prisma", "Segurança"],
      },
      {
        title: "api-auth-mvp-jwt",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/api-auth-mvp-jwt",
        description:
          "Projeto fullstack: backend Express com jsonwebtoken e CORS, mais " +
          "o frontend que o consome.",
        updated: "2026-11-26",
        tags: ["Express", "Segurança"],
      },
      {
        title: "websockets_example_frontend_backend",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/websockets_example_frontend_backend",
        description:
          "Servidor Socket.IO com cliente móvel, demonstrando comunicação em " +
          "tempo real.",
        updated: "2026-11-26",
        tags: ["Node.js", "WebSockets"],
      },
      {
        title: "financeres-docker",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/financeres-docker",
        description:
          "Aplicação Node em contêiner — exemplo de empacotamento do ambiente " +
          "de execução.",
        updated: "2026-11-26",
        tags: ["Docker", "Node.js"],
      },
      {
        title: "aula0-express",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/aula0-express",
        description:
          "Servidor Express mínimo, ponto de partida para a primeira entrega " +
          "do projeto.",
        updated: "2026-11-26",
        tags: ["Express", "Node.js"],
      },
      {
        title: "Remoção de itens com PostgreSQL",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=5e6SHEcYHCs",
        description: "Demonstração pontual com Postgres. Gravada em 2023 (6 min).",
        updated: "2026-11-26",
        tags: ["PostgreSQL"],
      },
      {
        title: "Servidor Node.js + Prisma + MySQL, duas tabelas (1/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=5G3L7SGMZXE",
        description:
          "Modelagem e consultas com duas tabelas relacionadas. Gravada em 2025 " +
          "(45 min).",
        updated: "2026-11-26",
        tags: ["Prisma", "Node.js", "MySQL"],
      },
      {
        title: "Servidor Node.js + Prisma + MySQL, duas tabelas (2/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=BDScBhL_Vp0",
        description:
          "Continuação da construção do servidor com Prisma. Gravada em 2025 " +
          "(36 min).",
        updated: "2026-11-26",
        tags: ["Prisma", "Node.js", "MySQL"],
      },
      {
        title: "Prisma com MySQL, Express e adapter — organização de pastas",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=Zo6vD28nHN4",
        description:
          "Uso de adapter e estruturação do projeto em camadas. Gravada em 2026 " +
          "(46 min).",
        updated: "2026-11-26",
        tags: ["Prisma", "Express", "Boas práticas"],
      },
      {
        title: "Prisma 7.10.0 com Node.js e Express",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=qRG79KvXl04",
        description:
          "Aula completa sobre a versão 7.10 do Prisma. Gravada em 2026 (78 min).",
        updated: "2026-11-26",
        tags: ["Prisma", "Node.js", "Express"],
      },
      {
        title: "NestJS + Prisma 7.10 + JWT (1/3) — setup inicial",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=8uDZQ9-PpnA",
        description:
          "Primeira parte da série de NestJS com autenticação. Gravada em 2026 " +
          "(51 min).",
        updated: "2026-11-26",
        tags: ["NestJS", "Prisma", "Segurança"],
      },
      {
        title: "NestJS + Prisma 7.10 + JWT (2/3) — auth, registro, login e perfis",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=Ow383CeenKc",
        description:
          "Autenticação por token e tabela de perfis. Gravada em 2026 (40 min).",
        updated: "2026-11-26",
        tags: ["NestJS", "Segurança"],
      },
      {
        title: "NestJS + Prisma 7.10 + JWT (3/3) — CRUD de livros e empréstimos",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=PdKxWNs-84A",
        description:
          "Terceira parte da série, com o CRUD completo do domínio. Gravada em " +
          "2026 (52 min).",
        updated: "2026-11-26",
        tags: ["NestJS", "Prisma"],
      },
      {
        title: "Playlist — Aplicativos Web I no canal",
        section: "videoaulas",
        type: "video",
        url: "",
        description:
          "Agrupamento das videoaulas da disciplina em uma playlist única do " +
          "canal, na ordem do projeto. A organizar.",
        updated: "2026-11-26",
        tags: ["Videoaulas"],
        enabled: false,
      },
      {
        title: "Exemplo comentado — schema, migração e seed com Prisma",
        section: "codigo",
        type: "code",
        url: "docs/DWEB1/exemplo-prisma-migracao-seed.html",
        description:
          "Ciclo completo com duas entidades relacionadas: schema anotado, " +
          "migração gerada, seed idempotente e consulta com relação.",
        updated: "2026-11-26",
        tags: ["Prisma", "MySQL"],
      },
      {
        title: "Laboratório — Autenticação e controle de sessão",
        section: "atividades",
        type: "exercise",
        url: "docs/DWEB1/laboratorio-autenticacao.html",
        description:
          "Roteiro em cinco etapas: tabela de usuários, hash com bcrypt, " +
          "login, proteção de rotas e logout. Com entrega definida.",
        updated: "2026-11-26",
        tags: ["Segurança", "Sessão"],
      },
      {
        title: "Guia oficial do Express (pt-BR)",
        section: "documentacao",
        type: "doc",
        url: "https://expressjs.com/pt-br/",
        description: "Referência de rotas, middlewares e configuração do framework.",
        updated: "2026-08-18",
        tags: ["Express"],
      },
      {
        title: "Documentação da API do Node.js",
        section: "documentacao",
        type: "doc",
        url: "https://nodejs.org/docs/latest/api/",
        description: "Referência dos módulos nativos usados na disciplina.",
        updated: "2026-08-18",
        tags: ["Node.js"],
      },
    ],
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
        title: "cartApp_com_AsynStorage",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/cartApp_com_AsynStorage",
        description:
          "Aplicativo de referência reunindo navegação em pilha, Context API " +
          "e persistência local.",
        updated: "2026-11-26",
        tags: ["React Native", "Estado"],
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
    name: "Programação Web Back-End",
    icon: "globe",
    hue: 110,
    level: "Ensino Médio Integrado — Informática para Internet",
    semester: "3º ano",
    workload: "166h",
    summary:
      "Arquitetura da web, servidor, protocolo HTTP, arquitetura em camadas, " +
      "frameworks e integração com bancos de dados através de APIs.",
    tags: ["PHP", "MySQL", "CodeIgniter", "Laravel", "Node.js", "APIs"],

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
          title: "1º bimestre — PHP e banco de dados",
          topics: [
            "Revisão de PHP e de anotações HTML e CSS",
            "Revisão do banco de dados MySQL",
            "Criação de uma aplicação CRUD",
            "Introdução ao CodeIgniter",
          ],
        },
        {
          title: "2º bimestre — CodeIgniter",
          topics: [
            "Controller e View",
            "Models e banco de dados",
            "CRUD em CodeIgniter",
            "Introdução ao Laravel",
          ],
        },
        {
          title: "3º bimestre — Laravel",
          topics: [
            "Introdução ao Laravel",
            "CRUD em Laravel",
            "Introdução ao Node.js",
          ],
        },
        {
          title: "4º bimestre — Node.js",
          topics: [
            "Node.js e Express",
            "Banco de dados MongoDB",
            "CRUD",
          ],
        },
      ],
      evaluation:
        "Por bimestre: trabalho pontual de desenvolvimento (30%), trabalho de " +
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

    resources: [
      /* --- 1º bimestre: PHP e MySQL --- */
      {
        title: "Introdução ao PHP",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=qM_l1tz3Snk",
        description: "Primeira aula da linguagem. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
      {
        title: "Strings em PHP",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=K8iQIMeG4lQ",
        description: "Manipulação de cadeias de caracteres. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
      {
        title: "Arrays em PHP",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=-ppudhSg98c",
        description: "Estruturas de dados indexadas e associativas. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
      {
        title: "Sessions em PHP",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=zGg9lICkXkE",
        description: "Controle de sessão do usuário. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
      {
        title: "Aula de MySQL básica",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=FYeqEcN6Dkk",
        description: "Fundamentos do banco de dados relacional. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["MySQL"],
      },
      {
        title: "Formulários com MySQL",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=TI-yyJ8HSCk",
        description: "Integração entre formulários e banco de dados. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL"],
      },
      {
        title: "PHP + MySQL + Bootstrap",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=ix3qywIz6-Y",
        description: "Aplicação web com interface baseada em Bootstrap. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL", "Bootstrap"],
      },
      {
        title: "Sistema com login e administração — PHP + MySQL + Bootstrap",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=fm-zYk7q-0s",
        description: "Área autenticada e painel de administração. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL", "Bootstrap"],
      },
      {
        title: "HTML + PHP + MySQL",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=oDXQ68juHlU",
        description: "Revisão integrada das três tecnologias. Gravada em 2025.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL"],
      },

      /* --- 2º bimestre: CodeIgniter --- */
      {
        title: "Introdução ao CodeIgniter 4.0",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=IYCEfsvNa9A",
        description: "Primeiras impressões do framework. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — ajustes iniciais, views, headers e footers",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=Oy4cFBapFkY",
        description: "Estrutura básica das views do projeto. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — view de registro e ajustes no controlador",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=IQcFvkKq6EY",
        description: "Formulário de cadastro de produto e seu controlador. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — model e inserção no banco de dados",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=EAk3WOyYPps",
        description: "Camada de modelo e gravação de registros. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "MySQL"],
      },
      {
        title: "CodeIgniter — view de apresentação dos produtos",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=-OfP4q4S9nU",
        description: "Listagem dos registros cadastrados. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — FlashData e remoção de produto",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=AvaVjPdks6o",
        description: "Mensagens temporárias e exclusão de registros. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — validação de formulário",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=xvmdZptzLXA",
        description: "Regras de validação de entrada. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — formulário de edição e atualização",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=lhKHz4sGTy4",
        description: "Fluxo de update dos dados. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "CodeIgniter — busca por título e ordenação",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=gL6F3a7zaM0",
        description: "Consulta filtrada e ordenação de resultados. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "MySQL"],
      },
      {
        title: "CRUD completo em CodeIgniter 4",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=2H-7UKY2kcE",
        description: "Fechamento do ciclo completo no framework. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "Introdução ao CodeIgniter (1/3)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=5FDs_Es1GjE",
        description: "Primeira parte da série atualizada. Gravada em 2025.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "Introdução ao CodeIgniter (2/3)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=_dTHMBUmMWQ",
        description: "Segunda parte da série atualizada. Gravada em 2025.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "Introdução ao CodeIgniter (3/3)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=nf0dgtWmAA8",
        description: "Terceira parte da série atualizada. Gravada em 2025.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },

      /* --- 3º bimestre: Laravel --- */
      {
        title: "Introdução ao Laravel — Model, View, Controller",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=nYTqdUXZgwM",
        description: "O padrão MVC aplicado no framework. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — primeiras impressões",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=fDkruSLSeew",
        description: "Panorama inicial do framework. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — views e Blade",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=MiY3N933zQY",
        description: "Sistema de templates do Laravel. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — formulário de registro de produtos",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=tDkiGhlXAfM",
        description: "Construção do formulário de cadastro. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — salvando dados no MySQL",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=3TQO_Bu3u5w",
        description: "Persistência dos registros no banco. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "Laravel — atualizando a FormView e apresentando produtos",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=fayhBYw0JNI",
        description: "Listagem e ajustes na view do formulário. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — removendo produto do banco de dados",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=EQrby16h3-Y",
        description: "Exclusão de registros. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "Laravel — validação de formulário",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=pBRuRevjG9Y",
        description: "Regras de validação de entrada. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — formulário de edição e update",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=cwT_FO7ufgE",
        description: "Fluxo de atualização de produto. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel — busca de produtos por parte do título",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=vreYSCmrrl0",
        description: "Consulta parcial por texto. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "Laravel — ordenação alfabética dos títulos",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=2T61HBfekt0",
        description: "Classificação dos resultados. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "CRUD completo em Laravel com MySQL (1/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=oBkbyfIreCU",
        description: "Primeira parte do ciclo completo. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "CRUD completo em Laravel com MySQL (2/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=qWWcdphKCdY",
        description: "Segunda parte do ciclo completo. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "Laravel 2026 — home e apresentação dos dados (1/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=LmJPX4kmNJk",
        description: "Série atualizada: construção da home. Gravada em 2026.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Laravel 2026 — inserção, remoção e edição (2/2)",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=mWoQ2Hhwctw",
        description: "Série atualizada: operações sobre os dados. Gravada em 2026.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "CodeIgniter versus Laravel — breve comparação",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=ok9JvkR6TeY",
        description:
          "Comparativo entre os dois frameworks estudados nos bimestres 2 e 3. " +
          "Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "Laravel"],
      },

      /* --- 4º bimestre: Node.js (mesmos vídeos de Desenvolvimento Backend) --- */
      {
        title: "Introdução ao Node.js e ao framework Express",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=k7REx5nzpIA",
        description:
          "Fundamentos da plataforma, com um exemplo de uso. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Node.js", "Express"],
      },
      {
        title: "Aula inicial de Node.js + Express — mini-CRUD",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=9ne6lxzjI0w",
        description: "Construção de um CRUD mínimo. Gravada em 2025.",
        updated: "2026-11-26",
        tags: ["Node.js", "Express"],
      },
      {
        title: "CRUD completo (1/6) — configuração e comunicação com o banco",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=Tzob1l_Ybvg",
        description: "Primeira parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Node.js", "Express", "MySQL"],
      },
      {
        title: "CRUD completo (2/6) — roteamento e views com Handlebars",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=exek0M7Fqmo",
        description: "Segunda parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },
      {
        title: "CRUD completo (3/6) — validação e registro",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=9YeYsBEKqkM",
        description: "Terceira parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },
      {
        title: "CRUD completo (4/6) — sessão de usuário e remoção",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=RI-si_oxit4",
        description: "Quarta parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },
      {
        title: "CRUD completo (5/6) — editar e inserir",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=nrbnIw5w5Ck",
        description: "Quinta parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },
      {
        title: "CRUD completo (6/6) — sessão de administração",
        section: "videoaulas",
        type: "video",
        url: "https://www.youtube.com/watch?v=vBJfcc-PftI",
        description:
          "Sexta e última parte da série Node.js + Express + MySQL. Gravada em 2020.",
        updated: "2026-11-26",
        tags: ["Express", "MySQL"],
      },

      /* --- repositórios: 1º bimestre (PHP e MySQL) --- */
      {
        title: "phpbasico",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/phpbasico",
        description:
          "Fundamentos da linguagem em três módulos: aula0, aula_html e json.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
      {
        title: "oop_php_basica",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/oop_php_basica",
        description:
          "Orientação a objetos em PHP com as classes Pessoa, Aluno e Garagem, " +
          "acompanhada de slides.",
        updated: "2026-11-26",
        tags: ["PHP", "POO"],
      },
      {
        title: "TADS2026_MYSQL_PURE_PHP",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/TADS2026_MYSQL_PURE_PHP",
        description:
          "CRUD em PHP puro — conexão, inserir, listar, editar, atualizar e " +
          "excluir — com o script usuarios.sql.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL"],
      },
      {
        title: "aulabackend_PHP_MYSQL_2025",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/aulabackend_PHP_MYSQL_2025",
        description:
          "CRUD com camada de conexão, script SQL e um arquivo de comandos " +
          "MySQL usados em aula.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL"],
      },
      {
        title: "Aula_2026_Mar_PHPMYSQL",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula_2026_Mar_PHPMYSQL",
        description:
          "PHP, MySQL e HTML em conjunto, com orientação de instalação do XAMPP.",
        updated: "2026-11-26",
        tags: ["PHP", "MySQL"],
      },

      /* --- repositórios: 2º bimestre (CodeIgniter) --- */
      {
        title: "Aula_CodeIgniter_2026_form_basica",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/Aula_CodeIgniter_2026_form_basica",
        description:
          "Formulário básico em CodeIgniter 4: rotas, controlador Home e views. " +
          "O README indica os vídeos correspondentes.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "PHP"],
      },
      {
        title: "CRUD_codeigniter_2025",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/CRUD_codeigniter_2025",
        description: "Projeto CodeIgniter 4 com o ciclo CRUD no controlador Home.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "MySQL"],
      },
      {
        title: "LoginCodeigniter2026Prj",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/LoginCodeigniter2026Prj",
        description: "Projeto CodeIgniter 4 de autenticação de usuário.",
        updated: "2026-11-26",
        tags: ["CodeIgniter", "Segurança"],
      },
      {
        title: "UploadProjectCodeigniter2026",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/UploadProjectCodeigniter2026",
        description: "Projeto CodeIgniter 4 de upload de arquivos.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },

      /* --- repositórios: 3º bimestre (Laravel) --- */
      {
        title: "LARAVEL_CRUD_2026_BASICO",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/LARAVEL_CRUD_2026_BASICO",
        description: "Projeto Laravel com CRUD básico.",
        updated: "2026-11-26",
        tags: ["Laravel", "PHP"],
      },
      {
        title: "meu_projeto_laravel_2026_TADS",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/meu_projeto_laravel_2026_TADS",
        description: "Projeto Laravel da turma, organizado em MyController.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "crud-funcionarios-laravel",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/crud-funcionarios-laravel",
        description:
          "CRUD de funcionários em Laravel, com FuncionarioController.",
        updated: "2026-11-26",
        tags: ["Laravel", "MySQL"],
      },
      {
        title: "LARAVEL_DOCKERIZADO_2026",
        section: "repositorios",
        type: "repo",
        url: "https://github.com/ewbriao1978/LARAVEL_DOCKERIZADO_2026",
        description:
          "Projeto Laravel com ambiente em contêiner, definido em compose.yaml.",
        updated: "2026-11-26",
        tags: ["Laravel", "Docker"],
      },

      /* --- documentação oficial --- */
      {
        title: "Documentação oficial do CodeIgniter",
        section: "documentacao",
        type: "doc",
        url: "https://codeigniter.com/",
        description: "Framework PHP usado no 2º bimestre. Consta da bibliografia.",
        updated: "2026-11-26",
        tags: ["CodeIgniter"],
      },
      {
        title: "Documentação oficial do Laravel",
        section: "documentacao",
        type: "doc",
        url: "https://laravel.com/",
        description: "Framework PHP usado no 3º bimestre. Consta da bibliografia.",
        updated: "2026-11-26",
        tags: ["Laravel"],
      },
      {
        title: "Manual oficial do PHP (pt-BR)",
        section: "documentacao",
        type: "doc",
        url: "https://www.php.net/manual/pt_BR/",
        description: "Referência da linguagem, para consulta durante as aulas.",
        updated: "2026-11-26",
        tags: ["PHP"],
      },
    ],
  },
];

/** Acesso direto por id — usado pela página de disciplina. */
export const disciplineById = Object.fromEntries(
  disciplines.map((discipline) => [discipline.id, discipline])
);
