/**
 * discipline.js — página individual de uma disciplina.
 *
 * A disciplina é escolhida pelo parâmetro `d` da URL:
 *   disciplina.html?d=backend
 *
 * As seções exibidas (materiais, slides, repositórios, videoaulas, exemplos de
 * código, atividades, documentação) vêm de assets/js/core/taxonomy.js; só são
 * renderizadas as que têm pelo menos um material cadastrado.
 */

import { disciplines, disciplineById } from "../../../data/disciplines.js";

import { boot, demoNotice } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, qsa, render } from "../core/dom.js";
import { SECTIONS, typeInfo } from "../core/taxonomy.js";
import { plural, queryParam, disciplineUrl } from "../core/format.js";
import { resourceList, emptyState } from "../components/resource-list.js";
import { createFilterGroup } from "../components/filters.js";

const discipline = disciplineById[queryParam("d") || ""];

/* ---------------------------------------------------------------------------
   Disciplina inexistente: mostra um estado vazio em vez de uma página quebrada.
   --------------------------------------------------------------------------- */
if (!discipline) {
  boot({ title: "Disciplina não encontrada" });

  render(
    qs("#discipline-head"),
    `<div class="container">
       <h1 class="page-head__title">Disciplina não encontrada</h1>
       <p class="page-head__lead">
         O endereço acessado não corresponde a nenhuma disciplina cadastrada.
       </p>
     </div>`
  );

  render(
    qs("#discipline-body"),
    `<div class="section">
       ${emptyState(
         "Nada para exibir aqui.",
         "Use a lista de disciplinas para escolher uma página válida."
       )}
       <p style="margin-top: var(--sp-4)">
         <a class="btn btn--primary" href="disciplinas.html">Ver disciplinas</a>
       </p>
     </div>`
  );
} else {
  boot({ title: discipline.name, accentHue: discipline.hue });
  renderDiscipline(discipline);
}

/* ---------------------------------------------------------------------------
   Renderização
   --------------------------------------------------------------------------- */
function renderDiscipline(data) {
  const resources = data.resources || [];

  /* --- Cabeçalho ---------------------------------------------------------- */
  render(
    qs("#discipline-head"),
    `<div class="container">
      <nav aria-label="Trilha de navegação">
        <ol class="breadcrumb">
          <li><a href="index.html">Início</a></li>
          <li>${icon("chevron-right", { size: 14 })}</li>
          <li><a href="disciplinas.html">Disciplinas</a></li>
          <li>${icon("chevron-right", { size: 14 })}</li>
          <li aria-current="page">${esc(data.name)}</li>
        </ol>
      </nav>

      <div class="page-head__top">
        <span class="page-head__icon">${icon(data.icon, { size: 24 })}</span>
        <div>
          <p class="card__code">${esc(data.code || "")}</p>
          <h1 class="page-head__title">${esc(data.name)}</h1>
        </div>
      </div>

      <p class="page-head__lead">${esc(data.summary)}</p>

      <ul class="page-head__meta">
        ${
          data.level
            ? `<li>${icon("graduation-cap", { size: 15 })}${esc(
                data.level
              )}</li>`
            : ""
        }
        ${
          data.semester
            ? `<li>${icon("calendar", { size: 15 })}${esc(data.semester)}</li>`
            : ""
        }
        ${
          data.workload
            ? `<li>${icon("clock", { size: 15 })}${esc(data.workload)}</li>`
            : ""
        }
        <li>${icon("book-open", { size: 15 })}${plural(
      resources.length,
      "material",
      "materiais"
    )}</li>
      </ul>

      <ul class="tag-list" style="margin-top: var(--sp-4)">
        ${(data.tags || [])
          .map((tag) => `<li class="tag">${esc(tag)}</li>`)
          .join("")}
      </ul>
    </div>`
  );

  /* --- Seções com conteúdo ----------------------------------------------- */
  const sections = SECTIONS.filter((section) =>
    resources.some((resource) => resource.section === section.id)
  );

  /* --- Navegação interna (âncoras) --------------------------------------- */
  render(
    qs("#discipline-toc"),
    `<a class="chip" href="#ementa">${icon("scroll-text", {
      size: 15,
    })}<span>Apresentação e ementa</span></a>
     ${sections
       .map(
         (section) =>
           `<a class="chip" href="#${section.id}">${icon(section.icon, {
             size: 15,
           })}<span>${esc(section.label)}</span></a>`
       )
       .join("")}`
  );

  /* --- Corpo da página --------------------------------------------------- */
  render(
    qs("#discipline-body"),
    `${syllabusMarkup(data)}

     <section class="section" id="materiais-da-disciplina">
       <div class="section__head">
         <div>
           <h2 class="section__title">${icon("library", {
             size: 20,
           })} Materiais da disciplina</h2>
           <p class="section__desc">
             Use os filtros para ver apenas um tipo de material.
           </p>
         </div>
       </div>

       <div id="discipline-filters"></div>
       <p class="text-sm text-muted" id="discipline-count" role="status" aria-live="polite"></p>

       <div id="discipline-sections" style="margin-top: var(--sp-4)"></div>
     </section>

     <div class="section">${demoNotice()}</div>

     ${siblingsMarkup(data)}`
  );

  /* --- Filtro por tipo de material --------------------------------------- */
  const typeCounts = new Map();
  for (const resource of resources) {
    typeCounts.set(resource.type, (typeCounts.get(resource.type) || 0) + 1);
  }

  const typeOptions = [...typeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({
      id,
      label: typeInfo(id).label,
      icon: typeInfo(id).icon,
      count,
    }));

  const state = { type: null };

  function updateSections() {
    const visible = state.type
      ? resources.filter((resource) => resource.type === state.type)
      : resources;

    const html = sections
      .map((section) => {
        const items = visible.filter(
          (resource) => resource.section === section.id
        );
        // Com filtro ativo, seções vazias desaparecem em vez de ficarem ocas.
        if (!items.length && state.type) return "";

        return `
          <section class="section" id="${section.id}" style="padding-top: var(--sp-6)">
            <div class="section__head">
              <div>
                <h3 class="section__title">${icon(section.icon, {
                  size: 18,
                })} ${esc(section.label)}</h3>
                <p class="section__desc">${esc(section.description)}</p>
              </div>
              <span class="text-sm text-muted">${plural(
                items.length,
                "item",
                "itens"
              )}</span>
            </div>
            ${resourceList(items)}
          </section>`;
      })
      .join("");

    render(
      qs("#discipline-sections"),
      html ||
        emptyState(
          "Nenhum material com esse filtro.",
          "Escolha outro tipo ou volte para “Todos”."
        )
    );

    const count = qs("#discipline-count");
    if (count) {
      count.textContent = state.type
        ? `${plural(visible.length, "material", "materiais")} do tipo ${
            typeInfo(state.type).label
          }`
        : `${plural(resources.length, "material", "materiais")} no total`;
    }
  }

  createFilterGroup({
    container: qs("#discipline-filters"),
    label: "Tipo",
    options: typeOptions,
    allLabel: "Todos",
    onChange: (value) => {
      state.type = value;
      updateSections();
    },
  });

  updateSections();

  // Rola até a âncora da URL depois de o conteúdo existir no DOM
  // (ex.: disciplina.html?d=backend#repositorios vindo da pesquisa).
  if (window.location.hash) {
    const target = qs(window.location.hash);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Fecha os acordeões abertos por padrão em telas pequenas, para encurtar
  // a rolagem inicial no celular.
  if (window.matchMedia("(max-width: 640px)").matches) {
    qsa(".accordion[open]").forEach((item) => item.removeAttribute("open"));
  }
}

/* --- Apresentação e ementa ------------------------------------------------- */
function syllabusMarkup(data) {
  const syllabus = data.syllabus;
  if (!syllabus) return "";

  const objectives = (syllabus.objectives || [])
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  const units = (syllabus.units || [])
    .map(
      (unit, i) => `
      <details class="accordion"${i === 0 ? " open" : ""}>
        <summary class="accordion__summary">
          <span class="accordion__num">U${i + 1}</span>
          <span>${esc(unit.title)}</span>
          ${icon("chevron-down", { size: 16 })}
        </summary>
        <div class="accordion__content">
          <ul>${(unit.topics || [])
            .map((topic) => `<li>${esc(topic)}</li>`)
            .join("")}</ul>
        </div>
      </details>`
    )
    .join("");

  const bibliography = (syllabus.bibliography || [])
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  return `
    <section class="section" id="ementa">
      <div class="section__head">
        <div>
          <h2 class="section__title">${icon("scroll-text", {
            size: 20,
          })} Apresentação e ementa</h2>
        </div>
      </div>

      <div class="panel">
        <div class="prose prose--muted">
          <p>${esc(syllabus.description)}</p>
        </div>

        ${
          objectives
            ? `<h3 class="eyebrow" style="margin-top: var(--sp-5)">Objetivos de aprendizagem</h3>
               <ul class="prose prose--muted" style="margin-top: var(--sp-2)">${objectives}</ul>`
            : ""
        }

        ${
          units
            ? `<h3 class="eyebrow" style="margin-top: var(--sp-6)">Unidades</h3>
               <div style="margin-top: var(--sp-3)">${units}</div>`
            : ""
        }

        <dl class="def-list" style="margin-top: var(--sp-6)">
          ${
            syllabus.evaluation
              ? `<div>
                   <dt>Avaliação</dt>
                   <dd>${esc(syllabus.evaluation)}</dd>
                 </div>`
              : ""
          }
          ${
            bibliography
              ? `<div>
                   <dt>Bibliografia</dt>
                   <dd><ul style="padding-left:1rem">${bibliography}</ul></dd>
                 </div>`
              : ""
          }
        </dl>
      </div>
    </section>`;
}

/* --- Navegação entre disciplinas ------------------------------------------ */
function siblingsMarkup(data) {
  const position = disciplines.findIndex((item) => item.id === data.id);
  const previous = disciplines[position - 1];
  const next = disciplines[position + 1];

  if (!previous && !next) return "";

  return `
    <nav class="section" aria-label="Outras disciplinas"
         style="display:flex; gap:var(--sp-3); flex-wrap:wrap; justify-content:space-between">
      ${
        previous
          ? `<a class="btn" href="${disciplineUrl(previous.id)}">${icon(
              "arrow-left",
              { size: 15 }
            )} ${esc(previous.name)}</a>`
          : "<span></span>"
      }
      ${
        next
          ? `<a class="btn" href="${disciplineUrl(next.id)}">${esc(
              next.name
            )} ${icon("arrow-right", { size: 15 })}</a>`
          : "<span></span>"
      }
    </nav>`;
}
