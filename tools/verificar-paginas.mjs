/**
 * verificar-paginas.mjs — executa cada página num DOM simulado e confere o
 * HTML gerado.
 *
 *   node tools/verificar-paginas.mjs
 *
 * O que detecta: erro em tempo de execução nos módulos de página, tag mal
 * fechada no markup gerado, `undefined`/`NaN` vazando para a tela e id
 * procurado pelo JavaScript que não existe no HTML.
 */

import { makeDom, checkBalance, ROOT } from "./dom-simulado.mjs";

const PAGINAS = [
  { page: "index.html", mod: "pages/home.js" },
  { page: "disciplinas.html", mod: "pages/disciplines.js" },
  { page: "disciplina.html", mod: "pages/discipline.js", search: "?d=backend" },
  { page: "disciplina.html", mod: "pages/discipline.js", search: "?d=web-backend" },
  { page: "disciplina.html", mod: "pages/discipline.js", search: "?d=orgcomp" },
  { page: "disciplina.html", mod: "pages/discipline.js", search: "?d=inexistente" },
  { page: "area.html", mod: "pages/area.js", search: "?a=desenvolvimento-web" },
  { page: "area.html", mod: "pages/area.js", search: "?a=inexistente" },
  {
    page: "compartilhados.html",
    mod: "pages/compartilhados.js",
    search: "?a=desenvolvimento-web",
  },
  { page: "biblioteca.html", mod: "pages/library.js", search: "?c=docker" },
  { page: "busca.html", mod: "pages/search.js", search: "?q=prisma&tipo=doc" },
  { page: "404.html", mod: "main.js" },
];

let falhas = 0;

for (const { page, mod, search = "" } of PAGINAS) {
  const ctx = makeDom({ page, search });
  // A query evita o cache de módulos entre as iterações.
  const url = `file://${ROOT}/assets/js/${mod}?t=${Math.random()}`;

  try {
    await import(url);
  } catch (err) {
    console.log(`✗ ${page}${search} -> ERRO: ${err.message}`);
    falhas++;
    continue;
  }

  const problemas = [];

  for (const [id, frag] of Object.entries(ctx.rendered)) {
    for (const p of checkBalance(frag)) problemas.push(`#${id}: ${p}`);
    if (/undefined|\[object Object\]|NaN/.test(frag)) {
      const trecho = frag.match(/.{0,60}(undefined|\[object Object\]|NaN).{0,40}/)?.[0];
      problemas.push(`#${id}: valor inválido no markup -> ${trecho?.trim()}`);
    }
  }

  if (ctx.missing.length) {
    problemas.push(`ids ausentes no HTML: ${[...new Set(ctx.missing)].join(", ")}`);
  }

  const alvos = Object.keys(ctx.rendered);
  if (problemas.length) falhas++;
  console.log(
    `${problemas.length ? "✗" : "✓"} ${page}${search} — ${alvos.length} alvos preenchidos` +
      (alvos.length ? ` (${alvos.join(", ")})` : "")
  );
  problemas.forEach((p) => console.log(`    ! ${p}`));
}

console.log(
  falhas
    ? `\n${falhas} página(s) com problema`
    : "\nTodas as páginas renderizaram sem problemas"
);
process.exit(falhas ? 1 : 0);
