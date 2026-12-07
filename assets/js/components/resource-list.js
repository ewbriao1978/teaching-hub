/**
 * resource-list.js — item e lista de materiais.
 *
 * Um "recurso" é qualquer material: PDF, slide, repositório, vídeo, exercício,
 * documentação. O tipo define ícone, cor e selo (indicação visual do tipo).
 */

import { icon } from "../core/icons.js";
import { typeInfo, isPending, pendingBadge } from "../core/taxonomy.js";
import { esc, escUrl } from "../core/dom.js";
import { formatDate } from "../core/format.js";

/** true quando o endereço aponta para fora do portal. */
function isExternal(url) {
  return /^https?:\/\//i.test(String(url || ""));
}

/**
 * true quando o item deve abrir em nova aba. Vale para links externos e também
 * para PDFs do próprio portal: um material de aula não deve substituir a página
 * da disciplina em que o aluno estava navegando.
 */
function opensInNewTab(url) {
  return isExternal(url) || /\.pdf($|[?#])/i.test(String(url || ""));
}

/** Etiquetas de tecnologia do item (no máximo 3, para não poluir). */
function tagsMarkup(tags = []) {
  return tags
    .slice(0, 3)
    .map((tag) => `<li class="tag">${esc(tag)}</li>`)
    .join("");
}

/**
 * Markup de um material.
 *
 * @param {object} resource               item de dados
 * @param {{showOrigin?: boolean}} [opts] exibe a disciplina/categoria de origem
 *                                        (usado nos resultados de busca e na
 *                                        lista de recentes da página inicial)
 */
export function resourceItem(resource, opts = {}) {
  const info = typeInfo(resource.type);
  const external = isExternal(resource.url);
  const newTab = opensInNewTab(resource.url);
  const pendente = isPending(resource);
  const selo = pendingBadge(resource);

  // Material pendente não recebe link: evita prometer um arquivo que ainda não
  // existe (`demo`) ou que ainda não foi postado (`enabled: false`). O selo
  // explica ao aluno qual é o caso.
  // O ícone de seta fica só nos links externos — ele sinaliza "sai do portal",
  // o que não é o caso de um PDF hospedado aqui.
  const title = pendente
    ? `<span>${esc(resource.title)}</span>`
    : `<a href="${escUrl(resource.url)}"${
        newTab ? ' target="_blank" rel="noopener noreferrer"' : ""
      }>${esc(resource.title)}</a>${
        external ? icon("arrow-up-right", { size: 14 }) : ""
      }`;

  const origin =
    opts.showOrigin && resource.origin
      ? `<li><a class="resource__origin" href="${escUrl(
          resource.origin.url
        )}">${icon("arrow-right", { size: 13 })}${esc(
          resource.origin.label
        )}</a></li>`
      : "";

  const updated = resource.updated
    ? `<li><time datetime="${esc(resource.updated)}">${icon("clock", {
        size: 13,
      })}${formatDate(resource.updated)}</time></li>`
    : "";

  /* Selos extras calculados fora da lista (uso compartilhado e nível
     pedagógico, ver assets/js/core/acervo.js). Cada selo traz rótulo e, de
     forma opcional, a sua matiz (`hue`) ou um modificador de classe. */
  const badges = (resource.badges || [])
    .map(
      (badge) =>
        `<li class="badge${
          badge.modifier ? ` badge--${badge.modifier}` : ""
        }"${
          badge.hue ? ` style="--badge-h:${Number(badge.hue)}"` : ""
        }>${esc(badge.label)}</li>`
    )
    .join("");

  return `
    <li class="resource${pendente ? " resource--pending" : ""}" style="--type-h:${Number(info.hue)}">
      <span class="resource__icon">${icon(info.icon, { size: 19 })}</span>
      <div class="resource__body">
        <h3 class="resource__title">
          ${title}
          ${
            selo
              ? `<span class="badge badge--${selo.modifier}">${esc(
                  selo.label
                )}</span>`
              : ""
          }
        </h3>
        ${
          resource.description
            ? `<p class="resource__desc">${esc(resource.description)}</p>`
            : ""
        }
        <ul class="resource__meta">
          <li class="badge" style="--badge-h:${Number(info.hue)}">${esc(
    info.label
  )}</li>
          ${badges}
          ${updated}
          ${origin}
          ${tagsMarkup(resource.tags)}
        </ul>
      </div>
    </li>`;
}

/**
 * Markup de uma lista de materiais.
 * @param {Array<object>} resources
 * @param {{showOrigin?: boolean, emptyMessage?: string}} [opts]
 */
export function resourceList(resources, opts = {}) {
  if (!resources.length) {
    return emptyState(
      opts.emptyMessage || "Nenhum material cadastrado nesta seção."
    );
  }
  return `<ul class="resources">${resources
    .map((resource) => resourceItem(resource, opts))
    .join("")}</ul>`;
}

/** Bloco de estado vazio, reutilizado por todas as listas. */
export function emptyState(message, hint = "") {
  return `
    <div class="empty">
      ${icon("circle-help", { size: 26 })}
      <p class="empty__title">${esc(message)}</p>
      ${hint ? `<p class="text-sm">${esc(hint)}</p>` : ""}
    </div>`;
}
