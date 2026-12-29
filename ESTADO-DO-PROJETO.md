# Estado do projeto — ponto de retomada

Documento de continuidade do **Teaching Hub**. Última atualização: **29/12/2026**.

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
| Páginas | 8: início, lista de disciplinas, disciplina individual (`?d=<id>`), área (`?a=<id>`), conteúdos compartilhados (`?a=<id>`), biblioteca técnica (`?c=<id>`), pesquisa global (`?q=&tipo=&origem=`), 404 |
| Conteúdo | 5 disciplinas com ementa completa; 1 área (Desenvolvimento Web) com 92 materiais no acervo comum, dos quais 69 usados nas duas disciplinas; 74 materiais exclusivos nas outras 3 disciplinas; 9 categorias com 37 referências |
| Funcionalidades | pesquisa global com sugestões (teclado ↑↓/Enter/Esc), filtros por tipo/tecnologia/origem/procedência/eixo/nível, URL compartilhável na busca, navegação entre disciplinas e áreas, menu móvel |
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
8. **Áreas agrupam disciplinas que compartilham materiais** (07/12/2026).
   "Desenvolvimento de Aplicativos Web I" (TADS) e "Programação Web Back-End"
   (Médio Integrado) davam aula com os mesmos repositórios, vídeos e roteiros,
   e cada um estava cadastrado na sua disciplina — duplicação à espera de
   divergir. Agora as duas integram a área `desenvolvimento-web`
   (`data/areas.js`) e todos os seus materiais vivem em `data/acervo-web.js`,
   **cadastrados uma única vez**, com `disciplinas: [...]` dizendo quem os usa
   e `eixo` dizendo em que eixo temático entram. A página inicial mostra um
   cartão só — *Desenvolvimento Web* —, e a página da área abre as três portas:
   as duas disciplinas e os conteúdos compartilhados.
   As disciplinas **não** foram fundidas: conservam id, URL, ementa, cor, nível,
   carga e avaliação, e continuam listadas individualmente em
   `disciplinas.html`. `resources` segue valendo para material exclusivo de uma
   turma — é o mecanismo das outras três disciplinas.
9. **Classificação de utilização é um só campo.** `disciplinas: ["backend"]`,
   `["web-backend"]` ou as duas. O selo *Compartilhado* é derivado daí, não
   digitado. **Reclassificado em 14/12/2026:** as duas disciplinas têm o
   mesmo conteúdo, e a única diferença é o **Laravel, só em Desenvolvimento
   Web I (TADS)**. Todo material com a tag `Laravel` (e o comparativo
   CodeIgniter × Laravel), o roteiro do projeto incremental e a playlist da
   turma TADS ficaram `["backend"]`; os demais — PHP, CodeIgniter, Node.js,
   Express, Prisma, NestJS, MySQL, sessão, JWT, Docker — ficaram com as
   duas. Mudar o uso de um material é acrescentar ou remover um id do array.
10. **Organização temporal das duas disciplinas** (14/12/2026). Programação
   Web Back-End **(Integrado)** é anual, em **três trimestres** (não mais
   quatro bimestres): 1º PHP básico + MySQL e introdução ao CodeIgniter;
   2º CodeIgniter e Node/Express com Neon ou Supabase; 3º JWT, middlewares,
   CORS com um front-end, apresentação do NestJS e trabalho final.
   Desenvolvimento de Aplicativos Web I **(TADS)** é semestral, em dois
   bimestres: 1º PHP básico, CodeIgniter rápido e Laravel; 2º Node/Express,
   JWT e Neon, com só uma olhada (sem atividade) em NestJS e FastAPI. Os
   sufixos (Integrado) e (TADS) fazem parte do `name` em `data/disciplines.js`.

---

## 4. O que ficou em aberto

- [ ] **Decisão pendente:** restaurar o tema escuro como *opção* (claro por
      padrão + botão de alternância), ou manter claro único? Hoje está claro
      único. Restaurar é um trabalho pequeno, mas exige reequilibrar a paleta
      escura nos níveis OKLCH.
- [ ] **Conferência visual no navegador ainda não foi feita.** Toda a validação
      até agora foi numérica e estrutural (ver seção 5) — nenhuma sessão teve
      ferramentas de navegador disponíveis. Vale abrir o site e olhar com
      calma, principalmente no celular, e em especial as páginas novas
      `area.html` e `compartilhados.html` e a tabela de comparação das duas
      disciplinas (`.compare`, rola na horizontal em telas estreitas).
- [ ] **Revisar a classificação de utilização do acervo web** (decisão 9): se
      você usa os vídeos de PHP também em Aplicativos Web I, acrescente
      `"backend"` ao `disciplinas` desses itens em `data/acervo-web.js`.
- [ ] **Eixos "Fundamentos Web" e "Ferramentas e Ambiente" quase vazios** — 1 e
      2 materiais. Os `topicos` de cada eixo em `data/areas.js` listam o que
      falta (HTML5, CSS3, JavaScript, HTTP, JSON, Git, VS Code, Postman…); por
      ora, esses assuntos só têm documentação oficial na Biblioteca Técnica.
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
node verificar-paginas.mjs   # renderiza todas as páginas num DOM simulado
node verificar-contraste.mjs # audita o contraste WCAG de todos os matizes
node verificar-links.mjs     # confere caminhos relativos, imports e URLs externas
```

Resultados na última execução (07/12/2026):

- 12 combinações de página/parâmetro renderizam sem erro, markup balanceado,
  nenhum `undefined` no HTML;
- contraste em WCAG AA nos 22 matizes (texto ≥ 4,9:1; ícones ≥ 4,6:1);
- 102 imports e todos os caminhos relativos resolvem; dados do acervo validados
  (eixo, nível, disciplina existente e dentro da área, nenhum material repetido
  entre o acervo e o `resources` de uma disciplina);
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
- **Material de duas disciplinas não se copia.** Ele vive no acervo da área
  (`data/acervo-web.js`) e ganha o segundo id em `disciplinas`. Quem junta as
  duas origens de material é `assets/js/core/acervo.js` — nenhuma página lê o
  acervo por conta própria.

---

## 7. Histórico

| Data | O que aconteceu |
| --- | --- |
| 20/11/2026 | Projeto criado completo: arquitetura, 6 páginas, dados de exemplo, README. Tema **escuro** por padrão com alternância para claro. |
| 20/11/2026 | Verificação de publicação no GitHub Pages. Corrigido o `404.html`, que perdia o CSS em caminhos aninhados (base dinâmica). |
| 20/11/2026 | **Inversão do tema**: passou a claro único; tema escuro removido; cores migradas de HSL para OKLCH; ajustes de elevação, hover, cabeçalho e decoração. |
| 21/11/2026 | Dados do docente atualizados em `data/site.js` (nome, titulação, cargo) e link do AVA removido. Scripts de verificação preservados em `tools/`. |
| 21/11/2026 | Repositório Git local inicializado (branch `main`) e commit inicial com os 41 arquivos. Sem remoto ainda. |
| 06/12/2026 | Conteúdo demonstrativo substituído pelos materiais reais das cinco disciplinas e catálogo dos repositórios GitHub (`GITHUB_REPOSITORIOS.md`). |
| 07/12/2026 | **Área Desenvolvimento Web**: as duas disciplinas de web passaram a compartilhar um acervo único (`data/areas.js`, `data/acervo-web.js`, `core/acervo.js`), com as páginas `area.html` e `compartilhados.html`. Removidas duas duplicações pré-existentes: um repositório listado duas vezes em Programação Móvel e um material de aula que estava também na Biblioteca Técnica. |
| 29/12/2026 | **Laboratório de Arquitetura Digital** em Organização de Computadores: trilha de 13 missões e três simuladores (combinacionais, sequenciais e memória), no topo dos materiais, como primeiro contato do aluno. Páginas geradas no repositório SimuladorDeCircuitos. |
