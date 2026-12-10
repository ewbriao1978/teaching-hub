/**
 * library.js — Biblioteca Técnica (Miscellaneous).
 *
 * Exibe as categorias de `data/library.js` com filtro por texto e por tipo de
 * material. O parâmetro `?c=<id>` abre a página focada em uma única categoria
 * (usado pelos cartões da página inicial). O índice lateral troca de categoria
 * sem recarregar a página (history.pushState), e "Todas as categorias" volta à
 * visão completa; o botão voltar do navegador refaz o caminho.
 */

import { libraryCategories, categoryById } from "../../../data/library.js";

import { boot, demoNotice } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, qsa, render } from "../core/dom.js";
import { typeInfo } from "../core/taxonomy.js";
import { normalize } from "../core/search.js";
import { plural } from "../core/format.js";
import { resourceList, emptyState } from "../components/resource-list.js";
import { createFilterGroup } from "../components/filters.js";

boot({ title: "Biblioteca Técnica" });

function categoryFromUrl() {
  const id = new URLSearchParams(window.location.search).get("c");
  return id && categoryById[id] ? id : null;
}

const allItems = libraryCategories.flatMap((category) => category.items || []);

/* --- Cabeçalho ------------------------------------------------------------ */
render(qs("#library-icon"), icon("library", { size: 24 }));

render(
  qs("#breadcrumb"),
  `<li><a href="index.html">Início</a></li>
   <li>${icon("chevron-right", { size: 14 })}</li>
   <li aria-current="page">Biblioteca Técnica</li>`
);

render(
  qs("#library-meta"),
  `<li>${icon("blocks", { size: 15 })}${plural(
    libraryCategories.length,
    "categoria",
    "categorias"
  )}</li>
   <li>${icon("bookmark", { size: 15 })}${plural(
    allItems.length,
    "referência",
    "referências"
  )}</li>`
);

/* --- Índice lateral de categorias ----------------------------------------- */
render(
  qs("#library-nav"),
  `<a class="chip" href="biblioteca.html" data-nav="">${icon("library", {
    size: 15,
  })}<span>Todas as categorias</span><span class="chip__count">${
    allItems.length
  }</span></a>` +
    libraryCategories
      .map(
        (category) =>
          `<a class="chip" href="biblioteca.html?c=${esc(
            category.id
          )}" data-nav="${esc(category.id)}">${icon(category.icon, {
            size: 15,
          })}<span>${esc(category.name)}</span><span class="chip__count">${
            (category.items || []).length
          }</span></a>`
      )
      .join("")
);

/* --- Campo de filtro por texto -------------------------------------------- */
render(
  qs("#library-search"),
  `<div class="search" style="margin-top:0">
     <label class="sr-only" for="library-input">Filtrar referências</label>
     <div class="search__field">
       ${icon("search", { size: 19 })}
       <input class="search__input" type="search" id="library-input"
              placeholder="Filtrar por título, descrição ou tecnologia…" />
     </div>
   </div>`
);

/* --- Filtro por tipo ------------------------------------------------------- */
const typeCounts = new Map();
for (const item of allItems) {
  typeCounts.set(item.type, (typeCounts.get(item.type) || 0) + 1);
}

const typeOptions = [...typeCounts.entries()]
  .sort((a, b) => b[1] - a[1])
  .map(([id, count]) => ({
    id,
    label: typeInfo(id).label,
    icon: typeInfo(id).icon,
    count,
  }));

/* --- Estado e renderização ------------------------------------------------ */
const state = { query: "", type: null, category: categoryFromUrl() };

function matches(item) {
  if (state.type && item.type !== state.type) return false;
  if (!state.query) return true;

  const haystack = normalize(
    [item.title, item.description, (item.tags || []).join(" "), typeInfo(item.type).label].join(
      " "
    )
  );

  return normalize(state.query)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function categorySection(category) {
  const items = (category.items || []).filter(matches);
  if (!items.length) return "";

  return `
    <section class="section" id="${category.id}" data-category="${esc(
    category.id
  )}" style="padding-top: var(--sp-6); --accent-h:${Number(category.hue)}">
      <div class="section__head">
        <div>
          <h2 class="section__title">${icon(category.icon, {
            size: 19,
          })} ${esc(category.name)}</h2>
          <p class="section__desc">${esc(category.description)}</p>
        </div>
        <span class="text-sm text-muted">${plural(
          items.length,
          "referência",
          "referências"
        )}</span>
      </div>
      ${resourceList(items)}
    </section>`;
}

function update() {
  const visibleCategories = state.category
    ? libraryCategories.filter((category) => category.id === state.category)
    : libraryCategories;

  const html = visibleCategories.map(categorySection).join("");
  const total = visibleCategories.reduce(
    (sum, category) => sum + (category.items || []).filter(matches).length,
    0
  );

  render(
    qs("#library-sections"),
    html ||
      emptyState(
        "Nenhuma referência corresponde aos filtros.",
        "Limpe o texto digitado ou escolha outro tipo."
      )
  );

  // Aviso de categoria em foco, com atalho para ver todas.
  const count = qs("#library-count");
  if (count) {
    const scope = state.category
      ? `em ${categoryById[state.category].name}`
      : "em todas as categorias";
    count.textContent = `${plural(
      total,
      "referência encontrada",
      "referências encontradas"
    )} ${scope}`;
  }

  // Aviso de categoria em foco, com atalho para ver todas.
  const banner = qs("#library-focus");
  if (banner) {
    banner.hidden = !state.category;
    banner.innerHTML = state.category
      ? `Mostrando apenas <strong>${esc(
          categoryById[state.category].name
        )}</strong> — <a href="biblioteca.html" data-nav="">ver todas as categorias</a>.`
      : "";
  }

  // Destaca a categoria ativa no índice lateral.
  qsa("[data-nav]", qs("#library-nav")).forEach((link) => {
    const isActive = (state.category || "") === link.dataset.nav;
    if (isActive) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

/* --- Troca de categoria sem recarregar ----------------------------------- */
function selectCategory(id) {
  state.category = id || null;
  update();
  const top = qs("#library-search");
  if (top && top.getBoundingClientRect().top < 0) {
    top.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.addEventListener("click", (ev) => {
  const link = ev.target.closest("a[data-nav]");
  if (!link || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
  ev.preventDefault();
  const id = link.dataset.nav;
  if ((state.category || "") === id) return;
  history.pushState(null, "", id ? `biblioteca.html?c=${id}` : "biblioteca.html");
  selectCategory(id);
});

window.addEventListener("popstate", () => selectCategory(categoryFromUrl()));

createFilterGroup({
  container: qs("#library-filters"),
  label: "Tipo",
  options: typeOptions,
  allLabel: "Todos",
  onChange: (value) => {
    state.type = value;
    update();
  },
});

qs("#library-input")?.addEventListener("input", (ev) => {
  state.query = ev.target.value.trim();
  update();
});

render(qs("#library-notice"), demoNotice());

update();

// Links antigos com âncora (biblioteca.html#docker) continuam funcionando.
if (window.location.hash) {
  qs(window.location.hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
