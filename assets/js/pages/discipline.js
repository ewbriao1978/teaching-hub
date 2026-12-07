/**
 * discipline.js — página individual de uma disciplina.
 *
 * A disciplina é escolhida pelo parâmetro `d` da URL:
 *   disciplina.html?d=backend
 *
 * As seções exibidas (materiais, slides, repositórios, videoaulas, exemplos de
 * código, atividades, documentação) vêm de assets/js/core/taxonomy.js; só são
 * renderizadas as que têm pelo menos um material cadastrado.
 *
 * Os materiais vêm de duas origens, resolvidas por assets/js/core/acervo.js:
 * o que está em `resources` da disciplina e o que o acervo da sua área marcou
 * para ela. Um material usado nas duas disciplinas da área existe uma única
 * vez e recebe o selo "Compartilhado".
 */

import { disciplines, disciplineById } from "../../../data/disciplines.js";

import { boot, demoNotice } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, qsa, render } from "../core/dom.js";
import { SECTIONS, typeInfo } from "../core/taxonomy.js";
import {
  plural,
  queryParam,
  disciplineUrl,
  areaUrl,
  sharedUrl,
  dateValue,
} from "../core/format.js";
import {
  materiaisDaDisciplina,
  nivelInfo,
} from "../core/acervo.js";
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
  const materiais = materiaisDaDisciplina(data.id);
  const resources = materiais.todos;
  const area = materiais.area;

  /* --- Cabeçalho ---------------------------------------------------------- */
  render(
    qs("#discipline-head"),
    `<div class="container">
      <nav aria-label="Trilha de navegação">
        <ol class="breadcrumb">
          <li><a href="index.html">Início</a></li>
          <li>${icon("chevron-right", { size: 14 })}</li>
          <li><a href="disciplinas.html">Disciplinas</a></li>
          ${
            area
              ? `<li>${icon("chevron-right", { size: 14 })}</li>
                 <li><a href="${areaUrl(area.id)}">${esc(area.name)}</a></li>`
              : ""
          }
          <li>${icon("chevron-right", { size: 14 })}</li>
          <li aria-current="page">${esc(data.name)}</li>
        </ol>
      </nav>

      <div class="page-head__top">
        <span class="page-head__icon">${icon(data.icon, { size: 24 })}</span>
        <div>
          <p class="card__code">${esc(
            data.code || (area ? `Área · ${area.name}` : "")
          )}</p>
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
        ${
          materiais.compartilhados.length
            ? `<li>${icon("library", { size: 15 })}${plural(
                materiais.compartilhados.length,
                "compartilhado com a área",
                "compartilhados com a área"
              )}</li>`
            : ""
        }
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
  const temRecomendados = Boolean(
    (data.niveisSugeridos || []).length &&
      resources.some((resource) =>
        (data.niveisSugeridos || []).includes(resource.nivel)
      )
  );

  render(
    qs("#discipline-toc"),
    `<a class="chip" href="#ementa">${icon("scroll-text", {
      size: 15,
    })}<span>Apresentação e ementa</span></a>
     ${
       temRecomendados
         ? `<a class="chip" href="#recomendados">${icon("target", {
             size: 15,
           })}<span>Recomendados</span></a>`
         : ""
     }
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
    `${areaMarkup(data, area, materiais)}

     ${syllabusMarkup(data)}

     ${recomendadosMarkup(data, resources)}

     <section class="section" id="materiais-da-disciplina">
       <div class="section__head">
         <div>
           <h2 class="section__title">${icon("library", {
             size: 20,
           })} Materiais da disciplina</h2>
           <p class="section__desc">
             ${
               materiais.compartilhados.length
                 ? "Inclui os materiais próprios e os compartilhados com a área. Use os filtros para separá-los."
                 : "Use os filtros para ver apenas um tipo de material."
             }
           </p>
         </div>
       </div>

       <div id="discipline-origin-filters"></div>
       <div id="discipline-filters" style="margin-top: var(--sp-3)"></div>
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

  /* --- Filtro por procedência do material -------------------------------- */
  const originOptions = materiais.compartilhados.length
    ? [
        {
          id: "proprios",
          label: "Próprios da disciplina",
          icon: "bookmark",
          count: materiais.proprios.length,
        },
        {
          id: "compartilhados",
          label: "Compartilhados com a área",
          icon: "library",
          count: materiais.compartilhados.length,
        },
      ]
    : [];

  const state = { type: null, origin: null };

  function filtrados() {
    let visible = resources;
    if (state.origin === "proprios") {
      visible = visible.filter((resource) => !resource.compartilhado);
    } else if (state.origin === "compartilhados") {
      visible = visible.filter((resource) => resource.compartilhado);
    }
    if (state.type) {
      visible = visible.filter((resource) => resource.type === state.type);
    }
    return visible;
  }

  function updateSections() {
    const visible = filtrados();
    const filtrando = Boolean(state.type || state.origin);

    const html = sections
      .map((section) => {
        const items = visible.filter(
          (resource) => resource.section === section.id
        );
        // Com filtro ativo, seções vazias desaparecem em vez de ficarem ocas.
        if (!items.length && filtrando) return "";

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
      const partes = [];
      if (state.origin === "proprios") partes.push("próprios da disciplina");
      if (state.origin === "compartilhados") {
        partes.push("compartilhados com a área");
      }
      if (state.type) partes.push(`do tipo ${typeInfo(state.type).label}`);

      count.textContent = partes.length
        ? `${plural(visible.length, "material", "materiais")} ${partes.join(
            " · "
          )}`
        : `${plural(resources.length, "material", "materiais")} no total`;
    }
  }

  if (originOptions.length) {
    createFilterGroup({
      container: qs("#discipline-origin-filters"),
      label: "Procedência",
      options: originOptions,
      allLabel: "Todos",
      onChange: (value) => {
        state.origin = value;
        updateSections();
      },
    });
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

/* --- Contexto da área ------------------------------------------------------ */
/**
 * Faixa que situa a disciplina na sua área e dá acesso ao acervo comum e à
 * disciplina irmã. Só aparece quando a disciplina integra uma área.
 */
function areaMarkup(data, area, materiais) {
  if (!area) return "";

  const irmas = (area.disciplinas || [])
    .filter((id) => id !== data.id)
    .map((id) => disciplineById[id])
    .filter(Boolean);

  return `
    <section class="section" id="area" style="padding-bottom: 0">
      <aside class="panel panel--area" style="--accent-h:${Number(area.hue)}">
        <p class="eyebrow">${icon(area.icon, { size: 14 })} Área · ${esc(
    area.name
  )}</p>

        <p class="text-sm" style="margin-top: var(--sp-2)">
          Esta disciplina integra a área <strong>${esc(
            area.name
          )}</strong> e usa a biblioteca de materiais comum a ela:
          ${plural(
            materiais.compartilhados.length,
            "material compartilhado",
            "materiais compartilhados"
          )} de ${plural(
    materiais.todos.length,
    "material",
    "materiais"
  )} listados abaixo.
        </p>

        <div class="panel__actions">
          <a class="btn btn--sm" href="${areaUrl(area.id)}">
            ${icon("layers", { size: 15 })} Ver a área
          </a>
          <a class="btn btn--sm" href="${sharedUrl(area.id)}">
            ${icon("library", { size: 15 })} Conteúdos compartilhados
          </a>
          ${irmas
            .map(
              (irma) =>
                `<a class="btn btn--sm" href="${disciplineUrl(irma.id)}">
                   ${icon(irma.icon, { size: 15 })} ${esc(irma.name)}
                 </a>`
            )
            .join("")}
        </div>
      </aside>
    </section>`;
}

/* --- Materiais recomendados para o nível da turma -------------------------- */
/**
 * Recorte dos materiais cujo `nivel` consta de `niveisSugeridos` da
 * disciplina — o atalho para quem está começando a estudar por ela.
 */
function recomendadosMarkup(data, resources) {
  const niveis = data.niveisSugeridos || [];
  if (!niveis.length) return "";

  const itens = resources
    .filter((resource) => niveis.includes(resource.nivel))
    .sort((a, b) => dateValue(b.updated) - dateValue(a.updated))
    .slice(0, 6);

  if (!itens.length) return "";

  const rotulos = niveis
    .map((nivel) => nivelInfo(nivel)?.label)
    .filter(Boolean)
    .join(" e ");

  return `
    <section class="section" id="recomendados">
      <div class="section__head">
        <div>
          <h2 class="section__title">${icon("target", {
            size: 20,
          })} Recomendados para esta turma</h2>
          <p class="section__desc">
            Materiais de nível ${esc(rotulos.toLowerCase())}, no ritmo previsto
            para a disciplina.
          </p>
        </div>
      </div>
      ${resourceList(itens)}
    </section>`;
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
