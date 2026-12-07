/**
 * search.js — índice e motor de pesquisa global.
 *
 * O índice é construído em memória a partir de `data/` no carregamento da
 * página. Como o volume é pequeno (dezenas a poucas centenas de itens), uma
 * varredura linear com pontuação é suficiente e dispensa bibliotecas.
 */

import { disciplines, disciplineById } from "../../../data/disciplines.js";
import { libraryCategories } from "../../../data/library.js";
import { SECTION_BY_ID, typeInfo } from "./taxonomy.js";
import {
  disciplineUrl,
  categoryUrl,
  areaUrl,
  sharedUrl,
  dateValue,
} from "./format.js";
import {
  areas,
  acervoDaArea,
  decorar,
  ehCompartilhado,
  nivelInfo,
} from "./acervo.js";

/** Minúsculas e sem acentos, para que "codigo" encontre "código". */
export function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // remove diacríticos
}

/** Divide a consulta em termos, descartando ruído. */
function tokenize(query) {
  return normalize(query)
    .split(/[^a-z0-9#+.]+/)
    .filter((token) => token.length > 1);
}

/**
 * Entrada do índice.
 * `origin` identifica de onde o item veio (disciplina ou categoria) e é
 * exibido nos resultados de busca.
 */
function makeEntry(entry) {
  const haystack = normalize(
    [
      entry.title,
      entry.description,
      (entry.tags || []).join(" "),
      entry.origin?.label,
      typeInfo(entry.type).label,
      entry.sectionLabel,
      entry.extraTexto,
    ]
      .filter(Boolean)
      .join(" ")
  );

  // `originIds` permite que um material compartilhado seja encontrado pelo
  // filtro de origem das duas disciplinas sem estar duas vezes no índice.
  const originIds = entry.originIds || (entry.originId ? [entry.originId] : []);

  return { ...entry, originIds, haystack, titleNorm: normalize(entry.title) };
}

/**
 * Constrói o índice completo do portal.
 * @returns {Array<object>} entradas pesquisáveis
 */
export function buildIndex() {
  const entries = [];

  /* As áreas são pontos de entrada pesquisáveis, como as disciplinas. */
  for (const area of areas) {
    entries.push(
      makeEntry({
        kind: "area",
        title: area.name,
        description: area.description,
        url: areaUrl(area.id),
        type: "course",
        tags: (area.eixos || []).map((eixo) => eixo.name),
        updated: null,
        demo: false,
        origin: { label: "Área", url: "disciplinas.html", kind: "nav" },
        originId: area.id,
      })
    );

    /* Os materiais do acervo entram UMA única vez, ainda que sirvam às duas
       disciplinas: o que muda é a lista de origens a que respondem. */
    for (const item of acervoDaArea(area)) {
      const section = SECTION_BY_ID[item.section];
      const usadaPor = (item.disciplinas || [])
        .map((id) => disciplineById[id]?.name)
        .filter(Boolean);

      entries.push(
        makeEntry({
          ...decorar(item),
          kind: "resource",
          title: item.title,
          description: item.description,
          url: item.url,
          type: item.type,
          tags: item.tags || [],
          updated: item.updated,
          demo: Boolean(item.demo),
          enabled: item.enabled,
          sectionLabel: section?.label,
          extraTexto: [
            ...usadaPor,
            area.name,
            nivelInfo(item.nivel)?.label,
            ehCompartilhado(item) ? "compartilhado" : "",
          ]
            .filter(Boolean)
            .join(" "),
          hue: area.hue,
          origin: {
            label: ehCompartilhado(item)
              ? `${area.name} · compartilhado`
              : usadaPor[0] || area.name,
            url: ehCompartilhado(item)
              ? sharedUrl(area.id, item.eixo)
              : disciplineUrl(item.disciplinas[0], item.section),
            kind: "area",
          },
          originIds: [...(item.disciplinas || []), area.id],
        })
      );
    }
  }

  for (const discipline of disciplines) {
    // A disciplina em si é pesquisável (buscar "mobile" leva à página dela).
    entries.push(
      makeEntry({
        kind: "discipline",
        title: discipline.name,
        description: discipline.summary,
        url: disciplineUrl(discipline.id),
        type: "course",
        tags: discipline.tags,
        updated: null,
        demo: false,
        origin: { label: "Disciplina", url: "disciplinas.html", kind: "nav" },
        originId: discipline.id,
      })
    );

    for (const resource of discipline.resources || []) {
      const section = SECTION_BY_ID[resource.section];
      entries.push(
        makeEntry({
          kind: "resource",
          title: resource.title,
          description: resource.description,
          url: resource.url,
          type: resource.type,
          tags: [...(resource.tags || []), ...(discipline.tags || [])],
          updated: resource.updated,
          demo: Boolean(resource.demo),
          enabled: resource.enabled,
          sectionLabel: section?.label,
          hue: discipline.hue,
          origin: {
            label: discipline.name,
            url: disciplineUrl(discipline.id, resource.section),
            kind: "discipline",
          },
          originId: discipline.id,
        })
      );
    }
  }

  for (const category of libraryCategories) {
    entries.push(
      makeEntry({
        kind: "category",
        title: category.name,
        description: category.description,
        url: categoryUrl(category.id),
        type: "doc",
        tags: [],
        updated: null,
        demo: false,
        origin: {
          label: "Biblioteca Técnica",
          url: "biblioteca.html",
          kind: "nav",
        },
        originId: category.id,
      })
    );

    for (const item of category.items || []) {
      entries.push(
        makeEntry({
          kind: "library-item",
          title: item.title,
          description: item.description,
          url: item.url,
          type: item.type,
          tags: item.tags || [],
          updated: item.updated,
          demo: Boolean(item.demo),
          enabled: item.enabled,
          hue: category.hue,
          origin: {
            label: category.name,
            url: categoryUrl(category.id),
            kind: "category",
          },
          originId: category.id,
        })
      );
    }
  }

  return entries;
}

/**
 * Pontua uma entrada contra os termos da consulta.
 * Todos os termos precisam aparecer (E lógico). Casar no título vale mais
 * do que casar na descrição.
 * @returns {number} pontuação (0 = não corresponde)
 */
function score(entry, tokens) {
  let total = 0;

  for (const token of tokens) {
    if (!entry.haystack.includes(token)) return 0;

    if (entry.titleNorm.startsWith(token)) total += 12;
    else if (entry.titleNorm.includes(token)) total += 8;
    else total += 3;
  }

  // Áreas, disciplinas e categorias sobem um pouco: são pontos de entrada.
  if (
    entry.kind === "area" ||
    entry.kind === "discipline" ||
    entry.kind === "category"
  ) {
    total += 4;
  }

  return total;
}

/**
 * Pesquisa no índice.
 * @param {Array<object>} index
 * @param {string} query
 * @param {{type?:string, origin?:string, limit?:number}} [filters]
 */
export function search(index, query, filters = {}) {
  const tokens = tokenize(query);
  const { type, origin, limit } = filters;

  let results = index;

  if (type) results = results.filter((entry) => entry.type === type);
  if (origin) {
    results = results.filter((entry) =>
      (entry.originIds || []).includes(origin)
    );
  }

  if (tokens.length) {
    results = results
      .map((entry) => ({ entry, points: score(entry, tokens) }))
      .filter((row) => row.points > 0)
      .sort(
        (a, b) =>
          b.points - a.points ||
          dateValue(b.entry.updated) - dateValue(a.entry.updated)
      )
      .map((row) => row.entry);
  } else {
    // Sem consulta: ordena do material mais recente para o mais antigo.
    results = [...results].sort(
      (a, b) => dateValue(b.updated) - dateValue(a.updated)
    );
  }

  return limit ? results.slice(0, limit) : results;
}

/** Materiais mais recentes de todo o portal (página inicial). */
export function recentItems(index, limit = 6) {
  return index
    .filter(
      (entry) =>
        entry.updated && entry.kind !== "discipline" && entry.kind !== "area"
    )
    .sort((a, b) => dateValue(b.updated) - dateValue(a.updated))
    .slice(0, limit);
}
