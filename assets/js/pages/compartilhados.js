/**
 * compartilhados.js — acervo de uma área, organizado por eixo temático.
 *
 *   compartilhados.html?a=desenvolvimento-web
 *
 * Esta é a única fonte dos materiais das disciplinas da área: cada item está
 * cadastrado uma vez em data/acervo-<area>.js e declara, em `disciplinas`, em
 * quais disciplinas é usado. Os filtros desta página recortam esse acervo —
 * por uso, eixo, tipo e nível — sem duplicar nada.
 */

import { disciplineById } from "../../../data/disciplines.js";
import { categoryById } from "../../../data/library.js";

import { boot, demoNotice } from "../main.js";
import { icon } from "../core/icons.js";
import { esc, qs, qsa, render } from "../core/dom.js";
import { typeInfo } from "../core/taxonomy.js";
import { normalize } from "../core/search.js";
import {
  plural,
  queryParam,
  areaUrl,
  disciplineUrl,
  categoryUrl,
} from "../core/format.js";
import {
  areas,
  areaById,
  acervoDaArea,
  ehCompartilhado,
  decorar,
  nivelInfo,
  niveisDisponiveis,
  eixosComMateriais,
} from "../core/acervo.js";
import { resourceList, emptyState } from "../components/resource-list.js";
import { createFilterGroup } from "../components/filters.js";

/* Sem parâmetro, abre a primeira área cadastrada — evita página vazia. */
const pedido = queryParam("a");
const area = pedido ? areaById[pedido] : areas[0];

if (!area) {
  boot({ title: "Conteúdos compartilhados" });
  render(
    qs("#shared-sections"),
    emptyState(
      "Área não encontrada.",
      "O endereço acessado não corresponde a nenhuma área cadastrada."
    )
  );
} else {
  boot({ title: `Conteúdos compartilhados · ${area.name}`, accentHue: area.hue });
  renderAcervo(area);
}

/* ------------------------------------------------------------------------- */
function renderAcervo(data) {
  const itens = acervoDaArea(data);
  const turmas = (data.disciplinas || [])
    .map((id) => disciplineById[id])
    .filter(Boolean);

  /* --- Cabeçalho ---------------------------------------------------------- */
  render(qs("#shared-icon"), icon("library", { size: 24 }));
  render(qs("#shared-eyebrow"), esc(`Acervo · ${data.name}`));

  render(
    qs("#breadcrumb"),
    `<li><a href="index.html">Início</a></li>
     <li>${icon("chevron-right", { size: 14 })}</li>
     <li><a href="${areaUrl(data.id)}">${esc(data.name)}</a></li>
     <li>${icon("chevron-right", { size: 14 })}</li>
     <li aria-current="page">Conteúdos compartilhados</li>`
  );

  render(
    qs("#shared-lead"),
    `Materiais organizados por tecnologia e assunto. Cada item é cadastrado uma
     única vez e indica em qual disciplina é usado — ${esc(
       turmas.map((t) => t.name).join(" e ")
     )} — ou nas duas.`
  );

  render(
    qs("#shared-meta"),
    `<li>${icon("book-open", { size: 15 })}${plural(
      itens.length,
      "material",
      "materiais"
    )}</li>
     <li>${icon("library", { size: 15 })}${plural(
      itens.filter(ehCompartilhado).length,
      "compartilhado entre as duas",
      "compartilhados entre as duas"
    )}</li>
     <li>${icon("blocks", { size: 15 })}${plural(
      (data.eixos || []).length,
      "eixo",
      "eixos"
    )}</li>`
  );

  /* --- Índice dos eixos --------------------------------------------------- */
  render(
    qs("#shared-toc"),
    eixosComMateriais(data)
      .map(
        (eixo) =>
          `<a class="chip" href="#${eixo.id}">${icon(eixo.icon, {
            size: 15,
          })}<span>${esc(eixo.name)}</span><span class="chip__count">${
            eixo.total
          }</span></a>`
      )
      .join("")
  );

  /* --- Campo de filtro por texto ------------------------------------------ */
  render(
    qs("#shared-search"),
    `<div class="search" style="margin-top:0">
       <label class="sr-only" for="shared-input">Filtrar materiais</label>
       <div class="search__field">
         ${icon("search", { size: 19 })}
         <input class="search__input" type="search" id="shared-input"
                placeholder="Filtrar por título, descrição ou tecnologia…" />
       </div>
     </div>`
  );

  /* --- Opções dos filtros -------------------------------------------------- */
  const usoOptions = [
    ...turmas.map((turma) => ({
      id: turma.id,
      label: turma.name,
      icon: turma.icon,
      count: itens.filter((item) => (item.disciplinas || []).includes(turma.id))
        .length,
    })),
    {
      id: "ambas",
      label: "Nas duas disciplinas",
      icon: "library",
      count: itens.filter(ehCompartilhado).length,
    },
  ];

  const eixoOptions = (data.eixos || []).map((eixo) => ({
    id: eixo.id,
    label: eixo.name,
    icon: eixo.icon,
    count: itens.filter((item) => item.eixo === eixo.id).length,
  }));

  const typeCounts = new Map();
  for (const item of itens) {
    typeCounts.set(item.type, (typeCounts.get(item.type) || 0) + 1);
  }
  const typeOptions = [...typeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({
      id,
      label: typeInfo(id).label,
      icon: typeInfo(id).icon,
      count,
    }));

  const nivelOptions = niveisDisponiveis(itens);

  /* --- Estado -------------------------------------------------------------- */
  const state = { query: "", uso: null, eixo: null, type: null, nivel: null };

  function matches(item) {
    if (state.uso === "ambas" && !ehCompartilhado(item)) return false;
    if (
      state.uso &&
      state.uso !== "ambas" &&
      !(item.disciplinas || []).includes(state.uso)
    ) {
      return false;
    }
    if (state.eixo && item.eixo !== state.eixo) return false;
    if (state.type && item.type !== state.type) return false;
    if (state.nivel && item.nivel !== state.nivel) return false;
    if (!state.query) return true;

    const haystack = normalize(
      [
        item.title,
        item.description,
        (item.tags || []).join(" "),
        typeInfo(item.type).label,
      ].join(" ")
    );

    return normalize(state.query)
      .split(/\s+/)
      .filter(Boolean)
      .every((token) => haystack.includes(token));
  }

  /* --- Renderização de um eixo -------------------------------------------- */
  function eixoSection(eixo) {
    const itensDoEixo = eixo.itens.map((item) => decorar(item));
    const filtrando =
      state.query || state.uso || state.eixo || state.type || state.nivel;

    // Com filtro ativo, eixo sem resultado desaparece em vez de ficar oco.
    if (!itensDoEixo.length && filtrando) return "";

    const topicos = (eixo.topicos || [])
      .map((topico) => `<li class="tag">${esc(topico)}</li>`)
      .join("");

    const biblioteca = (eixo.biblioteca || [])
      .map((id) => categoryById[id])
      .filter(Boolean)
      .map(
        (categoria) =>
          `<a class="chip" href="${categoryUrl(categoria.id)}">${icon(
            categoria.icon,
            { size: 15 }
          )}<span>${esc(categoria.name)}</span></a>`
      )
      .join("");

    return `
      <section class="section" id="${eixo.id}"
               style="padding-top: var(--sp-6); --accent-h:${Number(eixo.hue)}">
        <div class="section__head">
          <div>
            <h2 class="section__title">${icon(eixo.icon, {
              size: 19,
            })} ${esc(eixo.name)}</h2>
            <p class="section__desc">${esc(eixo.description)}</p>
          </div>
          <span class="text-sm text-muted">${plural(
            itensDoEixo.length,
            "material",
            "materiais"
          )}</span>
        </div>

        ${topicos ? `<ul class="tag-list">${topicos}</ul>` : ""}

        ${
          itensDoEixo.length
            ? resourceList(itensDoEixo)
            : emptyState(
                "Nenhum material cadastrado neste eixo ainda.",
                "Os tópicos acima indicam o que ele deve reunir."
              )
        }

        ${
          biblioteca
            ? `<p class="text-sm text-muted" style="margin-top: var(--sp-4)">
                 Documentação oficial destas tecnologias na Biblioteca Técnica:
               </p>
               <nav class="toc" aria-label="Categorias relacionadas na Biblioteca Técnica"
                    style="margin-top: var(--sp-2)">${biblioteca}</nav>`
            : ""
        }
      </section>`;
  }

  function update() {
    const eixos = eixosComMateriais(data, matches);
    const html = eixos.map(eixoSection).join("");
    const total = eixos.reduce((sum, eixo) => sum + eixo.itens.length, 0);

    render(
      qs("#shared-sections"),
      html ||
        emptyState(
          "Nenhum material corresponde aos filtros.",
          "Limpe o texto digitado ou escolha outras opções."
        )
    );

    const count = qs("#shared-count");
    if (count) {
      const partes = [];
      if (state.uso === "ambas") partes.push("usados nas duas disciplinas");
      else if (state.uso) partes.push(`em ${disciplineById[state.uso].name}`);
      if (state.nivel) partes.push(`nível ${nivelInfo(state.nivel).label}`);
      if (state.type) partes.push(`tipo ${typeInfo(state.type).label}`);

      count.textContent = `${plural(
        total,
        "material encontrado",
        "materiais encontrados"
      )}${partes.length ? ` · ${partes.join(" · ")}` : ""}`;
    }

    // Esmaece no índice os eixos que não sobraram depois do filtro.
    const toc = qs("#shared-toc");
    if (toc) {
      const visiveis = new Set(
        eixos.filter((eixo) => eixo.itens.length).map((eixo) => eixo.id)
      );
      qsa("a[href^='#']", toc).forEach((link) => {
        const id = String(link.getAttribute("href") || "").slice(1);
        if (visiveis.has(id)) link.removeAttribute("aria-disabled");
        else link.setAttribute("aria-disabled", "true");
      });
    }
  }

  /* --- Ligações ------------------------------------------------------------ */
  createFilterGroup({
    container: qs("#shared-discipline-filters"),
    label: "Uso",
    options: usoOptions,
    allLabel: "Todas as disciplinas",
    onChange: (value) => {
      state.uso = value;
      update();
    },
  });

  createFilterGroup({
    container: qs("#shared-eixo-filters"),
    label: "Eixo",
    options: eixoOptions,
    allLabel: "Todos",
    onChange: (value) => {
      state.eixo = value;
      update();
    },
  });

  createFilterGroup({
    container: qs("#shared-type-filters"),
    label: "Tipo",
    options: typeOptions,
    allLabel: "Todos",
    onChange: (value) => {
      state.type = value;
      update();
    },
  });

  if (nivelOptions.length) {
    createFilterGroup({
      container: qs("#shared-nivel-filters"),
      label: "Nível",
      options: nivelOptions,
      allLabel: "Todos",
      onChange: (value) => {
        state.nivel = value;
        update();
      },
    });
  }

  qs("#shared-input")?.addEventListener("input", (ev) => {
    state.query = ev.target.value.trim();
    update();
  });

  render(
    qs("#shared-notice"),
    `<aside class="notice" role="note">
       ${icon("info", { size: 18 })}
       <p>
         Cada material aparece uma só vez neste acervo. Para usá-lo também na
         outra disciplina, acrescente o id dela ao campo
         <code>disciplinas</code> do item — nunca copie o material.
         ${turmas
           .map(
             (turma) =>
               `<a href="${disciplineUrl(turma.id)}">${esc(turma.name)}</a>`
           )
           .join(" · ")}
       </p>
     </aside>
     ${demoNotice()}`
  );

  update();

  // Rola até a âncora da URL depois de o conteúdo existir no DOM.
  if (window.location.hash) {
    qs(window.location.hash)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}
