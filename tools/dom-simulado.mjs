/**
 * dom-simulado.mjs — DOM mínimo para executar os módulos de página no Node.
 *
 * Não é um navegador: é o suficiente para que `assets/js/pages/*.js` rodem de
 * ponta a ponta, registrando (a) o HTML que cada módulo gera, (b) os seletores
 * que ele procura e (c) os ids que não existem no arquivo HTML correspondente.
 *
 * Usado por verificar-paginas.mjs. Não faz parte do site publicado.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Raiz do projeto, derivada da localização deste arquivo (portável). */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Cria o DOM simulado e instala os globais que os módulos esperam.
 * @param {{page: string, search?: string, hash?: string}} config
 */
export function makeDom({ page, search = "", hash = "" }) {
  const html = fs.readFileSync(path.join(ROOT, page), "utf8");
  const idsInHtml = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

  const queried = [];
  const missing = [];
  const rendered = {};

  const makeEl = (sel, id) => ({
    __sel: sel,
    dataset: {},
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    children: [],
    textContent: "",
    hidden: false,
    set innerHTML(value) {
      this._html = value;
      if (id) rendered[id] = value;
    },
    get innerHTML() {
      return this._html || "";
    },
    setAttribute() {},
    getAttribute: () => null,
    removeAttribute() {},
    addEventListener() {},
    removeEventListener() {},
    append() {},
    prepend() {},
    remove() {},
    focus() {},
    blur() {},
    contains: () => false,
    closest: () => null,
    scrollIntoView() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    appendChild() {},
  });

  /* ids criados em tempo de execução pelos próprios componentes — não estão
     no HTML e portanto não contam como "ausentes". */
  const runtime = new Set([
    "theme-toggle", "nav-toggle", "site-nav",
    "escala-toggle", "escala-rotulo",
    "home-search", "home-search-input", "home-search-panel",
    "page-search", "page-search-input", "page-search-panel",
    "disciplines-input", "library-input", "shared-input",
    "discipline-filters", "discipline-origin-filters",
    "discipline-count", "discipline-sections",
    "materiais-da-disciplina", "ementa", "area", "recomendados",
  ]);

  const document = {
    documentElement: makeEl(":root", null),
    body: makeEl("body", null),
    createElement: (tag) => makeEl(tag, null),
    addEventListener() {},
    querySelectorAll: () => [],
    querySelector(sel) {
      queried.push(sel);
      if (sel.startsWith("#")) {
        const id = sel.slice(1);
        if (!idsInHtml.has(id) && !runtime.has(id)) missing.push(sel);
        return makeEl(sel, id);
      }
      return makeEl(sel, null);
    },
    get title() {
      return this._title || "";
    },
    set title(v) {
      this._title = v;
    },
  };

  const storage = new Map();
  const window = {
    document,
    location: {
      pathname: `/${page}`,
      search,
      hash,
      href: `http://localhost:8000/${page}${search}${hash}`,
    },
    history: { replaceState() {}, pushState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    localStorage: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
    },
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
  };

  globalThis.window = window;
  globalThis.document = document;
  globalThis.localStorage = window.localStorage;
  globalThis.HTMLElement = class {};

  return { queried, missing, rendered, idsInHtml, html };
}

/** Tags que não precisam de fechamento. */
const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
  "path", "circle", "rect", "line", "polyline", "polygon", "ellipse",
]);

/**
 * Verificação simples de sanidade do HTML gerado: tags balanceadas e
 * atributos não duplicados.
 * @returns {string[]} lista de problemas (vazia = tudo certo)
 */
export function checkBalance(fragment) {
  const problems = [];
  const stack = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  let m;

  while ((m = re.exec(fragment))) {
    const [, closing, tag, , selfClose] = m;
    const name = tag.toLowerCase();
    if (VOID.has(name) || selfClose) continue;
    if (closing) {
      const open = stack.pop();
      if (open !== name) {
        problems.push(`fechamento inesperado </${name}> (aberto: ${open ?? "nada"})`);
      }
    } else {
      stack.push(name);
    }
  }
  if (stack.length) problems.push(`tags não fechadas: ${stack.join(", ")}`);

  for (const tagMatch of fragment.matchAll(/<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
    const attrs = [...tagMatch[2].matchAll(/([a-zA-Z-]+)\s*=/g)].map((a) => a[1]);
    const dup = attrs.filter((a, i) => attrs.indexOf(a) !== i);
    if (dup.length) problems.push(`atributo duplicado (${dup.join(",")}) em <${tagMatch[1]}>`);
  }

  return problems;
}
