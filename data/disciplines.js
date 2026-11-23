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
 *     demo:        true           // marque como demonstrativo enquanto não houver link real
 *   }
 *
 *   Itens com `demo: true` recebem o selo "Demonstrativo" e NÃO são clicáveis,
 *   justamente para não sugerir a existência de um arquivo que ainda não existe.
 */

export const disciplines = [
  /* ======================================================================
     1. Organização de Computadores
     ====================================================================== */
  {
    id: "orgcomp",
    name: "Organização de Computadores",
    code: "ORG-201",
    icon: "braces",
    hue: 263,
    level: "Graduação",
    semester: "Recorrente",
    workload: "2h semanais",
    summary:
      "Fundamentos de Organização de Computadores, memória, barramentos, ULA, " + 
      " CPU, Unidade de Controle, Linguagem Assembler",
    tags: ["asm", "CPU", "Arquitetura de Computadores"],

    syllabus: {
      description:[
        "Entender a organização de computadores, seus componentes e desenvolver " +
        "uma visão crítica sobre os requisitos de desempenho associados a um sistema computacional."], 
      objectives: [
        "Estrutura básica de computadores. A Unidade Central de Processamento." + 
        " Estruturas de barramentos. Organização de memória. Sistemas de " + 
        "entrada/saída. Suporte ao sistema operacional. Padrões de arquiteturas." +
        "Introdução a arquiteturas dedicadas.Linguagem de montagem."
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
        "Um artigo (100%) do primeiro bimestre" +
        "Apresentação (100%) do segundo bimestre.",
      bibliography: [
        "TANENBAUM, Andrew S.; AUSTIN, Todd. Organização estruturada de " +
        "computadores. 6. ed. São Paulo, SP: Pearson Prentice Hall, 2013. xii," +
        "449 p. ISBN 9788581435398.",

        "MONTEIRO, Mário A. Introdução à organização de computadores." +
        "5.ed. Rio de Janeiro, RJ: LTC, c2007. xiv, 698 p. ISBN 9788521615439.",

        "WEBER, Raul Fernando. Fundamentos de arquitetura de computadores. 4 ed. " +
        "Porto Alegre, RS : Bookman, 2012. ISBN: 978-8540701427.",

      ],
    },

    resources: [
      {
        title: "Apostila — Lógica de programação do zero",
        section: "materiais",
        type: "pdf",
        url: "#",
        description:
          "Material-base da unidade 1, com exercícios resolvidos passo a passo.",
        updated: "2026-11-10",
        tags: ["Lógica de programação"],
        demo: true,
      },
      {
        title: "Guia de estilo e boas práticas da disciplina",
        section: "materiais",
        type: "doc",
        url: "#",
        description:
          "Convenções de nomes, indentação e comentários exigidas nas entregas.",
        updated: "2026-09-02",
        tags: ["Python", "Boas práticas"],
        demo: true,
      },
      {
        title: "Simulador NEANDER em javascript",
        section: "materiais",
        type: "ferramentas",
        url: "https://elmord.org/code/neander/plain/neander.html",
        description: "Simulador Neander.",
        updated: "2026-11-23",
        tags: ["Neander"],
        demo: false,
      },
      {
        title: "Aula 07 — Listas e dicionários",
        section: "slides",
        type: "slides",
        url: "#",
        description:
          "Comparativo entre estruturas e critérios de escolha para cada caso.",
        updated: "2026-11-18",
        tags: ["Estruturas de dados"],
        demo: true,
      },
      {
        title: "Materiais para estudo , slides",
        section: "repositorios",
        type: "repo",
        url: "",
        description:
          "Repositório com todos os códigos desenvolvidos em aula, por unidade.",
        updated: "2026-11-17",
        tags: ["Python", "Git"],
        demo: true,
      },
      {
        title: "Playlist — Introdução à Programação",
        section: "videoaulas",
        type: "video",
        url: "#",
        description:
          "Sequência de videoaulas curtas acompanhando as unidades 1 e 2.",
        updated: "2026-10-28",
        tags: ["Python"],
        demo: true,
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
        title: "Exemplo comentado — teste de mesa automatizado",
        section: "codigo",
        type: "code",
        url: "#",
        description:
          "Script que imprime o estado das variáveis a cada iteração do laço.",
        updated: "2026-10-14",
        tags: ["Python", "Depuração"],
        demo: true,
      },
      {
        title: "Lista 04 — Repetição e acumuladores",
        section: "atividades",
        type: "exercise",
        url: "#",
        description: "Dez exercícios progressivos com gabarito comentado.",
        updated: "2026-11-12",
        tags: ["Algoritmos"],
        demo: true,
      },
      {
        title: "Projeto final — Sistema de notas em terminal",
        section: "atividades",
        type: "exercise",
        url: "#",
        description:
          "Especificação, critérios de avaliação e prazo de entrega do projeto.",
        updated: "2026-11-19",
        tags: ["Python", "Projeto"],
        demo: true,
      },
    ],
  },

  /* ======================================================================
     2. Desenvolvimento Backend
     ====================================================================== */
  {
    id: "backend",
    name: "Desenvolvimento Backend",
    code: "BKD-204",
    icon: "server",
    hue: 161,
    level: "Graduação",
    semester: "2026.2",
    workload: "80h",
    summary:
      "Construção de APIs REST com Node.js e Express, persistência em " +
      "PostgreSQL via Prisma ORM e publicação com Docker.",
    tags: ["Node.js", "Express", "PostgreSQL", "Prisma", "REST", "Docker"],

    syllabus: {
      description:
        "A disciplina percorre o ciclo completo de uma API: modelagem de dados, " +
        "implementação de rotas, validação, autenticação, testes e " +
        "empacotamento em contêiner. O projeto evolui aula a aula até um serviço " +
        "publicável.",
      objectives: [
        "Projetar e implementar APIs REST coerentes com o padrão HTTP.",
        "Modelar e consultar bases relacionais com um ORM.",
        "Aplicar validação, tratamento de erros e registro de logs.",
        "Empacotar e executar a aplicação em contêineres Docker.",
      ],
      units: [
        {
          title: "Fundamentos do servidor",
          topics: [
            "Modelo de execução do Node.js e loop de eventos",
            "Módulos, npm e scripts de projeto",
            "Variáveis de ambiente e configuração",
          ],
        },
        {
          title: "APIs REST com Express",
          topics: [
            "Rotas, middlewares e roteadores",
            "Verbos, códigos de status e idempotência",
            "Validação de entrada e tratamento central de erros",
          ],
        },
        {
          title: "Persistência de dados",
          topics: [
            "Modelagem relacional e normalização",
            "Prisma schema, migrações e seeds",
            "Consultas, relações e transações",
          ],
        },
        {
          title: "Qualidade e publicação",
          topics: [
            "Testes de integração da API",
            "Dockerfile e docker compose",
            "Observabilidade básica e variáveis de ambiente em produção",
          ],
        },
      ],
      evaluation:
        "Projeto incremental em três entregas (70%), questionários de leitura " +
        "(10%) e apresentação técnica final (20%).",
      bibliography: [
        "Documentação oficial do Node.js — nodejs.org/docs",
        "Documentação oficial do Express — expressjs.com",
        "Documentação oficial do Prisma ORM — prisma.io/docs",
      ],
    },

    resources: [
      {
        title: "Roteiro do projeto incremental da disciplina",
        section: "materiais",
        type: "doc",
        url: "#",
        description:
          "Descrição das três entregas, requisitos funcionais e critérios técnicos.",
        updated: "2026-11-14",
        tags: ["REST", "Projeto"],
        demo: true,
      },
      {
        title: "Checklist de revisão de API",
        section: "materiais",
        type: "pdf",
        url: "#",
        description:
          "Itens verificados na correção: status, contratos, erros e segurança.",
        updated: "2026-10-30",
        tags: ["REST", "Boas práticas"],
        demo: true,
      },
      {
        title: "Aula 05 — Middlewares e tratamento de erros",
        section: "slides",
        type: "slides",
        url: "#",
        description:
          "Fluxo de requisição no Express e centralização do tratamento de erros.",
        updated: "2026-11-11",
        tags: ["Express", "Node.js"],
        demo: true,
      },
      {
        title: "bkd204-api-exemplo",
        section: "repositorios",
        type: "repo",
        url: "#",
        description:
          "API de referência com Express, Prisma e PostgreSQL, organizada em camadas.",
        updated: "2026-11-19",
        tags: ["Node.js", "Express", "Prisma"],
        demo: true,
      },
      {
        title: "bkd204-docker-lab",
        section: "repositorios",
        type: "repo",
        url: "#",
        description:
          "Ambiente com docker compose (API + PostgreSQL) usado nos laboratórios.",
        updated: "2026-11-06",
        tags: ["Docker", "PostgreSQL"],
        demo: true,
      },
      {
        title: "Playlist — Construindo uma API REST do zero",
        section: "videoaulas",
        type: "video",
        url: "#",
        description:
          "Oito vídeos acompanhando a construção da API de referência.",
        updated: "2026-11-03",
        tags: ["Express", "REST"],
        demo: true,
      },
      {
        title: "Exemplo — migração e seed com Prisma",
        section: "codigo",
        type: "code",
        url: "#",
        description:
          "Schema comentado, comando de migração e script de carga inicial.",
        updated: "2026-10-22",
        tags: ["Prisma", "PostgreSQL"],
        demo: true,
      },
      {
        title: "Laboratório 03 — Autenticação por token",
        section: "atividades",
        type: "exercise",
        url: "#",
        description:
          "Implementação de login com JWT e proteção de rotas privadas.",
        updated: "2026-11-16",
        tags: ["Node.js", "Segurança"],
        demo: true,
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
    name: "Desenvolvimento Mobile",
    code: "MOB-305",
    icon: "smartphone",
    hue: 312,
    level: "Graduação",
    semester: "2026.2",
    workload: "60h",
    summary:
      "Aplicações móveis multiplataforma com React Native e Expo: navegação, " +
      "estado, consumo de APIs e publicação.",
    tags: ["React Native", "Expo", "JavaScript", "UI mobile", "Android"],

    syllabus: {
      description:
        "Desenvolvimento de aplicativos multiplataforma com foco em experiência " +
        "de uso em telas pequenas. Parte da composição de interfaces, avança para " +
        "navegação e estado e termina com integração a uma API e geração de build.",
      objectives: [
        "Compor interfaces móveis responsivas e acessíveis.",
        "Estruturar navegação entre telas e fluxos de usuário.",
        "Consumir APIs REST tratando carregamento, erro e cache simples.",
        "Gerar builds de teste e preparar a publicação do aplicativo.",
      ],
      units: [
        {
          title: "Plataforma e ambiente",
          topics: [
            "Panorama do desenvolvimento móvel multiplataforma",
            "Configuração do ambiente com Expo",
            "Ciclo de vida de um aplicativo",
          ],
        },
        {
          title: "Interface e componentes",
          topics: [
            "Componentes essenciais e estilização",
            "Layout com Flexbox em telas pequenas",
            "Listas longas e desempenho de renderização",
          ],
        },
        {
          title: "Navegação e estado",
          topics: [
            "Pilhas, abas e passagem de parâmetros",
            "Estado local, contexto e formulários",
            "Armazenamento local no dispositivo",
          ],
        },
        {
          title: "Integração e entrega",
          topics: [
            "Consumo de APIs e estados de carregamento",
            "Permissões e recursos do dispositivo",
            "Builds de teste e distribuição",
          ],
        },
      ],
      evaluation:
        "Aplicativo desenvolvido em dupla com duas entregas parciais (65%), " +
        "exercícios de interface (15%) e demonstração final (20%).",
      bibliography: [
        "Documentação oficial do React Native — reactnative.dev/docs/getting-started",
        "Documentação oficial do Expo — docs.expo.dev",
        "Material Design — Guidelines de interface móvel.",
      ],
    },

    resources: [
      {
        title: "Guia de configuração do ambiente (Windows e Linux)",
        section: "materiais",
        type: "doc",
        url: "#",
        description:
          "Passo a passo de instalação do Node, Expo e emulador Android.",
        updated: "2026-09-08",
        tags: ["Expo", "Android"],
        demo: true,
      },
      {
        title: "Aula 02 — Componentes e estilização",
        section: "slides",
        type: "slides",
        url: "#",
        description:
          "Diferenças entre web e mobile na composição de interfaces.",
        updated: "2026-10-09",
        tags: ["React Native", "UI mobile"],
        demo: true,
      },
      {
        title: "Aula 06 — Navegação entre telas",
        section: "slides",
        type: "slides",
        url: "#",
        description: "Pilhas, abas, parâmetros de rota e navegação aninhada.",
        updated: "2026-11-13",
        tags: ["React Native"],
        demo: true,
      },
      {
        title: "mob305-app-exemplo",
        section: "repositorios",
        type: "repo",
        url: "#",
        description:
          "Aplicativo de referência construído ao longo da disciplina, por branch.",
        updated: "2026-11-15",
        tags: ["React Native", "Expo"],
        demo: true,
      },
      {
        title: "Playlist — React Native na prática",
        section: "videoaulas",
        type: "video",
        url: "#",
        description:
          "Demonstrações curtas de cada componente visto em aula.",
        updated: "2026-10-25",
        tags: ["React Native"],
        demo: true,
      },
      {
        title: "Exemplo — consumo de API com estados de carregamento",
        section: "codigo",
        type: "code",
        url: "#",
        description:
          "Componente que trata carregando, erro, vazio e sucesso de forma explícita.",
        updated: "2026-11-02",
        tags: ["JavaScript", "React Native"],
        demo: true,
      },
      {
        title: "Atividade 02 — Tela de listagem responsiva",
        section: "atividades",
        type: "exercise",
        url: "#",
        description:
          "Implementação de lista com busca e estado vazio, avaliada por rubrica.",
        updated: "2026-10-20",
        tags: ["UI mobile"],
        demo: true,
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
    code: "TAS-410",
    icon: "workflow",
    hue: 56,
    level: "Graduação",
    semester: "2026.2",
    workload: "60h",
    summary:
      "Levantamento de requisitos, modelagem UML, arquitetura de software e " +
      "métodos ágeis aplicados a estudos de caso.",
    tags: ["UML", "Requisitos", "Arquitetura de software", "Métodos ágeis", "Modelagem"],

    syllabus: {
      description:
        "Disciplina de síntese: parte de um problema real mal definido e " +
        "conduz o aluno até uma proposta de solução documentada, com requisitos " +
        "rastreáveis, modelos coerentes e decisões arquiteturais justificadas.",
      objectives: [
        "Conduzir levantamento e especificação de requisitos.",
        "Representar sistemas com os diagramas UML adequados a cada decisão.",
        "Comparar alternativas de arquitetura segundo critérios explícitos.",
        "Registrar decisões técnicas de forma rastreável.",
      ],
      units: [
        {
          title: "Requisitos",
          topics: [
            "Técnicas de elicitação e entrevistas",
            "Requisitos funcionais e não funcionais",
            "Histórias de usuário e critérios de aceitação",
          ],
        },
        {
          title: "Modelagem",
          topics: [
            "Casos de uso e diagrama de classes",
            "Diagramas de sequência e de estados",
            "Modelagem de dados e integridade",
          ],
        },
        {
          title: "Arquitetura",
          topics: [
            "Estilos arquiteturais e trade-offs",
            "Camadas, serviços e integração",
            "Registros de decisão de arquitetura (ADR)",
          ],
        },
        {
          title: "Processo e qualidade",
          topics: [
            "Métodos ágeis e fluxo de trabalho",
            "Métricas e dívida técnica",
            "Documentação mínima viável",
          ],
        },
      ],
      evaluation:
        "Estudo de caso em grupo com três entregas documentadas (70%), " +
        "seminário de arquitetura (20%) e participação nas revisões (10%).",
      bibliography: [
        "SOMMERVILLE, I. Engenharia de Software. Pearson.",
        "FOWLER, M. UML Essencial. Bookman.",
        "Especificação oficial da UML — omg.org/spec/UML",
      ],
    },

    resources: [
      {
        title: "Modelo de documento de requisitos",
        section: "materiais",
        type: "doc",
        url: "#",
        description:
          "Gabarito usado nas entregas, com seções obrigatórias e exemplos.",
        updated: "2026-09-18",
        tags: ["Requisitos"],
        demo: true,
      },
      {
        title: "Estudo de caso — Sistema de biblioteca escolar",
        section: "materiais",
        type: "pdf",
        url: "#",
        description:
          "Enunciado do caso que acompanha toda a disciplina, com entrevistas fictícias.",
        updated: "2026-11-07",
        tags: ["Requisitos", "Modelagem"],
        demo: true,
      },
      {
        title: "Aula 04 — Casos de uso e diagrama de classes",
        section: "slides",
        type: "slides",
        url: "#",
        description: "Quando cada diagrama ajuda e quando apenas gera retrabalho.",
        updated: "2026-10-16",
        tags: ["UML"],
        demo: true,
      },
      {
        title: "Aula 09 — Estilos arquiteturais e trade-offs",
        section: "slides",
        type: "slides",
        url: "#",
        description:
          "Comparação entre monólito modular, camadas e serviços distribuídos.",
        updated: "2026-11-20",
        tags: ["Arquitetura de software"],
        demo: true,
      },
      {
        title: "tas410-modelos",
        section: "repositorios",
        type: "repo",
        url: "#",
        description:
          "Diagramas do estudo de caso em formato texto (PlantUML/Mermaid), versionados.",
        updated: "2026-11-18",
        tags: ["UML", "Modelagem"],
        demo: true,
      },
      {
        title: "Playlist — Modelagem UML aplicada",
        section: "videoaulas",
        type: "video",
        url: "#",
        description: "Construção comentada dos diagramas do estudo de caso.",
        updated: "2026-10-12",
        tags: ["UML"],
        demo: true,
      },
      {
        title: "Exemplo — ADR de escolha de banco de dados",
        section: "codigo",
        type: "code",
        url: "#",
        description:
          "Registro de decisão arquitetural preenchido, usado como referência.",
        updated: "2026-11-09",
        tags: ["Arquitetura de software"],
        demo: true,
      },
      {
        title: "Atividade 01 — Entrevista e lista de requisitos",
        section: "atividades",
        type: "exercise",
        url: "#",
        description:
          "Roteiro de entrevista, transcrição e extração de requisitos rastreáveis.",
        updated: "2026-09-25",
        tags: ["Requisitos"],
        demo: true,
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
];

/** Acesso direto por id — usado pela página de disciplina. */
export const disciplineById = Object.fromEntries(
  disciplines.map((discipline) => [discipline.id, discipline])
);
