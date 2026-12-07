/**
 * search.js (página) — pesquisa global.
 *
 * Lê o estado da URL (?q=, ?tipo=, ?origem=) e mantém a URL sincronizada com
 * os filtros, para que qualquer resultado possa ser compartilhado por link.
 */

import { disciplines } from "../../../data/disciplines.js";
import { libraryCategories } from "../../../data/library.js";

import { boot } from "../main.js";
import { icon } from "../core/icons.js";
import { qs, render } from "../core/dom.js";
import { typeInfo } from "../core/taxonomy.js";
import { areas } from "../core/acervo.js";
import { buildIndex, search } from "../core/search.js";
import { plural } from "../core/format.js";
import { resourceList } from "../components/resource-list.js";
import { createFilterGroup } from "../components/filters.js";
import { searchBoxMarkup } from "../components/search-box.js";

boot({ title: "Pesquisar" });

const index = buildIndex();

/* --- Estado inicial a partir da URL --------------------------------------- */
const params = new URLSearchParams(window.location.search);
const state = {
  query: params.get("q") || "",
  type: params.get("tipo") || null,
  origin: params.get("origem") || null,
};

/* --- Cabeçalho ------------------------------------------------------------ */
render(qs("#search-icon"), icon("search", { size: 24 }));

render(
  qs("#breadcrumb"),
  `<li><a href="index.html">Início</a></li>
   <li>${icon("chevron-right", { size: 14 })}</li>
   <li aria-current="page">Pesquisa</li>`
);

/* --- Campo de pesquisa ---------------------------------------------------- */
render(
  qs("#search-box"),
  searchBoxMarkup({
    id: "page-search",
    value: state.query,
    showHint: false,
    // O envio é tratado em JavaScript: os resultados já estão nesta página.
    action: "busca.html",
  })
);

/* --- Opções de filtro ----------------------------------------------------- */
const typeOptions = [...new Set(index.map((entry) => entry.type))]
  .map((id) => ({
    id,
    label: typeInfo(id).label,
    icon: typeInfo(id).icon,
    count: index.filter((entry) => entry.type === id).length,
  }))
  .sort((a, b) => b.count - a.count);

const originOptions = [
  ...areas.map((area) => ({
    id: area.id,
    label: `${area.name} (área)`,
    icon: area.icon,
  })),
  ...disciplines.map((discipline) => ({
    id: discipline.id,
    label: discipline.name,
    icon: discipline.icon,
  })),
  ...libraryCategories.map((category) => ({
    id: category.id,
    label: category.name,
    icon: category.icon,
  })),
];

/* --- Sincronização com a URL ---------------------------------------------- */
function syncUrl() {
  const next = new URLSearchParams();
  if (state.query) next.set("q", state.query);
  if (state.type) next.set("tipo", state.type);
  if (state.origin) next.set("origem", state.origin);

  const query = next.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
  // replaceState evita poluir o histórico a cada tecla digitada.
  window.history.replaceState(null, "", url);
}

/* --- Renderização dos resultados ------------------------------------------ */
function update() {
  const results = search(index, state.query, {
    type: state.type,
    origin: state.origin,
  });

  render(
    qs("#search-results"),
    resourceList(results, {
      showOrigin: true,
      emptyMessage: state.query
        ? `Nada encontrado para “${state.query}”.`
        : "Nenhum material corresponde aos filtros.",
    })
  );

  const count = qs("#search-count");
  if (count) {
    const parts = [];
    if (state.query) parts.push(`para “${state.query}”`);
    if (state.type) parts.push(`tipo ${typeInfo(state.type).label}`);
    if (state.origin) {
      const origin = originOptions.find((item) => item.id === state.origin);
      if (origin) parts.push(`em ${origin.label}`);
    }

    count.textContent = `${plural(
      results.length,
      "resultado",
      "resultados"
    )}${parts.length ? ` ${parts.join(" · ")}` : ""}`;
  }

  syncUrl();
}

/* --- Ligações ------------------------------------------------------------- */
const typeFilter = createFilterGroup({
  container: qs("#search-type-filters"),
  label: "Tipo",
  options: typeOptions,
  value: state.type,
  allLabel: "Todos",
  onChange: (value) => {
    state.type = value;
    update();
  },
});

const originFilter = createFilterGroup({
  container: qs("#search-origin-filters"),
  label: "Origem",
  options: originOptions,
  value: state.origin,
  allLabel: "Tudo",
  onChange: (value) => {
    state.origin = value;
    update();
  },
});

const input = qs("#page-search-input");
const form = qs("#page-search");

input?.addEventListener("input", (ev) => {
  state.query = ev.target.value.trim();
  update();
});

// Nesta página o Enter não recarrega: a lista é filtrada ao vivo.
form?.addEventListener("submit", (ev) => {
  ev.preventDefault();
  state.query = input.value.trim();
  update();
  input.blur();
});

// Reage ao botão "voltar" do navegador.
window.addEventListener("popstate", () => {
  const current = new URLSearchParams(window.location.search);
  state.query = current.get("q") || "";
  state.type = current.get("tipo") || null;
  state.origin = current.get("origem") || null;
  if (input) input.value = state.query;
  typeFilter.setValue(state.type);
  originFilter.setValue(state.origin);
  update();
});

update();
input?.focus({ preventScroll: true });

// Oculta o painel de sugestões nesta página: os resultados completos já
// aparecem abaixo, e duas listas simultâneas competiriam pela atenção.
qs("#page-search-panel")?.remove();
