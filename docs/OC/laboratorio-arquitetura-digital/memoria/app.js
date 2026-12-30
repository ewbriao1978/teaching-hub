/* Laboratório de Arquitetura Digital — ARQUIVO GERADO por tools/build.mjs; edite src/. */
(function () {
'use strict';
const modulos = {};

// ===== src/nucleo/memoria.js =====
modulos['src/nucleo/memoria.js'] = (() => {
// Memória de n posições × b bits, sem DOM. Cada operação é uma lista de quadros:
// o quadro 0 é o estado anterior e cada um dos seguintes, um micropasso completo.
// Avançar e voltar é só trocar de quadro, e por isso voltar também desfaz a gravação.
const LIMITES = { posicoes: [2, 4, 8, 16, 32, 64, 128, 256], bitsMin: 1, bitsMax: 16 };
const PASSOS = 5;

function criarMemoria(posicoes = 16, bits = 8, dados = []) {
  if (!LIMITES.posicoes.includes(posicoes) || !Number.isInteger(bits) || bits < LIMITES.bitsMin || bits > LIMITES.bitsMax) throw new RangeError('capacidade fora dos limites');
  const max = 2 ** bits;
  return { posicoes, bits, dados: Array.from({ length: posicoes }, (_, i) => (dados[i] ?? 0) % max) };
}

function capacidade({ posicoes, bits }) {
  return { endereco: Math.log2(posicoes), total: posicoes * bits, bytes: (posicoes * bits) / 8 };
}

/** Preserva o que couber. `perdas`: endereços cujo conteúdo não cabe inteiro na nova capacidade. */
function redimensionar(m, posicoes, bits) {
  const perdas = m.dados.flatMap((v, i) => (v && (i >= posicoes || v >= 2 ** bits) ? [i] : []));
  return { memoria: criarMemoria(posicoes, bits, m.dados), perdas };
}

const REPOUSO = { fase: 'repouso', linha: null, decodificando: false, leitura: 0, escrita: 0, barEnd: null, barDados: null, colunas: null };

/** Quadros de READ ou WRITE, a partir da memória e dos registradores atuais. */
function quadrosDe(m, regs, { op, endereco, dado }) {
  if (!Number.isInteger(endereco) || endereco < 0 || endereco >= m.posicoes) throw new RangeError('endereço inexistente');
  if (op === 'WRITE' && (!Number.isInteger(dado) || dado < 0 || dado >= 2 ** m.bits)) throw new RangeError('dado não cabe na palavra');
  const quadros = [{ ...REPOUSO, ...regs, dados: m.dados }];
  const seguir = (fase, muda) => quadros.push({ ...quadros.at(-1), ...muda, fase });
  seguir('endereco', { barEnd: endereco, mar: endereco });
  if (op === 'READ') {
    const lido = m.dados[endereco];
    seguir('decodificador', { decodificando: true });
    seguir('linha', { linha: endereco });
    seguir('celulas', { leitura: 1, colunas: lido });
    seguir('registro', { mdr: lido, barDados: lido });
  } else {
    seguir('dado', { barDados: dado, mdr: dado });
    seguir('linha', { decodificando: true, linha: endereco });
    seguir('celulas', { escrita: 1, colunas: dado, dados: m.dados.map((v, i) => (i === endereco ? dado : v)) });
    seguir('fim', { escrita: 0, colunas: null, linha: null, decodificando: false, barDados: null, barEnd: null });
  }
  return quadros;
}

/** Uma memória em uso: operação em andamento, registradores e desfazer. */
function criarUso(memoria) {
  const u = {
    memoria, regs: { mar: 0, mdr: 0 }, op: null, quadros: null, i: 0, copia: null, escritos: new Set(),
    get quadro() { return u.quadros ? u.quadros[u.i] : { ...REPOUSO, ...u.regs, dados: u.memoria.dados }; },
    get emAndamento() { return !!u.quadros && u.i < PASSOS; },
    get concluida() { return !!u.quadros && u.i === PASSOS ? u.op : null; },
    /** O usuário gravou neste endereço desde a última troca de conteúdo? */
    escreveu: (e) => u.escritos.has(e) || (u.concluida?.op === 'WRITE' && u.op.endereco === e),
    iniciar(op) { u.fechar(); u.quadros = quadrosDe(u.memoria, u.regs, op); u.op = { ...op }; u.i = 0; return u; },
    irPara(i) { if (u.quadros) u.i = Math.min(PASSOS, Math.max(0, i)); return u; },
    /** Encerra: concluída, vale o resultado; no meio, a operação é cancelada e nada muda. */
    fechar() {
      const cancelou = u.emAndamento && u.i > 0;
      if (u.concluida?.op === 'WRITE') u.escritos.add(u.op.endereco);
      if (u.concluida) { const q = u.quadro; u.memoria = { ...u.memoria, dados: q.dados }; u.regs = { mar: q.mar, mdr: q.mdr }; }
      u.quadros = null; u.op = null; u.i = 0;
      return cancelou;
    },
    /** Troca a memória inteira (limpar, exemplo, capacidade), guardando a anterior. */
    trocar(nova) { u.fechar(); u.escritos.clear(); u.copia = { memoria: u.memoria, regs: u.regs }; u.memoria = nova; u.regs = { mar: 0, mdr: 0 }; return u; },
    desfazer() { if (!u.copia) return false; u.fechar(); u.escritos.clear(); u.memoria = u.copia.memoria; u.regs = u.copia.regs; u.copia = null; return true; },
  };
  return u;
}
return { LIMITES, PASSOS, criarMemoria, capacidade, redimensionar, quadrosDe, criarUso };
})();

// ===== src/nucleo/numeros.js =====
modulos['src/nucleo/numeros.js'] = (() => {
// Leitura e escrita de números nas três bases usadas nas aulas.
const BASES = { bin: { nome: 'Binário', raiz: 2 }, dec: { nome: 'Decimal', raiz: 10 }, hex: { nome: 'Hexadecimal', raiz: 16 } };

/** 5 em 8 bits: 00000101, 5 ou 05. */
function formatar(v, bits, base) {
  if (base === 'bin') return v.toString(2).padStart(bits, '0');
  if (base === 'hex') return v.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0');
  return String(v);
}

/** Lê o que o aluno digitou. Devolve { valor } ou { erro }; nunca corta em silêncio. */
function lerNumero(texto, bits, base) {
  let t = texto.trim().toLowerCase().replace(/[\s_]/g, ''), b = base;
  if (/^0b[01]+$/.test(t)) { b = 'bin'; t = t.slice(2); } else if (/^0x[0-9a-f]+$/.test(t)) { b = 'hex'; t = t.slice(2); }
  const max = 2 ** bits - 1, validos = { bin: /^[01]+$/, dec: /^\d+$/, hex: /^[0-9a-f]+$/ }[b];
  if (!t) return { erro: 'Digite um valor.' };
  if (/^-\d+$/.test(t)) return { erro: 'Use valores sem sinal, a partir de 0.' };
  if (!validos.test(t)) return { erro: { bin: 'Em binário, use só 0 e 1.', dec: 'Em decimal, use só algarismos de 0 a 9.', hex: 'Em hexadecimal, use 0 a 9 e A a F.' }[b] };
  const valor = parseInt(t, BASES[b].raiz);
  if (valor > max) return { erro: `Não cabe em ${bits} ${bits === 1 ? 'bit' : 'bits'}: o maior valor é ${max}.` };
  return { valor };
}
return { BASES, formatar, lerNumero };
})();

// ===== src/nucleo/celulas.js =====
modulos['src/nucleo/celulas.js'] = (() => {
// SRAM e DRAM lado a lado. Modelo ilustrativo: a carga do capacitor cai 13% a
// cada 16 ms e o sensor lê 1 enquanto ela está acima da metade. Assim o bit
// resiste aos 64 ms típicos entre dois refreshes e se perde aos 80 ms.
const PASSO_MS = 16;
const CICLO_MS = 64;
const LIMIAR = 0.5;
const FUGA = 0.87;

function criarPar() {
  const p = { sram: 0, carga: 0, t: 0, desde: 0, umDesde: null, automatico: false, acao: 'inicio', lido: null, regravou: false, historia: [{ t: 0, carga: 0 }] };
  const anotar = () => { p.historia.push({ t: p.t, carga: p.carga }); if (p.historia.length > 60) p.historia.shift(); return p; };
  const bitDram = () => (p.carga > LIMIAR ? 1 : 0);
  const restaurar = () => { p.carga = bitDram(); p.desde = p.t; };
  /** umDesde: quando o 1 atual da DRAM foi gravado; null se ela guarda 0 ou já o perdeu. */
  const conferirUm = () => { if (!bitDram()) p.umDesde = null; };
  return Object.assign(p, {
    bitDram,
    gravar(b) { Object.assign(p, { sram: b, carga: b, desde: p.t, umDesde: b ? p.t : null, acao: 'gravar', lido: null }); return anotar(); },
    /** A leitura da DRAM esvazia ou enche o capacitor; o sensor regrava o que leu. */
    ler() { p.lido = { sram: p.sram, dram: bitDram() }; restaurar(); p.acao = 'ler'; return anotar(); },
    refresh() { restaurar(); Object.assign(p, { acao: 'refresh', lido: null }); return anotar(); },
    passar() {
      p.t += PASSO_MS; p.carga *= FUGA; conferirUm(); Object.assign(p, { acao: 'tempo', lido: null }); anotar();
      p.regravou = p.automatico && p.t - p.desde >= CICLO_MS;
      if (p.regravou) { restaurar(); anotar(); }
      return p;
    },
    /** Sem energia as duas esquecem: a SRAM religa em um valor imprevisível. */
    faltarEnergia() { Object.assign(p, { sram: 'X', carga: 0, desde: p.t, umDesde: null, acao: 'energia', lido: null }); return anotar(); },
  });
}
return { PASSO_MS, CICLO_MS, LIMIAR, criarPar };
})();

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

// ===== src/componentes/catalogo-memoria.js =====
modulos['src/componentes/catalogo-memoria.js'] = (() => {
// Tópicos da página de memória: textos, desafios e a célula porta a porta.
const { g } = modulos['src/componentes/ajudas.js'];
const { C_LATCH_D, usar } = modulos['src/componentes/circuitos-memoria.js'];

/** Célula dos slides. O buffer de saída (0, 1 ou Z) é calculado por saidaDaCelula. */
const C_CELULA = { umBit: true, entradas: ['Linha', 'Dado', 'Escrever'], saidas: ['Q'],
  portas: [g('e', 'AND', ['Linha', 'Escrever'], 'c'), usar(C_LATCH_D, 'latch', { D: 'Dado', CK: 'c' }, { Q: 'Q' }, { titulo: 'Latch D', nome: 'latch D, nos circuitos sequenciais', ficha: 'latch-d' })] };
const saidaDaCelula = (v) => (v.Linha === 1 ? v.Q : 'Z');

const MEM = 'A memória', CEL = 'A célula';
// Cada desafio prepara a situação (`cena`), confere (`certo`) e traz a `solucao`, que o teste executa.
const CATALOGO_MEM = [
  { id: 'ler-escrever', menu: 'Ler e escrever', nome: 'Ler e escrever na memória', familia: MEM, cena: 'memoria', expressao: 'endereço → conteúdo',
    textos: ['Um conjunto de posições numeradas. Cada posição guarda uma palavra de bits, e o número da posição é o seu <strong>endereço</strong>.',
      'Guardar programas e dados enquanto o computador trabalha. O processador só sabe pedir “leia o endereço 3” ou “escreva 5 no endereço 3”.',
      'O endereço vai para o <strong>MAR</strong> (REM nas aulas do Neander), e o dado passa pelo <strong>MDR</strong> (RDM). O sinal READ ou WRITE diz o que fazer. Ler copia: o conteúdo continua lá. Escrever substitui o que havia.',
      'Dois registradores, uma matriz de células e um decodificador. Abra “Por dentro” para ver as partes trabalhando.',
      'Um armário com gavetas numeradas: para usar uma, basta saber o número dela. Ao contrário da gaveta, a memória não fica vazia depois da leitura.',
      'Escreva 7 no endereço 2 e depois 9 no mesmo endereço. O que aconteceu com o 7?'],
    desafio: [
      { pedido: 'Escreva 5 no endereço 3.', cena: {}, certo: ({ uso }) => uso.concluida?.op === 'WRITE' && uso.quadro.dados[3] === 5, dica: 'Escolha Escrever. No endereço, digite 3 ou clique nos bits 0011; no dado, digite 5 ou clique em 00000101.', acerto: 'O 5 está guardado na posição 0011.', solucao: [{ op: 'WRITE', endereco: 3, dado: 5 }], errada: [{ op: 'WRITE', endereco: 5, dado: 3 }] },
      { pedido: 'Escreva um valor no endereço 5 e depois recupere-o.', cena: {}, certo: ({ uso }) => uso.concluida?.op === 'READ' && uso.op.endereco === 5 && uso.escreveu(5) && uso.quadro.mdr !== 0, dica: 'São duas operações: Escrever e depois Ler, as duas no endereço 5.', acerto: 'O valor voltou para o MDR, e a posição 5 continua com ele.', solucao: [{ op: 'WRITE', endereco: 5, dado: 9 }, { op: 'READ', endereco: 5 }], errada: [{ op: 'WRITE', endereco: 5, dado: 9 }] },
      { pedido: 'Descubra em que endereço está o número 77 e leia-o.', cena: { dados: [12, 200, 31, 5, 64, 9, 77, 18] }, certo: ({ uso }) => uso.concluida?.op === 'READ' && uso.quadro.mdr === 77, dica: 'Procure 77 na tabela (mude para Decimal) e leia aquele endereço.', acerto: 'O 77 chegou ao MDR, e a memória não mudou.', solucao: [{ op: 'READ', endereco: 6 }], errada: [{ op: 'READ', endereco: 5 }] },
      { pedido: 'Monte uma memória de 64 posições. Quantos bits de endereço ela usa?', cena: {}, certo: ({ uso }) => uso.memoria.posicoes === 64, dica: 'Mude a capacidade. Cada bit a mais dobra o número de endereços: 16, 32, 64.', acerto: 'São 6 bits, porque 2⁶ = 64.', solucao: [{ posicoes: 64 }], errada: [{ posicoes: 32 }] }] },
  { id: 'por-dentro', menu: 'Por dentro', nome: 'A memória por dentro', familia: MEM, cena: 'memoria', dentro: true, expressao: 'n bits → 2ⁿ linhas',
    textos: ['A mesma memória com a tampa aberta: decodificador, linhas, colunas e células.', 'Entender como um número escolhe uma única posição entre muitas, sem procurar uma por uma.',
      'O <strong>decodificador</strong> liga só a linha do endereço (<em>word line</em>). As células dessa linha se conectam às <strong>colunas</strong> (<em>bit lines</em>), que levam os bits até o MDR ou os trazem dele.',
      'Uma matriz: uma linha por posição e uma coluna por bit. Clique no decodificador para ver como ele é feito com portas.',
      'Uma sala de aula: a professora chama uma fila, e só os alunos daquela fila respondem, cada um pela sua coluna.',
      'Com 8 bits de endereço, quantas saídas teria o decodificador? Mude a capacidade para conferir.'],
    desafio: [
      { pedido: 'Pare a operação no momento em que a linha 10 (1010) é selecionada.', cena: {}, certo: ({ uso, parado }) => parado && uso.quadro.fase === 'linha' && uso.quadro.linha === 10, dica: 'Escolha o endereço 10 e use Passo a passo até o passo Linha.', acerto: 'Só uma linha fica em 1. As outras 15 estão em 0.', solucao: [{ op: 'READ', endereco: 10, passo: 3 }], errada: [{ op: 'READ', endereco: 10 }] },
      { pedido: 'Escreva no endereço 2 um valor que ligue só as colunas 7 e 0.', cena: {}, certo: ({ uso }) => !!uso.concluida && uso.quadro.dados[2] === 129, dica: 'Clique nos bits do dado: 10000001.', acerto: '128 + 1 = 129.', solucao: [{ op: 'WRITE', endereco: 2, dado: 129 }], errada: [{ op: 'WRITE', endereco: 2, dado: 128 }] }] },
  { id: 'celula', menu: 'Célula de 1 bit', nome: 'Uma célula de memória', familia: CEL, cena: 'celula', tabela: { titulo: 'O que a célula faz', colunas: ['Linha', 'Escrever', 'Ação', 'Saída'], linhas: [[0, '–', 'ignora a coluna', 'Z'], [1, 0, 'mostra o bit', 'Q'], [1, 1, 'grava o Dado', 'Dado']],
      quando: [{ Linha: 0 }, { Linha: 1, Escrever: 0 }, { Linha: 1, Escrever: 1 }], nota: '–: tanto faz. Z: saída desligada.' }, expressao: 'Linha · Escrever → grava',
    textos: ['O circuito que guarda 1 bit da matriz. É a célula lógica dos slides, feita com um latch D.', 'Repetida, forma a memória: 16 × 8 usa 128 células iguais.',
      'Com Linha = 1 e Escrever = 1, a AND abre o latch e o Dado entra. Com Linha = 1, o buffer coloca Q na saída. Com Linha = 0, a célula ignora a coluna e se desliga dela.',
      'Uma AND, um latch D e um <strong>buffer de três estados</strong>, cuja saída pode ser 0, 1 ou Z (desligada). Clique no latch para abri-lo.',
      'Várias pessoas em uma ligação: só quem foi chamado abre o microfone. O Z é o microfone fechado.',
      'O que aconteceria na coluna se as saídas de duas células, uma com 0 e outra com 1, ficassem ligadas juntas?'],
    desafio: [
      { pedido: 'Grave 1 e deixe a célula desligada da coluna (Linha = 0).', cena: { entradas: { Linha: 0, Dado: 0, Escrever: 0 }, Q: 0 }, certo: ({ v }) => v.Q === 1 && !v.Linha, dica: 'Linha, Dado e Escrever em 1; depois, Linha em 0.', acerto: 'Q continua em 1, e a saída está em Z.', solucao: [{ Linha: 1 }, { Dado: 1 }, { Escrever: 1 }, { Linha: 0 }], errada: [{ Dado: 1 }, { Escrever: 1 }] },
      { pedido: 'Leia a célula sem mudar o bit guardado.', cena: { entradas: { Linha: 0, Dado: 0, Escrever: 0 }, Q: 1 }, certo: ({ v }) => v.Saida === 1 && !v.Escrever, dica: 'Basta selecionar a linha, com Escrever em 0.', acerto: 'O 1 apareceu na saída, mesmo com Dado = 0.', solucao: [{ Linha: 1 }], errada: [{ Linha: 1 }, { Escrever: 1 }] }] },
  { id: 'sram-dram', menu: 'SRAM × DRAM', nome: 'SRAM × DRAM', familia: CEL, cena: 'par', tabela: { titulo: 'Comparação', colunas: ['', 'SRAM', 'DRAM'], linhas: [['Guarda o bit em', 'laço de inversores', 'carga de um capacitor'], ['Por bit', '6 transis&shy;tores', '1 transistor e 1 capacitor'], ['Refresh', 'não precisa', 'a cada 64 ms, em geral'], ['Leitura', 'não altera o bit', 'gasta a carga e regrava'], ['Veloci&shy;dade', 'mais rápida', 'mais lenta'], ['Custo por bit', 'maior', 'menor'], ['Sem energia', 'perde os dados', 'perde os dados'], ['Uso típico', 'cache e registra&shy;dores', 'memória principal']] }, expressao: 'laço × carga',
    textos: ['Duas formas de fabricar uma célula. A <strong>SRAM</strong> guarda o bit em um laço de inversores; a <strong>DRAM</strong>, na carga de um capacitor.', 'A SRAM forma os registradores e a cache, dentro do processador. A DRAM forma a memória principal, os “pentes” de RAM.',
      'O laço da SRAM se sustenta enquanto houver energia. A carga da DRAM escapa, e por isso cada linha precisa ser lida e regravada a cada 64 ms, em geral: é o <strong>refresh</strong>. Ler também gasta a carga, e o circuito regrava em seguida.',
      'SRAM: 6 transistores por bit. DRAM: 1 transistor e 1 capacitor, o que permite muito mais bits na mesma área.',
      'SRAM é um interruptor: fica onde você deixou. DRAM é um balde furado: precisa ser completado de tempos em tempos.',
      'Se a DRAM precisa de tanto cuidado, por que a memória principal não é feita só de SRAM?'],
    desafio: [
      { pedido: 'Faça a DRAM esquecer um 1 que a SRAM ainda lembra.', cena: {}, certo: ({ par }) => par.sram === 1 && par.bitDram() === 0, dica: 'Grave 1 e deixe o tempo passar sem refresh.', acerto: 'A carga caiu abaixo do limite, e o sensor já lê 0.', solucao: [['gravar', 1], ...Array(5).fill(['passar'])], errada: [['gravar', 1], ...Array(4).fill(['passar'])] },
      { pedido: 'Grave 1 uma só vez e mantenha-o na DRAM por pelo menos 160 ms.', cena: {}, certo: ({ par }) => par.umDesde !== null && par.t - par.umDesde >= 160, dica: 'Grave 1 e faça refresh antes de completar 80 ms, ou ligue o refresh automático.', acerto: 'O refresh chegou sempre a tempo.', solucao: [['gravar', 1], ...Array.from({ length: 10 }, (_, i) => (i % 4 === 3 ? [['passar'], ['refresh']] : [['passar']])).flat()], errada: [...Array(10).fill(['passar']), ['gravar', 1]] }] },
];
const topico = (id) => CATALOGO_MEM.find((t) => t.id === id);
return { C_CELULA, saidaDaCelula, CATALOGO_MEM, topico };
})();

// ===== src/componentes/exemplos-memoria.js =====
modulos['src/componentes/exemplos-memoria.js'] = (() => {
// Conteúdos prontos para a memória. `nota` explica cada posição na tabela.
const MENSAGEM = 'OLA, MUNDO!';
const PROGRAMA = [0x20, 8, 0x30, 9, 0x10, 10, 0xf0, 0, 5, 3];
const NOTAS = ['LDA', 'endereço 8', 'ADD', 'endereço 9', 'STA', 'endereço 10', 'HLT', '', 'dado 5', 'dado 3', 'resultado'];
const DESENHO = [0b01100110, 0b11111111, 0b11111111, 0b11111111, 0b01111110, 0b00111100, 0b00011000, 0];

const EXEMPLOS = [
  { id: 'mensagem', nome: 'Mensagem', posicoes: 16, bits: 8, texto: 'Cada posição guarda o código ASCII de um caractere.', gerar: () => [...MENSAGEM].map((c) => c.charCodeAt(0)), nota: (i) => (MENSAGEM[i] ? `“${MENSAGEM[i]}”` : '') },
  { id: 'programa', nome: 'Programa do Neander', posicoes: 16, bits: 8, texto: 'Instruções e dados na mesma memória: soma 5 + 3 e guarda em 10. Aqui o programa só fica guardado; quem executa é o processador.', gerar: () => PROGRAMA, nota: (i) => NOTAS[i] ?? '' },
  { id: 'desenho', nome: 'Desenho', posicoes: 8, bits: 8, texto: 'Cada bit é um ponto da imagem. Veja o desenho em “Por dentro”.', gerar: () => DESENHO, nota: (i) => (DESENHO[i] !== undefined ? `linha ${i + 1}` : '') },
  { id: 'quadrados', nome: 'Quadrados', posicoes: 16, bits: 8, texto: 'Uma tabela pronta: o endereço é o número, e o conteúdo, o seu quadrado.', gerar: () => Array.from({ length: 16 }, (_, i) => i * i), nota: (i) => (i < 16 ? `${i}²` : '') },
];
return { EXEMPLOS };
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

// ===== src/ui/desenho-matriz.js =====
modulos['src/ui/desenho-matriz.js'] = (() => {
// A memória em SVG, por fora e por dentro. As duas vistas têm a mesma geometria:
// endereço entra pelo alto à esquerda, dado passa por baixo.
const { formatar } = modulos['src/nucleo/numeros.js'];

const LINHAS_VISIVEIS = 8;
/** Primeira linha da janela de 8 que contém o endereço. */
const janelaDe = (endereco) => endereco - (endereco % LINHAS_VISIVEIS);

const texto = (t, x, y, classe, ancora = 'middle') => `<text class="${classe}" x="${x}" y="${y}" style="text-anchor:${ancora}">${t}</text>`;
const caixaBit = (net, x, y, w, h, extra = '') => `<g class="bit" data-net="${net}" ${extra}transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4"/><text class="valor" y="6"></text></g>`;

/** Bits mostrados, do mais ao menos significativo. Em tela estreita, no máximo 8 por vez. */
function bitsVisiveis(bits, estreito, metade) {
  if (!estreito || bits <= 8) return Array.from({ length: bits }, (_, i) => bits - 1 - i);
  return metade === 'alta' ? Array.from({ length: bits - 8 }, (_, i) => bits - 1 - i) : [7, 6, 5, 4, 3, 2, 1, 0];
}

function desenhoMemoria({ posicoes, bits, inicio, dentro, estreito, metade }) {
  const nEnd = Math.log2(posicoes), cols = bitsVisiveis(bits, estreito, metade), linhas = Math.min(LINHAS_VISIVEIS, posicoes), n = cols.length;
  const d = { fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], medidores: [], etiquetas: [] }, f = [], frente = [];
  const fio = (net, caminho, ordem = 0) => d.fios.push({ net, d: caminho, ordem });
  // Tela estreita: barramentos em cima e embaixo. Tela larga: dos lados, e o desenho aproveita a largura.
  const cw = estreito ? (n > 4 ? 37 : 56) : n > 8 ? 42 : n > 4 ? 58 : 70, ch = 34, larg = Math.max(n * cw, estreito ? 200 : 240);
  const wd = estreito ? 128 : 196, xd = estreito ? 74 : 290, xm = xd + wd / 2 + (estreito ? 8 : 30), x0 = xm + (larg - n * cw) / 2, fim = xm + larg + 12;
  const ymar = estreito ? 65 : 24, topo = estreito ? 100 : 66, y0 = topo + 32, yl = (i) => y0 + i * ch + ch / 2, xc = (i) => x0 + i * cw + cw / 2;
  const fundo = y0 + linhas * ch, yrw = fundo + 26, ymdr = dentro ? yrw + 54 : fundo + 54, meio = xm + larg / 2, wb = Math.min(24, (wd + 8) / nEnd);
  const pilula = (net, x, y, w) => `<g class="numero-barra" data-net="${net}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="17"/><text class="valor" y="7"></text></g>`;
  const wDado = Math.max(112, bits * 12 + 28);

  // endereço: barramento, MAR e o caminho até a memória
  const marE = xd - (nEnd * wb) / 2, topoMem = dentro ? topo : topo + 18;
  if (estreito) {
    fio('barEnd', `M${xd} 34V50`);
    f.push(pilula('numEnd', xd, 17, 124), texto('endereço', xd + 68, 23, 'nota-svg', 'start'));
  } else {
    fio('barEnd', `M142 ${ymar}H${marE}`);
    f.push(pilula('numEnd', 78, ymar, 128), texto('barramento', 78, ymar + 40, 'nota-svg'), texto('de endereços', 78, ymar + 60, 'nota-svg'));
  }
  fio('mar>', `M${xd} ${ymar + 15}V${topoMem}`, 1);
  f.push('<g class="registrador" data-parte="mar" role="button" tabindex="0" aria-label="MAR: o que é">', ...Array.from({ length: nEnd }, (_, i) => caixaBit(`mar${nEnd - 1 - i}`, marE + (i + 0.5) * wb, ymar, wb, 30)), '</g>',
    texto('MAR', marE + nEnd * wb + 8, ymar + 7, 'sigla', 'start'));

  if (dentro) {
    const h = fundo + 6 - topo, no = (k) => k * 20 - 14;
    d.blocos.push({ id: 'decodificador', nome: 'decodificador 2:4, nos circuitos combinacionais', ficha: 'decodificador', titulo: 'Decodificador', x: xd, y: topo + h / 2, w: wd, h, simples: true, tituloY: -h / 2 + 22,
      marcas: estreito ? [] : [`${nEnd} ${nEnd === 1 ? 'bit' : 'bits'}`, '↓', `${posicoes} linhas`].map((t, k) => ({ texto: t, x: -wd / 2 + 10, y: no(k) })) });
    cols.forEach((b, i) => {
      f.push(texto(b, xc(i), y0 - 9, 'nota-svg'));
      fio(`col${b}`, `M${xc(i)} ${y0}V${yrw - 14}`, 0); fio(`col${b}`, `M${xc(i)} ${yrw + 14}V${ymdr - 17}`, 1);
    });
    if (!estreito) f.push(texto('coluna', x0 + n * cw + 10, y0 - 9, 'nota-svg', 'start'));
    f.push(`<rect class="corpo" style="stroke-width:3" x="${x0 - 4}" y="${yrw - 14}" width="${n * cw + 8}" height="28" rx="4"/>`, texto(n * cw > 230 ? 'leitura e escrita das colunas' : 'leitura/escrita', x0 + (n * cw) / 2, yrw + 6, 'nota-svg forte'));
  } else {
    f.push(`<rect class="corpo" style="stroke-width:3" x="${xd - wd / 2}" y="${topoMem}" width="${fim - xd + wd / 2}" height="${fundo + 8 - topoMem}" rx="8"/>`, texto(`Memória ${posicoes} × ${bits}`, fim, topoMem - 12, 'sigla', 'end'));
    fio('barMem', `M${meio} ${fundo + 8}V${ymdr - 17}`);
  }
  for (let i = 0; i < linhas; i++) {
    const k = inicio + i, y = yl(i), nome = formatar(k, nEnd, 'bin');
    if (dentro) {
      frente.push(`<g class="saida-dec" data-net="linha${k}">${texto(nome, xd + wd / 2 - 7, y + 6, 'endereco', 'end')}</g>`);
      fio(`linha${k}`, `M${xd + wd / 2} ${y}H${fim}`, 0);
      f.push(`<g class="fila" data-fila="${k}">`, ...cols.map((b, j) => caixaBit(`cel${k}.${b}`, xc(j), y, cw - 10, ch - 8, `data-celula="${k}.${b}" role="button" tabindex="-1" aria-label="Linha ${nome}, bit ${b}" `)), '</g>');
    } else {
      f.push(`<g class="posicao" data-fila="${k}" data-endereco="${k}" role="button" tabindex="-1" aria-label="Selecionar o endereço ${nome}"><rect x="${xd - wd / 2 + 6}" y="${y - ch / 2 + 2}" width="${fim - xd + wd / 2 - 12}" height="${ch - 4}" rx="4"/>`
        + texto(nome, xd - wd / 2 + 18, y + 7, 'endereco', 'start') + `<g data-net="pal${k}"><text class="valor palavra-svg" x="${fim - 18}" y="${y + 7}" style="text-anchor:end"></text></g></g>`);
    }
  }
  if (posicoes > linhas) {
    const faixa = estreito ? `${inicio}–${inicio + linhas - 1} de ${posicoes}` : `posições ${inicio} a ${inicio + linhas - 1} de ${posicoes}`;
    f.push(texto(faixa, dentro || estreito ? fim : meio, estreito ? 71 : ymar + 7, 'nota-svg', dentro || estreito ? 'end' : 'middle'));
  }

  // dado: MDR alinhado às colunas e barramento
  const mdrD = x0 + n * cw;
  f.push('<g class="registrador" data-parte="mdr" role="button" tabindex="0" aria-label="MDR: o que é">', ...cols.map((b, i) => caixaBit(`mdr${b}`, xc(i), ymdr, cw, 34)), '</g>');
  if (estreito) {
    f.push(texto('MDR', mdrD + 8, ymdr + 6, 'sigla', 'start'), pilula('numDados', meio, ymdr + 53, 192), texto('dados', meio - 104, ymdr + 59, 'nota-svg', 'end'));
    fio('barDados', `M${meio} ${ymdr + 17}V${ymdr + 36}`, 2);
  } else {
    const xp = Math.max(fim, mdrD) + 32 + wDado / 2;
    f.push(texto('MDR', x0 - 10, ymdr + 7, 'sigla', 'end'), pilula('numDados', xp, ymdr, wDado), texto('barramento', xp, ymdr - 48, 'nota-svg'), texto('de dados', xp, ymdr - 28, 'nota-svg'));
    fio('barDados', `M${mdrD} ${ymdr}H${xp - wDado / 2}`, 2);
  }

  // sinais de controle
  const xs = estreito ? [xd - 34, xd + 34] : [46, 120], ys = estreito ? ymdr + 6 : ymdr - 14;
  [['leitura', 'READ'], ['escrita', 'WRITE']].forEach(([net, nome], i) => {
    d.medidores.push({ net, x: xs[i], y: ys, nome, embaixo: true });
    if (dentro) fio(net, `M${xs[i]} ${ys - 16}V${yrw - 6 + (1 - i) * 12}H${x0 - 4}`);
    else if (estreito) fio(net, `M${xs[i]} ${ys - 16}V${fundo + 8}`);
    else fio(net, `M${xs[i]} ${ys - 16}V${fundo - 14 - i * 20}H${xd - wd / 2}`);
  });
  d.fixos = f.join(''); d.frente = frente.join('');
  const esq = estreito ? 2 : 4, dir = estreito ? Math.max(fim, mdrD + 52) : Math.max(fim, mdrD) + 32 + wDado;
  d.caixa = [esq, estreito ? -2 : 4, dir - esq + 8, estreito ? ymdr + 76 : ymdr + 28];
  return d;
}

/** Valor de cada elemento do desenho em um quadro da operação. */
function valoresMemoria(q, { posicoes, bits, base }) {
  const nEnd = Math.log2(posicoes), v = {}, bit = (x, i) => Math.floor(x / 2 ** i) % 2;
  const barra = (x) => (x === null ? 'Z' : 'bus');
  v.barEnd = barra(q.barEnd); v['mar>'] = q.decodificando || q.linha !== null ? 'bus' : 'Z';
  v.barDados = barra(q.barDados); v.barMem = barra(q.colunas);
  v.numEnd = q.barEnd === null ? '—' : formatar(q.barEnd, nEnd, 'bin'); v.numDados = q.barDados === null ? '—' : formatar(q.barDados, bits, base);
  v.leitura = q.leitura; v.escrita = q.escrita;
  for (let i = 0; i < nEnd; i++) v[`mar${i}`] = bit(q.mar, i);
  for (let i = 0; i < bits; i++) { v[`mdr${i}`] = bit(q.mdr, i); v[`col${i}`] = q.colunas === null ? 'Z' : bit(q.colunas, i); }
  const ini = janelaDe(q.janela ?? 0);
  for (let k = ini; k < Math.min(ini + LINHAS_VISIVEIS, posicoes); k++) {
    v[`linha${k}`] = q.linha === k ? 1 : 0; v[`pal${k}`] = formatar(q.dados[k], bits, base);
    for (let i = 0; i < bits; i++) v[`cel${k}.${i}`] = bit(q.dados[k], i);
  }
  return v;
}
return { LINHAS_VISIVEIS, janelaDe, bitsVisiveis, desenhoMemoria, valoresMemoria };
})();

// ===== src/ui/desenho-celulas.js =====
modulos['src/ui/desenho-celulas.js'] = (() => {
// Célula de 1 bit dos slides e as células físicas SRAM e DRAM.
const { pontaSaida } = modulos['src/ui/disposicao.js'];

function desenhoCelula(circuito) {
  const latch = circuito.portas.find((p) => p.id === 'latch'), sai = 180 + pontaSaida('AND', 64);
  const t = (net, x, y) => ({ net, x, y, rotulo: 'cima' });
  return {
    caixa: [0, 6, 730, 350],
    entradas: [t('Linha', 70, 76), t('Dado', 70, 180), t('Escrever', 70, 296)], saidas: [{ net: 'Saida', x: 670, y: 180 }],
    portas: [{ tipo: 'AND', x: 180, y: 282, w: 64, h: 27 }],
    blocos: [{ ...latch, x: 400, y: 200, w: 140, h: 130, simples: true, tituloY: -22, marcas: [{ texto: 'D', x: -62, y: -14 }, { texto: 'CK', x: -62, y: 46 }, { texto: 'Q', x: 62, y: -14 }] }],
    fios: [{ net: 'Dado', d: 'M101 180H330' }, { net: 'Escrever', d: 'M101 296H180' }, { net: 'Linha', d: 'M101 76H565V165' }, { net: 'Linha', d: 'M140 76V268H180' },
      { net: 'c', d: `M${sai} 282H290V240H330`, ordem: 1 }, { net: 'Q', d: 'M470 180H540', ordem: 2 }, { net: 'Saida', d: 'M592 180H639', ordem: 3 }],
    nos: [{ net: 'Linha', x: 140, y: 76 }],
    medidores: [{ net: 'Q', x: 400, y: 240, nome: 'guarda' }],
    fixos: '<path class="corpo" d="M540 154V206L592 180Z"/><text class="nota-svg" x="566" y="232" style="text-anchor:middle">buffer</text>',
  };
}

/** Transistor de acesso: conduz quando a linha está em 1. */
const acesso = (x, y, net) => `<g class="mos acesso" data-net="${net}"><path d="M${x - 17} ${y}V${y - 12}M${x + 17} ${y}V${y - 12}M${x - 22} ${y - 12}H${x + 22}M${x - 17} ${y - 20}H${x + 17}"/></g>`;

function desenhoPar(estreito) {
  const d = { fios: [], nos: [], portas: [], blocos: [], entradas: [], saidas: [], medidores: [] }, f = [];
  const fio = (net, c, ordem = 0) => d.fios.push({ net, d: c, ordem }), t = (s, x, y, k = 'nota-svg', a = 'middle') => f.push(`<text class="${k}" x="${x}" y="${y}" style="text-anchor:${a}">${s}</text>`);
  // SRAM: dois inversores em laço e dois transistores de acesso
  t('SRAM', 190, 24, 'sigla'); t('linha', 6, 66, 'nota-svg', 'start');
  fio('linha', 'M56 60H350'); fio('linha', 'M85 60V165'); fio('linha', 'M295 60V165');
  fio('bs', 'M40 84V290'); fio('bs', 'M40 185H68'); fio('bsn', 'M340 84V290'); fio('bsn', 'M340 185H312');
  f.push(acesso(85, 185, 'linha'), acesso(295, 185, 'linha'));
  d.portas.push({ tipo: 'NOT', x: 168, y: 140, w: 44, h: 22 }, { tipo: 'NOT', x: 212, y: 230, w: 44, h: 22, gira: 180 });
  const p = 168 + pontaSaida('NOT', 44), q = 212 - pontaSaida('NOT', 44);
  fio('s', `M${q} 230H130V140H168`, 1); fio('s', 'M130 185H102', 1); fio('sn', `M${p} 140H250V230H212`, 2); fio('sn', 'M250 185H278', 2);
  d.nos.push({ net: 's', x: 130, y: 185 }, { net: 'sn', x: 250, y: 185 }, { net: 'bs', x: 40, y: 185 }, { net: 'bsn', x: 340, y: 185 }, { net: 'linha', x: 85, y: 60 }, { net: 'linha', x: 295, y: 60 });
  d.medidores.push({ net: 's', x: 130, y: 268, nome: 'bit', embaixo: true }); fio('s', 'M130 230V252', 1);
  t('coluna', 40, 312); t("coluna'", 340, 312); t('6 transistores', 190, 332, 'nota-svg forte');
  // DRAM: um transistor e um capacitor
  const ox = estreito ? 40 : 440, oy = estreito ? 350 : 0, X = (x) => ox + x, Y = (y) => oy + y;
  t('DRAM', X(130), Y(24), 'sigla'); t('linha', X(-34), Y(66), 'nota-svg', 'start');
  fio('linhaD', `M${X(18)} ${Y(60)}H${X(240)}`); fio('linhaD', `M${X(75)} ${Y(60)}V${Y(105)}`); d.nos.push({ net: 'linhaD', x: X(75), y: Y(60) });
  fio('bd', `M${X(20)} ${Y(84)}V${Y(290)}`); fio('bd', `M${X(20)} ${Y(125)}H${X(58)}`); d.nos.push({ net: 'bd', x: X(20), y: Y(125) });
  f.push(acesso(X(75), Y(125), 'linhaD'));
  fio('cap', `M${X(92)} ${Y(125)}H${X(150)}V${Y(160)}`, 1);
  f.push(`<rect class="corpo" style="stroke-width:3" x="${X(110)}" y="${Y(160)}" width="80" height="100" rx="4"/><rect id="carga" class="carga" x="${X(113)}" y="${Y(163)}" width="74" height="94"/>`,
    `<path class="limiar" d="M${X(104)} ${Y(210)}H${X(196)}"/>`, `<text class="valor-carga" id="carga-texto" x="${X(150)}" y="${Y(204)}" style="text-anchor:middle"></text>`,
    `<path class="corpo vazado" style="stroke-width:3" d="M${X(150)} ${Y(260)}V${Y(280)}M${X(134)} ${Y(280)}H${X(166)}M${X(140)} ${Y(286)}H${X(160)}M${X(146)} ${Y(292)}H${X(154)}"/>`);
  t('limite', X(202), Y(207), 'nota-svg', 'start'); t('de leitura', X(202), Y(224), 'nota-svg', 'start'); t('coluna', X(20), Y(312)); t('1 transistor + 1 capacitor', X(130), Y(332), 'nota-svg forte');
  d.fixos = f.join('');
  d.caixa = estreito ? [0, 0, 380, 694] : [0, 0, 730, 344];
  return d;
}
return { desenhoCelula, desenhoPar };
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

// ===== src/memoria/textos.js =====
modulos['src/memoria/textos.js'] = (() => {
// Frases da página de memória: o que acontece em cada passo, em linguagem simples.
const { formatar } = modulos['src/nucleo/numeros.js'];

const NOMES_PASSOS = { READ: ['Endereço', 'Decodificador', 'Linha', 'Células', 'MDR'], WRITE: ['Endereço', 'Dado', 'Linha', 'Gravação', 'Fim'] };
const PARTES = {
  mar: '<b>MAR</b> é o registrador de endereço (<em>Memory Address Register</em>). Ele segura o número da posição durante toda a operação. No Neander, chama-se REM.',
  mdr: '<b>MDR</b> é o registrador de dados (<em>Memory Data Register</em>). Tudo o que entra ou sai da memória passa por ele. No Neander, chama-se RDM.',
};

function frasePasso(uso, base) {
  const { op, i, memoria: m, quadro: q } = uso, nEnd = Math.log2(m.posicoes);
  const e = formatar(op.endereco, nEnd, 'bin'), ler = op.op === 'READ', valor = ler ? m.dados[op.endereco] : op.dado, d = formatar(valor, m.bits, base);
  const antigo = m.dados[op.endereco];
  return [
    ler ? `Vamos ler o endereço <b>${e}</b>. Clique em <b>Avançar</b>.` : `Vamos escrever <b>${d}</b> no endereço <b>${e}</b>. Clique em <b>Avançar</b>.`,
    `O endereço <b>${e}</b> chega pelo barramento e fica guardado no <b>MAR</b>, o registrador de endereço.`,
    ler ? `O <b>decodificador</b> recebe ${nEnd === 1 ? 'o bit' : `os ${nEnd} bits`} de endereço e descobre qual das ${m.posicoes} posições foi pedida.` : `O dado <b>${d}</b> chega pelo barramento e espera no <b>MDR</b>, o registrador de dados. A memória ainda não mudou.`,
    `O decodificador liga só a linha <b>${e}</b> (<em>word line</em>). As outras ${m.posicoes - 1 === 1 ? 'fica em 0' : `${m.posicoes - 1} ficam em 0`}.`.replace('As outras fica', 'A outra fica'),
    ler ? `Com <b>READ = 1</b>, as células da linha colocam seus bits nas colunas (<em>bit lines</em>). É uma cópia: elas continuam guardando o valor.`
      : `Com <b>WRITE = 1</b>, os bits do MDR seguem pelas colunas (<em>bit lines</em>) e as células da linha ${e} passam a guardar <b>${d}</b>.`,
    ler ? `Pronto: <b>${d}</b> chegou ao <b>MDR</b> e saiu pelo barramento de dados. A posição ${e} continua igual.`
      : `Pronto: a posição <b>${e}</b> guarda <b>${d}</b>.${antigo && antigo !== op.dado ? ` O valor anterior, ${formatar(antigo, m.bits, base)}, foi substituído.` : ''} Escolha <b>Ler</b> para buscar o valor de volta.`,
  ][i] ?? `${q.mdr}`;
}

function fraseCelula(v, antes) {
  if (!v.Linha) return `Linha = 0: a célula está fora da conversa. Ela continua guardando <b>${v.Q}</b>, e a saída fica desligada (<b>Z</b>).`;
  if (v.Escrever) return antes && antes.Q !== v.Q ? `Gravou: Linha e Escrever estão em 1, e o Dado <b>${v.Q}</b> entrou no latch.` : `Linha e Escrever em 1: o latch está aberto e acompanha o Dado. Ele guarda <b>${v.Q}</b>.`;
  return `Leitura: a linha está ligada, e o buffer mostra na saída o bit guardado, <b>${v.Q}</b>. O Dado não entra.`;
}

function frasePar(p) {
  const pc = Math.round(p.carga * 100), sram = p.sram === 'X' ? 'um valor imprevisível' : `<b>${p.sram}</b>`;
  if (p.acao === 'inicio') return 'As duas células guardam 0. Grave 1 e deixe o tempo passar para ver a diferença.';
  if (p.acao === 'gravar') return `Gravado <b>${p.sram}</b> nas duas. Na SRAM, o laço de inversores segura o bit. Na DRAM, o capacitor ficou ${p.sram ? 'cheio' : 'vazio'}.`;
  if (p.acao === 'ler') return `Leitura: SRAM = ${sram}, DRAM = <b>${p.lido.dram}</b>. ${p.lido.dram ? 'Ler gastou a carga da DRAM, e o circuito encheu o capacitor de novo.' : 'O sensor da DRAM viu carga abaixo do limite e regravou 0.'}${p.lido.sram !== 'X' && p.lido.sram !== p.lido.dram ? ' A DRAM <b>perdeu o bit</b>.' : ''}`;
  if (p.acao === 'refresh') return p.bitDram() ? 'Refresh: o circuito leu 1 e encheu o capacitor de novo. A SRAM não precisa disso.' : `Refresh: o circuito leu 0 e regravou 0.${p.sram === 1 ? ' Chegou tarde: o 1 já tinha se perdido.' : ''}`;
  if (p.acao === 'energia') return 'Faltou energia, e as duas esqueceram. A SRAM religa em um valor imprevisível, e a carga da DRAM se perdeu.';
  if (p.regravou) return `Passaram ${p.t} ms. O refresh automático leu ${p.bitDram()} e regravou a tempo.`;
  if (p.sram === 1) return p.bitDram() ? `Passaram ${p.t} ms. A SRAM continua em 1. O capacitor está com ${pc}% da carga: ainda se lê 1.` : `Com ${pc}% da carga, a DRAM já é lida como 0: <b>perdeu o bit</b>. A SRAM ainda guarda 1.`;
  return `Passaram ${p.t} ms. SRAM: ${sram}. Capacitor com ${pc}% da carga.`;
}
return { NOMES_PASSOS, PARTES, frasePasso, fraseCelula, frasePar };
})();

// ===== src/memoria/main.js =====
modulos['src/memoria/main.js'] = (() => {
// Página da memória: liga o modelo (nucleo/memoria.js) ao desenho, à tabela e aos comandos.
// O conteúdo vale para a página inteira: trocar de tópico não apaga nada.
const { criarMemoria, criarUso, redimensionar, capacidade, LIMITES, PASSOS } = modulos['src/nucleo/memoria.js'];
const { formatar, lerNumero, BASES } = modulos['src/nucleo/numeros.js'];
const { criarPar, PASSO_MS, LIMIAR } = modulos['src/nucleo/celulas.js'];
const { criarSessao } = modulos['src/nucleo/sessao.js'];
const { CATALOGO_MEM, topico, C_CELULA, saidaDaCelula } = modulos['src/componentes/catalogo-memoria.js'];
const { EXEMPLOS } = modulos['src/componentes/exemplos-memoria.js'];
const { iniciarAparencia, iniciarApresentacao } = modulos['src/ui/aparencia.js'];
const { desenharCircuito, pintarCircuito, ligarEntradas } = modulos['src/ui/desenho.js'];
const { desenhoMemoria, valoresMemoria, janelaDe } = modulos['src/ui/desenho-matriz.js'];
const { desenhoCelula, desenhoPar } = modulos['src/ui/desenho-celulas.js'];
const { zoomDoCircuito } = modulos['src/ui/zoom.js'];
const { el, quadroEstreito, htmlTextos, montarMenu, marcarMenu, mostrarCircuito, mostrarDesafio, desafioDe, emMissao } = modulos['src/ui/comum.js'];
const { NOMES_PASSOS, PARTES, frasePasso, fraseCelula, frasePar } = modulos['src/memoria/textos.js'];

const PRONTAS = [[16, 8], [32, 8], [64, 8], [128, 8], [256, 8], [16, 16], [32, 16], [64, 16]];
/** O campo aceita decimal ou hexa; em binário, os bits ao lado já são o número. */
const baseCampo = () => (estado.base === 'hex' ? 'hex' : 'dec');
const RITMO = 1100, RITMO_PAR = 600;
const zoom = zoomDoCircuito(el('quadro'), el('zoom'));
const uso = criarUso(criarMemoria());
const estado = { t: null, op: 'WRITE', endereco: 2, dado: 7, base: 'bin', exemplo: '', metade: 'baixa', desenho: null, estreito: false, valores: {}, inicio: 0,
  celula: null, par: criarPar(), relogio: null, etapa: -1, mexeu: false, feito: false, erros: {}, frase: '' };
const plural = (n, um, varios) => `${String(n).replace('.', ',')} ${n > 1 || n === 0 ? varios : um}`;
const nEnd = () => Math.log2(uso.memoria.posicoes);
const bitDe = (x, i) => Math.floor(x / 2 ** i) % 2;

// ---------- endereço e sessão: #/por-dentro?n=16&bits=8&e=3&base=bin&ex=mensagem ----------
let temSessao = false;
function lerEndereco() {
  const [id, busca = ''] = location.hash.replace(/^#\/?/, '').split('?'), params = new URLSearchParams(busca);
  estado.t = topico(id) ?? CATALOGO_MEM[0];
  // Entrada antiga do histórico (Voltar, recarregar): o conteúdo da sessão vale mais que o do endereço.
  if (history.state?.lad && temSessao) for (const k of ['n', 'bits', 'ex']) params.delete(k);
  temSessao = true;
  const n = Number(params.get('n') ?? uso.memoria.posicoes), bits = Number(params.get('bits') ?? uso.memoria.bits);
  if ((n !== uso.memoria.posicoes || bits !== uso.memoria.bits) && LIMITES.posicoes.includes(n) && Number.isInteger(bits) && bits >= LIMITES.bitsMin && bits <= LIMITES.bitsMax) uso.trocar(redimensionar(uso.memoria, n, bits).memoria);
  const ex = params.get('ex');
  if (ex && ex !== estado.exemplo && EXEMPLOS.some((x) => x.id === ex)) carregar(ex);
  if (params.has('base') && BASES[params.get('base')]) estado.base = params.get('base');
  if (params.has('op')) estado.op = params.get('op') === 'ler' ? 'READ' : 'WRITE';
  for (const [campo, chave] of [['endereco', 'e'], ['dado', 'd']]) if (/^\d+$/.test(params.get(chave) ?? '')) estado[campo] = Number(params.get(chave));
  ajustarCampos();
  if (estado.t.cena === 'celula' && (!estado.celula || busca)) novaCelula(Object.fromEntries(C_CELULA.entradas.map((e) => [e, params.get(e) === '1' ? 1 : 0])), params.get('Q') === '1' ? 1 : 0);
}
function gravarEndereco() {
  const { t } = estado, p = new URLSearchParams();
  if (t.cena === 'memoria') {
    p.set('n', uso.memoria.posicoes); p.set('bits', uso.memoria.bits); p.set('e', estado.endereco); p.set('base', estado.base);
    p.set('op', estado.op === 'READ' ? 'ler' : 'escrever'); if (estado.op === 'WRITE') p.set('d', estado.dado);
    if (estado.exemplo) p.set('ex', estado.exemplo);
  } else if (t.cena === 'celula') for (const [k, x] of Object.entries({ ...estado.celula.entradas, Q: estado.celula.valores.Q === 1 ? 1 : 0 })) p.set(k, x);
  try { history.replaceState({ lad: 1 }, '', `#/${t.id}${p.size ? `?${p}` : ''}`); } catch { /* endereço é só conveniência */ }
  const q = uso.quadro; // operação no meio não conta: vale a memória de antes
  const [m, regs] = uso.concluida ? [{ ...uso.memoria, dados: q.dados }, { mar: q.mar, mdr: q.mdr }] : [uso.memoria, uso.regs];
  try { sessionStorage.setItem('lad.memoria', JSON.stringify({ ...m, regs, exemplo: estado.exemplo })); } catch { /* sem armazenamento: vale só nesta página */ }
}
/** Ao recarregar ou voltar de outro laboratório, o conteúdo continua lá. */
function recuperar() {
  try {
    const s = JSON.parse(sessionStorage.getItem('lad.memoria'));
    if (!s) return;
    const m = criarMemoria(s.posicoes, s.bits, s.dados.map((v) => (Number.isInteger(v) && v >= 0 ? v : 0)));
    uso.memoria = m; uso.regs = { mar: s.regs.mar % m.posicoes, mdr: s.regs.mdr % 2 ** m.bits };
    estado.exemplo = EXEMPLOS.some((x) => x.id === s.exemplo) ? s.exemplo : '';
    temSessao = true;
  } catch { /* guardado inválido: começa do zero */ }
}
function ajustarCampos() { estado.endereco %= uso.memoria.posicoes; estado.dado %= 2 ** uso.memoria.bits; estado.erros = {}; }
function novaCelula(entradas, Q) { estado.celula = criarSessao(C_CELULA, entradas, { Q }); }

// ---------- montagem ----------
function montar() {
  const { t } = estado;
  el('nome').textContent = t.nome; el('expressao').textContent = t.expressao; el('expressao').hidden = t.cena === 'memoria';
  el('ficha').innerHTML = htmlTextos(t.textos);
  marcarMenu(t.id);
  if (!el('vizinhos').lastElementChild.matches('a')) el('vizinhos').lastElementChild.outerHTML = `<a class="botao" href="${linkNeander()}"><small>Depois da memória</small>Neander →</a>`;
  document.querySelectorAll('[data-cena]').forEach((n) => { n.hidden = n.dataset.cena !== t.cena; });
  if (t.cena !== 'memoria') { el('personalizar').hidden = true; el('aviso').hidden = true; }
  estado.frase = ''; estado.valores = {};
  desenhar();
  if (t.cena === 'memoria') { montarTabela(); mostrarCapacidade(); montarCampos(); } else montarComparacao(t.tabela);
  atualizar(false);
}
function desenhar() {
  const { t } = estado, m = uso.memoria, estreito = estado.estreito = quadroEstreito();
  estado.inicio = janelaDe(estado.endereco);
  el('metades').hidden = !(t.cena === 'memoria' && t.dentro && estreito && m.bits > 8);
  el('metades').innerHTML = [['alta', `Bits ${m.bits - 1} a 8`], ['baixa', 'Bits 7 a 0']].map(([k, n]) => `<button data-metade="${k}" aria-pressed="${estado.metade === k}">${n}</button>`).join('');
  estado.desenho = t.cena === 'par' ? desenhoPar(estreito) : t.cena === 'celula' ? desenhoCelula(C_CELULA)
    : desenhoMemoria({ ...m, inicio: estado.inicio, dentro: !!t.dentro, estreito, metade: estado.metade });
  el('quadro').innerHTML = desenharCircuito(estado.desenho, { titulo: t.nome, rotulos: { Saida: 'Saída' } });
  zoom.desenho(estado.desenho.caixa, `${t.id}/${m.posicoes}/${m.bits}`);
  const svg = el('quadro').firstElementChild;
  ligarEntradas(svg, (n) => mudarCelula({ [n]: estado.celula.entradas[n] ? 0 : 1 }), abrirBloco);
  svg.querySelector('[data-celula], [data-endereco]')?.setAttribute('tabindex', '0');
}
const notaDe = (i, dados) => {
  const ex = EXEMPLOS.find((x) => x.id === estado.exemplo);
  return ex && dados[i] === ((ex.gerar()[i] ?? 0)) ? ex.nota(i) : '';
};
function montarTabela() {
  const m = uso.memoria, dados = uso.quadro.dados, ex = EXEMPLOS.find((x) => x.id === estado.exemplo);
  el('titulo-tabela').textContent = 'Conteúdo da memória';
  el('tabela').className = `tabela conteudo-mem${m.bits > 8 && estado.base === 'bin' ? ' longa' : ''}`;
  el('tabela').innerHTML = `<thead><tr><th scope="col">Endereço</th><th scope="col">Hex</th><th scope="col" class="div">Conteúdo</th></tr></thead><tbody>${dados.map((v, i) => {
    const nome = formatar(i, nEnd(), 'bin');
    return `<tr data-linha="${i}"><td><button aria-label="Selecionar o endereço ${nome}">${nome}</button></td><td>${formatar(i, nEnd(), 'hex')}</td><td class="div"><span>${formatar(v, m.bits, estado.base)}</span><small>${notaDe(i, dados)}</small></td></tr>`;
  }).join('')}</tbody>`;
  el('tabela').dataset.dados = '';
  tabelaDados = [...dados];
  el('nota-tabela').textContent = ex ? ex.texto : 'Clique em uma linha para escolher o endereço. O conteúdo só muda com Escrever.';
  if (ex?.id === 'programa') el('nota-tabela').insertAdjacentHTML('beforeend', ` <a href="${linkNeander()}">Veja um programa assim rodando no Neander</a>.`);
  el('exemplo').value = estado.exemplo;
}
const linkNeander = () => document.querySelector('#ponte .botao').getAttribute('href');
let tabelaDados = [];
function montarComparacao({ titulo, colunas, linhas, quando, nota = '' }) {
  el('titulo-tabela').textContent = titulo;
  el('tabela').className = `tabela por-extenso${quando ? '' : ' comparacao'}`;
  el('tabela').innerHTML = `<thead><tr>${colunas.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${linhas.map((l, i) => `<tr data-linha="${i}"${quando ? '' : ' class="parada"'}>${l.map((c, j) =>
    (!quando && !j ? `<th scope="row">${c}</th>` : `<td>${quando && !j ? `<button aria-label="Usar as entradas da linha ${i + 1}">${c}</button>` : c}</td>`)).join('')}</tr>`).join('')}</tbody>`;
  el('nota-tabela').textContent = nota;
}
function mostrarCapacidade() {
  const m = uso.memoria, c = capacidade(m), chave = `${m.posicoes}x${m.bits}`, pronta = PRONTAS.some(([p, b]) => `${p}x${b}` === chave);
  const op = (p, b) => `<option value="${p}x${b}">${p} × ${b} ${b === 1 ? 'bit' : 'bits'}</option>`;
  el('capacidade').innerHTML = `${pronta ? '' : op(m.posicoes, m.bits)}${PRONTAS.map(([p, b]) => op(p, b)).join('')}<option value="outra">Personalizado…</option>`;
  el('capacidade').value = chave;
  el('conta-capacidade').innerHTML = `${m.posicoes} posições × ${plural(m.bits, 'bit', 'bits')} = <b>${plural(c.total, 'bit', 'bits')}</b> = <b>${plural(c.bytes, 'byte', 'bytes')}</b>`;
  el('conta-endereco').innerHTML = `São ${m.posicoes} endereços, de 0 a ${m.posicoes - 1}. Para numerá-los ${c.endereco === 1 ? 'basta' : 'bastam'} <b>${plural(c.endereco, 'bit', 'bits')}</b>, porque 2<sup>${c.endereco}</sup> = ${m.posicoes}.`;
}

// ---------- campos de endereço e dado ----------
const CAMPOS = { endereco: nEnd, dado: () => uso.memoria.bits };
function montarCampos() {
  for (const [campo, bits] of Object.entries(CAMPOS)) {
    const n = bits();
    el(`${campo}-bits`).innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" data-bit="${n - 1 - i}" aria-label="Bit ${n - 1 - i}"></button>`).join('');
    el(`${campo}-bits`).style.setProperty('--n', Math.min(8, n));
  }
  mostrarCampos();
}
function mostrarCampos(exceto) {
  for (const [campo, bits] of Object.entries(CAMPOS)) {
    const v = estado[campo], n = bits(), erro = estado.erros[campo], outra = baseCampo() === 'hex' ? 'dec' : 'hex';
    if (campo !== exceto && !erro) el(campo).value = formatar(v, n, baseCampo());
    el(campo).size = 5;
    el(campo).inputMode = baseCampo() === 'hex' ? 'text' : 'numeric';
    el(campo).setAttribute('aria-invalid', !!erro);
    el(`${campo}-nota`).textContent = erro ?? `= ${formatar(v, n, outra)} em ${outra === 'hex' ? 'hexa' : 'decimal'}`;
    el(`campo-${campo}`).querySelector('i').textContent = baseCampo() === 'hex' ? '(hexa)' : '(decimal)';
    el(`campo-${campo}`).classList.toggle('com-erro', !!erro);
    for (const b of el(`${campo}-bits`).children) { const x = bitDe(v, Number(b.dataset.bit)); b.textContent = x; b.dataset.v = x; b.setAttribute('aria-pressed', x === 1); }
  }
  const ler = estado.op === 'READ';
  el('campo-dado').hidden = ler;
  for (const b of el('operacao').querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', b.dataset.op === estado.op);
  el('executar').textContent = estado.relogio ? '❚❚ Pausar' : ler ? '▶ Ler' : '▶ Escrever';
  el('executar').disabled = !!estado.erros.endereco || (!ler && !!estado.erros.dado);
}
/** Mudar o pedido encerra a operação: concluída, o resultado fica; no meio, é cancelada. */
function mudarPedido(novo, exceto) {
  parar();
  const cancelou = uso.fechar();
  Object.assign(estado, novo);
  estado.frase = cancelou ? 'A operação foi cancelada no meio, e a memória não mudou.' : '';
  if (janelaDe(estado.endereco) !== estado.inicio) desenhar();
  mostrarCampos(exceto);
  atualizar(false);
}
function escolherEndereco(i) { delete estado.erros.endereco; mudarPedido({ endereco: i }); }

// ---------- atualização ----------
function atualizar(animar = true) {
  const { t, desenho } = estado, svg = el('quadro').firstElementChild;
  const v = t.cena === 'memoria' ? valoresMemoria({ ...uso.quadro, janela: estado.endereco }, { ...uso.memoria, base: estado.base }) : t.cena === 'celula' ? valoresCelula() : valoresPar();
  const mudou = new Set(animar ? Object.keys(v).filter((k) => k in estado.valores && estado.valores[k] !== v[k] && v[k] !== 'Z') : []);
  pintarCircuito(svg, desenho, v, { mudou });
  if (t.cena === 'memoria') atualizarMemoria(svg, mudou);
  if (t.cena === 'celula') {
    el('leitura').innerHTML = fraseCelula(v, animar ? estado.valores : null);
    t.tabela.quando.forEach((q, i) => marcar(el('tabela').tBodies[0].rows[i], Object.entries(q).every(([k, x]) => v[k] === x)));
    el('dica').textContent = 'Clique em Linha, Dado e Escrever. Clique no latch para abri-lo.';
  }
  if (t.cena === 'par') atualizarPar(svg);
  estado.valores = v;

  const atual = desafioDe(t)[estado.etapa];
  if (atual && estado.mexeu && !estado.feito) estado.feito = !!atual.certo({ uso, par: estado.par, v, parado: !estado.relogio });
  mostrarDesafio({ passos: desafioDe(t), etapa: estado.etapa, acertou: estado.feito, preparar: prepararEtapa, encerrar: () => { Object.assign(estado, { etapa: -1, feito: false }); atualizar(false); },
    retorno: !atual ? 'A simulação é preparada para cada tarefa, e a resposta aparece na hora.' : estado.feito ? `Certo! ${atual.acerto}` : estado.mexeu && !uso.emAndamento ? atual.erro?.({ uso, par: estado.par, v }) ?? `Ainda falta. Dica: ${atual.dica}` : 'Use os comandos da simulação para tentar.' });
  gravarEndereco();
}
const marcar = (tr, sim) => { tr.classList.toggle('atual', sim); tr.toggleAttribute('aria-current', sim); };
function atualizarMemoria(svg, mudou) {
  const q = uso.quadro, m = uso.memoria;
  for (const f of svg.querySelectorAll('[data-fila]')) {
    const k = Number(f.dataset.fila);
    f.classList.toggle('ativa', q.linha === k); f.classList.toggle('escolhida', k === estado.endereco);
  }
  for (const b of svg.querySelectorAll('.bit')) b.classList.toggle('mudou', mudou.has(b.dataset.net) && b.dataset.net.startsWith('cel'));
  // na escrita, o dado entra: o pulso corre do barramento para as células
  const entra = uso.op?.op === 'WRITE';
  estado.desenho.fios.forEach((f, i) => {
    if (!/^(col|barDados|barMem)/.test(f.net)) return;
    const p = svg.querySelector(`[data-pulso="${i}"]`);
    p.classList.toggle('volta', entra);
    if (f.net.startsWith('col')) p.style.setProperty('--ordem', entra ? 1 - f.ordem : f.ordem);
  });
  // a tabela só troca as linhas que mudaram: são até 256
  const linhas = el('tabela').tBodies[0].rows;
  for (const tr of el('tabela').querySelectorAll('tr.atual, tr.gravada')) { tr.classList.remove('gravada'); marcar(tr, false); }
  q.dados.forEach((x, i) => {
    if (x === tabelaDados[i]) return;
    const [valor, nota] = linhas[i].cells[2].children;
    valor.textContent = formatar(x, m.bits, estado.base); nota.textContent = notaDe(i, q.dados);
    linhas[i].classList.add('gravada');
  });
  tabelaDados = q.dados;
  marcar(linhas[estado.endereco], true); mostrarLinha(linhas[estado.endereco]);

  const { op, i } = uso, nomes = NOMES_PASSOS[op?.op ?? estado.op];
  el('passos').innerHTML = nomes.map((n, k) => `<li><button data-passo="${k + 1}" class="${op && k + 1 < i ? 'feito' : ''}" ${op && k + 1 === i ? 'aria-current="step"' : ''} aria-label="Passo ${k + 1}: ${n}"><b>${k + 1}</b><span>${n}</span></button></li>`).join('');
  el('passo-voltar').disabled = !op || i === 0; el('passo-avancar').textContent = op ? 'Avançar →' : 'Passo a passo →'; el('passo-avancar').disabled = !!uso.concluida || el('executar').disabled;
  const vazia = q.dados.every((x) => !x);
  el('leitura').innerHTML = estado.frase || (op ? frasePasso(uso, estado.base)
    : vazia ? 'A memória começa com 0 em todas as posições. Escolha um endereço e um dado e clique em <b>Escrever</b>.'
      : `Endereço <b>${formatar(estado.endereco, nEnd(), 'bin')}</b> escolhido. ${estado.op === 'READ' ? 'Clique em <b>▶ Ler</b> para copiar o conteúdo para o MDR.' : 'Clique em <b>▶ Escrever</b> para guardar o dado ali.'}`);
  el('dica').textContent = estado.t.dentro ? 'Clique nas células, nos registradores ou no decodificador.' : 'Clique em uma posição para escolhê-la.';
}
/** Rola só a caixa da tabela, nunca a página. */
function mostrarLinha(tr) {
  const caixa = el('caixa-tabela'), topo = el('tabela').tHead.offsetHeight;
  if (tr.offsetTop - topo < caixa.scrollTop || tr.offsetTop + tr.offsetHeight > caixa.scrollTop + caixa.clientHeight) caixa.scrollTop = tr.offsetTop - topo - caixa.clientHeight / 3;
}
function valoresCelula() { const { valores } = estado.celula; return { ...valores, Saida: saidaDaCelula(valores) }; }
function valoresPar() {
  const p = estado.par, acesso = p.acao === 'gravar' || p.acao === 'ler', dram = acesso || p.acao === 'refresh' || (p.acao === 'tempo' && p.regravou);
  const nao = (x) => (x === 'X' ? 'X' : 1 - x), d = p.bitDram();
  return { linha: acesso ? 1 : 0, linhaD: dram ? 1 : 0, s: p.sram, sn: nao(p.sram), bs: acesso ? p.sram : 'Z', bsn: acesso ? nao(p.sram) : 'Z', bd: dram ? d : 'Z', cap: d };
}
function atualizarPar(svg) {
  const p = estado.par, altura = 94 * p.carga, barra = svg.querySelector('#carga'), base = Number(barra.dataset.base ??= Number(barra.getAttribute('y')) + 94);
  barra.setAttribute('y', base - altura); barra.setAttribute('height', altura); barra.dataset.v = p.bitDram();
  svg.querySelector('#carga-texto').textContent = `${Math.round(p.carga * 100)}%`;
  el('leitura').innerHTML = frasePar(p);
  el('dica').textContent = 'O tempo está em câmera lenta. A queda da carga é ilustrativa.';
  el('refresh-auto').setAttribute('aria-pressed', p.automatico);
  el('tempo-passa').textContent = estado.relogio ? '❚❚ Pausar' : '▶ Passar o tempo';
  el('relogio-par').textContent = `Tempo: ${p.t} ms`;
  desenharCarga();
}
/** Carga ao longo do tempo: cai sozinha e volta a 100% a cada regravação. */
function desenharCarga() {
  const caixa = el('tempo'), p = estado.par, L = Math.max(220, caixa.clientWidth), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), A = 6 * rem, esq = 6.6 * rem, pe = 1.4 * rem;
  const janela = 20 * PASSO_MS, t0 = Math.max(0, p.t - janela), x = (t) => esq + ((t - t0) / janela) * (L - esq - 2 * rem), y = (c) => 8 + (1 - c) * (A - pe - 8);
  const pontos = p.historia.filter((h) => h.t >= t0).map((h) => `${x(h.t).toFixed(1)},${y(h.carga).toFixed(1)}`), f = Math.min(0.8 * rem, 16);
  const marcas = Array.from({ length: 6 }, (_, i) => Math.ceil(t0 / 64) * 64 + i * 64).filter((t) => t <= t0 + janela);
  caixa.innerHTML = `<svg class="carga-tempo" width="${L}" height="${A}" role="img" aria-label="Carga agora: ${Math.round(p.carga * 100)}%" style="font-size:${f}px">
    <path class="limiar" d="M${esq} ${y(LIMIAR)}H${L - 4}"/><path class="eixo" d="M${esq} 4V${A - pe}H${L - 4}"/>
    <text x="${esq - 8}" y="${y(1) + f * 0.6}" style="text-anchor:end">100%</text><text x="${esq - 8}" y="${y(LIMIAR) + f * 0.35}" style="text-anchor:end">limite 50%</text>
    ${marcas.map((t) => `<text x="${x(t)}" y="${A - 3}" style="text-anchor:middle">${t} ms</text>`).join('')}
    <polyline points="${pontos.join(' ')}"/><circle cx="${x(p.t)}" cy="${y(p.carga)}" r="5"/></svg>`;
}

// ---------- operações ----------
function parar() { clearInterval(estado.relogio); estado.relogio = null; }
function pausar() { parar(); mostrarCampos(); atualizar(false); }
function iniciarOperacao() {
  uso.iniciar({ op: estado.op, endereco: estado.endereco, dado: estado.dado });
  el('aviso').hidden = true;
  Object.assign(estado, { mexeu: true, frase: '' });
}
function irPara(i) {
  if (!uso.op) iniciarOperacao();
  uso.irPara(i); estado.frase = '';
  if (uso.concluida) { parar(); mostrarCampos(); }
  atualizar();
}
function executar() {
  if (estado.relogio) return pausar();
  if (!uso.emAndamento) iniciarOperacao();
  mostrarCircuito();
  irPara(uso.i + 1);
  if (uso.concluida) return;
  estado.relogio = setInterval(() => irPara(uso.i + 1), RITMO);
  mostrarCampos();
}
function trocarMemoria(nova, texto, exemplo = '') {
  parar();
  const antes = { exemplo: estado.exemplo };
  uso.trocar(nova); estado.exemplo = exemplo; estado.mexeu = true;
  ajustarCampos(); montar();
  avisar(texto, 'Desfazer', () => { parar(); uso.desfazer(); estado.exemplo = antes.exemplo; ajustarCampos(); montar(); el('aviso').hidden = true; });
}
function avisar(texto, sim, agir, cancelar) {
  el('aviso').hidden = false; el('aviso-texto').textContent = texto;
  el('aviso-sim').textContent = sim; el('aviso-sim').onclick = agir;
  el('aviso-nao').hidden = !cancelar; el('aviso-nao').onclick = () => { el('aviso').hidden = true; cancelar?.(); };
}
function mudarCapacidade(posicoes, bits) {
  uso.fechar(); parar(); mostrarCampos(); atualizar(false);
  const m = uso.memoria, { memoria, perdas } = redimensionar(m, posicoes, bits), nome = `${posicoes} × ${plural(bits, 'bit', 'bits')}`;
  el('personalizar').hidden = true;
  if (posicoes === m.posicoes && bits === m.bits) return mostrarCapacidade();
  const aplicar = () => trocarMemoria(memoria, `Agora a memória tem ${nome}.`, perdas.length ? '' : estado.exemplo);
  if (!perdas.length) return aplicar();
  mostrarCapacidade();
  avisar(`Em ${nome}, ${perdas.length === 1 ? '1 posição perde' : `${perdas.length} posições perdem`} dados (${perdas.slice(0, 4).map((e) => formatar(e, nEnd(), 'bin')).join(', ')}${perdas.length > 4 ? '…' : ''}). Mudar mesmo assim?`, 'Mudar', aplicar, () => {});
}
function carregar(id) {
  uso.fechar();
  const ex = EXEMPLOS.find((x) => x.id === id), m = uso.memoria;
  uso.trocar(criarMemoria(Math.max(m.posicoes, ex.posicoes), Math.max(m.bits, ex.bits), ex.gerar()));
  estado.exemplo = id;
}
function prepararEtapa(etapa) {
  const { t } = estado, { cena } = desafioDe(t)[etapa];
  const haviaDados = uso.quadro.dados.some((x) => x);
  parar();
  Object.assign(estado, { etapa, feito: false });
  if (t.cena === 'memoria') { Object.assign(estado, { endereco: 0, dado: 0 }); trocarMemoria(criarMemoria(16, 8, cena.dados), 'A memória foi preparada para a tarefa.'); }
  else if (t.cena === 'celula') novaCelula(cena.entradas, cena.Q);
  else estado.par = criarPar();
  estado.mexeu = false;
  montar();
  if (t.cena === 'memoria') el('aviso').hidden = !haviaDados; // só há o que desfazer se algo foi trocado
}
function mudarCelula(novas) { estado.mexeu = true; estado.celula.mudar(novas); atualizar(); }
function agirPar(nome) {
  const p = estado.par; estado.mexeu = true;
  if (nome === 'gravar1' || nome === 'gravar0') p.gravar(Number(nome.at(-1))); else p[nome]();
  atualizar();
}
function abrirBloco(id) {
  const { mar } = uso.quadro; // antes de fechar: no meio da operação, o MAR já tem o novo endereço
  parar(); uso.fechar(); atualizar(false);
  location.href = id === 'decodificador' ? `../combinacionais/index.html#/decodificador?A1=${bitDe(mar, 1)}&A0=${bitDe(mar, 0)}`
    : `../sequenciais/index.html#/latch-d?D=${estado.celula.entradas.Dado}&CK=${estado.celula.valores.c}&Q=${estado.celula.valores.Q}`;
}
function explicar(alvo) {
  const { celula, parte, endereco } = alvo.dataset;
  if (endereco !== undefined) return escolherEndereco(Number(endereco));
  if (estado.relogio) pausar();
  if (parte) estado.frase = PARTES[parte];
  else {
    const [k, b] = celula.split('.').map(Number), x = bitDe(uso.quadro.dados[k], b);
    estado.frase = `Esta célula fica na linha <b>${formatar(k, nEnd(), 'bin')}</b>, coluna <b>${b}</b>, e guarda <b>${x}</b>. ${x ? `Nesta coluna, o 1 vale ${2 ** b}.` : ''} <a href="#/celula?Q=${x}">Ver uma célula por dentro</a>`;
  }
  atualizar(false);
  estado.frase = '';
}

// ---------- eventos ----------
el('operacao').addEventListener('submit', (e) => { e.preventDefault(); if (!el('executar').disabled) executar(); });
el('operacao').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b?.dataset.op) return mudarPedido({ op: b.dataset.op });
  if (b?.dataset.bit === undefined) return;
  const campo = b.parentElement.id.replace('-bits', ''), i = Number(b.dataset.bit);
  delete estado.erros[campo];
  mudarPedido({ [campo]: estado[campo] + (bitDe(estado[campo], i) ? -1 : 1) * 2 ** i });
});
for (const [campo, bits] of Object.entries(CAMPOS)) {
  el(campo).oninput = () => {
    const r = lerNumero(el(campo).value, bits(), baseCampo());
    if (r.erro) { estado.erros[campo] = r.erro; mudarPedido({}, campo); } else { delete estado.erros[campo]; mudarPedido({ [campo]: r.valor }, campo); }
  };
  el(campo).onblur = () => mostrarCampos();
  el(campo).onfocus = () => el(campo).select();
}
el('passo-voltar').onclick = () => { parar(); mostrarCampos(); irPara(uso.i - 1); };
el('passo-avancar').onclick = () => { parar(); mostrarCampos(); irPara(uso.i + 1); };
el('passos').addEventListener('click', (e) => { const p = e.target.closest('button')?.dataset.passo; if (p && !el('executar').disabled) { parar(); mostrarCampos(); irPara(Number(p)); el('passos').children[p - 1].firstElementChild.focus(); } });
el('base').onchange = (e) => { estado.base = e.target.value; estado.erros = {}; montarTabela(); mostrarCampos(); atualizar(false); };
el('capacidade').onchange = (e) => {
  if (e.target.value !== 'outra') return mudarCapacidade(...e.target.value.split('x').map(Number));
  el('p-posicoes').value = uso.memoria.posicoes; el('p-bits').value = uso.memoria.bits; mostrarCapacidade();
  el('personalizar').hidden = false; el('p-posicoes').focus();
};
el('personalizar').addEventListener('submit', (e) => { e.preventDefault(); mudarCapacidade(Number(el('p-posicoes').value), Number(el('p-bits').value)); });
el('p-cancelar').onclick = () => { el('personalizar').hidden = true; };
el('metades').addEventListener('click', (e) => { const m = e.target.closest('button')?.dataset.metade; if (m) { estado.metade = m; desenhar(); atualizar(false); } });
el('limpar').onclick = () => trocarMemoria(criarMemoria(uso.memoria.posicoes, uso.memoria.bits), 'A memória foi limpa: tudo voltou a 0.');
el('exemplo').onchange = (e) => {
  const ex = EXEMPLOS.find((x) => x.id === e.target.value);
  if (!ex) { el('exemplo').value = estado.exemplo; return; }
  const m = uso.memoria;
  trocarMemoria(criarMemoria(Math.max(m.posicoes, ex.posicoes), Math.max(m.bits, ex.bits), ex.gerar()), `Exemplo carregado: ${ex.nome}.`, ex.id);
};
el('tabela').addEventListener('click', (e) => {
  const i = e.target.closest('tr')?.dataset.linha;
  if (i === undefined) return;
  if (estado.t.cena === 'memoria') escolherEndereco(Number(i));
  else if (estado.t.tabela.quando) mudarCelula(estado.t.tabela.quando[i]);
});
el('quadro').addEventListener('click', (e) => { const a = e.target.closest('[role="button"]'); if (a) explicar(a); });
el('quadro').addEventListener('keydown', (e) => {
  const a = e.target.closest?.('[role="button"]');
  if (!a) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); const { celula, endereco } = a.dataset; explicar(a); if (endereco !== undefined) el('quadro').querySelector(`[data-endereco="${endereco}"]`)?.focus(); else if (celula) a.focus(); return; }
  const todos = [...el('quadro').querySelectorAll(a.dataset.celula ? '[data-celula]' : '[data-endereco]')], n = a.dataset.celula ? a.parentElement.children.length : 1;
  const alvo = todos[todos.indexOf(a) + ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key] ?? NaN)];
  if (!alvo) return;
  e.preventDefault(); e.stopPropagation(); a.setAttribute('tabindex', '-1'); alvo.setAttribute('tabindex', '0'); alvo.focus();
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || estado.t.cena !== 'memoria' || !uso.op || e.target.closest?.('select, input, .quadro')) return;
  if (e.key === 'ArrowRight' && !el('passo-avancar').disabled) el('passo-avancar').click();
  if (e.key === 'ArrowLeft' && !el('passo-voltar').disabled) el('passo-voltar').click();
});
el('celula-reiniciar').onclick = () => { const p = desafioDe(estado.t)[estado.etapa]; if (p) return prepararEtapa(estado.etapa); novaCelula({ Linha: 0, Dado: 0, Escrever: 0 }, 0); atualizar(false); };
document.querySelectorAll('[data-par]').forEach((b) => { b.onclick = () => agirPar(b.dataset.par); });
el('tempo-passa').onclick = () => {
  if (estado.relogio) { parar(); return atualizar(false); }
  estado.relogio = setInterval(() => agirPar('passar'), RITMO_PAR); agirPar('passar');
};
el('refresh-auto').onclick = () => { estado.par.automatico = !estado.par.automatico; atualizar(false); };
document.addEventListener('visibilitychange', () => { if (document.hidden && estado.relogio) { parar(); if (estado.t.cena === 'memoria') mostrarCampos(); atualizar(false); } });
function abrirEndereco() { parar(); uso.fechar(); lerEndereco(); Object.assign(estado, { etapa: -1, mexeu: false, feito: false }); el('aviso').hidden = true; montar(); if (emMissao(estado.t)) prepararEtapa(0); }
window.addEventListener('hashchange', abrirEndereco);

iniciarAparencia();
iniciarApresentacao();
montarMenu(CATALOGO_MEM);
el('exemplo').innerHTML = `<option value="">um exemplo…</option>${EXEMPLOS.map((x) => `<option value="${x.id}">${x.nome}</option>`).join('')}`;
el('p-posicoes').innerHTML = LIMITES.posicoes.map((n) => `<option>${n}</option>`).join('');
el('p-bits').innerHTML = Array.from({ length: LIMITES.bitsMax }, (_, i) => `<option>${i + 1}</option>`).join('');
recuperar();
abrirEndereco();
el('base').value = estado.base;
new ResizeObserver(() => { if (quadroEstreito() !== estado.estreito) { desenhar(); atualizar(false); } }).observe(el('quadro'));
new ResizeObserver(() => { if (estado.t.cena === 'par') desenharCarga(); }).observe(el('tempo'));
return {  };
})();

})();
