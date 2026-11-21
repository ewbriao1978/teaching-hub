/**
 * filters.js — grupo de filtros em forma de chips.
 *
 * Comportamento: seleção única com opção "Todos" (valor `null`).
 * Os chips são <button aria-pressed> — acessíveis por teclado por natureza.
 */

import { icon } from "../core/icons.js";
import { esc, qsa } from "../core/dom.js";

/**
 * @param {object}   config
 * @param {HTMLElement} config.container  onde o grupo é renderizado
 * @param {string}   [config.label]       rótulo curto à esquerda dos chips
 * @param {Array<{id:string,label:string,icon?:string,count?:number}>} config.options
 * @param {string|null} [config.value]    opção ativa inicial
 * @param {string}   [config.allLabel]    texto da opção que limpa o filtro
 * @param {(value: string|null) => void} config.onChange
 * @returns {{setValue: (value: string|null) => void, getValue: () => string|null}}
 */
export function createFilterGroup({
  container,
  label = "",
  options,
  value = null,
  allLabel = "Todos",
  onChange,
}) {
  if (!container) return { setValue() {}, getValue: () => null };

  let current = value ?? null;

  const chip = (id, text, iconName, count) => `
    <button type="button" class="chip" data-value="${esc(id ?? "")}"
            aria-pressed="${String(current === id)}">
      ${iconName ? icon(iconName, { size: 15 }) : ""}
      <span>${esc(text)}</span>
      ${
        typeof count === "number"
          ? `<span class="chip__count">${count}</span>`
          : ""
      }
    </button>`;

  container.classList.add("filters");
  container.setAttribute("role", "group");
  if (label) container.setAttribute("aria-label", label);

  container.innerHTML = `
    ${label ? `<span class="filters__label">${esc(label)}</span>` : ""}
    ${chip(null, allLabel)}
    ${options
      .map((option) => chip(option.id, option.label, option.icon, option.count))
      .join("")}`;

  const sync = () => {
    qsa(".chip", container).forEach((button) => {
      const buttonValue = button.dataset.value || null;
      button.setAttribute("aria-pressed", String(buttonValue === current));
    });
  };

  container.addEventListener("click", (ev) => {
    const button = ev.target.closest(".chip");
    if (!button || !container.contains(button)) return;

    const next = button.dataset.value || null;
    // Clicar no chip ativo o desmarca (volta para "Todos").
    current = current === next ? null : next;
    sync();
    onChange?.(current);
  });

  return {
    setValue(next) {
      current = next ?? null;
      sync();
    },
    getValue: () => current,
  };
}
