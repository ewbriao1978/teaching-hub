/**
 * disciplines.js — listagem de todas as disciplinas.
 *
 * Oferece filtro por texto (nome, ementa, tecnologias) e por tecnologia.
 */

import { disciplines } from "../../../data/disciplines.js";

import { boot } from "../main.js";
import { icon } from "../core/icons.js";
import { qs, render } from "../core/dom.js";
import { normalize } from "../core/search.js";
import { plural } from "../core/format.js";
import { areas, areaOfDiscipline } from "../core/acervo.js";
import { disciplineCard, areaCard } from "../components/card.js";
import { createFilterGroup } from "../components/filters.js";
import { emptyState } from "../components/resource-list.js";

boot({ title: "Disciplinas" });

/* --- Áreas de conhecimento ------------------------------------------------ */
render(qs("#disciplines-areas"), areas.map(areaCard).join(""));

/* --- Trilha de navegação -------------------------------------------------- */
render(
  qs("#breadcrumb"),
  `<li><a href="index.html">Início</a></li>
   <li>${icon("chevron-right", { size: 14 })}</li>
   <li aria-current="page">Disciplinas</li>`
);

/* --- Campo de filtro por texto -------------------------------------------- */
render(
  qs("#disciplines-search"),
  `<div class="search" style="margin-top:0">
     <label class="sr-only" for="disciplines-input">Filtrar disciplinas</label>
     <div class="search__field">
       ${icon("search", { size: 19 })}
       <input class="search__input" type="search" id="disciplines-input"
              placeholder="Filtrar por nome, ementa ou tecnologia…" />
     </div>
   </div>`
);

/* --- Tecnologias disponíveis (ordenadas por frequência) -------------------- */
const tagCount = new Map();
for (const discipline of disciplines) {
  for (const tag of discipline.tags || []) {
    tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
  }
}

const tagOptions = [...tagCount.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"))
  .slice(0, 10)
  .map(([tag, count]) => ({ id: tag, label: tag, count }));

/* --- Estado e renderização ------------------------------------------------ */
const state = { query: "", tag: null };

function matches(discipline) {
  if (state.tag && !(discipline.tags || []).includes(state.tag)) return false;
  if (!state.query) return true;

  const haystack = normalize(
    [
      discipline.name,
      discipline.code,
      discipline.summary,
      discipline.pedagogia,
      discipline.syllabus?.description,
      areaOfDiscipline(discipline.id)?.name,
      (discipline.tags || []).join(" "),
    ].join(" ")
  );

  return normalize(state.query)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function update() {
  const visible = disciplines.filter(matches);

  render(
    qs("#disciplines-grid"),
    visible.length
      ? visible.map(disciplineCard).join("")
      : emptyState(
          "Nenhuma disciplina corresponde ao filtro.",
          "Limpe o texto ou escolha outra tecnologia."
        )
  );

  const count = qs("#disciplines-count");
  if (count) {
    count.textContent = `${plural(
      visible.length,
      "disciplina encontrada",
      "disciplinas encontradas"
    )}${state.tag ? ` · tecnologia: ${state.tag}` : ""}`;
  }
}

createFilterGroup({
  container: qs("#disciplines-filters"),
  label: "Tecnologia",
  options: tagOptions,
  allLabel: "Todas",
  onChange: (value) => {
    state.tag = value;
    update();
  },
});

qs("#disciplines-input")?.addEventListener("input", (ev) => {
  state.query = ev.target.value.trim();
  update();
});

update();
