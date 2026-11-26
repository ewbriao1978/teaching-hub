/**
 * escala.js — controle de tamanho de fonte do portal.
 *
 * Toda a tipografia do site é declarada em `rem`, que deriva do tamanho de
 * fonte do elemento raiz. Ajustando um único valor em `<html>`, texto,
 * espaçamentos e componentes crescem juntos, sem quebrar o layout — ao
 * contrário do zoom do navegador, que também amplia imagens e reduz a área
 * útil da tela.
 *
 * A preferência fica em `localStorage`, então vale para as próximas visitas.
 */

const CHAVE = "th-escala";

/**
 * Níveis disponíveis. O rótulo é lido por leitores de tela e exibido no
 * botão; `fator` multiplica o tamanho base de 100% (16px na maioria dos
 * navegadores, ou o que o usuário tiver configurado no sistema).
 */
export const NIVEIS = [
  { id: "normal", rotulo: "Normal", fator: 1 },
  { id: "medio", rotulo: "Médio", fator: 1.15 },
  { id: "grande", rotulo: "Grande", fator: 1.3 },
  { id: "maior", rotulo: "Maior", fator: 1.5 },
];

/** Índice do nível salvo; 0 (normal) quando não há preferência. */
function indiceSalvo() {
  try {
    const id = localStorage.getItem(CHAVE);
    const i = NIVEIS.findIndex((n) => n.id === id);
    return i >= 0 ? i : 0;
  } catch {
    return 0; // localStorage pode estar bloqueado; seguimos no padrão
  }
}

let indice = indiceSalvo();

/** Nível ativo no momento. */
export function nivelAtual() {
  return NIVEIS[indice];
}

/** Aplica o fator ao elemento raiz. */
function aplicar() {
  const { fator, id } = NIVEIS[indice];
  // 100% = o tamanho que o usuário já escolheu no navegador ou no sistema.
  // Multiplicamos esse valor em vez de fixar pixels, para não desfazer uma
  // configuração de acessibilidade já feita por ele.
  document.documentElement.style.fontSize = `${fator * 100}%`;
  document.documentElement.dataset.escala = id;
}

/**
 * Avança para o próximo nível, voltando ao normal depois do último.
 * @returns {{id: string, rotulo: string, fator: number}} o nível aplicado
 */
export function proximoNivel() {
  indice = (indice + 1) % NIVEIS.length;
  aplicar();
  try {
    localStorage.setItem(CHAVE, NIVEIS[indice].id);
  } catch {
    /* sem persistência; a escolha vale para esta sessão */
  }
  return NIVEIS[indice];
}

/**
 * Aplica a preferência salva. Chamado o quanto antes no carregamento para
 * evitar que a página apareça num tamanho e salte para outro.
 */
export function iniciarEscala() {
  aplicar();
}
