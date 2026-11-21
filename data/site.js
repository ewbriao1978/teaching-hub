/**
 * site.js — identificação do portal, navegação e links institucionais.
 *
 * ► EDITE ESTE ARQUIVO para personalizar nome, apresentação e links.
 *   Nenhum outro arquivo precisa ser alterado.
 */

export const site = {
  /** Nome exibido no cabeçalho e no título das páginas. */
  name: "Teaching Hub",
  /** Linha secundária do logotipo (curta). */
  tagline: "Portal acadêmico",

  /** Responsável pelo portal. */
  owner: {
    name: "Prof. Dr. Eduardo Wenzel Brião",
    role: "Docente em Computação",
    institution: "Análise e Desenvolvimento de Sistemas",
  },

  /** Texto de abertura da página inicial. */
  intro:
    "Um ponto único de acesso às disciplinas, materiais didáticos, repositórios, " +
    "videoaulas e documentação técnica usados em aula. Tudo organizado por " +
    "disciplina e por tecnologia, com pesquisa global.",

  /**
   * Itens da navegação principal.
   * `href` é sempre relativo — requisito para funcionar em subdiretórios
   * do GitHub Pages (ex.: usuario.github.io/teaching-hub/).
   */
  nav: [
    { label: "Início", href: "index.html", icon: "house" },
    { label: "Disciplinas", href: "disciplinas.html", icon: "graduation-cap" },
    { label: "Biblioteca Técnica", href: "biblioteca.html", icon: "library" },
    { label: "Pesquisar", href: "busca.html", icon: "search" },
  ],

  /** Links institucionais (universidade, curso, sistemas acadêmicos). */
  institutionalLinks: [
    {
      label: "Portal da instituição",
      url: "#",
      icon: "globe",
      demo: true,
      description: "Endereço oficial da instituição de ensino.",
    },
    {
      label: "Coordenação do curso",
      url: "#",
      icon: "users",
      demo: true,
      description: "Página do curso de Análise e Desenvolvimento de Sistemas.",
    },
  ],

  /** Links profissionais do docente. */
  professionalLinks: [
    {
      label: "GitHub",
      url: "https://github.com/",
      icon: "folder-git-2",
      demo: true,
      description: "Repositórios de exemplos e projetos de aula.",
    },
    {
      label: "LinkedIn",
      url: "#",
      icon: "award",
      demo: true,
      description: "Perfil profissional e experiência acadêmica.",
    },
    {
      label: "Canal de videoaulas",
      url: "#",
      icon: "circle-play",
      demo: true,
      description: "Playlists das disciplinas no YouTube.",
    },
    {
      label: "E-mail acadêmico",
      url: "#",
      icon: "mail",
      demo: true,
      description: "Contato para orientação e dúvidas.",
    },
  ],

  /**
   * Aviso exibido nas páginas com conteúdo de demonstração.
   * Único campo de `data/` interpretado como HTML (para permitir <strong> e
   * <code>); todos os outros são escapados antes de ir para a página.
   */
  demoNotice:
    "Os materiais marcados como <strong>demonstrativos</strong> são apenas " +
    "exemplos de estrutura. Substitua-os pelos seus links reais nos arquivos " +
    "da pasta <code>data/</code>.",
};
