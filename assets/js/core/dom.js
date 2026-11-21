/**
 * dom.js — utilitários mínimos de DOM e de geração de markup.
 *
 * O portal renderiza HTML a partir de strings de template. Para que isso seja
 * seguro, todo texto vindo dos arquivos de dados passa por `esc()` antes de ser
 * interpolado.
 */

/** Primeiro elemento que casa com o seletor. */
export function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

/** Todos os elementos que casam com o seletor, como array. */
export function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

/**
 * Escapa caracteres com significado em HTML.
 * Use SEMPRE que interpolar texto de `data/` dentro de um template.
 */
export function esc(value) {
  if (value == null) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapa um valor para uso em atributo de URL, mantendo âncoras e paths. */
export function escUrl(value) {
  const url = String(value ?? "").trim();
  // Bloqueia esquemas executáveis; aceita http(s), mailto, caminhos e âncoras.
  if (/^\s*(javascript|data|vbscript):/i.test(url)) return "#";
  return esc(url);
}

/** Substitui o conteúdo de um elemento por markup já escapado. */
export function render(target, html) {
  if (!target) return;
  target.innerHTML = html;
}

/** Monta uma string de classes ignorando valores vazios. */
export function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
