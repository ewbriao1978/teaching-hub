# tools/ — verificadores do projeto

Scripts de apoio ao **desenvolvimento**. Não fazem parte do site: nenhuma
página os carrega, e o portal funciona normalmente se esta pasta for apagada.

Rodam com o Node já instalado, sem dependências:

```bash
cd /home/eduardo/teaching-hub

node tools/verificar-paginas.mjs              # todas as páginas num DOM simulado
node tools/verificar-contraste.mjs            # auditoria WCAG de todos os matizes
node tools/verificar-links.mjs                # caminhos, imports e dados
node tools/verificar-links.mjs --externos     # idem + testa as URLs externas
```

Cada script sai com código `1` se encontrar problema — dá para encadear:

```bash
node tools/verificar-paginas.mjs && \
node tools/verificar-contraste.mjs && \
node tools/verificar-links.mjs
```

## O que cada um cobre

| Script | Detecta |
| --- | --- |
| `verificar-paginas.mjs` | erro de execução nos módulos de página, tag mal fechada no HTML gerado, `undefined` vazando para a tela, id procurado pelo JS que não existe no HTML |
| `verificar-contraste.mjs` | qualquer cor que caia abaixo de WCAG AA — lê os níveis OKLCH do CSS e os matizes dos dados, e cruza os dois. **Rode sempre que mexer em `tokens.css` ou acrescentar um `hue`** |
| `verificar-links.mjs` | caminho relativo quebrado (inclusive erro de maiúscula/minúscula, que o GitHub Pages não perdoa), import inexistente, seção/tipo/data inválidos nos dados, item sem `demo: true` apontando para lugar nenhum e, com `--externos`, link morto. Nos dados de área e acervo: eixo ou nível inválido, material sem disciplina, disciplina fora da área e material repetido entre o acervo e o `resources` de uma disciplina |

## Arquivos de apoio

- `cor.mjs` — conversão sRGB ↔ OKLCH e cálculo de contraste.
- `dom-simulado.mjs` — DOM mínimo para executar os módulos de página no Node,
  mais a checagem de balanceamento do HTML.
