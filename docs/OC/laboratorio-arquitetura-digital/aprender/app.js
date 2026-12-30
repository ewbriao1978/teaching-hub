/* Laboratório de Arquitetura Digital — ARQUIVO GERADO por tools/build.mjs; edite src/. */
(function () {
'use strict';
const modulos = {};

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

// ===== src/aprender/atividades.js =====
modulos['src/aprender/atividades.js'] = (() => {
// Lógica das atividades próprias da trilha, sem DOM.
const { g } = modulos['src/componentes/ajudas.js'];
const { simular } = modulos['src/nucleo/netlist.js'];

const OPCOES_XOR = ['AND', 'OR', 'NAND', 'NOR'];
/** Duas portas recebem A e B; a terceira junta as respostas. */
const circuitoXor = ([p1, p2, p3]) => ({ entradas: ['A', 'B'], saidas: ['S'],
  portas: [g('g1', p1, ['A', 'B'], 'X1'), g('g2', p2, ['A', 'B'], 'X2'), g('g3', p3, ['X1', 'X2'], 'S')] });

function avaliarXor(escolha) {
  const c = circuitoXor(escolha);
  const linhas = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([A, B]) => { const { X1, X2, S } = simular(c, { A, B }).valores; return { A, B, X1, X2, S, quer: A ^ B }; });
  const ruim = linhas.find((l) => l.S !== l.quer), certas = linhas.filter((l) => l.S === l.quer).length;
  return { linhas, certo: !ruim, retorno: !ruim ? 'As quatro linhas coincidem: o seu circuito é uma XOR.'
    : `${certas ? `${certas} ${certas === 1 ? 'linha certa' : 'linhas certas'} de 4` : 'Nenhuma linha certa'}. Com A = ${ruim.A} e B = ${ruim.B}, o seu circuito dá ${ruim.S}, e a XOR dá ${ruim.quer}.` };
}

const PERGUNTAS_BITS = [64, 100];
function avaliarBits(posicoes, bits) {
  const total = 2 ** bits, conta = `Com ${bits} ${bits === 1 ? 'bit' : 'bits'} há 2<sup>${bits}</sup> = ${total} endereços`;
  if (total < posicoes) return { certo: false, retorno: `${conta}: ${posicoes - total} das ${posicoes} posições ficariam sem número.` };
  if (total / 2 >= posicoes) return { certo: false, retorno: `${conta}: cabe, mas sobra. Dá para usar um bit a menos?` };
  return { certo: true, retorno: total === posicoes ? `${conta}, exatamente um para cada posição.` : `${conta}. Com um bit a menos seriam ${total / 2}, e faltariam ${posicoes - total / 2}.` };
}
return { OPCOES_XOR, circuitoXor, avaliarXor, PERGUNTAS_BITS, avaliarBits };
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

// ===== src/aprender/main.js =====
modulos['src/aprender/main.js'] = (() => {
// Página da trilha: lista de missões e as atividades que não são de laboratório.
const { NIVEIS, MISSOES, LABORATORIOS, urlMissao, seguinte, lerProgresso, concluir, zerarProgresso } = modulos['src/aprender/trilha.js'];
const { OPCOES_XOR, circuitoXor, avaliarXor, PERGUNTAS_BITS, avaliarBits } = modulos['src/aprender/atividades.js'];
const { simular } = modulos['src/nucleo/netlist.js'];
const { iniciarAparencia } = modulos['src/ui/aparencia.js'];
const { desenharCircuito, pintarCircuito, ligarEntradas } = modulos['src/ui/desenho.js'];
const { dispor } = modulos['src/ui/disposicao.js'];
const { el, quadroEstreito } = modulos['src/ui/comum.js'];

const TITULO = document.title;
let missao = null;

// ---------- lista ----------
function mostrarLista() {
  const feitas = lerProgresso(), total = MISSOES.length, proxima = MISSOES.find((m) => !feitas.has(m.id));
  el('progresso').value = feitas.size; el('progresso').max = total;
  el('progresso-texto').textContent = feitas.size ? `${feitas.size} de ${total} missões concluídas` : `${total} missões curtas`;
  el('continuar').textContent = !proxima ? 'Seguir para o Neander →' : feitas.size ? `Continuar: ${proxima.titulo}` : 'Começar a primeira missão';
  el('continuar').href = proxima ? urlMissao(proxima) : el('ir-neander').href;
  el('completa').hidden = !!proxima;
  el('zerar').hidden = !feitas.size; el('zerar').textContent = 'Recomeçar do zero'; el('zerar').dataset.certeza = '';
  let k = 0;
  el('niveis').innerHTML = NIVEIS.map((n) => `<section class="painel nivel"><h2>${n.nome}</h2><p>${n.texto}</p><ol start="${k + 1}">${n.missoes.map((m) => {
    k += 1;
    const feita = feitas.has(m.id), atual = m === proxima;
    return `<li><a href="${urlMissao(m)}" class="${feita ? 'feita' : atual ? 'atual' : ''}"${atual ? ' aria-current="step"' : ''}><b class="ordem" aria-hidden="true">${feita ? '✓' : k}</b><span><strong>${m.titulo}</strong>${m.resumo}</span><small>${feita ? 'Concluída' : LABORATORIOS[m.pagina]}</small></a></li>`;
  }).join('')}</ol></section>`).join('');
}
el('zerar').onclick = () => {
  if (el('zerar').dataset.certeza) { zerarProgresso(); return mostrarLista(); }
  el('zerar').dataset.certeza = '1'; el('zerar').textContent = 'Apagar o progresso? Clique para confirmar';
};

// ---------- atividades ----------
function retorno(certo, html, completa = certo) {
  el('retorno').innerHTML = html; el('retorno').classList.toggle('certo', certo);
  if (completa) concluir(missao);
  el('seguir').hidden = !completa;
}
const xor = { escolha: ['AND', 'AND', 'AND'], entradas: { A: 1, B: 0 }, mexeu: false, antes: {}, estreito: null, desenho: null, dica: 0 };
const DICAS_XOR = ['A XOR dá 1 quando há pelo menos um 1, mas não dois. São duas condições.', 'Uma porta pode perguntar “há algum 1?” e a outra, “não são os dois?”.', '“Há algum 1?” é a OR. “Não são os dois?” é a NAND. As duas precisam ser verdade ao mesmo tempo.'];
function montarXor() {
  el('area').innerHTML = `<div class="xor"><div><div class="quadro" id="quadro"></div><p class="dica">Clique em A e B para testar.</p></div>
    <div><div class="escolhas">${['Porta 1 (A, B)', 'Porta 2 (A, B)', 'Porta 3 (junta as duas)'].map((n, i) => `<label>${n}<select data-porta="${i}">${OPCOES_XOR.map((o) => `<option${o === xor.escolha[i] ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}</div>
    <table class="tabela" id="tabela-xor"></table><button id="dica">Quero uma dica</button><p class="nota" id="dica-texto" aria-live="polite"></p></div></div>`;
  el('area').querySelectorAll('select').forEach((s) => { s.onchange = () => { xor.escolha[s.dataset.porta] = s.value; xor.mexeu = true; desenharXor(); }; });
  el('dica').onclick = () => { el('dica-texto').textContent = DICAS_XOR[Math.min(xor.dica, 2)]; xor.dica += 1; };
  el('tabela-xor').onclick = (e) => { const l = e.target.closest('tr[data-a]'); if (l) { Object.assign(xor.entradas, { A: Number(l.dataset.a), B: Number(l.dataset.b) }); pintarXor(); } };
  desenharXor();
  new ResizeObserver(() => { if (el('quadro') && quadroEstreito() !== xor.estreito) desenharXor(); }).observe(el('quadro'));
}
function desenharXor() {
  xor.estreito = quadroEstreito(); xor.antes = {};
  xor.desenho = dispor(circuitoXor(xor.escolha), xor.estreito);
  el('quadro').innerHTML = desenharCircuito(xor.desenho, { titulo: `Seu circuito: ${xor.escolha.join(', ')}` });
  el('quadro').style.setProperty('--larg', xor.desenho.caixa[2]); el('quadro').style.setProperty('--alt', xor.desenho.caixa[3]);
  ligarEntradas(el('quadro').firstElementChild, (n) => { xor.entradas[n] = 1 - xor.entradas[n]; pintarXor(); });
  pintarXor();
  const r = avaliarXor(xor.escolha);
  retorno(r.certo, r.certo ? `Certo! ${r.retorno} Há mais de uma montagem possível.` : xor.mexeu ? r.retorno : 'Troque as portas até a coluna S ficar igual à coluna XOR.');
}
function pintarXor() {
  const { valores } = simular(circuitoXor(xor.escolha), xor.entradas);
  pintarCircuito(el('quadro').firstElementChild, xor.desenho, valores, { mudou: new Set(Object.keys(xor.antes).filter((k) => xor.antes[k] !== valores[k])) });
  xor.antes = valores;
  el('tabela-xor').innerHTML = `<thead><tr><th scope="col">A</th><th scope="col">B</th><th scope="col" class="div">S</th><th scope="col">XOR</th><th scope="col"><span class="oculto">Confere?</span></th></tr></thead><tbody>${avaliarXor(xor.escolha).linhas.map((l) =>
    `<tr data-a="${l.A}" data-b="${l.B}" class="${l.A === xor.entradas.A && l.B === xor.entradas.B ? 'atual' : ''}"><td>${l.A}</td><td>${l.B}</td><td class="div">${l.S}</td><td>${l.quer}</td><td>${l.S === l.quer ? '✓' : '✗'}</td></tr>`).join('')}</tbody>`;
}

let pergunta = 0;
function montarBits() {
  const n = PERGUNTAS_BITS[pergunta];
  el('area').innerHTML = `<p class="pergunta">${pergunta ? 'Agora sem número redondo: quantos' : 'Quantos'} bits de endereço são necessários, no mínimo, para uma memória de <b>${n} posições</b>?</p>
    <div class="respostas" role="group" aria-label="Quantidade de bits">${Array.from({ length: 8 }, (_, i) => `<button data-n="${i + 1}" aria-pressed="false">${i + 1}</button>`).join('')}</div>`;
  el('area').querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => {
    const r = avaliarBits(n, Number(b.dataset.n)), ultima = pergunta === PERGUNTAS_BITS.length - 1;
    el('area').querySelectorAll('[data-n]').forEach((x) => { x.setAttribute('aria-pressed', x === b); });
    retorno(r.certo, r.certo ? `Certo! ${r.retorno}` : r.retorno, r.certo && ultima);
    if (r.certo && !ultima && !el('outra')) { el('area').insertAdjacentHTML('beforeend', '<button id="outra" class="primario">Mais uma pergunta</button>'); el('outra').onclick = () => { pergunta += 1; montarBits(); }; }
  }; });
  retorno(false, 'Escolha um número. Se errar, a resposta mostra por quê.');
}
const ATIVIDADES = { 'montar-xor': montarXor, 'bits-de-endereco': () => { pergunta = 0; montarBits(); } };

function abrir() {
  const id = location.hash.replace(/^#\/?/, '').split('?')[0];
  missao = ATIVIDADES[id] ? MISSOES.find((m) => m.id === id) : null;
  el('lista').hidden = !!missao; el('atividade').hidden = !missao;
  document.title = missao ? `${missao.titulo} — ${TITULO}` : TITULO;
  if (!missao) return mostrarLista();
  el('numero').textContent = `Missão ${MISSOES.indexOf(missao) + 1} de ${MISSOES.length}`;
  el('titulo').textContent = missao.titulo; el('resumo').textContent = missao.resumo;
  el('seguir').href = urlMissao(seguinte(missao)); el('seguir').hidden = true;
  ATIVIDADES[id]();
  scrollTo(0, 0);
}
window.addEventListener('hashchange', abrir);
window.addEventListener('pageshow', (e) => { if (e.persisted && !missao) mostrarLista(); });
iniciarAparencia();
abrir();
return {  };
})();

})();
