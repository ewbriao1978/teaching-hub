# Catálogo de repositórios GitHub — Eduardo Brião

Referência permanente dos repositórios GitHub da conta **[`ewbriao1978`](https://github.com/ewbriao1978)**,
pensada para ser reaproveitada em qualquer tarefa — aula, material didático, PPC,
avaliação, portfólio, pesquisa ou desenvolvimento.

- **Levantamento:** 06/12/2026
- **Fonte:** API pública do GitHub (`/users/ewbriao1978/repos`, 2 páginas) + remotos
  dos clones locais em `/home/eduardo/sources`
- **Total:** 138 repositórios públicos + 6 repositórios referenciados localmente que
  não aparecem na listagem pública (ver §7). Criado depois do levantamento:
  `SimuladorDeCircuitos` (ver §4, Organização de Computadores)
- **Conta criada em:** 12/08/2016

---

## 1. Como usar este catálogo

Consulte este arquivo **antes de produzir material novo**. Boa parte do que se
pede em uma tarefa nova (um exemplo de CRUD, um roteiro de laboratório, um
slide sobre Neander, um projeto-base de React Native) **já existe** em algum
destes repositórios — reaproveitar é mais rápido e mantém a coerência entre
disciplinas.

Fluxo recomendado:

1. Procure o tema no **§4 (mapa por disciplina)** ou no **§5 (catálogo por eixo)**.
2. Confirme a data do último `push` na tabela — repositórios de 2026 refletem a
   prática atual (Prisma 7.10, NestJS, Neon); os de 2020–2023 são históricos.
3. Para ler o conteúdo sem clonar, use a URL `raw`:
   `https://raw.githubusercontent.com/ewbriao1978/<repo>/HEAD/<arquivo>`
4. Se houver clone local (§8), prefira ele — é mais rápido e offline.

---

## 2. Acesso disponível

| Recurso | Situação |
| --- | --- |
| Chave SSH | Configurada e autenticada como `ewbriao1978` (`ssh -T git@github.com`) |
| `git clone` / `push` via SSH | Funciona |
| API pública (HTTPS, sem token) | Funciona — lê metadados, árvores e arquivos de repositórios públicos |
| `gh` (GitHub CLI) | **Não instalado** nesta máquina |
| Token de API | Não configurado — não há listagem autenticada, logo repositórios privados não aparecem no inventário público |

> Nenhuma credencial, token ou senha é armazenada neste arquivo ou nos arquivos de
> memória. O acesso existente (chave SSH, remotos dos clones) foi preservado sem
> alteração.

Consequência prática: para operações que exijam autenticação (criar repositório,
abrir issue, listar privados), instale o `gh` ou informe um token na hora do uso —
não o registre em arquivo.

---

## 3. Repositórios-âncora

Os cinco repositórios que organizam ou concentram conteúdo — os primeiros a
consultar em qualquer tarefa de ensino.

| Repositório | Papel | Conteúdo |
| --- | --- | --- |
| **[teaching-hub](https://github.com/ewbriao1978/teaching-hub)** | Portal acadêmico pessoal (GitHub Pages) | Índice de todas as disciplinas, ementas, 100+ materiais e links para os demais repositórios. HTML5 + CSS3 + JS Vanilla, sem build. Conteúdo em `data/disciplines.js`, `data/library.js`, `data/site.js`; materiais próprios em `docs/<SIGLA>/`. É o ponto de entrada canônico. |
| **[ewbriao1978.github.io](https://github.com/ewbriao1978/ewbriao1978.github.io)** | Homepage pessoal e profissional | Página única (Bootstrap + jQuery), currículo e apresentação. |
| **[TADS-organizacao_de_computadores](https://github.com/ewbriao1978/TADS-organizacao_de_computadores)** | Material didático puro (sem código) | 11 PDFs: introdução a OC, lógica digital, circuitos combinacionais e sequenciais, Neander (organização, assembler, exercícios), MIPS (formato de instruções, monociclo, multiciclo, microprogramação). Espelhado em `teaching-hub/docs/OC/`. |
| **[BDIntegrado2023](https://github.com/ewbriao1978/BDIntegrado2023)** | Disciplina de Banco de Dados completa | ~20 apostilas numeradas em Markdown + PDF (introdução, ER, entidade fraca, relacionamentos, modelo relacional, conversão ER→relacional, herança, normalização 1FN–3FN, SQL, DCL, visões, triggers, pgAdmin, JDBC), scripts `.sql`, imagens das formas normais e o projeto Java `AppDAO` (JDBC/PostgreSQL). O acervo mais denso de material teórico. |
| **[aulasDAW](https://github.com/ewbriao1978/aulasDAW)** | Material histórico de Desenvolvimento de Sistemas / Web I | Slides em PDF (introdução ao PHP, manipulação de arrays, manipulação de strings) e exemplos `f1`–`f6` em HTML+PHP com formulários, inserção e listagem. |

Outros dois servem de material leve de apoio:

| Repositório | Conteúdo |
| --- | --- |
| [engenharia_de_prompt_aula](https://github.com/ewbriao1978/engenharia_de_prompt_aula) | Aula básica de Engenharia de Prompt — página HTML publicada por GitHub Pages. Usada em Tópicos em Análise de Sistemas. |
| [INF_Prog_WebBackend](https://github.com/ewbriao1978/INF_Prog_WebBackend) | Repositório-índice de Programação Web Back-End; só `README.md`, sem material ainda. |

---

## 4. Mapa disciplina → repositórios

Vínculos já declarados em `teaching-hub/data/disciplines.js`. Use este mapa para
saber onde está o exemplo canônico de cada disciplina.

### Organização de Computadores — TADS, 2º sem., 33h
`TADS-organizacao_de_computadores` (todo o material em PDF).
Complemento histórico: `BDIntegrado2023` não se aplica; para Assembly/Neander não
há outro repositório — os materiais HTML próprios estão em `teaching-hub/docs/OC/`.
**Primeiro contato do aluno: Laboratório de Arquitetura Digital** (`docs/OC/laboratorio-arquitetura-digital/`,
desde 2026-12-29) — três simuladores (combinacionais, sequenciais e memória) e a trilha "Aprenda
experimentando", com 13 missões da porta AND à memória. Portas em CMOS, somadores, latches, flip-flops,
registradores, contadores, memória passo a passo, SRAM × DRAM; roteiros de aula com links prontos no
guia do professor do repositório. Repositório:
[SimuladorDeCircuitos](https://github.com/ewbriao1978/SimuladorDeCircuitos) (MIT), site próprio em
https://ewbriao1978.github.io/SimuladorDeCircuitos/ (clone em
`~/sources/javascript/laboratorio-arquitetura-digital`); a cópia do portal é gerada por
`node tools/publicar-teaching-hub.mjs <caminho-do-portal>` naquele projeto.
Demais ferramentas no navegador, em ordem de complexidade: **Neander-IFRS** (`docs/OC/neander-ifrs.html`,
desde 2026-12-16) — simulador do Neander de Weber com as 11 instruções e os opcodes originais,
montador (rótulos, `ORG`, `DB`, `DS`, `EQU`, atalho `90h: 1`), execução por instrução ou por
microciclo com caminho de dados animado, memória editável, rastro no formato do traço de execução,
arquivos `.mem` do WNeander e hexmem do Neander-js, layout para celular (o Neander-js externo
continua listado na disciplina como referência) —, AURORA-8 (`docs/OC/aurora-8-simulador.html`),
LUMA-16 (`docs/OC/luma-16-emulador.html`, layout para celular desde 2026-12-16) e **Wakatta8bits** (`docs/OC/wakatta8bits/`, desde 2026-12-11) —
a mais avançada: computador de 8 bits completo (CPU, PPU, APU), IDE com Assembly e compilador C,
31 exemplos, 10 jogos e 30 capítulos de documentação (v1.6.0, 2026-12-29: CURTO-CIRCUITO, jogo 3D em
primeira pessoa com 64 fases, explicado do zero no cap. 29; cubo 3D em C com biblioteca de seno,
cosseno e ponto fixo, no cap. 28; caps. 24–27 são guias
passo a passo para iniciantes — paletas/tiles/sprites com roteiro de aula ao vivo, exemplos C, jogos e
exemplos Assembly linha a linha; botão 📖 Explicação na IDE). Repositório:
[Wakatta8bits](https://github.com/ewbriao1978/Wakatta8bits), site próprio em
https://ewbriao1978.github.io/Wakatta8bits/ (clone em `~/sources/javascript/Wakatta-8bits`);
a cópia do portal é gerada por `node tools/publicar-teaching-hub.mjs` naquele projeto.

### Desenvolvimento de Aplicativos Web I — TADS, 4º sem., 66h
Node.js/Express, Prisma, NestJS, autenticação, WebSockets:
`aula0-express` · `aula-basico-controller-nodejs-API` · `Aula0EXPRESS_INTEGRADO_2026` ·
`Aula1SemBancoDeDadosNodeINTEGRADO2026` · `Aula1-CRUD_PROG_WEBBACKEND` ·
`Aula-middleware` · `Aula-prisma-Integrado2026-uma-tabela` · `VIDEOPRISMA-two-tables` ·
`local_postgreSQL_prisma` · `api-auth-mvp-jwt` · `nestNeonPrisma7.10` ·
`NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca` · `websockets_example_frontend_backend` ·
`financeres-docker`

### Programação Móvel — Médio Integrado (Informática para Internet), 4º ano, 100h
React Native / Expo:
`reactnative_flatlist_mycomponent` · `ReactNativeStylesComponentProject` ·
`navigation_example_react_native` · `navigation_stack_send_data_example` ·
`BasicMobileDrawer` · `ContextReactNative` · `cartApp_com_AsynStorage` ·
`DragonBallZReactNative2026` · `Camera2026REACTNATIVE` ·
`acelerometro_react_native` · `geoExampleLocationMAP_REACT_NATIVE`

### Programação Web Back-End — Médio Integrado, 3º ano, 166h
PHP puro, Laravel e CodeIgniter:
`phpbasico` · `oop_php_basica` · `aulabackend_PHP_MYSQL_2025` · `Aula_2026_Mar_PHPMYSQL` ·
`TADS2026_MYSQL_PURE_PHP` · `Aula_CodeIgniter_2026_form_basica` · `CRUD_codeigniter_2025` ·
`LoginCodeigniter2026Prj` · `UploadProjectCodeigniter2026` · `LARAVEL_CRUD_2026_BASICO` ·
`crud-funcionarios-laravel` · `meu_projeto_laravel_2026_TADS` · `LARAVEL_DOCKERIZADO_2026`

### Tópicos em Análise de Sistemas — TADS, 6º sem., 33h
`engenharia_de_prompt_aula`. Os demais materiais (testes automatizados, V&V, BI,
apoio à decisão) são páginas próprias em `teaching-hub/docs/TAS/`, sem repositório
separado.

---

## 5. Catálogo por eixo técnico

Datas = último `push`. Repositórios com **0 kb** estão vazios (criados e não usados).

### 5.1 Node.js / Express — aulas e CRUDs

| Repositório | Ling. | Push | Para que serve |
| --- | --- | --- | --- |
| [aula0-express](https://github.com/ewbriao1978/aula0-express) | JS | 2025-06 | Primeiro contato com Express: rotas e servidor mínimo |
| [Aula0EXPRESS_INTEGRADO_2026](https://github.com/ewbriao1978/Aula0EXPRESS_INTEGRADO_2026) | JS | 2026-05 | Versão 2026 da aula 0 para o Integrado |
| [Aula1SemBancoDeDadosNodeINTEGRADO2026](https://github.com/ewbriao1978/Aula1SemBancoDeDadosNodeINTEGRADO2026) | JS | 2026-05 | API em memória, antes de introduzir banco |
| [aula-basico-controller-nodejs-API](https://github.com/ewbriao1978/aula-basico-controller-nodejs-API) | JS | 2025-06 | Separação em controllers |
| [Aula-middleware](https://github.com/ewbriao1978/Aula-middleware) | Handlebars | 2024-09 | Middlewares com views server-side |
| [Aula-middleware-controller](https://github.com/ewbriao1978/Aula-middleware-controller) | JS | 2023-08 | CRUD de livros completo (middleware + controller) |
| [Aula1-CRUD_PROG_WEBBACKEND](https://github.com/ewbriao1978/Aula1-CRUD_PROG_WEBBACKEND) | JS | 2024-09 | CRUD da disciplina de Web Back-End |
| [aula01NODEJS](https://github.com/ewbriao1978/aula01NODEJS) | JS | 2020-06 | Aula inicial de Node (histórico) |
| [nodejsCRUD](https://github.com/ewbriao1978/nodejsCRUD) | JS | 2023-03 | CRUD completo Node + MySQL + Sequelize |
| [minimumclient-server](https://github.com/ewbriao1978/minimumclient-server) | JS | 2022-07 | Cliente/servidor mínimo |
| [test-api](https://github.com/ewbriao1978/test-api) · [test-api-nodejs-mongo](https://github.com/ewbriao1978/test-api-nodejs-mongo) · [test-api-nodejs-mongo-server](https://github.com/ewbriao1978/test-api-nodejs-mongo-server) | JS | 2022 | Experimentos de API com Mongo |
| [mongodb_project](https://github.com/ewbriao1978/mongodb_project) · [MongoNodeJSCRUD](https://github.com/ewbriao1978/MongoNodeJSCRUD) | JS | 2022-12 | CRUD com MongoDB (local) |
| [nodejs_angularjs](https://github.com/ewbriao1978/nodejs_angularjs) · [mean-course](https://github.com/ewbriao1978/mean-course) | JS/TS | 2021 | Stack MEAN (histórico) |
| [GoogleAPITest](https://github.com/ewbriao1978/GoogleAPITest) | — | 2022-02 | Praticamente vazio |

### 5.2 Prisma ORM (eixo atual, 2025–2026)

| Repositório | Ling. | Push | Para que serve |
| --- | --- | --- | --- |
| [aulaPrisma_0_2025_com_readme](https://github.com/ewbriao1978/aulaPrisma_0_2025_com_readme) | JS | 2025-11 | Aula 0 de Prisma **com README explicativo** — melhor ponto de partida |
| [Aula-prisma-Integrado2026-uma-tabela](https://github.com/ewbriao1978/Aula-prisma-Integrado2026-uma-tabela) | JS | 2026-05 | Prisma com uma única tabela |
| [VIDEOPRISMA-two-tables](https://github.com/ewbriao1978/VIDEOPRISMA-two-tables) | JS | 2025-08 | Duas tabelas e relacionamento (base de videoaula) |
| [VIDEOPRISMA2026INTEGRADO](https://github.com/ewbriao1978/VIDEOPRISMA2026INTEGRADO) | JS | 2026-05 | Versão 2026 da videoaula |
| [local_postgreSQL_prisma](https://github.com/ewbriao1978/local_postgreSQL_prisma) | JS | 2026-09 | Prisma contra PostgreSQL local |
| [Simple_API_Database_Prisma_MYSQL](https://github.com/ewbriao1978/Simple_API_Database_Prisma_MYSQL) | JS | 2024-09 | API mínima Prisma + MySQL |
| [API_Prisma_MYSQL_3ano](https://github.com/ewbriao1978/API_Prisma_MYSQL_3ano) | JS | 2024-10 | Versão para o 3º ano |
| [TADSPRISMA2026](https://github.com/ewbriao1978/TADSPRISMA2026) | JS | 2026-05 | Backend Prisma para a TADS |
| [Aula_Prisma_7.10.0_login_basico_jwt](https://github.com/ewbriao1978/Aula_Prisma_7.10.0_login_basico_jwt) | JS | 2026-10 | Login + JWT no Prisma 7.10 |
| [CARS_FRONT_BACK_PRISMA_MYSQL_LOCAL_2026](https://github.com/ewbriao1978/CARS_FRONT_BACK_PRISMA_MYSQL_LOCAL_2026) | TS | 2026-06 | Front + back do caso "CARS", MySQL local |
| [CARS_NEON_backend_EXPRESS](https://github.com/ewbriao1978/CARS_NEON_backend_EXPRESS) | TS | 2026-06 | Mesmo caso, banco Neon na nuvem |
| [TADS_Cars_FULLSTACK](https://github.com/ewbriao1978/TADS_Cars_FULLSTACK) | JS | 2026-05 | Versão fullstack do caso CARS |

### 5.3 NestJS (eixo 2026)

| Repositório | Ling. | Push | Para que serve |
| --- | --- | --- | --- |
| [nestNeonPrisma7.10](https://github.com/ewbriao1978/nestNeonPrisma7.10) | TS | 2026-09 | NestJS + Prisma 7.10 + Neon — base das aulas |
| [nest_db_guard_app_prisma_7.10.0](https://github.com/ewbriao1978/nest_db_guard_app_prisma_7.10.0) | TS | 2026-09 | Guards e proteção de rotas (repo grande, ~115 MB) |
| [NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca](https://github.com/ewbriao1978/NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca) | TS | 2026-10 | Projeto "biblioteca" com JWT — versão profissional/referência |
| [projeto-biblioteca-com-vite-algumas-gambiarras](https://github.com/ewbriao1978/projeto-biblioteca-com-vite-algumas-gambiarras) | TS | 2026-10 | Front-end Vite do projeto biblioteca (nome avisa: há atalhos) |
| [PETS_PRISMA_NETSJS_MYSQL_ADAPTER](https://github.com/ewbriao1978/PETS_PRISMA_NETSJS_MYSQL_ADAPTER) | TS | 2026-08 | Adapter MySQL no NestJS |
| [PRISMA_NEST_2026_TADSCARSNEST](https://github.com/ewbriao1978/PRISMA_NEST_2026_TADSCARSNEST) | TS | 2026-08 | Caso CARS em NestJS |

### 5.4 Autenticação, JWT e fullstack integrado

| Repositório | Ling. | Push | Para que serve |
| --- | --- | --- | --- |
| [api-auth-mvp-jwt](https://github.com/ewbriao1978/api-auth-mvp-jwt) | JS | 2026-03 | MVP de autenticação com JWT |
| [login_with_JWT](https://github.com/ewbriao1978/login_with_JWT) | JS | 2026-03 | Login com JWT (backend) |
| [login_with_JWT_with_frontend_2026_new_PRISMA](https://github.com/ewbriao1978/login_with_JWT_with_frontend_2026_new_PRISMA) | JS | 2026-05 | Mesmo login, já com front-end e Prisma novo |
| [JWT_NEON_FRONTEND_BACKEND](https://github.com/ewbriao1978/JWT_NEON_FRONTEND_BACKEND) | JS | 2026-07 | JWT ponta a ponta com Neon |
| [fullstack_minimal_NEON_express_react](https://github.com/ewbriao1978/fullstack_minimal_NEON_express_react) | JS | 2026-09 | Fullstack mínimo: Express + React + Neon |
| [minimum_fullstack_mysql](https://github.com/ewbriao1978/minimum_fullstack_mysql) | JS | 2023-09 | Fullstack mínimo com MySQL (histórico) |
| [websockets_example_frontend_backend](https://github.com/ewbriao1978/websockets_example_frontend_backend) | JS | 2025-08 | WebSockets front+back (~41 MB) |
| [socketdemo-mobile](https://github.com/ewbriao1978/socketdemo-mobile) | JS | 2025-08 | Cliente móvel do exemplo de sockets |

### 5.5 React Native / Expo — Programação Móvel

| Repositório | Push | Conceito demonstrado |
| --- | --- | --- |
| [reactnative_flatlist_mycomponent](https://github.com/ewbriao1978/reactnative_flatlist_mycomponent) | 2025-03 | FlatList e componente próprio |
| [ReactNativeStylesComponentProject](https://github.com/ewbriao1978/ReactNativeStylesComponentProject) | 2026-05 | Estilização de componentes |
| [myLayout](https://github.com/ewbriao1978/myLayout) | 2025-03 | Layout e Flexbox |
| [navigation_example_react_native](https://github.com/ewbriao1978/navigation_example_react_native) | 2025-04 | Navegação (stack) |
| [navigation_stack_send_data_example](https://github.com/ewbriao1978/navigation_stack_send_data_example) | 2025-04 | Passagem de dados entre telas |
| [BasicMobileDrawer](https://github.com/ewbriao1978/BasicMobileDrawer) | 2026-03 | Drawer navigation |
| [ContextReactNative](https://github.com/ewbriao1978/ContextReactNative) | 2026-06 | Context API / estado global |
| [carrinhoDeComprasReactNative](https://github.com/ewbriao1978/carrinhoDeComprasReactNative) | 2025-06 | Carrinho de compras |
| [cartApp_com_AsynStorage](https://github.com/ewbriao1978/cartApp_com_AsynStorage) | 2026-06 | Carrinho com AsyncStorage (persistência) |
| [DragonBallZReactNative2026](https://github.com/ewbriao1978/DragonBallZReactNative2026) | 2026-04 | Consumo de API externa |
| [appgetmovieinfo](https://github.com/ewbriao1978/appgetmovieinfo) | 2025-01 | Consumo de API de filmes |
| [Camera2026REACTNATIVE](https://github.com/ewbriao1978/Camera2026REACTNATIVE) | 2026-06 | Câmera do dispositivo |
| [acelerometro_react_native](https://github.com/ewbriao1978/acelerometro_react_native) | 2026-06 | Sensor acelerômetro |
| [georreferenciaSemMapa](https://github.com/ewbriao1978/georreferenciaSemMapa) | 2025-06 | Geolocalização sem mapa |
| [geoExampleLocationMAP_REACT_NATIVE](https://github.com/ewbriao1978/geoExampleLocationMAP_REACT_NATIVE) | 2026-06 | Geolocalização com mapa |
| [tarefas-app-ReactNative-SUPABASE](https://github.com/ewbriao1978/tarefas-app-ReactNative-SUPABASE) | 2026-05 | Backend-as-a-service (Supabase) |
| [reactNative-mygame0](https://github.com/ewbriao1978/reactNative-mygame0) · [exemplo0-game0](https://github.com/ewbriao1978/exemplo0-game0) · [exemplo-palpite-reactnative](https://github.com/ewbriao1978/exemplo-palpite-reactnative) | 2025–2026 | Jogo de adivinhação, em três versões |
| [ZeldaMemoryGame](https://github.com/ewbriao1978/ZeldaMemoryGame) | 2025-04 | Jogo da memória (projeto maior) |
| [project_react_native_jobs](https://github.com/ewbriao1978/project_react_native_jobs) | 2024-12 | **Fork** — app de vagas, referência externa |

### 5.6 React / front-end web

| Repositório | Push | Conceito demonstrado |
| --- | --- | --- |
| [ReactJsVideo0Listas](https://github.com/ewbriao1978/ReactJsVideo0Listas) | 2025-08 | Listas em React (videoaula) |
| [FormsReact](https://github.com/ewbriao1978/FormsReact) | 2023-09 | Formulários |
| [react-router-useeffect-example](https://github.com/ewbriao1978/react-router-useeffect-example) | 2025-10 | `useEffect` + React Router |
| [AxiosDragonBallZReactJS](https://github.com/ewbriao1978/AxiosDragonBallZReactJS) | 2025-09 | Axios e consumo de API |
| [WeatherProject-Example0-Reactjs](https://github.com/ewbriao1978/WeatherProject-Example0-Reactjs) | 2025-10 | App de previsão do tempo |
| [usingMaterialUIwithModal](https://github.com/ewbriao1978/usingMaterialUIwithModal) · [MaterialUIProjectComponentCustomModal](https://github.com/ewbriao1978/MaterialUIProjectComponentCustomModal) | 2024-11 | Material UI e modal customizado |
| [frontend-material-ui-aula0prisma](https://github.com/ewbriao1978/frontend-material-ui-aula0prisma) | 2025-11 | Front Material UI ligado à aula de Prisma |
| [frontend-ajuda-trabalho-3trimestre-sem-navegacao-entre-telas](https://github.com/ewbriao1978/frontend-ajuda-trabalho-3trimestre-sem-navegacao-entre-telas) | 2025-10 | Apoio a trabalho de turma (sem navegação) |
| [react-movie-app-main-minimum](https://github.com/ewbriao1978/react-movie-app-main-minimum) · [react-movie-app-main-API-complete](https://github.com/ewbriao1978/react-movie-app-main-API-complete) | 2023-08 | App de filmes em duas versões: mínima e completa |
| [fundamentals-react](https://github.com/ewbriao1978/fundamentals-react) | 2022-07 | Fundamentos de React |
| [render-example-project](https://github.com/ewbriao1978/render-example-project) | 2022-07 | Deploy no Render |
| [netflixclone](https://github.com/ewbriao1978/netflixclone) | 2022-04 | Clone de UI (Netflix) |
| [react-complete-guide-code](https://github.com/ewbriao1978/react-complete-guide-code) | 2022-07 | **Fork** — código do curso "React: The Complete Guide" |

### 5.7 PHP puro

| Repositório | Push | Para que serve |
| --- | --- | --- |
| [phpbasico](https://github.com/ewbriao1978/phpbasico) | 2025-09 | Sintaxe básica de PHP |
| [oop_php_basica](https://github.com/ewbriao1978/oop_php_basica) | 2026-03 | Orientação a objetos em PHP |
| [aulabackend_PHP_MYSQL_2025](https://github.com/ewbriao1978/aulabackend_PHP_MYSQL_2025) | 2025-03 | PHP + MySQL (2025) |
| [Aula_2026_Mar_PHPMYSQL](https://github.com/ewbriao1978/Aula_2026_Mar_PHPMYSQL) | 2026-03 | PHP + MySQL (2026) |
| [TADS2026_MYSQL_PURE_PHP](https://github.com/ewbriao1978/TADS2026_MYSQL_PURE_PHP) | 2026-07 | PHP puro + MySQL na TADS |
| [proj-session](https://github.com/ewbriao1978/proj-session) | 2022-05 | Sessões em PHP |
| [myprj](https://github.com/ewbriao1978/myprj) | 2021-06 | Projeto PHP geral |
| [trab1](https://github.com/ewbriao1978/trab1) · [trab2](https://github.com/ewbriao1978/trab2) | 2020-04 | Trabalhos MySQL+PHP+Bootstrap (1 e 2 tabelas) |
| [exemplo_webbackend_IFRS](https://github.com/ewbriao1978/exemplo_webbackend_IFRS) · [exemplo_webbackend_IFRS-CRUD](https://github.com/ewbriao1978/exemplo_webbackend_IFRS-CRUD) | 2024-08 | Exemplos institucionais de Web Back-End |

Exercícios curtos de PHP/HTML (todos de 03/2025, úteis como atividades de aquecimento):
[php-calculadora-basica](https://github.com/ewbriao1978/php-calculadora-basica) ·
[consumoMensalEnergia](https://github.com/ewbriao1978/consumoMensalEnergia) ·
[tabelaTemp](https://github.com/ewbriao1978/tabelaTemp) ·
[estilos_basicos_php_html](https://github.com/ewbriao1978/estilos_basicos_php_html) ·
[celsiusParaFahrenheit](https://github.com/ewbriao1978/celsiusParaFahrenheit) *(vazio)*

### 5.8 Laravel

| Repositório | Push | Para que serve |
| --- | --- | --- |
| [aula0-laravel-2025-basico](https://github.com/ewbriao1978/aula0-laravel-2025-basico) | 2025-10 | Primeiro contato com Laravel |
| [LARAVELVIDEO0_2026](https://github.com/ewbriao1978/LARAVELVIDEO0_2026) | 2026-04 | Videoaula 0 de Laravel |
| [LARAVEL_CRUD_2026_BASICO](https://github.com/ewbriao1978/LARAVEL_CRUD_2026_BASICO) | 2026-04 | CRUD básico (versão de aula 2026) |
| [crud-funcionarios-laravel](https://github.com/ewbriao1978/crud-funcionarios-laravel) | 2025-11 | CRUD de funcionários |
| [meu_projeto_laravel_2026_TADS](https://github.com/ewbriao1978/meu_projeto_laravel_2026_TADS) | 2026-08 | Projeto Laravel da TADS |
| [meu_projeto_laravel_NEON](https://github.com/ewbriao1978/meu_projeto_laravel_NEON) | 2026-08 | Laravel com banco Neon |
| [LARAVEL_DOCKERIZADO_2026](https://github.com/ewbriao1978/LARAVEL_DOCKERIZADO_2026) | 2026-08 | Laravel em Docker |
| [LARAVEL_DOCKERIZADO_2026-](https://github.com/ewbriao1978/LARAVEL_DOCKERIZADO_2026-) | 2026-08 | **Vazio** — duplicata acidental (candidato a remoção) |
| [Laravel_basico_ds1](https://github.com/ewbriao1978/Laravel_basico_ds1) | 2024-08 | Laravel para Desenvolvimento de Sistemas I |
| [laravel_projeto_v10_web_backend](https://github.com/ewbriao1978/laravel_projeto_v10_web_backend) · [projeto_web_backend_laravel](https://github.com/ewbriao1978/projeto_web_backend_laravel) | 2024-08 | Projetos de Web Back-End (Laravel 10) |
| [docker-app](https://github.com/ewbriao1978/docker-app) | 2024-08 | Container para app PHP/Laravel |
| [example1_laravel](https://github.com/ewbriao1978/example1_laravel) | 2023-02 | Duas tabelas (orders/customers), sessão e área administrativa, sem `Auth` nem rotas de resource |
| [laravel_deployment](https://github.com/ewbriao1978/laravel_deployment) | 2023-01 | Publicação de aplicação Laravel |
| [laravel_05082019](https://github.com/ewbriao1978/laravel_05082019) | 2023-01 | Agenda de contatos |
| [example-app](https://github.com/ewbriao1978/example-app) · [example_simple_crud_laravel](https://github.com/ewbriao1978/example_simple_crud_laravel) | 2021-07 | CRUDs simples (histórico) |

### 5.9 CodeIgniter 4

| Repositório | Push | Para que serve |
| --- | --- | --- |
| [Aula_CodeIgniter_2026_form_basica](https://github.com/ewbriao1978/Aula_CodeIgniter_2026_form_basica) | 2026-04 | Formulário básico (2026) |
| [LoginCodeigniter2026Prj](https://github.com/ewbriao1978/LoginCodeigniter2026Prj) | 2026-04 | Login |
| [Aula_Login_2026_Materiel_Design](https://github.com/ewbriao1978/Aula_Login_2026_Materiel_Design) | 2026-04 | Login com Material Design |
| [UploadProjectCodeigniter2026](https://github.com/ewbriao1978/UploadProjectCodeigniter2026) | 2026-04 | Upload de arquivos/imagens |
| [CRUD_codeigniter_2025](https://github.com/ewbriao1978/CRUD_codeigniter_2025) | 2025-04 | CRUD (2025) |
| [formProjBasicoCodeigniter](https://github.com/ewbriao1978/formProjBasicoCodeigniter) | 2025-04 | Formulário básico (2025) |
| [aulaLogin_2025](https://github.com/ewbriao1978/aulaLogin_2025) | 2025-05 | Login (2025) |
| [Aula_basica_codeigniter](https://github.com/ewbriao1978/Aula_basica_codeigniter) · [AulaCRUDCodeigniter](https://github.com/ewbriao1978/AulaCRUDCodeigniter) · [AulaCodeigniterWEB_BACKEND](https://github.com/ewbriao1978/AulaCodeigniterWEB_BACKEND) | 2024 | Trilha de CodeIgniter de 2024 |
| [codeigniter4example](https://github.com/ewbriao1978/codeigniter4example) | 2020-05 | Primeiro exemplo de CI 4.0 |
| [AulaLucas2026a](https://github.com/ewbriao1978/AulaLucas2026a) | 2026-04 | **Vazio** |

### 5.10 Projetos próprios, TCCs e portfólio

| Repositório | Ling. | Push | Descrição |
| --- | --- | --- | --- |
| [reviva](https://github.com/ewbriao1978/reviva) | JS | 2026-11 | **TCC (IFRS Rio Grande)** — REVIVA: plataforma web interativa para ensino de primeiros socorros baseada em simulação de decisões. Backend Express + Prisma + Docker (controllers de auth, módulos, conteúdo, progresso, simulação; middlewares `auth`/`admin`; migrations e seed). Orientação de TCC da Leandra. |
| [YA_EWB_MSX_Emulator](https://github.com/ewbriao1978/YA_EWB_MSX_Emulator) | JS | 2026-02 | Emulador de MSX em JavaScript — projeto pessoal, excelente material para Organização de Computadores (CPU, memória, I/O) |
| [JAVAGame](https://github.com/ewbriao1978/JAVAGame) | Java | 2019-03 | Jogo em Java (histórico) |
| [financeres-docker](https://github.com/ewbriao1978/financeres-docker) | JS | 2025-09 | Orquestração Docker do sistema Financeres |
| [dbo](https://github.com/ewbriao1978/dbo) | — | 2016-08 | "Desenvolvimento Baseado a Objeto" — **vazio**, o repositório mais antigo da conta |

---

## 6. Observações de curadoria

- **Padrão de nomes.** Muitos repositórios trazem no nome o ano, a turma e a
  tecnologia (`Aula_CodeIgniter_2026_form_basica`, `TADSPRISMA2026`,
  `Aula1SemBancoDeDadosNodeINTEGRADO2026`). Ao procurar algo, busque por ano +
  tecnologia; ao criar um novo, siga a mesma convenção.
- **Versões paralelas são intencionais.** Vários temas existem em pares
  "mínimo/completo" ou "local/Neon" (`react-movie-app-main-minimum` ×
  `-API-complete`; `CARS_FRONT_BACK_..._MYSQL_LOCAL_2026` ×
  `CARS_NEON_backend_EXPRESS`). Isso é material didático em progressão, não
  duplicação a limpar.
- **Eixo tecnológico atual (2026):** Node/Express e NestJS com **Prisma 7.10**,
  PostgreSQL **Neon** na nuvem, JWT para autenticação, React Native/Expo no
  Integrado, Laravel e CodeIgniter 4 em PHP.
- **Repositórios vazios** (0 kb): `dbo`, `celsiusParaFahrenheit`, `AulaLucas2026a`,
  `LARAVEL_DOCKERIZADO_2026-`, `INF_Prog_WebBackend`, `meanCRUD`, `GoogleAPITest`.
- **Forks de terceiros** sob a conta: `project_react_native_jobs`,
  `react-complete-guide-code`.
- **Repositório mais pesado:** `BDIntegrado2023` (~220 MB, inclui binários do
  projeto Java). Clone com `--depth 1` quando só interessar o material.

---

## 7. Repositórios referenciados localmente e ausentes da listagem pública

São remotos válidos em clones locais que **não aparecem** na API pública — logo,
provavelmente **privados** (ou renomeados/removidos). Sem token configurado não é
possível confirmar pela API; confirme no navegador quando precisar.

| Repositório | Clone local | Natureza |
| --- | --- | --- |
| `Financeres_backend` | `~/sources/nodejs_sources/Financeres_backend` | Backend do sistema Financeres |
| `Financeres_frontend` | `~/sources/reactjs_projects/Financeres-reactjs/Financeres` | Front-end React do Financeres |
| `audacodex-mvp` | `~/sources/nodejs_sources/Projetos/audacodex` | MVP do projeto AudaCodex |
| `SiteV1_RioGrandeEmFotos` | `~/sources/RioGrandeEmFotos/SiteV1_RioGrandeEmFotos` | Site "Rio Grande em Fotos" |
| `GoogleAPIBackend` | `~/sources/myResumeProjects/bootcamp/GoogleAPIBackend` | Backend de integração com API do Google |
| `exemploBDCodeigniter` | `~/sources/codeigniter/exemploBD/exemploBD` | Exemplo de banco com CodeIgniter |

---

## 8. Clones locais

O disco tem **121 clones** de repositórios próprios, organizados por tecnologia em
`/home/eduardo/sources`:

```
~/sources/nodejs_sources/     Express, Prisma, Mongo, JWT, Integrado2026, TADS
~/sources/nestjs/             NestJS (Integrado, TADS, Video2026)
~/sources/reactjs_projects/   React web, Material UI, Financeres
~/sources/mobile/react-native/  React Native / Expo (um diretório por conceito)
~/sources/phpsources/         PHP puro e exercícios
~/sources/laravel_app/        Laravel (inclui subpasta 2024/)
~/sources/codeigniter/        CodeIgniter 4
~/sources/fullstack/          Projetos fullstack e TADS
~/sources/TCCs/               Orientações de TCC (ex.: Leandra → reviva)
~/sources/java/, python_sources/, docker/, javascript/, RioGrandeEmFotos/
~/teaching-hub                Portal acadêmico (este repositório)
```

Clones de **terceiros** presentes no disco (referência, não autoria):
`Artur544/API_Prisma_MYSQL_3ano-main` · `WangTingZheng/mcp940` ·
`CodAffection/MEAN-Stack-CRUD-Operations` · `scotch-io/easy-node-authentication` ·
`caio-ribeiro-pereira/livro-nodejs` · `hariom282538/NodeJS-CRUD` ·
`adrianoluisalmeida/site-webest`.

Há também diretórios Git **sem remoto** (trabalhos locais não publicados), entre
eles `~/sources/python_sources/FastAPI`, `~/sources/nextjs/my-app`,
`~/sources/nestjs/TADS/app` e vários exemplos iniciais de React Native.

---

## 9. Como atualizar este catálogo

Sem `gh` instalado, a listagem pública se refaz com a API pública:

```bash
for p in 1 2; do
  curl -s "https://api.github.com/users/ewbriao1978/repos?per_page=100&page=$p&sort=pushed" \
    -o "pg$p.json"
done
```

E o levantamento dos clones locais:

```bash
for d in $(find /home/eduardo -name .git -type d -not -path "*/node_modules/*"); do
  echo "${d%/.git} -> $(git -C "$(dirname "$d")" remote get-url origin 2>/dev/null)"
done
```

Revise este arquivo quando criar repositórios novos, no início de cada semestre, ou
ao mudar o eixo tecnológico de uma disciplina.
