/**
 * taxonomy.js — vocabulário controlado do portal.
 *
 * Centraliza as SEÇÕES das páginas de disciplina e os TIPOS de material.
 * Os arquivos de dados em `data/` referenciam apenas os identificadores
 * declarados aqui; assim, rótulos, ícones e cores ficam num só lugar.
 */

/**
 * Seções de uma página de disciplina, na ordem em que são exibidas.
 * O `id` é usado no campo `section` de cada material e como âncora na URL.
 */
export const SECTIONS = [
  {
    id: "materiais",
    label: "Materiais didáticos",
    icon: "book-open",
    description: "Apostilas, resumos e leituras de apoio.",
  },
  {
    id: "slides",
    label: "Slides e PDFs",
    icon: "presentation",
    description: "Apresentações usadas nas aulas expositivas.",
  },
  {
    id: "repositorios",
    label: "Repositórios GitHub",
    icon: "folder-git-2",
    description: "Código-fonte dos projetos e exemplos da disciplina.",
  },
  {
    id: "videoaulas",
    label: "Videoaulas",
    icon: "circle-play",
    description: "Gravações no YouTube — abrem em nova aba.",
  },
  {
    id: "codigo",
    label: "Exemplos de código",
    icon: "code-xml",
    description: "Trechos comentados e demonstrações pontuais.",
  },
  {
    id: "atividades",
    label: "Atividades e exercícios",
    icon: "clipboard-check",
    description: "Listas, laboratórios e trabalhos avaliativos.",
  },
  {
    id: "documentacao",
    label: "Documentação complementar",
    icon: "scroll-text",
    description: "Referências externas e documentação oficial.",
  },
];

/** Busca rápida de seção por id. */
export const SECTION_BY_ID = Object.fromEntries(
  SECTIONS.map((section) => [section.id, section])
);

/**
 * Tipos de material. Cada tipo define rótulo, ícone e matiz própria (ângulo
 * OKLCH, 0–360), usada para a indicação visual do tipo em cartões e listas.
 */
export const TYPES = {
  pdf: { label: "PDF", icon: "file-text", hue: 29 },
  slides: { label: "Slides", icon: "presentation", hue: 63 },
  repo: { label: "Repositório", icon: "folder-git-2", hue: 286 },
  video: { label: "Vídeo", icon: "circle-play", hue: 21 },
  code: { label: "Código", icon: "code-xml", hue: 220 },
  exercise: { label: "Exercício", icon: "clipboard-check", hue: 149 },
  doc: { label: "Documentação", icon: "book-marked", hue: 263 },
  article: { label: "Artigo", icon: "newspaper", hue: 93 },
  tool: { label: "Ferramenta", icon: "wrench", hue: 174 },
  course: { label: "Curso", icon: "graduation-cap", hue: 312 },
  link: { label: "Link", icon: "link", hue: 237 },
};

/**
 * Um material pode estar publicado ou apenas anunciado. Dois campos opcionais
 * de `data/` o deixam visível na página, porém **sem link**:
 *
 *   demo: true       → "Demonstrativo": exemplo de estrutura, não é material real.
 *   enabled: false   → "Em breve": material real que ainda não foi postado.
 *
 * A diferença importa: `demo` descreve algo que nunca existirá como arquivo;
 * `enabled: false` é uma promessa de publicação. Ausente, o item é clicável.
 */

/** true quando o material ainda não deve receber link. */
export function isPending(resource) {
  return Boolean(resource?.demo) || resource?.enabled === false;
}

/** Selo a exibir para um material pendente — null quando ele está publicado. */
export function pendingBadge(resource) {
  if (resource?.demo) return { label: "Demonstrativo", modifier: "demo" };
  if (resource?.enabled === false) return { label: "Em breve", modifier: "soon" };
  return null;
}

/** Tipo padrão quando o dado não informa (ou informa um tipo desconhecido). */
const FALLBACK_TYPE = { label: "Link", icon: "link", hue: 237 };

/** Devolve a definição de um tipo, sempre com um valor utilizável. */
export function typeInfo(id) {
  return TYPES[id] || FALLBACK_TYPE;
}

