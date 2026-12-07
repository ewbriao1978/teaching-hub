/**
 * area.js — página de uma área de conhecimento.
 *
 * A área é escolhida pelo parâmetro `a` da URL:
 *   area.html?a=desenvolvimento-web
 *
 * A página apresenta as três portas de entrada da área — uma por disciplina,
 * mais os conteúdos compartilhados — e, abaixo, a comparação entre as
 * disciplinas e os eixos temáticos do acervo.
 */

import { disciplineById } from "../../../data/disciplines.js";

import { boot, demoNotice } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, render } from "../core/dom.js";
import { plural, queryParam, sharedUrl } from "../core/format.js";
import {
  areaById,
  acervoDaArea,
  ehCompartilhado,
  materiaisDaDisciplina,
  eixosComMateriais,
} from "../core/acervo.js";
import {
  disciplineOptionCard,
  sharedCard,
  eixoCard,
} from "../components/card.js";
import { emptyState } from "../components/resource-list.js";

const area = areaById[queryParam("a") || ""];

/* ---------------------------------------------------------------------------
   Área inexistente: estado vazio, em vez de uma página quebrada.
   --------------------------------------------------------------------------- */
if (!area) {
  boot({ title: "Área não encontrada" });

  render(
    qs("#area-head"),
    `<div class="container">
       <h1 class="page-head__title">Área não encontrada</h1>
       <p class="page-head__lead">
         O endereço acessado não corresponde a nenhuma área cadastrada.
       </p>
     </div>`
  );

  render(
    qs("#area-body"),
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
  boot({ title: area.name, accentHue: area.hue });
  renderArea(area);
}

/* ---------------------------------------------------------------------------
   Renderização
   --------------------------------------------------------------------------- */
function renderArea(data) {
  const itens = acervoDaArea(data);
  const compartilhados = itens.filter(ehCompartilhado);

  const turmas = (data.disciplinas || [])
    .map((id) => disciplineById[id])
    .filter(Boolean);

  /* --- Cabeçalho ---------------------------------------------------------- */
  render(
    qs("#area-head"),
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
          <p class="card__code">Área de conhecimento</p>
          <h1 class="page-head__title">${esc(data.name)}</h1>
        </div>
      </div>

      <p class="page-head__lead">${esc(data.description)}</p>

      <ul class="page-head__meta">
        <li>${icon("graduation-cap", { size: 15 })}${plural(
      turmas.length,
      "disciplina",
      "disciplinas"
    )}</li>
        <li>${icon("book-open", { size: 15 })}${plural(
      itens.length,
      "material",
      "materiais"
    )}</li>
        <li>${icon("library", { size: 15 })}${plural(
      compartilhados.length,
      "material compartilhado",
      "materiais compartilhados"
    )}</li>
        <li>${icon("blocks", { size: 15 })}${plural(
      (data.eixos || []).length,
      "eixo temático",
      "eixos temáticos"
    )}</li>
      </ul>
    </div>`
  );

  /* --- Corpo -------------------------------------------------------------- */
  const eixos = eixosComMateriais(data);

  render(
    qs("#area-body"),
    `<section class="section" id="acessos">
       <div class="section__head">
         <div>
           <h2 class="section__title">${icon("layers", {
             size: 20,
           })} Como você quer entrar</h2>
           <p class="section__desc">
             As duas disciplinas são distintas — ementa, nível e ritmo próprios —
             e usam a mesma biblioteca de materiais.
           </p>
         </div>
       </div>

       <div class="grid grid--wide">
         ${turmas
           .map((discipline) => {
             const materiais = materiaisDaDisciplina(discipline.id);
             return disciplineOptionCard(discipline, {
               todos: materiais.todos.length,
               compartilhados: materiais.compartilhados.length,
             });
           })
           .join("")}
         ${sharedCard(data)}
       </div>
     </section>

     ${resumoMarkup(data)}
     ${comparacaoMarkup(turmas)}

     <section class="section" id="eixos">
       <div class="section__head">
         <div>
           <h2 class="section__title">${icon("blocks", {
             size: 20,
           })} Eixos do acervo</h2>
           <p class="section__desc">
             Os materiais são organizados por tecnologia e assunto, não por
             disciplina.
           </p>
         </div>
         <a class="btn btn--ghost" href="${sharedUrl(data.id)}">Ver todos</a>
       </div>

       <div class="grid grid--cards">
         ${eixos.map((eixo) => eixoCard(eixo, data.id)).join("")}
       </div>
     </section>

     <div class="section">${demoNotice()}</div>`
  );
}

/* --- Resumo da área ------------------------------------------------------- */
function resumoMarkup(data) {
  if (!data.summary) return "";

  return `
    <section class="section" id="sobre">
      <div class="section__head">
        <div>
          <h2 class="section__title">${icon("scroll-text", {
            size: 20,
          })} Sobre a área</h2>
        </div>
      </div>
      <div class="panel">
        <div class="prose prose--muted"><p>${esc(data.summary)}</p></div>
      </div>
    </section>`;
}

/* --- Comparação entre as disciplinas -------------------------------------- */
function comparacaoMarkup(turmas) {
  if (turmas.length < 2) return "";

  const linhas = [
    ["Curso e nível", (d) => d.level],
    ["Período", (d) => d.semester],
    ["Carga horária", (d) => d.workload],
    [
      "Ponto de partida",
      (d) => d.syllabus?.units?.[0]?.title || "—",
    ],
    ["Tecnologias centrais", (d) => (d.tags || []).join(", ")],
    [
      "Materiais",
      (d) => {
        const materiais = materiaisDaDisciplina(d.id);
        return `${materiais.todos.length} (${materiais.compartilhados.length} compartilhados)`;
      },
    ],
  ];

  return `
    <section class="section" id="comparacao">
      <div class="section__head">
        <div>
          <h2 class="section__title">${icon("list-checks", {
            size: 20,
          })} O que diferencia as duas disciplinas</h2>
          <p class="section__desc">
            Mesmos materiais, objetivos de aprendizagem diferentes.
          </p>
        </div>
      </div>

      <div class="table-scroll">
        <table class="compare">
          <thead>
            <tr>
              <th scope="col">Critério</th>
              ${turmas
                .map(
                  (d) =>
                    `<th scope="col" style="--accent-h:${Number(
                      d.hue
                    )}">${esc(d.name)}</th>`
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${linhas
              .map(
                ([rotulo, valor]) => `
              <tr>
                <th scope="row">${esc(rotulo)}</th>
                ${turmas
                  .map((d) => `<td>${esc(valor(d) || "—")}</td>`)
                  .join("")}
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}
