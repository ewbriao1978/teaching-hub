/**
 * search-box.js — campo de pesquisa com sugestões.
 *
 * Usado na página inicial (sugestões + envio para busca.html) e na própria
 * página de busca (sem sugestões, filtrando a lista de resultados).
 *
 * Teclado: ↑/↓ navegam as sugestões, Enter abre a selecionada ou envia a
 * consulta, Esc fecha o painel.
 */

import { icon } from "../core/icons.js";
import { esc, escUrl, qs } from "../core/dom.js";
import { typeInfo, isPending } from "../core/taxonomy.js";
import { search } from "../core/search.js";

/**
 * Markup do campo. O formulário aponta para busca.html, de modo que o envio
 * funcione mesmo antes de o JavaScript assumir o controle.
 */
export function searchBoxMarkup({
  id = "search",
  value = "",
  placeholder = "Pesquisar materiais, disciplinas ou tecnologias…",
  showHint = true,
  action = "busca.html",
} = {}) {
  return `
    <form class="search" id="${esc(id)}" action="${esc(action)}" method="get"
          role="search" autocomplete="off">
      <label class="sr-only" for="${esc(id)}-input">Pesquisar no portal</label>
      <div class="search__field">
        ${icon("search", { size: 19 })}
        <!-- Padrão combobox: o input anuncia a lista de sugestões ao leitor
             de tela, e o JavaScript mantém aria-expanded/activedescendant. -->
        <input class="search__input" type="search" id="${esc(id)}-input"
               name="q" value="${esc(value)}" placeholder="${esc(placeholder)}"
               role="combobox" aria-autocomplete="list" aria-expanded="false"
               aria-controls="${esc(id)}-panel"
               aria-describedby="${esc(id)}-help" />
        ${showHint ? '<kbd class="search__hint">Enter</kbd>' : ""}
      </div>
      <p class="sr-only" id="${esc(id)}-help">
        Digite para ver sugestões. Use as setas para navegar e Enter para abrir.
      </p>
      <div class="search__panel" id="${esc(id)}-panel" role="listbox"
           aria-label="Sugestões de pesquisa" hidden></div>
    </form>`;
}

/** Uma sugestão do painel. */
function suggestionMarkup(entry, selected, optionId) {
  const info = typeInfo(entry.type);
  const meta = [info.label, entry.origin?.label].filter(Boolean).join(" · ");

  // Material pendente (demonstrativo ou ainda não postado) não tem link
  // próprio: a sugestão leva à página de origem — a disciplina ou a categoria.
  return `
    <a class="search__option" role="option" id="${esc(optionId)}"
       aria-selected="${String(selected)}"
       href="${escUrl(isPending(entry) ? entry.origin?.url || "#" : entry.url)}"${
    /^https?:/i.test(entry.url) && !isPending(entry)
      ? ' target="_blank" rel="noopener noreferrer"'
      : ""
  }>
      <span class="resource__icon resource__icon--sm" style="--type-h:${Number(
        info.hue
      )}">${icon(info.icon, { size: 15 })}</span>
      <span>
        <span class="search__option__title">${esc(entry.title)}</span>
        <span class="search__option__meta">${esc(meta)}</span>
      </span>
    </a>`;
}

/**
 * Ativa o campo de sugestões.
 * @param {object} config
 * @param {string} config.id            id do formulário criado por searchBoxMarkup
 * @param {Array<object>} config.index  índice de pesquisa
 * @param {number} [config.limit]       número máximo de sugestões
 */
export function initSearchBox({ id = "search", index, limit = 6 }) {
  const form = qs(`#${id}`);
  const input = qs(`#${id}-input`);
  const panel = qs(`#${id}-panel`);
  if (!form || !input || !panel) return;

  let results = [];
  let cursor = -1;

  const close = () => {
    panel.hidden = true;
    panel.innerHTML = "";
    cursor = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };

  const draw = () => {
    panel.innerHTML = results
      .map((entry, i) => suggestionMarkup(entry, i === cursor, `${id}-opt-${i}`))
      .join("");

    // Informa ao leitor de tela qual sugestão está destacada.
    if (cursor >= 0) input.setAttribute("aria-activedescendant", `${id}-opt-${cursor}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const update = () => {
    const query = input.value.trim();
    if (query.length < 2) return close();

    results = search(index, query, { limit });
    cursor = -1;

    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");

    if (!results.length) {
      panel.innerHTML = `<p class="search__empty">Nada encontrado para “${esc(
        query
      )}”.</p>`;
      return;
    }

    draw();
  };

  const move = (delta) => {
    if (panel.hidden || !results.length) return;
    cursor = (cursor + delta + results.length) % results.length;
    draw();
    panel.children[cursor]?.scrollIntoView({ block: "nearest" });
  };

  input.addEventListener("input", update);
  input.addEventListener("focus", () => {
    if (input.value.trim().length >= 2) update();
  });

  input.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      move(1);
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      move(-1);
    } else if (ev.key === "Escape") {
      close();
    } else if (ev.key === "Enter" && cursor >= 0) {
      // Abre a sugestão destacada em vez de enviar o formulário.
      ev.preventDefault();
      panel.children[cursor]?.click();
    }
  });

  form.addEventListener("submit", (ev) => {
    const query = input.value.trim();
    if (!query) {
      ev.preventDefault();
      return;
    }
    // Deixa o navegador enviar o formulário (GET para busca.html?q=…),
    // o que mantém o histórico e os links compartilháveis funcionando.
    close();
  });

  // Fecha o painel ao clicar fora.
  document.addEventListener("click", (ev) => {
    if (!form.contains(ev.target)) close();
  });
}
