# CLAUDE.md — Teaching Hub

Portal acadêmico estático (HTML5 + CSS3 + JavaScript Vanilla, módulos ES, sem
build, sem backend) publicado por GitHub Pages. Repositório:
`git@github.com:ewbriao1978/teaching-hub.git`.

## Catálogo de repositórios GitHub — consultar sempre

**[`GITHUB_REPOSITORIOS.md`](GITHUB_REPOSITORIOS.md) é o catálogo permanente dos
138+ repositórios GitHub da conta `ewbriao1978`**, com objetivo, conteúdo e
materiais de cada um, mapeados por disciplina e por eixo técnico.

Consulte-o **antes de produzir qualquer material novo** — aula, slide, roteiro de
laboratório, exercício, projeto-base, documento de PPC, avaliação, portfólio ou
código de exemplo. A regra vale **em qualquer tarefa e em qualquer diretório**, não
só neste repositório: boa parte do que se pediria de novo já existe lá e deve ser
reaproveitada em vez de reescrita.

Em especial:

- Material teórico já pronto: `TADS-organizacao_de_computadores` (OC, Neander,
  MIPS, lógica digital), `BDIntegrado2023` (ER, normalização, SQL, triggers, JDBC),
  `aulasDAW` (PHP introdutório), `engenharia_de_prompt_aula`.
- Exemplos de código por disciplina: ver o mapa disciplina → repositórios (§4) e o
  catálogo por eixo técnico (§5) do arquivo.
- Atualize `GITHUB_REPOSITORIOS.md` ao criar repositórios novos, no início de cada
  semestre, ou quando o eixo tecnológico de uma disciplina mudar.

Nunca registre tokens, senhas ou credenciais nesse catálogo nem em arquivos de
memória. O acesso atual é por chave SSH já configurada; o `gh` (GitHub CLI) **não**
está instalado nesta máquina — use a API pública do GitHub por HTTPS para leitura.

## Outros documentos de referência

| Arquivo | Para quê |
| --- | --- |
| `README.md` | Como executar, estrutura do projeto e **como cadastrar conteúdo** |
| `ESTADO-DO-PROJETO.md` | Estado atual, decisões tomadas e pendências — ler ao retomar |
| `CURADORIA.md` | Curadoria do conteúdo das disciplinas |
| `GITHUB_REPOSITORIOS.md` | Catálogo dos repositórios GitHub (acima) |

## Convenções do repositório

- Todo o conteúdo do portal vive em `data/` (`site.js`, `disciplines.js`,
  `areas.js`, `acervo.js`, `acervo-web.js`, `library.js`) — **não** se cria um
  HTML por disciplina: `disciplina.html?d=<id>`, `area.html?a=<id>` e
  `compartilhados.html?a=<id>` montam as páginas a partir dos dados.
- **Disciplinas que compartilham materiais.** "Desenvolvimento de Aplicativos
  Web I" (`backend`) e "Programação Web Back-End" (`web-backend`) formam a área
  `desenvolvimento-web` (`data/areas.js`). Os materiais das duas estão em
  `data/acervo-web.js`, cadastrados **uma única vez**, com `disciplinas: [...]`
  indicando o uso (uma disciplina ou as duas) e `eixo` indicando o eixo
  temático. Para compartilhar um material, acrescente o segundo id ao array —
  **nunca** copie o item. `resources` em `disciplines.js` continua valendo para
  material exclusivo de uma turma, e é o que as outras disciplinas usam.
- Materiais próprios em HTML/PDF ficam em `docs/<SIGLA>/` (`OC`, `DWEB1`, `PMOVEL`,
  `TAS`, `PWBACKEND`, `SO`, `biblioteca`).
- Cores em **OKLCH**, tema claro único; cada disciplina/categoria define apenas o
  ângulo de matiz (`hue`), com clareza e croma em `assets/css/tokens.css`.
- Servir sempre por HTTP (`python3 -m http.server 8000`); abrir `index.html` via
  `file://` não funciona por causa dos módulos ES.
- Verificadores em `tools/` (`verificar-paginas.mjs`, `verificar-contraste.mjs`,
  `verificar-links.mjs`) não fazem parte do site publicado.
