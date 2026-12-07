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

/* --- 3b. áreas e acervos compartilhados ---------------------------------- */
const { areas } = await import(`file://${ROOT}/data/areas.js`);
const { acervos } = await import(`file://${ROOT}/data/acervo.js`);

const NIVEIS = ["introdutorio", "intermediario", "avancado"];
const idsDisciplinas = new Set(disciplines.map((d) => d.id));
const idsCategorias = new Set(libraryCategories.map((c) => c.id));
let itensAcervo = 0;

for (const a of areas) {
  if (!hueOk(a.hue)) erro(`hue inválido na área ${a.id}`);

  for (const id of a.disciplinas || []) {
    if (!idsDisciplinas.has(id)) {
      erro(`área ${a.id} aponta para disciplina inexistente "${id}"`);
    }
  }

  const idsEixos = new Set((a.eixos || []).map((e) => e.id));
  for (const e of a.eixos || []) {
    if (!hueOk(e.hue)) erro(`hue inválido no eixo ${a.id}/${e.id}`);
    for (const id of e.biblioteca || []) {
      if (!idsCategorias.has(id)) {
        erro(`eixo ${a.id}/${e.id} aponta para categoria inexistente "${id}"`);
      }
    }
  }

  const acervo = acervos[a.acervo];
  if (!acervo) {
    erro(`área ${a.id} aponta para o acervo inexistente "${a.acervo}"`);
    continue;
  }

  for (const item of acervo) {
    itensAcervo++;
    checaItem(`acervo:${a.id}`, item, true);

    if (!idsEixos.has(item.eixo)) {
      erro(`eixo inválido "${item.eixo}" em ${a.id}/${item.title}`);
    }
    if (!(item.disciplinas || []).length) {
      erro(`material sem disciplinas em ${a.id}/${item.title}`);
    }
    for (const id of item.disciplinas || []) {
      if (!(a.disciplinas || []).includes(id)) {
        erro(
          `disciplina "${id}" fora da área ${a.id} em ${a.id}/${item.title}`
        );
      }
    }
    if (item.nivel && !NIVEIS.includes(item.nivel)) {
      erro(`nível inválido "${item.nivel}" em ${a.id}/${item.title}`);
    }
  }

  // Materiais do acervo não devem estar repetidos em `resources`.
  const urlsAcervo = new Set(acervo.map((item) => item.url).filter(Boolean));
  for (const id of a.disciplinas || []) {
    const disciplina = disciplines.find((d) => d.id === id);
    for (const r of disciplina?.resources || []) {
      if (r.url && urlsAcervo.has(r.url)) {
        erro(`material duplicado entre ${id}/resources e o acervo: ${r.url}`);
      }
    }
  }
}

console.log(
  `  ${disciplines.length} disciplinas, ${libraryCategories.length} categorias, ` +
    `${areas.length} área(s), ${itens} itens (${itensAcervo} no acervo)`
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
