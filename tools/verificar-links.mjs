/**
 * verificar-links.mjs — integridade de caminhos, dados e links.
 *
 *   node tools/verificar-links.mjs             # só checagens locais (offline)
 *   node tools/verificar-links.mjs --externos  # também testa as URLs externas
 *
 * Checagens locais:
 *   1. todo href/src relativo dos HTML existe no disco (atenção: o GitHub
 *      Pages diferencia maiúsculas de minúsculas);
 *   2. todo `import` dos módulos resolve;
 *   3. seções, tipos, datas e matizes dos dados são válidos;
 *   4. itens sem `demo: true` têm URL http(s) de verdade.
 */

import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./dom-simulado.mjs";

const externos = process.argv.includes("--externos");
let falhas = 0;
const erro = (msg) => {
  console.log(`  ✗ ${msg}`);
  falhas++;
};

/* --- 1. caminhos relativos dos HTML -------------------------------------- */
console.log("Caminhos relativos nos HTML:");
let refs = 0;
for (const page of fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(ROOT, page), "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
    const alvo = ref.split("#")[0].split("?")[0];
    if (!alvo) continue;
    refs++;
    if (!fs.existsSync(path.join(ROOT, alvo))) erro(`${page} -> ${ref}`);
  }
}
console.log(`  ${refs} referências verificadas`);

/* --- 2. grafo de imports -------------------------------------------------- */
console.log("\nImports dos módulos:");
let imports = 0;
const walk = (dir) => {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      walk(rel);
      continue;
    }
    if (!entry.name.endsWith(".js")) continue;
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const m of src.matchAll(/from "([^"]+)"/g)) {
      imports++;
      const alvo = path.resolve(path.dirname(path.join(ROOT, rel)), m[1]);
      if (!fs.existsSync(alvo)) erro(`${rel} -> ${m[1]}`);
    }
  }
};
walk("assets/js");
walk("data");
console.log(`  ${imports} imports verificados`);

/* --- 3. integridade dos dados -------------------------------------------- */
console.log("\nDados:");
const { disciplines } = await import(`file://${ROOT}/data/disciplines.js`);
const { libraryCategories } = await import(`file://${ROOT}/data/library.js`);
const { SECTION_BY_ID, TYPES } = await import(`file://${ROOT}/assets/js/core/taxonomy.js`);

const hueOk = (h) => Number.isInteger(h) && h >= 0 && h < 360;
const urlsExternas = new Set();
let itens = 0;

const checaItem = (origem, item, exigeSecao) => {
  itens++;
  if (exigeSecao && !SECTION_BY_ID[item.section]) {
    erro(`seção inválida "${item.section}" em ${origem}/${item.title}`);
  }
  if (!TYPES[item.type]) erro(`tipo inválido "${item.type}" em ${origem}/${item.title}`);
  if (item.updated && !/^\d{4}-\d{2}-\d{2}$/.test(item.updated)) {
    erro(`data fora do formato AAAA-MM-DD em ${origem}/${item.title}`);
  }
  // Item publicado precisa de destino real: ou uma URL http(s), ou um arquivo
  // que exista no repositório (materiais em `docs/`, por exemplo). Itens com
  // `demo: true` ou `enabled: false` são anunciados sem link — não têm destino
  // a verificar.
  const pendente = item.demo || item.enabled === false;
  if (!pendente && !/^https?:\/\//.test(item.url)) {
    const local = item.url && !/^(#|mailto:|data:)/.test(item.url);
    if (!local) {
      erro(`item sem demo:true e sem URL real em ${origem}/${item.title}`);
    } else if (!fs.existsSync(path.join(ROOT, item.url))) {
      erro(`arquivo local inexistente "${item.url}" em ${origem}/${item.title}`);
    }
  }
  if (/^https?:\/\//.test(item.url)) urlsExternas.add(item.url);
};

for (const d of disciplines) {
  if (!hueOk(d.hue)) erro(`hue inválido na disciplina ${d.id}`);
  for (const r of d.resources || []) checaItem(d.id, r, true);
}
for (const c of libraryCategories) {
  if (!hueOk(c.hue)) erro(`hue inválido na categoria ${c.id}`);
  for (const i of c.items || []) checaItem(c.id, i, false);
}
for (const [id, t] of Object.entries(TYPES)) {
  if (!hueOk(t.hue)) erro(`hue inválido no tipo ${id}`);
}
console.log(
  `  ${disciplines.length} disciplinas, ${libraryCategories.length} categorias, ${itens} itens`
);

/* --- 4. URLs externas (opcional) ----------------------------------------- */
if (externos) {
  console.log(`\nURLs externas (${urlsExternas.size}):`);
  for (const url of [...urlsExternas].sort()) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(15000),
      });
      // 403 costuma ser bloqueio anti-robô (Oracle, por exemplo) e não link morto.
      const marca = res.ok || res.status === 403 ? "✓" : "✗";
      if (!res.ok && res.status !== 403) falhas++;
      console.log(`  ${marca} ${res.status}  ${url}`);
    } catch (err) {
      // Pode ser rede local bloqueando o domínio; conferir no navegador.
      console.log(`  ? ---  ${url}  (${err.name})`);
    }
  }
} else {
  console.log(`\n${urlsExternas.size} URLs externas não testadas (use --externos).`);
}

console.log(falhas ? `\n✗ ${falhas} problema(s)` : "\n✓ Nenhum problema encontrado");
process.exit(falhas ? 1 : 0);
