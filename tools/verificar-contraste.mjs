/**
 * verificar-contraste.mjs — auditoria WCAG do tema claro.
 *
 *   node tools/verificar-contraste.mjs
 *
 * Lê os níveis OKLCH declarados em assets/css/ e os matizes (`hue`) usados em
 * data/ e em core/taxonomy.js, e calcula o contraste de cada combinação em
 * TODOS os matizes — é o que garante que um verde e um azul tenham a mesma
 * legibilidade. Sai com código 1 se alguma combinação ficar abaixo do mínimo.
 *
 * Mínimos: 4,5:1 para texto (WCAG AA) e 3:1 para elementos gráficos.
 */

import fs from "node:fs";
import path from "node:path";
import { oklch2rgb, rgb2oklch, ratio, hex2rgb } from "./cor.mjs";
import { ROOT } from "./dom-simulado.mjs";

const css = ["tokens", "base", "layout", "components"]
  .map((f) => fs.readFileSync(path.join(ROOT, "assets/css", `${f}.css`), "utf8"))
  .join("\n");

/** Imita o mapeamento de gamut do navegador: reduz o croma preservando L e H. */
function clamp(L, C, H) {
  let c = C;
  while (c > 0) {
    const rgb = oklch2rgb(L, c, H);
    if (rgb.every((v) => v > -0.5 && v < 255.5) && Math.abs(rgb2oklch(rgb)[1] - c) < 0.004) {
      return rgb;
    }
    c -= 0.002;
  }
  return oklch2rgb(L, 0, H);
}

/* --- 1. níveis lidos do próprio CSS (garante que testamos o que está lá) --- */
const nivel = (re, rotulo) => {
  const m = css.match(re);
  if (!m) {
    console.log(`  ! nível não encontrado no CSS: ${rotulo}`);
    return null;
  }
  return [parseFloat(m[1]), parseFloat(m[2])];
};

const niveis = {
  accent: nivel(/--accent: oklch\(([\d.]+)% ([\d.]+) var/, "--accent"),
  accentHover: nivel(/--accent-hover: oklch\(([\d.]+)% ([\d.]+) var/, "--accent-hover"),
  soft: nivel(/--accent-soft: oklch\(([\d.]+)% ([\d.]+) var/, "--accent-soft"),
  seloTexto: nivel(/color: oklch\(([\d.]+)% ([\d.]+) var\(--bh\)\)/, "texto do selo"),
  seloFundo: nivel(/background: oklch\(([\d.]+)% ([\d.]+) var\(--bh\)\)/, "fundo do selo"),
  iconeTexto: nivel(/color: oklch\(([\d.]+)% ([\d.]+) var\(--th\)\)/, "ícone de tipo"),
  iconeFundo: nivel(/background: oklch\(([\d.]+)% ([\d.]+) var\(--th\)\)/, "fundo do ícone"),
};

console.log("Níveis lidos do CSS:");
for (const [k, v] of Object.entries(niveis)) {
  if (v) console.log(`  ${k.padEnd(12)} L=${v[0]}%  C=${v[1]}`);
}

/* --- 2. matizes efetivamente usados -------------------------------------- */
const hueOf = (file) =>
  [...fs.readFileSync(path.join(ROOT, file), "utf8").matchAll(/hue: (\d+)/g)].map((m) => +m[1]);

const hues = [
  ...new Set([
    ...hueOf("data/disciplines.js"),
    ...hueOf("data/library.js"),
    ...hueOf("data/areas.js"),
    ...hueOf("assets/js/core/taxonomy.js"),
    75, // matiz fixa do selo "Demonstrativo" (.badge--demo em components.css)
  ]),
].sort((a, b) => a - b);

console.log(`\nMatizes em uso (${hues.length}): ${hues.join(", ")}`);

/* --- 3. auditoria --------------------------------------------------------- */
const branco = hex2rgb("#ffffff");
const token = (nome) => hex2rgb(css.match(new RegExp(`--${nome}: (#[0-9a-f]{6})`))[1]);
const bg = token("bg");

const falhas = [];
const checa = (rotulo, fg, bgc, min) => {
  const r = ratio(fg, bgc);
  if (r < min) falhas.push(`${rotulo} -> ${r.toFixed(2)}:1 (mínimo ${min})`);
  return r;
};

console.log("\nTexto neutro:");
for (const nome of ["text", "text-muted", "text-subtle"]) {
  const sobreBg = checa(`--${nome} sobre --bg`, token(nome), bg, 4.5);
  const sobreBranco = checa(`--${nome} sobre branco`, token(nome), branco, 4.5);
  console.log(
    `  --${nome.padEnd(12)} bg ${sobreBg.toFixed(2)}:1 | branco ${sobreBranco.toFixed(2)}:1`
  );
}

console.log("\nPor matiz — link/botão, chip ativo, selo, ícone, hover:");
let pior = { r: 99, h: null };

for (const h of hues) {
  const accent = clamp(...niveis.accent, h);
  const r = {
    link: checa(`accent h=${h} sobre branco`, accent, branco, 4.5),
    botao: checa(`branco sobre accent h=${h}`, branco, accent, 4.5),
    chip: checa(`accent h=${h} sobre accent-soft`, accent, clamp(...niveis.soft, h), 4.5),
    selo: checa(`selo h=${h}`, clamp(...niveis.seloTexto, h), clamp(...niveis.seloFundo, h), 4.5),
    icone: checa(`ícone h=${h}`, clamp(...niveis.iconeTexto, h), clamp(...niveis.iconeFundo, h), 3),
    hover: checa(`accent-hover h=${h} sobre branco`, clamp(...niveis.accentHover, h), branco, 4.5),
  };

  const menor = Math.min(r.link, r.chip, r.selo);
  if (menor < pior.r) pior = { r: menor, h };

  console.log(
    `  h=${String(h).padStart(3)}  link ${r.link.toFixed(2)}  chip ${r.chip.toFixed(2)}` +
      `  selo ${r.selo.toFixed(2)}  ícone ${r.icone.toFixed(2)}  hover ${r.hover.toFixed(2)}`
  );
}

console.log(`\n  pior caso de texto: h=${pior.h} -> ${pior.r.toFixed(2)}:1`);
console.log(
  falhas.length
    ? `\n✗ ${falhas.length} combinação(ões) fora do AA:\n   ${falhas.join("\n   ")}`
    : "\n✓ Tudo em WCAG AA (texto ≥ 4,5:1; elementos gráficos ≥ 3:1)"
);
process.exit(falhas.length ? 1 : 0);
