/* Laboratório de Arquitetura Digital — ARQUIVO GERADO por tools/build.mjs; edite src/. */
(function () {
'use strict';
const modulos = {};

// ===== src/nucleo/logica.js =====
modulos['src/nucleo/logica.js'] = (() => {
// Lógica de três valores: 0, 1 e 'X' (indeterminado). Sem DOM.
// 'X' só se propaga quando realmente importa: 0 E X = 0, mas 1 E X = X.

const X = 'X';

const nao = (a) => (a === X ? X : a ? 0 : 1);
const conjuncao = (vs) => (vs.includes(0) ? 0 : vs.includes(X) ? X : 1);
const disjuncao = (vs) => (vs.includes(1) ? 1 : vs.includes(X) ? X : 0);
const paridade = (vs) => (vs.includes(X) ? X : vs.reduce((s, v) => s ^ v, 0));

/** Função de cada porta: recebe a lista de entradas e devolve a saída. */
const PORTAS = {
  BUFFER: (vs) => vs[0],
  NOT: (vs) => nao(vs[0]),
  AND: conjuncao,
  OR: disjuncao,
  NAND: (vs) => nao(conjuncao(vs)),
  NOR: (vs) => nao(disjuncao(vs)),
  XOR: paridade,
  XNOR: (vs) => nao(paridade(vs)),
};

/** Todas as combinações de n entradas, na ordem da contagem binária. */
function combinacoes(n) {
  return Array.from({ length: 2 ** n }, (_, i) =>
    Array.from({ length: n }, (_, b) => (i >> (n - 1 - b)) & 1));
}
return { X, nao, conjuncao, disjuncao, paridade, PORTAS, combinacoes };
})();

// ===== src/nucleo/netlist.js =====
modulos['src/nucleo/netlist.js'] = (() => {
// Simulador de portas ligadas por fios (nets). Sem DOM, determinístico.
//
// Tempo: atraso unitário. A cada passo, TODAS as portas leem os valores do
// passo anterior e só então escrevem as saídas. Assim a realimentação funciona:
// o estado anterior dos fios é a memória do circuito.
//
// Oscilação: se um conjunto de valores se repete sem estabilizar, os fios que
// ainda mudavam passam a 'X' — é o que acontece num latch SR quando as duas
// entradas são soltas ao mesmo tempo.
const { PORTAS, X, combinacoes } = modulos['src/nucleo/logica.js'];

// Hierarquia: uma porta { tipo: 'BLOCO', circuito, entradas: {pino: fio}, saidas: {pino: fio} }
// contém outro circuito. Antes de simular, os blocos viram portas comuns; os
// fios internos ganham o prefixo do bloco ("fa2.x1").
const expandidos = new WeakMap();
function expandir(circuito) {
  if (expandidos.has(circuito)) return expandidos.get(circuito);
  const portas = circuito.portas.flatMap((p) => {
    if (p.tipo !== 'BLOCO') return [p];
    const dentro = expandir(p.circuito);
    const constantes = Object.keys(dentro.constantes ?? {});
    if (constantes.length) throw new Error(`Bloco ${p.id}: constantes internas não são suportadas.`);
    const fio = (f) => p.entradas[f] ?? p.saidas[f] ?? `${p.id}.${f}`;
    return dentro.portas.map((q) => ({ id: `${p.id}.${q.id}`, tipo: q.tipo, entradas: q.entradas.map(fio), saida: fio(q.saida) }));
  });
  const plano = { ...circuito, portas };
  expandidos.set(circuito, plano);
  return plano;
}

/** Confere a netlist e devolve a lista de problemas (vazia se estiver correta). */
function validarNetlist(circuito) {
  const { entradas, saidas, portas, constantes = {} } = expandir(circuito);
  const erros = [];
  const origem = new Map([...entradas, ...Object.keys(constantes)].map((e) => [e, 'entrada']));
  for (const p of portas) {
    if (!PORTAS[p.tipo]) erros.push(`Porta ${p.id}: tipo desconhecido "${p.tipo}".`);
    const unaria = p.tipo === 'NOT' || p.tipo === 'BUFFER';
    if (unaria ? p.entradas.length !== 1 : p.entradas.length < 2) erros.push(`Porta ${p.id}: número de entradas inválido.`);
    if (origem.has(p.saida)) erros.push(`O fio ${p.saida} recebe duas saídas.`);
    origem.set(p.saida, p.id);
  }
  for (const p of portas) for (const e of p.entradas) if (!origem.has(e)) erros.push(`Porta ${p.id}: a entrada ${e} não está conectada.`);
  for (const s of saidas) if (!origem.has(s)) erros.push(`A saída ${s} não está conectada.`);
  return erros;
}

/**
 * Aplica as entradas e avança até estabilizar.
 * @param anterior valores dos fios antes da mudança (a memória do circuito)
 * @returns {{valores, passos, oscilou}} `passos` traz os fios a cada atraso de porta
 */
function simular(circuito, entradas, anterior = {}) {
  const { portas, constantes } = expandir(circuito);
  const inicial = {};
  for (const p of portas) inicial[p.saida] = anterior[p.saida] ?? X;
  let atual = { ...inicial, ...constantes, ...entradas };
  const passos = [atual];
  const vistos = new Map([[JSON.stringify(atual), 0]]);

  for (;;) {
    const novo = { ...atual };
    for (const p of portas) novo[p.saida] = PORTAS[p.tipo](p.entradas.map((e) => atual[e] ?? X));
    const chave = JSON.stringify(novo);
    if (chave === JSON.stringify(atual)) return { valores: atual, passos, oscilou: false };
    if (vistos.has(chave)) {
      const ciclo = passos.slice(vistos.get(chave));
      const valores = { ...novo };
      for (const f of Object.keys(valores)) if (ciclo.some((c) => c[f] !== valores[f])) valores[f] = X;
      return { valores, passos, oscilou: true };
    }
    vistos.set(chave, passos.length);
    passos.push(novo);
    atual = novo;
  }
}

/** Tabela-verdade calculada pela simulação (só para circuitos combinacionais). */
function tabelaVerdade(circuito) {
  return combinacoes(circuito.entradas.length).map((bits) => {
    const entradas = Object.fromEntries(circuito.entradas.map((e, i) => [e, bits[i]]));
    const { valores } = simular(circuito, entradas);
    return { entradas, saidas: Object.fromEntries(circuito.saidas.map((s) => [s, valores[s]])) };
  });
}
return { expandir, validarNetlist, simular, tabelaVerdade };
})();

// ===== src/componentes/cmos.js =====
modulos['src/componentes/cmos.js'] = (() => {
// Circuitos CMOS das portas: transistores (topologia) e desenho (geometria).
// O desenho é montado por partes; cada parte devolve { fios, nos, transistores, fixos... }.
// Um transistor em (cx, y) tem canal em x = cx+18, terminais em y±40 e porta em cx-40.

const juntar = (...partes) => {
  const d = { fios: [], nos: [], transistores: [], etiquetas: [], entradas: [], saidas: [], fixos: '' };
  for (const p of partes) for (const [k, v] of Object.entries(p)) d[k] = k === 'fixos' ? d.fixos + v : Array.isArray(d[k]) ? [...d[k], ...v] : v;
  return d;
};
const trilhoVdd = (x1, x2, y, texto) => `<path class="trilho" d="M${x1} ${y}H${x2}"/><text class="trilho-rotulo" x="${x2 + 12}" y="${y + 6}">${texto}</text>`;
const simboloGnd = (x, y, texto) => `<path class="trilho" d="M${x - 26} ${y}H${x + 26}M${x - 16} ${y + 11}H${x + 16}M${x - 6} ${y + 22}H${x + 6}"/><text class="trilho-rotulo" x="${x + 40}" y="${y + 18}">${texto}</text>`;
const VDD1 = 'VDD (nível 1)', GND0 = 'GND (nível 0)';

/** Inversor com canal em x e VDD em y; a entrada chega em (x-90, y+130). */
function inversor({ x, y, p, n, e, s, saida, longo = false, ordem = 1 }) {
  const f = (net, d, ramo, mao) => ({ net, d, ramo, mao, estagio: s, ordem });
  return {
    fios: [
      { net: e, d: `M${x - 90} ${y + 130}V${y + 70}H${x - 58}`, ordem: ordem - 1 }, { net: e, d: `M${x - 90} ${y + 130}V${y + 190}H${x - 58}`, ordem: ordem - 1 },
      f('VDD', `M${x} ${y}V${y + 30}`, [p]), f(s, `M${x} ${y + 110}V${y + 130}`, [p]), f(s, `M${x} ${y + 130}H${x + saida}`, [p, n], 'dupla'),
      f(s, `M${x} ${y + 130}V${y + 150}`, [n]), f('GND', `M${x} ${y + 230}V${y + 250}`, [n]),
    ],
    nos: [{ net: e, x: x - 90, y: y + 130 }, { net: s, x, y: y + 130 }],
    transistores: [{ id: p, x: x - 18, y: y + 70 }, { id: n, x: x - 18, y: y + 190 }],
    fixos: trilhoVdd(x - 28, x + 28, y, longo ? VDD1 : 'VDD') + simboloGnd(x, y + 252, longo ? GND0 : 'GND'),
  };
}
const transistoresInversor = (p, n, e, s) => [{ id: p, tipo: 'P', porta: e, a: 'VDD', b: s }, { id: n, tipo: 'N', porta: e, a: s, b: 'GND' }];

/** Rede da NAND: P em paralelo, N em série. A saída termina em (398, 200). */
function redeNand(s) {
  const f = (net, d, ramo, mao) => ({ net, d, ramo, mao, estagio: s, ordem: 1 });
  return {
    entradas: [{ net: 'A', x: 44, y: 120 }, { net: 'B', x: 44, y: 370 }],
    fios: [
      { net: 'A', d: 'M75 120H120' }, { net: 'A', d: 'M98 120V270H262' }, { net: 'B', d: 'M75 370H262' }, { net: 'B', d: 'M140 370V235H296V120H340' },
      f('VDD', 'M178 40V80', ['P1']), f('VDD', 'M398 40V80', ['P2']), f(s, 'M178 160V200H320', ['P1']), f(s, 'M398 160V200', ['P2']),
      f(s, 'M320 200H398', ['P1', 'N1'], 'dupla'), f(s, 'M320 200V230', ['N1']), f('M', 'M320 310V330', ['N1']), f('GND', 'M320 410V440', ['N2']),
    ],
    nos: [{ net: 'A', x: 98, y: 120 }, { net: 'B', x: 140, y: 370 }, { net: s, x: 320, y: 200 }, { net: s, x: 398, y: 200 }],
    transistores: [{ id: 'P1', x: 160, y: 120 }, { id: 'P2', x: 380, y: 120 }, { id: 'N1', x: 302, y: 270 }, { id: 'N2', x: 302, y: 370 }],
    fixos: trilhoVdd(150, 430, 40, VDD1) + simboloGnd(320, 442, GND0),
  };
}
const transistoresNand = (s) => [
  { id: 'P1', tipo: 'P', porta: 'A', a: 'VDD', b: s }, { id: 'P2', tipo: 'P', porta: 'B', a: 'VDD', b: s },
  { id: 'N1', tipo: 'N', porta: 'A', a: s, b: 'M' }, { id: 'N2', tipo: 'N', porta: 'B', a: 'M', b: 'GND' }];

/** Rede da NOR: P em série, N em paralelo. A saída termina em (398, 290). */
function redeNor(s) {
  const f = (net, d, ramo, mao) => ({ net, d, ramo, mao, estagio: s, ordem: 1 });
  return {
    entradas: [{ net: 'A', x: 44, y: 110 }, { net: 'B', x: 44, y: 220 }],
    fios: [
      { net: 'A', d: 'M75 110H262' }, { net: 'A', d: 'M98 110V370H120' }, { net: 'B', d: 'M75 220H140V210H262' }, { net: 'B', d: 'M140 220V255H296V370H340' },
      f('VDD', 'M320 40V70', ['P1']), f('M', 'M320 150V170', ['P2']), f(s, 'M320 250V290', ['P2']),
      f(s, 'M320 290H398', ['P2', 'N1'], 'dupla'), f(s, 'M320 290H178V330', ['N1']), f(s, 'M398 290V330', ['N2']),
      f('GND', 'M178 410V440', ['N1']), f('GND', 'M398 410V440', ['N2']),
    ],
    nos: [{ net: 'A', x: 98, y: 110 }, { net: 'B', x: 140, y: 220 }, { net: s, x: 320, y: 290 }, { net: s, x: 398, y: 290 }],
    transistores: [{ id: 'P1', x: 302, y: 110 }, { id: 'P2', x: 302, y: 210 }, { id: 'N1', x: 160, y: 370 }, { id: 'N2', x: 380, y: 370 }],
    fixos: `${trilhoVdd(290, 350, 40, VDD1)}<path class="trilho" d="M150 442H430"/><text class="trilho-rotulo" x="150" y="470">${GND0}</text>`,
  };
}
const transistoresNor = (s) => [
  { id: 'P1', tipo: 'P', porta: 'A', a: 'VDD', b: 'M' }, { id: 'P2', tipo: 'P', porta: 'B', a: 'M', b: s },
  { id: 'N1', tipo: 'N', porta: 'A', a: s, b: 'GND' }, { id: 'N2', tipo: 'N', porta: 'B', a: s, b: 'GND' }];

const saidaDaRede = (s, d, ramo) => ({ fios: [{ net: s, d, ramo, mao: 'dupla', estagio: s, ordem: 1 }] });

const CMOS_NOT = {
  saida: 'S', transistores: transistoresInversor('P1', 'N1', 'A', 'S'),
  desenho: () => juntar(inversor({ x: 320, y: 40, p: 'P1', n: 'N1', e: 'A', s: 'S', saida: 199, longo: true }), {
    caixa: [6, 10, 582, 318], entradas: [{ net: 'A', x: 44, y: 170 }], saidas: [{ net: 'S', x: 550, y: 170 }], fios: [{ net: 'A', d: 'M75 170H230' }] }),
};
const CMOS_NAND = {
  saida: 'S', transistores: transistoresNand('S'),
  desenho: () => juntar(redeNand('S'), saidaDaRede('S', 'M398 200H519', ['P1', 'P2', 'N1']), { caixa: [6, 10, 582, 468], saidas: [{ net: 'S', x: 550, y: 200 }] }),
};
const CMOS_NOR = {
  saida: 'S', transistores: transistoresNor('S'),
  desenho: () => juntar(redeNor('S'), saidaDaRede('S', 'M398 290H519', ['P2', 'N1', 'N2']), { caixa: [6, 10, 582, 474], saidas: [{ net: 'S', x: 550, y: 290 }] }),
};

/** AND e OR: rede inversora + inversor, ao lado (tela larga) ou abaixo (celular). */
const doisEstagios = (rede, transistores, ramo, yS) => ({
  saida: 'S', internas: ['Y'], transistores: [...transistores('Y'), ...transistoresInversor('P3', 'N3', 'Y', 'S')],
  desenho: (estreito) => (estreito
    ? juntar(rede('Y'), saidaDaRede('Y', `M398 ${yS}H562V490H230V650`, ramo), inversor({ x: 320, y: 520, p: 'P3', n: 'N3', e: 'Y', s: 'S', saida: 199, ordem: 2 }),
      { caixa: [6, 10, 582, 800], saidas: [{ net: 'S', x: 550, y: 650 }] })
    : juntar(rede('Y'), saidaDaRede('Y', `M398 ${yS}H530`, ramo), inversor({ x: 620, y: yS - 130, p: 'P3', n: 'N3', e: 'Y', s: 'S', saida: 109, ordem: 2 }),
      { caixa: [6, 10, 792, 474], saidas: [{ net: 'S', x: 760, y: yS }] })),
});
const CMOS_AND = doisEstagios(redeNand, transistoresNand, ['P1', 'P2', 'N1'], 200);
const CMOS_OR = doisEstagios(redeNor, transistoresNor, ['P2', 'N1', 'N2'], 290);

/** Núcleo da XOR. As portas dos transistores são ligadas por nome (etiquetas). */
function nucleoXor(dx, dy) {
  const f = (net, d, ramo, mao) => ({ net, d, ramo, mao, estagio: 'S', ordem: 2 });
  const [x1, x2] = [dx + 178, dx + 398], y = (v) => dy + v;
  const postos = [['P1', x1, 110, 'nA'], ['P2', x1, 210, 'B'], ['P3', x2, 110, 'A'], ['P4', x2, 210, 'nB'],
    ['N1', x1, 330, 'A'], ['N2', x1, 430, 'B'], ['N3', x2, 330, 'nA'], ['N4', x2, 430, 'nB']];
  const coluna = (x, [pa, pb, na, nb], [m, k]) => [
    f('VDD', `M${x} ${y(40)}V${y(70)}`, [pa]), f(m, `M${x} ${y(150)}V${y(170)}`, [pb]), f('S', `M${x} ${y(250)}V${y(270)}`, [pb]),
    f('S', `M${x} ${y(270)}V${y(290)}`, [na]), f(k, `M${x} ${y(370)}V${y(390)}`, [na]), f('GND', `M${x} ${y(470)}V${y(500)}`, [nb])];
  return {
    fios: [...coluna(x1, ['P1', 'P2', 'N1', 'N2'], ['M1', 'M3']), ...coluna(x2, ['P3', 'P4', 'N3', 'N4'], ['M2', 'M4']),
      f('S', `M${x1} ${y(270)}H${x2}`, ['P2', 'N1'], 'dupla'), f('S', `M${x2} ${y(270)}H${dx + 489}`, ['P2', 'P4', 'N1', 'N3'], 'dupla'),
      ...postos.map(([, x, yy, net]) => ({ net, d: `M${x - 84} ${y(yy)}H${x - 58}`, ordem: 1 }))],
    nos: [{ net: 'S', x: x1, y: y(270) }, { net: 'S', x: x2, y: y(270) }],
    transistores: postos.map(([id, x, yy]) => ({ id, x: x - 18, y: y(yy) })),
    etiquetas: postos.map(([, x, yy, net]) => ({ net, x: x - 102, y: y(yy) })),
    saidas: [{ net: 'S', x: dx + 520, y: y(270) }],
    fixos: `${trilhoVdd(dx + 150, dx + 430, y(40), 'VDD')}<path class="trilho" d="M${dx + 150} ${y(502)}H${dx + 430}"/><text class="trilho-rotulo" x="${dx + 442}" y="${y(508)}">GND</text>`,
  };
}
const inversorXor = (x, y, p, n, e, s, xEntrada) => juntar(inversor({ x, y, p, n, e, s, saida: 44 }), {
  entradas: [{ net: e, x: xEntrada, y: y + 130 }], fios: [{ net: e, d: `M${xEntrada + 31} ${y + 130}H${x - 90}` }], etiquetas: [{ net: s, x: x + 62, y: y + 130 }] });
const CMOS_XOR = {
  saida: 'S', internas: ['nA', 'nB'],
  transistores: [
    ...transistoresInversor('P5', 'N5', 'A', 'nA'), ...transistoresInversor('P6', 'N6', 'B', 'nB'),
    { id: 'P1', tipo: 'P', porta: 'nA', a: 'VDD', b: 'M1' }, { id: 'P2', tipo: 'P', porta: 'B', a: 'M1', b: 'S' },
    { id: 'P3', tipo: 'P', porta: 'A', a: 'VDD', b: 'M2' }, { id: 'P4', tipo: 'P', porta: 'nB', a: 'M2', b: 'S' },
    { id: 'N1', tipo: 'N', porta: 'A', a: 'S', b: 'M3' }, { id: 'N2', tipo: 'N', porta: 'B', a: 'M3', b: 'GND' },
    { id: 'N3', tipo: 'N', porta: 'nA', a: 'S', b: 'M4' }, { id: 'N4', tipo: 'N', porta: 'nB', a: 'M4', b: 'GND' }],
  desenho: (estreito) => (estreito
    ? juntar(inversorXor(180, 40, 'P5', 'N5', 'A', 'nA', 40), inversorXor(478, 40, 'P6', 'N6', 'B', 'nB', 334), nucleoXor(0, 310), { caixa: [2, 10, 588, 824] })
    : juntar(inversorXor(190, 40, 'P5', 'N5', 'A', 'nA', 44), inversorXor(190, 350, 'P6', 'N6', 'B', 'nB', 44), nucleoXor(280, 40), { caixa: [6, 10, 836, 630] })),
};
return { CMOS_NOT, CMOS_NAND, CMOS_NOR, CMOS_AND, CMOS_OR, CMOS_XOR };
})();

// ===== src/ui/disposicao.js =====
modulos['src/ui/disposicao.js'] = (() => {
// Desenhista automático: transforma uma netlist em posições e fios.
//
// 1. Cada porta fica o mais perto possível de quem usa a sua saída, sempre
//    depois das suas entradas. Assim, portas irmãs ficam na mesma coluna.
// 2. Fio que pula colunas ganha um ponto de passagem em cada uma, com lugar
//    reservado: assim nenhum fio passa por cima de uma porta.
// 3. A ordem vertical é melhorada por trocas, contando cruzamentos.
// 4. Entre colunas, cada fio tem a sua própria faixa vertical; a ordem das
//    faixas evita trechos sobrepostos de fios diferentes.
// O resultado tem o mesmo formato dos desenhos feitos à mão (ver desenho.js).

const NEGADAS = ['NOT', 'NAND', 'NOR', 'XNOR'];
const raioBolha = (w) => (w > 100 ? 9 : w > 40 ? 6 : 4);

/** Distância da borda esquerda da porta até a ponta da saída. */
const pontaSaida = (tipo, w) => w + (NEGADAS.includes(tipo) ? 2 * raioBolha(w) + 2 : 0);

/** Onde o fio de entrada encosta: portas OR e XOR têm as costas curvas. */
function recuoEntrada(tipo, w, h, dy) {
  if (!['OR', 'NOR', 'XOR', 'XNOR'].includes(tipo)) return 0;
  const t = (dy + h) / (2 * h);
  return 2 * t * (1 - t) * w * 0.28 - (tipo.startsWith('X') ? recuoXor(w) : 0);
}
const recuoXor = (w) => 4 + w / 12;

/** Contorno das portas (símbolos distintivos); origem no meio da borda esquerda. */
function corpoPorta(tipo, w, h) {
  const costas = (x) => `M${x} ${-h}Q${x + w * 0.28} 0 ${x} ${h}`;
  const base = tipo.replace('XNOR', 'XOR').replace('NAND', 'AND').replace(/^NOR$/, 'OR').replace('NOT', 'BUFFER');
  const rx = Math.min(h, w * 0.52);
  const forma = {
    AND: `M0 ${-h}H${w - rx}A${rx} ${h} 0 0 1 ${w - rx} ${h}H0Z`,
    BUFFER: `M0 ${-h}L${w} 0L0 ${h}Z`,
    OR: `${costas(0)}Q${w * 0.62} ${h} ${w} 0Q${w * 0.62} ${-h} 0 ${-h}Z`,
  };
  forma.XOR = forma.OR;
  const r = raioBolha(w), traco = w > 100 ? 4 : w > 40 ? 3 : 2.5;
  return `<path class="corpo" style="stroke-width:${traco}" d="${forma[base]}"/>`
    + (base === 'XOR' ? `<path class="corpo vazado" style="stroke-width:${traco}" d="${costas(-recuoXor(w))}"/>` : '')
    + (NEGADAS.includes(tipo) ? `<circle class="corpo" style="stroke-width:${traco}" cx="${w + r + 1}" cy="0" r="${r}"/>` : '');
}

/** Posições mais próximas das desejadas, mantendo a ordem e a distância mínima. */
function acomodar(desejadas, distancias) {
  const soma = [0];
  for (const d of distancias) soma.push(soma.at(-1) + d);
  const grupos = [];
  desejadas.forEach((y, i) => {
    let g = { total: y - soma[i], n: 1 };
    while (grupos.length && grupos.at(-1).total / grupos.at(-1).n > g.total / g.n) {
      const a = grupos.pop();
      g = { total: a.total + g.total, n: a.n + g.n };
    }
    grupos.push(g);
  });
  return grupos.flatMap((g) => Array(g.n).fill(g.total / g.n)).map((z, i) => z + soma[i]);
}

function montarColunas(circuito, larg) {
  const nos = new Map(), colunaDoFio = {}, origem = {}, consumo = {};
  const criar = (n) => { nos.set(n.id, n); return n; };
  circuito.entradas.forEach((e) => {
    colunaDoFio[e] = 0; origem[e] = `e:${e}`;
    criar({ id: `e:${e}`, especie: 'entrada', coluna: 0, h: 72, w: 31, entra: [], sai: [{ net: e, dy: 0 }] });
  });
  const pendentes = [...circuito.portas];
  while (pendentes.length) {
    const i = pendentes.findIndex((p) => Object.values(p.entradas).every((e) => e in colunaDoFio));
    if (i < 0) throw new Error('O desenho automático não aceita realimentação nem entrada solta.');
    const [p] = pendentes.splice(i, 1);
    const coluna = 1 + Math.max(...Object.values(p.entradas).map((e) => colunaDoFio[e]));
    let n;
    if (p.tipo === 'BLOCO') {
      const pe = Object.entries(p.entradas), ps = Object.entries(p.saidas), h = Math.max(pe.length, ps.length) * 30 + 40;
      const pinos = (l) => l.map(([pino, net], k) => ({ pino, net, dy: (k - (l.length - 1) / 2) * 30 + 12 }));
      n = { id: p.id, especie: 'bloco', porta: p, coluna, h, w: larg.bloco, entra: pinos(pe), sai: pinos(ps) };
    } else {
      const q = p.entradas.length, passo = q > 4 ? 20 : 24, h = q === 1 ? 40 : Math.max(56, q * passo + 10);
      n = { id: p.id, especie: 'porta', porta: p, coluna, h, w: q === 1 ? larg.porta * 0.55 : larg.porta, trocavel: true,
        entra: p.entradas.map((net, k) => ({ net, dy: (k - (q - 1) / 2) * passo })), sai: [{ net: p.saida, dy: 0 }] };
    }
    criar(n);
    for (const s of n.sai) { colunaDoFio[s.net] = coluna; origem[s.net] = n.id; }
  }
  // recua para a direita: coluna = a do primeiro consumidor, menos um
  const pecas = [...nos.values()].filter((n) => n.porta).reverse();
  const fim = Math.max(...pecas.map((n) => n.coluna));
  const usos = (n) => pecas.filter((m) => m.entra.some((e) => n.sai.some((s) => s.net === e.net))).map((m) => m.coluna);
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const n of pecas) {
      const c = Math.min(fim + 1, ...usos(n)) - 1;
      if (c !== n.coluna) { n.coluna = c; mudou = true; }
    }
  }
  for (const n of pecas) for (const s of n.sai) colunaDoFio[s.net] = n.coluna;
  const ultima = 1 + Math.max(...[...nos.values()].map((n) => n.coluna));
  circuito.saidas.forEach((s) => criar({ id: `s:${s}`, especie: 'saida', coluna: ultima, h: 72, w: 31, entra: [{ net: s, dy: 0 }], sai: [] }));
  for (const n of [...nos.values()]) for (const e of n.entra) consumo[e.net] = Math.max(consumo[e.net] ?? 0, n.coluna);
  for (const [net, fim] of Object.entries(consumo)) {
    for (let c = colunaDoFio[net] + 1; c < fim; c++) criar({ id: `p:${net}:${c}`, especie: 'passa', coluna: c, h: 0, w: 0, entra: [{ net, dy: 0 }], sai: [{ net, dy: 0 }] });
  }
  const colunas = Array.from({ length: ultima + 1 }, (_, c) => [...nos.values()].filter((n) => n.coluna === c));
  return colunas;
}

const vizinhos = (a, b, folga) => (a.especie === 'passa' && b.especie === 'passa' ? 18 : (a.h + b.h) / 2 + (a.especie === 'entrada' || a.especie === 'saida' ? 0 : folga));

/** Calcula os y de todas as colunas e devolve o custo (cruzamentos + comprimento). */
function posicionar(colunas, reordenar, { folga, desvio }) {
  let custo = 0;
  const topo = (colunas[0].length - 1) / 2;
  colunas[0].forEach((n, i) => { n.y = (i - topo) * 72; });
  for (let c = 1; c < colunas.length; c++) {
    const fonte = {};
    for (const n of colunas[c - 1]) for (const s of n.sai) fonte[s.net] = n.y + s.dy;
    const col = colunas[c];
    for (const n of col) {
      const ys = n.entra.map((e) => fonte[e.net] - (n.trocavel ? 0 : e.dy));
      n.quer = ys.reduce((a, b) => a + b, 0) / ys.length + (n.especie === 'porta' && ys.length === 1 ? desvio : 0);
    }
    if (reordenar && c < colunas.length - 1) col.sort((a, b) => a.quer - b.quer);
    const ys = acomodar(col.map((n) => n.quer), col.slice(1).map((n, i) => vizinhos(col[i], n, folga)));
    const ligacoes = [];
    col.forEach((n, i) => {
      n.y = ys[i];
      if (n.trocavel) { // a ordem das entradas de uma porta não muda o resultado: evita cruzamentos
        const dys = n.entra.map((e) => e.dy).sort((a, b) => a - b);
        n.entra.sort((a, b) => fonte[a.net] - fonte[b.net]).forEach((e, k) => { e.dy = dys[k]; });
      }
      for (const e of n.entra) ligacoes.push({ net: e.net, de: fonte[e.net], para: n.y + e.dy });
    });
    ligacoes.forEach((a, i) => {
      custo += Math.abs(a.de - a.para) * 0.004;
      for (let j = 0; j < i; j++) { const b = ligacoes[j]; if (a.net !== b.net && (a.de - b.de) * (a.para - b.para) < 0) custo += 1; }
    });
  }
  return custo;
}

/** Troca vizinhos de coluna enquanto isso reduzir o custo. Entradas e saídas mantêm a ordem da ficha. */
function melhorarOrdem(colunas, custo, espaco) {
  for (let volta = 0, mudou = true; mudou && volta < 10; volta++) {
    mudou = false;
    for (const col of colunas.slice(1, -1)) for (let i = 0; i + 1 < col.length; i++) {
      [col[i], col[i + 1]] = [col[i + 1], col[i]];
      const novo = posicionar(colunas, false, espaco);
      if (novo < custo - 1e-6) { custo = novo; mudou = true; } else [col[i], col[i + 1]] = [col[i + 1], col[i]];
    }
  }
  return custo;
}

/** Custo de uma ordem de faixas: cruzamentos, e penalidade alta para sobreposição. */
function custoFaixas(ordem) {
  let custo = 0;
  ordem.forEach((a, ia) => ordem.forEach((b, ib) => {
    if (a === b) return;
    if (ia < ib) {
      if (a.para.some((y) => Math.abs(y - b.de) < 5)) custo += 40; // chegada de `a` sobre a saída de `b`
      else if (b.de > a.min - 5 && b.de < a.max + 5) custo += b.de > a.min + 5 && b.de < a.max - 5 ? 1 : 40;
    } else {
      for (const y of b.para) if (y > a.min - 5 && y < a.max + 5) custo += y > a.min + 5 && y < a.max - 5 ? 1 : 40;
    }
  }));
  return custo;
}
function ordenarFaixas(fios) {
  let ordem = [...fios].sort((a, b) => b.de - a.de), melhor = custoFaixas(ordem), mudou = true;
  while (mudou) {
    mudou = false;
    for (let i = 0; i < ordem.length; i++) for (let j = i + 1; j < ordem.length; j++) {
      const t = [...ordem]; [t[i], t[j]] = [t[j], t[i]];
      const c = custoFaixas(t);
      if (c < melhor) { ordem = t; melhor = c; mudou = true; }
    }
  }
  return ordem;
}

/**
 * Netlist -> desenho. `estreito` aproxima as peças para caber num celular.
 * Se dois fios ficarem um sobre o outro, tenta deslocar os inversores e, depois,
 * outra distância entre as peças.
 */
function dispor(circuito, estreito = false, rotulos = {}) {
  let melhor;
  for (const [folga, desvio] of [[16, 0], [16, 12], [16, -12], [22, 0], [22, 12], [22, -12], [30, 0], [30, 16]]) {
    const tentativa = tentarDispor(circuito, estreito, { folga, desvio }, rotulos);
    if (!melhor || tentativa.sobrepostos < melhor.sobrepostos) melhor = tentativa;
    if (!melhor.sobrepostos) break;
  }
  return melhor;
}

function tentarDispor(circuito, estreito, espaco, rotulos) {
  const larg = estreito ? { porta: 60, bloco: 96 } : { porta: 84, bloco: 116 };
  const [passo, margem] = estreito ? [9, 14] : [15, 26];
  let colunas, custo = Infinity;
  for (const reordenar of [false, true]) { // dois pontos de partida; fica o de menos cruzamentos
    const cols = montarColunas(circuito, larg);
    const c = melhorarOrdem(cols, posicionar(cols, reordenar, espaco), espaco);
    if (c < custo - 1e-6) { colunas = cols; custo = c; }
  }
  posicionar(colunas, false, espaco);

  const desenho = { fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], sobrepostos: 0 };
  let x = 0;
  colunas.forEach((col, c) => {
    const larguraColuna = Math.max(...col.map((n) => (n.especie === 'porta' ? pontaSaida(n.porta.tipo, n.w) : n.w)));
    for (const n of col) {
      n.x = n.especie === 'saida' ? x + 31 : x;
      n.fim = n.especie === 'porta' ? x + pontaSaida(n.porta.tipo, n.w) : n.especie === 'entrada' ? x + 31 : n.especie === 'passa' ? x : x + n.w;
      if (n.especie === 'porta') desenho.portas.push({ id: n.id, tipo: n.porta.tipo, x, y: n.y, w: n.w, h: n.h / 2 - (n.entra.length > 1 ? 0 : 2) });
      if (n.especie === 'bloco') desenho.blocos.push({ ...n.porta, x: x + n.w / 2, y: n.y, w: n.w, h: n.h, entra: n.entra, sai: n.sai });
      if (n.especie === 'entrada' || n.especie === 'saida') desenho[`${n.especie}s`].push({ net: (n.sai[0] ?? n.entra[0]).net, x: n.x, y: n.y, rotulo: 'lado' });
    }
    if (c === colunas.length - 1) return;
    // canal entre esta coluna e a próxima
    const inicio = x + larguraColuna, canal = new Map();
    for (const n of col) for (const s of n.sai) canal.set(s.net, { net: s.net, x: n.fim, de: n.y + s.dy, para: [], alvos: [] });
    for (const n of colunas[c + 1]) for (const e of n.entra) {
      const f = canal.get(e.net);
      f.para.push(n.y + e.dy);
      f.alvos.push({ n, dy: e.dy });
    }
    const fios = [...canal.values()].filter((f) => f.para.length);
    for (const f of fios) { f.min = Math.min(f.de, ...f.para); f.max = Math.max(f.de, ...f.para); }
    const dobrados = ordenarFaixas(fios.filter((f) => f.max - f.min > 0.5));
    if (custoFaixas(dobrados) >= 40) desenho.sobrepostos++;
    dobrados.forEach((f, i) => { f.faixa = inicio + margem + i * passo; });
    x = inicio + 2 * margem + Math.max(0, dobrados.length - 1) * passo;
    for (const f of fios) {
      f.alvos.forEach(({ n, dy }, i) => {
        const y = f.para[i];
        const xf = x + (n.especie === 'porta' ? recuoEntrada(n.porta.tipo, n.w, n.h / 2, dy) : 0);
        desenho.fios.push({ net: f.net, d: f.faixa === undefined || Math.abs(y - f.de) < 0.5 ? `M${f.x} ${f.de}H${xf}` : `M${f.x} ${f.de}H${f.faixa}V${y}H${xf}`, ordem: c });
      });
      if (f.faixa === undefined) continue;
      for (const y of new Set([f.de, ...f.para])) {
        const grau = (y === f.de) + f.para.includes(y) + (y > f.min) + (y < f.max);
        if (grau >= 3) desenho.nos.push({ net: f.net, x: f.faixa, y });
      }
    }
  });
  const ys = colunas.flatMap((c) => c.flatMap((n) => [n.y - n.h / 2, n.y + n.h / 2]));
  const [cima, baixo] = [Math.min(...ys), Math.max(...ys)];
  const margem2 = (fios) => Math.max(74, ...fios.map((f) => 48 + (rotulos[f] ?? f).length * 12.5));
  const [esq, dir] = [margem2(circuito.entradas), margem2(circuito.saidas)];
  desenho.caixa = [-esq, cima - 6, esq + x + 31 + dir, baixo - cima + 12];
  return desenho;
}
return { pontaSaida, recuoEntrada, corpoPorta, acomodar, dispor };
})();

// ===== src/componentes/portas.js =====
modulos['src/componentes/portas.js'] = (() => {
// Fichas das oito portas fundamentais.
const { CMOS_NOT, CMOS_NAND, CMOS_NOR, CMOS_AND, CMOS_OR, CMOS_XOR } = modulos['src/componentes/cmos.js'];
const { pontaSaida, recuoEntrada } = modulos['src/ui/disposicao.js'];

/** Desenho grande de uma porta só. */
function desenhoPorta(tipo) {
  const unaria = tipo === 'NOT' || tipo === 'BUFFER', w = unaria ? 105 : 120, h = 62;
  const recuo = 200 + recuoEntrada(tipo, w, h, 33);
  return {
    caixa: [0, 0, 540, 270],
    entradas: unaria ? [{ net: 'A', x: 50, y: 145 }] : [{ net: 'A', x: 50, y: 85 }, { net: 'B', x: 50, y: 205 }],
    saidas: [{ net: 'S', x: 490, y: 145 }],
    fios: [...(unaria ? [{ net: 'A', d: 'M81 145H200' }] : [{ net: 'A', d: `M81 85H140V112H${recuo}` }, { net: 'B', d: `M81 205H140V178H${recuo}` }]),
      { net: 'S', d: `M${200 + pontaSaida(tipo, w)} 145H459`, ordem: 1 }],
    portas: [{ tipo, x: 200, y: 145, w, h }],
  };
}

function porta(tipo, menu, dados) {
  const entradas = tipo === 'NOT' || tipo === 'BUFFER' ? ['A'] : ['A', 'B'];
  return { id: tipo.toLowerCase(), menu, nome: `Porta ${menu}`, familia: 'Portas lógicas', rotulos: { nA: "A'", nB: "B'" }, ...dados,
    circuito: { entradas, saidas: ['S'], portas: [{ id: 'g1', tipo, entradas, saida: 'S' }] }, desenho: desenhoPorta(tipo) };
}
const barrado = (t) => `<span class="barra">${t}</span>`;

const PORTAS_LOGICAS = [
  porta('NOT', 'NOT', {
    expressao: `S = ${barrado('A')}`, expressaoFalada: 'S é igual a A negado', cmos: CMOS_NOT,
    textos: ['Também chamada de inversora: a saída é o contrário da entrada. O círculo na ponta do símbolo indica a negação.',
      'Obter o complemento de um sinal. Aparece em decodificadores, multiplexadores e na subtração em complemento de dois.',
      'Entrada 0 dá saída 1; entrada 1 dá saída 0.',
      'Em CMOS, com 2 transistores: um P liga a saída ao VDD quando A = 0, e um N liga a saída ao GND quando A = 1.',
      'O sensor da geladeira dá 1 com a porta fechada. Invertido, o sinal acende a luz quando a porta abre.',
      'Ligue três inversores em sequência. Com A = 1 na primeira, qual é a saída da última? E com quatro?'],
    desafio: [
      { pedido: 'Faça o transistor N conduzir.', visao: 'transistores', inicial: [0], certo: (v, c) => c.estados.N1, dica: 'O N conduz quando a porta dele recebe 1.', acerto: 'Com A = 1, N1 liga a saída ao GND e S = 0.' },
      { pedido: 'Ligue a saída ao VDD.', visao: 'transistores', inicial: [1], certo: (v) => v.S === 1, dica: 'Quem liga ao VDD é o P, que conduz com 0.', acerto: 'P1 fechou o caminho até o VDD e N1 abriu.' }],
  }),
  porta('AND', 'AND', {
    expressao: 'S = A · B', expressaoFalada: 'S é igual a A e B', cmos: CMOS_AND,
    textos: ['A porta E: a saída só é 1 quando <strong>todas</strong> as entradas são 1.',
      'Exigir que várias condições ocorram juntas, ou deixar um sinal passar só quando outro autoriza.',
      'Qualquer entrada em 0 já força a saída a 0.',
      'Em CMOS, é uma NAND seguida de um inversor: 6 transistores. A NAND vem primeiro porque uma rede CMOS simples sempre inverte.',
      'A prensa industrial só desce se os dois botões, um para cada mão, estiverem apertados.',
      'Mantenha B = 1 e varie A. Depois mantenha B = 0. Por que se diz que B funciona como um portão?'],
    desafio: [
      { pedido: 'Descubra a combinação que ativa a AND.', visao: 'porta', inicial: [0, 0], certo: (v) => v.S === 1, dica: 'Toda entrada em 0 segura a saída em 0.', acerto: 'Só A = 1 e B = 1 dão S = 1.' },
      { pedido: 'Faça o sinal interno Y valer 0.', visao: 'transistores', inicial: [0, 1], certo: (v) => v.Y === 0, dica: 'Y é a saída da NAND interna.', acerto: 'Y é a NAND de A e B; o inversor transforma esse 0 em S = 1.' }],
  }),
  porta('OR', 'OR', {
    expressao: 'S = A + B', expressaoFalada: 'S é igual a A ou B', cmos: CMOS_OR,
    textos: ['A porta OU: a saída é 1 quando <strong>pelo menos uma</strong> entrada é 1.',
      'Reunir sinais: basta um deles para acionar a saída.',
      'A saída só é 0 quando todas as entradas são 0. Com as duas em 1, a saída continua 1.',
      'Em CMOS, é uma NOR seguida de um inversor: 6 transistores.',
      'A luz interna do carro acende se qualquer uma das portas abrir.',
      'No português, “café ou chá” costuma excluir os dois. A OR faz o mesmo? Que porta faria?'],
    desafio: [
      { pedido: 'Apague a saída: S = 0.', visao: 'porta', inicial: [1, 1], certo: (v) => v.S === 0, dica: 'Uma entrada em 1 já basta para S = 1.', acerto: 'Só A = 0 e B = 0 dão S = 0.' },
      { pedido: 'Faça os dois P em série conduzirem.', visao: 'transistores', inicial: [1, 0], certo: (v, c) => c.estados.P1 && c.estados.P2, dica: 'Um P conduz com 0 na porta.', acerto: 'P1 e P2 levam Y ao VDD; o inversor entrega S = 0.' }],
  }),
  porta('NAND', 'NAND', {
    expressao: `S = ${barrado('A · B')}`, expressaoFalada: 'S é igual a A e B, tudo negado', cmos: CMOS_NAND,
    textos: ['É a porta AND com a saída negada: a saída só é 0 quando <strong>todas</strong> as entradas são 1. O círculo na ponta do símbolo indica a negação.',
      'É uma porta universal: só com NANDs se constrói qualquer circuito digital, inclusive NOT, AND e OR. Ela também forma o latch que guarda 1 bit.',
      'Basta uma entrada em 0 para a saída ser 1, não importa a outra. Quando A = 1 e B = 1, a saída vai a 0.',
      'Em CMOS, com 4 transistores. Dois PMOS em <strong>paralelo</strong> ligam a saída ao VDD; dois NMOS em <strong>série</strong> ligam a saída ao GND. As duas redes são opostas: quando uma conduz, a outra está cortada.',
      'Alarme de duas portas com sensores que dão 1 quando a porta está fechada. A saída fica em 1, disparando o alarme, se qualquer porta abrir.',
      'Ligue as duas entradas da NAND ao mesmo sinal A e escreva a tabela-verdade. Que porta você obteve?'],
    desafio: [
      { pedido: 'Leve a saída S para 0.', visao: 'porta', inicial: [0, 0], certo: (v) => v.S === 0,
        erro: ({ A, B }) => `Com A = ${A} e B = ${B} ainda há uma entrada em 0, e isso basta para S ficar em 1.`, acerto: 'Essa é a única combinação, entre quatro, que dá 0: as duas entradas em 1.' },
      { pedido: 'Faça S = 1 com apenas um transistor P conduzindo.', visao: 'transistores', inicial: [1, 1], certo: (v, c) => v.S === 1 && c.estados.P1 !== c.estados.P2,
        erro: ({ A, B }) => (A && B ? 'Os dois P estão cortados, porque um P só conduz com 0 na porta.' : 'Os dois P conduzem ao mesmo tempo. Corte um deles colocando 1 na sua entrada.'), acerto: 'Os P estão em paralelo: um só já liga S ao VDD.' },
      { pedido: 'Corte os dois transistores N.', visao: 'transistores', inicial: [1, 1], certo: (v, c) => !c.estados.N1 && !c.estados.N2,
        erro: (v, c) => `${c.estados.N1 ? 'N1' : 'N2'} ainda conduz. Um N conduz com 1 na porta.`, acerto: 'Com A = B = 0, os N abrem o caminho até o GND e os dois P seguram S em 1.' }],
  }),
  porta('NOR', 'NOR', {
    expressao: `S = ${barrado('A + B')}`, expressaoFalada: 'S é igual a A ou B, tudo negado', cmos: CMOS_NOR,
    textos: ['É a porta OR com a saída negada: a saída só é 1 quando <strong>todas</strong> as entradas são 0.',
      'Também é universal. Duas NORs cruzadas formam o latch SR, e uma NOR de vários bits detecta o resultado zero na ULA.',
      'Qualquer entrada em 1 leva a saída a 0.',
      'Em CMOS, com 4 transistores, ao contrário da NAND: os P ficam em <strong>série</strong> e os N em <strong>paralelo</strong>.',
      'Luz de “tudo livre”: acende só quando nenhum dos sensores detecta alguém.',
      'Compare a visão interna da NOR com a da NAND. O que trocou de lugar?'],
    desafio: [
      { pedido: 'Leve a saída S para 1.', visao: 'porta', inicial: [1, 1], certo: (v) => v.S === 1, dica: 'Enquanto houver uma entrada em 1, S fica em 0.', acerto: 'Só A = 0 e B = 0 dão S = 1.' },
      { pedido: 'Ligue S ao GND por apenas um N.', visao: 'transistores', inicial: [0, 0], certo: (v, c) => c.estados.N1 !== c.estados.N2, dica: 'Os N estão em paralelo; ligue só um deles.', acerto: 'Um N basta: em paralelo, qualquer um fecha o caminho.' }],
  }),
  porta('XOR', 'XOR', {
    expressao: 'S = A ⊕ B', expressaoFalada: 'S é igual a A ou exclusivo B', cmos: CMOS_XOR,
    textos: ['Ou exclusivo: a saída é 1 quando as entradas são <strong>diferentes</strong>.',
      'Somar bits, comparar valores, calcular paridade e inverter um sinal sob controle.',
      'Entradas iguais dão 0; diferentes dão 1. Equivale a A · B\' + A\' · B.',
      'Em CMOS, com 12 transistores nesta versão: 2 inversores criam A\' e B\', e 8 transistores formam dois caminhos até o VDD e dois até o GND. No desenho, etiquetas de mesmo nome são o mesmo fio.',
      'Luz de escada com dois interruptores: mudar qualquer um deles troca o estado da lâmpada.',
      'Fixe B = 1 e varie A. A que porta a XOR se reduz? E com B = 0?'],
    desafio: [
      { pedido: 'Faça S = 1 com A = 0.', visao: 'porta', inicial: [0, 0], certo: (v) => v.S === 1 && v.A === 0, dica: 'As entradas precisam ser diferentes, com A em 0.', acerto: 'A = 0 e B = 1 são diferentes, então S = 1.' },
      { pedido: 'Leve S ao GND pelo caminho N1–N2.', visao: 'transistores', inicial: [0, 1], certo: (v, c) => c.estados.N1 && c.estados.N2, dica: 'N1 é comandado por A e N2 por B.', acerto: 'A = B = 1: entradas iguais, S = 0. Com A = B = 0, o caminho seria N3–N4.' }],
  }),
  porta('XNOR', 'XNOR', {
    expressao: `S = ${barrado('A ⊕ B')}`, expressaoFalada: 'S é igual a A ou exclusivo B, negado',
    textos: ['Porta coincidência: a saída é 1 quando as entradas são <strong>iguais</strong>. É a XOR negada.',
      'Comparar dois bits. É a base do comparador de igualdade.',
      'Entradas 00 ou 11 dão 1; entradas 01 ou 10 dão 0.',
      'Com uma XOR seguida de um inversor, ou com a própria rede da XOR, trocando A e A\' de lugar nas portas dos transistores.',
      'Conferir se o bit digitado de uma senha coincide com o bit guardado.',
      'Quantas portas XNOR são necessárias para conferir se dois números de 8 bits são iguais? O que falta depois delas?'],
    desafio: [{ pedido: 'Faça as entradas coincidirem em 1.', visao: 'porta', inicial: [0, 1], certo: (v) => v.S === 1 && v.A === 1, dica: 'As duas entradas devem valer 1.', acerto: 'A = B, então S = 1.' }],
  }),
  porta('BUFFER', 'Buffer', {
    nome: 'Buffer', expressao: 'S = A', expressaoFalada: 'S é igual a A',
    textos: ['Repete a entrada na saída. Pela lógica, não muda nada.',
      'Reforçar o sinal: quando uma saída precisa alimentar muitas entradas, o buffer fornece a corrente que falta.',
      'A saída acompanha a entrada, com um pequeno atraso.',
      'Em CMOS, com dois inversores em sequência: 4 transistores.',
      'Um sinal de clock que chega a milhares de flip-flops passa por uma árvore de buffers.',
      'Se a tabela-verdade é igual à de um fio, por que o buffer ocupa espaço no chip?'],
    desafio: [{ pedido: 'Leve a saída S para 1.', visao: 'porta', inicial: [0], certo: (v) => v.S === 1, dica: 'A saída copia a entrada.', acerto: 'S acompanha A.' }],
  }),
];
return { PORTAS_LOGICAS };
})();

// ===== src/ui/aparencia.js =====
modulos['src/ui/aparencia.js'] = (() => {
// Tema, tamanho da fonte e modo apresentação, comuns a todas as páginas.
const ESCALAS = [0.85, 1, 1.15, 1.3, 1.5, 1.75];
const raizDoc = document.documentElement;

const guardar = (chave, valor) => {
  try { localStorage.setItem(`lad.${chave}`, valor); } catch { /* sem armazenamento: vale só nesta visita */ }
};

function iniciarAparencia() {
  const porId = (id) => document.getElementById(id);
  const escala = () => Number(raizDoc.style.getPropertyValue('--escala')) || 1;
  const mostrar = () => {
    porId('fonte-padrao').textContent = `${Math.round(escala() * 100)}%`;
    porId('fonte-menos').disabled = escala() <= ESCALAS[0];
    porId('fonte-mais').disabled = escala() >= ESCALAS.at(-1);
  };
  const mudar = (v) => { raizDoc.style.setProperty('--escala', v); guardar('escala', v); mostrar(); };
  porId('fonte-menos').onclick = () => mudar(ESCALAS.findLast((e) => e < escala()) ?? ESCALAS[0]);
  porId('fonte-mais').onclick = () => mudar(ESCALAS.find((e) => e > escala()) ?? ESCALAS.at(-1));
  porId('fonte-padrao').onclick = () => mudar(1);
  mostrar();

  const tema = porId('tema');
  tema.value = raizDoc.dataset.tema;
  tema.onchange = () => { raizDoc.dataset.tema = tema.value; guardar('tema', tema.value); };

  const abrir = porId('abrir-ajustes');
  abrir.onclick = () => abrir.setAttribute('aria-expanded', porId('ajustes').classList.toggle('aberto'));
}

/** Modo apresentação: circuito e tabela ocupam a tela inteira. Tecla P; Esc sai. */
function iniciarApresentacao() {
  const apresentar = (ligar) => {
    raizDoc.toggleAttribute('data-apresentar', ligar);
    try {
      if (ligar) raizDoc.requestFullscreen?.()?.catch(() => {});
      else if (document.fullscreenElement) document.exitFullscreen();
    } catch { /* tela cheia negada (iframe): o modo continua na janela */ }
  };
  document.getElementById('apresentar').onclick = () => apresentar(true);
  document.getElementById('sair-apresentacao').onclick = () => apresentar(false);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) apresentar(false); });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('select, input, textarea')) return;
    if (e.key === 'Escape') apresentar(false);
    if (e.key.toLowerCase() === 'p') apresentar(!raizDoc.hasAttribute('data-apresentar'));
  });
}
return { iniciarAparencia, iniciarApresentacao };
})();

// ===== src/ui/desenho.js =====
modulos['src/ui/desenho.js'] = (() => {
// Desenha circuitos em SVG a partir da descrição declarativa e pinta os fios
// com os valores calculados. Aqui não há lógica de simulação.
//
// Desenho: { caixa, fios, nos, portas, blocos, transistores, etiquetas, medidores, entradas, saidas, fixos }
// Medidor: { net, x, y, nome } mostra o valor de um fio interno, com o nome acima
// Fio: { net, d, ramo?, estagio?, mao?, ordem? }
//   ramo    transistores cujo caminho passa por este trecho (só na visão CMOS)
//   estagio fio de saída do estágio CMOS a que o trecho pertence
//   mao     'dupla' quando o trecho é percorrido nos dois sentidos
//   ordem   momento do pulso: 0 = primeiro, 1 = depois...
// O traçado `d` vai no sentido VDD -> saída -> GND, ou entrada -> saída.
const { corpoPorta } = modulos['src/ui/disposicao.js'];

const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Área de toque [x, y, largura, altura] e posição do rótulo, por tipo de terminal.
const FORMATOS = {
  cima: { alvo: [-42, -62, 84, 100], texto: 'y="-42"' },
  cadeia: { alvo: [-44, -46, 88, 88], texto: 'y="-36"' },
  baixo: { texto: 'y="50"' },
  ladoAlto: { alvo: [-84, -44, 122, 88], texto: 'x="-42" y="7" style="text-anchor:end"' },
  lado: { alvo: [-84, -36, 122, 72], texto: 'x="-42" y="7" style="text-anchor:end"', saida: 'x="42" y="7" style="text-anchor:start"' },
};

function terminalSvg({ net, x, y, t = 31, rotulo = 'cima' }, entrada, rotulos) {
  const f = FORMATOS[rotulo], nome = escapar(rotulos[net] ?? net);
  const texto = `<text class="valor" y="11"></text><text class="rotulo" ${entrada ? f.texto : f.saida ?? f.texto}>${nome}</text>`;
  if (!entrada) return `<g class="terminal" data-net="${net}" transform="translate(${x} ${y})"><circle r="${t}"/>${texto}</g>`;
  const [ax, ay, al, aa] = f.alvo;
  return `<g class="terminal" data-net="${net}" role="switch" tabindex="0" aria-checked="false" aria-label="Entrada ${nome}" transform="translate(${x} ${y})">
    <rect class="alvo" x="${ax}" y="${ay}" width="${al}" height="${aa}"/><rect x="${-t}" y="${-t}" width="${2 * t}" height="${2 * t}" rx="8"/>${texto}</g>`;
}

const transistorSvg = ({ id, x, y }, { tipo, porta }) => `<g class="mos" data-mos="${id}" transform="translate(${x} ${y})">
  <path d="M-10-24V24"/><path class="fio" data-net="${porta}" d="M-40 0H${tipo === 'P' ? -26 : -10}"/>${tipo === 'P' ? '<circle cx="-19" cy="0" r="7"/>' : ''}
  <path class="canal canal-aberto" d="M18-40V-24H0V-10M18 40V24H0V10"/><path class="canal canal-fechado" d="M18-40V-24H0V24H18V40"/>
  <text x="32" y="-3">${id}</text><text class="estado" x="32" y="19"></text></g>`;

/** Entrada de clock sensível a borda: triângulo; o círculo indica borda de descida. */
function clockSvg({ lado, pos, bolha }, w, h) {
  const [x, y] = lado === 'baixo' ? [pos, h / 2] : [-w / 2, pos];
  const tri = lado === 'baixo' ? `M${x - 9} ${y}L${x} ${y - 14}L${x + 9} ${y}` : `M${x} ${y - 10}L${x + 16} ${y}L${x} ${y + 10}`;
  return `<path class="corpo vazado" style="stroke-width:3" d="${tri}"/>${bolha ? `<circle class="corpo" style="stroke-width:3" cx="${x - 7}" cy="${y}" r="7"/>` : ''}`;
}

function blocoSvg(b) {
  const { x, y, w, h } = b;
  const pinos = b.simples ? '' : [...b.entra.map((p) => `<text class="pino" x="${-w / 2 + 7}" y="${p.dy + 5}">${escapar(p.pino)}</text>`),
    ...b.sai.map((p) => `<text class="pino" x="${w / 2 - 7}" y="${p.dy + 5}" style="text-anchor:end">${escapar(p.pino)}</text>`)].join('');
  const abre = b.ficha || b.id === 'simbolo'; // só é clicável o bloco que tem o que mostrar
  return `<g class="bloco${abre ? '' : ' fixo'}${b.grande ? ' grande' : ''}" data-bloco="${b.id}" ${abre ? `role="link" tabindex="0" aria-label="Abrir: ${escapar(b.nome)}"` : ''} transform="translate(${x} ${y})">
    <rect class="corpo" style="stroke-width:3" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4"/>
    <text class="titulo-bloco" y="${b.tituloY ?? (b.simples ? 9 : -h / 2 + 22)}">${escapar(b.titulo)}</text>${pinos}${(b.marcas ?? []).map((m) => `<text class="marca-pino" x="${m.x}" y="${m.y}" style="text-anchor:${m.meio ? 'middle' : m.x < 0 ? 'start' : 'end'}">${escapar(m.texto)}</text>`).join('')}${b.clockPino ? clockSvg(b.clockPino, w, h) : ''}</g>`;
}

function desenharCircuito(desenho, { titulo, transistores = [], rotulos = {} }) {
  const tipos = Object.fromEntries(transistores.map((t) => [t.id, t]));
  const cada = (lista, f) => (lista ?? []).map(f).join('');
  return `<svg class="diagrama" viewBox="${desenho.caixa.join(' ')}" role="group" aria-label="${titulo}">
    ${cada(desenho.fios, (f, i) => `<path class="fio" data-net="${f.net}" data-fio="${i}" d="${f.d}"/>`)}
    ${cada(desenho.fios, (f, i) => `<path class="pulso" data-pulso="${i}" pathLength="1" style="--ordem:${f.ordem ?? 0}" d="${f.d}"/>`)}
    ${cada(desenho.nos, (n) => `<circle class="no" data-net="${n.net}" cx="${n.x}" cy="${n.y}" r="6"/>`)}
    ${desenho.fixos ?? ''}
    ${cada(desenho.portas, (p) => `<g transform="translate(${p.x} ${p.y})${p.gira ? ` rotate(${p.gira})` : ''}">${corpoPorta(p.tipo, p.w, p.h)}</g>`)}
    ${cada(desenho.blocos, blocoSvg)}${desenho.frente ?? ''}
    ${cada(desenho.transistores, (t) => transistorSvg(t, tipos[t.id]))}
    ${cada(desenho.etiquetas, (e) => `<g class="etiqueta" data-net="${e.net}" transform="translate(${e.x} ${e.y})"><rect x="-18" y="-15" width="36" height="30" rx="4"/><text y="7">${escapar(e.texto ?? rotulos[e.net] ?? e.net)}</text></g>`)}
    ${cada(desenho.medidores, (m) => `<g class="etiqueta" data-net="${m.net}" transform="translate(${m.x} ${m.y})"><rect x="-16" y="-16" width="32" height="32" rx="16"/><text class="valor" y="7"></text><text class="nome-medidor" y="${m.embaixo ? 36 : -24}">${m.nome}</text></g>`)}
    ${cada(desenho.entradas, (t) => terminalSvg(t, true, rotulos))}${cada(desenho.saidas, (t) => terminalSvg(t, false, rotulos))}
  </svg>`;
}

/**
 * Atualiza as cores. `mudou` é o conjunto de fios que trocaram de valor
 * (vazio = sem pulso); `cmos` é o resultado de resolverChaves, na visão interna.
 */
function pintarCircuito(svg, desenho, valores, { mudou = new Set(), cmos = null, transistores = [] } = {}) {
  for (const el of svg.querySelectorAll('[data-net]')) {
    const v = valores[el.dataset.net];
    el.dataset.v = v;
    const texto = el.querySelector?.('.valor');
    if (texto) texto.textContent = v;
    if (el.getAttribute('role') === 'switch') el.setAttribute('aria-checked', v === 1);
  }
  const ativos = cmos?.ativos ?? new Set();
  desenho.fios.forEach((f, i) => {
    svg.querySelector(`[data-fio="${i}"]`).classList.toggle('ramo-inativo', !!f.ramo && !f.ramo.some((t) => ativos.has(t)));
    const pulso = svg.querySelector(`[data-pulso="${i}"]`);
    // No ramo CMOS o pulso só corre se a saída do estágio mudou: parado, o CMOS não conduz corrente.
    const corre = f.ramo ? mudou.has(f.estagio ?? 'S') && f.ramo.some((t) => ativos.has(t)) : mudou.has(f.net);
    pulso.classList.remove('vai');
    pulso.classList.toggle('volta', f.mao === 'dupla' && valores[f.net] === 0);
    if (corre) { pulso.getBoundingClientRect(); pulso.classList.add('vai'); }
  });
  for (const t of transistores) {
    const el = svg.querySelector(`[data-mos="${t.id}"]`);
    const ligado = cmos.estados[t.id] === true;
    el.classList.toggle('conduz', ligado);
    el.classList.toggle('fora', !ativos.has(t.id)); // conduz, mas não leva a saída a lugar nenhum
    el.dataset.v = valores[t.tipo === 'P' ? t.b : t.a];
    el.querySelector('.estado').textContent = ligado ? 'conduz' : 'cortado';
  }
}

/** Clique, toque, Enter e espaço nas entradas e nos blocos do desenho. */
function ligarEntradas(svg, alternar, abrirBloco = () => {}) {
  const agir = (e) => {
    const no = e.target.closest('[role="switch"], [role="link"]');
    if (!no) return false;
    if (no.dataset.bloco) abrirBloco(no.dataset.bloco); else alternar(no.dataset.net);
    return true;
  };
  svg.addEventListener('click', agir);
  svg.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && agir(e)) e.preventDefault(); });
}
return { desenharCircuito, pintarCircuito, ligarEntradas };
})();

// ===== src/inicio/main.js =====
modulos['src/inicio/main.js'] = (() => {
// Página inicial: a NAND da abertura é a mesma simulação do laboratório.
const { simular } = modulos['src/nucleo/netlist.js'];
const { PORTAS_LOGICAS } = modulos['src/componentes/portas.js'];
const { iniciarAparencia } = modulos['src/ui/aparencia.js'];
const { desenharCircuito, pintarCircuito, ligarEntradas } = modulos['src/ui/desenho.js'];

const NAND = PORTAS_LOGICAS.find((p) => p.id === 'nand');
const entradas = { A: 1, B: 0 };
const amostra = document.getElementById('amostra');
let anteriores = {};

function atualizarAmostra() {
  const { valores } = simular(NAND.circuito, entradas);
  const mudou = new Set(Object.keys(anteriores).filter((f) => anteriores[f] !== valores[f]));
  pintarCircuito(amostra.firstElementChild, NAND.desenho, valores, { mudou });
  anteriores = valores;
  document.getElementById('amostra-leitura').textContent = `A = ${valores.A}, B = ${valores.B} → S = ${valores.S}`;
  document.getElementById('abrir-combinacionais').href = `combinacionais/index.html#/nand?A=${valores.A}&B=${valores.B}`;
}

amostra.innerHTML = desenharCircuito(NAND.desenho, { titulo: 'Porta NAND interativa' });
ligarEntradas(amostra.firstElementChild, (n) => { entradas[n] = entradas[n] ? 0 : 1; atualizarAmostra(); });
document.getElementById('amostra-memoria').innerHTML = Array.from({ length: 40 }, (_, i) =>
  `<rect class="celula${[1, 6, 8, 9, 11, 14, 17, 20, 21, 27, 28, 32, 34, 39].includes(i) ? ' um' : ''}" x="${20 + (i % 8) * 33}" y="${20 + Math.floor(i / 8) * 41}" width="29" height="35" rx="3"/>`).join('');
iniciarAparencia();
atualizarAmostra();
return {  };
})();

})();
