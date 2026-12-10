/**
 * slides.js — navegação das apresentações.
 *
 * Teclado: ← → PageUp PageDown Espaço Home End
 * Toque:   arrastar para os lados
 * O slide atual fica no hash da URL, então o link pode apontar para um slide.
 * "← Voltar" retorna à página anterior do portal; aberto direto (sem histórico),
 * leva à página da disciplina, deduzida da pasta docs/<SIGLA>/.
 */

(function () {
  const slides = [...document.querySelectorAll(".slide")];
  if (!slides.length) return;

  const contador = document.getElementById("contador");
  let atual = 0;

  function mostrar(i) {
    atual = Math.max(0, Math.min(i, slides.length - 1));
    slides.forEach((s, n) => s.classList.toggle("ativo", n === atual));
    if (contador) contador.textContent = `${atual + 1} / ${slides.length}`;
    history.replaceState(null, "", "#" + (atual + 1));
    window.scrollTo(0, 0);
  }

  const DISCIPLINA = { OC: "orgcomp", DWEB1: "backend", PMOVEL: "mobile", TAS: "analise-sistemas", PWBACKEND: "web-backend" };
  const nav = document.querySelector(".nav");
  if (nav) {
    const pasta = location.pathname.split("/").slice(-2, -1)[0];
    const voltar = document.createElement("a");
    voltar.className = "voltar";
    voltar.textContent = "← Voltar";
    voltar.href = DISCIPLINA[pasta] ? `../../disciplina.html?d=${DISCIPLINA[pasta]}` : "../../index.html";
    voltar.title = "Voltar à página anterior";
    voltar.onclick = (e) => {
      let mesmaOrigem = false;
      try { mesmaOrigem = new URL(document.referrer).origin === location.origin; } catch {}
      if (mesmaOrigem && history.length > 1) { e.preventDefault(); history.back(); }
    };
    nav.prepend(voltar);
  }

  const anterior = document.getElementById("ant");
  const proximo = document.getElementById("prox");
  if (anterior) anterior.onclick = () => mostrar(atual - 1);
  if (proximo) proximo.onclick = () => mostrar(atual + 1);

  document.addEventListener("keydown", (e) => {
    if (["ArrowRight", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      mostrar(atual + 1);
    }
    if (["ArrowLeft", "PageUp"].includes(e.key)) {
      e.preventDefault();
      mostrar(atual - 1);
    }
    if (e.key === "Home") mostrar(0);
    if (e.key === "End") mostrar(slides.length - 1);
  });

  let x0 = null;
  document.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });

  mostrar(parseInt(location.hash.slice(1), 10) - 1 || 0);
})();
