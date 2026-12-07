/**
 * layout.js — cabeçalho e rodapé compartilhados.
 *
 * Em vez de repetir o mesmo markup em cada arquivo HTML, as páginas declaram
 * dois marcadores vazios e este módulo os preenche:
 *
 *   <header id="site-header"></header>
 *   <footer id="site-footer"></footer>
 *
 * Assim, alterar a navegação significa alterar apenas `data/site.js`.
 */

import { site } from "../../../data/site.js";
import { icon } from "../core/icons.js";
import { esc, escUrl, qs, qsa, render } from "../core/dom.js";
import { nivelAtual, proximoNivel } from "../core/escala.js";

/** Nome do arquivo HTML atual (ex.: "biblioteca.html"). */
function currentPage() {
  const path = window.location.pathname.split("/").pop();
  return path && path !== "" ? path : "index.html";
}

/** Marca o item de navegação correspondente à página aberta. */
function isCurrent(href) {
  const page = currentPage();
  if (href === page) return true;
  // As páginas de disciplina, de área e do acervo de uma área mantêm
  // "Disciplinas" ativo: são todas navegação dentro do mesmo ramo.
  if (
    href === "disciplinas.html" &&
    ["disciplina.html", "area.html", "compartilhados.html"].includes(page)
  ) {
    return true;
  }
  return false;
}

function headerMarkup() {
  const links = site.nav
    .map(
      (item) => `
      <li>
        <a class="site-nav__link" href="${escUrl(item.href)}"${
        isCurrent(item.href) ? ' aria-current="page"' : ""
      }>
          ${icon(item.icon, { size: 16 })}
          <span>${esc(item.label)}</span>
        </a>
      </li>`
    )
    .join("");

  return `
    <div class="container site-header__inner">
      <a class="brand" href="index.html">
        <span class="brand__mark">${icon("graduation-cap", { size: 19 })}</span>
        <span class="brand__text">
          <span>${esc(site.name)}</span>
          <span class="brand__sub">${esc(site.tagline)}</span>
        </span>
      </a>

      <nav class="site-nav" id="site-nav" aria-label="Navegação principal">
        <ul class="site-nav__list">${links}</ul>
      </nav>

      <div class="header-actions">
        <button type="button" class="icon-btn escala-btn" id="escala-toggle"
                aria-label="Aumentar o tamanho do texto"
                title="Tamanho do texto">
          ${icon("a-large-small", { size: 18 })}
          <span class="escala-btn__rotulo" id="escala-rotulo">${esc(
            nivelAtual().rotulo
          )}</span>
        </button>

        <button type="button" class="icon-btn nav-toggle" id="nav-toggle"
                aria-controls="site-nav" aria-expanded="false"
                aria-label="Abrir menu de navegação">
          ${icon("menu", { size: 18 })}
        </button>
      </div>
    </div>`;
}

/** Lista de links do rodapé (institucionais / profissionais). */
function footerLinks(links) {
  return links
    .map((link) => {
      const demo = link.demo
        ? ' <span class="badge badge--demo">demo</span>'
        : "";
      const external = /^https?:/i.test(link.url);
      const attrs = external
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
      return `<li><a href="${escUrl(link.url)}"${attrs}>${icon(link.icon, {
        size: 15,
      })}<span>${esc(link.label)}</span>${demo}</a></li>`;
    })
    .join("");
}

function footerMarkup() {
  const year = new Date().getFullYear();

  return `
    <div class="container">
      <div class="site-footer__grid">
        <div>
          <p class="site-footer__title">${esc(site.name)}</p>
          <p class="text-sm text-muted">
            ${esc(site.owner.name)} — ${esc(site.owner.role)}<br />
            ${esc(site.owner.institution)}
          </p>
        </div>

        <div>
          <p class="site-footer__title">Navegação</p>
          <ul class="site-footer__list">
            ${site.nav
              .map(
                (item) =>
                  `<li><a href="${escUrl(item.href)}">${icon(item.icon, {
                    size: 15,
                  })}<span>${esc(item.label)}</span></a></li>`
              )
              .join("")}
          </ul>
        </div>

        <div>
          <p class="site-footer__title">Institucional</p>
          <ul class="site-footer__list">${footerLinks(
            site.institutionalLinks
          )}</ul>
        </div>

        <div>
          <p class="site-footer__title">Profissional</p>
          <ul class="site-footer__list">${footerLinks(
            site.professionalLinks
          )}</ul>
        </div>
      </div>

      <div class="site-footer__bottom">
        <span>© ${year} ${esc(site.owner.name)}. Conteúdo didático.</span>
        <span>Site estático — HTML, CSS e JavaScript, publicado no GitHub Pages.</span>
      </div>
    </div>`;
}

/** Liga o botão de menu em telas pequenas. */
function initNavToggle() {
  const button = qs("#nav-toggle");
  const nav = qs("#site-nav");
  if (!button || !nav) return;

  const setOpen = (open) => {
    nav.dataset.open = String(open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute(
      "aria-label",
      open ? "Fechar menu de navegação" : "Abrir menu de navegação"
    );
  };

  button.addEventListener("click", () =>
    setOpen(nav.dataset.open !== "true")
  );

  // Fecha ao escolher um item ou ao pressionar Esc.
  qsa(".site-nav__link", nav).forEach((link) =>
    link.addEventListener("click", () => setOpen(false))
  );

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && nav.dataset.open === "true") {
      setOpen(false);
      button.focus();
    }
  });
}

/**
 * Botão de tamanho do texto: percorre os níveis a cada clique e anuncia a
 * mudança a quem usa leitor de tela.
 */
function initEscala() {
  const button = qs("#escala-toggle");
  const rotulo = qs("#escala-rotulo");
  if (!button) return;

  button.addEventListener("click", () => {
    const nivel = proximoNivel();
    if (rotulo) rotulo.textContent = nivel.rotulo;
    button.setAttribute(
      "aria-label",
      `Tamanho do texto: ${nivel.rotulo}. Clique para alterar.`
    );
    // `role="status"` no rótulo faz o leitor de tela anunciar o novo valor.
  });
}

/**
 * Renderiza cabeçalho e rodapé e ativa seus comportamentos.
 * Chamado por `assets/js/main.js` em todas as páginas.
 */
export function mountLayout() {
  render(qs("#site-header"), headerMarkup());
  render(qs("#site-footer"), footerMarkup());

  initNavToggle();
  initEscala();
}
