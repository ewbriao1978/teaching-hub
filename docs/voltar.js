/**
 * voltar.js — botão "← Voltar" dos materiais em HTML (apostilas, guias, roteiros).
 *
 * O link `.voltar` já vem no HTML apontando para a página da disciplina (ou da
 * biblioteca), então funciona sem JavaScript e no arquivo baixado. Este script
 * só faz o clique retornar à página anterior quando ela é do próprio portal.
 */
document.querySelectorAll("a.voltar").forEach((link) => {
  link.addEventListener("click", (e) => {
    let mesmaOrigem = false;
    try { mesmaOrigem = new URL(document.referrer).origin === location.origin; } catch {}
    if (mesmaOrigem && history.length > 1) { e.preventDefault(); history.back(); }
  });
});
