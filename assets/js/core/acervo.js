/**
 * acervo.js (core) — resolve quais materiais pertencem a uma disciplina.
 *
 * Uma disciplina pode receber materiais de duas origens:
 *
 *   1. `resources` em data/disciplines.js — materiais exclusivos dela;
 *   2. o acervo da sua área (data/acervo-*.js) — materiais cadastrados uma
 *      única vez e marcados com `disciplinas: [...]`.
 *
 * Nenhum material é copiado: um item do acervo usado nas duas disciplinas é o
 * mesmo objeto, exibido nas duas páginas. Este módulo é o único lugar que sabe
 * juntar as duas origens — as páginas apenas consomem o resultado.
 */

import { areas, areaById, areaOfDiscipline } from "../../../data/areas.js";
import { acervos } from "../../../data/acervo.js";
import { disciplineById } from "../../../data/disciplines.js";

export { areas, areaById, areaOfDiscipline };

/**
 * Rótulos dos níveis pedagógicos, na ordem em que aparecem nos filtros.
 * O selo do nível é neutro (ver `.badge--nivel`): a cor fica reservada ao tipo
 * de material e ao selo de uso compartilhado.
 */
const NIVEIS = {
  introdutorio: { label: "Introdutório" },
  intermediario: { label: "Intermediário" },
  avancado: { label: "Avançado" },
};

/** Definição de um nível — null quando o material não declara `nivel`. */
export function nivelInfo(id) {
  return NIVEIS[id] || null;
}

/** Opções de nível na ordem pedagógica, para filtros. */
export function niveisDisponiveis(itens) {
  return Object.entries(NIVEIS)
    .map(([id, info]) => ({
      id,
      label: info.label,
      count: itens.filter((item) => item.nivel === id).length,
    }))
    .filter((option) => option.count > 0);
}

/** Todos os materiais do acervo de uma área (array vazio se não houver). */
export function acervoDaArea(area) {
  if (!area) return [];
  return acervos[area.acervo] || [];
}

/** true quando o material serve a mais de uma disciplina. */
export function ehCompartilhado(item) {
  return (item.disciplinas || []).length > 1;
}

/**
 * Materiais de uma disciplina, com a procedência anotada.
 *
 * Cada item ganha dois campos calculados — e só eles, para não alterar os
 * dados originais:
 *   `compartilhado`  true quando também é usado por outra disciplina;
 *   `badges`         selos exibidos pela lista de materiais.
 *
 * @param {string} disciplineId
 * @returns {{proprios: object[], compartilhados: object[], todos: object[], area: object|null}}
 */
export function materiaisDaDisciplina(disciplineId) {
  const area = areaOfDiscipline(disciplineId);
  const locais = disciplineById[disciplineId]?.resources || [];

  const doAcervo = acervoDaArea(area).filter((item) =>
    (item.disciplinas || []).includes(disciplineId)
  );

  const todos = [...locais, ...doAcervo].map((item) =>
    decorar(item, disciplineId)
  );

  return {
    area,
    todos,
    proprios: todos.filter((item) => !item.compartilhado),
    compartilhados: todos.filter((item) => item.compartilhado),
  };
}

/** Quantidade de materiais de uma disciplina (cartões e listagens). */
export function totalDaDisciplina(disciplineId) {
  const locais = disciplineById[disciplineId]?.resources || [];
  const area = areaOfDiscipline(disciplineId);
  const doAcervo = acervoDaArea(area).filter((item) =>
    (item.disciplinas || []).includes(disciplineId)
  );
  return locais.length + doAcervo.length;
}

/**
 * Acrescenta os campos de apresentação a um material.
 * @param {object} item
 * @param {string} [disciplineId] disciplina em cujo contexto o item é exibido
 */
export function decorar(item, disciplineId) {
  const compartilhado = ehCompartilhado(item);
  const badges = [];

  if (compartilhado) {
    badges.push({ label: "Compartilhado", modifier: "shared" });
  }

  const nivel = nivelInfo(item.nivel);
  if (nivel) badges.push({ label: nivel.label, modifier: "nivel" });

  return { ...item, compartilhado, badges, contexto: disciplineId || null };
}

/**
 * Nomes das disciplinas que usam um material, na ordem de data/areas.js.
 * Usado na página de conteúdos compartilhados.
 */
export function disciplinasDoItem(item) {
  return (item.disciplinas || [])
    .map((id) => disciplineById[id])
    .filter(Boolean);
}

/**
 * Eixos de uma área com os seus materiais já filtrados.
 * @param {object} area
 * @param {(item: object) => boolean} [filtro]
 */
export function eixosComMateriais(area, filtro = () => true) {
  const itens = acervoDaArea(area);

  return (area.eixos || []).map((eixo) => ({
    ...eixo,
    itens: itens.filter((item) => item.eixo === eixo.id && filtro(item)),
    total: itens.filter((item) => item.eixo === eixo.id).length,
  }));
}
