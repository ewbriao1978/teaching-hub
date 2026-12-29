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

// ===== src/nucleo/sessao.js =====
modulos['src/nucleo/sessao.js'] = (() => {
// Circuitos com memória: estado inicial, clock e histórico. Sem DOM e sem
// relógio do computador: o tempo avança uma unidade por evento.
//
// Um circuito com memória declara `memoria: [{ q, nq }]`, os pares de fios
// realimentados. `umBit: true` diz que tudo o que ele guarda por dentro (mestre
// e escravo, por exemplo) representa o bit da sua saída Q.
const { expandir, simular } = modulos['src/nucleo/netlist.js'];

/** Pares realimentados do circuito inteiro: { q, nq, bit }, com `bit` = fio Q externo. */
function memorias(circuito) {
  const lista = (circuito.memoria ?? []).map((m) => ({ ...m, bit: m.q }));
  for (const p of circuito.portas) {
    if (p.tipo !== 'BLOCO') continue;
    const fio = (f) => p.entradas[f] ?? p.saidas[f] ?? `${p.id}.${f}`;
    for (const m of memorias(p.circuito)) lista.push({ q: fio(m.q), nq: fio(m.nq), bit: fio(m.bit) });
  }
  return circuito.umBit ? lista.map((m) => ({ ...m, bit: 'Q' })) : lista;
}

/**
 * Valores de todos os fios com o estado pedido já guardado. Segura os pares
 * realimentados, estabiliza o resto e solta: sem isso, um JK ligado em X nunca
 * sairia de X. `estado` = { Q: 1 } ou { Q3: 0, Q2: 1, ... }; o que faltar vale 0.
 * O mestre começa igual à saída, a menos que venha com o próprio nome: { Q: 0, Qm: 1 }.
 */
function estadoInicial(circuito, entradas, estado = {}) {
  const plano = expandir(circuito), presos = {};
  for (const { q, nq, bit } of memorias(circuito)) { presos[q] = (estado[q] ?? estado[bit]) ? 1 : 0; presos[nq] = 1 - presos[q]; }
  const parado = { ...plano, portas: plano.portas.filter((p) => !(p.saida in presos)), constantes: { ...plano.constantes, ...presos } };
  return simular(circuito, entradas, simular(parado, entradas).valores).valores;
}

const LIMITE = 240;

/** Uma sessão de uso: guarda valores, último evento e as amostras do diagrama. */
function criarSessao(circuito, entradas, estado = {}) {
  const s = {
    entradas: { ...entradas }, valores: estadoInicial(circuito, entradas, estado),
    t: 0, amostras: [], bordas: { subida: 0, descida: 0 }, evento: null, antes: null,
    /** Muda uma ou mais entradas no mesmo instante. */
    mudar(novas) {
      const mudou = Object.keys(novas).filter((k) => novas[k] !== s.entradas[k]);
      if (!mudou.length) return s;
      const ck = mudou.includes('CK') ? (novas.CK ? 'subida' : 'descida') : null;
      Object.assign(s.entradas, novas);
      s.antes = s.valores;
      const r = simular(circuito, s.entradas, s.antes);
      s.valores = r.valores;
      s.t += 1;
      if (ck) s.bordas[ck] += 1;
      s.evento = { fios: mudou, borda: ck, oscilou: r.oscilou };
      s.amostras.push({ t: s.t, v: s.valores, borda: ck });
      if (s.amostras.length > LIMITE) s.amostras.shift();
      return s;
    },
    /** Subida e descida vistas como um só acontecimento: `antes` fica anterior ao pulso. */
    pulso(borda, aCadaBorda = () => {}) {
      const antes = s.valores;
      s.clock(); aCadaBorda(); s.clock();
      if (borda) { s.antes = antes; s.evento = { ...s.evento, borda }; }
      return s;
    },
    clock() { return s.mudar({ CK: s.entradas.CK ? 0 : 1 }); },
    /** Algum momento desde o início satisfez a condição? */
    viu: (f) => s.amostras.some((a) => f(a.v)),
  };
  s.antes = s.valores;
  s.amostras.push({ t: 0, v: s.valores, borda: null });
  return s;
}
return { memorias, estadoInicial, criarSessao };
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

// ===== src/componentes/circuitos-memoria.js =====
modulos['src/componentes/circuitos-memoria.js'] = (() => {
// Circuitos com memória, porta a porta. Convenções das notas de aula:
// latch = sensível a nível; flip-flop = sensível a borda; Qm = saída do mestre.
const { g } = modulos['src/componentes/ajudas.js'];
const { MUX_2 } = modulos['src/componentes/selecao.js'];
const { MEIO_SOMADOR } = modulos['src/componentes/aritmetica.js'];

const QQ = [{ q: 'Q', nq: 'nQ' }], SAIDAS = ['Q', 'nQ'];
const usar = (circuito, id, entradas, saidas, extra = {}) => ({ id, tipo: 'BLOCO', circuito, entradas, saidas, ...extra });
const cruzadas = [g('n1', 'NAND', ['sn', 'nQ'], 'Q'), g('n2', 'NAND', ['Q', 'rn'], 'nQ')];

// ---------- latches ----------
const C_SR_NOR = { umBit: true, memoria: QQ, entradas: ['R', 'S'], saidas: SAIDAS,
  portas: [g('n1', 'NOR', ['R', 'nQ'], 'Q'), g('n2', 'NOR', ['Q', 'S'], 'nQ')] };
const C_SR_NAND = { umBit: true, memoria: QQ, entradas: ['Sn', 'Rn'], saidas: SAIDAS,
  portas: [g('n1', 'NAND', ['Sn', 'nQ'], 'Q'), g('n2', 'NAND', ['Q', 'Rn'], 'nQ')] };
const C_SR_CK = { umBit: true, memoria: QQ, entradas: ['S', 'CK', 'R'], saidas: SAIDAS,
  portas: [g('g1', 'NAND', ['S', 'CK'], 'sn'), g('g2', 'NAND', ['CK', 'R'], 'rn'), ...cruzadas] };
const C_LATCH_D = { umBit: true, memoria: QQ, entradas: ['D', 'CK'], saidas: SAIDAS,
  portas: [g('inv', 'NOT', ['D'], 'nD'), g('g1', 'NAND', ['D', 'CK'], 'sn'), g('g2', 'NAND', ['CK', 'nD'], 'rn'), ...cruzadas] };
/** Latch D com Limpa ativa em 0: CL = 0 impõe Q = 0 seja qual for o clock. */
const C_LATCH_D_CL = { umBit: true, memoria: QQ, entradas: ['D', 'CK', 'CL'], saidas: SAIDAS,
  portas: [g('inv', 'NOT', ['D'], 'nD'), g('g1', 'NAND', ['D', 'CK', 'CL'], 'sn'), g('g2', 'NAND', ['CK', 'nD'], 'rn'),
    g('n1', 'NAND', ['sn', 'nQ'], 'Q'), g('n2', 'NAND', ['Q', 'rn', 'CL'], 'nQ')] };

// ---------- flip-flops mestre-escravo ----------
/** D: inversor no mestre. Captura na subida, como os registradores dos slides. */
const comD = (latch, cl) => ({ umBit: true, entradas: ['D', 'CK', ...cl], saidas: SAIDAS, portas: [
  g('inv', 'NOT', ['CK'], 'nCK'),
  usar(latch, 'mestre', { D: 'D', CK: 'nCK', ...Object.fromEntries(cl.map((c) => [c, c])) }, { Q: 'Qm' }, { titulo: 'Mestre', nome: 'mestre, um latch D', ficha: cl.length ? undefined : 'latch-d' }),
  usar(latch, 'escravo', { D: 'Qm', CK: 'CK', ...Object.fromEntries(cl.map((c) => [c, c])) }, { Q: 'Q', nQ: 'nQ' }, { titulo: 'Escravo', nome: 'escravo, um latch D', ficha: cl.length ? undefined : 'latch-d' })] });
const C_FF_D = comD(C_LATCH_D, []);
const C_FF_D_CL = comD(C_LATCH_D_CL, ['CL']);
/** SR e JK: inversor no escravo. A saída muda na descida, como nas notas. */
const escravo = [g('inv', 'NOT', ['CK'], 'nCK'),
  usar(C_LATCH_D, 'escravo', { D: 'Qm', CK: 'nCK' }, { Q: 'Q', nQ: 'nQ' }, { titulo: 'Escravo', nome: 'escravo, um latch D', ficha: 'latch-d' })];
const mestreSR = (S, R) => usar(C_SR_CK, 'mestre', { S, CK: 'CK', R }, { Q: 'Qm' }, { titulo: 'Mestre', nome: 'mestre, um latch SR com clock', ficha: 'latch-sr-ck' });
const C_FF_SR = { umBit: true, entradas: ['S', 'R', 'CK'], saidas: SAIDAS, portas: [mestreSR('S', 'R'), ...escravo] };
const C_FF_JK = { umBit: true, entradas: ['J', 'K', 'CK'], saidas: SAIDAS,
  portas: [g('eJ', 'AND', ['nQ', 'J'], 's'), g('eK', 'AND', ['K', 'Q'], 'r'), mestreSR('s', 'r'), ...escravo] };
const C_FF_T = { umBit: true, entradas: ['T', 'CK'], saidas: SAIDAS,
  portas: [usar(C_FF_JK, 'jk', { J: 'T', K: 'T', CK: 'CK' }, { Q: 'Q', nQ: 'nQ' }, { titulo: 'Flip-flop JK', nome: 'flip-flop JK', ficha: 'ff-jk' })] };
const C_FF_D_DESCIDA = { umBit: true, entradas: ['D', 'CK'], saidas: ['Q'], portas: [g('inv', 'NOT', ['CK'], 'c'), usar(C_FF_D, 'ff', { D: 'D', CK: 'c' }, { Q: 'Q' })] };
const C_NIVEL_BORDA = { entradas: ['D', 'CK'], saidas: ['QL', 'QS', 'QD'], portas: [
  usar(C_LATCH_D, 'latch', { D: 'D', CK: 'CK' }, { Q: 'QL' }, { titulo: 'Latch', nome: 'latch D', ficha: 'latch-d' }),
  usar(C_FF_D, 'subida', { D: 'D', CK: 'CK' }, { Q: 'QS' }, { titulo: 'Subida', nome: 'flip-flop D de subida', ficha: 'ff-d', clock: 'subida' }),
  usar(C_FF_D_DESCIDA, 'descida', { D: 'D', CK: 'CK' }, { Q: 'QD' }, { titulo: 'Descida', nome: 'flip-flop D de descida', clock: 'descida' })] };

// ---------- registradores e contadores ----------
const indices = (n) => Array.from({ length: n }, (_, i) => n - 1 - i); // n-1 ... 0
const ffBit = (b, D, cl) => usar(cl ? C_FF_D_CL : C_FF_D, `ff${b}`, { D, CK: 'CK', ...(cl ? { CL: 'CL' } : {}) }, { Q: `Q${b}` },
  { titulo: 'D', nome: `flip-flop D do bit ${b}`, ficha: cl ? 'ff-d-limpa' : 'ff-d' });

const circuitoRegistrador = (n) => ({ entradas: [...indices(n).map((b) => `D${b}`), 'Carga', 'CK', 'CL'], saidas: indices(n).map((b) => `Q${b}`),
  portas: indices(n).flatMap((b) => [
    usar(MUX_2.circuito, `mux${b}`, { D0: `Q${b}`, D1: `D${b}`, S: 'Carga' }, { Y: `d${b}` }, { titulo: 'MUX', nome: `multiplexador do bit ${b}`, ficha: 'mux-2', pagina: 'combinacionais' }),
    ffBit(b, `d${b}`, true)]) });

/** Entra pela esquerda (bit mais significativo) e anda para a direita. */
const circuitoDeslocamento = (n) => ({ entradas: ['E', 'CK'], saidas: indices(n).map((b) => `Q${b}`),
  portas: indices(n).map((b) => ffBit(b, b === n - 1 ? 'E' : `Q${b + 1}`, false)) });

const C_MENOS_UM = { entradas: ['A', 'B'], saidas: ['Cout', 'S'], portas: [g('x', 'XOR', ['A', 'B'], 'S'), g('n', 'NOT', ['A'], 'nA'), g('e', 'AND', ['nA', 'B'], 'Cout')] };
/** Contador síncrono de 4 bits. Com `modulo`, volta a 0 depois de modulo - 1. */
function circuitoContador({ desce = false, modulo = 0 } = {}) {
  const portas = [0, 1, 2, 3].flatMap((b) => [
    usar(desce ? C_MENOS_UM : MEIO_SOMADOR.circuito, `soma${b}`, { A: `Q${b}`, B: b ? `c${b}` : 'um' }, { S: modulo ? `s${b}` : `d${b}`, Cout: `c${b + 1}` },
      desce ? { titulo: '−1', nome: `subtrai 1 no bit ${b}` } : { titulo: '½Σ', nome: `meio somador do bit ${b}`, ficha: 'meio-somador', pagina: 'combinacionais' }),
    ...(modulo ? [g(`e${b}`, 'AND', [`s${b}`, 'segue'], `d${b}`)] : []),
    ffBit(b, `d${b}`, false)]);
  if (modulo) {
    const uns = [3, 2, 1, 0].filter((b) => ((modulo - 1) >> b) & 1).map((b) => `Q${b}`);
    const detector = { entradas: uns, saidas: ['segue'], portas: [g('fim', uns.length > 1 ? 'NAND' : 'NOT', uns, 'segue')] };
    portas.push(usar(detector, 'detector', Object.fromEntries(uns.map((q) => [q, q])), { segue: 'segue' }, { titulo: `Q = ${modulo - 1}?`, nome: `detector do valor ${modulo - 1}` }));
  }
  return { entradas: ['CK'], saidas: ['Q3', 'Q2', 'Q1', 'Q0'], constantes: { um: 1 }, portas };
}
return { usar, C_SR_NOR, C_SR_NAND, C_SR_CK, C_LATCH_D, C_FF_D, C_FF_D_CL, C_FF_SR, C_FF_JK, C_FF_T, C_NIVEL_BORDA, circuitoRegistrador, circuitoDeslocamento, circuitoContador };
})();

// ===== src/ui/desenho-memoria.js =====
modulos['src/ui/desenho-memoria.js'] = (() => {
// Desenhos dos circuitos com memória. A realimentação é feita à mão, com o
// cruzamento em diagonal, como nas notas de aula.
const { pontaSaida, recuoEntrada } = modulos['src/ui/disposicao.js'];

const novo = () => ({ fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], etiquetas: [], medidores: [] });
const fio = (d, net, caminho, ordem = 0) => d.fios.push({ net, d: caminho, ordem });
const no = (d, net, x, y) => d.nos.push({ net, x, y });
const entrada = (d, net, x, y, rotulo = 'cima') => d.entradas.push({ net, x, y, rotulo });
const saida = (d, net, x, y, rotulo = 'cima') => d.saidas.push({ net, x, y, rotulo });
/** Coloca uma porta e devolve onde ligar os fios. */
function peca(d, tipo, x, y, w = 84, h = 28, dy = 14) {
  d.portas.push({ tipo, x, y, w, h });
  return { ponta: x + pontaSaida(tipo, w), entra: x + recuoEntrada(tipo, w, h, dy), cima: y - dy, baixo: y + dy };
}
const blocoDe = (circuito, id, x, y, w, h, extra = {}) => ({ ...circuito.portas.find((p) => p.id === id), x, y, w, h, simples: true, ...extra });

/** Par realimentado: a saída de cada porta volta para a entrada da outra. */
function par(d, tipo, x, y1, y2, ordem) {
  const a = peca(d, tipo, x, y1), b = peca(d, tipo, x, y2), volta = a.ponta + 40, fim = a.ponta + 130;
  fio(d, 'Q', `M${a.ponta} ${y1}H${fim - 31}`, ordem);
  fio(d, 'Q', `M${volta} ${y1}V${y1 + 45}L${x - 34} ${y2 - 45}V${b.cima}H${b.entra}`, ordem);
  fio(d, 'nQ', `M${b.ponta} ${y2}H${fim - 31}`, ordem + 1);
  fio(d, 'nQ', `M${volta} ${y2}V${y2 - 45}L${x - 34} ${y1 + 45}V${a.baixo}H${a.entra}`, ordem + 1);
  no(d, 'Q', volta, y1); no(d, 'nQ', volta, y2);
  saida(d, 'Q', fim, y1); saida(d, 'nQ', fim, y2);
  return { a, b, fim };
}

/** Latch SR de duas portas: `tipo` NOR (R em cima) ou NAND (S' em cima). */
function desenhoLatchSR(tipo, cima, baixo) {
  const d = novo(), { a, b, fim } = par(d, tipo, 190, 100, 270, 1);
  entrada(d, cima, 50, a.cima); entrada(d, baixo, 50, b.baixo);
  fio(d, cima, `M81 ${a.cima}H${a.entra}`); fio(d, baixo, `M81 ${b.baixo}H${b.entra}`);
  d.caixa = [10, 16, fim + 28, 312];
  return d;
}

/** Duas NANDs de entrada, abertas pelo clock, e o par realimentado. */
function desenhoLatchClock(comD) {
  const d = novo(), xg = comD ? 212 : 160, xl = xg + 178;
  const { a, b, fim } = par(d, 'NAND', xl, 104, 256, comD ? 3 : 2);
  const g1 = peca(d, 'NAND', xg, a.cima), g2 = peca(d, 'NAND', xg, b.baixo), xm = (g1.ponta + xl - 34) / 2;
  fio(d, 'sn', `M${g1.ponta} ${a.cima}H${a.entra}`, 1); fio(d, 'rn', `M${g2.ponta} ${b.baixo}H${b.entra}`, comD ? 2 : 1);
  d.medidores.push({ net: 'sn', x: xm, y: a.cima, nome: "S'" }, { net: 'rn', x: xm, y: b.baixo, nome: "R'", embaixo: true });
  const xc = xg - 32;
  entrada(d, 'CK', 50, 180);
  fio(d, 'CK', `M81 180H${xc}V${g1.baixo}H${g1.entra}`); fio(d, 'CK', `M${xc} 180V${g2.cima}H${g2.entra}`); no(d, 'CK', xc, 180);
  if (comD) {
    entrada(d, 'D', 50, g1.cima);
    fio(d, 'D', `M81 ${g1.cima}H${g1.entra}`);
    const inv = peca(d, 'NOT', 126, g2.baixo, 40, 20, 0);
    fio(d, 'D', `M102 ${g1.cima}V${g2.baixo}H126`); no(d, 'D', 102, g1.cima);
    fio(d, 'nD', `M${inv.ponta} ${g2.baixo}H${g2.entra}`, 1);
  } else {
    entrada(d, 'S', 50, g1.cima); entrada(d, 'R', 50, g2.baixo);
    fio(d, 'S', `M81 ${g1.cima}H${g1.entra}`); fio(d, 'R', `M81 ${g2.baixo}H${g2.entra}`);
  }
  d.caixa = [10, 8, fim + 28, 326];
  return d;
}

const pinos = (w, lista) => lista.map(([texto, lado, y]) => ({ texto, x: lado * (w / 2 - 8), y: y + 6 }));
/** Flip-flop D: mestre aberto com CK = 0, escravo aberto com CK = 1. */
function desenhoFFD(circuito, comLimpa = false) {
  const d = novo(), yCK = 268;
  const marcas = (tipo) => [...pinos(130, [['D', -1, -20], ['CK', -1, 30], ['Q', 1, -20], ...(tipo ? [["Q'", 1, 30]] : [])]), ...(comLimpa ? [{ texto: 'CL', x: 0, y: 58, meio: true }] : [])];
  d.blocos.push(blocoDe(circuito, 'mestre', 270, 130, 130, 130, { tituloY: -44, marcas: marcas(false) }), blocoDe(circuito, 'escravo', 490, 130, 130, 130, { tituloY: -44, marcas: marcas(true) }));
  entrada(d, 'D', 50, 110); fio(d, 'D', 'M81 110H205');
  entrada(d, 'CK', 50, yCK);
  const inv = peca(d, 'NOT', 138, 160, 38, 18, 0);
  fio(d, 'CK', `M81 ${yCK}H112V160H138`); fio(d, 'CK', `M112 ${yCK}H396V160H425`); no(d, 'CK', 112, yCK);
  fio(d, 'nCK', `M${inv.ponta} 160H205`, 1);
  fio(d, 'Qm', 'M335 110H425', 2); d.medidores.push({ net: 'Qm', x: 367, y: 110, nome: 'Qm' });
  fio(d, 'Q', 'M555 110H659', 3); saida(d, 'Q', 690, 110);
  fio(d, 'nQ', 'M555 160H600V215H659', 3); saida(d, 'nQ', 690, 215);
  if (comLimpa) {
    entrada(d, 'CL', 50, 374);
    fio(d, 'CL', 'M81 374H270V195'); fio(d, 'CL', 'M270 374H490V195'); no(d, 'CL', 270, 374);
  }
  d.caixa = [0, 44, 740, comLimpa ? 372 : 266];
  return d;
}

/** Mestre SR e escravo D com o inversor no escravo: a saída muda na descida. */
function desenhoFFSR(circuito) {
  const d = novo();
  d.blocos.push(blocoDe(circuito, 'mestre', 280, 150, 130, 180, { tituloY: -68, marcas: pinos(130, [['S', -1, -50], ['CK', -1, 0], ['R', -1, 50], ['Q', 1, -50]]) }),
    blocoDe(circuito, 'escravo', 500, 120, 130, 120, { tituloY: -38, marcas: pinos(130, [['D', -1, -20], ['CK', -1, 30], ['Q', 1, -20], ["Q'", 1, 30]]) }));
  entrada(d, 'S', 50, 100); fio(d, 'S', 'M81 100H215');
  entrada(d, 'R', 50, 200); fio(d, 'R', 'M81 200H215');
  entrada(d, 'CK', 50, 302);
  fio(d, 'CK', 'M81 302H160V150H215'); fio(d, 'CK', 'M160 302H345'); no(d, 'CK', 160, 302);
  const inv = peca(d, 'NOT', 345, 302, 40, 20, 0);
  fio(d, 'nCK', `M${inv.ponta} 302H412V150H435`, 1);
  fio(d, 'Qm', 'M345 100H435', 2); d.medidores.push({ net: 'Qm', x: 385, y: 100, nome: 'Qm' });
  fio(d, 'Q', 'M565 100H669', 3); saida(d, 'Q', 700, 100);
  fio(d, 'nQ', 'M565 150H610V206H669', 3); saida(d, 'nQ', 700, 206);
  d.caixa = [0, 34, 750, 310];
  return d;
}

/** JK como nos slides: duas ANDs realimentadas, mestre SR, escravo D. */
function desenhoFFJK(circuito) {
  const d = novo();
  d.blocos.push(blocoDe(circuito, 'mestre', 335, 160, 124, 190, { tituloY: -74, marcas: pinos(124, [['S', -1, -50], ['CK', -1, 0], ['R', -1, 66], ['Q', 1, -50]]) }),
    blocoDe(circuito, 'escravo', 540, 130, 120, 120, { tituloY: -38, marcas: pinos(120, [['D', -1, -20], ['CK', -1, 30], ['Q', 1, -20], ["Q'", 1, 30]]) }));
  const j = peca(d, 'AND', 150, 110, 56, 26, 13), k = peca(d, 'AND', 150, 226, 56, 26, 13);
  entrada(d, 'J', 48, 123, 'ladoAlto'); fio(d, 'J', 'M79 123H150');
  entrada(d, 'K', 48, 213, 'ladoAlto'); fio(d, 'K', 'M79 213H150');
  entrada(d, 'CK', 48, 330, 'ladoAlto');
  fio(d, 's', `M${j.ponta} 110H273`, 1); fio(d, 'r', `M${k.ponta} 226H273`, 1);
  fio(d, 'CK', 'M79 330H240V160H273'); fio(d, 'CK', 'M240 330H380'); no(d, 'CK', 240, 330);
  const inv = peca(d, 'NOT', 380, 330, 40, 20, 0);
  fio(d, 'nCK', `M${inv.ponta} 330H454V160H480`, 1);
  fio(d, 'Qm', 'M397 110H480', 2); d.medidores.push({ net: 'Qm', x: 430, y: 110, nome: 'Qm' });
  fio(d, 'Q', 'M600 110H699', 3); saida(d, 'Q', 730, 110);
  fio(d, 'nQ', 'M600 160H652V218H699', 3); saida(d, 'nQ', 730, 218);
  fio(d, 'nQ', 'M652 160V46H128V97H150', 4); no(d, 'nQ', 652, 160);
  fio(d, 'Q', 'M626 110V284H128V239H150', 4); no(d, 'Q', 626, 110);
  d.caixa = [-38, 34, 812, 340];
  return d;
}

function desenhoFFT(circuito) {
  const d = novo();
  d.blocos.push(blocoDe(circuito, 'jk', 320, 160, 170, 180, { tituloY: 7, clockPino: { lado: 'esquerda', pos: 0, bolha: true }, marcas: pinos(170, [['J', -1, -60], ['K', -1, 60], ['Q', 1, -60], ["Q'", 1, 60]]) }));
  entrada(d, 'T', 50, 100); fio(d, 'T', 'M81 100H235'); fio(d, 'T', 'M140 100V220H235'); no(d, 'T', 140, 100);
  entrada(d, 'CK', 50, 290); fio(d, 'CK', 'M81 290H180V160H235');
  fio(d, 'Q', 'M405 100H499', 3); saida(d, 'Q', 530, 100);
  fio(d, 'nQ', 'M405 220H499', 3); saida(d, 'nQ', 530, 220);
  d.caixa = [0, 34, 580, 304];
  return d;
}

/** Símbolo: um retângulo com os pinos. `borda`: 'subida', 'descida' ou nada (nível). */
function desenhoSimbolo(circuito, rotulos, borda) {
  const d = novo(), n = circuito.entradas.length, passo = 104, h = Math.max(200, n * passo - 10), meio = 40 + h / 2, w = 180;
  const nome = (f) => rotulos[f] ?? f, marcas = [];
  let clockPino;
  circuito.entradas.forEach((e, i) => {
    const dy = (i - (n - 1) / 2) * passo;
    entrada(d, e, 80, meio + dy, 'lado'); fio(d, e, `M111 ${meio + dy}H200`);
    if (e === 'CK' && borda) clockPino = { lado: 'esquerda', pos: dy, bolha: borda === 'descida' };
    marcas.push({ texto: nome(e), x: -w / 2 + (e === 'CK' && borda ? 24 : 10), y: dy + 8 });
  });
  for (const [s, dy] of [['Q', -52], ['nQ', 52]]) {
    fio(d, s, `M380 ${meio + dy}H469`, 1); saida(d, s, 500, meio + dy, 'lado');
    marcas.push({ texto: nome(s), x: w / 2 - 10, y: dy + 8 });
  }
  d.blocos.push({ id: 'simbolo', nome: 'ver por dentro', titulo: '', entradas: Object.fromEntries(circuito.entradas.map((e) => [e, e])), saidas: { Q: 'Q', nQ: 'nQ' },
    x: 290, y: meio, w, h, simples: true, grande: true, clockPino, marcas });
  const folga = Math.max(...circuito.entradas.map((e) => nome(e).length)) > 2 ? 46 : 0; // rótulo por extenso
  d.caixa = [-24 - folga, 26, 624 + folga, h + 28];
  return d;
}

/** Latch, flip-flop de subida e de descida ligados ao mesmo D e ao mesmo clock. */
function desenhoNivelBorda(circuito) {
  const d = novo();
  entrada(d, 'D', 50, 120); entrada(d, 'CK', 50, 300);
  [['latch', 'QL'], ['subida', 'QS'], ['descida', 'QD']].forEach(([id, q], i) => {
    const y = 80 + i * 130, b = blocoDe(circuito, id, 340, y, 150, 104, { tituloY: 7 });
    d.blocos.push({ ...b, clockPino: b.clock && { lado: 'esquerda', pos: 26, bolha: b.clock === 'descida' }, marcas: [{ texto: 'D', x: -67, y: -20 }, { texto: 'CK', x: b.clock ? -54 : -67, y: 32 }, { texto: 'Q', x: 67, y: -20 }] });
    fio(d, 'D', i ? `M150 120V${y - 26}H265` : `M81 120H150V${y - 26}H265`); fio(d, 'CK', i ? `M200 ${i === 1 ? 300 : 300}V${y + 26}H265` : `M81 300H200V${y + 26}H265`);
    fio(d, q, `M415 ${y - 26}H519`, 1); saida(d, q, 550, y - 26, 'lado');
  });
  no(d, 'D', 150, 120); no(d, 'CK', 200, 300); no(d, 'CK', 200, 236); no(d, 'D', 150, 184);
  d.caixa = [0, 16, 790, 390];
  return d;
}

/**
 * Registrador e contadores: uma coluna por bit, com um bloco em cima (MUX ou
 * soma), o flip-flop embaixo e a saída Q voltando para o bloco de cima.
 */
function desenhoColunas(circuito, { n, registra = false, modulo = 0 }, estreito = false) {
  const d = novo(), P = 128, porLinha = estreito ? 4 : n, ALT = 510, E = modulo ? 72 : 0, linhas = Math.ceil(n / porLinha);
  const xd = porLinha * P, yCarga = 180, yCK = 306 + E, yCL = 330 + E, yFF = 246 + E;
  const bloco = (id, x, y, w, h, extra) => d.blocos.push(blocoDe(circuito, id, x, y, w, h, extra));
  for (let i = 0; i < n; i++) {
    const b = n - 1 - i, y0 = Math.floor(i / porLinha) * ALT, cx = (i % porLinha + 0.5) * P, topo = registra ? `mux${b}` : `soma${b}`;
    bloco(topo, cx, y0 + 130, 92, 50, {});
    bloco(`ff${b}`, cx, y0 + yFF, 92, 68, { tituloY: 2, clockPino: { lado: 'baixo', pos: 22 }, marcas: registra ? [{ texto: 'CL', x: 38, y: -2 }] : [] });
    if (registra) {
      d.entradas.push({ net: `D${b}`, x: cx + 22, y: y0 + 24, t: 28, rotulo: 'cima' });
      fio(d, `D${b}`, `M${cx + 22} ${y0 + 52}V${y0 + 105}`);
      fio(d, 'Carga', `M${cx + 30} ${y0 + yCarga}V${y0 + 155}`); no(d, 'Carga', cx + 30, y0 + yCarga);
      fio(d, 'CL', `M${cx + 38} ${y0 + yCL}V${y0 + yFF + 34}`); no(d, 'CL', cx + 38, y0 + yCL);
    } else { // vai-um de coluna em coluna, da direita para a esquerda
      const chega = b ? `c${b}` : 'um';
      fio(d, chega, `M${b ? cx + P - 46 : xd + 16} 130H${cx + 46}`, b);
    }
    if (modulo) {
      fio(d, `s${b}`, `M${cx - 12} 155V200`, b + 1); fio(d, 'segue', `M${cx + 12} 180V200`, 5); no(d, 'segue', cx + 12, 180);
      d.portas.push({ tipo: 'AND', x: cx, y: 200, w: 46, h: 24, gira: 90 });
      fio(d, `d${b}`, `M${cx} ${200 + pontaSaida('AND', 46)}V${yFF - 34}`, 6);
    } else fio(d, `d${b}`, `M${cx} ${y0 + 155}V${y0 + yFF - 34}`, 1);
    fio(d, 'CK', `M${cx + 22} ${y0 + yCK}V${y0 + yFF + 34}`); no(d, 'CK', cx + 22, y0 + yCK);
    fio(d, `Q${b}`, `M${cx} ${y0 + yFF + 34}V${y0 + 376 + E}`, 2);
    fio(d, `Q${b}`, `M${cx} ${y0 + 354 + E}H${cx - 58}V${y0 + 84}H${cx - 22}V${y0 + 105}`, 3); no(d, `Q${b}`, cx, y0 + 354 + E);
    d.saidas.push({ net: `Q${b}`, x: cx, y: y0 + 404 + E, t: 28, rotulo: 'baixo' });
  }
  // linhas comuns a todos os bits
  const barra = (net, y, x0, ate) => { // entra à esquerda na primeira linha e desce para as outras
    for (let l = 0; l < linhas; l++) fio(d, net, `M${l ? x0 : -46} ${l * ALT + y}H${xd - 64 + ate}`);
    if (linhas > 1) { fio(d, net, `M${x0} ${y}V${ALT + y}`); no(d, net, x0, y); }
  };
  if (registra) {
    d.entradas.push({ net: 'Carga', x: -74, y: yCarga, t: 28, rotulo: 'cima' }, { net: 'CK', x: -74, y: yCK, t: 28, rotulo: 'cima' }, { net: 'CL', x: -74, y: 432, t: 28, rotulo: 'cima' });
    barra('Carga', yCarga, -30, 30); barra('CK', yCK, -20, 22);
    for (let l = 0; l < linhas; l++) fio(d, 'CL', `M${l ? -10 : -46} ${l ? ALT + yCL : 432}${l ? '' : `H-10V${yCL}`}H${xd - 26}`);
    if (linhas > 1) { fio(d, 'CL', `M-10 432V${ALT + yCL}`); no(d, 'CL', -10, 432); }
  } else {
    d.entradas.push({ net: 'CK', x: -74, y: yCK, t: 28, rotulo: 'cima' });
    barra('CK', yCK, -20, 22);
    d.etiquetas.push({ net: 'um', x: xd + 32, y: 130, texto: '1' });
  }
  if (modulo) {
    const uns = Object.keys(circuito.portas.find((p) => p.id === 'detector').entradas);
    bloco('detector', -114, 180, 100, 150, { tituloY: 6 });
    uns.forEach((q, i) => { const y = 180 + (i - (uns.length - 1) / 2) * 36; d.etiquetas.push({ net: q, x: -206, y }); fio(d, q, `M-188 ${y}H-164`, 4); });
    fio(d, 'segue', `M-64 180H${xd - 52}`, 5);
    d.medidores.push({ net: 'segue', x: -26, y: 180, nome: 'segue', embaixo: true });
  }
  const xe = modulo ? -228 : -122, topo = registra ? -36 : 64;
  d.caixa = [xe, topo, xd + (registra ? 6 : 54) - xe, (linhas - 1) * ALT + 468 + E - topo];
  return d;
}

function desenhoDeslocamento(circuito, n, estreito = false) {
  const d = novo(), P = 140, porLinha = estreito ? 4 : n, ALT = 290, xd = porLinha * P, linhas = Math.ceil(n / porLinha);
  for (let i = 0; i < n; i++) {
    const b = n - 1 - i, l = Math.floor(i / porLinha), y0 = l * ALT, col = i % porLinha, cx = 60 + col * P, meio = cx + 70;
    d.blocos.push(blocoDe(circuito, `ff${b}`, cx, y0 + 160, 92, 80, { tituloY: 8, clockPino: { lado: 'baixo', pos: 0 } }));
    fio(d, 'CK', `M${cx} ${y0 + 238}V${y0 + 200}`); no(d, 'CK', cx, y0 + 238);
    const q = `Q${b}`, ultimo = i === n - 1;
    fio(d, q, `M${cx + 46} ${y0 + 140}H${ultimo ? meio : col === porLinha - 1 ? meio + 22 : cx + P - 46}${col === porLinha - 1 && !ultimo ? `V${y0 + 268}H-6V${y0 + ALT + 140}H14` : ''}`, 1);
    fio(d, q, `M${meio} ${y0 + 140}V${y0 + 78}`, 1); if (!ultimo) no(d, q, meio, y0 + 140);
    d.saidas.push({ net: q, x: meio, y: y0 + 50, t: 28, rotulo: 'cima' });
  }
  d.entradas.push({ net: 'E', x: -76, y: 140, t: 28, rotulo: 'cima' }, { net: 'CK', x: -76, y: 238, t: 28, rotulo: 'cima' });
  fio(d, 'E', 'M-48 140H14');
  for (let l = 0; l < linhas; l++) fio(d, 'CK', `M${l ? -22 : -48} ${l * ALT + 238}H${60 + (porLinha - 1) * P}`);
  if (linhas > 1) { fio(d, 'CK', `M-22 238V${ALT + 238}`); no(d, 'CK', -22, 238); }
  d.caixa = [-124, -8, xd + 172, (linhas - 1) * ALT + 288];
  return d;
}
return { desenhoLatchSR, desenhoLatchClock, desenhoFFD, desenhoFFSR, desenhoFFJK, desenhoFFT, desenhoSimbolo, desenhoNivelBorda, desenhoColunas, desenhoDeslocamento };
})();

// ===== src/componentes/latches.js =====
modulos['src/componentes/latches.js'] = (() => {
// Fichas dos latches (sensíveis a nível) e dos flip-flops (sensíveis a borda).
const { C_SR_NOR, C_SR_NAND, C_SR_CK, C_LATCH_D, C_FF_D, C_FF_D_CL, C_FF_SR, C_FF_JK, C_FF_T, C_NIVEL_BORDA } = modulos['src/componentes/circuitos-memoria.js'];
const { desenhoLatchSR, desenhoLatchClock, desenhoFFD, desenhoFFSR, desenhoFFJK, desenhoFFT, desenhoNivelBorda } = modulos['src/ui/desenho-memoria.js'];

const ROT = { nQ: "Q'", Sn: "S'", Rn: "R'", CL: 'Limpa' };
const LATCH = 'Latches', FF = 'Flip-flops';
const Q2 = [{ net: 'Q' }, { net: 'nQ', nome: "Q'" }];
const L = (quando, celulas, extra) => ({ quando, celulas, ...extra });
/** "Q passou de 0 para 1" ou "Q continua em 1". */
const efeito = (v, s) => (s.antes.Q === v.Q ? `<b>Q continua em ${v.Q}</b>` : `<b>Q passou de ${s.antes.Q} para ${v.Q}</b>`);
const INDET = 'As duas entradas foram soltas juntas: cada porta tenta vencer a outra. O estado é <b>indeterminado (X)</b>; no circuito real, qualquer um dos dois pode ficar.';
/** Excitação: que entradas levam de Qa a Qf. "–" = tanto faz. */
const excitacao = (nomes, linhas) => ({ colunas: ['Qa', 'Qf', ...nomes], div: 2, linhas });

const LATCH_NOR = {
  id: 'latch-sr-nor', menu: 'SR com NOR', nome: 'Latch SR com portas NOR', familia: LATCH, rotulos: ROT, umaVisao: true,
  expressao: "Qf = S + R'·Qa", expressaoFalada: 'Q futuro é S, ou Q atual quando R é 0',
  circuito: C_SR_NOR, dentro: () => desenhoLatchSR('NOR', 'R', 'S'), sinais: [{ net: 'S' }, { net: 'R' }, ...Q2], inicial: { S: 0, R: 0 },
  soltar: { rotulo: 'Soltar S e R juntas', quando: { S: 1, R: 1 }, para: { S: 0, R: 0 } },
  tabela: { colunas: ['S', 'R', 'Qf', ''], div: 2, linhas: [L({ S: 0, R: 0 }, [0, 0, 'Qa', 'guarda']), L({ S: 0, R: 1 }, [0, 1, 0, 'reset']), L({ S: 1, R: 0 }, [1, 0, 1, 'set']), L({ S: 1, R: 1 }, [1, 1, '*', 'erro lógico'])] },
  leitura: (v, s) => (v.Q === 'X' ? INDET : v.S && v.R ? 'S = R = 1 é <b>erro lógico</b>: as duas saídas vão a 0 e deixam de ser opostas. Use o botão para soltar as duas juntas.'
    : v.S ? `S = 1 grava 1 (set): ${efeito(v, s)}.` : v.R ? `R = 1 grava 0 (reset): ${efeito(v, s)}.` : `S = R = 0: o latch <b>guarda</b>. ${efeito(v, s)}, mantido pela realimentação.`),
  textos: ['O menor circuito com memória: duas portas NOR, cada uma ligada à saída da outra. Guarda 1 bit.',
    'É a base dos outros latches, dos flip-flops e das células de memória estática.',
    'S = 1 leva Q a 1; R = 1 leva Q a 0. Com as duas em 0, nada muda: Q segura Q\', e Q\' segura Q. Essa volta do sinal se chama <strong>realimentação</strong>.',
    'Duas NORs cruzadas. Siga o fio que sai de Q: ele entra na porta de baixo, e a saída dela volta para a de cima.',
    'O botão de emergência: um toque para a máquina, e ela continua parada depois que você solta. Só outro botão religa.',
    'Com S = R = 0, Q pode ser 0 ou 1. O que isso mostra sobre a diferença entre este circuito e uma porta comum?'],
  desafio: [
    { pedido: 'Grave 1 e solte a entrada: Q = 1 com S = R = 0.', inicial: { S: 0, R: 0 }, certo: (v) => v.Q === 1 && !v.S && !v.R, dica: 'Leve S a 1 e depois de volta a 0.', acerto: 'A entrada voltou a 0 e o bit ficou. Isso é memória.', solucao: [{ S: 1 }, { S: 0 }] },
    { pedido: 'Provoque o estado indeterminado.', inicial: { S: 0, R: 0 }, certo: (v) => v.Q === 'X', dica: 'Leve S e R a 1 e use o botão que solta as duas juntas.', acerto: 'Por isso S = R = 1 deve ser evitado.', solucao: [{ S: 1 }, { R: 1 }, { S: 0, R: 0 }] }],
};
const LATCH_NAND = {
  id: 'latch-sr-nand', menu: 'SR com NAND', nome: 'Latch SR com portas NAND', familia: LATCH, rotulos: ROT, umaVisao: true,
  expressao: "Qf = S + R'·Qa", expressaoFalada: 'Q futuro é S, ou Q atual quando R é 0',
  circuito: C_SR_NAND, dentro: () => desenhoLatchSR('NAND', 'Sn', 'Rn'), sinais: [{ net: 'Sn', nome: "S'" }, { net: 'Rn', nome: "R'" }, ...Q2], inicial: { Sn: 1, Rn: 1 },
  soltar: { rotulo: "Soltar S' e R' juntas", quando: { Sn: 0, Rn: 0 }, para: { Sn: 1, Rn: 1 } },
  tabela: { colunas: ["S'", "R'", 'Qf', ''], div: 2, linhas: [L({ Sn: 1, Rn: 1 }, [1, 1, 'Qa', 'guarda']), L({ Sn: 1, Rn: 0 }, [1, 0, 0, 'reset']), L({ Sn: 0, Rn: 1 }, [0, 1, 1, 'set']), L({ Sn: 0, Rn: 0 }, [0, 0, '*', 'erro lógico'])] },
  leitura: (v, s) => (v.Q === 'X' ? INDET : !v.Sn && !v.Rn ? "S' = R' = 0 é <b>erro lógico</b>: as duas saídas vão a 1. Use o botão para soltar as duas juntas."
    : !v.Sn ? `S' = 0 grava 1 (set): ${efeito(v, s)}.` : !v.Rn ? `R' = 0 grava 0 (reset): ${efeito(v, s)}.` : `S' = R' = 1: o latch <b>guarda</b>. ${efeito(v, s)}.`),
  textos: ['O latch SR feito com NANDs. As entradas são <strong>ativas em 0</strong>, por isso se chamam S\' e R\'.',
    'Guardar 1 bit. Também é usado para eliminar o repique de botões, que ligam e desligam várias vezes ao serem apertados.',
    'O repouso é 1 e 1. Levar S\' a 0 grava 1; levar R\' a 0 grava 0.',
    'Duas NANDs cruzadas. Uma NAND com uma entrada em 0 sempre dá 1: é assim que S\' = 0 força Q = 1.',
    'Uma chave de duas posições ligada a S\' e R\' gera um único sinal limpo, mesmo que o contato vibre.',
    'Compare com o latch de NORs: qual é o repouso de cada um? E a combinação proibida?'],
  desafio: [{ pedido: 'Grave 1 e volte ao repouso.', inicial: { Sn: 1, Rn: 1 }, certo: (v) => v.Q === 1 && v.Sn === 1 && v.Rn === 1, dica: "Leve S' a 0 e depois de volta a 1.", acerto: "S' já voltou a 1, e Q continua em 1.", solucao: [{ Sn: 0 }, { Sn: 1 }] }],
};
const LATCH_SR_CK = {
  id: 'latch-sr-ck', menu: 'SR com clock', nome: 'Latch SR síncrono', familia: LATCH, rotulos: ROT, nivel: true,
  expressao: "CK = 1: Qf = S + R'·Qa", expressaoFalada: 'Com clock em 1, Q futuro é S, ou Q atual quando R é 0',
  circuito: C_SR_CK, dentro: () => desenhoLatchClock(false), sinais: [{ net: 'CK' }, { net: 'S' }, { net: 'R' }, ...Q2], inicial: { S: 1, CK: 0, R: 0 },
  tabela: { colunas: ['CK', 'S', 'R', 'Qf'], div: 3, linhas: [L({ CK: 0 }, [0, '–', '–', 'Qa']), L({ CK: 1, S: 0, R: 0 }, [1, 0, 0, 'Qa']), L({ CK: 1, S: 0, R: 1 }, [1, 0, 1, 0]), L({ CK: 1, S: 1, R: 0 }, [1, 1, 0, 1]), L({ CK: 1, S: 1, R: 1 }, [1, 1, 1, '*'])] },
  leitura: (v, s) => (v.Q === 'X' ? 'O clock caiu com S = R = 1, soltando as duas portas juntas: o estado é <b>indeterminado (X)</b>.' : !v.CK ? `CK = 0: as portas de entrada estão fechadas e <b>S e R são ignorados</b>. ${efeito(v, s)}.`
    : v.S && v.R ? 'CK = 1 com S = R = 1: <b>erro lógico</b>, as duas saídas em 1.' : v.S ? `CK = 1 e S = 1: ${efeito(v, s)}.` : v.R ? `CK = 1 e R = 1: ${efeito(v, s)}.` : `CK = 1, mas S = R = 0: guarda. ${efeito(v, s)}.`),
  textos: ['Um latch SR com uma terceira entrada, o clock (CK), que decide quando S e R são ouvidas.',
    'Fazer várias partes de um circuito mudarem no momento combinado.',
    'Com CK = 0, as duas NANDs de entrada dão 1, que é o repouso do latch. Com CK = 1, S e R passam.',
    'O latch de NANDs com mais duas NANDs na frente, que funcionam como portões.',
    'Uma porta com crachá: não basta empurrar, é preciso que a tranca esteja liberada naquele momento.',
    'Durante todo o tempo em que CK = 1, quantas vezes Q pode mudar?'],
  desafio: [{ pedido: 'Grave 0 usando o clock.', inicial: { S: 0, CK: 0, R: 0 }, estado: 1, certo: (v) => v.Q === 0, dica: 'R = 1 sozinho não basta: abra o portão com CK = 1.', acerto: 'R só foi ouvida com CK = 1.', solucao: [{ R: 1 }, { CK: 1 }] }],
};
const LATCH_D = {
  id: 'latch-d', menu: 'Latch D', nome: 'Latch D', familia: LATCH, rotulos: ROT, nivel: true, captura: ['D'],
  expressao: 'CK = 1: Qf = D', expressaoFalada: 'Com clock em 1, Q futuro é D',
  circuito: C_LATCH_D, dentro: () => desenhoLatchClock(true), sinais: [{ net: 'CK' }, { net: 'D' }, ...Q2], inicial: { D: 1, CK: 0 },
  tabela: { colunas: ['CK', 'D', 'Qf', ''], div: 2, linhas: [L({ CK: 0 }, [0, '–', 'Qa', 'guarda']), L({ CK: 1, D: 0 }, [1, 0, 0, 'copia D']), L({ CK: 1, D: 1 }, [1, 1, 1, 'copia D'])] },
  leitura: (v, s) => (v.CK ? `CK = 1: o latch está <b>transparente</b> e Q acompanha D. ${efeito(v, s)}.` : s.evento?.borda === 'descida' ? `CK caiu: o latch fechou e <b>guardou ${v.Q}</b>, o último valor de D.` : `CK = 0: o latch está fechado. D pode mudar à vontade: ${efeito(v, s)}.`),
  textos: ['Guarda o valor de D. Tem uma só entrada de dado, o que elimina a combinação proibida do SR.',
    'Guardar um dado enquanto ele está disponível. Dois latches D formam um flip-flop D.',
    'Com CK = 1, Q copia D o tempo todo. Quando CK vai a 0, o último valor fica guardado.',
    'É o latch SR síncrono com um inversor: S = D e R = D\'. Assim, S e R nunca são iguais.',
    'Uma janela: aberta, você vê o que se passa; ao fechar, fica a última cena.',
    'Mude D várias vezes com CK = 1. Isso seria um problema em um contador? Por quê?'],
  desafio: [
    { pedido: 'Guarde 1 e depois leve D a 0 sem perder o bit.', inicial: { D: 0, CK: 0 }, certo: (v) => v.Q === 1 && v.D === 0 && v.CK === 0, dica: 'Abra com CK = 1, grave D = 1, feche com CK = 0 e só então mude D.', acerto: 'Com o clock em 0, D já não interfere.', solucao: [{ D: 1 }, { CK: 1 }, { CK: 0 }, { D: 0 }] }],
};

const PRONTO_D = (v, s) => {
  if (s.evento?.borda === 'subida') return `<b>Borda de subida:</b> D = ${v.D} foi capturado. ${efeito(v, s)}.`;
  if (s.evento?.borda === 'descida') return `Borda de descida: nada é capturado. O mestre abre e volta a acompanhar D. ${efeito(v, s)}.`;
  return `CK parado em ${v.CK}: mudar D <b>não altera Q</b>. A captura só ocorre quando CK sobe.`;
};
const FF_D = {
  id: 'ff-d', menu: 'Flip-flop D', nome: 'Flip-flop D', familia: FF, rotulos: ROT, borda: 'subida', captura: ['D'],
  expressao: 'Qf = D', expressaoFalada: 'Q futuro é D', circuito: C_FF_D, dentro: () => desenhoFFD(C_FF_D),
  sinais: [{ net: 'CK' }, { net: 'D' }, { net: 'Qm' }, ...Q2], inicial: { D: 1, CK: 0 },
  tabela: { colunas: ['CK', 'D', 'Qf'], div: 2, linhas: [L({ D: 0 }, ['↑', 0, 0]), L({ D: 1 }, ['↑', 1, 1])] },
  excitacao: excitacao(['D'], [[0, 0, 0], [0, 1, 1], [1, 0, 0], [1, 1, 1]]), leitura: PRONTO_D,
  textos: ['Guarda o valor que D tem <strong>no instante</strong> em que o clock sobe. No resto do tempo, ignora D.',
    'É o elemento de memória mais usado em registradores, contadores e processadores.',
    'Com CK = 0, o mestre acompanha D e o escravo está fechado. Quando CK sobe, o mestre fecha e o escravo mostra o que ele guardou. Nunca os dois estão abertos ao mesmo tempo.',
    'Dois latches D em sequência, com clocks opostos. Aqui o inversor está no mestre, e a captura é na subida. Com o inversor no escravo, seria na descida.',
    'Uma câmera fotográfica: registra a cena do instante do clique, e não o que acontece depois.',
    'Acompanhe Qm no diagrama temporal. Em que momentos ele difere de Q?'],
  desafio: [
    { pedido: 'Armazene 1: Q = 1.', inicial: { D: 0, CK: 0 }, certo: (v) => v.Q === 1, dica: 'Ponha D = 1 e só depois faça o clock subir.', acerto: 'A borda de subida capturou D = 1.', solucao: [{ D: 1 }, { CK: 1 }] },
    { pedido: 'Com CK = 1, mude D e mostre que Q não muda.', inicial: { D: 1, CK: 0 }, estado: 0, certo: (v, s) => v.CK === 1 && v.Q === 1 && v.D === 0 && s.bordas.subida > 0, dica: 'Dê a borda de subida com D = 1 e então mude D.', acerto: 'Um latch D teria copiado o 0. O flip-flop, não.', solucao: [{ CK: 1 }, { D: 0 }] }],
};
const FF_D_LIMPA = {
  ...FF_D, id: 'ff-d-limpa', menu: 'D com Limpa', nome: 'Flip-flop D com Limpa', circuito: C_FF_D_CL, dentro: () => desenhoFFD(C_FF_D_CL, true),
  expressao: 'Limpa = 0: Q = 0', expressaoFalada: 'Com Limpa em 0, Q é 0', sinais: [{ net: 'CK' }, { net: 'D' }, { net: 'CL', nome: 'Limpa' }, ...Q2], inicial: { D: 1, CK: 0, CL: 1 },
  tabela: { colunas: ['Limpa', 'CK', 'D', 'Qf'], div: 3, linhas: [L({ CL: 0 }, [0, '–', '–', 0]), L({ CL: 1, D: 0 }, [1, '↑', 0, 0]), L({ CL: 1, D: 1 }, [1, '↑', 1, 1])] }, excitacao: undefined,
  leitura: (v, s) => (!v.CL ? `<b>Limpa = 0</b> zera o flip-flop na hora, sem esperar o clock. ${efeito(v, s)}.` : s.evento?.fios.includes('CL') ? `Limpa voltou a 1: funcionamento normal. ${efeito(v, s)} até a próxima subida.` : PRONTO_D(v, s)),
  textos: ['Um flip-flop D com uma entrada que zera o bit a qualquer momento.',
    'Pôr o circuito em um estado conhecido ao ligar. Sem isso, o valor inicial de um flip-flop real é imprevisível.',
    'Limpa é <strong>ativa em 0</strong> e <strong>assíncrona</strong>: não espera o clock. Em operação normal, fica em 1.',
    'O mesmo mestre-escravo, com Limpa entrando nos dois latches.',
    'O botão de reiniciar de um cronômetro: zera na hora, mesmo no meio da contagem.',
    'Por que Limpa precisa atuar nos dois latches, e não só no escravo?'],
  desafio: [{ pedido: 'Zere o bit sem usar o clock.', inicial: { D: 1, CK: 0, CL: 1 }, estado: 1, certo: (v, s) => v.Q === 0 && s.bordas.subida === 0, dica: 'Leve Limpa a 0.', acerto: 'A limpeza não esperou o clock.', solucao: [{ CL: 0 }] }],
};

/** Leitura dos mestre-escravo que mudam na descida. */
const leituraDescida = (regra) => (v, s) => {
  if (v.Q === 'X') return 'O clock caiu com S = R = 1: o mestre ficou <b>indeterminado</b> e o escravo o copiou. Grave 0 ou 1 para sair do X.';
  if (s.evento?.borda === 'descida') return `<b>Borda de descida:</b> o escravo copiou o mestre. ${efeito(v, s)}.`;
  if (v.CK) return `CK = 1: o mestre está aberto (${regra(v)}), <b>Qm = ${v.Qm ?? v['jk.Qm']}</b>. Q só muda quando o clock descer.`;
  return `CK = 0: o mestre está fechado. Mudar as entradas <b>não altera Q</b>.`;
};
const AVISO = 'Enquanto CK = 1, o mestre continua atento: um pulso rápido na entrada fica capturado. Por isso, mude as entradas com CK = 0.';
const FF_SR = {
  id: 'ff-sr', menu: 'Flip-flop SR', nome: 'Flip-flop SR', familia: FF, rotulos: ROT, borda: 'descida', captura: ['S', 'R'],
  expressao: "Qf = S + R'·Qa", expressaoFalada: 'Q futuro é S, ou Q atual quando R é 0', circuito: C_FF_SR, dentro: () => desenhoFFSR(C_FF_SR),
  sinais: [{ net: 'CK' }, { net: 'S' }, { net: 'R' }, { net: 'Qm' }, ...Q2], inicial: { S: 1, R: 0, CK: 0 },
  tabela: { colunas: ['CK', 'S', 'R', 'Qf'], div: 3, linhas: [L({ S: 0, R: 0 }, ['↓', 0, 0, 'Qa']), L({ S: 0, R: 1 }, ['↓', 0, 1, 0]), L({ S: 1, R: 0 }, ['↓', 1, 0, 1]), L({ S: 1, R: 1 }, ['↓', 1, 1, '*'])] },
  excitacao: excitacao(['S', 'R'], [[0, 0, 0, '–'], [0, 1, 1, 0], [1, 0, 0, 1], [1, 1, '–', 0]]),
  leitura: leituraDescida((v) => (v.S && v.R ? 'S = R = 1, erro lógico' : v.S ? 'S = 1' : v.R ? 'R = 1' : 'S = R = 0, guarda')),
  textos: ['Um latch SR que só mostra o novo valor na borda do clock.', 'É o ponto de partida para o flip-flop JK, que corrige a combinação proibida.',
    `Com CK = 1, o mestre obedece a S e R. Na descida, o escravo copia o mestre. ${AVISO}`,
    'Mestre: latch SR com clock. Escravo: latch D com o clock invertido.', 'Dois porteiros em uma eclusa: um só abre a sua comporta depois que o outro fecha.',
    'O que acontece se o clock descer com S = R = 1? Teste e explique o X.'],
  desafio: [{ pedido: 'Leve Q a 1 e deixe o clock em 0.', inicial: { S: 0, R: 0, CK: 0 }, certo: (v) => v.Q === 1 && !v.CK, dica: 'S = 1 e um pulso completo: subida e descida.', acerto: 'Q mudou só na descida.', solucao: [{ S: 1 }, { CK: 1 }, { CK: 0 }] }],
};
const FF_JK = {
  id: 'ff-jk', menu: 'Flip-flop JK', nome: 'Flip-flop JK', familia: FF, rotulos: ROT, borda: 'descida', captura: ['J', 'K'],
  expressao: "Qf = J·Qa' + K'·Qa", expressaoFalada: 'Q futuro é J quando Q é 0, ou K negado quando Q é 1', circuito: C_FF_JK, dentro: () => desenhoFFJK(C_FF_JK),
  sinais: [{ net: 'CK' }, { net: 'J' }, { net: 'K' }, { net: 'Qm' }, ...Q2], inicial: { J: 1, K: 1, CK: 0 },
  tabela: { colunas: ['CK', 'J', 'K', 'Qf'], div: 3, linhas: [L({ J: 0, K: 0 }, ['↓', 0, 0, 'Qa']), L({ J: 0, K: 1 }, ['↓', 0, 1, 0]), L({ J: 1, K: 0 }, ['↓', 1, 0, 1]), L({ J: 1, K: 1 }, ['↓', 1, 1, "Qa'"])] },
  excitacao: excitacao(['J', 'K'], [[0, 0, 0, '–'], [0, 1, 1, '–'], [1, 0, '–', 1], [1, 1, '–', 0]]),
  leitura: leituraDescida((v) => (v.J && v.K ? 'J = K = 1, vai inverter' : v.J ? 'J = 1' : v.K ? 'K = 1' : 'J = K = 0, guarda')),
  textos: ['Funciona como o SR, com J no lugar de S e K no de R, mas aceita as duas em 1: nesse caso, <strong>inverte</strong> Q.',
    'É versátil: com ele se montam os flip-flops D (K = J\') e T (J = K).',
    `As saídas voltam para a entrada: J só passa se Q = 0, e K só passa se Q = 1. Assim, S e R do mestre nunca valem 1 juntas. ${AVISO}`,
    'Duas ANDs com a realimentação de Q e Q\', um latch SR como mestre, um latch D como escravo e um inversor no clock.',
    'O interruptor de cordinha do abajur: cada puxão inverte o estado.',
    'Com Q = 0 e CK = 1, ligue e desligue J. Depois desça o clock. Por que Q mudou, se J já estava em 0?'],
  desafio: [
    { pedido: 'Faça Q inverter duas vezes seguidas com J = K = 1.', inicial: { J: 0, K: 0, CK: 0 }, certo: (v, s) => v.Q === 0 && v.J === 1 && v.K === 1 && s.viu((a) => a.Q === 1), dica: 'Ponha J = K = 1 e dê dois pulsos completos.', acerto: '0 → 1 → 0: cada pulso inverteu Q.', solucao: [{ J: 1 }, { K: 1 }, { CK: 1 }, { CK: 0 }, { CK: 1 }, { CK: 0 }] },
    { pedido: 'Capture um pulso: faça Q = 1 com J = 0 no momento da descida.', visao: 'dentro', inicial: { J: 0, K: 0, CK: 0 }, certo: (v, s) => v.Q === 1 && s.evento?.borda === 'descida' && s.antes.Q === 0 && v.J === 0, dica: 'Com CK = 1, ligue J e desligue. Só então desça o clock.', acerto: 'O mestre guardou o pulso de J. É um defeito conhecido do mestre-escravo.', solucao: [{ CK: 1 }, { J: 1 }, { J: 0 }, { CK: 0 }] }],
};
const FF_T = {
  id: 'ff-t', menu: 'Flip-flop T', nome: 'Flip-flop T', familia: FF, rotulos: ROT, borda: 'descida', captura: ['T'],
  expressao: 'Qf = T ⊕ Qa', expressaoFalada: 'Q futuro é T ou exclusivo Q atual', circuito: C_FF_T, dentro: () => desenhoFFT(C_FF_T),
  sinais: [{ net: 'CK' }, { net: 'T' }, ...Q2], inicial: { T: 1, CK: 0 },
  tabela: { colunas: ['CK', 'T', 'Qf', ''], div: 2, linhas: [L({ T: 0 }, ['↓', 0, 'Qa', 'guarda']), L({ T: 1 }, ['↓', 1, "Qa'", 'inverte'])] },
  excitacao: excitacao(['T'], [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]), leitura: leituraDescida((v) => (v.T ? 'T = 1, vai inverter' : 'T = 0, guarda')),
  textos: ['T vem de <em>toggle</em>, alternar: com T = 1, Q se inverte a cada pulso do clock.', 'Contadores e divisores de frequência.',
    'T = 0 mantém Q; T = 1 inverte. Com T sempre em 1, Q muda uma vez por pulso e completa um ciclo a cada dois.',
    'Um flip-flop JK com J e K ligados no mesmo fio. Clique no bloco para abri-lo.', 'O botão liga/desliga de uma TV: o mesmo botão liga e desliga.',
    'Com T = 1, a frequência de Q é que fração da frequência do clock? Confira no diagrama temporal.'],
  desafio: [{ pedido: 'Dê um pulso sem que Q mude, partindo de Q = 1.', inicial: { T: 1, CK: 0 }, estado: 1, certo: (v, s) => v.Q === 1 && s.bordas.descida >= 1 && !s.viu((a) => a.Q === 0), dica: 'Desligue T antes do pulso.', acerto: 'Com T = 0, o pulso passa e o estado fica.', solucao: [{ T: 0 }, { CK: 1 }, { CK: 0 }] }],
};
const NIVEL_BORDA = {
  id: 'nivel-borda', menu: 'Nível × borda', nome: 'Latch × flip-flop', familia: FF, umaVisao: true, nivel: true, captura: ['D'],
  rotulos: { QL: 'Latch D', QS: 'FF de subida', QD: 'FF de descida' }, expressao: 'mesmo D, mesmo CK', expressaoFalada: 'Três circuitos com o mesmo D e o mesmo clock',
  circuito: C_NIVEL_BORDA, dentro: () => desenhoNivelBorda(C_NIVEL_BORDA), inicial: { D: 0, CK: 0 }, bits: ['QL', 'QS', 'QD'],
  sinais: [{ net: 'CK' }, { net: 'D' }, { net: 'QL', nome: 'Latch' }, { net: 'QS', nome: 'Subida' }, { net: 'QD', nome: 'Descida' }],
  tabela: { colunas: ['Circuito', 'Q acompanha D'], div: 1, linhas: [L(null, ['Latch D', 'enquanto CK = 1']), L(null, ['FF de subida', 'só quando CK sobe']), L(null, ['FF de descida', 'só quando CK desce'])] },
  leitura: (v, s) => { const quem = [['QL', 'o latch'], ['QS', 'o flip-flop de subida'], ['QD', 'o flip-flop de descida']].filter(([q]) => s.antes[q] !== v[q]).map(([, n]) => n);
    const que = s.evento?.borda ? `Borda de ${s.evento.borda}` : `D mudou com CK = ${v.CK}`;
    return !s.evento ? 'Mude D e o clock e compare os três.' : `${que}: ${quem.length ? `mudou <b>${quem.join(' e ')}</b>` : '<b>nenhum mudou</b>'}.`; },
  textos: ['Três circuitos de 1 bit com as mesmas entradas, lado a lado.', 'Entender por que registradores usam flip-flops, e não latches.',
    'O latch segue D durante todo o nível 1 do clock. Os flip-flops olham D em um único instante: um na subida, outro na descida.',
    'Um latch D, um flip-flop D e um flip-flop D com o clock invertido. No símbolo, o triângulo indica borda; o círculo antes dele, descida.',
    'O latch é uma janela aberta; o flip-flop é uma fotografia.',
    'Os slides chamam alguns circuitos sensíveis a nível de “flip-flop”. Pela definição daqui, como você os chamaria?'],
  desafio: [
    { pedido: 'Mude só o latch: ele em 1, os flip-flops em 0.', inicial: { D: 0, CK: 0 }, certo: (v) => v.QL === 1 && v.QS === 0 && v.QD === 0, dica: 'Suba o clock com D = 0 e só depois leve D a 1.', acerto: 'A subida já tinha passado; só o latch estava aberto.', solucao: [{ CK: 1 }, { D: 1 }] },
    { pedido: 'Deixe só o flip-flop de subida em 1.', inicial: { D: 0, CK: 0 }, certo: (v) => v.QS === 1 && !v.QL && !v.QD, dica: 'Suba com D = 1 e volte D a 0 antes da descida.', acerto: 'Ele fotografou D = 1 na subida; os outros viram o 0.', solucao: [{ D: 1 }, { CK: 1 }, { D: 0 }] }],
};
const LATCHES_E_FFS = [LATCH_NOR, LATCH_NAND, LATCH_SR_CK, LATCH_D, FF_D, FF_D_LIMPA, FF_SR, FF_JK, FF_T, NIVEL_BORDA];
return { LATCHES_E_FFS };
})();

// ===== src/componentes/registradores.js =====
modulos['src/componentes/registradores.js'] = (() => {
// Fichas dos registradores e contadores. Todos capturam na borda de subida.
const { barramento, numero, palavra } = modulos['src/componentes/ajudas.js'];
const { circuitoRegistrador, circuitoDeslocamento, circuitoContador } = modulos['src/componentes/circuitos-memoria.js'];
const { desenhoColunas, desenhoDeslocamento } = modulos['src/ui/desenho-memoria.js'];

const REG = 'Registradores', CONT = 'Contadores';
const LARGURAS = { param: 'bits', rotulo: 'Quantidade de bits', valores: [4, 8], inicial: 4, texto: (n) => `${n} bits` };
const num = (v, fios) => (fios.some((f) => v[f] === 'X') ? 'X' : numero(v, fios));
const mudou = (v, s, q) => { const [a, b] = [num(s.antes, q), num(v, q)]; return a === b ? `<b>Q continua em ${b}</b>` : `<b>Q passou de ${a} para ${b}</b>`; };
const comNumero = (nome, x, n) => Object.fromEntries(barramento(nome, n).map((f, i) => [f, (x >> (n - 1 - i)) & 1]));

const REGISTRADOR = {
  id: 'registrador', menu: 'Registrador', nome: 'Registrador com carga', familia: REG, umaVisao: true, borda: 'subida', opcoes: LARGURAS, rotulos: { CL: 'Limpa' },
  expressao: 'Carga = 1: Qf = D', expressaoFalada: 'Com Carga em 1, Q futuro é D',
  criar(n) {
    const circuito = circuitoRegistrador(n), D = barramento('D', n), Q = barramento('Q', n), exemplo = n === 4 ? 10 : 75;
    return { circuito, bits: Q, dentro: (e) => desenhoColunas(circuito, { n, registra: true }, e), inicial: { ...comNumero('D', exemplo, n), Carga: 1, CK: 0, CL: 1 },
      sinais: [{ net: 'CK' }, { fios: D, nome: 'D' }, { net: 'Carga' }, { net: 'CL', nome: 'Limpa' }, { fios: Q, nome: 'Q' }],
      tabela: { colunas: ['Limpa', 'Carga', 'CK', 'Qf'], div: 3, linhas: [{ quando: { CL: 0 }, celulas: [0, '–', '–', 0] }, { quando: { CL: 1, Carga: 0 }, celulas: [1, 0, '↑', 'Qa'] }, { quando: { CL: 1, Carga: 1 }, celulas: [1, 1, '↑', 'D'] }] },
      leitura: (v, s) => (!v.CL ? `<b>Limpa = 0</b> zera os ${n} bits na hora. ${mudou(v, s, Q)}.`
        : s.evento?.borda === 'subida' ? (v.Carga ? `Subida com Carga = 1: D = ${num(v, D)} foi <b>carregado</b>. ${mudou(v, s, Q)}.` : `Subida com Carga = 0: cada flip-flop regravou o próprio Q. ${mudou(v, s, Q)}.`)
          : `Guardado: <b>${palavra(v, Q)} = ${num(v, Q)}</b>. ${v.Carga ? `Na próxima subida entra D = ${num(v, D)}.` : 'Com Carga = 0, D é ignorado.'}`),
      desafio: [
        { pedido: `Guarde o número ${n === 4 ? 6 : 20}.`, inicial: { ...comNumero('D', 0, n), Carga: 0, CK: 0, CL: 1 }, certo: (v) => num(v, Q) === (n === 4 ? 6 : 20), dica: 'Escreva o número em D, ligue Carga e dê uma subida de clock.', acerto: 'Todos os bits entraram na mesma borda.', solucao: [{ ...comNumero('D', n === 4 ? 6 : 20, n), Carga: 1 }, { CK: 1 }] },
        { pedido: 'Com 9 guardado, dê um pulso sem perder o valor.', inicial: { ...comNumero('D', 3, n), Carga: 1, CK: 0, CL: 1 }, estado: 9, certo: (v, s) => num(v, Q) === 9 && s.bordas.subida > 0 && num(v, D) !== 9, dica: 'Desligue Carga antes do pulso.', acerto: 'O clock não parou: cada bit recebeu de volta o próprio valor.', solucao: [{ Carga: 0 }, { CK: 1 }] }] };
  },
  textos: ['Um grupo de flip-flops D com o mesmo clock. Guarda um número inteiro de uma vez.', 'Guardar operandos, endereços e resultados. O acumulador e o PC do Neander são registradores de 8 bits.',
    'Com Carga = 1, o MUX leva D ao flip-flop. Com Carga = 0, leva o próprio Q de volta: o clock continua batendo, mas o valor não muda. Limpa = 0 zera tudo sem esperar o clock.',
    'Por bit: um MUX 2:1 e um flip-flop D com Limpa. Clique em um bloco para abri-lo.', 'O visor de uma balança que congela o peso quando você aperta “memória”.',
    'Por que é melhor usar Carga com um MUX do que simplesmente desligar o clock?'],
};
const DESLOCAMENTO = {
  id: 'deslocamento', menu: 'Deslocamento', nome: 'Registrador de deslocamento', familia: REG, umaVisao: true, borda: 'subida', opcoes: LARGURAS, rotulos: { E: 'Entrada' }, captura: ['E'],
  expressao: 'Entrada → Q → Q → …', expressaoFalada: 'A cada subida, cada bit passa para o flip-flop à direita',
  criar(n) {
    const circuito = circuitoDeslocamento(n), Q = barramento('Q', n);
    return { circuito, bits: Q, dentro: (e) => desenhoDeslocamento(circuito, n, e), inicial: { E: 1, CK: 0 },
      sinais: [{ net: 'CK' }, { net: 'E', nome: 'Entrada' }, ...(n === 4 ? Q.map((net) => ({ net })) : [{ fios: Q, nome: 'Q', binario: true }])],
      tabela: { colunas: ['CK', 'Entrada', `${Q[0]} recebe`, 'demais'], div: 2, linhas: [{ quando: { E: 0 }, celulas: ['↑', 0, 0, 'vizinho'] }, { quando: { E: 1 }, celulas: ['↑', 1, 1, 'vizinho'] }] },
      leitura: (v, s) => (s.evento?.borda === 'subida' ? `Subida: tudo andou uma casa para a direita. ${palavra(s.antes, Q)} → <b>${palavra(v, Q)}</b>. Entrou ${v.E} e saiu ${s.antes.Q0}.` : `Conteúdo: <b>${palavra(v, Q)}</b>. Na próxima subida entra ${v.E} à esquerda.`),
      desafio: [
        { pedido: 'Leve um único 1 até Q0, com os outros bits em 0.', inicial: { E: 0, CK: 0 }, certo: (v) => num(v, Q) === 1, dica: `Entre com 1 por uma só subida; depois, mantenha 0 por mais ${n - 1}.`, acerto: `O bit levou ${n} subidas para atravessar o registrador.`,
          solucao: [{ E: 1 }, { CK: 1 }, { CK: 0 }, { E: 0 }, ...Array.from({ length: n - 1 }, () => [{ CK: 1 }, { CK: 0 }]).flat()] }] };
  },
  textos: ['Flip-flops em fila: a saída de um é a entrada do próximo. A cada pulso, os bits andam uma casa.', 'Comunicação serial, que envia um bit por vez, e deslocamentos na ULA: andar uma casa para a direita divide o número por 2.',
    'Na subida, todos capturam ao mesmo tempo o valor que o vizinho tinha <strong>antes</strong> da borda. Por isso o bit anda só uma casa por pulso.',
    'Flip-flops D com o mesmo clock. O bit entra à esquerda, em Q mais significativo, e sai em Q0.', 'Letreiros luminosos em que a mensagem corre pela tela.',
    'Troque, na imaginação, os flip-flops por latches D. O que aconteceria com o bit enquanto CK = 1?'],
};

const linhasContador = (m, proximo) => Array.from({ length: m }, (_, q) => ({ estado: q, celulas: [q, q.toString(2).padStart(4, '0'), proximo(q)] }));
const contador = (dados, circuito, opcoes, m, proximo) => {
  const Q = barramento('Q', 4);
  return { circuito, bits: Q, dentro: () => desenhoColunas(circuito, { n: 4, ...opcoes }), inicial: { CK: 0 }, borda: 'subida', umaVisao: true, familia: CONT, rotulos: {},
    sinais: [{ net: 'CK' }, { net: 'Q0' }, { net: 'Q1' }, { net: 'Q2' }, { net: 'Q3' }, { fios: Q, nome: 'Q' }],
    tabela: { colunas: ['Qa', 'binário', 'Qf'], div: 2, linhas: linhasContador(m, proximo) },
    leitura: (v, s) => (s.evento?.borda === 'subida' ? `Subida: ${mudou(v, s, Q)}. ${dados.virada(num(s.antes, Q), num(v, Q))}` : `Contagem: <b>${palavra(v, Q)} = ${num(v, Q)}</b>. O próximo valor, ${proximo(num(v, Q))}, já está pronto na entrada dos flip-flops.`), ...dados };
};
const CRESCENTE = { id: 'contador-crescente', menu: 'Crescente', nome: 'Contador crescente', expressao: 'Qf = Qa + 1', expressaoFalada: 'Q futuro é Q atual mais 1',
  ...contador({ virada: (a) => (a === 15 ? 'Depois de 15, a contagem recomeça em 0.' : '') }, circuitoContador(), {}, 16, (q) => (q + 1) % 16),
  textos: ['Conta os pulsos do clock em binário: 0, 1, 2... até 15, e recomeça.', 'Contar eventos, medir tempo e gerar endereços em sequência. O PC do processador é um contador.',
    'Os meios somadores calculam Q + 1 o tempo todo. Na subida, os flip-flops guardam esse resultado, e o cálculo recomeça com o novo valor.',
    'O incremento do laboratório combinacional mais um registrador, em laço. Um circuito calcula; o outro lembra.', 'O contador de voltas de uma esteira ou de passos em um relógio.',
    'Compare Q0, Q1, Q2 e Q3 no diagrama temporal. Que relação há entre as frequências?'],
  desafio: [{ pedido: 'Faça a contagem passar de 15 para 0.', inicial: { CK: 0 }, estado: 13, certo: (v, s) => num(v, barramento('Q', 4)) === 0 && s.bordas.subida > 0, dica: 'Continue dando pulsos: faltam três.', acerto: '1111 + 1 não cabe em 4 bits, e a contagem volta a 0000.', solucao: [{ CK: 1 }, { CK: 0 }, { CK: 1 }, { CK: 0 }, { CK: 1 }] }] };
const DECRESCENTE = { id: 'contador-decrescente', menu: 'Decrescente', nome: 'Contador decrescente', expressao: 'Qf = Qa − 1', expressaoFalada: 'Q futuro é Q atual menos 1',
  ...contador({ virada: (a) => (a === 0 ? 'Antes de 0 vem 15: a contagem deu a volta.' : '') }, circuitoContador({ desce: true }), {}, 16, (q) => (q + 15) % 16),
  textos: ['Conta para trás: 15, 14, 13... até 0, e volta a 15.', 'Temporizadores: carrega-se um tempo e conta-se até zero.',
    'Cada bloco −1 subtrai do bit o empréstimo que vem da direita. Um bit só muda quando todos os menos significativos são 0.', 'Quatro subtratores de 1 bit e quatro flip-flops D.', 'O cronômetro regressivo do micro-ondas.',
    'Que alteração faria este contador parar em 0, como no micro-ondas?'],
  desafio: [{ pedido: 'Conte até 0, partindo de 3.', inicial: { CK: 0 }, estado: 3, certo: (v) => num(v, barramento('Q', 4)) === 0, dica: 'São três pulsos.', acerto: '3, 2, 1, 0.', solucao: [{ CK: 1 }, { CK: 0 }, { CK: 1 }, { CK: 0 }, { CK: 1 }] }] };
const MODULO = { id: 'contador-modulo', menu: 'Módulo N', nome: 'Contador de módulo N', familia: CONT, umaVisao: true, borda: 'subida', expressao: 'conta de 0 a N − 1', expressaoFalada: 'Conta de 0 até N menos 1',
  opcoes: { param: 'mod', rotulo: 'Módulo', valores: Array.from({ length: 15 }, (_, i) => i + 2), inicial: 10, texto: (n) => `Módulo ${n}` },
  criar(m) {
    const Q = barramento('Q', 4), dados = contador({ virada: (a) => (a === m - 1 ? `Q era ${m - 1}, o detector pôs <b>segue = 0</b> e a contagem voltou a 0.` : '') }, circuitoContador({ modulo: m }), { modulo: m }, m, (q) => (q + 1) % m);
    return { ...dados, sinais: [...dados.sinais, { net: 'segue' }],
      desafio: [{ pedido: `Complete um ciclo: volte a 0 depois de ${m - 1}.`, inicial: { CK: 0 }, estado: Math.max(0, m - 3), certo: (v, s) => num(v, Q) === 0 && s.viu((a) => num(a, Q) === m - 1), dica: 'Dê pulsos e observe “segue”.', acerto: `São ${m} estados, de 0 a ${m - 1}.`, solucao: Array.from({ length: 3 }, () => [{ CK: 1 }, { CK: 0 }]).flat() }] };
  },
  textos: ['Conta N valores, de 0 a N − 1, e recomeça. Escolha N entre 2 e 16.', 'Relógios digitais: módulo 10 para as unidades e módulo 6 para as dezenas de minutos e segundos.',
    'Um detector reconhece o último valor e põe “segue” em 0. As ANDs bloqueiam a soma, e a próxima subida grava 0.', 'O contador crescente com quatro ANDs e um detector. Etiquetas de mesmo nome são o mesmo fio.',
    'O dígito das unidades de segundo: depois do 9 vem o 0.', 'Por que o detector só precisa olhar os bits que valem 1 em N − 1?'],
};
const REGISTRADORES_E_CONTADORES = [REGISTRADOR, DESLOCAMENTO, CRESCENTE, DECRESCENTE, MODULO];
return { REGISTRADORES_E_CONTADORES };
})();

// ===== src/componentes/catalogo-sequencial.js =====
modulos['src/componentes/catalogo-sequencial.js'] = (() => {
// Catálogo dos circuitos sequenciais.
const { LATCHES_E_FFS } = modulos['src/componentes/latches.js'];
const { REGISTRADORES_E_CONTADORES } = modulos['src/componentes/registradores.js'];

const CATALOGO_SEQ = [...LATCHES_E_FFS, ...REGISTRADORES_E_CONTADORES];

const montadas = new Map();
/** Ficha pronta. `escolha(param)` devolve o valor pedido para a opção da ficha (bits, módulo). */
function fichaSeq(id, escolha = () => undefined) {
  const base = CATALOGO_SEQ.find((f) => f.id === id);
  if (!base) return undefined;
  if (!base.opcoes) return { bits: ['Q'], ...base };
  const { param, valores, inicial } = base.opcoes, pedido = Number(escolha(param)), n = valores.includes(pedido) ? pedido : inicial;
  const chave = `${id}/${n}`;
  if (!montadas.has(chave)) montadas.set(chave, { ...base, ...base.criar(n), opcao: n });
  return montadas.get(chave);
}
/** Número -> valores dos bits de estado da ficha. */
const estadoDe = (ficha, x = 0) => Object.fromEntries(ficha.bits.map((b, i) => [b, (x >> (ficha.bits.length - 1 - i)) & 1]));
return { CATALOGO_SEQ, fichaSeq, estadoDe };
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

// ===== src/ui/tempo.js =====
modulos['src/ui/tempo.js'] = (() => {
// Diagrama temporal em SVG. Cada coluna é um acontecimento (uma borda do clock
// ou uma mudança de entrada), e não um intervalo de tempo fixo.
const texto = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Valor de um sinal na amostra: 0, 1, X ou, para um grupo de fios, o número. */
function lerSinal(s, v) {
  if (!s.fios) return v[s.net];
  const bits = s.fios.map((f) => v[f]).join('');
  return bits.includes('X') ? 'X' : s.binario ? bits : parseInt(bits, 2);
}

/**
 * sinais: { net, nome? } ou { fios, nome, binario? }.
 * largura e rem em px; borda: 'subida' | 'descida' marca as capturas;
 * nivel: sombreia as colunas em que CK = 1 (latch aberto).
 */
function svgTempo(sinais, amostras, { largura, rem, borda, nivel }) {
  const nomes = sinais.map((s) => s.nome ?? s.net);
  const x0 = Math.ceil((Math.max(...nomes.map((n) => n.length)) * 0.56 + 1) * rem), col = (sinais.some((s) => s.binario) ? 2.4 : 1.9) * rem, alt = 1.6 * rem, topo = 1.05 * rem, amp = 1.0 * rem;
  const cabem = Math.max(2, Math.floor((largura - x0 - 4) / col)), vistas = amostras.slice(-cabem), n = vistas.length;
  const altura = topo + sinais.length * alt + 0.2 * rem, x = (i) => (x0 + i * col).toFixed(1);
  const partes = [];
  if (nivel) vistas.forEach((a, i) => { if (a.v.CK === 1) partes.push(`<rect class="aberto" x="${x(i)}" y="0" width="${(col + 0.5).toFixed(1)}" height="${altura}"/>`); });
  if (borda) vistas.forEach((a, i) => { if (a.borda === borda) partes.push(`<path class="captura" d="M${x(i)} ${topo * 0.9}V${altura}"/><text class="seta" x="${x(i)}" y="${topo * 0.8}">${borda === 'subida' ? '↑' : '↓'}</text>`); });
  sinais.forEach((s, k) => {
    const cima = topo + k * alt + 0.3 * rem, baixo = cima + amp, meio = (cima + baixo) / 2;
    const y = (v) => (v === 1 ? cima : v === 0 ? baixo : meio);
    partes.push(`<text class="nome" x="${x0 - 0.5 * rem}" y="${(meio + 0.3 * rem).toFixed(1)}">${texto(nomes[k])}</text>`);
    // junta colunas vizinhas de mesmo valor em um só trecho
    const trechos = [];
    vistas.forEach((a, i) => { const v = lerSinal(s, a.v), u = trechos.at(-1); if (u && u.v === v) u.ate = i + 1; else trechos.push({ v, de: i, ate: i + 1 }); });
    trechos.forEach((t, i) => {
      const a = x(t.de), b = x(t.ate);
      if (s.fios) {
        const rotulo = String(t.v), cabe = rotulo.length * 0.5 * rem < (t.ate - t.de) * col - 0.4 * rem, d = 0.2 * rem, xa = Number(a), xb = Number(b);
        partes.push(`<path class="palavra" ${t.v === 'X' ? 'data-v="X"' : ''} d="M${a} ${meio}L${xa + d} ${cima}H${xb - d}L${b} ${meio}L${xb - d} ${baixo}H${xa + d}Z"/>${cabe ? `<text class="numero" x="${((xa + xb) / 2).toFixed(1)}" y="${(meio + 0.28 * rem).toFixed(1)}">${rotulo}</text>` : ''}`);
        return;
      }
      if (i) partes.push(`<path class="salto" d="M${a} ${y(trechos[i - 1].v)}V${y(t.v)}"/>`);
      if (t.v === 'X') partes.push(`<rect class="indefinido" x="${a}" y="${cima}" width="${(b - a).toFixed(1)}" height="${amp}"/><text class="numero" x="${((Number(a) + Number(b)) / 2).toFixed(1)}" y="${(meio + 0.28 * rem).toFixed(1)}">X</text>`);
      else partes.push(`<path class="onda" data-v="${t.v}" d="M${a} ${y(t.v)}H${b}"/>`);
    });
  });
  const agora = sinais.map((s, k) => `${nomes[k]} ${lerSinal(s, vistas[n - 1].v)}`).join(', ');
  return `<svg class="tempo" style="font-size:${rem.toFixed(1)}px" viewBox="0 0 ${largura} ${altura.toFixed(1)}" width="${largura}" height="${altura.toFixed(1)}" role="img" aria-label="Diagrama temporal. Valores atuais: ${texto(agora)}">${partes.join('')}</svg>`;
}
return { lerSinal, svgTempo };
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

// ===== src/sequenciais/main.js =====
modulos['src/sequenciais/main.js'] = (() => {
// Página dos circuitos sequenciais: liga catálogo, sessão (clock) e desenho.
const { criarSessao } = modulos['src/nucleo/sessao.js'];
const { CATALOGO_SEQ, fichaSeq, estadoDe } = modulos['src/componentes/catalogo-sequencial.js'];
const { iniciarAparencia, iniciarApresentacao } = modulos['src/ui/aparencia.js'];
const { desenharCircuito, pintarCircuito, ligarEntradas } = modulos['src/ui/desenho.js'];
const { desenhoSimbolo } = modulos['src/ui/desenho-memoria.js'];
const { svgTempo } = modulos['src/ui/tempo.js'];
const { controleDeZoom, zoomDoCircuito } = modulos['src/ui/zoom.js'];
const { el, quadroEstreito, htmlTextos, montarMenu, marcarMenu, mostrarDesafio, desafioDe, emMissao } = modulos['src/ui/comum.js'];

const INICIAL = 'latch-sr-nor';
const zoom = zoomDoCircuito(el('quadro'), el('zoom'));
const estado = { ficha: null, visao: 'simbolo', sessao: null, desenho: null, etapa: -1, mexeu: false, feito: false, relogio: null };
const zoomTempo = controleDeZoom(el('zoom-tempo'), { nome: 'diagrama temporal', max: 200, aoMudar: () => { if (estado.sessao) desenharTempo(); } });
zoomTempo.definir(100);
const bit = (v) => (v === 1 ? 1 : 0); // X não cabe no endereço
const numeroDe = (ficha, v) => parseInt(ficha.bits.map((b) => bit(v[b])).join(''), 2);

// ---------- endereço: #/ff-d/dentro?D=1&CK=0&Q=1 ou #/contador-modulo?mod=6&CK=0&Q=3 ----------
function lerEndereco() {
  const [caminho, busca = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [id, visao] = caminho.split('/'), params = new URLSearchParams(busca);
  const ficha = fichaSeq(id, (p) => params.get(p)) ?? fichaSeq(INICIAL), { entradas } = ficha.circuito;
  const informadas = entradas.some((e) => params.has(e)), q = Number(params.get('Q'));
  return {
    ficha, visao: ficha.umaVisao || visao === 'dentro' ? 'dentro' : 'simbolo',
    entradas: informadas ? Object.fromEntries(entradas.map((e) => [e, params.get(e) === '1' ? 1 : 0])) : ficha.inicial,
    mestre: fioMestre(ficha) && params.has('Qm') ? { [fioMestre(ficha)]: params.get('Qm') === '1' ? 1 : 0 } : {},
    q: Number.isInteger(q) && q > 0 && q < limite(ficha) ? q : 0,
  };
}
const limite = (ficha) => (ficha.opcoes?.param === 'mod' ? ficha.opcao : 2 ** ficha.bits.length);
function gravarEndereco() {
  const { ficha, visao, sessao } = estado;
  const params = new URLSearchParams({ ...(ficha.opcoes ? { [ficha.opcoes.param]: ficha.opcao } : {}), ...sessao.entradas, Q: numeroDe(ficha, sessao.valores) });
  if (fioMestre(ficha) && sessao.entradas.CK) params.set('Qm', bit(sessao.valores[fioMestre(ficha)]));
  try { history.replaceState(null, '', `#/${ficha.id}${visao === 'dentro' && !ficha.umaVisao ? '/dentro' : ''}?${params}`); } catch { /* endereço é só conveniência */ }
}

// ---------- montagem ----------
const novaSessao = (entradas, q = 0, mestre = {}) => { estado.sessao = criarSessao(estado.ficha.circuito, entradas, { ...estadoDe(estado.ficha, q), ...mestre }); };
/** Nos que mudam na descida, com CK = 1 o mestre pode já ter um bit diferente de Q. */
const fioMestre = (ficha) => (ficha.borda !== 'descida' ? null : ficha.id === 'ff-t' ? 'jk.Qm' : 'Qm');
/** Tecla de cada entrada: a letra do rótulo (S' também atende por S). */
const teclaDe = (e) => /^([A-Z])n?$/.exec(e)?.[1];

function montar() {
  const { ficha, visao } = estado, dentro = visao === 'dentro', temClock = ficha.circuito.entradas.includes('CK');
  el('nome').textContent = ficha.nome;
  el('expressao').innerHTML = `<span>${ficha.expressao}</span>`;
  el('expressao').setAttribute('aria-label', ficha.expressaoFalada);
  el('ficha').innerHTML = htmlTextos(ficha.textos);
  marcarMenu(ficha.id);

  el('abas').hidden = !!ficha.umaVisao;
  el('aba-dentro').textContent = `Por dentro do ${ficha.borda ? 'flip\u2011flop' : 'latch'}`;
  for (const b of el('abas').children) {
    b.setAttribute('aria-selected', b.dataset.visao === visao);
    b.tabIndex = b.dataset.visao === visao ? 0 : -1;
  }
  const { opcoes } = ficha, poucas = opcoes && opcoes.valores.length <= 4;
  el('tamanhos').hidden = !poucas;
  el('tamanhos').innerHTML = poucas ? opcoes.valores.map((n) => `<button data-opcao="${n}" aria-pressed="${n === ficha.opcao}">${opcoes.texto(n)}</button>`).join('') : '';
  el('opcao').hidden = !opcoes || poucas;
  if (opcoes && !poucas) { el('opcao').innerHTML = opcoes.valores.map((n) => `<option value="${n}">${opcoes.texto(n)}</option>`).join(''); el('opcao').value = ficha.opcao; el('opcao').setAttribute('aria-label', opcoes.rotulo); }

  document.querySelectorAll('[data-clock]').forEach((n) => { n.hidden = !temClock; });
  el('soltar').hidden = !ficha.soltar;
  if (ficha.soltar) {
    el('soltar').textContent = ficha.soltar.rotulo;
    el('soltar').title = `Disponível quando ${Object.entries(ficha.soltar.quando).map(([k, x]) => `${ficha.rotulos[k] ?? k} = ${x}`).join(' e ')}`;
  }
  el('realimentacao').hidden = !(dentro && ficha.circuito.memoria);

  estado.estreito = quadroEstreito();
  estado.desenho = dentro ? ficha.dentro(estado.estreito) : desenhoSimbolo(ficha.circuito, ficha.rotulos, ficha.borda);
  el('quadro').setAttribute('aria-labelledby', ficha.umaVisao ? 'nome' : `aba-${visao}`);
  el('quadro').innerHTML = desenharCircuito(estado.desenho, { titulo: dentro ? `${ficha.nome} por dentro` : `Símbolo: ${ficha.nome}`, rotulos: ficha.rotulos });
  zoom.desenho(estado.desenho.caixa, `${ficha.id}/${ficha.opcao}/${visao}`);
  ligarEntradas(el('quadro').firstElementChild, alternar, abrirBloco);
  const letras = ficha.circuito.entradas.map(teclaDe).filter(Boolean);
  el('dica-teclas').textContent = letras.length || temClock ? ` Teclado: ${[...letras, ...(temClock ? ['C (clock)'] : [])].join(', ')}.` : '';
  el('dica-blocos').textContent = estado.desenho.blocos.some((b) => b.ficha) ? ' e nos blocos' : '';

  el('titulo-tabela').textContent = ficha.familia === 'Latches' || ficha.familia === 'Flip-flops' ? 'Tabela característica' : 'Tabela de estados';
  el('legenda-latch').hidden = !ficha.nivel;
  el('legenda-borda').hidden = !ficha.borda;
  el('legenda-borda').textContent = `${ficha.borda === 'subida' ? '↑' : '↓'} borda de ${ficha.borda}: momento da captura`;
  el('tabela').innerHTML = htmlTabela(ficha.tabela);
  el('tabela').classList.toggle('por-extenso', ficha.id === 'nivel-borda');
  const usa = (s) => JSON.stringify([ficha.tabela.colunas, ficha.tabela.linhas.map((l) => l.celulas), ficha.excitacao]).includes(s);
  el('nota-tabela').textContent = [usa('"Qa') && 'Qa: valor atual.', 'Qf: valor futuro.', usa('"–"') && '–: tanto faz.', usa('"*"') && '*: erro lógico.'].filter(Boolean).join(' ');
  el('nota-tabela').hidden = ficha.id === 'nivel-borda';
  el('bloco-excitacao').hidden = !ficha.excitacao;
  if (ficha.excitacao) el('excitacao').innerHTML = htmlTabela({ ...ficha.excitacao, linhas: ficha.excitacao.linhas.map((celulas) => ({ celulas })) });
  atualizar(false);
}
function htmlTabela({ colunas, div, linhas }) {
  const classe = (i) => (i === div ? ' class="div"' : '');
  return `<thead><tr>${colunas.map((c, i) => `<th scope="col"${classe(i)}>${c}</th>`).join('')}</tr></thead><tbody>${linhas.map((l, i) => {
    const usavel = l.quando || l.estado !== undefined;
    return `<tr data-linha="${i}"${usavel ? '' : ' class="parada"'}>${l.celulas.map((c, j) => `<td${classe(j)}>${!j && usavel ? `<button aria-label="${l.quando ? 'Usar as entradas da' : 'Começar no estado da'} linha ${i + 1}">${c}</button>` : c}</td>`).join('')}</tr>`;
  }).join('')}</tbody>`;
}

// ---------- atualização (a cada acontecimento) ----------
function atualizar(animar = true) {
  const { ficha, sessao, desenho, visao } = estado, v = sessao.valores;
  const mudou = new Set(animar ? Object.keys(v).filter((f) => sessao.antes[f] !== v[f]) : []);
  pintarCircuito(el('quadro').firstElementChild, desenho, v, { mudou });
  el('leitura').innerHTML = ficha.leitura(v, sessao);

  const marcar = (tabela, vale) => { for (const tr of tabela.tBodies[0]?.rows ?? []) {
    const atual = vale(tr.dataset.linha);
    tr.classList.toggle('atual', atual); tr.toggleAttribute('aria-current', atual);
    if (atual && tabela === el('tabela')) mostrarLinha(tr);
  } };
  const q = numeroDe(ficha, v), certo = ficha.bits.every((b) => v[b] !== 'X');
  marcar(el('tabela'), (i) => { const l = ficha.tabela.linhas[i]; return l.quando ? Object.entries(l.quando).every(([k, x]) => v[k] === x) : l.estado !== undefined && certo && l.estado === q; });
  if (ficha.excitacao) marcar(el('excitacao'), (i) => { const [a, f] = ficha.excitacao.linhas[i]; return sessao.evento?.borda === ficha.borda && sessao.antes.Q === a && v.Q === f; });

  const ler = (x) => ficha.bits.map((b) => x[b]).join('');
  for (const [id, x] of [['estado-antes', sessao.antes], ['estado-agora', v]]) {
    el(id).innerHTML = [...ler(x)].map((b) => `<b data-v="${b}">${b}</b>`).join('');
  }
  el('pulsos').textContent = `${Math.min(sessao.bordas.subida, sessao.bordas.descida)}`;
  if (ficha.soltar) el('soltar').disabled = !Object.entries(ficha.soltar.quando).every(([k, x]) => sessao.entradas[k] === x);
  desenharTempo();

  const atual = desafioDe(ficha)[estado.etapa];
  if (atual && estado.mexeu && !estado.feito) estado.feito = !!atual.certo(v, sessao);
  mostrarDesafio({ passos: desafioDe(ficha), etapa: estado.etapa, acertou: estado.feito, preparar: prepararEtapa, encerrar: () => { Object.assign(estado, { etapa: -1, feito: false }); atualizar(false); },
    retorno: !atual ? 'O circuito é preparado para cada tarefa, e a resposta aparece na hora.' : estado.feito ? `Certo! ${atual.acerto}` : estado.mexeu ? atual.erro?.(v, sessao) ?? `Ainda falta. Dica: ${atual.dica}` : 'Use as entradas e o clock para tentar.' });
  if (!estado.relogio) gravarEndereco();
}
function desenharTempo() {
  const { ficha, sessao } = estado, caixa = el('tempo');
  const sinais = ficha.sinais.map((s) => ({ ...s, nome: s.nome ?? ficha.rotulos[s.net] ?? s.net }));
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) * (document.documentElement.hasAttribute('data-apresentar') ? 0.72 : 1) * zoomTempo.fator; // na TV, o circuito fica com o espaço
  caixa.innerHTML = svgTempo(sinais, sessao.amostras, { largura: Math.max(200, caixa.clientWidth), rem, borda: ficha.borda, nivel: ficha.nivel })
    + (sessao.amostras.length === 1 ? `<p class="nota convite">Mude uma entrada${ficha.circuito.entradas.includes('CK') ? ' ou o clock' : ''}: cada mudança vira uma coluna aqui.</p>` : '');
}
/** Rola só a caixa da tabela, nunca a página. */
function mostrarLinha(tr) {
  const caixa = el('caixa-tabela'), alto = tr.offsetTop - el('tabela').tHead.offsetHeight;
  if (alto < caixa.scrollTop || tr.offsetTop + tr.offsetHeight > caixa.scrollTop + caixa.clientHeight) caixa.scrollTop = alto - caixa.clientHeight / 3;
}

// ---------- ações ----------
function mudar(novas) { estado.mexeu = true; estado.sessao.mudar(novas); atualizar(); }
function alternar(nome) { mudar({ [nome]: estado.sessao.entradas[nome] ? 0 : 1 }); }
function reiniciar(q = 0) {
  parar();
  const passo = desafioDe(estado.ficha)[estado.etapa];
  if (passo) return prepararEtapa(estado.etapa);
  novaSessao(estado.ficha.inicial, q);
  estado.mexeu = false;
  atualizar(false);
}
function parar() {
  clearInterval(estado.relogio);
  estado.relogio = null;
  el('iniciar').textContent = '▶ Iniciar';
  el('leitura').setAttribute('aria-live', 'polite');
}
function iniciar() {
  parar();
  el('iniciar').textContent = '❚❚ Pausar';
  el('leitura').setAttribute('aria-live', 'off'); // o leitor de tela não acompanharia
  estado.relogio = setInterval(() => alternar('CK'), 500 / Number(el('frequencia').value));
}
function trocarVisao(visao) { estado.visao = visao; montar(); }
/** Abre o bloco com o que ele recebe e guarda agora. O símbolo abre a visão interna. */
function abrirBloco(id) {
  if (id === 'simbolo') return trocarVisao('dentro');
  const b = estado.ficha.circuito.portas.find((p) => p.id === id), v = estado.sessao.valores;
  const params = new URLSearchParams(Object.entries(b.entradas).map(([pino, fio]) => [pino, bit(v[fio])]));
  if (b.pagina) { parar(); gravarEndereco(); location.href = `../${b.pagina}/index.html#/${b.ficha}?${params}`; return; }
  params.set('Q', bit(v[b.saidas.Q]));
  if (v.CK && `${id}.Qm` in v) params.set('Qm', bit(v[`${id}.Qm`]));
  parar(); gravarEndereco();
  location.hash = `#/${b.ficha}${b.ficha.startsWith('ff-') ? '/dentro' : ''}?${params}`;
}
/** Percorre o laço: Q entra na outra porta, e Q' volta. */
function seguirRealimentacao() {
  const { ficha, sessao: { valores: v }, desenho } = estado, svg = el('quadro').firstElementChild;
  desenho.fios.forEach((f, i) => {
    const pulso = svg.querySelector(`[data-pulso="${i}"]`);
    pulso.classList.remove('vai');
    if (f.net !== 'Q' && f.net !== 'nQ') return;
    pulso.style.setProperty('--ordem', f.net === 'Q' ? 0 : 3);
    pulso.getBoundingClientRect(); pulso.classList.add('vai');
  });
  const tipo = ficha.circuito.portas.find((p) => p.id === 'n1').tipo, seguro = v.Q !== 'X' && v.nQ !== 'X' && v.Q !== v.nQ;
  el('leitura').innerHTML = seguro ? `<b>Q = ${v.Q}</b> entra na ${tipo} de baixo, que responde <b>Q' = ${v.nQ}</b>. Q' volta para a ${tipo} de cima, que responde <b>Q = ${v.Q}</b>. Um valor sustenta o outro: é assim que o bit fica guardado.`
    : `Aqui o laço não guarda um bit: Q = ${v.Q} e Q' = ${v.nQ} não são opostos. Leve o latch a um estado válido primeiro.`;
}
function prepararEtapa(etapa) {
  parar();
  const { ficha } = estado, passo = desafioDe(ficha)[etapa];
  Object.assign(estado, { etapa, mexeu: false, feito: false, visao: passo.visao ?? (ficha.umaVisao ? 'dentro' : estado.visao) });
  novaSessao(passo.inicial, passo.estado);
  montar();
}
function trocarOpcao(n) { parar(); location.hash = `#/${estado.ficha.id}?${estado.ficha.opcoes.param}=${n}`; }

// ---------- eventos ----------
el('abas').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.visao; if (v) trocarVisao(v); });
el('abas').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  trocarVisao(estado.visao === 'simbolo' ? 'dentro' : 'simbolo');
  el('abas').querySelector('[aria-selected="true"]').focus();
});
el('tamanhos').addEventListener('click', (e) => { const n = e.target.closest('button')?.dataset.opcao; if (n) trocarOpcao(n); });
el('opcao').onchange = (e) => trocarOpcao(e.target.value);
el('iniciar').onclick = () => (estado.relogio ? parar() || gravarEndereco() : iniciar());
el('frequencia').onchange = () => { if (estado.relogio) iniciar(); };
el('borda').onclick = () => { parar(); alternar('CK'); };
el('pulso').onclick = () => {
  parar();
  estado.mexeu = true;
  // nos sensíveis a nível, a borda a que se deve a mudança não é única: fica a última
  estado.sessao.pulso(estado.ficha.borda, atualizar);
  atualizar();
};
el('reiniciar').onclick = () => reiniciar();
el('soltar').onclick = () => mudar(estado.ficha.soltar.para);
el('realimentacao').onclick = seguirRealimentacao;
el('tabela').addEventListener('click', (e) => {
  const l = estado.ficha.tabela.linhas[e.target.closest('tr')?.dataset.linha];
  if (l?.quando) mudar(l.quando);
  else if (l?.estado !== undefined && emMissao(estado.ficha)) { // na trilha, a tarefa continua valendo a partir do estado escolhido
    parar(); novaSessao(estado.ficha.inicial, l.estado);
    Object.assign(estado, { etapa: 0, mexeu: true, feito: false }); atualizar(false);
  } else if (l?.estado !== undefined) { Object.assign(estado, { etapa: -1, feito: false }); reiniciar(l.estado); }
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('select, input, textarea')) return;
  const tecla = e.key.toUpperCase(), { entradas } = estado.ficha.circuito;
  if (tecla === 'C' && entradas.includes('CK')) return alternar('CK');
  const nome = entradas.find((n) => teclaDe(n) === tecla);
  if (nome) alternar(nome);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && estado.relogio) { parar(); gravarEndereco(); } });
function abrirEndereco() {
  parar();
  const { ficha, visao, entradas, q, mestre } = lerEndereco();
  Object.assign(estado, { ficha, visao, etapa: -1, mexeu: false, feito: false });
  novaSessao(entradas, q, mestre);
  montar();
  if (emMissao(ficha)) prepararEtapa(0);
}
window.addEventListener('hashchange', abrirEndereco);

iniciarAparencia();
iniciarApresentacao();
montarMenu(CATALOGO_SEQ);
abrirEndereco();
new ResizeObserver(() => { if (quadroEstreito() !== estado.estreito) montar(); }).observe(el('quadro'));
new ResizeObserver(desenharTempo).observe(el('tempo'));
return {  };
})();

})();
