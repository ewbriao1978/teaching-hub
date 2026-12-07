/**
 * card.js — cartões reutilizáveis (área, disciplina, categoria e link simples).
 */

import { icon } from "../core/icons.js";
import { esc, escUrl } from "../core/dom.js";
import {
  disciplineUrl,
  categoryUrl,
  areaUrl,
  sharedUrl,
  plural,
} from "../core/format.js";
import {
  totalDaDisciplina,
  areaOfDiscipline,
  acervoDaArea,
  ehCompartilhado,
} from "../core/acervo.js";

/** Cartão de disciplina usado na página inicial e na listagem. */
export function disciplineCard(discipline) {
  const count = totalDaDisciplina(discipline.id);
  const area = areaOfDiscipline(discipline.id);
  const tags = (discipline.tags || [])
    .slice(0, 3)
    .map((tag) => `<li class="tag">${esc(tag)}</li>`)
    .join("");

  return `
    <article class="card card--link card--discipline" style="--accent-h:${Number(
      discipline.hue
    )}">
      <div class="card__icon">${icon(discipline.icon, { size: 21 })}</div>

      <div>
        <p class="card__code">${esc(
          discipline.code || (area ? `Área · ${area.name}` : "")
        )}</p>
        <h3 class="card__title">${esc(discipline.name)}</h3>
      </div>

      <p class="card__text">${esc(discipline.summary)}</p>
      <ul class="tag-list">${tags}</ul>

      <div class="card__foot">
        <span>${plural(count, "material", "materiais")}</span>
        <span class="card__cta">Acessar ${icon("arrow-right", {
          size: 15,
        })}</span>
      </div>

      <!-- Link que cobre o cartão inteiro, mantendo um único alvo de foco. -->
      <a class="card__link" href="${disciplineUrl(discipline.id)}">
        <span class="sr-only">Abrir a disciplina ${esc(discipline.name)}</span>
      </a>
    </article>`;
}

/**
 * Cartão de uma área de conhecimento (página inicial).
 * Mostra quantas disciplinas reúne e quantos materiais há no acervo comum.
 */
export function areaCard(area) {
  const materiais = acervoDaArea(area).length;
  const nomes = (area.disciplinas || []).length;

  return `
    <article class="card card--link card--discipline card--area"
             style="--accent-h:${Number(area.hue)}">
      <div class="card__icon">${icon(area.icon, { size: 21 })}</div>

      <div>
        <p class="card__code">Área</p>
        <h3 class="card__title">${esc(area.name)}</h3>
      </div>

      <p class="card__text">${esc(area.description)}</p>

      <ul class="tag-list">
        ${(area.eixos || [])
          .slice(0, 4)
          .map((eixo) => `<li class="tag">${esc(eixo.name)}</li>`)
          .join("")}
      </ul>

      <div class="card__foot">
        <span>${plural(nomes, "disciplina", "disciplinas")} ·
              ${plural(materiais, "material", "materiais")}</span>
        <span class="card__cta">Acessar ${icon("arrow-right", {
          size: 15,
        })}</span>
      </div>

      <a class="card__link" href="${areaUrl(area.id)}">
        <span class="sr-only">Abrir a área ${esc(area.name)}</span>
      </a>
    </article>`;
}

/**
 * Cartão de escolha de disciplina dentro de uma área.
 * Diferente de `disciplineCard`: destaca a identificação, o nível e a
 * descrição pedagógica, que são o que distingue as duas disciplinas.
 */
export function disciplineOptionCard(discipline, counts = {}) {
  const meta = [discipline.level, discipline.semester, discipline.workload]
    .filter(Boolean)
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  return `
    <article class="card card--link card--option"
             style="--accent-h:${Number(discipline.hue)}">
      <div class="card__icon">${icon(discipline.icon, { size: 21 })}</div>

      <div>
        <p class="card__code">${esc(discipline.code || "Disciplina")}</p>
        <h3 class="card__title">${esc(discipline.name)}</h3>
      </div>

      <ul class="card__meta">${meta}</ul>

      <p class="card__text">${esc(discipline.pedagogia || discipline.summary)}</p>

      <div class="card__foot">
        <span>${plural(counts.todos || 0, "material", "materiais")} ·
              ${counts.compartilhados || 0} compartilhado${
    counts.compartilhados === 1 ? "" : "s"
  }</span>
        <span class="card__cta">Entrar ${icon("arrow-right", {
          size: 15,
        })}</span>
      </div>

      <a class="card__link" href="${disciplineUrl(discipline.id)}">
        <span class="sr-only">Abrir a disciplina ${esc(discipline.name)}</span>
      </a>
    </article>`;
}

/** Cartão da terceira opção da área: o acervo comum às disciplinas. */
export function sharedCard(area) {
  const itens = acervoDaArea(area);
  const comuns = itens.filter(ehCompartilhado).length;

  return `
    <article class="card card--link card--option card--shared"
             style="--accent-h:${Number(area.hue)}">
      <div class="card__icon">${icon("library", { size: 21 })}</div>

      <div>
        <p class="card__code">Acervo da área</p>
        <h3 class="card__title">Conteúdos compartilhados</h3>
      </div>

      <ul class="card__meta">
        <li>${esc(
          (area.eixos || []).length + " eixos temáticos"
        )}</li>
        <li>Fonte única de dados</li>
      </ul>

      <p class="card__text">
        Os materiais organizados por tecnologia e assunto, com a indicação de
        em qual disciplina cada um é usado. Nada é cadastrado duas vezes.
      </p>

      <div class="card__foot">
        <span>${plural(itens.length, "material", "materiais")} ·
              ${comuns} em comum</span>
        <span class="card__cta">Abrir ${icon("arrow-right", {
          size: 15,
        })}</span>
      </div>

      <a class="card__link" href="${sharedUrl(area.id)}">
        <span class="sr-only">Abrir os conteúdos compartilhados de ${esc(
          area.name
        )}</span>
      </a>
    </article>`;
}

/** Cartão de um eixo temático, com atalho para a sua âncora. */
export function eixoCard(eixo, areaId) {
  return `
    <article class="card card--link" style="--accent-h:${Number(eixo.hue)}">
      <div class="card__icon">${icon(eixo.icon, { size: 20 })}</div>
      <h3 class="card__title">${esc(eixo.name)}</h3>
      <p class="card__text">${esc(eixo.description)}</p>

      <div class="card__foot">
        <span>${plural(eixo.total || 0, "material", "materiais")}</span>
        <span class="card__cta">Ver ${icon("arrow-right", { size: 15 })}</span>
      </div>

      <a class="card__link" href="${sharedUrl(areaId, eixo.id)}">
        <span class="sr-only">Ver o eixo ${esc(eixo.name)}</span>
      </a>
    </article>`;
}

/** Cartão de categoria da Biblioteca Técnica. */
export function categoryCard(category) {
  const count = (category.items || []).length;

  return `
    <article class="card card--link" style="--accent-h:${Number(
      category.hue
    )}">
      <div class="card__icon">${icon(category.icon, { size: 20 })}</div>
      <h3 class="card__title">${esc(category.name)}</h3>
      <p class="card__text">${esc(category.description)}</p>

      <div class="card__foot">
        <span>${plural(count, "referência", "referências")}</span>
        <span class="card__cta">Ver ${icon("arrow-right", { size: 15 })}</span>
      </div>

      <a class="card__link" href="${categoryUrl(category.id)}">
        <span class="sr-only">Abrir a categoria ${esc(category.name)}</span>
      </a>
    </article>`;
}

/**
 * Cartão de link simples (links institucionais e profissionais).
 * Links externos abrem em nova aba com `rel="noopener noreferrer"`.
 */
export function linkCard(link) {
  const external = /^https?:\/\//i.test(String(link.url || ""));
  const demo = Boolean(link.demo);

  const anchor = demo
    ? ""
    : `<a class="card__link" href="${escUrl(link.url)}"${
        external ? ' target="_blank" rel="noopener noreferrer"' : ""
      }><span class="sr-only">${esc(link.label)}</span></a>`;

  return `
    <article class="card ${demo ? "" : "card--link"}">
      <div class="card__icon">${icon(link.icon, { size: 19 })}</div>
      <h3 class="card__title">
        ${esc(link.label)}
        ${demo ? '<span class="badge badge--demo">Demonstrativo</span>' : ""}
      </h3>
      ${link.description ? `<p class="card__text">${esc(link.description)}</p>` : ""}
      ${anchor}
    </article>`;
}
