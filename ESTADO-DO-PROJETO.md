# Estado do projeto — ponto de retomada

Documento de continuidade do **Teaching Hub**. Última atualização: **21/11/2026**.

Leia este arquivo primeiro ao voltar ao projeto depois de um intervalo. O
`README.md` explica *como usar e manter* o portal; este arquivo registra *em que
pé está*, *por que as decisões foram tomadas* e *o que ficou em aberto*.

---

## 1. Onde está e como abrir

```bash
cd /home/eduardo/teaching-hub
python3 -m http.server 8000
# http://localhost:8000
```

Abrir `index.html` com dois cliques **não funciona** (módulos ES são bloqueados
em `file://`). Não existe build, nem `npm install`, nem dependência externa.

Já é um **repositório Git local** (branch `main`, commit inicial em
21/11/2026), mas **ainda sem remoto e sem publicação**. Para publicar, siga a
seção *Publicação no GitHub Pages* do `README.md` — falta apenas criar o
repositório no GitHub, adicionar o remoto e dar push.

---

## 2. O que já está pronto

| Área | Situação |
| --- | --- |
| Páginas | 6: início, lista de disciplinas, disciplina individual (`?d=<id>`), biblioteca técnica (`?c=<id>`), pesquisa global (`?q=&tipo=&origem=`), 404 |
| Conteúdo | 4 disciplinas com ementa completa e 39 materiais; 9 categorias com 38 referências |
| Funcionalidades | pesquisa global com sugestões (teclado ↑↓/Enter/Esc), filtros por tipo/tecnologia/origem, URL compartilhável na busca, navegação entre disciplinas, menu móvel |
| Identidade visual | **tema claro único**, cores em OKLCH, contraste auditado em WCAG AA |
| Acessibilidade | skip link, landmarks, combobox ARIA na busca, filtros `aria-pressed`, contadores em `role="status"`, `prefers-reduced-motion` |
| Publicação | testada em subdiretório (`/teaching-hub/`), caminhos relativos, `.nojekyll`, 404 com base dinâmica |
| Peso | site ~288 KB no disco (336 KB com `tools/`); ~129 KB na primeira carga, zero requisições externas |

---

## 3. Decisões tomadas (e o motivo)

1. **Um HTML por tipo de página, não por disciplina.** `disciplina.html?d=backend`
   monta a página a partir de `data/disciplines.js`. Cadastrar a décima
   disciplina não cria o décimo arquivo HTML para manter.
2. **Dados em módulos ES** (`data/*.js` com `export`), não em JSON: permite
   comentar os campos e dispensa `fetch`.
3. **Tema claro único** (decidido em 20/11/2026, a pedido). O tema escuro que
   existia foi **removido por completo**: `core/theme.js`, o botão do cabeçalho,
   os scripts inline anti-flash das 6 páginas e o `localStorage` do tema.
   Não há mais nenhum `[data-theme]` no CSS.
4. **Cores em OKLCH, não em HSL.** Foi a correção mais importante do tema claro.
   Em HSL, com a mesma clareza, um azul dá 7,5:1 de contraste sobre branco e um
   verde dá 2,5:1 — e o portal usa 19 matizes (4 disciplinas + 9 categorias +
   11 tipos de material). Em OKLCH o `L` é perceptual, então `oklch(50% 0.16 h)`
   rende contraste praticamente igual em qualquer matiz. Cada disciplina e
   categoria define só o **ângulo de matiz** (`hue`); os níveis de clareza e
   croma ficam em `assets/css/tokens.css`.
5. **Hierarquia por sombra, não por borda.** Num fundo claro, bordas fortes
   deixam a interface quadriculada; a elevação passou a vir de sombras em duas
   camadas (contato + difusa), levemente azuladas.
6. **Ícones Lucide embutidos** em `core/icons.js` (12,3 KB com os 70 ícones
   usados, contra 488 KB do pacote completo). Sem CDN, funciona offline.
7. **Conteúdo demonstrativo é declarado como tal.** Itens com `demo: true`
   recebem o selo *Demonstrativo* e **não** são clicáveis, para não prometer um
   arquivo que não existe. Os links de documentação oficial são reais e foram
   testados por HTTP.

---

## 4. O que ficou em aberto

- [ ] **Decisão pendente:** restaurar o tema escuro como *opção* (claro por
      padrão + botão de alternância), ou manter claro único? Hoje está claro
      único. Restaurar é um trabalho pequeno, mas exige reequilibrar a paleta
      escura nos níveis OKLCH.
- [ ] **Conferência visual no navegador ainda não foi feita.** Toda a validação
      até agora foi numérica e estrutural (ver seção 5) — nenhuma sessão teve
      ferramentas de navegador disponíveis. Vale abrir o site e olhar com
      calma, principalmente no celular.
- [ ] **Substituir o conteúdo demonstrativo** pelos materiais reais: trocar os
      itens com `demo: true` em `data/disciplines.js` pelos links verdadeiros e
      remover o campo `demo`.
- [ ] **Preencher os links institucionais e profissionais** em `data/site.js`
      (GitHub, LinkedIn, canal de videoaulas, e-mail, páginas da instituição).
- [ ] **Publicar no GitHub Pages**: criar o repositório no GitHub, então
      `git remote add origin …` + `git push -u origin main`, e por fim
      *Settings → Pages* (branch `main`, pasta `/ (root)`). Se o site ficar na
      raiz do domínio (página de usuário ou domínio próprio), trocar
      `var SITE_BASE = "";` por `"/"` em `404.html`.
- [ ] Opcional: ajustar o matiz da disciplina *Tópicos em Análise de Sistemas*
      (`hue: 56`). No contraste exigido, esse âmbar fica ocre escuro
      (`#994b00`). Funciona, mas um terracota (≈ `hue: 41`) pode agradar mais.

---

## 5. Como isto foi verificado

Não há suíte de testes no sentido clássico (é um site estático sem build). A
verificação foi feita por scripts Node, preservados em `tools/`:

```bash
cd /home/eduardo/teaching-hub/tools
node verificar-paginas.mjs   # renderiza as 6 páginas num DOM simulado
node verificar-contraste.mjs # audita o contraste WCAG de todos os matizes
node verificar-links.mjs     # confere caminhos relativos, imports e URLs externas
```

Resultados na última execução (21/11/2026):

- 6 páginas renderizam sem erro, markup balanceado, nenhum `undefined` no HTML;
- contraste em WCAG AA nos 19 matizes (texto ≥ 4,9:1; ícones ≥ 4,6:1);
- 71 imports e todos os caminhos relativos resolvem; 36 URLs externas no ar;
- publicação em subdiretório `/teaching-hub/` testada recurso por recurso.

---

## 6. Convenções que vale conhecer antes de editar

- **Conteúdo** fica em `data/`, **aparência** em `assets/css/`, **comportamento**
  em `assets/js/`. No dia a dia, só `data/` precisa ser tocado.
- Todo texto vindo de `data/` passa por `esc()` antes de entrar no HTML. A única
  exceção é `site.demoNotice`, que aceita HTML — está documentado no arquivo.
- Seções e tipos de material são declarados em `assets/js/core/taxonomy.js`.
  Criar um tipo novo lá faz o rótulo, o ícone e a cor valerem em todo o portal.
- Links externos sempre abrem em nova aba com `rel="noopener noreferrer"`.
- Datas em `updated` usam `AAAA-MM-DD` e alimentam a seção
  "Adicionados recentemente" da página inicial.

---

## 7. Histórico

| Data | O que aconteceu |
| --- | --- |
| 20/11/2026 | Projeto criado completo: arquitetura, 6 páginas, dados de exemplo, README. Tema **escuro** por padrão com alternância para claro. |
| 20/11/2026 | Verificação de publicação no GitHub Pages. Corrigido o `404.html`, que perdia o CSS em caminhos aninhados (base dinâmica). |
| 20/11/2026 | **Inversão do tema**: passou a claro único; tema escuro removido; cores migradas de HSL para OKLCH; ajustes de elevação, hover, cabeçalho e decoração. |
| 21/11/2026 | Dados do docente atualizados em `data/site.js` (nome, titulação, cargo) e link do AVA removido. Scripts de verificação preservados em `tools/`. |
| 21/11/2026 | Repositório Git local inicializado (branch `main`) e commit inicial com os 41 arquivos. Sem remoto ainda. |
