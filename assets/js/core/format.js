/**
 * format.js — formatação de datas, plurais e URLs internas.
 */

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/**
 * Converte "2026-11-18" em "18 de nov. de 2026".
 * A data é interpretada como local (e não UTC) para não deslocar um dia.
 */
export function formatDate(iso) {
  if (!iso) return "";
  const [year, month, day] = String(iso).split("-").map(Number);
  if (!year || !month || !day) return "";
  return dateFormatter.format(new Date(year, month - 1, day));
}

/** Timestamp numérico para ordenação; datas ausentes vão para o fim. */
export function dateValue(iso) {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/** "1 material" / "12 materiais" */
export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** URL da página de uma disciplina (sempre relativa). */
export function disciplineUrl(id, section) {
  return `disciplina.html?d=${encodeURIComponent(id)}${
    section ? `#${section}` : ""
  }`;
}

/** URL de uma categoria da biblioteca. */
export function categoryUrl(id) {
  return `biblioteca.html?c=${encodeURIComponent(id)}#${id}`;
}

/** URL da página de uma área de conhecimento. */
export function areaUrl(id) {
  return `area.html?a=${encodeURIComponent(id)}`;
}

/** URL dos conteúdos compartilhados de uma área (opcionalmente num eixo). */
export function sharedUrl(areaId, eixo) {
  return `compartilhados.html?a=${encodeURIComponent(areaId)}${
    eixo ? `#${eixo}` : ""
  }`;
}

/** Lê um parâmetro da query string da página atual. */
export function queryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
