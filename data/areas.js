/**
 * areas.js — áreas de conhecimento que agrupam disciplinas afins.
 *
 * ► PARA QUE SERVE UMA ÁREA
 *   Duas disciplinas podem ser diferentes (ementa, nível, curso) e ainda assim
 *   usar os mesmos materiais. A área é o ponto central de acesso: um cartão só
 *   na página inicial, e dentro dele as disciplinas individuais mais o acervo
 *   compartilhado entre elas.
 *
 *   As disciplinas continuam existindo por conta própria em data/disciplines.js
 *   e em `disciplinas.html` — a área não as substitui, apenas as reúne.
 *
 * ► COMO CADASTRAR UMA ÁREA
 *
 *   {
 *     id:          "slug",                  // URL: area.html?a=<id>
 *     name:        "Desenvolvimento Web",
 *     icon:        "globe",                 // ver assets/js/core/icons.js
 *     hue:         190,                     // ângulo de matiz OKLCH (0–360)
 *     description: "Uma frase sobre a área.",
 *     disciplinas: ["backend", "web-backend"],  // ids de data/disciplines.js
 *     acervo:      "web",                    // id da coleção em data/acervo.js
 *     eixos:       [ ... ]                   // ver abaixo
 *   }
 *
 * ► EIXOS
 *   Os materiais do acervo são organizados por eixo temático — por tecnologia
 *   ou assunto, não por disciplina. Cada eixo declara:
 *
 *   {
 *     id:          "backend",       // valor do campo `eixo` dos materiais
 *     name:        "Desenvolvimento Backend",
 *     icon:        "server",
 *     hue:         161,
 *     description: "O que o eixo cobre.",
 *     topicos:     ["Node.js", "Express"],   // conteúdos previstos no eixo
 *     biblioteca:  ["node"]                  // categorias de data/library.js
 *   }
 *
 *   `topicos` descreve o que o eixo abrange, inclusive o que ainda não tem
 *   material cadastrado — serve de roteiro de cadastro e aparece na página de
 *   conteúdos compartilhados. `biblioteca` liga o eixo às categorias da
 *   Biblioteca Técnica, para que a documentação oficial de cada tecnologia
 *   continue cadastrada em um só lugar.
 */

export const areas = [
  {
    id: "desenvolvimento-web",
    name: "Desenvolvimento Web",
    icon: "globe",
    hue: 190,
    description:
      "Fundamentos, tecnologias, ferramentas e práticas de desenvolvimento " +
      "de aplicações web.",
    summary:
      "Área que reúne as duas disciplinas de desenvolvimento web e a " +
      "biblioteca de materiais usada por ambas. Cada disciplina mantém a sua " +
      "ementa, o seu nível e o seu ritmo; os materiais são cadastrados uma " +
      "única vez e marcados conforme a disciplina em que são usados.",
    disciplinas: ["backend", "web-backend"],
    acervo: "web",

    eixos: [
      {
        id: "fundamentos",
        name: "Fundamentos Web",
        icon: "code-xml",
        hue: 220,
        description:
          "A base comum às duas disciplinas: marcação, estilo, linguagem do " +
          "navegador e o protocolo que liga cliente e servidor.",
        topicos: ["HTML5", "CSS3", "JavaScript", "HTTP", "JSON", "Git e GitHub"],
        biblioteca: ["react", "git"],
      },
      {
        id: "backend",
        name: "Desenvolvimento Backend",
        icon: "server",
        hue: 161,
        description:
          "Execução no servidor: linguagens, frameworks, organização em " +
          "camadas e construção de APIs.",
        topicos: [
          "Node.js",
          "Express",
          "PHP",
          "CodeIgniter",
          "Laravel",
          "NestJS",
          "APIs REST",
          "Controllers e Routes",
          "Middlewares",
          "Autenticação JWT",
        ],
        biblioteca: ["node"],
      },
      {
        id: "dados",
        name: "Banco de Dados e Persistência",
        icon: "database",
        hue: 257,
        description:
          "Modelagem, acesso a dados e integração da aplicação com o SGBD, " +
          "com e sem ORM.",
        topicos: [
          "MySQL",
          "MariaDB",
          "PostgreSQL",
          "Prisma ORM",
          "Sequelize",
          "Modelagem de dados",
        ],
        biblioteca: ["sql", "prisma"],
      },
      {
        id: "ferramentas",
        name: "Ferramentas e Ambiente",
        icon: "wrench",
        hue: 41,
        description:
          "O ambiente de trabalho: editor, contêineres, servidor local e " +
          "ferramentas de teste de API.",
        topicos: ["VS Code", "Docker", "GitHub", "Linux", "Postman"],
        biblioteca: ["ferramentas", "docker", "linux"],
      },
      {
        id: "projetos",
        name: "Projetos, atividades e avaliação",
        icon: "clipboard-check",
        hue: 93,
        description:
          "Roteiros de projeto, laboratórios, listas de verificação e " +
          "trilhas de acompanhamento das turmas.",
        topicos: [
          "Projeto incremental",
          "Laboratórios",
          "Checklists de revisão",
          "Critérios de avaliação",
        ],
        biblioteca: [],
      },
    ],
  },
];

/** Acesso direto por id — usado pela página da área. */
export const areaById = Object.fromEntries(
  areas.map((area) => [area.id, area])
);

/** Área a que uma disciplina pertence (null quando ela não integra nenhuma). */
export function areaOfDiscipline(disciplineId) {
  return (
    areas.find((area) => (area.disciplinas || []).includes(disciplineId)) || null
  );
}
