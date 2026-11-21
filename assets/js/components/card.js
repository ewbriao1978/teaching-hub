/**
 * card.js — cartões reutilizáveis (disciplina, categoria e link simples).
 */

import { icon } from "../core/icons.js";
import { esc, escUrl } from "../core/dom.js";
import { disciplineUrl, categoryUrl, plural } from "../core/format.js";

/** Cartão de disciplina usado na página inicial e na listagem. */
export function disciplineCard(discipline) {
  const count = (discipline.resources || []).length;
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
        <p class="card__code">${esc(discipline.code || "")}</p>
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
