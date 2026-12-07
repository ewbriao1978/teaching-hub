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
    "Um espaço centralizado para acessar disciplinas, materiais didáticos, "+ 
    "videoaulas e documentação técnica, com organização e pesquisa por " + 
    "disciplina e tecnologia." ,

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
      url: "https://www.riogrande.ifrs.edu.br/",
      icon: "globe",
      demo: false,
      description: "Endereço oficial da instituição de ensino.",
    },
    /*{
      label: "Coordenação do curso",
      url: "#",
      icon: "users",
      demo: true,
      description: "Página do curso de Análise e Desenvolvimento de Sistemas.",
    },*/
  ],

  /** Links profissionais do docente. */
  professionalLinks: [
    {
      label: "GitHub",
      url: "https://github.com/ewbriao1978",
      icon: "folder-git-2",
      demo: false,
      description: "Repositórios de exemplos e projetos de aula.",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/eduardobriao/",
      icon: "award",
      demo: false,
      description: "Perfil profissional e experiência acadêmica.",
    },
    {
      label: "Canal de videoaulas",
      url: "https://www.youtube.com/@eduardowenzelbriao2052",
      icon: "circle-play",
      demo: false,
      description: "Playlists das disciplinas no YouTube.",
    },
    {
      label: "E-mail acadêmico",
      url: "eduardo.briao@riogrande.ifrs.edu.br",
      icon: "mail",
      demo: false,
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
