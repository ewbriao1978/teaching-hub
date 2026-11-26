/**
 * main.js — inicialização comum a todas as páginas.
 *
 * Cada página carrega o seu próprio módulo em `assets/js/pages/`, e esse módulo
 * chama `boot()` para montar cabeçalho, rodapé e título.
 */

import { site } from "../../data/site.js";
import { mountLayout } from "./components/layout.js";
import { icon } from "./core/icons.js";
import { qs } from "./core/dom.js";
import { iniciarEscala } from "./core/escala.js";

/**
 * @param {object}  [options]
 * @param {string}  [options.title]      título da aba (sem o nome do portal)
 * @param {number}  [options.accentHue]  matiz de destaque da página
 */
export function boot({ title, accentHue } = {}) {
  // Aplica a preferência de tamanho de texto antes de montar o layout, para
  // que a página não apareça num tamanho e salte para outro.
  iniciarEscala();

  if (title) document.title = `${title} · ${site.name}`;

  // Páginas de disciplina e de categoria tingem a interface com a sua cor.
  if (typeof accentHue === "number") {
    document.documentElement.style.setProperty("--accent-h", String(accentHue));
  }

  mountLayout();
}

/** Aviso padronizado sobre conteúdo demonstrativo. */
export function demoNotice() {
  return `
    <aside class="notice" role="note">
      ${icon("info", { size: 18 })}
      <p>${site.demoNotice}</p>
    </aside>`;
}

/** Marca um container para a animação discreta de entrada. */
export function reveal(selector) {
  qs(selector)?.classList.add("reveal");
}
