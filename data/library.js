/**
 * library.js — Biblioteca Técnica (Miscellaneous).
 *
 * Área independente das disciplinas: referências organizadas por tecnologia.
 *
 * ► COMO CADASTRAR UMA CATEGORIA
 *   { id: "slug", name: "Nome", icon: "git-branch", hue: 41,
 *     description: "Para que serve esta categoria.", items: [ ... ] }
 *
 * ► COMO CADASTRAR UM ITEM
 *   { title, type, url, description, tags?, updated?, demo? }
 *   `type` usa os mesmos ids de assets/js/core/taxonomy.js
 *   (doc, tool, video, repo, article, course, exercise, pdf, code, link).
 *
 * Os links de documentação oficial apontam para as fontes reais de cada
 * tecnologia. Itens de tutorial/vídeo próprios estão marcados com
 * `demo: true` — substitua pelos seus materiais.
 */

export const libraryCategories = [
  {
    id: "git",
    name: "Git e GitHub",
    icon: "git-branch",
    hue: 41,
    description:
      "Controle de versão, fluxo de trabalho com branches e colaboração em repositórios.",
    items: [
      {
        title: "Documentação oficial do Git",
        type: "doc",
        url: "https://git-scm.com/doc",
        description: "Referência completa dos comandos e do modelo de dados do Git.",
        tags: ["Git"],
        updated: "2026-08-05",
      },
      {
        title: "Pro Git (livro completo em português)",
        type: "doc",
        url: "https://git-scm.com/book/pt-br/v2",
        description:
          "Livro de referência gratuito, do básico ao funcionamento interno.",
        tags: ["Git"],
        updated: "2026-08-05",
      },
      {
        title: "Documentação do GitHub (pt-BR)",
        type: "doc",
        url: "https://docs.github.com/pt",
        description:
          "Pull requests, Actions, Pages e administração de repositórios.",
        tags: ["GitHub"],
        updated: "2026-08-05",
      },
      {
        title: "Roteiro de laboratório — fluxo com branches",
        type: "exercise",
        url: "docs/biblioteca/laboratorio-git-branches.html",
        description:
        "Laboratório em dupla: branches, pull request, conflito provocado de propósito e resolvido, e a tabela de como desfazer cada situação.",
        tags: ["Git", "GitHub"],
        updated: "2026-11-26",
      },
      {
        title: "Guia de Git na linha de comando",
        type: "pdf",
        url: "docs/biblioteca/guia-git-linha-de-comando.pdf",
        description:
          "Material da disciplina, em seis páginas: as três áreas do Git, o " +
          "ciclo de comandos no terminal, branches, merges e autenticação no " +
          "GitHub. Em Linux com Bash, com notas para Windows e a " +
          "correspondência de cada passo na interface do VS Code.",
        tags: ["Git", "GitHub", "Linux"],
        updated: "2026-12-07",
      },
    ],
  },

  {
    id: "docker",
    name: "Docker e containers",
    icon: "container",
    hue: 237,
    description:
      "Empacotamento de aplicações, imagens, volumes e orquestração local.",
    items: [
      {
        title: "Documentação oficial do Docker",
        type: "doc",
        url: "https://docs.docker.com/",
        description: "Guias de instalação, Dockerfile, Compose e boas práticas.",
        tags: ["Docker"],
        updated: "2026-08-07",
      },
      {
        title: "Referência do Docker Compose",
        type: "doc",
        url: "https://docs.docker.com/compose/",
        description:
          "Definição de serviços, redes e volumes em ambientes de desenvolvimento.",
        tags: ["Docker", "Compose"],
        updated: "2026-08-07",
      },
      {
        title: "Docker Hub",
        type: "tool",
        url: "https://hub.docker.com/",
        description: "Registro público de imagens usadas nos laboratórios.",
        tags: ["Docker"],
        updated: "2026-08-07",
      },
      {
        title: "Guia rápido — contêiner para API Node + PostgreSQL",
        type: "doc",
        url: "docs/biblioteca/guia-docker-api-postgres.html",
        description:
        "Dockerfile comentado, compose com healthcheck e volume, comandos do dia a dia e os seis erros mais comuns.",
        tags: ["Docker", "Node.js", "PostgreSQL"],
        updated: "2026-11-26",
      },
    ],
  },

  {
    id: "linux",
    name: "Linux e Ubuntu",
    icon: "terminal",
    hue: 63,
    description:
      "Linha de comando, permissões, processos e administração básica do sistema.",
    items: [
      {
        title: "Tutoriais oficiais do Ubuntu",
        type: "doc",
        url: "https://ubuntu.com/tutorials",
        description: "Trilhas práticas mantidas pela Canonical.",
        tags: ["Ubuntu", "Linux"],
        updated: "2026-08-09",
      },
      {
        title: "Documentação oficial do Ubuntu",
        type: "doc",
        url: "https://documentation.ubuntu.com/",
        description: "Manuais do sistema, pacotes e configuração de servidores.",
        tags: ["Ubuntu"],
        updated: "2026-08-09",
      },
      {
        title: "Manuais de comandos (man pages) do Ubuntu",
        type: "doc",
        url: "https://manpages.ubuntu.com/",
        description: "Consulta rápida às páginas de manual de qualquer comando.",
        tags: ["Linux", "Bash"],
        updated: "2026-08-09",
      },
      {
        title: "Manual de referência do Bash (GNU)",
        type: "doc",
        url: "https://www.gnu.org/software/bash/manual/",
        description: "Sintaxe do shell, expansões, scripts e redirecionamentos.",
        tags: ["Bash", "Linux"],
        updated: "2026-08-09",
      },
      {
        title: "Folha de comandos essenciais do terminal",
        type: "pdf",
        url: "docs/biblioteca/comandos-terminal-linux.html",
        description:
        "Navegação, arquivos, busca, encadeamento, processos e permissões. Referência de consulta rápida, imprimível.",
        tags: ["Linux", "Bash"],
        updated: "2026-11-26",
      },
    ],
  },

  {
    id: "node",
    name: "Node.js e Express",
    icon: "server",
    hue: 153,
    description:
      "Execução de JavaScript no servidor, módulos, pacotes e APIs HTTP.",
    items: [
      {
        title: "Documentação da API do Node.js",
        type: "doc",
        url: "https://nodejs.org/docs/latest/api/",
        description: "Referência dos módulos nativos da plataforma.",
        tags: ["Node.js"],
        updated: "2026-08-12",
      },
      {
        title: "Node.js — guias de aprendizagem",
        type: "course",
        url: "https://nodejs.org/en/learn",
        description: "Material introdutório oficial, organizado por tema.",
        tags: ["Node.js"],
        updated: "2026-08-12",
      },
      {
        title: "Express — documentação em português",
        type: "doc",
        url: "https://expressjs.com/pt-br/",
        description: "Rotas, middlewares, tratamento de erros e desempenho.",
        tags: ["Express"],
        updated: "2026-08-12",
      },
      {
        title: "Documentação do npm",
        type: "tool",
        url: "https://docs.npmjs.com/",
        description: "Pacotes, versionamento semântico e scripts de projeto.",
        tags: ["npm", "Node.js"],
        updated: "2026-08-12",
      },
    ],
  },

  {
    id: "react",
    name: "React e JavaScript",
    icon: "blocks",
    hue: 279,
    description:
      "Linguagem JavaScript moderna, componentes, estado e ferramentas de build.",
    items: [
      {
        title: "JavaScript — referência da MDN (pt-BR)",
        type: "doc",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript",
        description:
          "Referência mais confiável da linguagem e das APIs do navegador.",
        tags: ["JavaScript"],
        updated: "2026-08-14",
      },
      {
        title: "React — documentação oficial (Learn)",
        type: "doc",
        url: "https://react.dev/learn",
        description: "Componentes, hooks e padrões recomendados.",
        tags: ["React"],
        updated: "2026-08-14",
      },
      {
        title: "Vite — guia oficial",
        type: "tool",
        url: "https://vite.dev/guide/",
        description: "Servidor de desenvolvimento e build para projetos web.",
        tags: ["Vite", "JavaScript"],
        updated: "2026-08-14",
      },
      {
        title: "The Modern JavaScript Tutorial",
        type: "course",
        url: "https://javascript.info/",
        description:
          "Tutorial extenso e gratuito, bom para revisão de fundamentos.",
        tags: ["JavaScript"],
        updated: "2026-08-14",
      },
    ],
  },

  {
    id: "sql",
    name: "PostgreSQL e MySQL",
    icon: "database",
    hue: 257,
    description:
      "Bancos relacionais: modelagem, SQL, índices e administração básica.",
    items: [
      {
        title: "Documentação oficial do PostgreSQL",
        type: "doc",
        url: "https://www.postgresql.org/docs/",
        description: "Referência de SQL, tipos, índices e administração.",
        tags: ["PostgreSQL", "SQL"],
        updated: "2026-08-16",
      },
      {
        title: "Documentação oficial do MySQL",
        type: "doc",
        url: "https://dev.mysql.com/doc/",
        description: "Manual de referência do servidor e das ferramentas.",
        tags: ["MySQL", "SQL"],
        updated: "2026-08-16",
      },
      {
        title: "pgAdmin — documentação",
        type: "tool",
        url: "https://www.pgadmin.org/docs/",
        description: "Cliente gráfico usado nas aulas de modelagem.",
        tags: ["PostgreSQL"],
        updated: "2026-08-16",
      },
      {
        title: "Lista de exercícios de SQL com gabarito",
        type: "exercise",
        url: "docs/biblioteca/exercicios-sql.html",
        description:
        "Doze exercícios progressivos com gabarito comentado: filtros, agregação, junções, subconsultas e funções de janela.",
        tags: ["SQL"],
        updated: "2026-11-26",
      },
    ],
  },

  {
    id: "prisma",
    name: "Prisma ORM",
    icon: "layers",
    hue: 203,
    description:
      "Mapeamento objeto-relacional, migrações e consultas tipadas em Node.js.",
    items: [
      {
        title: "Documentação oficial do Prisma",
        type: "doc",
        url: "https://www.prisma.io/docs",
        description: "Guias de instalação, schema, client e deploy.",
        tags: ["Prisma"],
        updated: "2026-08-19",
      },
      {
        title: "Referência do Prisma Schema",
        type: "doc",
        url: "https://www.prisma.io/docs/orm/prisma-schema",
        description: "Modelos, relações, atributos e geradores.",
        tags: ["Prisma"],
        updated: "2026-08-19",
      },
      {
        title: "Repositório oficial do Prisma",
        type: "repo",
        url: "https://github.com/prisma/prisma",
        description: "Código-fonte, exemplos e discussões da comunidade.",
        tags: ["Prisma", "GitHub"],
        updated: "2026-08-19",
      },
      /* O exemplo comentado de migração e seed é material de aula: está
         cadastrado uma única vez no acervo da área Desenvolvimento Web
         (data/acervo-web.js) e aparece nas páginas das duas disciplinas. */
    ],
  },

  {
    id: "ia",
    name: "Inteligência Artificial",
    icon: "brain",
    hue: 322,
    description:
      "Modelos de linguagem, APIs de IA e uso responsável em projetos acadêmicos.",
    items: [
      {
        title: "Documentação da Claude API (Anthropic)",
        type: "doc",
        url: "https://docs.claude.com/",
        description:
          "Referência de modelos, uso de ferramentas e boas práticas de prompt.",
        tags: ["IA", "API"],
        updated: "2026-08-22",
      },
      {
        title: "Hugging Face — cursos abertos",
        type: "course",
        url: "https://huggingface.co/learn",
        description: "Trilhas gratuitas de NLP, visão e agentes.",
        tags: ["IA", "Machine Learning"],
        updated: "2026-08-22",
      },
      {
        title: "arXiv — cs.AI",
        type: "article",
        url: "https://arxiv.org/list/cs.AI/recent",
        description: "Pré-publicações recentes para seminários e TCC.",
        tags: ["IA", "Pesquisa"],
        updated: "2026-08-22",
      },
      {
        title: "Diretriz de uso de IA nas atividades",
        type: "doc",
        url: "docs/biblioteca/diretriz-uso-de-ia.html",
        description:
        "O que é permitido, o que precisa ser declarado e o que invalida a entrega, com orientações de uso produtivo.",
        tags: ["IA", "Ética"],
        updated: "2026-11-26",
      },
    ],
  },

  {
    id: "ferramentas",
    name: "Ferramentas de desenvolvimento",
    icon: "wrench",
    hue: 174,
    description:
      "Editor, depuração, clientes HTTP e utilitários do dia a dia.",
    items: [
      {
        title: "Visual Studio Code — documentação",
        type: "tool",
        url: "https://code.visualstudio.com/docs",
        description: "Editor adotado nas aulas: atalhos, depuração e extensões.",
        tags: ["VS Code"],
        updated: "2026-08-25",
      },
      {
        title: "Postman — documentação de uso",
        type: "tool",
        url: "https://learning.postman.com/docs/",
        description: "Testes manuais de API, coleções e variáveis de ambiente.",
        tags: ["API", "Testes"],
        updated: "2026-08-25",
      },
      {
        title: "Insomnia — documentação",
        type: "tool",
        url: "https://docs.insomnia.rest/",
        description: "Alternativa leve ao Postman para requisições HTTP.",
        tags: ["API"],
        updated: "2026-08-25",
      },
      {
        title: "DevDocs",
        type: "tool",
        url: "https://devdocs.io/",
        description:
          "Documentação de várias tecnologias num só lugar, com busca rápida.",
        tags: ["Documentação"],
        updated: "2026-08-25",
      },
      {
        title: "Configuração recomendada do editor",
        type: "doc",
        url: "docs/biblioteca/configuracao-do-editor.html",
        description:
        "Extensões, configurações do VS Code, arquivos de projeto versionáveis e os atalhos que valem memorizar.",
        tags: ["VS Code"],
        updated: "2026-11-26",
      },
    ],
  },
];

/** Acesso direto por id — usado pela página da biblioteca. */
export const categoryById = Object.fromEntries(
  libraryCategories.map((category) => [category.id, category])
);
