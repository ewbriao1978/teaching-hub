/**
 * home.js — página inicial.
 *
 * Monta: apresentação, pesquisa global, cartões das disciplinas, materiais
 * adicionados recentemente, atalho para a Biblioteca Técnica e links.
 */

import { site } from "../../../data/site.js";
import { disciplines } from "../../../data/disciplines.js";
import { libraryCategories } from "../../../data/library.js";

import { boot, demoNotice, reveal } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, render } from "../core/dom.js";
import { buildIndex, recentItems } from "../core/search.js";
import { disciplineCard, categoryCard, linkCard } from "../components/card.js";
import { resourceList } from "../components/resource-list.js";
import { searchBoxMarkup, initSearchBox } from "../components/search-box.js";

boot();

const index = buildIndex();

/* --- Métricas do portal --------------------------------------------------- */
const totalResources = disciplines.reduce(
  (sum, discipline) => sum + (discipline.resources || []).length,
  0
);
const totalLibrary = libraryCategories.reduce(
  (sum, category) => sum + (category.items || []).length,
  0
);
const totalTags = new Set(
  disciplines.flatMap((discipline) => discipline.tags || [])
).size;

/* --- Apresentação + pesquisa ---------------------------------------------- */
render(
  qs("#hero"),
  `
  <div class="container">
    <p class="eyebrow">${icon("sparkles", { size: 14 })} ${esc(
    site.owner.name
  )}</p><br>
        <p class="eyebrow">${icon("sparkles", { size: 14 })} ${esc(
    site.owner.role
  )}</p>

    <h1 class="hero__title">
      Materiais, código e documentação <em>em um só lugar</em>
    </h1>

    <p class="hero__lead">${esc(site.intro)}</p>

    ${searchBoxMarkup({ id: "home-search" })}

<!--
    <ul class="stats">
      <li class="stat">
        <p class="stat__value">${disciplines.length}</p>
        <p class="stat__label">Disciplinas</p>
      </li>
      <li class="stat">
        <p class="stat__value">${totalResources}</p>
        <p class="stat__label">Materiais</p>
      </li>
      <li class="stat">
        <p class="stat__value">${totalLibrary}</p>
        <p class="stat__label">Referências técnicas</p>
      </li>
      <li class="stat">
        <p class="stat__value">${totalTags}</p>
        <p class="stat__label">Tecnologias</p>
      </li>
    </ul>  
    -->
  </div>`
);

initSearchBox({ id: "home-search", index });
reveal("#hero");

/* --- Disciplinas ---------------------------------------------------------- */
render(
  qs("#home-disciplines"),
  disciplines.map(disciplineCard).join("")
);

/* --- Adicionados recentemente --------------------------------------------- */
render(
  qs("#home-recent"),
  resourceList(recentItems(index, 6), { showOrigin: true })
);

/* --- Biblioteca técnica --------------------------------------------------- */
render(
  qs("#home-library"),
  libraryCategories.slice(0, 6).map(categoryCard).join("")
);

/* --- Links institucionais e profissionais --------------------------------- */
render(
  qs("#home-institutional"),
  site.institutionalLinks.map(linkCard).join("")
);
render(
  qs("#home-professional"),
  site.professionalLinks.map(linkCard).join("")
);

/* --- Aviso de conteúdo demonstrativo -------------------------------------- */
render(qs("#home-notice"), demoNotice());
