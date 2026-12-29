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

// ===== src/nucleo/chaves.js =====
modulos['src/nucleo/chaves.js'] = (() => {
// Modelo de chaves para circuitos CMOS. Sem DOM.
//
// Cada transistor é uma chave entre os fios `a` e `b`, comandada pelo fio `porta`:
//   N conduz com a porta em 1; P conduz com a porta em 0.
// O valor de um fio NÃO vem de tabela-verdade: vem dos caminhos de chaves
// fechadas até VDD e até GND.
//   só VDD -> 1 | só GND -> 0 | nenhum -> 'Z' (flutuante) | os dois -> curto
// Aproximações: não há tensões, correntes, tempos nem níveis degradados.
const { X } = modulos['src/nucleo/logica.js'];

const ALIMENTACAO = { VDD: 1, GND: 0 };

/** true (fechada), false (aberta) ou 'X' (comando indeterminado). */
function conduz(tipo, comando) {
  if (comando !== 0 && comando !== 1) return X;
  return tipo === 'N' ? comando === 1 : comando === 0;
}

/** Fios alcançáveis a partir de `inicio`, sem atravessar a outra alimentação. */
function alcance(transistores, inicio, passa) {
  const vistos = new Set([inicio]);
  const fila = [inicio];
  while (fila.length) {
    const fio = fila.shift();
    for (const t of transistores) {
      if (!passa(t) || (t.a !== fio && t.b !== fio)) continue;
      const outro = t.a === fio ? t.b : t.a;
      if (outro in ALIMENTACAO || vistos.has(outro)) continue;
      vistos.add(outro);
      fila.push(outro);
    }
  }
  return vistos;
}

/** Caminhos simples de chaves fechadas entre `de` e `ate` (listas de ids). */
function caminhos(transistores, fechado, de, ate) {
  const achados = [];
  const andar = (fio, usados, visitados) => {
    if (fio === ate) { achados.push(usados); return; }
    if (fio in ALIMENTACAO && fio !== de) return;
    for (const t of transistores) {
      if (!fechado(t) || (t.a !== fio && t.b !== fio)) continue;
      const outro = t.a === fio ? t.b : t.a;
      if (!visitados.has(outro)) andar(outro, [...usados, t.id], new Set([...visitados, outro]));
    }
  };
  andar(de, [], new Set([de]));
  return achados;
}

/**
 * Resolve o circuito. Portas com mais de um estágio (NAND + inversor) se
 * resolvem por repetição: o fio de um estágio comanda as chaves do seguinte.
 */
function resolverChaves({ transistores, saida, internas = [] }, entradas) {
  let valores = { ...entradas, ...ALIMENTACAO };
  const internos = [...new Set(transistores.flatMap((t) => [t.a, t.b]))].filter((f) => !(f in valores));
  for (const f of internos) valores[f] = X;
  let estados = {};
  let curtos = [];

  for (let i = 0; i <= transistores.length + 1; i++) {
    estados = Object.fromEntries(transistores.map((t) => [t.id, conduz(t.tipo, valores[t.porta])]));
    const certo = (t) => estados[t.id] === true;
    const possivel = (t) => estados[t.id] !== false;
    const vdd = alcance(transistores, 'VDD', certo), gnd = alcance(transistores, 'GND', certo);
    const talvezVdd = alcance(transistores, 'VDD', possivel), talvezGnd = alcance(transistores, 'GND', possivel);
    const novo = { ...valores };
    curtos = [];
    for (const f of internos) {
      if (vdd.has(f) && gnd.has(f)) { novo[f] = X; curtos.push(f); }
      else if (vdd.has(f) && !talvezGnd.has(f)) novo[f] = 1;
      else if (gnd.has(f) && !talvezVdd.has(f)) novo[f] = 0;
      else if (!talvezVdd.has(f) && !talvezGnd.has(f)) novo[f] = 'Z';
      else novo[f] = X;
    }
    const estavel = internos.every((f) => novo[f] === valores[f]);
    valores = novo;
    if (estavel) break;
  }

  const fechado = (t) => estados[t.id] === true;
  // Transistores que ligam a saída de algum estágio (internas + saída) a VDD ou GND.
  const ativos = new Set([...internas, saida].flatMap((s) =>
    [...caminhos(transistores, fechado, 'VDD', s), ...caminhos(transistores, fechado, 'GND', s)].flat()));
  return {
    ativos,
    valores,
    estados,
    curtos,
    ateVDD: caminhos(transistores, fechado, 'VDD', saida),
    ateGND: caminhos(transistores, fechado, 'GND', saida).map((c) => c.reverse()) /* da saída ao GND */,
  };
}
return { conduz, resolverChaves };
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

// ===== src/componentes/ajudas.js =====
modulos['src/componentes/ajudas.js'] = (() => {
// Funções comuns às fichas de circuitos compostos.
const g = (id, tipo, entradas, saida) => ({ id, tipo, entradas, saida });

const bloco = (ficha, id, titulo, nome, entradas, saidas) => ({ id, tipo: 'BLOCO', circuito: ficha.circuito, ficha: ficha.id, titulo, nome, entradas, saidas });

/** ['A3','A2','A1','A0'] para barramento('A', 4). */
const barramento = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${n - 1 - i}`);
const numero = (v, fios) => fios.reduce((s, f) => s * 2 + v[f], 0);
const palavra = (v, fios) => fios.map((f) => v[f]).join('');

/** Bits de um número, do mais significativo ao menos. */
const bitsDe = (x, n) => Array.from({ length: n }, (_, i) => (x >> (n - 1 - i)) & 1);
return { g, bloco, barramento, numero, palavra, bitsDe };
})();

// ===== src/ui/cadeia.js =====
modulos['src/ui/cadeia.js'] = (() => {
// Circuitos de n bits feitos de células iguais em cadeia: cada bit é um bloco,
// e um ou dois fios passam de célula em célula (o vai-um, por exemplo).
// Bit mais significativo sempre à esquerda, como se escreve no papel.
//
// spec: {
//   n, celula: { circuito, titulo, ficha, nome },
//   fluxo: 'esquerda' (soma: do bit 0 para cima) | 'direita' (comparação: do MSB para baixo),
//   elos: [{ entra, sai, inicio }]   pinos encadeados; `inicio` = fio que alimenta a 1ª célula
//   barramentos: ['A','B'], negaB, porBit: 'S' (pino de saída por célula),
//   entradas, saidas, constantes, extras: portas depois da cadeia
//   passo: distância entre células; medeElo: mostra o valor de cada elo interno
//   overflow: 'V' acrescenta a XOR dos dois últimos vai-uns
// }

const { pontaSaida, recuoEntrada } = modulos['src/ui/disposicao.js'];

function circuitoCadeia(spec) {
  const { n, celula, fluxo, elos, barramentos, negaB, porBit } = spec;
  const portas = [];
  const ordem = Array.from({ length: n }, (_, k) => (fluxo === 'esquerda' ? k : n - 1 - k));
  const fioElo = (e, k) => (k === 0 ? e.inicio : k === n ? e.fim : `${e.sai}${k}`);
  ordem.forEach((bit, k) => {
    if (negaB) portas.push({ id: `inv${bit}`, tipo: 'NOT', entradas: [`B${bit}`], saida: `nB${bit}` });
    const entradas = {};
    for (const e of elos) entradas[e.entra] = fioElo(e, k);
    for (const b of barramentos) entradas[b] = b === 'B' && negaB ? `nB${bit}` : `${b}${bit}`;
    const saidas = Object.fromEntries(elos.map((e) => [e.sai, fioElo(e, k + 1)]));
    if (porBit) saidas[porBit] = `${porBit}${bit}`;
    portas.push({ id: `bit${bit}`, tipo: 'BLOCO', circuito: celula.circuito, titulo: celula.titulo, ficha: celula.ficha,
      nome: `${celula.nome} do bit ${bit}`, entradas, saidas });
  });
  const bits = (b) => Array.from({ length: n }, (_, i) => `${b}${n - 1 - i}`);
  return {
    entradas: [...barramentos.flatMap(bits), ...(spec.entradas ?? [])],
    saidas: [...(spec.saidasAntes ?? []), ...(porBit ? bits(porBit) : []), ...(spec.saidas ?? [])],
    constantes: spec.constantes, portas: [...portas, ...(spec.extras ?? [])],
  };
}

const YELO = 277, T = 28;

function desenhoCadeia(spec, circuito, estreito = false) {
  const { n, fluxo, elos, barramentos, negaB, porBit } = spec;
  const PASSO = spec.passo ?? 104;
  const porLinha = estreito ? Math.min(4, n) : n, linhas = Math.ceil(n / porLinha);
  const d = { fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], etiquetas: [], medidores: [] };
  const direita = fluxo === 'direita', altLinha = 366;
  const xe = 0, xd = porLinha * PASSO, vao = PASSO / 2 - 42; // bordas da faixa de células
  const yElo = (i) => (elos.length === 1 ? YELO : YELO - 15 + 30 * i);
  const celulas = circuito.portas.filter((p) => p.tipo === 'BLOCO');

  celulas.forEach((bloco, k) => {
    const bit = Number(bloco.id.slice(3)), pos = n - 1 - bit;
    const linha = Math.floor(pos / porLinha), cx = xe + (pos % porLinha + 0.5) * PASSO, y0 = linha * altLinha;
    d.blocos.push({ ...bloco, x: cx, y: y0 + YELO, w: 84, h: 74, simples: true });
    if (barramentos.length === 2) {
      d.entradas.push({ net: `A${bit}`, x: cx - 14, y: y0 + 60, t: T, rotulo: 'cadeia' }, { net: `B${bit}`, x: cx + 14, y: y0 + 150, t: T, rotulo: 'cadeia' });
      d.fios.push({ net: `A${bit}`, d: `M${cx - 30} ${y0 + 88}V${y0 + 240}` }, { net: `B${bit}`, d: `M${cx + 14} ${y0 + 178}V${y0 + (negaB ? 192 : 240)}` });
      if (negaB) {
        d.portas.push({ tipo: 'NOT', x: cx + 14, y: y0 + 192, w: 26, h: 14, gira: 90 });
        d.fios.push({ net: `nB${bit}`, d: `M${cx + 14} ${y0 + 228}V${y0 + 240}` });
      }
    } else {
      d.entradas.push({ net: `A${bit}`, x: cx, y: y0 + 150, t: T, rotulo: 'cadeia' });
      d.fios.push({ net: `A${bit}`, d: `M${cx} ${y0 + 178}V${y0 + 240}` });
    }
    if (porBit) {
      d.fios.push({ net: `${porBit}${bit}`, d: `M${cx} ${y0 + 314}V${y0 + 344}`, ordem: k + 1 });
      d.saidas.push({ net: `${porBit}${bit}`, x: cx, y: y0 + 372, t: T, rotulo: 'baixo' });
    }
    if (k === 0) return;
    elos.forEach((e, i) => { // elo que chega da célula anterior
      const net = bloco.entradas[e.entra], y = yElo(i);
      if (!direita) d.fios.push({ net, d: `M${cx + PASSO - 42} ${y}H${cx + 42}`, ordem: k });
      else if (pos % porLinha) d.fios.push({ net, d: `M${cx - PASSO + 42} ${y0 + y}H${cx - 42}`, ordem: k });
      else { // vira a linha sem cruzar: por fora à direita, por baixo e de volta à esquerda
        const ultimo = i === elos.length - 1, a = y0 - altLinha;
        const fora = xd + (ultimo ? 6 : 22), baixo = a + (ultimo ? 334 : 350), volta = xe - (ultimo && i ? 22 : 6);
        d.fios.push({ net, d: `M${xd - vao} ${a + y}H${fora}V${baixo}H${volta}V${y0 + y}H${cx - 42}`, ordem: k });
      }
    });
  });

  // pontas da cadeia
  const yFim = (linhas - 1) * altLinha, inicioX = direita ? xe + vao : xd - vao, sinal = direita ? -1 : 1;
  elos.forEach((e, i) => {
    const x = inicioX + sinal * 36;
    if (e.inicio in (spec.constantes ?? {})) {
      d.fios.push({ net: e.inicio, d: `M${x} ${yElo(i)}H${inicioX}` });
      d.etiquetas.push({ net: e.inicio, x: x + sinal * 16, y: yElo(i), texto: String(spec.constantes[e.inicio]) });
    } else {
      d.entradas.push({ net: e.inicio, x: inicioX + sinal * 74, y: yElo(i), t: T, rotulo: 'cadeia' });
      d.fios.push({ net: e.inicio, d: `M${inicioX + sinal * 46} ${yElo(i)}H${inicioX}` });
    }
  });
  const fimX = direita ? xd - vao : xe + vao, ponta = (net, x, y) => d.saidas.push({ net, x, y, t: T, rotulo: 'cima' });
  let xMax = xd + (direita ? 30 : 100);
  if (elos.length === 1) {
    d.fios.push({ net: elos[0].fim, d: `M${fimX} ${yFim + YELO}H${fimX - sinal * 46}`, ordem: n });
    ponta(elos[0].fim, fimX - sinal * 74, yFim + YELO);
    if (direita) xMax = fimX + 110;
  } else { // comparador: maior (em cima), igual (NOR no meio), menor (embaixo)
    const [maior, menor] = elos.map((e) => e.fim), y = yFim + YELO, xt = fimX + 158, alto = y - 98, baixo = y + 98;
    d.fios.push({ net: maior, d: `M${fimX} ${y - 15}H${fimX + 60}`, ordem: n }, { net: maior, d: `M${fimX + 32} ${y - 15}V${alto}H${xt - T}`, ordem: n },
      { net: menor, d: `M${fimX} ${y + 15}H${fimX + 60}`, ordem: n }, { net: menor, d: `M${fimX + 32} ${y + 15}V${baixo}H${xt - T}`, ordem: n },
      { net: spec.extras[0].saida, d: `M${fimX + 108} ${y}H${xt - T}`, ordem: n + 1 });
    d.nos.push({ net: maior, x: fimX + 32, y: y - 15 }, { net: menor, x: fimX + 32, y: y + 15 });
    d.portas.push({ tipo: 'NOR', x: fimX + 54, y, w: 41, h: 28 });
    ponta(maior, xt, alto); ponta(spec.extras[0].saida, xt, y); ponta(menor, xt, baixo);
    xMax = xt + 40;
  }
  if (spec.medeElo) celulas.slice(1).forEach((b, k) => d.medidores.push({ net: b.entradas[elos[0].entra], x: xd - (k + 1) * PASSO, y: YELO, nome: `C${k + 1}` }));
  if (spec.overflow) { // V = XOR do vai-um que entra no último bit com o que sai dele
    const cx = PASSO / 2, w = 52, h = 28, y = 462, [entra, sai] = [celulas.at(-1).entradas[elos[0].entra], elos[0].fim];
    const alvoY = y + recuoEntrada('XOR', w, h, 14), fim = y + pontaSaida('XOR', w) + 6;
    d.fios.push({ net: sai, d: `M-13 ${YELO}V448H${cx - 14}V${alvoY}`, ordem: n + 1 }, { net: entra, d: `M${PASSO} ${YELO}V448H${cx + 14}V${alvoY}`, ordem: n + 1 },
      { net: spec.overflow, d: `M${cx} ${fim - 6}V${fim}H${PASSO * 1.5 - T}`, ordem: n + 2 });
    d.nos.push({ net: sai, x: -13, y: YELO });
    d.portas.push({ tipo: 'XOR', x: cx, y, w, h, gira: 90 });
    d.saidas.push({ net: spec.overflow, x: PASSO * 1.5, y: fim, t: T, rotulo: 'lado' });
  }
  const topo = barramentos.length === 2 ? 8 : 98;
  const xMin = direita ? -72 : -100;
  d.caixa = [xMin, topo, xMax - xMin, yFim + (spec.overflow ? 560 : porBit ? 432 : elos.length === 2 ? 416 : 326) - topo];
  return d;
}

/**
 * Dois somadores de 4 bits ligados: o Cout do de baixo alimenta o Cin do de cima.
 * No celular, o somador dos bits 7 a 4 fica na linha de cima.
 */
function desenhoDoisSomadores(circuito, estreito = false) {
  const P = 92, L = 4 * P, VAO = 104, ALT = 470;
  const d = { fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], etiquetas: [], medidores: [] };
  const partes = [{ id: 'alto', base: 4, x0: 0, y0: 0 }, { id: 'baixo', base: 0, x0: estreito ? 0 : L + VAO, y0: estreito ? ALT : 0 }];
  for (const { id, base, x0, y0 } of partes) {
    const w = L - 8, borda = w / 2 - 9;
    d.blocos.push({ ...circuito.portas.find((p) => p.id === id), x: x0 + L / 2, y: y0 + YELO, w, h: 82, simples: true,
      marcas: [{ texto: 'Cin', x: borda, y: 6 }, ...(base ? [{ texto: 'Cout', x: -borda, y: -16 }, { texto: 'V', x: -borda, y: 28 }] : [{ texto: 'Cout', x: -borda, y: 6 }])] });
    for (let i = 0; i < 4; i++) {
      const bit = base + 3 - i, cx = x0 + (i + 0.5) * P;
      d.entradas.push({ net: `A${bit}`, x: cx - 14, y: y0 + 60, t: T, rotulo: 'cadeia' }, { net: `B${bit}`, x: cx + 14, y: y0 + 150, t: T, rotulo: 'cadeia' });
      d.fios.push({ net: `A${bit}`, d: `M${cx - 30} ${y0 + 88}V${y0 + 236}` }, { net: `B${bit}`, d: `M${cx + 14} ${y0 + 178}V${y0 + 236}` },
        { net: `S${bit}`, d: `M${cx} ${y0 + 318}V${y0 + 344}`, ordem: base ? 2 : 1 });
      d.saidas.push({ net: `S${bit}`, x: cx, y: y0 + 372, t: T, rotulo: 'baixo' });
    }
  }
  const { x0: bx, y0: by } = partes[1], fimX = bx + L;
  d.entradas.push({ net: 'Cin', x: fimX + 60, y: by + YELO, t: T, rotulo: 'cadeia' });
  d.fios.push({ net: 'Cin', d: `M${fimX + 32} ${by + YELO}H${fimX - 4}` });
  if (estreito) {
    d.fios.push({ net: 'C4', d: `M4 ${by + YELO}H-34V450H${L + 34}V${YELO}H${L - 4}`, ordem: 1 });
    d.medidores.push({ net: 'C4', x: L / 2, y: 450, nome: 'C4' });
  } else {
    d.fios.push({ net: 'C4', d: `M${bx + 4} ${YELO}H${L - 4}`, ordem: 1 });
    d.medidores.push({ net: 'C4', x: L + VAO / 2, y: YELO, nome: 'C4' });
  }
  for (const [net, pino, y] of [['Cout', 255, 236], ['V', 299, 340]]) {
    d.fios.push({ net, d: `M4 ${pino}H-14V${y}H-34`, ordem: 2 });
    d.saidas.push({ net, x: -62, y, t: T, rotulo: 'cima' });
  }
  d.caixa = [-102, 8, fimX + 104 + 102, (estreito ? ALT : 0) + 432 - 8];
  return d;
}
return { circuitoCadeia, desenhoCadeia, desenhoDoisSomadores };
})();

// ===== src/componentes/aritmetica.js =====
modulos['src/componentes/aritmetica.js'] = (() => {
// Somadores, subtrator e incremento.
const { g, bloco, barramento, numero, palavra, bitsDe } = modulos['src/componentes/ajudas.js'];
const { circuitoCadeia, desenhoCadeia, desenhoDoisSomadores } = modulos['src/ui/cadeia.js'];

const familia = 'Aritmética';
const ROTULOS_SOMA = { S: 'Σ', S3: 'Σ3', S2: 'Σ2', S1: 'Σ1', S0: 'Σ0' };

const MEIO_SOMADOR = {
  id: 'meio-somador', menu: 'Meio somador', nome: 'Meio somador', familia, rotulos: ROTULOS_SOMA,
  expressao: '<span>Σ = A ⊕ B</span> &nbsp; <span>Cout = A · B</span>', expressaoFalada: 'Soma é A ou exclusivo B; Cout é A e B',
  circuito: { entradas: ['A', 'B'], saidas: ['Cout', 'S'], portas: [g('x', 'XOR', ['A', 'B'], 'S'), g('e', 'AND', ['A', 'B'], 'Cout')] },
  leitura: (v) => `${v.A} + ${v.B} = <b>${v.A + v.B}</b>, em binário <b>${v.Cout}${v.S}</b>${v.Cout ? ': o resultado não cabe em 1 bit e gera vai-um' : ''}.`,
  textos: ['Circuito que soma dois bits e entrega a soma (Σ) e o vai-um (Cout, ou Va).',
    'É a primeira peça da soma binária e serve sozinho para somar o bit menos significativo.',
    'A soma é 1 quando os bits são diferentes: isso é uma XOR. O vai-um é 1 quando os dois são 1: isso é uma AND.',
    'Uma XOR e uma AND ligadas às mesmas entradas.',
    'Contar quantas de duas chaves estão ligadas: 0, 1 ou 2, em binário.',
    'Por que ele se chama “meio”? O que falta para somar o segundo bit de dois números?'],
  desafio: [
    { pedido: 'Produza o resultado 10 em binário (dois).', inicial: [0, 0], certo: (v) => v.Cout === 1, dica: 'Para haver vai-um, os dois bits precisam ser 1.', acerto: '1 + 1 = 2, que é 10 em binário.' },
    { pedido: 'Faça Σ = 1 sem vai-um, com A = 0.', inicial: [1, 1], certo: (v) => v.S === 1 && v.A === 0, dica: 'Só um dos bits deve ser 1.', acerto: '0 + 1 = 1.' }],
};

const SOMADOR_COMPLETO = {
  id: 'somador-completo', menu: 'Somador completo', nome: 'Somador completo', familia, rotulos: ROTULOS_SOMA,
  expressao: '<span>Σ = A ⊕ B ⊕ Cin</span> &nbsp; <span>Cout = A·B + Cin·(A ⊕ B)</span>', expressaoFalada: 'Soma é A ou exclusivo B ou exclusivo Cin; Cout é A e B, ou Cin e A ou exclusivo B',
  circuito: { entradas: ['A', 'B', 'Cin'], saidas: ['Cout', 'S'], portas: [
    g('x1', 'XOR', ['A', 'B'], 'p'), g('x2', 'XOR', ['p', 'Cin'], 'S'), g('e1', 'AND', ['p', 'Cin'], 'r'), g('e2', 'AND', ['A', 'B'], 'q'), g('ou', 'OR', ['r', 'q'], 'Cout')] },
  leitura: (v) => `${v.A} + ${v.B} + ${v.Cin} = <b>${v.A + v.B + v.Cin}</b>, em binário <b>${v.Cout}${v.S}</b>.`,
  textos: ['Soma três bits: A, B e o vem-um (Cin, ou Ve). Entrega a soma (Σ) e o vai-um (Cout, ou Va).',
    'Encadeado, soma números de qualquer tamanho. É uma das peças centrais da ULA.',
    'Σ é 1 quando há um número ímpar de entradas em 1. Cout é 1 quando há duas ou três.',
    'Dois meios somadores e uma OR: Cout = A · B + Cin · (A ⊕ B).',
    'Na conta armada, é o que você faz em cada coluna: soma os dois algarismos e o “vai um” que veio da direita.',
    'As notas de aula usam Va = Ve · (E0 + E1) + E0 · E1, com OR no lugar da XOR. Por que o resultado é o mesmo?'],
  desafio: [
    { pedido: 'Faça a soma dar 3.', inicial: [0, 0, 0], certo: (v) => v.S === 1 && v.Cout === 1, dica: 'Três é 11 em binário: Σ e Cout devem valer 1.', acerto: '1 + 1 + 1 = 3, ou 11 em binário.' },
    { pedido: 'Gere vai-um com A = 0.', inicial: [0, 0, 0], certo: (v) => v.Cout === 1 && v.A === 0, dica: 'São necessários dois 1 entre as três entradas.', acerto: 'B e Cin somaram 2: Σ = 0 e vai um.' }],
};

const [A4, B4, S4] = ['A', 'B', 'S'].map((b) => barramento(b, 4));
const paraEntradas = (a, b, extra = []) => [...bitsDe(a, 4), ...bitsDe(b, 4), ...extra];

const SPEC_SOMA = { n: 4, celula: { circuito: SOMADOR_COMPLETO.circuito, titulo: 'Σ', ficha: 'somador-completo', nome: 'somador completo' }, fluxo: 'esquerda',
  elos: [{ entra: 'Cin', sai: 'Cout', inicio: 'Cin', fim: 'Cout' }], barramentos: ['A', 'B'], porBit: 'S', entradas: ['Cin'], saidasAntes: ['Cout'] };
const SPEC_SOMA_V = { ...SPEC_SOMA, passo: 136, medeElo: true, overflow: 'V', saidas: ['V'], extras: [g('estouro', 'XOR', ['Cout3', 'Cout'], 'V')] };
const CIRCUITO_SOMA = circuitoCadeia(SPEC_SOMA_V);

/** Lê um número sem sinal de n bits em complemento de dois. */
const comSinal = (x, n) => (x >= 2 ** (n - 1) ? x - 2 ** n : x);
const escrever = (x) => (x < 0 ? `−${-x}` : `${x}`);
const parcela = (x) => (x < 0 ? `(${escrever(x)})` : `${x}`);
/** As duas leituras da mesma soma: sem sinal (Cout) e com sinal (V). */
function lerSoma(v, a, b, n) {
  const [sa, sb] = [comSinal(a, n), comSinal(b, n)], mais = v.Cin ? ' + 1' : '', max = 2 ** n - 1, meio = 2 ** (n - 1);
  const total = a + b + v.Cin, st = sa + sb + v.Cin;
  return `${a} + ${b}${mais} = <b>${total}</b>.<br><b>Sem sinal:</b> ${v.Cout ? `passa de ${max}, vai um (Cout = 1) e sobra Σ = ${total - 2 ** n}` : `cabe em ${n} bits (Cout = 0)`}.<br>`
    + `<b>Com sinal:</b> ${escrever(sa)} + ${parcela(sb)}${mais} = ${escrever(st)} ${v.V ? `não cabe entre −${meio} e ${meio - 1}: overflow (V = 1), e Σ parece ${escrever(comSinal(total % 2 ** n, n))}` : 'cabe, sem overflow (V = 0)'}.`;
}

const SOMADOR_4 = {
  id: 'somador-4', menu: 'Somador de 4 bits', nome: 'Somador de 4 bits', familia, rotulos: ROTULOS_SOMA, blocosClicaveis: true,
  expressao: '<span>Σ = A + B + Cin</span> &nbsp; <span>V = C3 ⊕ Cout</span>', expressaoFalada: 'Soma é A mais B mais Cin, em números de 4 bits; V é C3 ou exclusivo Cout',
  circuito: CIRCUITO_SOMA, desenho: (estreito) => desenhoCadeia(SPEC_SOMA_V, CIRCUITO_SOMA, estreito),
  grupos: [{ nome: 'A', fios: A4 }, { nome: 'B', fios: B4 }, { nome: 'Cin', fios: ['Cin'] }, { nome: 'Cout Σ', fios: ['Cout', ...S4], saida: true }, { nome: 'V', fios: ['V'], saida: true }],
  casos: [paraEntradas(2, 3, [0]), paraEntradas(5, 3, [0]), paraEntradas(15, 1, [0]), paraEntradas(8, 8, [0]), paraEntradas(15, 15, [1])],
  inicial: paraEntradas(5, 3, [0]),
  leitura: (v) => lerSoma(v, numero(v, A4), numero(v, B4), 4),
  textos: ['Quatro somadores completos em cadeia. Cada um cuida de uma coluna da conta.',
    'Somar números inteiros. A mesma ideia, com 32 ou 64 células, está na ULA dos processadores.',
    'O vai-um de cada bit (C1, C2, C3) entra como vem-um do bit à esquerda. Cin recebe um vai-um de fora; Cout entrega o do último bit. Cout = 1 indica que a soma <strong>sem sinal</strong> passou de 15. V = 1 indica overflow <strong>com sinal</strong>: C3 e Cout são diferentes.',
    'Ligando o Cout de uma célula ao Cin da seguinte; uma XOR compara os dois últimos vai-uns e gera V. Clique em um bloco para abrir o somador completo com os valores daquele bit.',
    'Somar 5 + 3: os três primeiros bits geram vai-um em sequência até formar 1000. Sem sinal é 8, correto. Com sinal é −8, errado: por isso V = 1.',
    'Encontre uma soma em que o vai-um percorra os quatro bits. Por que esse é o caso mais lento?'],
  desafio: [
    { pedido: 'Com A = B = 0, faça Σ = 1 enviando um vem-um.', inicial: paraEntradas(0, 0, [0]), certo: (v) => numero(v, A4) === 0 && numero(v, B4) === 0 && v.S0 === 1, dica: 'Deixe A e B em 0 e ligue Cin, à direita.', acerto: 'O Cin entrou no bit 0 e somou 1.' },
    { pedido: 'Some 6 + 7.', inicial: paraEntradas(0, 0, [0]), certo: (v) => [6, 7].includes(numero(v, A4)) && numero(v, A4) + numero(v, B4) === 13 && !v.Cin,
      erro: (v) => `Agora a conta é ${numero(v, A4)} + ${numero(v, B4)}${v.Cin ? ' + 1 (Cin)' : ''}. Lembre: 6 = 0110 e 7 = 0111.`, acerto: '6 + 7 = 13, ou 1101 em binário.' },
    { pedido: 'Faça A = 15 e gere Cout = 1 somando só 1.', inicial: paraEntradas(15, 0, [0]), certo: (v) => numero(v, A4) === 15 && v.Cout && numero(v, B4) + v.Cin === 1,
      erro: (v) => `A = ${numero(v, A4)}, B = ${numero(v, B4)} e Cout = ${v.Cout}. O máximo em 4 bits é 15; passe dele por 1.`, acerto: 'Sem sinal, 16 não cabe. Com sinal, a conta é −1 + 1 = 0, e V = 0: vai-um não é o mesmo que overflow.' },
    { pedido: 'Provoque overflow (V = 1) com Cout = 0.', inicial: paraEntradas(2, 3, [0]), certo: (v) => v.V === 1 && !v.Cout, dica: 'Some dois positivos (até 7) cujo resultado passe de 7.', acerto: 'Dois positivos deram um resultado que parece negativo: C3 = 1 e Cout = 0.' }],
};

const SPEC_SUB = { ...SPEC_SOMA, negaB: true, entradas: [], constantes: { um: 1 }, elos: [{ entra: 'Cin', sai: 'Cout', inicio: 'um', fim: 'Cout' }] };
const CIRCUITO_SUB = circuitoCadeia(SPEC_SUB);
const SUBTRATOR_4 = {
  id: 'subtrator-4', menu: 'Subtrator de 4 bits', nome: 'Subtrator de 4 bits', familia, blocosClicaveis: true, rotulos: { S3: 'D3', S2: 'D2', S1: 'D1', S0: 'D0' },
  expressao: "D = A + B' + 1", expressaoFalada: 'D é A mais o complemento de B mais um',
  circuito: CIRCUITO_SUB, desenho: (estreito) => desenhoCadeia(SPEC_SUB, CIRCUITO_SUB, estreito),
  grupos: [{ nome: 'A', fios: A4 }, { nome: 'B', fios: B4 }, { nome: 'D', fios: S4, saida: true }, { nome: 'Cout', fios: ['Cout'], saida: true }],
  casos: [paraEntradas(7, 3), paraEntradas(5, 5), paraEntradas(3, 7), paraEntradas(0, 1), paraEntradas(15, 8)],
  inicial: paraEntradas(7, 3),
  leitura: (v) => { const [a, b, d] = [A4, B4, S4].map((f) => numero(v, f));
    const inicio = `${a} − ${b} = <b>${a - b}</b>. `, D = `<b>${palavra(v, S4)}</b>`;
    if (v.Cout) return `${inicio}Cout = 1: A ≥ B, não houve empréstimo, e D = ${d} já é a resposta.`;
    return `${inicio}Cout = 0: A &lt; B, houve empréstimo. ` + (a - b >= -8 ? `D = ${D} é ${a - b} em complemento de dois.`
      : `${a - b} não cabe em 4 bits com sinal (o mínimo é −8): D = ${D} são só os 4 bits da direita de 1${palavra(v, S4)}.`); },
  textos: ['Circuito que calcula A − B usando os mesmos somadores completos.',
    'Subtrair e comparar. Com um seletor na entrada B, a ULA soma e subtrai com o mesmo hardware.',
    'Subtrair B é somar o seu complemento de dois: inverte-se cada bit de B e soma-se 1. Aqui o 1 entra pelo Cin.',
    'O somador de 4 bits, com um inversor em cada bit de B e o primeiro vem-um fixo em 1.',
    '7 − 3: 0111 + 1100 + 1 = 1 0100. O Cout = 1 é descartado e sobra 0100, que é 4.',
    'Troque A e B de lugar. Compare os dois resultados em complemento de dois.'],
  desafio: [
    { pedido: 'Obtenha D = 2 com A = 9.', inicial: paraEntradas(9, 0), certo: (v) => numero(v, A4) === 9 && numero(v, S4) === 2,
      erro: (v) => `Agora ${numero(v, A4)} − ${numero(v, B4)} dá D = ${numero(v, S4)}.`, acerto: '9 − 7 = 2.' },
    { pedido: 'Produza −1.', inicial: paraEntradas(4, 4), certo: (v) => numero(v, A4) - numero(v, B4) === -1,
      erro: (v) => `A diferença agora é ${numero(v, A4) - numero(v, B4)}. B deve ser uma unidade maior que A.`, acerto: 'D = 1111, que é −1 em complemento de dois, e Cout = 0.' }],
};

const [A8, B8, S8] = ['A', 'B', 'S'].map((b) => barramento(b, 8));
const metade = (id, base, nome, entraC, saidas) => bloco(SOMADOR_4, id, 'Somador de 4 bits', nome,
  { ...Object.fromEntries([3, 2, 1, 0].flatMap((i) => [[`A${i}`, `A${base + i}`], [`B${i}`, `B${base + i}`]])), Cin: entraC },
  { ...Object.fromEntries([3, 2, 1, 0].map((i) => [`S${i}`, `S${base + i}`])), ...saidas });
const CIRCUITO_8 = { entradas: [...A8, ...B8, 'Cin'], saidas: ['Cout', ...S8, 'V'], portas: [
  metade('baixo', 0, 'somador dos bits 3 a 0', 'Cin', { Cout: 'C4' }), metade('alto', 4, 'somador dos bits 7 a 4', 'C4', { Cout: 'Cout', V: 'V' })] };
const entradas8 = (a, b, c = 0) => [...bitsDe(a, 8), ...bitsDe(b, 8), c];
const SOMADOR_8 = {
  id: 'somador-8', menu: 'Dois somadores ligados', nome: 'Somador de 8 bits: dois de 4 ligados', familia, blocosClicaveis: true,
  rotulos: Object.fromEntries(S8.map((s) => [s, s.replace('S', 'Σ')])),
  expressao: '<span>Cout (bits 3–0)</span> <span>→ Cin (bits 7–4)</span>', expressaoFalada: 'O Cout do somador dos bits 3 a 0 alimenta o Cin do somador dos bits 7 a 4',
  circuito: CIRCUITO_8, desenho: (estreito) => desenhoDoisSomadores(CIRCUITO_8, estreito),
  grupos: [{ nome: 'A', fios: A8, decimal: true }, { nome: 'B', fios: B8, decimal: true }, { nome: 'Cin', fios: ['Cin'] }, { nome: 'C4', fios: ['C4'], saida: true }, { nome: 'Cout', fios: ['Cout'], saida: true }, { nome: 'Σ', fios: S8, saida: true, decimal: true }, { nome: 'V', fios: ['V'], saida: true }],
  casos: [entradas8(18, 33), entradas8(15, 1), entradas8(127, 1), entradas8(255, 1), entradas8(128, 128), entradas8(255, 0, 1)],
  inicial: entradas8(15, 1),
  leitura: (v) => { const [al, bl] = [A8, B8].map((f) => numero(v, f.slice(4)));
    return `Bits 3–0: ${al} + ${bl}${v.Cin ? ' + 1' : ''} = ${al + bl + v.Cin}, então <b>C4 = ${v.C4}</b> ${v.C4 ? 'leva 16 ao outro somador' : 'não leva nada adiante'}. ${lerSoma(v, numero(v, A8), numero(v, B8), 8)}`; },
  textos: ['Dois somadores de 4 bits ligados por um único fio: o Cout do primeiro é o Cin do segundo.',
    'Somar números maiores do que o somador comporta. Um processador de 8 bits usa a mesma ideia para somar 16 bits: guarda o carry e o usa na soma seguinte.',
    'O somador da direita soma os bits 3 a 0. Se passa de 15, C4 = 1 entra no somador da esquerda, onde vale 16. O Cin livre, à direita, recebe um vem-um de fora; o Cout da esquerda poderia alimentar um terceiro somador.',
    'Dois somadores de 4 bits. V só interessa no da esquerda, onde está o bit de sinal. Clique em um bloco para abri-lo com os valores atuais.',
    '15 + 1: os 4 bits da direita voltam a 0000 e C4 = 1 acende o bit 4. O resultado é 0001 0000, que é 16.',
    'Se o fio C4 fosse cortado e ficasse em 0, quanto daria 15 + 1?'],
  desafio: [
    { pedido: 'Com B = 0, use o Cin para gerar C4 = 1.', inicial: entradas8(7, 0), solucao: entradas8(15, 0, 1), certo: (v) => v.C4 === 1 && numero(v, B8) === 0, dica: 'Deixe B em 0, ponha A3 a A0 em 1 e ligue Cin.', acerto: 'O vem-um atravessou os quatro bits e saiu por C4.' },
    { pedido: 'Faça a soma sem sinal passar de 255.', inicial: entradas8(255, 0), solucao: entradas8(255, 1), certo: (v) => v.Cout === 1, dica: 'Com A = 255, basta somar 1, por B ou por Cin.', acerto: 'Cout = 1: seria preciso um nono bit.' },
    { pedido: 'Some dois positivos e provoque overflow (V = 1).', inicial: entradas8(127, 0), solucao: entradas8(127, 1), certo: (v) => v.V === 1 && !v.A7 && !v.B7, dica: 'Com sinal, o maior valor em 8 bits é 127. Mantenha A7 e B7 em 0.', acerto: 'O resultado passou de 127 e o bit de sinal virou 1: parece negativo.' }],
};

const SPEC_INC = { n: 4, celula: { circuito: { ...MEIO_SOMADOR.circuito }, titulo: '½Σ', ficha: 'meio-somador', nome: 'meio somador' }, fluxo: 'esquerda',
  elos: [{ entra: 'B', sai: 'Cout', inicio: 'um', fim: 'Cout' }], barramentos: ['A'], porBit: 'S', saidasAntes: ['Cout'], constantes: { um: 1 } };
const CIRCUITO_INC = circuitoCadeia(SPEC_INC);
const INCREMENTO_4 = {
  id: 'incremento-4', menu: 'Incremento de 4 bits', nome: 'Incremento de 4 bits', familia, blocosClicaveis: true, rotulos: ROTULOS_SOMA,
  expressao: 'Σ = A + 1', expressaoFalada: 'Soma é A mais um',
  circuito: CIRCUITO_INC, desenho: (estreito) => desenhoCadeia(SPEC_INC, CIRCUITO_INC, estreito),
  grupos: [{ nome: 'A', fios: A4 }, { nome: 'Cout Σ', fios: ['Cout', ...S4], saida: true }], inicial: bitsDe(3, 4),
  leitura: (v) => `${numero(v, A4)} + 1 = <b>${numero(v, A4) + 1}</b>. ${v.Cout ? 'Em 4 bits, depois de 1111 volta-se a 0000 e Cout = 1.' : `O vai-um parou no primeiro bit 0 de A.`}`,
  textos: ['Soma sempre 1 ao número da entrada.',
    'Avançar contadores. O PC do processador usa um incremento para apontar a próxima instrução.',
    'O 1 entra no bit 0. Enquanto encontra bits em 1, ele os zera e segue; no primeiro 0, vira 1 e para.',
    'Com meios somadores em cadeia. Como B é sempre 0, não é preciso o somador completo.',
    'No hodômetro do carro acontece o mesmo em decimal: 0999 passa a 1000.',
    'Para quais valores de A o vai-um atravessa pelo menos três bits?'],
  desafio: [{ pedido: 'Faça o resultado voltar a zero.', inicial: bitsDe(6, 4), certo: (v) => v.Cout === 1, erro: (v) => `${numero(v, A4)} + 1 ainda cabe em 4 bits.`, acerto: '1111 + 1 = 1 0000: os 4 bits voltam a zero.' }],
};
return { MEIO_SOMADOR, SOMADOR_COMPLETO, SOMADOR_4, SUBTRATOR_4, SOMADOR_8, INCREMENTO_4 };
})();

// ===== src/componentes/comparadores.js =====
modulos['src/componentes/comparadores.js'] = (() => {
// Comparadores de igualdade e de magnitude, com 1, 2, 4 ou 8 bits.
// Com poucos bits mostram-se as portas; com mais, células em cadeia a partir do
// bit mais significativo, como nas notas de aula.
const { g, barramento, numero, bitsDe } = modulos['src/componentes/ajudas.js'];
const { circuitoCadeia, desenhoCadeia } = modulos['src/ui/cadeia.js'];

const familia = 'Comparadores', LARGURAS = [1, 2, 4, 8];
const ROT = { I: 'A=B', G: 'A>B', L: 'A<B', Ii: 'igual', Io: 'igual', Gi: 'maior', Li: 'menor', Go: 'maior', Lo: 'menor' };

const CELULA_IGUALDADE = {
  id: 'celula-igualdade', menu: 'Célula de igualdade', nome: 'Célula de igualdade', familia, rotulos: { Ii: 'I in', Io: 'I out' },
  expressao: 'Iout = Iin · (A ⊙ B)', expressaoFalada: 'I de saída é I de entrada e a coincidência de A e B',
  circuito: { entradas: ['A', 'B', 'Ii'], saidas: ['Io'], portas: [g('xn', 'XNOR', ['A', 'B'], 'c'), g('e', 'AND', ['c', 'Ii'], 'Io')] },
  leitura: (v) => (!v.Ii ? 'Os bits anteriores já eram diferentes, então <b>Iout = 0</b>, sejam quais forem A e B.' : v.A === v.B ? 'Tudo igual até aqui, e estes bits também: <b>Iout = 1</b>.' : 'Estes bits são diferentes: <b>Iout = 0</b>.'),
  textos: ['Uma etapa do comparador de igualdade: confere 1 bit e leva adiante a notícia “iguais até aqui”.',
    'Encadeada, compara números de qualquer tamanho.',
    'A XNOR diz se A e B coincidem. A AND só mantém Iout em 1 se os bits anteriores também coincidiram.',
    'Uma XNOR e uma AND.',
    'Conferir uma senha dígito a dígito: basta um errado para recusar tudo.',
    'O que acontece com o resultado final se a primeira célula receber Iin = 0?'],
  desafio: [{ pedido: 'Faça Iout = 1 com A = 0.', inicial: [1, 0, 0], certo: (v) => v.Io === 1 && v.A === 0, dica: 'Iin deve ser 1, e B igual a A.', acerto: 'Zeros também coincidem.' }],
};
const CELULA_MAGNITUDE = {
  id: 'celula-magnitude', menu: 'Célula de magnitude', nome: 'Célula de magnitude', familia, rotulos: { Gi: 'G in', Li: 'L in', Go: 'G out', Lo: 'L out', nA: "A'", nB: "B'" },
  expressao: "<span>Gout = Gin + E·A·B'</span> &nbsp; <span>Lout = Lin + E·A'·B</span>", expressaoFalada: 'G de saída é G de entrada ou, em caso de empate, A maior que B; L de saída é L de entrada ou, em caso de empate, A menor que B',
  circuito: { entradas: ['Gi', 'A', 'B', 'Li'], saidas: ['Go', 'Lo'], portas: [
    g('ig', 'NOR', ['Gi', 'Li'], 'e'), g('na', 'NOT', ['A'], 'nA'), g('nb', 'NOT', ['B'], 'nB'),
    g('m', 'AND', ['A', 'nB', 'e'], 'm1'), g('n', 'AND', ['nA', 'B', 'e'], 'n1'), g('om', 'OR', ['Gi', 'm1'], 'Go'), g('on', 'OR', ['n1', 'Li'], 'Lo')] },
  leitura: (v) => (v.Gi && v.Li ? 'Gin e Lin em 1 ao mesmo tempo não ocorre em um comparador: A não pode ser maior e menor que B.'
    : v.Gi ? 'Já estava decidido que <b>A é maior</b>; estes bits não mudam nada.' : v.Li ? 'Já estava decidido que <b>A é menor</b>; estes bits não mudam nada.'
      : v.A === v.B ? 'Empate até aqui, e estes bits são iguais: <b>continua empatado</b>.' : `Empate até aqui, e agora A = ${v.A} e B = ${v.B} decidem: <b>A é ${v.A ? 'maior' : 'menor'}</b>.`),
  textos: ['Uma etapa do comparador de magnitude. Recebe a decisão dos bits mais significativos e compara mais 1 bit.',
    'Encadeada, compara números de qualquer tamanho.',
    'Se G (maior) ou L (menor) já chegou em 1, a decisão passa adiante. Se há empate, E = 1 e os bits A e B decidem. Gin e Lin nunca chegam juntos em 1 na cadeia; essas linhas da tabela só completam as combinações.',
    'Uma NOR detecta o empate: E vale 1 quando Gin = Lin = 0. Depois, duas ANDs testam A > B e A < B; duas ORs juntam com a decisão anterior.',
    'Comparar 519 e 482: a primeira casa já decide, e as outras não importam.',
    'Por que a comparação começa pelo bit mais significativo, e a soma, pelo menos significativo?'],
  desafio: [
    { pedido: 'Decida que A é menor a partir de um empate.', inicial: [0, 0, 0, 0], certo: (v) => v.Lo === 1 && !v.Li && !v.Gi, dica: 'Deixe Gin = Lin = 0 e faça A menor que B.', acerto: 'A = 0 e B = 1 desempataram.' },
    { pedido: 'Mantenha G out = 1 mesmo com A < B neste bit.', inicial: [0, 0, 1, 0], certo: (v) => v.Go === 1 && !v.Lo && v.A < v.B, dica: 'A decisão precisa vir pronta de Gin, sem mudar A e B.', acerto: 'Os bits mais significativos mandam.' }],
};

const fiosAB = (n) => [barramento('A', n), barramento('B', n)];
const entradasDe = (a, b, n) => [...bitsDe(a, n), ...bitsDe(b, n)];
const base = (n) => { const [a, b] = fiosAB(n); return { grupos: [{ nome: 'A', fios: a }, { nome: 'B', fios: b }], a: (v) => numero(v, a), b: (v) => numero(v, b), max: 2 ** n - 1 }; };

const COMPARADOR_IGUALDADE = {
  id: 'igualdade', menu: 'Igualdade', nome: 'Comparador de igualdade', familia, larguras: LARGURAS, larguraInicial: 4, rotulos: ROT,
  expressao: 'I = 1 quando A = B', expressaoFalada: 'I é 1 quando A é igual a B',
  criar(n) {
    const b = base(n);
    const spec = { n, celula: { circuito: CELULA_IGUALDADE.circuito, titulo: '=', ficha: 'celula-igualdade', nome: 'célula de igualdade' }, fluxo: 'direita',
      elos: [{ entra: 'Ii', sai: 'Io', inicio: 'um', fim: 'I' }], barramentos: ['A', 'B'], constantes: { um: 1 }, saidas: ['I'] };
    const portas = n === 1 ? [g('x0', 'XNOR', ['A0', 'B0'], 'I')] : [g('x1', 'XNOR', ['A1', 'B1'], 'c1'), g('x0', 'XNOR', ['A0', 'B0'], 'c0'), g('e', 'AND', ['c1', 'c0'], 'I')];
    const circuito = n > 2 ? circuitoCadeia(spec) : { entradas: n === 1 ? ['A0', 'B0'] : ['A1', 'B1', 'A0', 'B0'], saidas: ['I'], portas };
    const inicial = Object.fromEntries([...fiosAB(n)[0].map((f, i) => [f, bitsDe(5 & b.max, n)[i]]), ...fiosAB(n)[1].map((f, i) => [f, bitsDe(5 & b.max, n)[i]])]);
    return {
      circuito, blocosClicaveis: n > 2, desenho: n > 2 ? (e) => desenhoCadeia(spec, circuito, e) : undefined,
      grupos: [...b.grupos, { nome: 'A=B', fios: ['I'], saida: true }], inicial: circuito.entradas.map((f) => inicial[f]),
      casos: n > 2 ? [entradasDe(0, 0, n), entradasDe(b.max, b.max, n), entradasDe(b.max, b.max - 1, n), entradasDe(1, 2 ** (n - 1) + 1, n)] : [],
      leitura: (v) => `A = ${b.a(v)} e B = ${b.b(v)}: <b>${v.I ? 'são iguais' : 'são diferentes'}</b>, A=B vale <b>${v.I}</b>.`,
      desafio: [{ pedido: `Faça A = B = ${b.max}.`, inicial: circuito.entradas.map(() => 0), certo: (v) => b.a(v) === b.max && b.b(v) === b.max, erro: (v) => `A = ${b.a(v)} e B = ${b.b(v)}. O maior valor tem todos os bits em 1.`, acerto: 'Todos os pares de bits coincidem.' }],
    };
  },
  textos: ['Circuito que responde a uma pergunta: A e B são iguais?',
    'Reconhecer um endereço, conferir uma senha ou decidir um desvio do tipo “se igual”.',
    'Cada par de bits passa por uma XNOR. O resultado é 1 só se todos os pares coincidirem.',
    'Uma XNOR por bit e uma AND no fim. Com 4 e 8 bits, a AND é feita em cadeia: cada bloco repassa “iguais até aqui”. Clique em um bloco para abri-lo.',
    'O cartão de memória compara o endereço pedido com o seu e só responde quando coincide.',
    'Aumente para 8 bits. Quantos blocos o sinal atravessa até a resposta final?'],
};

const COMPARADOR_MAGNITUDE = {
  id: 'magnitude', menu: 'Magnitude', nome: 'Comparador de magnitude', familia, larguras: LARGURAS, larguraInicial: 4, rotulos: ROT,
  expressao: 'A &gt; B, &nbsp;A = B, &nbsp;A &lt; B', expressaoFalada: 'Três saídas: A maior que B, A igual a B, A menor que B',
  criar(n) {
    const b = base(n);
    const spec = { n, celula: { circuito: CELULA_MAGNITUDE.circuito, titulo: '< >', ficha: 'celula-magnitude', nome: 'célula de magnitude' }, fluxo: 'direita',
      elos: [{ entra: 'Gi', sai: 'Go', inicio: 'zeroG', fim: 'G' }, { entra: 'Li', sai: 'Lo', inicio: 'zeroL', fim: 'L' }], barramentos: ['A', 'B'],
      constantes: { zeroG: 0, zeroL: 0 }, saidas: ['G', 'I', 'L'], extras: [g('empate', 'NOR', ['G', 'L'], 'I')] };
    const circuito = n > 1 ? circuitoCadeia(spec) : { entradas: ['A0', 'B0'], saidas: ['G', 'I', 'L'], portas: [
      g('na', 'NOT', ['A0'], 'nA'), g('nb', 'NOT', ['B0'], 'nB'), g('m', 'AND', ['A0', 'nB'], 'G'), g('n', 'AND', ['nA', 'B0'], 'L'), g('i', 'XNOR', ['A0', 'B0'], 'I')] };
    return {
      circuito, blocosClicaveis: n > 1, desenho: n > 1 ? (e) => desenhoCadeia(spec, circuito, e) : undefined,
      grupos: [...b.grupos, { nome: 'A&gt;B', fios: ['G'], saida: true }, { nome: 'A=B', fios: ['I'], saida: true }, { nome: 'A&lt;B', fios: ['L'], saida: true }],
      inicial: entradasDe(Math.min(6, b.max), 5 & b.max & (n === 1 ? 0 : 255), n),
      casos: n > 2 ? [entradasDe(0, 0, n), entradasDe(b.max, 0, n), entradasDe(2 ** (n - 1) - 1, 2 ** (n - 1), n), entradasDe(b.max - 1, b.max, n), entradasDe(9, 9, n)] : [],
      leitura: (v) => { const [x, y] = [b.a(v), b.b(v)], i = fiosAB(n)[0].findIndex((f, k) => v[f] !== v[fiosAB(n)[1][k]]);
        return `${x} ${x > y ? '&gt;' : x < y ? '&lt;' : '='} ${y}. ${i < 0 ? '<b>Todos os bits são iguais</b>.' : n === 1 ? `<b>A é ${x > y ? 'maior' : 'menor'}</b>.` : `Quem decide é o <b>bit ${n - 1 - i}</b>, o primeiro diferente a partir da esquerda.`}`; },
      desafio: n === 1 ? [{ pedido: 'Faça A menor que B.', inicial: [1, 0], certo: (v) => v.L === 1, dica: 'Com 1 bit, só há uma opção.', acerto: '0 < 1.' }]
        : [{ pedido: 'Faça o bit 0 decidir que A é maior.', inicial: circuito.entradas.map(() => 0), certo: (v) => v.G === 1 && b.a(v) - b.b(v) === 1 && v.A0 === 1,
          erro: (v) => `Agora A = ${b.a(v)} e B = ${b.b(v)}. Todos os bits à esquerda do bit 0 precisam empatar.`, acerto: 'Só o último bit é diferente, e ele desempatou.' }],
    };
  },
  textos: ['Compara dois números sem sinal e ativa exatamente uma de três saídas: A > B, A = B ou A < B.',
    'Ordenar valores, controlar limites e decidir desvios condicionais.',
    'Lê os bits a partir do mais significativo. O primeiro par diferente decide; se nenhum for diferente, há empate.',
    'Uma célula por bit. Cada uma recebe a decisão anterior (maior, menor) e a repassa. No fim, uma NOR indica igualdade: nem maior, nem menor. Clique em um bloco para abri-lo.',
    'O termostato liga o ar-condicionado quando a temperatura medida é maior que a escolhida.',
    'Compare 0111 com 1000. Por que os três bits em 1 de A não o tornam maior?'],
};
return { CELULA_IGUALDADE, CELULA_MAGNITUDE, COMPARADOR_IGUALDADE, COMPARADOR_MAGNITUDE };
})();

// ===== src/componentes/selecao.js =====
modulos['src/componentes/selecao.js'] = (() => {
// Multiplexadores, demultiplexadores, decodificador e codificador.
const { g, bloco, numero } = modulos['src/componentes/ajudas.js'];

const mux = 'Multiplexadores', cod = 'Codificação';
const NEG = { nS: "S'", nS0: "S0'", nS1: "S1'", nD2: "D2'" };

const MUX_2 = {
  id: 'mux-2', menu: 'MUX 2:1', nome: 'Multiplexador 2:1', familia: mux, rotulos: NEG,
  expressao: "Y = S' · D0 + S · D1", expressaoFalada: 'Y é D0 quando S é 0, e D1 quando S é 1',
  circuito: { entradas: ['D0', 'D1', 'S'], saidas: ['Y'], portas: [g('n', 'NOT', ['S'], 'nS'), g('a', 'AND', ['D0', 'nS'], 'p0'), g('b', 'AND', ['D1', 'S'], 'p1'), g('o', 'OR', ['p0', 'p1'], 'Y')] },
  inicial: [1, 0, 0],
  leitura: (v) => `S = ${v.S} seleciona <b>D${v.S}</b>, que vale ${v[`D${v.S}`]}: <b>Y = ${v.Y}</b>. A outra entrada é ignorada.`,
  textos: ['Uma chave seletora digital: escolhe uma de duas entradas de dados e a copia na saída.',
    'Decidir de onde vem um dado. O caminho de dados de um processador é cheio de multiplexadores.',
    'Com S = 0, a AND de cima deixa D0 passar e a de baixo fica em 0. Com S = 1, é o contrário.',
    'Duas ANDs que funcionam como portões, um inversor para o seletor e uma OR que reúne os caminhos.',
    'O botão que alterna o som da TV entre a caixa interna e o fone.',
    'Como usar um MUX 2:1 para construir uma porta NOT? Dica: ligue valores fixos em D0 e D1.'],
  desafio: [{ pedido: 'Faça Y = 1 usando a entrada D1, com D0 = 0.', inicial: [1, 0, 0], certo: (v) => v.Y === 1 && v.S === 1 && v.D0 === 0, dica: 'Selecione D1 com S = 1 e zere D0.', acerto: 'S = 1 abriu o caminho de D1.' }],
};

const MUX_4 = {
  id: 'mux-4', menu: 'MUX 4:1', nome: 'Multiplexador 4:1', familia: mux, rotulos: NEG,
  expressao: 'Y = D[S1 S0]', expressaoFalada: 'Y é a entrada D cujo número está em S1 S0',
  circuito: { entradas: ['D0', 'D1', 'D2', 'D3', 'S1', 'S0'], saidas: ['Y'], portas: [
    g('n1', 'NOT', ['S1'], 'nS1'), g('n0', 'NOT', ['S0'], 'nS0'),
    g('a0', 'AND', ['D0', 'nS1', 'nS0'], 'p0'), g('a1', 'AND', ['D1', 'nS1', 'S0'], 'p1'), g('a2', 'AND', ['D2', 'S1', 'nS0'], 'p2'), g('a3', 'AND', ['D3', 'S1', 'S0'], 'p3'),
    g('o', 'OR', ['p0', 'p1', 'p2', 'p3'], 'Y')] },
  inicial: [0, 0, 1, 0, 1, 0],
  leitura: (v) => { const i = numero(v, ['S1', 'S0']); return `S1 S0 = ${v.S1}${v.S0} seleciona <b>D${i}</b>, que vale ${v[`D${i}`]}: <b>Y = ${v.Y}</b>.`; },
  textos: ['Escolhe uma de quatro entradas. O número da entrada é dado, em binário, por S1 S0.',
    'Escolher entre várias origens, como o resultado de cada operação dentro da ULA.',
    'Cada AND reconhece uma combinação de S1 S0. Só ela deixa o seu dado passar; as outras ficam em 0.',
    'Dois inversores, quatro ANDs de três entradas e uma OR de quatro.',
    'Uma central de câmeras que mostra na tela a câmera de número escolhido.',
    'Quantos bits de seleção são necessários para 16 entradas? E para 100?'],
  desafio: [{ pedido: 'Leve D3 = 1 até a saída, com as outras entradas em 0.', inicial: [0, 0, 0, 0, 0, 0], certo: (v) => v.Y === 1 && v.D3 === 1 && !v.D0 && !v.D1 && !v.D2, dica: 'Três é 11 em binário.', acerto: 'S1 S0 = 11 seleciona D3.' }],
};

const D8 = Array.from({ length: 8 }, (_, i) => `D${i}`);
const casoMux = (i, dado) => [...D8.map((_, k) => (k === i ? dado : 1 - dado)), (i >> 2) & 1, (i >> 1) & 1, i & 1];
const MUX_8 = {
  id: 'mux-8', menu: 'MUX 8:1', nome: 'Multiplexador 8:1', familia: mux, blocosClicaveis: true,
  expressao: 'Y = D[S2 S1 S0]', expressaoFalada: 'Y é a entrada D cujo número está em S2 S1 S0',
  circuito: { entradas: [...D8, 'S1', 'S0', 'S2'], saidas: ['Y'], portas: [
    bloco(MUX_4, 'm0', 'MUX 4:1', 'multiplexador de D0 a D3', { D0: 'D0', D1: 'D1', D2: 'D2', D3: 'D3', S1: 'S1', S0: 'S0' }, { Y: 'Y0' }),
    bloco(MUX_4, 'm1', 'MUX 4:1', 'multiplexador de D4 a D7', { D0: 'D4', D1: 'D5', D2: 'D6', D3: 'D7', S1: 'S1', S0: 'S0' }, { Y: 'Y1' }),
    bloco(MUX_2, 'm2', 'MUX 2:1', 'multiplexador final', { D0: 'Y0', D1: 'Y1', S: 'S2' }, { Y: 'Y' })] },
  grupos: [{ nome: 'D0–D7', fios: D8, bruto: true }, { nome: 'S2 S1 S0', fios: ['S2', 'S1', 'S0'] }, { nome: 'Y', fios: ['Y'], saida: true }],
  casos: [0, 3, 4, 7].map((i) => { const c = casoMux(i, 1); return [...c.slice(0, 8), c[9], c[10], c[8]]; }),
  inicial: [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1],
  leitura: (v) => { const i = numero(v, ['S2', 'S1', 'S0']); return `S2 S1 S0 = ${v.S2}${v.S1}${v.S0} seleciona <b>D${i}</b>, que vale ${v[`D${i}`]}: <b>Y = ${v.Y}</b>.`; },
  textos: ['Escolhe uma de oito entradas com três bits de seleção.',
    'Mostra como ampliar um circuito combinando circuitos menores.',
    'S1 S0 escolhem um dado em cada metade. S2 decide qual metade chega à saída.',
    'Em cascata: dois MUX 4:1 e um MUX 2:1. Clique em um bloco para abri-lo com os valores atuais.',
    'Um seletor de oito sensores que envia um por vez ao mesmo conversor.',
    'Desenhe um MUX 16:1 usando apenas MUX 4:1. Quantos são necessários?'],
  desafio: [{ pedido: 'Selecione D6.', inicial: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], certo: (v) => numero(v, ['S2', 'S1', 'S0']) === 6 && v.Y === 1, erro: (v) => `S2 S1 S0 seleciona D${numero(v, ['S2', 'S1', 'S0'])}. Escreva 6 em binário e mantenha D6 = 1.`, acerto: '6 = 110: S2 = 1 escolhe a metade de baixo, e 10 escolhe a terceira entrada dela.' }],
};

const DEMUX_2 = {
  id: 'demux-2', menu: 'DEMUX 1:2', nome: 'Demultiplexador 1:2', familia: mux, rotulos: NEG,
  expressao: "<span>Y0 = D · S'</span> &nbsp; <span>Y1 = D · S</span>", expressaoFalada: 'Y0 é D e não S; Y1 é D e S',
  circuito: { entradas: ['D', 'S'], saidas: ['Y0', 'Y1'], portas: [g('n', 'NOT', ['S'], 'nS'), g('a', 'AND', ['D', 'nS'], 'Y0'), g('b', 'AND', ['D', 'S'], 'Y1')] },
  inicial: [1, 0],
  leitura: (v) => `S = ${v.S} envia D = ${v.D} para <b>Y${v.S}</b>. A outra saída fica em 0.`,
  textos: ['O inverso do multiplexador: uma entrada de dados e duas saídas. O seletor escolhe o destino.',
    'Entregar um dado ou um comando a um entre vários destinos.',
    'A saída selecionada copia D. A outra fica em 0.',
    'Duas ANDs e um inversor.',
    'O desvio de trilhos: o trem é o mesmo, e a alavanca escolhe a linha.',
    'Com D = 0, dá para saber qual saída está selecionada olhando só para Y0 e Y1?'],
  desafio: [{ pedido: 'Faça o dado sair por Y1.', inicial: [0, 0], certo: (v) => v.Y1 === 1, dica: 'É preciso haver dado (D = 1) e o destino certo.', acerto: 'S = 1 abriu o caminho de Y1.' }],
};
const DEMUX_4 = {
  id: 'demux-4', menu: 'DEMUX 1:4', nome: 'Demultiplexador 1:4', familia: mux, rotulos: NEG,
  expressao: 'Y[S1 S0] = D', expressaoFalada: 'A saída de número S1 S0 recebe D',
  circuito: { entradas: ['D', 'S1', 'S0'], saidas: ['Y0', 'Y1', 'Y2', 'Y3'], portas: [
    g('n1', 'NOT', ['S1'], 'nS1'), g('n0', 'NOT', ['S0'], 'nS0'),
    g('a0', 'AND', ['D', 'nS1', 'nS0'], 'Y0'), g('a1', 'AND', ['D', 'nS1', 'S0'], 'Y1'), g('a2', 'AND', ['D', 'S1', 'nS0'], 'Y2'), g('a3', 'AND', ['D', 'S1', 'S0'], 'Y3')] },
  inicial: [1, 1, 0],
  leitura: (v) => `S1 S0 = ${v.S1}${v.S0} envia D = ${v.D} para <b>Y${numero(v, ['S1', 'S0'])}</b>. As outras saídas ficam em 0.`,
  textos: ['Uma entrada de dados e quatro saídas. S1 S0 escolhem qual delas recebe o dado.',
    'Distribuir um sinal, como o comando de escrita que deve chegar a um só registrador.',
    'Cada AND reconhece uma combinação de S1 S0 e só ela deixa D passar.',
    'Dois inversores e quatro ANDs de três entradas.',
    'O carteiro: a carta é o dado, e o endereço escolhe a caixa.',
    'Fixe D = 1 e compare com o decodificador 2:4. O que você nota?'],
  desafio: [{ pedido: 'Entregue o dado em Y3.', inicial: [1, 0, 0], certo: (v) => v.Y3 === 1, dica: 'Três é 11 em binário, e D precisa ser 1.', acerto: 'S1 S0 = 11 leva a Y3.' }],
};

const DECODIFICADOR = {
  id: 'decodificador', menu: 'Decodificador 2:4', nome: 'Decodificador 2:4', familia: cod, rotulos: { nA1: "A1'", nA0: "A0'" },
  expressao: 'Y[A1 A0] = 1', expressaoFalada: 'A saída de número A1 A0 vale 1',
  circuito: { entradas: ['A1', 'A0'], saidas: ['Y0', 'Y1', 'Y2', 'Y3'], portas: [
    g('n1', 'NOT', ['A1'], 'nA1'), g('n0', 'NOT', ['A0'], 'nA0'),
    g('a0', 'AND', ['nA1', 'nA0'], 'Y0'), g('a1', 'AND', ['nA1', 'A0'], 'Y1'), g('a2', 'AND', ['A1', 'nA0'], 'Y2'), g('a3', 'AND', ['A1', 'A0'], 'Y3')] },
  inicial: [1, 0],
  leitura: (v) => `O código ${v.A1}${v.A0} é o número ${numero(v, ['A1', 'A0'])}: só <b>Y${numero(v, ['A1', 'A0'])}</b> fica em 1.`,
  textos: ['Recebe um número em binário e ativa a saída que tem esse número.',
    'Escolher uma posição de memória, um registrador ou um dispositivo a partir do seu endereço.',
    'Cada AND reconhece um dos quatro códigos. Sempre há exatamente uma saída em 1.',
    'Dois inversores e quatro ANDs de duas entradas.',
    'O painel do elevador: o andar chega em binário, e uma só lâmpada acende.',
    'Uma memória de 16 posições precisa de um decodificador com quantas entradas e quantas saídas?'],
  desafio: [
    { pedido: 'Ative Y1.', inicial: [1, 1], certo: (v) => v.Y1 === 1, dica: 'Escreva 1 com dois bits.', acerto: '01 é o número 1.' },
    { pedido: 'Ative Y2.', inicial: [0, 1], certo: (v) => v.Y2 === 1, dica: 'Escreva 2 com dois bits.', acerto: '10 é o número 2.' }],
};
const CODIFICADOR = {
  id: 'codificador', menu: 'Codificador 4:2', nome: 'Codificador 4:2 com prioridade', familia: cod, rotulos: NEG,
  expressao: "<span>Y1 = D3 + D2</span> &nbsp; <span>Y0 = D3 + D2'·D1</span>", expressaoFalada: 'Y1 Y0 é o número da maior entrada ativa',
  circuito: { entradas: ['D3', 'D2', 'D1', 'D0'], saidas: ['Y1', 'Y0', 'V'], portas: [
    g('o1', 'OR', ['D3', 'D2'], 'Y1'), g('n', 'NOT', ['D2'], 'nD2'), g('a', 'AND', ['nD2', 'D1'], 'p'), g('o0', 'OR', ['D3', 'p'], 'Y0'), g('v', 'OR', ['D3', 'D2', 'D1', 'D0'], 'V')] },
  inicial: [0, 1, 0, 0],
  leitura: (v) => { const ativas = [3, 2, 1, 0].filter((i) => v[`D${i}`]);
    return !ativas.length ? 'Nenhuma entrada ativa: <b>V = 0</b> avisa que o código 00 não vale.'
      : `${ativas.length > 1 ? `Há ${ativas.length} entradas ativas; vence a de maior número, ` : 'A entrada ativa é '}<b>D${ativas[0]}</b>: código <b>${v.Y1}${v.Y0}</b>.`; },
  textos: ['O caminho contrário do decodificador: indica, em binário, o número da entrada ativa.',
    'Transformar teclas, botões ou pedidos de interrupção em um código numérico.',
    'Se várias entradas estão ativas, vale a de maior número. A saída V (válido) indica se há alguma.',
    'Três ORs, uma AND e um inversor. O inversor em D2 impede que D1 interfira quando D2 já venceu.',
    'Em um teclado numérico, apertar o 3 e o 1 juntos registra o 3.',
    'Sem a prioridade, com Y0 = D3 + D1, que código sairia com D2 e D1 ativos? Ele faria sentido?'],
  desafio: [
    { pedido: 'Obtenha o código 01.', inicial: [0, 0, 0, 0], certo: (v) => v.Y1 === 0 && v.Y0 === 1, dica: 'Ative D1 sem ativar nenhuma de número maior.', acerto: 'D1 é a maior entrada ativa.' },
    { pedido: 'Faça V = 1 com código 00.', inicial: [0, 0, 1, 0], certo: (v) => v.V === 1 && !v.Y1 && !v.Y0, dica: 'O código 00 é o da entrada D0.', acerto: 'Só D0 está ativa. Sem V, seria impossível distinguir de “nenhuma”.' }],
};
return { MUX_2, MUX_4, MUX_8, DEMUX_2, DEMUX_4, DECODIFICADOR, CODIFICADOR };
})();

// ===== src/componentes/prontos.js =====
modulos['src/componentes/prontos.js'] = (() => {
// Circuitos personalizados já montados: ponto de partida para o futuro construtor.
const { g } = modulos['src/componentes/ajudas.js'];
const { dispor } = modulos['src/ui/disposicao.js'];

const familia = 'Circuitos prontos';

const XOR_COM_NAND = {
  id: 'xor-com-nand', menu: 'XOR só com NAND', nome: 'XOR construída só com NANDs', familia,
  expressao: 'S = A ⊕ B', expressaoFalada: 'S é igual a A ou exclusivo B',
  circuito: { entradas: ['A', 'B'], saidas: ['S'], portas: [g('n1', 'NAND', ['A', 'B'], 'm'), g('n2', 'NAND', ['A', 'm'], 'p'), g('n3', 'NAND', ['m', 'B'], 'q'), g('n4', 'NAND', ['p', 'q'], 'S')] },
  textos: ['Quatro portas NAND que, juntas, se comportam como uma XOR.',
    'Mostrar, na prática, que a NAND é universal.',
    'A primeira NAND só dá 0 quando A = B = 1. Ela bloqueia esse caso, e as outras três completam a função.',
    'Quatro NANDs de duas entradas, em três níveis.',
    'Placas antigas usavam um único chip com quatro NANDs para fazer uma XOR sem comprar outro componente.',
    'Escreva a tabela-verdade dos três fios internos e confira com as cores do desenho.'],
  desafio: [{ pedido: 'Encontre uma entrada em que as duas NANDs do meio dão 1.', inicial: [1, 0], certo: (v) => v.p === 1 && v.q === 1, dica: 'Se as duas do meio dão 1, a última NAND dá 0.', acerto: 'Isso ocorre quando A = B, e por isso S = 0.' }],
};
const MAIORIA = {
  id: 'maioria', menu: 'Votação por maioria', nome: 'Votação por maioria', familia,
  expressao: 'S = A·B + A·C + B·C', expressaoFalada: 'S é 1 quando pelo menos duas entradas são 1',
  circuito: { entradas: ['A', 'B', 'C'], saidas: ['S'], portas: [g('a1', 'AND', ['A', 'B'], 'p'), g('a2', 'AND', ['A', 'C'], 'q'), g('a3', 'AND', ['B', 'C'], 'r'), g('o', 'OR', ['p', 'q', 'r'], 'S')] },
  leitura: (v) => { const n = v.A + v.B + v.C; return `${n} ${n === 1 ? 'voto' : 'votos'} em 3: <b>${v.S ? 'aprovado' : 'rejeitado'}</b>, S = <b>${v.S}</b>.`; },
  textos: ['Três votos entram; a saída segue a maioria.',
    'Sistemas com redundância: se um dos três computadores falhar, os outros dois vencem a votação.',
    'Cada AND verifica se um par votou 1. Basta um par para aprovar.',
    'Três ANDs, uma para cada par, e uma OR.',
    'Aviões comparam três sensores e descartam o que discorda.',
    'Compare com o Cout do somador completo. O que as duas funções têm em comum?'],
  desafio: [{ pedido: 'Aprove com o voto contrário de B.', inicial: [0, 1, 0], certo: (v) => v.S === 1 && v.B === 0, dica: 'Os outros dois precisam votar 1.', acerto: 'A e C formaram maioria.' }],
};
const ALARME = {
  id: 'alarme', menu: 'Alarme residencial', nome: 'Alarme residencial', familia, rotulos: { L: 'Ligado', O: 'Porta', J: 'Janela', S: 'Sirene' },
  expressao: 'Sirene = Ligado · (Porta + Janela)', expressaoFalada: 'Sirene é ligado e porta ou janela',
  circuito: { entradas: ['L', 'O', 'J'], saidas: ['S'], portas: [g('o', 'OR', ['O', 'J'], 'x'), g('a', 'AND', ['L', 'x'], 'S')] },
  leitura: (v) => (!v.L ? 'Alarme desligado: a <b>sirene fica em 0</b> mesmo com algo aberto.' : v.S ? `Alarme ligado e ${v.O && v.J ? 'porta e janela abertas' : v.O ? 'porta aberta' : 'janela aberta'}: <b>sirene em 1</b>.` : 'Alarme ligado, tudo fechado: <b>sirene em 0</b>.'),
  textos: ['Um circuito que traduz uma frase em portas: “tocar se estiver ligado e a porta ou a janela abrir”.',
    'Treinar a passagem do problema para a expressão e da expressão para o circuito.',
    'A OR detecta qualquer abertura. A AND só deixa passar se o alarme estiver ligado.',
    'Uma OR e uma AND.',
    'Sensores magnéticos dão 1 quando a porta ou a janela se afasta do batente.',
    'Acrescente um botão de pânico que toca a sirene mesmo com o alarme desligado. Como fica a expressão?'],
  desafio: [{ pedido: 'Toque a sirene só com a janela aberta.', inicial: [0, 1, 0], certo: (v) => v.S === 1 && v.J === 1 && v.O === 0, dica: 'Feche a porta, abra a janela e ligue o alarme.', acerto: 'A OR percebeu a janela, e a AND liberou o sinal.' }],
};

// ---------- display de 7 segmentos ----------
const ROTULOS_DISPLAY = { a: 'a, d', nA1: "A1'" };
const CIRCUITO_DISPLAY = { entradas: ['A1', 'A0'], saidas: ['a', 'c', 'e', 'f', 'g'], portas: [
  g('n1', 'NOT', ['A1'], 'nA1'), g('n0', 'NOT', ['A0'], 'e'),
  g('oa', 'OR', ['A1', 'e'], 'a'), g('oc', 'OR', ['nA1', 'A0'], 'c'), g('af', 'AND', ['nA1', 'e'], 'f'), g('bg', 'BUFFER', ['A1'], 'g')] };

// Segmento: [letra, fio que o acende, horizontal?, centro x, centro y]. O b não tem fio: fica sempre aceso.
const SEGMENTOS = [['a', 'a', 1, 45, 0], ['b', null, 0, 90, 45], ['c', 'c', 0, 90, 135], ['d', 'a', 1, 45, 180], ['e', 'e', 0, 0, 135], ['f', 'f', 0, 0, 45], ['g', 'g', 1, 45, 90]];
function desenhoDisplay(estreito) {
  const d = dispor(CIRCUITO_DISPLAY, estreito, ROTULOS_DISPLAY), [x, y, l, h] = d.caixa;
  const [ox, oy] = [x + l + 22, y + h / 2 - 90];
  const partes = SEGMENTOS.map(([letra, fio, deitado, cx, cy]) => `<g class="segmento" ${fio ? `data-net="${fio}"` : 'data-v="1"'} transform="translate(${ox + cx} ${oy + cy})">
    <path d="M-36 0L-27-9H27L36 0L27 9H-27Z"${deitado ? '' : ' transform="rotate(90)"'}/><text y="5">${letra}</text></g>`);
  d.fixos = `<rect class="moldura-display" x="${ox - 28}" y="${oy - 28}" width="146" height="236" rx="10"/>${partes.join('')}`;
  d.caixa = [x, Math.min(y, oy - 34), l + 146, Math.max(h, 248)];
  return d;
}
const DISPLAY = {
  id: 'display', menu: 'Display de 7 segmentos', nome: 'Display de 7 segmentos', familia, rotulos: ROTULOS_DISPLAY,
  expressao: "<span>a = d = A1 + A0'</span> &nbsp; <span>f = A1'·A0'</span>", expressaoFalada: 'Segmentos a e d acendem com A1 ou A0 negado; f acende com A1 negado e A0 negado',
  circuito: CIRCUITO_DISPLAY, desenho: desenhoDisplay, inicial: [1, 0],
  leitura: (v) => { const acesos = SEGMENTOS.filter(([, fio]) => !fio || v[fio]).map(([letra]) => letra);
    return `O código ${v.A1}${v.A0} mostra o andar <b>${v.A1 * 2 + v.A0}</b>. Segmentos acesos: <b>${acesos.join(', ')}</b>.`; },
  textos: ['Converte um número binário de 2 bits nos segmentos que formam o algarismo. Aqui, mostra os andares 0 a 3 de um elevador.',
    'Mostrar números para pessoas: relógios, micro-ondas, balanças, multímetros e painéis de elevador.',
    'Cada segmento é um LED com a sua própria função lógica. O e, por exemplo, só acende nos números pares: e = A0\'.',
    'Dois inversores, duas ORs, uma AND e um buffer. Os segmentos a e d acendem sempre juntos e usam o mesmo fio. O b aparece nos quatro algarismos, então fica ligado direto, sem porta. No circuito real, cada LED leva um resistor em série.',
    'Para mostrar de 0 a 9 usam-se 4 bits e um chip pronto, como o 7447 ou o CD4511, que faz esse mesmo trabalho.',
    'Escreva a tabela-verdade do segmento c e chegue à expressão c = A1\' + A0.'],
  desafio: [
    { pedido: 'Mostre o algarismo 3.', inicial: [0, 0], certo: (v) => v.A1 === 1 && v.A0 === 1, dica: 'Escreva 3 em binário, com dois bits.', acerto: '11 é 3: acendem a, b, c, d e g.' },
    { pedido: 'Encontre o único algarismo que apaga o segmento c.', inicial: [1, 1], certo: (v) => v.c === 0, dica: 'O c é o segmento de baixo, à direita.', acerto: 'Só o 2 não usa o segmento c.' }],
};

// ---------- bit de paridade ----------
const PARIDADE = {
  id: 'paridade', menu: 'Bit de paridade', nome: 'Detector de erro por paridade', familia, rotulos: { N: 'Ruído', r: 'D0 recebido', E: 'Erro' },
  expressao: '<span>P = D2 ⊕ D1 ⊕ D0</span>', expressaoFalada: 'P é o ou exclusivo de D2, D1 e D0',
  circuito: { entradas: ['D2', 'D1', 'D0', 'N'], saidas: ['P', 'E'], portas: [
    g('gera', 'XOR', ['D2', 'D1', 'D0'], 'P'), g('linha', 'XOR', ['D0', 'N'], 'r'), g('confere', 'XOR', ['P', 'D2', 'D1', 'r'], 'E')] },
  inicial: [1, 0, 1, 0],
  leitura: (v) => { const uns = v.D2 + v.D1 + v.D0;
    return `O dado ${v.D2}${v.D1}${v.D0} tem ${uns} ${uns === 1 ? 'bit' : 'bits'} em 1, então <b>P = ${v.P}</b> e o total enviado é par. `
      + (v.N ? `O ruído trocou D0, e chegou ${v.D2}${v.D1}${v.r}: total ímpar, <b>Erro = 1</b>.` : `Chegou ${v.D2}${v.D1}${v.r}, sem alteração: <b>Erro = 0</b>.`); },
  textos: ['Acrescenta aos dados um bit extra, P, para que a quantidade de bits em 1 seja sempre par. Quem recebe confere a conta.',
    'Descobrir que um dado foi alterado no caminho, por interferência ou mau contato.',
    'Uma XOR de várias entradas dá 1 quando a quantidade de entradas em 1 é ímpar. O transmissor calcula P; o receptor refaz a conta com o que chegou, incluindo P. Se der 1, houve erro.',
    'Uma XOR gera P e outra confere. A XOR do ruído não existe no aparelho: ela simula a interferência, invertendo D0 quando Ruído = 1.',
    'A comunicação serial (UART), usada para ligar placas e sensores, permite enviar um bit de paridade junto com cada caractere.',
    'Se dois bits forem trocados ao mesmo tempo, a paridade percebe o erro? Por quê?'],
  desafio: [
    { pedido: 'Envie um dado que precise de P = 1, sem ruído.', inicial: [1, 1, 0, 0], certo: (v) => v.P === 1 && v.N === 0, dica: 'P vale 1 quando o dado tem 1 ou 3 bits em 1. Deixe Ruído em 0.', acerto: 'Com P, a quantidade total de bits em 1 ficou par.' },
    { pedido: 'Provoque um erro de transmissão com o dado 000.', inicial: [0, 0, 0, 0], certo: (v) => v.E === 1 && !v.D2 && !v.D1 && !v.D0, dica: 'Ligue o ruído sem mexer no dado.', acerto: 'Chegou 001 com P = 0: um só bit em 1, total ímpar.' }],
};
return { XOR_COM_NAND, MAIORIA, ALARME, DISPLAY, PARIDADE };
})();

// ===== src/componentes/catalogo.js =====
modulos['src/componentes/catalogo.js'] = (() => {
// Catálogo dos circuitos combinacionais. Componente novo: crie a ficha e
// inclua-a aqui; menu, tabela, desenho e testes a encontram sozinhos.
const { PORTAS_LOGICAS } = modulos['src/componentes/portas.js'];
const { MEIO_SOMADOR, SOMADOR_COMPLETO, SOMADOR_4, SOMADOR_8, SUBTRATOR_4, INCREMENTO_4 } = modulos['src/componentes/aritmetica.js'];
const { COMPARADOR_IGUALDADE, COMPARADOR_MAGNITUDE, CELULA_IGUALDADE, CELULA_MAGNITUDE } = modulos['src/componentes/comparadores.js'];
const { MUX_2, MUX_4, MUX_8, DEMUX_2, DEMUX_4, DECODIFICADOR, CODIFICADOR } = modulos['src/componentes/selecao.js'];
const { XOR_COM_NAND, MAIORIA, ALARME, DISPLAY, PARIDADE } = modulos['src/componentes/prontos.js'];

const CATALOGO = [...PORTAS_LOGICAS, MEIO_SOMADOR, SOMADOR_COMPLETO, SOMADOR_4, SOMADOR_8, SUBTRATOR_4, INCREMENTO_4,
  COMPARADOR_IGUALDADE, COMPARADOR_MAGNITUDE, CELULA_IGUALDADE, CELULA_MAGNITUDE,
  MUX_2, MUX_4, MUX_8, DEMUX_2, DEMUX_4, DECODIFICADOR, CODIFICADOR, XOR_COM_NAND, MAIORIA, ALARME, DISPLAY, PARIDADE];

const prontas = new Map();
/** Ficha pronta para uso. Fichas com várias larguras são criadas para `bits`. */
function fichaDe(id, bits) {
  const base = CATALOGO.find((f) => f.id === id);
  if (!base?.larguras) return base;
  const n = base.larguras.includes(bits) ? bits : base.larguraInicial;
  const chave = `${id}/${n}`;
  if (!prontas.has(chave)) prontas.set(chave, { ...base, ...base.criar(n), bits: n });
  return prontas.get(chave);
}
return { CATALOGO, fichaDe };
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

// ===== src/combinacionais/explicacao.js =====
modulos['src/combinacionais/explicacao.js'] = (() => {
// Frases geradas a partir do resultado da simulação, nunca escritas por caso.
const listar = (ids) => (ids.length > 1 ? `${ids.slice(0, -1).join(', ')} e ${ids.at(-1)}` : ids[0]);

function explicarPorta(ficha, valores) {
  if (ficha.leitura) return ficha.leitura(valores);
  const { entradas, saidas } = ficha.circuito, nome = (f) => ficha.rotulos?.[f] ?? f;
  const lista = (fios) => listar(fios.map((f) => `<b>${nome(f)} = ${valores[f]}</b>`));
  return `Com ${lista(entradas)}, ${saidas.length > 1 ? 'as saídas são' : 'a saída é'} ${lista(saidas)}.`;
}

function explicarCmos(cmos, { transistores, saida, internas = [] }, rotulos = {}) {
  const v = cmos.valores[saida];
  if (cmos.curtos.length) return `Curto-circuito: ${saida} está ligada ao VDD e ao GND ao mesmo tempo.`;
  if (v === 'Z') return `${saida} está flutuando: nenhum caminho fechado chega até ela.`;
  const vias = (v === 1 ? cmos.ateVDD : cmos.ateGND).map((c) => `<b>${c.join('–')}</b>`);
  // Só interessam os transistores do estágio de saída: os inversores internos têm outro papel.
  const deDentro = new Set(internas.flatMap((f) => transistores.filter((t) => t.a === f || t.b === f).map((t) => t.id)));
  let cresceu = true;
  while (cresceu) { // inclui os transistores em série com os de cada estágio interno
    cresceu = false;
    const fios = new Set(transistores.filter((t) => deDentro.has(t.id)).flatMap((t) => [t.a, t.b]).filter((f) => f !== 'VDD' && f !== 'GND'));
    for (const t of transistores) if (!deDentro.has(t.id) && (fios.has(t.a) || fios.has(t.b))) { deDentro.add(t.id); cresceu = true; }
  }
  const cortados = transistores.filter((t) => !deDentro.has(t.id) && t.tipo === (v === 1 ? 'N' : 'P') && cmos.estados[t.id] === false).map((t) => t.id);
  const antes = internas.length ? `Dentro do circuito, ${listar(internas.map((f) => `<b>${rotulos[f] ?? f} = ${cmos.valores[f]}</b>`))}. ` : '';
  return `${antes}${vias.length > 1 ? 'Caminhos fechados' : 'Caminho fechado'} por ${listar(vias)}: a saída está ligada ao <b>${v === 1 ? 'VDD' : 'GND'}</b>, então <b>${saida} = ${v}</b>. `
    + `O caminho até o ${v === 1 ? 'GND' : 'VDD'} está interrompido em ${listar(cortados)}.`;
}
return { explicarPorta, explicarCmos };
})();

// ===== src/combinacionais/tabela.js =====
modulos['src/combinacionais/tabela.js'] = (() => {
// Tabela-verdade em HTML. Até 6 entradas, completa; acima disso, a situação
// atual e casos escolhidos, com os fios agrupados em números.
const { simular, tabelaVerdade } = modulos['src/nucleo/netlist.js'];
const { resolverChaves } = modulos['src/nucleo/chaves.js'];

const LIMITE = 6;
const tabelaCompleta = (ficha) => ficha.circuito.entradas.length <= LIMITE;

const th = (t, div) => `<th scope="col"${div ? ' class="div"' : ''}>${t}</th>`;

function htmlTabela(ficha, interna, entradasAtuais) {
  return tabelaCompleta(ficha) ? completa(ficha, interna) : porCasos(ficha, entradasAtuais);
}

function completa({ circuito, cmos, rotulos = {} }, interna) {
  const nome = (f) => (rotulos[f] ?? f).replace('<', '&lt;').replace('>', '&gt;');
  const transistores = interna && cmos.transistores.length <= 4 ? cmos.transistores : [];
  const internas = interna ? cmos.internas ?? [] : [];
  const linhas = tabelaVerdade(circuito).map(({ entradas, saidas }, i) => {
    const r = interna ? resolverChaves(cmos, entradas) : null;
    const bits = circuito.entradas.map((e) => entradas[e]);
    const fala = circuito.entradas.map((e) => `${nome(e)}=${entradas[e]}`).join(', ');
    return `<tr data-bits="${bits.join('')}">${bits.map((b, j) => `<td>${j ? b : `<button aria-label="Usar a linha ${i + 1}: ${fala}">${b}</button>`}</td>`).join('')}`
      + transistores.map((t, j) => `<td class="chave${j ? '' : ' div'}${r.estados[t.id] ? ' ligada' : ''}">${r.estados[t.id] ? 'conduz' : 'corta'}</td>`).join('')
      + internas.map((f, j) => `<td class="${j ? '' : 'div'}">${r.valores[f]}</td>`).join('')
      + circuito.saidas.map((s, j) => `<td class="${j ? '' : 'div'}">${saidas[s]}</td>`).join('') + '</tr>';
  });
  return `<thead><tr>${circuito.entradas.map((e) => th(nome(e))).join('')}${transistores.map((t, j) => th(t.id, !j)).join('')}${internas.map((f, j) => th(nome(f), !j)).join('')}${circuito.saidas.map((s, j) => th(nome(s), !j)).join('')}</tr></thead><tbody>${linhas.join('')}</tbody>`;
}

function porCasos({ circuito, grupos, casos }, atuais) {
  const linha = (bits, atual) => {
    const { valores } = simular(circuito, Object.fromEntries(circuito.entradas.map((e, i) => [e, bits[i]])));
    const celulas = grupos.map((gr, i) => {
      const palavra = gr.fios.map((f) => valores[f]).join('');
      const texto = gr.decimal ? parseInt(palavra, 2) : palavra + (gr.fios.length > 1 && !gr.bruto ? `<small>${parseInt(palavra, 2)}</small>` : '');
      return `<td${gr.saida && !grupos[i - 1].saida ? ' class="div"' : ''}>${i ? texto : `<button aria-label="${atual ? 'Situação atual' : 'Testar este caso'}">${texto}</button>`}</td>`;
    });
    return `<tr data-bits="${bits.join('')}">${celulas.join('')}</tr>`;
  };
  const chave = atuais.join('');
  return `<thead><tr>${grupos.map((gr, i) => th(gr.nome, gr.saida && !grupos[i - 1].saida)).join('')}</tr></thead><tbody>${linha(atuais, true)}`
    + `<tr class="separador"><td colspan="${grupos.length}">Casos para testar</td></tr>${casos.filter((c) => c.join('') !== chave).map((c) => linha(c)).join('')}</tbody>`;
}
return { tabelaCompleta, htmlTabela };
})();

// ===== src/ui/zoom.js =====
modulos['src/ui/zoom.js'] = (() => {
// Zoom das imagens: controle com slider e, no circuito, arraste, pinça,
// Ctrl + roda do mouse e teclas. 100% = imagem ajustada ao quadro.
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/** Monta − slider + 100% em `caixa`. `aoMudar(fator)` é chamado a cada mudança. */
function controleDeZoom(caixa, { nome, min = 50, max = 300, aoMudar }) {
  caixa.classList.add('zoom');
  caixa.setAttribute('role', 'group');
  caixa.setAttribute('aria-label', `Zoom: ${nome}`);
  caixa.innerHTML = `<span aria-hidden="true">Zoom</span><button data-z="-" aria-label="Diminuir ${nome}" title="Diminuir">−</button>
    <input type="range" min="${min}" max="${max}" step="5" value="100" aria-label="Tamanho: ${nome}">
    <button data-z="+" aria-label="Aumentar ${nome}" title="Aumentar">+</button>
    <button data-z="0" class="zoom-valor" title="Voltar ao tamanho ajustado"></button>`;
  const faixa = caixa.querySelector('input'), [menos, mais, valor] = caixa.querySelectorAll('button');
  const c = {
    fator: 1,
    definir(porcento, ponto) {
      const p = limitar(Math.round(porcento), min, max);
      c.fator = p / 100;
      faixa.value = p;
      faixa.setAttribute('aria-valuetext', `${p}%`);
      faixa.style.setProperty('--cheio', `${((p - min) / (max - min)) * 100}%`);
      valor.textContent = `${p}%`;
      valor.setAttribute('aria-label', `${p}%. Voltar ao tamanho ajustado`);
      menos.disabled = p === min; mais.disabled = p === max;
      aoMudar(c.fator, ponto);
    },
    passo: (sinal) => c.definir((Math.round(c.fator * 4) + sinal) * 25), // de 25 em 25
  };
  faixa.oninput = () => c.definir(Number(faixa.value));
  menos.onclick = () => c.passo(-1);
  mais.onclick = () => c.passo(1);
  valor.onclick = () => c.definir(100);
  return c;
}

/** Zoom do circuito. O quadro vira uma janela com rolagem sobre o desenho ampliado. */
function zoomDoCircuito(quadro, caixa) {
  let chaveAtual;
  const controle = controleDeZoom(caixa, { nome: 'circuito', aoMudar(fator, ponto) {
    const svg = quadro.firstElementChild, q = quadro.getBoundingClientRect();
    // o ponto sob o cursor (ou o centro) continua no mesmo lugar
    const alvo = ponto ?? { x: q.left + q.width / 2, y: q.top + q.height / 2 };
    const a = svg?.getBoundingClientRect();
    quadro.style.setProperty('--zoom', fator);
    quadro.classList.toggle('ampliado', fator > 1);
    if (fator > 1) quadro.tabIndex = 0; else quadro.removeAttribute('tabindex'); // setas rolam a imagem
    if (!a?.width) return;
    const d = svg.getBoundingClientRect(), centro = quadro.getBoundingClientRect();
    if (!ponto) alvo.y = q.top + q.height / 2;
    quadro.scrollLeft += d.left + ((alvo.x - a.left) / a.width) * d.width - alvo.x;
    quadro.scrollTop += d.top + ((alvo.y - a.top) / a.height) * d.height - (ponto ? alvo.y : centro.top + centro.height / 2);
  } });

  quadro.addEventListener('wheel', (e) => { // no touchpad, a pinça chega como Ctrl + roda
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    controle.definir(controle.fator * 100 * Math.exp(-limitar(e.deltaY, -50, 50) * 0.006), { x: e.clientX, y: e.clientY });
  }, { passive: false });

  let pinca = null;
  const medir = ([a, b]) => ({ d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
  quadro.addEventListener('touchstart', (e) => { if (e.touches.length === 2) pinca = { inicio: medir(e.touches).d, fator: controle.fator }; }, { passive: true });
  quadro.addEventListener('touchmove', (e) => {
    if (!pinca || e.touches.length !== 2) return;
    e.preventDefault();
    const m = medir(e.touches);
    controle.definir(pinca.fator * 100 * (m.d / pinca.inicio), m);
  }, { passive: false });
  for (const fim of ['touchend', 'touchcancel']) quadro.addEventListener(fim, () => { pinca = null; });

  // arrastar com o mouse; um clique sem movimento continua acionando as entradas
  let arraste = null, arrastou = false;
  quadro.addEventListener('pointerdown', (e) => {
    arrastou = false;
    if (e.pointerType === 'mouse' && e.button === 0 && controle.fator > 1) arraste = { x: e.clientX, y: e.clientY, l: quadro.scrollLeft, t: quadro.scrollTop };
  });
  window.addEventListener('pointermove', (e) => {
    if (!arraste) return;
    const dx = e.clientX - arraste.x, dy = e.clientY - arraste.y;
    if (!arrastou && Math.hypot(dx, dy) < 5) return;
    arrastou = true;
    quadro.classList.add('arrastando');
    quadro.scrollLeft = arraste.l - dx; quadro.scrollTop = arraste.t - dy;
  });
  for (const fim of ['pointerup', 'pointercancel']) window.addEventListener(fim, () => { arraste = null; quadro.classList.remove('arrastando'); });
  quadro.addEventListener('click', (e) => { if (arrastou) { e.stopPropagation(); arrastou = false; } }, true);

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('select, input, textarea')) return;
    if (e.key === '+' || e.key === '=') controle.passo(1);
    else if (e.key === '-') controle.passo(-1);
    else if (e.key === '0') controle.definir(100);
  });
  controle.definir(100);
  return {
    /** Informa o desenho novo. Outro componente (`chave`) volta a 100%. */
    desenho([, , largura, altura], chave) {
      quadro.style.setProperty('--larg', largura);
      quadro.style.setProperty('--alt', altura);
      if (chave !== chaveAtual) { chaveAtual = chave; controle.definir(100); }
    },
  };
}
return { controleDeZoom, zoomDoCircuito };
})();

// ===== src/aprender/trilha.js =====
modulos['src/aprender/trilha.js'] = (() => {
// Trilha "Aprenda experimentando": missões em ordem crescente de dificuldade.
// Missão de laboratório: abre `pagina`/`ficha` e usa a tarefa `etapa` do desafio
// que já existe na ficha. `erro(v, sessao)` explica a tentativa atual.
// Missão com pagina 'aprender' é uma atividade desta própria página.
const n4 = (v, b) => [3, 2, 1, 0].reduce((s, i) => s * 2 + v[`${b}${i}`], 0);

const NIVEIS = [
  { nome: 'Decidir', texto: 'Portas lógicas: a resposta depende só das entradas.', missoes: [
    { id: 'and', titulo: 'Ligar a AND', resumo: 'Descubra a combinação que ativa a porta.', pagina: 'combinacionais', ficha: 'and', etapa: 0,
      erro: (v) => `Com A = ${v.A} e B = ${v.B}, S = ${v.S}. A AND só responde 1 quando nenhuma entrada está em 0.` },
    { id: 'nand', titulo: 'Olhar dentro da porta', resumo: 'Corte os dois transistores N de uma NAND.', pagina: 'combinacionais', ficha: 'nand', visao: 'transistores', etapa: 2 },
    { id: 'montar-xor', titulo: 'Montar uma XOR', resumo: 'Construa uma porta usando outras três.', pagina: 'aprender' }] },
  { nome: 'Calcular e escolher', texto: 'Portas reunidas somam números e selecionam caminhos.', missoes: [
    { id: 'somador', titulo: 'Somar três bits', resumo: 'Faça um somador completo chegar a 3.', pagina: 'combinacionais', ficha: 'somador-completo', etapa: 0,
      erro: (v) => `${v.A} + ${v.B} + ${v.Cin} = ${v.A + v.B + v.Cin}. O vem-um (Cin) também entra na conta.` },
    { id: 'overflow', titulo: 'Estourar a conta', resumo: 'Some dois números e provoque overflow.', pagina: 'combinacionais', ficha: 'somador-4', etapa: 3,
      erro: (v) => (v.V ? 'Houve overflow, mas também vai-um. Tente com dois números positivos: A3 = 0 e B3 = 0.' : `${n4(v, 'A')} + ${n4(v, 'B')}${v.Cin ? ' + 1' : ''}: V = 0. Com sinal, 4 bits vão só até +7. Some dois positivos que passem disso.`) },
    { id: 'decodificador', titulo: 'Chamar uma saída', resumo: 'Use um número para ligar uma única linha.', pagina: 'combinacionais', ficha: 'decodificador', etapa: 1,
      erro: (v) => `A1 A0 = ${v.A1}${v.A0} liga Y${v.A1 * 2 + v.A0}. Escreva 2 em binário.` }] },
  { nome: 'Lembrar', texto: 'Com realimentação, o circuito guarda o que aconteceu.', missoes: [
    { id: 'latch', titulo: 'Guardar um bit', resumo: 'Grave 1 em um latch e solte a entrada.', pagina: 'sequenciais', ficha: 'latch-sr-nor', etapa: 0,
      erro: (v) => (v.S && v.R ? 'S e R em 1 ao mesmo tempo é erro lógico. Use só S.' : v.S ? 'Q já é 1, mas S ainda está em 1. Volte S a 0 e veja se o bit fica.' : v.R ? 'R grava 0. Para gravar 1, use S.' : 'Nada foi gravado ainda: quem grava 1 é S.') },
    { id: 'flip-flop', titulo: 'Esperar o clock', resumo: 'Armazene 1 em um flip-flop D.', pagina: 'sequenciais', ficha: 'ff-d', etapa: 0,
      erro: (v) => (!v.D ? 'D está em 0: é o 0 que seria guardado. Mude D para 1.' : v.CK ? 'O clock já estava em 1 quando D mudou. O flip-flop só olha D na subida: volte CK a 0 e suba de novo.' : 'D está pronto. Falta a borda de subida do clock.') },
    { id: 'nivel-borda', titulo: 'Latch ou flip-flop?', resumo: 'Descubra o que um percebe e o outro ignora.', pagina: 'sequenciais', ficha: 'nivel-borda', etapa: 0,
      erro: (v) => (v.QS || v.QD ? 'Um flip-flop também capturou o 1, porque D já valia 1 em uma borda. Clique em Reiniciar e suba o clock com D em 0.' : !v.CK ? 'Com CK = 0, o latch está fechado. Suba o clock com D ainda em 0.' : 'O clock está em 1, e o latch está aberto. O que falta mudar?') },
    { id: 'contador', titulo: 'Contar até virar', resumo: 'Leve um contador de 4 bits ao limite.', pagina: 'sequenciais', ficha: 'contador-crescente', etapa: 0,
      erro: (v) => `O contador está em ${n4(v, 'Q')}. ${v.CK ? 'Desça o clock para poder subir outra vez.' : 'Mais uma subida do clock.'}` }] },
  { nome: 'Guardar e buscar', texto: 'Muitas células, cada uma com o seu endereço.', missoes: [
    { id: 'escrever-ler', titulo: 'Escrever e recuperar', resumo: 'Guarde um valor no endereço 5 e busque-o de volta.', pagina: 'memoria', ficha: 'ler-escrever', etapa: 1,
      erro: ({ uso }) => { const x = uso.quadro.dados[5]; return !x || !uso.escreveu(5) ? 'Você ainda não gravou na posição 5. Escolha Escrever, endereço 5 e um dado diferente de 0.' : `A posição 5 já guarda ${x}. Agora escolha Ler, no endereço 5.`; } },
    { id: 'bits-de-endereco', titulo: 'Contar endereços', resumo: 'Quantos bits numeram 64 posições?', pagina: 'aprender' },
    { id: 'refresh', titulo: 'Não deixar esquecer', resumo: 'Mantenha um bit vivo na DRAM.', pagina: 'memoria', ficha: 'sram-dram', etapa: 1,
      erro: ({ par }) => (par.umDesde !== null ? `O 1 resiste há ${par.t - par.umDesde} ms, com ${Math.round(par.carga * 100)}% da carga. Faça refresh antes que ela caia abaixo da metade.` : par.sram === 1 ? 'A DRAM perdeu o 1. Grave de novo e faça refresh antes de 80 ms.' : 'A DRAM guarda 0. Comece gravando 1.') }] },
];
const MISSOES = NIVEIS.flatMap((n) => n.missoes);
const LABORATORIOS = { combinacionais: 'Combinacionais', sequenciais: 'Sequenciais', memoria: 'Memória', aprender: 'Nesta página' };

/** Endereço da missão a partir de qualquer página do laboratório. */
const urlMissao = (m) => (m.pagina === 'aprender' ? `../aprender/index.html#/${m.id}` : `../${m.pagina}/index.html?missao=${m.id}#/${m.ficha}${m.visao ? `/${m.visao}` : ''}`);
const seguinte = (m) => MISSOES[MISSOES.indexOf(m) + 1];

// ---------- progresso, guardado só neste navegador ----------
function lerProgresso() {
  try { const l = JSON.parse(localStorage.getItem('lad.trilha')); return new Set(Array.isArray(l) ? l.filter((id) => MISSOES.some((m) => m.id === id)) : []); } catch { return new Set(); }
}
const guardar = (feitas) => { try { localStorage.setItem('lad.trilha', JSON.stringify([...feitas])); } catch { /* sem armazenamento: o progresso não fica */ } };
function concluir(m) { const f = lerProgresso(); if (!f.has(m.id)) guardar(f.add(m.id)); }
function zerarProgresso() { guardar(new Set()); }
return { NIVEIS, MISSOES, LABORATORIOS, urlMissao, seguinte, lerProgresso, concluir, zerarProgresso };
})();

// ===== src/ui/comum.js =====
modulos['src/ui/comum.js'] = (() => {
// O que as páginas de laboratório têm em comum: menu de componentes e desafio.
const { MISSOES, urlMissao, seguinte, concluir, lerProgresso } = modulos['src/aprender/trilha.js'];
const el = (id) => document.getElementById(id);
const quadroEstreito = () => el('quadro').offsetWidth < 600; // largura real: depende da tela e do tamanho da fonte
const TITULOS_TEXTOS = ['O que é?', 'Para que serve?', 'Como funciona?', 'Como é construído?', 'Exemplo prático', 'Exercício sugerido'];
const htmlTextos = (textos) => textos.map((c, i) => `<section><h2>${TITULOS_TEXTOS[i]}</h2><p>${c}</p></section>`).join('');

let itens = [];
let tituloDaPagina = '';
function montarMenu(catalogo) {
  itens = catalogo;
  tituloDaPagina = document.title;
  el('vizinhos').onclick = (e) => { if (e.target.closest('a')) scrollTo(0, 0); };
  const familias = [...new Set(catalogo.map((f) => f.familia))].map((n) => [n, catalogo.filter((f) => f.familia === n)]);
  el('menu-itens').innerHTML = familias.map(([nome, fs]) => `<details name="familia"><summary>${nome}</summary>${fs.map((f) => `<a href="#/${f.id}" data-id="${f.id}">${f.menu}</a>`).join('')}</details>`).join('');
  el('menu-lista').innerHTML = familias.map(([nome, fs]) => `<optgroup label="${nome}">${fs.map((f) => `<option value="${f.id}">${f.menu}</option>`).join('')}</optgroup>`).join('');
  el('menu-lista').onchange = (e) => { location.hash = `#/${e.target.value}`; };
}
function marcarMenu(id) {
  const i = itens.findIndex((f) => f.id === id), ligar = (f, rotulo, seta) => (f ? `<a class="botao" href="#/${f.id}"><small>${rotulo}</small>${seta(f.menu)}</a>` : '<span></span>');
  document.title = `${itens[i].nome} — ${tituloDaPagina}`;
  el('vizinhos').innerHTML = ligar(itens[i - 1], 'Anterior', (t) => `← ${t}`) + ligar(itens[i + 1], 'Próximo', (t) => `${t} →`);
  el('menu-lista').value = id;
  for (const d of el('menu-itens').children) d.open = false;
  for (const a of el('menu-itens').querySelectorAll('a')) {
    a.toggleAttribute('aria-current', a.dataset.id === id);
    if (a.dataset.id === id) { a.setAttribute('aria-current', 'page'); a.parentElement.open = true; }
  }
}

/** Traz o circuito para a tela se ele estiver fora dela. */
function mostrarCircuito() {
  const palco = document.querySelector('.palco'), { top } = palco.getBoundingClientRect();
  if (top < 0 || top > innerHeight * 0.4) palco.scrollIntoView({ block: 'start' });
}

// ---------- missão da trilha: ?missao=<id> ----------
const missao = typeof location === 'undefined' ? null : MISSOES.find((m) => m.pagina !== 'aprender' && m.id === new URLSearchParams(location.search).get('missao')) ?? null;
const emMissao = (ficha) => missao?.ficha === ficha.id;
/** Tarefas da ficha; durante uma missão da trilha, só a dela. */
const desafioDe = (ficha) => (emMissao(ficha) ? [{ ...ficha.desafio[missao.etapa], ...(missao.erro ? { erro: missao.erro } : {}) }] : ficha.desafio);
/** Ajusta a faixa da tarefa quando ela pertence à trilha. */
function mostrarMissao(etapa, acertou) {
  const aqui = decodeURIComponent(location.hash).replace(/^#\/?/, '').split(/[/?]/)[0] === missao.ficha, prox = seguinte(missao);
  if (etapa >= 0 && aqui && acertou) concluir(missao);
  if (etapa >= 0 && !aqui) return; // desafio próprio de outro componente
  el('tarefa').hidden = false;
  el('tarefa').classList.toggle('certa', aqui && !!acertou);
  el('tarefa-numero').textContent = `Missão ${MISSOES.indexOf(missao) + 1} de ${MISSOES.length}`;
  el('tarefa-encerrar').textContent = 'Ver a trilha';
  el('tarefa-encerrar').onclick = () => { location.href = '../aprender/index.html'; };
  if (!aqui) {
    el('tarefa-pedido').textContent = missao.titulo; el('tarefa-retorno').textContent = 'Você está vendo outro componente.';
    el('tarefa-seguir').hidden = false; el('tarefa-seguir').textContent = 'Voltar à missão'; el('tarefa-seguir').onclick = () => { location.href = urlMissao(missao); };
    return;
  }
  el('tarefa-seguir').hidden = !acertou && !lerProgresso().has(missao.id); // concluída, continua à mão enquanto o aluno explora
  el('tarefa-seguir').textContent = prox ? 'Próxima missão →' : 'Concluir a trilha →';
  el('tarefa-seguir').onclick = () => { location.href = prox ? urlMissao(prox) : '../aprender/index.html'; };
}

/** Mostra as tarefas e o retorno. `preparar(i)` inicia a tarefa i; etapa -1 = ainda não começou. */
function mostrarDesafio(dados) {
  mostrarTarefa(dados);
  if (missao) mostrarMissao(dados.etapa, dados.acertou);
}
function mostrarTarefa({ passos, etapa, acertou, retorno, preparar, encerrar }) {
  el('desafio-passos').innerHTML = passos.map((p, i) => `<li class="${i < etapa || (i === etapa && acertou) ? 'feito' : i === etapa ? 'agora' : ''}"></li>`).join('');
  passos.forEach((p, i) => { el('desafio-passos').children[i].textContent = p.pedido; });
  if (el('desafio-retorno').textContent !== retorno) el('desafio-retorno').textContent = retorno;
  const comecou = etapa >= 0, ultimo = etapa === passos.length - 1, botao = el('desafio-botao');
  botao.hidden = comecou && !acertou;
  botao.textContent = !comecou ? 'Começar' : ultimo ? 'Refazer o desafio' : 'Próxima tarefa';
  const seguir = () => { preparar(!comecou || ultimo ? 0 : etapa + 1); mostrarCircuito(); };
  botao.onclick = seguir;
  // a tarefa em andamento acompanha o circuito, onde quer que o quadro Desafio esteja
  el('tarefa').hidden = !comecou;
  if (!comecou) return;
  el('tarefa').classList.toggle('certa', !!acertou);
  el('tarefa-numero').textContent = `Tarefa ${etapa + 1} de ${passos.length}`;
  el('tarefa-pedido').textContent = passos[etapa].pedido;
  el('tarefa-retorno').textContent = retorno;
  el('tarefa-seguir').textContent = 'Próxima tarefa'; el('tarefa-encerrar').textContent = 'Encerrar';
  el('tarefa-seguir').hidden = !acertou || ultimo;
  el('tarefa-seguir').onclick = seguir;
  el('tarefa-encerrar').onclick = encerrar;
}
return { el, quadroEstreito, TITULOS_TEXTOS, htmlTextos, montarMenu, marcarMenu, mostrarCircuito, emMissao, desafioDe, mostrarDesafio };
})();

// ===== src/combinacionais/main.js =====
modulos['src/combinacionais/main.js'] = (() => {
// Página dos circuitos combinacionais: liga catálogo, núcleo e desenho.
const { simular } = modulos['src/nucleo/netlist.js'];
const { resolverChaves } = modulos['src/nucleo/chaves.js'];
const { CATALOGO, fichaDe } = modulos['src/componentes/catalogo.js'];
const { iniciarAparencia, iniciarApresentacao } = modulos['src/ui/aparencia.js'];
const { desenharCircuito, pintarCircuito, ligarEntradas } = modulos['src/ui/desenho.js'];
const { dispor } = modulos['src/ui/disposicao.js'];
const { explicarPorta, explicarCmos } = modulos['src/combinacionais/explicacao.js'];
const { htmlTabela, tabelaCompleta } = modulos['src/combinacionais/tabela.js'];
const { zoomDoCircuito } = modulos['src/ui/zoom.js'];
const { el, quadroEstreito, htmlTextos, montarMenu, marcarMenu, mostrarDesafio, desafioDe, emMissao } = modulos['src/ui/comum.js'];

const estado = { ficha: null, visao: 'porta', entradas: {}, anteriores: {}, desenho: null, etapa: -1, mexeu: false };
const INICIAL = 'nand';
const zoom = zoomDoCircuito(el('quadro'), el('zoom'));

// ---------- endereço: #/nand/transistores?A=1&B=0 ou #/magnitude?bits=8&A7=1... ----------
function lerEndereco() {
  const [caminho, busca = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [id, visao] = caminho.split('/');
  const params = new URLSearchParams(busca);
  const ficha = fichaDe(id, Number(params.get('bits'))) ?? fichaDe(INICIAL);
  const { entradas } = ficha.circuito, informadas = entradas.some((e) => params.has(e));
  return {
    ficha,
    visao: visao === 'transistores' && ficha.cmos ? 'transistores' : 'porta',
    entradas: Object.fromEntries(entradas.map((e, i) => [e, informadas ? (params.get(e) === '1' ? 1 : 0) : ficha.inicial?.[i] ?? 0])),
  };
}
function gravarEndereco() {
  const { ficha, visao, entradas } = estado;
  const params = new URLSearchParams({ ...(ficha.bits ? { bits: ficha.bits } : {}), ...entradas });
  try { history.replaceState(null, '', `#/${ficha.id}${visao === 'transistores' ? '/transistores' : ''}?${params}`); } catch { /* endereço é só conveniência */ }
}

// ---------- montagem (uma vez por ficha, visão ou largura de tela) ----------
function escolherDesenho(ficha, interna) {
  const estreito = estado.estreito;
  if (interna) return ficha.cmos.desenho(estreito);
  if (typeof ficha.desenho === 'function') return ficha.desenho(estreito);
  return ficha.desenho ?? dispor(ficha.circuito, estreito, ficha.rotulos);
}
function montar() {
  const { ficha, visao } = estado;
  const interna = visao === 'transistores';
  el('nome').textContent = ficha.nome;
  el('expressao').innerHTML = ficha.expressao;
  el('expressao').setAttribute('aria-label', ficha.expressaoFalada);
  el('ficha').innerHTML = htmlTextos(ficha.textos);
  marcarMenu(ficha.id);

  el('abas').hidden = !ficha.cmos;
  for (const b of el('abas').children) {
    b.setAttribute('aria-selected', b.dataset.visao === visao);
    b.tabIndex = b.dataset.visao === visao ? 0 : -1;
  }
  el('tamanhos').hidden = !ficha.larguras;
  el('tamanhos').innerHTML = (ficha.larguras ?? []).map((n) => `<button data-bits="${n}" aria-pressed="${n === ficha.bits}">${n} ${n === 1 ? 'bit' : 'bits'}</button>`).join('');

  estado.estreito = quadroEstreito();
  estado.desenho = escolherDesenho(ficha, interna);
  el('quadro').setAttribute('aria-labelledby', ficha.cmos ? (interna ? 'aba-transistores' : 'aba-porta') : 'nome');
  el('quadro').innerHTML = desenharCircuito(estado.desenho, {
    titulo: interna ? `${ficha.nome} por dentro, em transistores CMOS` : `Circuito: ${ficha.nome}`,
    transistores: interna ? ficha.cmos.transistores : [], rotulos: ficha.rotulos,
  });
  zoom.desenho(estado.desenho.caixa, `${ficha.id}/${ficha.bits}/${visao}`);
  ligarEntradas(el('quadro').firstElementChild, alternarEntrada, abrirBloco);
  el('modelo').hidden = !interna;
  document.querySelectorAll('[data-so]').forEach((n) => { n.hidden = n.dataset.so !== visao; });
  const curto = (l) => (ficha.rotulos?.[l] ? `${l} (${ficha.rotulos[l]})` : l);
  const letras = ficha.circuito.entradas.filter((e) => /^[A-Z]$/.test(e) && e !== 'P');
  el('dica-teclas').textContent = letras.length ? ` Teclado: ${letras.map(curto).join(', ')}.` : '';
  el('dica-blocos').textContent = ficha.blocosClicaveis ? ' e nos blocos' : '';
  el('tabela').classList.toggle('por-casos', !tabelaCompleta(ficha));
  estado.anteriores = {};
  montarTabela();
  atualizar();
}
function montarTabela() {
  const { ficha, visao, entradas } = estado;
  el('tabela').innerHTML = htmlTabela(ficha, visao === 'transistores', ficha.circuito.entradas.map((e) => entradas[e]));
}

// ---------- atualização (a cada mudança de entrada) ----------
function atualizar() {
  const { ficha, visao, entradas, desenho } = estado;
  const interna = visao === 'transistores';
  const cmos = ficha.cmos ? resolverChaves(ficha.cmos, entradas) : null;
  const valores = interna ? cmos.valores : simular(ficha.circuito, entradas).valores;
  const antes = estado.anteriores;
  const mudou = new Set(Object.keys(valores).filter((f) => f in antes && antes[f] !== valores[f]));
  pintarCircuito(el('quadro').firstElementChild, desenho, valores,
    { mudou, cmos: interna ? cmos : null, transistores: interna ? ficha.cmos.transistores : [] });
  estado.anteriores = valores;
  estado.valores = valores;

  el('leitura').innerHTML = interna ? explicarCmos(cmos, ficha.cmos, ficha.rotulos) : explicarPorta(ficha, valores);
  if (!tabelaCompleta(ficha)) montarTabela();
  const bits = ficha.circuito.entradas.map((e) => entradas[e]).join('');
  for (const tr of el('tabela').tBodies[0].rows) {
    const atual = tr.dataset.bits === bits;
    tr.classList.toggle('atual', atual);
    if (atual) { tr.setAttribute('aria-current', 'true'); mostrarLinha(tr); } else tr.removeAttribute('aria-current');
  }
  avaliarDesafio({ ...valores }, cmos);
  gravarEndereco();
}
/** Rola só a caixa da tabela, nunca a página. */
function mostrarLinha(tr) {
  const caixa = el('caixa-tabela'), alto = tr.offsetTop - el('tabela').tHead.offsetHeight;
  if (alto < caixa.scrollTop || tr.offsetTop + tr.offsetHeight > caixa.scrollTop + caixa.clientHeight) caixa.scrollTop = alto - caixa.clientHeight / 3;
}

function alternarEntrada(nome) {
  estado.entradas[nome] = estado.entradas[nome] ? 0 : 1;
  estado.mexeu = true;
  atualizar();
}
function trocarVisao(visao) { estado.visao = visao; montar(); }
/** Abre a ficha do bloco com os valores que ele está recebendo agora. */
function abrirBloco(id) {
  const b = estado.ficha.circuito.portas.find((p) => p.id === id);
  const valores = Object.entries(b.entradas).map(([pino, fio]) => [pino, estado.valores[fio]]);
  location.hash = `#/${b.ficha}?${new URLSearchParams(valores)}`;
}

// ---------- desafio ----------
function prepararEtapa(etapa) {
  const { ficha } = estado, passo = desafioDe(ficha)[etapa];
  ficha.circuito.entradas.forEach((e, i) => { estado.entradas[e] = passo.inicial[i]; });
  Object.assign(estado, { etapa, mexeu: false, visao: passo.visao ?? 'porta' });
  montar();
}
function avaliarDesafio(valores, cmos) {
  const { ficha, etapa } = estado, passos = desafioDe(ficha), atual = passos[etapa];
  const acertou = !!atual && estado.mexeu && !!atual.certo(valores, cmos);
  mostrarDesafio({ passos, etapa, acertou, preparar: prepararEtapa, encerrar: () => { estado.etapa = -1; atualizar(); },
    retorno: !atual ? 'Mexa nas entradas e veja a resposta na hora.'
      : acertou ? `Certo! ${atual.acerto}` : estado.mexeu ? atual.erro?.(valores, cmos) ?? `Ainda não. ${atual.dica}` : 'Clique nas entradas do circuito para tentar.' });
}

/** Durante uma missão da trilha, o componente já abre com a tarefa preparada. */
function abrirFicha() { montar(); if (emMissao(estado.ficha)) prepararEtapa(0); }

// ---------- eventos ----------
el('abas').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.visao; if (v) trocarVisao(v); });
el('abas').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  trocarVisao(estado.visao === 'porta' ? 'transistores' : 'porta');
  el('abas').querySelector('[aria-selected="true"]').focus();
});
el('tamanhos').addEventListener('click', (e) => { const n = e.target.closest('button')?.dataset.bits; if (n) location.hash = `#/${estado.ficha.id}?bits=${n}`; });
el('tabela').addEventListener('click', (e) => {
  const bits = e.target.closest('tr')?.dataset.bits;
  if (!bits) return;
  const comFoco = el('tabela').contains(document.activeElement);
  estado.ficha.circuito.entradas.forEach((n, i) => { estado.entradas[n] = Number(bits[i]); });
  estado.mexeu = true;
  atualizar();
  // a tabela por casos é refeita: devolve o foco para quem usa o teclado
  if (comFoco && !el('tabela').contains(document.activeElement)) el('tabela').querySelector('button').focus({ preventScroll: true });
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() === 'p' || e.target.closest?.('select, input, textarea')) return;
  const nome = estado.ficha.circuito.entradas.find((n) => n === e.key.toUpperCase());
  if (nome) alternarEntrada(nome);
});
window.addEventListener('hashchange', () => { Object.assign(estado, lerEndereco(), { etapa: -1, mexeu: false }); abrirFicha(); });

iniciarAparencia();
iniciarApresentacao();
montarMenu(CATALOGO);
Object.assign(estado, lerEndereco());
abrirFicha();
new ResizeObserver(() => { if (quadroEstreito() !== estado.estreito) montar(); }).observe(el('quadro'));
return {  };
})();

})();
