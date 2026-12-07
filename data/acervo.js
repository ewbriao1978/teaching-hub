/**
 * acervo.js — registro das coleções de materiais compartilhados.
 *
 * Cada área de data/areas.js aponta, pelo campo `acervo`, para uma coleção
 * declarada aqui. A coleção fica em um arquivo próprio para que o cadastro do
 * dia a dia aconteça em um único lugar por área.
 *
 * Para criar a coleção de uma nova área: escreva data/acervo-<area>.js com o
 * mesmo formato de data/acervo-web.js e registre-a abaixo.
 */

import { acervoWeb } from "./acervo-web.js";

export const acervos = {
  web: acervoWeb,
};
