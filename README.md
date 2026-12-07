# Teaching Hub — Portal Acadêmico Pessoal

Portal estático para centralizar disciplinas, materiais didáticos, repositórios
GitHub, videoaulas e documentação técnica.

Feito com **HTML5 semântico, CSS3 puro e JavaScript Vanilla** — sem frameworks,
sem backend, sem banco de dados, sem autenticação e sem etapa de build.
Pronto para publicar no **GitHub Pages**.

---

## Índice

- [Como executar localmente](#como-executar-localmente)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como cadastrar conteúdo](#como-cadastrar-conteúdo)
  - [Disciplinas](#disciplinas)
  - [Materiais de uma disciplina](#materiais-de-uma-disciplina)
  - [Áreas e materiais compartilhados](#áreas-e-materiais-compartilhados)
  - [Biblioteca técnica](#biblioteca-técnica)
  - [Identidade do portal e links](#identidade-do-portal-e-links)
  - [Tipos e seções disponíveis](#tipos-e-seções-disponíveis)
- [Conteúdo de exemplo](#conteúdo-de-exemplo)
- [Verificação](#verificação)
- [Publicação no GitHub Pages](#publicação-no-github-pages)
- [Decisões de arquitetura](#decisões-de-arquitetura)
- [Acessibilidade e desempenho](#acessibilidade-e-desempenho)
- [Créditos](#créditos)

---

## Como executar localmente

O site usa **módulos ES** (`import`/`export`). Navegadores bloqueiam módulos
abertos via `file://`, por isso é preciso servir a pasta por HTTP. Qualquer
servidor estático resolve:

```bash
# Python 3 (já instalado na maioria das distribuições Linux e no macOS)
cd teaching-hub
python3 -m http.server 8000
# acesse http://localhost:8000

# alternativas
npx serve .
php -S localhost:8000
```

> Abrir `index.html` com dois cliques **não** funciona — a página aparece vazia,
> porque o navegador recusa carregar os módulos. Use sempre um servidor local.

Não há dependências a instalar: nenhum `npm install`, nenhum passo de build.

---

## Estrutura do projeto

```
teaching-hub/
├── index.html              # página inicial (apresentação, pesquisa, áreas e disciplinas)
├── disciplinas.html        # áreas e lista de disciplinas com filtros
├── disciplina.html         # página de UMA disciplina — disciplina.html?d=<id>
├── area.html               # página de UMA área — area.html?a=<id>
├── compartilhados.html     # acervo comum de uma área — compartilhados.html?a=<id>
├── biblioteca.html         # biblioteca técnica (Miscellaneous) por categorias
├── busca.html              # pesquisa global — busca.html?q=&tipo=&origem=
├── 404.html                # página de erro servida pelo GitHub Pages
├── .nojekyll               # desativa o Jekyll no GitHub Pages
├── README.md               # uso e manutenção (este arquivo)
├── ESTADO-DO-PROJETO.md    # ► estado atual, decisões e pendências — leia ao retomar
│
├── tools/                  # verificadores de desenvolvimento (não fazem parte do site)
│   ├── verificar-paginas.mjs
│   ├── verificar-contraste.mjs
│   └── verificar-links.mjs
│
├── data/                   # ► TODO O CONTEÚDO FICA AQUI
│   ├── site.js             # nome do portal, apresentação, navegação e links
│   ├── disciplines.js      # disciplinas, ementas e materiais exclusivos
│   ├── areas.js            # áreas de conhecimento e seus eixos temáticos
│   ├── acervo.js           # registro das coleções compartilhadas
│   ├── acervo-web.js       # acervo da área Desenvolvimento Web
│   └── library.js          # categorias e referências da biblioteca técnica
│
└── assets/
    ├── css/
    │   ├── main.css        # único CSS referenciado pelas páginas (importa os demais)
    │   ├── tokens.css      # variáveis: cores, tipografia, espaçamento, sombras
    │   ├── base.css        # reset, tipografia base, utilitários, acessibilidade
    │   ├── layout.css      # container, cabeçalho, rodapé, grades
    │   └── components.css  # cartões, listas, selos, filtros, acordeão
    ├── img/
    │   └── favicon.svg
    └── js/
        ├── main.js         # inicialização comum (cabeçalho, rodapé, título)
        ├── core/           # peças de infraestrutura
        │   ├── acervo.js   # resolve os materiais de cada disciplina/área
        │   ├── dom.js      # utilitários de DOM e escape de HTML
        │   ├── format.js   # datas, plurais e montagem de URLs
        │   ├── icons.js    # ícones SVG embutidos (Lucide)
        │   ├── search.js   # índice e motor de pesquisa
        │   └── taxonomy.js # seções e tipos de material
        ├── components/     # componentes visuais reutilizáveis
        │   ├── card.js
        │   ├── filters.js
        │   ├── layout.js
        │   ├── resource-list.js
        │   └── search-box.js
        └── pages/          # um módulo por página
            ├── home.js
            ├── disciplines.js
            ├── discipline.js
            ├── area.js
            ├── compartilhados.js
            ├── library.js
            └── search.js
```

**Regra de ouro:** conteúdo em `data/`, aparência em `assets/css/`,
comportamento em `assets/js/`. Para manter o portal no dia a dia, você só
precisa de `data/`.

---

## Como cadastrar conteúdo

### Disciplinas

Edite `data/disciplines.js` e acrescente um objeto ao array `disciplines`:

```js
{
  id: "banco-de-dados",        // slug sem acentos → disciplina.html?d=banco-de-dados
  name: "Banco de Dados",
  code: "BDD-202",
  icon: "database",            // nome de ícone (ver lista em assets/js/core/icons.js)
  hue: 257,                    // ângulo de matiz OKLCH (0–360)
  level: "Graduação",
  semester: "2026.2",
  workload: "80h",
  summary: "Uma frase que descreve a disciplina.",
  tags: ["SQL", "PostgreSQL"], // tecnologias — entram na pesquisa e nos filtros
  syllabus: {
    description: "Parágrafo de apresentação.",
    objectives: ["Objetivo 1", "Objetivo 2"],
    units: [{ title: "Unidade 1", topics: ["Tópico A", "Tópico B"] }],
    evaluation: "Como a disciplina é avaliada.",
    bibliography: ["Autor. Título. Editora."]
  },
  resources: [ /* materiais — ver abaixo */ ]
}
```

A página da disciplina é gerada automaticamente: não é preciso criar nenhum
arquivo HTML novo.

### Materiais de uma disciplina

Cada item de `resources` tem a forma:

```js
{
  title: "Aula 03 — Consultas com JOIN",
  section: "slides",            // em que seção aparece
  type: "slides",               // ícone, cor e selo do item
  url: "https://exemplo.com/aula03.pdf",
  description: "Resumo curto do conteúdo.",
  updated: "2026-11-18",        // AAAA-MM-DD — alimenta "adicionados recentemente"
  tags: ["SQL"],
  demo: false                   // true = exemplo demonstrativo, sem link
}
```

- `url` externa abre em nova aba, sempre com `rel="noopener noreferrer"`.
- `demo: true` exibe o selo **Demonstrativo** e desativa o link, para não
  apontar para um arquivo que ainda não existe.
- `updated` é o que ordena a seção "Adicionados recentemente" da página inicial.

Use `resources` para o que é **exclusivo** daquela disciplina. Material que
vale para duas disciplinas vai para o acervo da área — a seção seguinte.

### Áreas e materiais compartilhados

Duas disciplinas podem ser diferentes (ementa, curso, nível) e ainda assim usar
os mesmos materiais. É o caso de **Desenvolvimento de Aplicativos Web I**
(TADS) e **Programação Web Back-End** (Médio Integrado): as duas continuam
existindo por conta própria, e a **área Desenvolvimento Web** é o ponto central
de acesso às duas mais à biblioteca comum.

```
index.html  →  cartão "Desenvolvimento Web"
                 ↓
area.html?a=desenvolvimento-web
     ├── Desenvolvimento de Aplicativos Web I   (disciplina.html?d=backend)
     ├── Programação Web Back-End               (disciplina.html?d=web-backend)
     └── Conteúdos compartilhados               (compartilhados.html?a=…)
```

**1. A área** — `data/areas.js`. Define o cartão da página inicial, as
disciplinas que reúne e os **eixos temáticos** pelos quais os materiais são
organizados (por tecnologia e assunto, não por disciplina):

```js
{
  id: "desenvolvimento-web",
  name: "Desenvolvimento Web",
  icon: "globe",
  hue: 190,
  description: "Frase do cartão da página inicial.",
  disciplinas: ["backend", "web-backend"],   // ids de data/disciplines.js
  acervo: "web",                             // coleção em data/acervo.js
  eixos: [
    {
      id: "backend",
      name: "Desenvolvimento Backend",
      icon: "server",
      hue: 161,
      description: "O que o eixo cobre.",
      topicos: ["Node.js", "Express"],       // conteúdos previstos no eixo
      biblioteca: ["node"]                   // categorias de data/library.js
    }
  ]
}
```

Os cinco eixos cadastrados são **Fundamentos Web**, **Desenvolvimento
Backend**, **Banco de Dados e Persistência**, **Ferramentas e Ambiente** e
**Projetos, atividades e avaliação**. `topicos` descreve o que o eixo abrange
mesmo antes de haver material cadastrado — serve de roteiro de cadastro.

**2. Os materiais** — `data/acervo-web.js`. Cada material é cadastrado **uma
única vez** e declara em quais disciplinas é usado:

```js
{
  title: "Introdução ao Express",
  description: "Primeiros passos com Express e criação de APIs.",
  eixo: "backend",                           // eixo temático
  section: "repositorios",                   // seção na página da disciplina
  type: "repo",
  url: "https://github.com/…",
  disciplinas: ["backend", "web-backend"],   // uso: uma ou as duas
  nivel: "introdutorio",                     // indicação pedagógica (opcional)
  updated: "2026-11-26",
  tags: ["Express", "Node.js"]
}
```

A **classificação de utilização** é só o campo `disciplinas`:

| `disciplinas`                   | Significado                            |
| ------------------------------- | -------------------------------------- |
| `["backend"]`                   | só Aplicativos Web I                   |
| `["web-backend"]`               | só Programação Web Back-End            |
| `["backend", "web-backend"]`    | ambas — ganha o selo **Compartilhado** |

**Nunca duplique um material para compartilhá-lo**: acrescente o segundo id ao
array. O mesmo link, repositório ou vídeo aparece nas duas páginas, na pesquisa
e no acervo — sempre como um único cadastro. O verificador `verificar-links.mjs`
recusa material repetido entre o acervo e o `resources` de uma disciplina.

O `nivel` (`introdutorio`, `intermediario`, `avancado`) é a indicação
pedagógica do material. Cada disciplina declara em `niveisSugeridos` quais
níveis recomenda à sua turma, e a página dela abre uma seção **Recomendados
para esta turma** com esses materiais.

Na página de cada disciplina, o filtro **Procedência** separa os materiais
próprios dos compartilhados; na página de conteúdos compartilhados, os filtros
são **Uso** (disciplina ou ambas), **Eixo**, **Tipo** e **Nível**.

Para criar uma segunda área: acrescente-a a `data/areas.js`, escreva
`data/acervo-<area>.js` no mesmo formato e registre a coleção em
`data/acervo.js`. Nenhum HTML novo é necessário.

### Biblioteca técnica

Edite `data/library.js`. Cada categoria agrupa referências livres:

```js
{
  id: "docker",
  name: "Docker e containers",
  icon: "container",
  hue: 237,                       // ângulo de matiz OKLCH (0–360)
  description: "Para que serve esta categoria.",
  items: [
    {
      title: "Documentação oficial do Docker",
      type: "doc",
      url: "https://docs.docker.com/",
      description: "Guias de instalação, Dockerfile e Compose.",
      tags: ["Docker"],
      updated: "2026-08-07"
    }
  ]
}
```

As categorias já cadastradas são: Git e GitHub, Docker e containers, Linux e
Ubuntu, Node.js e Express, React e JavaScript, PostgreSQL e MySQL, Prisma ORM,
Inteligência Artificial e Ferramentas de desenvolvimento.

### Identidade do portal e links

`data/site.js` define nome, apresentação, itens do menu e os links
institucionais e profissionais exibidos na página inicial e no rodapé.

### Tipos e seções disponíveis

Declarados em `assets/js/core/taxonomy.js`.

**Seções** (`section`) de uma disciplina, na ordem em que aparecem:

| id              | Seção                        |
| --------------- | ---------------------------- |
| `materiais`     | Materiais didáticos          |
| `slides`        | Slides e PDFs                |
| `repositorios`  | Repositórios GitHub          |
| `videoaulas`    | Videoaulas                   |
| `codigo`        | Exemplos de código           |
| `atividades`    | Atividades e exercícios      |
| `documentacao`  | Documentação complementar    |

**Tipos** (`type`) de material: `pdf`, `slides`, `repo`, `video`, `code`,
`exercise`, `doc`, `article`, `tool`, `course`, `link`.

Para criar uma seção ou um tipo novo, acrescente uma entrada em `taxonomy.js` —
rótulo, ícone e cor passam a valer em todo o portal.

---

## Conteúdo de exemplo

O portal já vem preenchido com quatro disciplinas (Programação, Desenvolvimento
Backend, Desenvolvimento Mobile e Tópicos em Análise de Sistemas).

- Os materiais próprios do docente (slides, apostilas, repositórios, playlists)
  estão marcados com `demo: true` e exibem o selo **Demonstrativo**: são apenas
  exemplos de estrutura, sem link ativo.
- Os itens de **documentação oficial** apontam para as fontes reais de cada
  tecnologia (Python, Node.js, Express, React Native, Prisma, PostgreSQL, Git,
  Docker, entre outras) e podem ser mantidos como estão.

Substitua os itens demonstrativos pelos seus materiais reais e remova o campo
`demo`.

---

## Verificação

Três scripts Node, sem dependências, checam o projeto inteiro:

```bash
node tools/verificar-paginas.mjs            # todas as páginas num DOM simulado
node tools/verificar-contraste.mjs          # auditoria WCAG de todos os matizes
node tools/verificar-links.mjs --externos   # caminhos, imports, dados e links
```

Rode o de contraste sempre que mexer em `tokens.css` ou acrescentar um `hue`, e
o de links antes de publicar — ele pega erro de maiúscula/minúscula em caminho,
que o GitHub Pages não perdoa. Detalhes em `tools/README.md`.

---

## Publicação no GitHub Pages

1. Crie um repositório no GitHub (por exemplo `teaching-hub`).
2. Envie os arquivos:

   ```bash
   cd teaching-hub
   git init
   git add .
   git commit -m "Primeira versão do portal"
   git branch -M main
   git remote add origin https://github.com/<usuario>/teaching-hub.git
   git push -u origin main
   ```

3. No repositório, acesse **Settings → Pages**.
4. Em *Build and deployment*, escolha **Deploy from a branch**, selecione a
   branch `main` e a pasta `/ (root)`. Salve.
5. Em um ou dois minutos o portal estará em
   `https://<usuario>.github.io/teaching-hub/`.

Para atualizar o conteúdo depois, basta editar os arquivos de `data/` e enviar:

```bash
git add data/
git commit -m "Atualiza materiais da disciplina X"
git push
```

**Caminhos relativos.** Todos os `href` e `src` são relativos
(`assets/css/main.css`, `disciplina.html?d=backend`), sem barra inicial. Por
isso o site funciona igualmente em `usuario.github.io/teaching-hub/` e em um
domínio próprio, sem ajustes de configuração.

**`.nojekyll`.** O arquivo vazio na raiz desliga o processamento do Jekyll no
GitHub Pages. Sem ele, pastas iniciadas por `_` seriam ignoradas na publicação.

**Página 404.** O GitHub Pages devolve `404.html` para qualquer endereço
inexistente, mantendo a URL pedida — inclusive aninhada, como
`/teaching-hub/a/b/c`. Nesse caso, caminhos relativos apontariam para o lugar
errado, então `404.html` tem um script que fixa a base no diretório do site.
A detecção é automática para páginas de projeto. Se o seu portal ficar na raiz
do domínio — página de usuário (`usuario.github.io`) ou domínio próprio —
troque a primeira linha do script por:

```js
var SITE_BASE = "/";
```

**Não é necessário nenhum outro ajuste** para publicar: não há build, não há
caminhos absolutos, nenhum recurso externo é carregado (fontes do sistema e
ícones embutidos), e as URLs com parâmetro (`disciplina.html?d=backend`) são
resolvidas no próprio navegador, sem precisar de redirecionamentos no servidor.

---

## Decisões de arquitetura

- **Um HTML por tipo de página, não por disciplina.** `disciplina.html` recebe o
  id pela query string (`?d=backend`) e monta a página a partir dos dados.
  Cadastrar a décima disciplina não cria um décimo arquivo HTML para manter.
  Vale igualmente para `area.html?a=<id>` e `compartilhados.html?a=<id>`.
- **Dados separados da apresentação.** `data/*.js` são módulos ES com `export`
  — a vantagem sobre JSON puro é poder comentar os campos e não depender de
  `fetch`. Nenhum arquivo de dados contém markup.
- **Material compartilhado tem um único cadastro.** Disciplinas afins declaram
  a mesma `area` e os materiais vivem no acervo dela, com `disciplinas: [...]`
  dizendo quem os usa. A alternativa — copiar o item para as duas disciplinas —
  dobraria o trabalho de manutenção e deixaria as duas cópias divergirem na
  primeira correção de link. `core/acervo.js` é o único lugar que junta as duas
  origens de material (acervo da área e `resources` da disciplina), e
  `verificar-links.mjs` recusa cadastro repetido entre elas.
- **A área não substitui as disciplinas.** Ela agrupa o acesso e a biblioteca;
  cada disciplina mantém id, página, ementa, cor, nível e avaliação próprios, e
  continua listada individualmente em `disciplinas.html`.
- **Cabeçalho e rodapé em um componente.** `components/layout.js` injeta os dois
  em todas as páginas, evitando copiar o mesmo menu em seis arquivos.
- **Pesquisa em memória.** `core/search.js` monta um índice a partir de `data/`
  no carregamento e pontua os resultados (título vale mais que descrição),
  ignorando acentos. Para o volume de um portal de disciplinas, uma varredura
  linear é instantânea e dispensa bibliotecas.
- **Ícones embutidos.** Os traçados usados do Lucide estão em
  `core/icons.js` — sem CDN, sem dependência externa e com funcionamento offline.
- **CSS em camadas.** `tokens` → `base` → `layout` → `components`, nessa ordem.
  Trocar a identidade visual é alterar `tokens.css`.
- **Tema claro único.** A hierarquia visual vem de sombras em duas camadas
  sobre superfícies brancas, e não de bordas fortes — que num fundo claro
  deixariam a interface quadriculada. Não há alternância de tema nem script
  inline de pré-aplicação: uma folha de estilo, um tema.
- **Cores em OKLCH, não em HSL.** A clareza do OKLCH é perceptual, então
  `oklch(50% …)` rende o mesmo peso visual e praticamente o mesmo contraste em
  qualquer matiz. Em HSL, um verde e um azul de mesma clareza dariam 2,5:1 e
  7,5:1 sobre branco, e metade dos selos coloridos ficaria ilegível. Cada
  disciplina e cada categoria define apenas o ângulo de matiz (`hue`); os
  níveis de clareza e croma ficam em `tokens.css`. Há reserva em
  `@supports not (color: oklch(…))` para navegadores anteriores a 2023.

---

## Acessibilidade e desempenho

- HTML semântico (`header`, `nav`, `main`, `section`, `article`, `footer`) e um
  único `h1` por página.
- Link "Ir para o conteúdo", foco visível em todos os elementos interativos e
  navegação completa por teclado (incluindo as sugestões de pesquisa com ↑/↓).
- Filtros são `<button aria-pressed>`; contagens de resultado usam
  `role="status"` com `aria-live` para anunciar mudanças.
- Ícones são decorativos (`aria-hidden`), com rótulo textual ao lado.
- Contraste verificado em WCAG AA nos **22 matizes usados**: textos de 4,9:1 a
  17,3:1, selos e chips coloridos de 5,1:1 a 7,5:1, ícones de tipo acima de
  4,6:1 (exigido 3:1).
- `prefers-reduced-motion` desliga as animações; `color-scheme: light` alinha
  controles nativos, campos e barras de rolagem ao tema claro.
- Fontes do sistema (nenhuma requisição externa), ícones embutidos e nenhuma
  biblioteca de terceiros: o portal carrega apenas CSS e módulos próprios.
- Links externos sempre com `target="_blank"` e `rel="noopener noreferrer"`.
  Todo texto vindo de `data/` passa por escape de HTML antes de ser renderizado.

---

## Créditos

- Ícones derivados do [Lucide](https://lucide.dev) (licença ISC), embutidos em
  `assets/js/core/icons.js`.
- Conteúdo didático de responsabilidade do autor do portal.
