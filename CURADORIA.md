# Curadoria de conteúdo — registro de trabalho

Diário do processo de população do Teaching Hub. Uma linha por decisão.
Última atualização: **26/11/2026**.

Fluxo: proposta → decisão do docente → implementação → verificação.
Nada entra no site sem aprovação explícita.

---

## 1. Diagnóstico inicial (ETAPA 1 — 26/11/2026)

**Arquitetura.** Site estático sem build: HTML por *tipo* de página, dados em
módulos ES. Conteúdo vive inteiramente em `data/` — `disciplines.js`
(disciplinas + materiais), `library.js` (biblioteca técnica por tecnologia),
`site.js` (identidade e links). Taxonomia fechada em
`assets/js/core/taxonomy.js`: 7 seções e 11 tipos de material. Incluir material
= acrescentar um objeto em `resources` da disciplina. Não há CMS nem painel
administrativo; a edição é por arquivo.

**Inventário do site.**

| | Situação |
| --- | --- |
| Disciplinas | 4 — `orgcomp`, `backend`, `mobile`, `analise-sistemas` |
| Materiais | 39, dos quais **31 são demonstrativos** (79%) |
| Biblioteca técnica | 9 categorias, 38 referências |
| Arquivos em `docs/` | 11 PDFs em `docs/OC`; `DWEB1`, `PMOVEL`, `PWBACKEND`, `SO`, `TAS` vazias |

**Pendências técnicas encontradas.**

1. Os 11 PDFs de `docs/OC` estão versionados mas **nenhum é referenciado** em
   `data/disciplines.js` — não aparecem no site.
2. `disciplines.js`: o material "Simulador NEANDER em javascript" declara
   `type: "ferramentas"`, tipo inexistente na taxonomia (o correto é `tool`).
   Cai no tipo padrão e é exibido como "Link".
3. `disciplines.js`: "Materiais para estudo , slides" tem `url: ""` e vírgula
   solta no título.
4. Os 8 materiais demonstrativos de `orgcomp` tratam de Python e lógica de
   programação — herança de outra disciplina, sem relação com a ementa de OC.
5. `docs/SO` sugere Sistemas Operacionais, disciplina **não cadastrada** no site.
6. Siglas das pastas de `docs/` (`OC`, `DWEB1`, …) não correspondem aos `id` das
   disciplinas (`orgcomp`, …).

**Fontes externas.** O navegador está disponível, mas esta sessão ainda não tem
grupo de abas — AVA, YouTube e GitHub serão inspecionados na ETAPA 2.

---

## 2. Inventário local (ETAPA 2 — em andamento)

`/mnt/HDDStorage/ensino/AulasAntigas` — 20.557 arquivos; 2.443 PDF, 616 DOC,
363 PPT, 327 SQL, 309 DOCX, 98 ASM.

Organizado em **snapshots anuais** (`Aulas_IFRS_2019`, `…_2020_e_APNP`,
`…_2021_Remoto`, `Aulas_Antigas/Aulas_IFRS_2016..2018`, `Aula_IFRS_2022/2023`),
cada um contendo quase a mesma árvore de disciplinas. Consequência prática: o
mesmo material aparece 5 vezes. **O snapshot mais recente de cada disciplina é a
cópia canônica.**

Disciplinas identificadas nas pastas: Organização de Computadores, SO, DSI,
FDSI, SI, Estruturas de Dados II, Sistemas Embarcados, BD.

**Organização de Computadores** — cópia canônica em
`Aulas_IFRS_2021_Remoto/Organização de Computadores/TADS`: ~95 documentos na
raiz (slides PPT de álgebra booleana, Karnaugh, circuitos combinacionais e
sequenciais; série `OC_AULANEANDER_1..6`; RAMSES; listas de exercícios com
gabarito; ~20 provas e ~18 trabalhos de 2007–2018; plano de ensino) e
subpastas `MIPS`, `neander`, `ramses`, `Eletronicadigital`, `daedalus`, `PUCRS`,
`aulaAPNP`.

### 2.1 Análise dos 11 PDFs de `docs/OC`

Inspeção por extração de texto e metadados (26/11/2026).

**Autoria: nenhum dos 11 é de autoria própria.** Todos são materiais de outros
docentes, usados como apoio em aula:

| Arquivo | Autoria identificada | Criado em |
| --- | --- | --- |
| `OC - Introdução.pdf` | metadado "Professora"; cita `inf.ufes.br/~rgomes` | 2007 |
| `circuitos_combinacionaisAPNP.pdf` | Profa. Grace S. Deaecto (UNICAMP) | 2013 |
| `circuitos_sequenciais.pdf` | não identificada | 2007 |
| `OrganizacaoNeander(1).pdf` | Prof. José Luís Güntzel (UFPel) | 2020 |
| `OrganizacaoNeander(2).pdf` | Prof. José Luís Güntzel (UFPel) | 2020 |
| `neander_assembler.pdf` | metadado "Rodrigo" | 2005 |
| `MIPS-Intro-Formato-Instruções.pdf` | Prof. Carlos Bazilio (UFF) | 2012 |
| `MIPS_Monociclo.pdf` | Ivan Saraiva Silva | 2010 |
| `MIPS_Multiciclo.pdf` | Prof. José Luís Güntzel (UFPel) | 2007 |
| `Parte10-ControleMultiprogramacao.pdf` | Prof. José Luís Güntzel (UFPel) | 2006 |
| `MIPS-ControleMicroprogramacao.pdf` | idem — **duplicata** (ver abaixo) | 2006 |

Uso em AVA fechado é uma coisa; publicar em site aberto no GitHub Pages é outra.
Decisão do docente, arquivo por arquivo.

**Fontes originais, testadas por HTTP em 26/11/2026:**
`ufpel.edu.br/~guntzel/AOC2` → 404; `inf.ufes.br/~rgomes/sp1.htm` → 404;
`ic.uff.br/~bazilio` → 200, redireciona para `carlosbazilio.github.io`.
Ou seja, substituir o arquivo pelo link do autor só é viável no caso do Bazilio;
nos demais, as páginas saíram do ar e as cópias locais têm valor de preservação.

**Duplicação confirmada.** `MIPS-ControleMicroprogramacao.pdf` (15 pág.) é
subconjunto exato de `Parte10-ControleMultiprogramacao.pdf` (33 pág.) — zero
linhas de texto exclusivas. É a mesma aula, truncada. Incluir apenas a completa.
(O nome `Parte10-ControleMultiprogramacao` traz um erro de digitação: o assunto é
micro**programação**, não multiprogramação.)

**Não são duplicatas.** `OrganizacaoNeander(1)` e `(2)` são partes
complementares: (1) cobre arquitetura, organização e transferências RT por
instrução; (2) cobre o conjunto de instruções, as transferências agrupadas por
registrador destino e os sinais de controle. 382 linhas de (2) não existem em (1).

---

## 3. Propostas e decisões

| Nº | Disciplina | Material | Decisão | Data |
| --- | --- | --- | --- | --- |
| 1 | Organização de Computadores | 10 PDFs de `docs/OC` na seção `slides` | **aprovada** (opção A: hospedar com crédito) | 26/11/2026 |
| 2 | Organização de Computadores | 4 slides de autoria própria da unidade 1 | **aprovada** | 26/11/2026 |
| 3 | — | 4 correções técnicas (script, tipo, título, nova aba) | **aprovada** | 26/11/2026 |
| 4 | Organização de Computadores | Alinhar a ementa ao plano de ensino oficial | **recusada** | 26/11/2026 |
| 5 | Organização de Computadores | Exercícios resolvidos de assembler (Neander e Ramses) | **aprovada** | 26/11/2026 |
| 6 | Organização de Computadores | Conjunto de slides de RAMSES | **recusada** (autoria de terceiro) | 26/11/2026 |
| 7 | Desenvolvimento Mobile | 10 repositórios de React Native | **aprovada** | 26/11/2026 |
| 8 | Organização de Computadores | 17 videoaulas do canal do YouTube | **aprovada** | 26/11/2026 |
| 9 | Desenvolvimento Backend | 16 videoaulas de Node/Express/Prisma/NestJS | **aprovada** | 26/11/2026 |
| 10 | **Programação Web Back-End** | Nova disciplina + 46 videoaulas + 3 referências | **aprovada** | 26/11/2026 |
| 11 | Desenvolvimento Backend | 12 repositórios de Node/Express/Prisma/NestJS | **aprovada** | 26/11/2026 |
| 12 | Programação Web Back-End | 13 repositórios de PHP/CodeIgniter/Laravel | **aprovada** | 26/11/2026 |

### Proposta 1 — implementada em 26/11/2026

10 materiais acrescentados a `orgcomp`, seção `slides`, `type: "slides"`,
`updated: "2026-11-26"`, cada descrição creditando o autor original.
`MIPS-ControleMicroprogramacao.pdf` **ficou de fora** por ser duplicata; o
arquivo permanece no repositório, apenas não é referenciado.

Nada foi removido: os materiais demonstrativos anteriores continuam no lugar.

Verificação: validação de tipos/seções e existência dos arquivos; renderização
das 6 páginas em DOM simulado; os 10 PDFs respondem **200 `application/pdf`** por
HTTP (nomes com espaço, acento e parênteses funcionam); página conferida no
navegador — 20 materiais na disciplina, 11 na seção de slides, na ordem didática.
O screenshot falhou (renderer sem resposta); a conferência foi por extração de
texto da página renderizada.

Pendência de UX observada, **não corrigida**: `resource-list.js` só abre em nova
aba o que começa com `http`. Os PDFs locais, portanto, substituem a página atual
ao serem clicados.

### Proposta 2 — implementada em 26/11/2026

Quatro slides **de autoria própria** (assinados "Eduardo W. Brião") cobrindo a
unidade 1 da ementa, convertidos de `.ppt` para PDF com LibreOffice. Os `.ppt`
originais no HD não foram tocados; só as cópias convertidas entraram em
`docs/OC/`, com nomes padronizados:

| Arquivo publicado | Origem | Pág. | Peso |
| --- | --- | --- | --- |
| `oc-logica-digital-algebra-booleana.pdf` | `AULA1e2-AlgebraBooleanaEduardo.ppt` | 52 | 8,6 MB |
| `oc-mapas-karnaugh.pdf` | `aula2-oacI-karnaugh-eduardo.ppt` | 20 | 339 KB |
| `oc-circuitos-combinacionais-notas.pdf` | `aula3-circuitos_combinacionais_Eduardo.ppt` | 15 | 267 KB |
| `oc-circuitos-sequenciais-notas.pdf` | `AULA4-circuitos sequenciais_Eduardo.ppt` | 24 | 370 KB |

Decisões: marca "Centro Universitário La Salle" mantida nos três slides que a
têm; o PDF de álgebra booleana publicado íntegro, sem recompressão (Ghostscript
dava só 13% de ganho com perda de qualidade de imagem) — dividir em Parte I/II
segue reversível. Os slides de terceiros sobre circuitos foram mantidos ao lado
dos autorais, por serem materiais distintos sobre o mesmo tema.

Inseridos na ordem didática e agrupados por tema, sem mover nenhum item que já
existia. A seção `slides` de `orgcomp` passou a 15 itens (14 reais + 1 demo); a
disciplina, a 24 materiais.

Verificação: validação de tipos/seções; renderização das 6 páginas;
**14/14 arquivos locais servidos com 200 `application/pdf`**.

### Pesquisa adiantada enquanto a proposta 3 aguarda decisão

**A ementa publicada não corresponde ao plano de ensino oficial.** Os planos
`Plano de Ensino 2023 - OC.docx` e `Plano de Ensino 2024 1 - Organização de
computadores.docx` (em `AulasAntigas/Aula_IFRS_2023/`) têm **programa idêntico**
entre si e divergem do site em pontos materiais:

| Campo | Site hoje | Plano oficial 2023 e 2024 |
| --- | --- | --- |
| Carga horária | "2h semanais" | **33 horas** |
| Unidade 3 | "Arquitetura Hipotética 2 - Aurora / Luna" | **RAMSES** (grafado "RANSES") |
| Unidade 4 | "MIPS - Monoclico" *(com erro de digitação)* | **CESAR**, outros processadores, Tópicos em OC |
| Avaliação | artigo 100% / apresentação 100% | trabalho 40% + prova 60% |
| Bibliografia | Tanenbaum, Monteiro, Weber | principal: Monteiro, **Patterson**, Weber; Tanenbaum é complementar |

Consequência a considerar: **MIPS não aparece em nenhum dos dois planos
oficiais** — e os 4 slides de MIPS da proposta 1 já estão publicados. O acervo
mostra que MIPS foi efetivamente ensinado (trabalhos de 2014 a 2018), então a
leitura provável é que a ementa do site reflita uma oferta anterior. Decisão do
docente: atualizar a ementa conforme o plano oficial, ou manter MIPS porque
segue sendo dado.

Também: "Aurora / Luna" não consta de nenhum plano nem do acervo. As
arquiteturas hipotéticas presentes são Neander, Ramses e Cesar (a família do
livro do Weber).

**Material disponível para as próximas propostas** (todo em
`Aulas_IFRS_2021_Remoto/Organização de Computadores/TADS`):

- *Exercícios de assembler, autoria própria (2012):* `OC_AULANEANDER_1..6`,
  `OC_AULARAMSES_1`, `OC_EXERCICIO_RESOLVIDO_NEANDER_6_11_2012` — 9 PDFs curtos
  (1–4 pág.), md5 distintos entre si, com tradução de C para assembler passo a
  passo. Cobrem `if`, `while`, `do-while`, `for` e vetores.
- *RAMSES (pasta `ramses/`):* slides próprios `Ramses-Organizacao.ppt`,
  `Ramses-Instrucoes.ppt`, `Ramses-Modos.ppt`, `Ramses-Subrotinas.ppt`;
  `Ramses-Organizacao-Weber-editado.pdf`; simuladores WRamses e Daedalus
  (executáveis Windows) e programas de exemplo `.rad`/`.mem` (bubble sort,
  laços, vetores, sub-rotinas). Atende diretamente a unidade 3 do plano oficial.
- *CESAR:* **nenhum arquivo no acervo**, apesar de constar do plano oficial.
- *Neander (pasta `neander/`):* `Neander-livro.pdf`, `neander.pdf`, os `.ppt`
  originais e anotações de 2020.

### Proposta 3 — implementada em 26/11/2026

Quatro correções técnicas, sem inclusão de material.

1. `tools/verificar-links.mjs` — o critério de "URL real" aceitava apenas
   `http(s)`, o que gerava 14 falsos positivos desde que passamos a publicar
   arquivos de `docs/`. Agora um caminho relativo é válido quando o arquivo
   existe no repositório, e surge um erro novo e mais preciso,
   `arquivo local inexistente "<url>"`, quando não existe. `#`, `mailto:` e
   `data:` continuam sendo tratados como ausência de destino.
2. `data/disciplines.js` — `type: "ferramentas"` → `tool`. O simulador NEANDER
   passou a exibir "Ferramenta" com ícone de chave, em vez de "Link".
3. `data/disciplines.js` — "Materiais para estudo , slides" → "Materiais para
   estudo e slides"; `url: ""` → `"#"`, igual aos outros itens demonstrativos.
4. `assets/js/components/resource-list.js` — nova função `opensInNewTab()`:
   links externos **e** PDFs do portal abrem em nova aba, para que um material
   de aula não substitua a página da disciplina. O ícone de seta continua
   restrito aos links externos, já que sinaliza "sai do portal".

Verificação:

- `verificar-links.mjs` fecha com **"Nenhum problema encontrado"** (antes: 15);
- injetei um caminho inexistente de propósito e o script o acusou, confirmando
  que a flexibilização não criou falso negativo; arquivo restaurado em seguida;
- `verificar-paginas.mjs`: as 6 páginas renderizam sem erro;
- comportamento dos links conferido caso a caso — PDF local: nova aba sem seta;
  link externo: nova aba com seta; página `.html` interna: mesma aba; PDF com
  âncora (`#page=3`): nova aba; item demonstrativo: sem link.

### Proposta 4 — recusada em 26/11/2026

Correção da ementa para alinhá-la ao plano de ensino oficial: **recusada pelo
docente**. A ementa permanece como está — carga de "2h semanais", unidade 3
"Aurora / Luna", unidade 4 "MIPS - Monoclico", avaliação por artigo e
apresentação, bibliografia com Tanenbaum como principal.

Consequência para a curadoria: **MIPS segue valendo como conteúdo da
disciplina**, o que é coerente com os 4 slides de MIPS publicados na proposta 1.
A divergência com os planos de 2023/2024 fica registrada aqui apenas como
achado, sem nova ação.

### Proposta 5 — implementada em 26/11/2026

Exercícios resolvidos de assembler, **autoria própria** (notas de aula de 2012,
metadado "eduardo", rodapé "OC2012-2"), na seção `codigo`, `type: "exercise"`.

Análise prévia dos 9 arquivos candidatos: `OC_AULANEANDER_2_2012_OC_18_10_2012`
está **95% contido** em `OC_AULANEANDER_4` — quase-duplicata, descartada em favor
do `_4`, mais completo. As demais sobreposições (46–59%) são apenas a tabela de
mnemônicos do Neander, repetida como referência; não são duplicatas.

| Item publicado | Composição | Pág. |
| --- | --- | --- |
| `oc-exercicios-assembler-neander.pdf` | 7 documentos mesclados com `pdfunite`, em ordem cronológica (17/05/2012 → 01/11/2012) | 14 |
| `oc-exercicios-assembler-ramses.pdf` | `OC_AULARAMSES_1.pdf`, cópia direta | 2 |

Cobrem `if/else`, `while`, `do-while`, `for` e percurso de vetor, sempre com o
mapeamento da memória e o código comentado. Originais no HD intactos.

Verificação: páginas do mesclado conferem com a soma dos originais (14 = 2+1+1+4
+1+3+2); `verificar-links.mjs` sem problemas; 6 páginas renderizam; **16/16
arquivos locais respondem 200**. A disciplina passou a **26 materiais**.

Registrado e não corrigido: o título interno do PDF de Ramses está grafado
"RANSES" — mesmo lapso do plano de ensino oficial. Corrigir exigiria editar o
documento original.

### Proposta 6 — recusada em 26/11/2026

Conjunto de RAMSES (`Ramses-Organizacao`, `-Instrucoes`, `-Modos`,
`-Subrotinas` e `Ramses-Organizacao-Weber-editado.pdf`). A proposta foi
apresentada supondo autoria própria; a conversão revelou o contrário e o
trabalho parou **antes de publicar**.

Metadados dos quatro `.ppt`: `Author = Raul Fernando Weber`, `Title =
"NEANDER x RAMSES"`, último editor "eduardo". São material do Prof. Raul
Fernando Weber (UFRGS), autor de *Fundamentos de Arquitetura de Computadores* —
que é bibliografia da própria disciplina. **Nenhum dos slides credita o Weber no
corpo**: zero menções visíveis ao aluno.

Decisão do docente: **opção C — não publicar nenhum.** Verificado que a
bibliografia da ementa já traz a referência completa ao Weber (4ª ed., Bookman,
2012, ISBN 978-8540701427), portanto **nenhuma alteração foi feita no site**.

Critério que fica valendo: material de terceiro cujo original continua em
catálogo comercial não entra no portal; o caso da proposta 1 era diferente —
cópias de slides de aula cujas páginas de origem saíram do ar.

### Proposta 7 — implementada em 26/11/2026

10 repositórios de autoria própria em `mobile`, seção `repositorios`, como links
externos para `github.com/ewbriao1978`. Nenhum é fork. Ordenados pelas unidades
da ementa: componentes (1), navegação e estado (5), integração e recursos do
dispositivo (4).

Como **nenhum repositório tem README ou descrição no GitHub**, as descrições
foram escritas a partir da leitura do código-fonte de cada um (`App.js` e, nos
dois exemplos de navegação, também as telas, para confirmar que não eram cópias
— são progressivos: navegação simples → com passagem de parâmetros).

Verificação: `verificar-links.mjs` sem problemas; 6 páginas renderizam;
**10/10 repositórios respondem 200**; 10 URLs únicas. A disciplina saiu de
**nenhum material real** para 12 reais em 19 itens.

Fora da proposta, por não terem sido inspecionados: `ReactNativeStylesComponent
Project`, `myLayout`, `tarefas-app-ReactNative-SUPABASE`,
`exemplo-palpite-reactnative`, `reactNative-mygame0`,
`carrinhoDeComprasReactNative`, `socketdemo-mobile`.

### Proposta 8 — implementada em 26/11/2026

17 videoaulas de autoria própria do canal `@eduardowenzelbriao2052`, na seção
`videoaulas`, `type: "video"`, como links externos (nenhum download), em ordem
didática. Gravadas em 2020 para o ensino remoto; somam **≈ 6 horas**.

Títulos enxugados: removido o prefixo redundante "Organização de Computadores —",
já que os itens aparecem dentro da página da disciplina.

Cada vídeo foi vinculado, na descrição, ao material correspondente já publicado —
inclusive os três de Neander (desvio condicional, `while`, `while` com
comparação), que explicam exatamente os exercícios resolvidos da proposta 5.

As descrições do próprio YouTube **não** foram reaproveitadas: são um texto
institucional genérico repetido em quase todos os vídeos. Como os vídeos não
foram assistidos, as descrições se limitam ao tema do título, à duração real e ao
vínculo com o material — sem afirmar conteúdo não verificado.

Verificação: `verificar-links.mjs` sem problemas; 6 páginas renderizam;
**17/17 vídeos respondem 200 no oEmbed do YouTube**; 17 ids únicos, sem
repetição. A disciplina passou a **43 materiais**.

### Proposta 9 — implementada em 26/11/2026

16 videoaulas de autoria própria em `backend`, seção `videoaulas`, ordem
didática dos fundamentos ao avançado: introdução a Node/Express, série CRUD em
6 partes (2020), Prisma com duas tabelas (2025), Prisma 7.10 (2026) e a série
NestJS + JWT em 3 partes (2026). Somam ≈ 10 horas.

Verificação: **16/16 vídeos respondem**, 16 URLs únicas, scripts sem problemas.
A disciplina saiu de 2 para **18 materiais reais**.

Duas divergências registradas e **não corrigidas** (a ementa não foi alterada,
coerente com a recusa da proposta 4): a ementa indica **PostgreSQL**, mas os
vídeos usam majoritariamente **MySQL** — só um vídeo de 6 min trata de Postgres;
e **NestJS não consta da ementa**, que fala de Express, embora sejam os três
vídeos mais recentes e completos.

### Proposta 10 — implementada em 26/11/2026

**Nova disciplina: Programação Web Back-End** (`id: "web-backend"`), a quinta do
portal. Todos os dados vieram do `Plano de Ensino Programação Web Back-End
Integrado 2024`: ementa, objetivo geral, programa dos 4 bimestres, avaliação
(30% + 60% + 10%) e bibliografia (CodeIgniter, Laravel, PEREIRA/Casa do Código).

Metadados escolhidos por mim e aprovados: `icon: "globe"`, `hue: 110`,
`semester: "Recorrente"`, `level: "Ensino Médio Integrado"`,
`workload: "148 horas"`. **`code` foi omitido** — o plano não traz código de
componente, e os códigos das outras disciplinas vêm do conteúdo de exemplo.

49 materiais: 46 videoaulas e 3 referências oficiais (CodeIgniter, Laravel,
manual do PHP em pt-BR). As videoaulas seguem os bimestres: 9 de PHP/MySQL,
13 de CodeIgniter, 15 de Laravel, 1 comparativo e **8 de Node.js reaproveitadas
de Desenvolvimento Backend** (opção (a): mesma URL em duas disciplinas, sem
duplicar recurso). Do conjunto de Node foram reutilizadas apenas as 8 aulas
fundamentais — introdução, mini-CRUD e a série CRUD —, deixando Prisma e NestJS
fora por serem avançadas demais para o Ensino Médio Integrado.

Verificação: **46/46 vídeos respondem**; 46 URLs únicas; contraste do matiz 110
auditado — `verificar-contraste.mjs` fecha com **"Tudo em WCAG AA"** nos agora 20
matizes; `verificar-links.mjs` sem problemas; 6 páginas renderizam.
`codeigniter.com` acusou 404 em HEAD mas responde **200 em GET** — o servidor
rejeita HEAD; o link está correto.

Observação: **não há videoaulas de MongoDB** no canal, embora o 4º bimestre do
plano o preveja.

### Propostas 11 e 12 — implementadas em 26/11/2026

**Proposta 11 — 12 repositórios em `backend`**, progressão de Express puro →
controllers → middlewares → Sequelize → Prisma → NestJS com JWT. Destaques:
`local_postgreSQL_prisma` é o único com **PostgreSQL**, o banco da ementa; e
`NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca` é o projeto da série de
videoaulas de NestJS da proposta 9 — as 4 tabelas (usuários, perfis, livros,
empréstimos) são exatamente as dos vídeos. Verificação: **12/12 respondem 200**.
A disciplina foi a 38 materiais, 30 reais.

**Proposta 12 — 13 repositórios em `web-backend`**, pelos bimestres do plano:
5 de PHP/MySQL, 4 de CodeIgniter 4, 4 de Laravel (um deles dockerizado).
Verificação: **13/13 respondem 200**. A disciplina foi a **62 materiais**
(46 videoaulas, 13 repositórios, 3 referências).

**Achado de segurança comunicado ao docente, sem ação de nossa parte:**
`LARAVEL_CRUD_2026_BASICO` tem o arquivo **`.env` versionado** no repositório
público, com `APP_KEY` preenchida. O conteúdo é de ambiente **local**
(`APP_ENV=local`, `127.0.0.1`, usuário `root`, senha vazia) — **não há credencial
de produção exposta** e o risco prático é baixo. Ainda assim: uma `APP_KEY`
pública permitiria forjar cookies e sessões caso a chave fosse reaproveitada em
produção, e como material didático o padrão ensina um antipadrão. A correção
cabe ao docente (remover do versionamento, manter só `.env.example`); nenhum
repositório foi alterado.

### Fontes externas — levantamento de 26/11/2026

**GitHub — `github.com/ewbriao1978`: 138 repositórios públicos.** Quase todos
didáticos, praticamente nenhum fork. Concentrações: React Native (~17),
Node/Express/Prisma/NestJS (~25), PHP/Laravel/CodeIgniter (~30), ReactJS (~8).
Há ainda `TADS-organizacao_de_computadores` e `YA_EWB_MSX_Emulator`.

Sobre READMEs — **correção de uma afirmação anterior deste relatório**: foi dito
que nenhum repositório tinha README, generalizando a partir de 6 amostras de
React Native. A medição completa mostra **61 dos 138 com README (44%)**. Ressalva
que mantém o ponto de pé: boa parte desses 61 é *boilerplate* do NestJS, do
CodeIgniter ou do Laravel, não texto do docente — `INF_Prog_WebBackend`, por
exemplo, traz apenas o título. READMEs próprios e úteis são poucos; o melhor é o
de `NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca`.

**YouTube — dois canais com o mesmo nome:**

- `@eduardowenzelbriao2052` — **canal principal, 121 vídeos**, 579 inscritos.
  Todo o acervo didático está aqui; nenhuma gameplay.
- `@eduardowenzelbriao938` — 1 vídeo ("Fortnite Gameplay"). **Descartado** por
  orientação do docente de ignorar gameplays.

Distribuição do canal principal por assunto:

| Assunto | Vídeos | Disciplina no site |
| --- | --- | --- |
| Organização de Computadores | ~17 | **existe** (`orgcomp`) |
| Sistemas Operacionais | ~12 | não cadastrada |
| Estruturas de Dados / Grafos / Árvores | ~10 | não cadastrada |
| Sistemas Embarcados / IoT / Arduino | ~10 | não cadastrada |
| Node/Express/Prisma/NestJS | ~17 | **existe** (`backend`) |
| PHP / Laravel / CodeIgniter | ~30 | não cadastrada |
| ReactJS (web) | ~4 | não cadastrada |
| Institucional ("MEPERG 2017") | 2 | não aplicável |

Nota de método: a sessão do navegador **não está autenticada** no YouTube
(`logged_in: 0`, sem cookie `SAPISID`); o canal foi lido por acesso público.
Com a tela bloqueada, `Page.captureScreenshot` expira — o compositor Wayland não
renderiza —, então toda a leitura foi feita por DOM e `fetch`, não por imagem.

### Proposta 13 — recusada e depois revertida em 26/11/2026

Página e repositório de **Engenharia de Prompt**, em `analise-sistemas`. O
docente pediu a inclusão, depois respondeu "não" e, ao conhecer a ementa oficial
do componente, mandou reverter — **os dois itens foram publicados**.

O que mudou a decisão: a ementa oficial do PPC prevê "**tópicos emergentes** na
análise de sistemas e negócios", unidade em que a engenharia de prompt se
encaixa com precisão. É o único material do acervo que corresponde a esta
disciplina.

Dependência externa registrada e **não resolvida**: a apresentação não está no
GitHub. O `index.html` apenas aponta para um artifact público do Claude
(`claude.ai/public/artifacts/…`). Se esse artifact for despublicado, o portal
passa a apontar para o vazio. O repositório tem só `README.md` e `index.html`.

Verificação: ambos respondem **200**. A disciplina passou a 12 materiais, 4 reais.

### Sistemas de Informação — material NÃO publicado (26/11/2026)

O docente aprovou trazer as 16 aulas da pasta `SI` para Tópicos em Análise de
Sistemas. A verificação de autoria feita antes de publicar mostrou que **o
material inteiro é da Prof. Cibele da Rosa Christ Sinoti**: 19 dos 23 PDFs
trazem o nome dela e o e-mail institucional `cibele.sinoti@riogrande.ifrs.edu.br`
**impressos no próprio slide**. Nada foi publicado.

Diferença relevante em relação à proposta 1: ali eram docentes de outras
instituições, material antigo, páginas de origem fora do ar. Aqui é uma **colega
ativa do mesmo campus**, identificável e contactável, com o nome visível em cada
página. A decisão de publicar depende de autorização dela.

Dois pontos adicionais registrados:

- A pasta contém **provas, avaliações e gabaritos** (`avaliação individual 1` e
  `2`, `exame_SI`). Mesmo que a autoria fosse do docente, publicar avaliações em
  site aberto compromete o reaproveitamento — não seriam propostas.
- `3_SI_capítulo 5.pdf` e `4_SI_Cap 6.pdf` **não têm texto extraível**: são
  digitalizações, quase certamente capítulos de livro de terceiros.

**Lacuna que permanece:** não existe no acervo **nenhum** arquivo de UML,
requisitos, casos de uso ou diagramas de classe — os temas da ementa publicada
de Tópicos em Análise de Sistemas. A disciplina segue sem lastro documental.

### AVA IFRS — análise de 26/11/2026

Acesso por sessão já autenticada no navegador (`ava.riogrande.ifrs.edu.br`,
Moodle, usuário Eduardo Wenzel Brião). Leitura apenas: **nada foi baixado,
alterado ou publicado no AVA**. A listagem de cursos e o conteúdo de cada um
foram obtidos pelo web service interno do Moodle e pelo HTML das páginas.

**8 cursos, ~736 atividades no total:**

| Curso | id | Seções | Ativid. | Arquivos | URLs | Tarefas | No portal? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PROGRAMAÇÃO WEB - BACK-END | 10978 | 29 | **193** | 28 | 96 | 38 | **sim** (`web-backend`) |
| BANCO DE DADOS - C1 | 10963 | 31 | **151** | 49 | 31 | 41 | não |
| DESENVOLVIMENTO DE SISTEMAS I | 2741 | 26 | **150** | 23 | 72 | 26 | não |
| SISTEMAS OPERACIONAIS | 10928 | 13 | 69 | 27 | 18 | 3 | não |
| ORGANIZAÇÃO DE COMPUTADORES (TADSII) | 10923 | 18 | 68 | 22 | 22 | 8 | **sim** (`orgcomp`) |
| ORGANIZAÇÃO DE COMPUTADORES (TADS) | 5783 | 16 | 52 | 18 | 19 | 3 | **sim** (mesma) |
| DISPOSITIVOS EMBARCADOS | 6838 | 12 | 29 | 7 | 16 | 2 | não |
| PROGRAMAÇÃO MÓVEL | 10967 | 8 | 24 | 1 | 10 | 9 | **sim** (`mobile`) |

**Achado estrutural.** Duas das cinco disciplinas do portal **não existem no
AVA**: `backend` ("Desenvolvimento Backend") e `analise-sistemas` ("Tópicos em
Análise de Sistemas"). Ambas vieram do conteúdo de exemplo original do projeto.
Isso explica por que não há material de UML/requisitos no acervo: **a disciplina
nunca existiu**. E o `backend` real do docente é a "PROGRAMAÇÃO WEB - BACK-END",
que vai de PHP a Node — ou seja, o conteúdo de Node publicado em `backend` e o
de PHP/Laravel publicado em `web-backend` pertencem, no AVA, **ao mesmo curso**.

**Quatro disciplinas reais sem lugar no portal:** Banco de Dados (151
atividades), Desenvolvimento de Sistemas I (150), Sistemas Operacionais (69) e
Dispositivos Embarcados (29). As duas últimas têm forte correspondência com o
canal do YouTube (~12 vídeos de SO, ~10 de Embarcados) e com o acervo local.

### Proposta 14 — implementada em 26/11/2026 (ementas oficiais do PPC)

Fonte: **PPC do Curso Superior de Tecnologia em Análise e Desenvolvimento de
Sistemas**, IFRS Campus Rio Grande (88 páginas), obtido em
`ifrs.edu.br/riogrande/cursos/superiores/tads/`. O site bloqueia `curl` por
proteção anti-bot; o acesso foi feito pelo navegador.

**A disciplina `backend` foi renomeada** para **Desenvolvimento de Aplicativos
Web II**, com ementa, objetivo, carga e bibliografia oficiais: 5º semestre, 66h
(80 horas-aula), 4 aulas semanais, pré-requisitos *Aplicativos Web I* e
*Princípios e Padrões de Projeto*, área de formação *Desenvolvimento de
Aplicativos*. Bibliografia inclui **Powers, *Aprendendo Node*** e **Brown,
*Programação web com Node e Express*** — o que confirma que o conteúdo de
Node/Express/Prisma publicado ali pertence a esta disciplina, e **não** à
"Programação Web Back-End" do Ensino Médio Integrado. Opção escolhida pelo
docente: renomear, não fundir. O `id` segue `backend` (interno, não quebra links).

**As 8 videoaulas de Node que estavam duplicadas** foram removidas de
Aplicativos Web II e mantidas em Programação Web Back-End, onde atendem ao 4º
bimestre do plano. Critério: as 8 são introdutórias (Express básico e CRUD com
Handlebars/MySQL, 2020) e Aplicativos Web II é componente avançado, com
pré-requisitos; ali ficam Prisma, NestJS e arquitetura. **Duplicatas restantes
entre as duas: 0.**

**A ementa de Tópicos em Análise de Sistemas foi substituída pela oficial.** A
anterior (requisitos, UML, diagramas de classe, arquitetura) vinha inteira do
conteúdo de exemplo e **não correspondia ao componente real**. A oficial: 6º
semestre, 33h (40 horas-aula), pré-requisito *Qualidade de Software*, ementa de
**sistemas de apoio à decisão, business intelligence, verificação e validação,
testes automatizados e tópicos emergentes**. Bibliografia: Koscianski & Soares,
Pressman, Sommerville, Prikladnicki.

Observação de nomenclatura: o componente chama-se "Tópicos em Análise de
Sistemas", **sem "Avançados"** — o nome já usado no portal estava correto.

**Pendência criada por esta mudança:** os 8 materiais demonstrativos de
`analise-sistemas` tratam de UML, requisitos e ADR — agora explicitamente
desalinhados da ementa oficial. Não foram removidos (nenhuma autorização para
isso). O mesmo vale para a engenharia de prompt, recusada antes de conhecermos a
ementa: ela se encaixa em "tópicos emergentes na análise de sistemas e negócios".

Verificação: `verificar-links.mjs` sem problemas; 6 páginas renderizam;
contraste em WCAG AA.

### Proposta 15 — implementada em 26/11/2026 (metadados de OC)

**Organização de Computadores** alinhada ao PPC. Constatação relevante: a
**ementa já estava correta** — objetivo, ementa e bibliografia conferiam palavra
por palavra com o PPC. O que estava errado eram os metadados e uma **inversão de
campos**: o `description` trazia o *objetivo* e o `objectives` trazia a *ementa*,
ao contrário do padrão adotado nas demais disciplinas.

Corrigido: `level` "Graduação" → "Graduação — TADS"; `semester` "Recorrente" →
"2º semestre"; `workload` "2h semanais" → "33h"; `code: "ORG-201"` (fictício,
herdado do conteúdo de exemplo) **removido**; `description` convertido de array
para string, como nas outras disciplinas.

Corrigidos também três defeitos de concatenação que apareciam no site:
"primeiro bimestre**A**presentação", "computadores**5**.ed" e "xii,**4**49 p" —
faltavam espaços entre os trechos concatenados. Acrescentados pré-requisito
(Fundamentos da Computação), área de formação e carga em horas-aula.

**As unidades não foram tocadas** (Aurora/Luna na U3, MIPS na U4), nem o critério
de avaliação: o docente recusou essa alteração na proposta 4 e a decisão vale.

**Programação Móvel e Programação Web Back-End** — alinhadas ao **PPC do Curso
Técnico Integrado em Informática para Internet (2024)**, 112 páginas, obtido em
`ifrs.edu.br/riogrande/cursos/integrados/informatica-para-internet/`. Foi a
fonte que faltava: o PPC do TADS não cobre essas duas, por serem do Integrado.

*Programação Móvel* — renomeada (era "Desenvolvimento Mobile"): 4º ano, 100
horas-relógio / 120 horas-aula. Objetivo e ementa oficiais; a ementa prevê
"utilização de gestos e sensores", "acesso a serviços web" e "empacotamento e
implantação", o que **confirma a pertinência dos repositórios da proposta 7**
(acelerômetro, câmera, geolocalização, consumo de API). Bibliografia oficial:
Lecheta, Lopes, Stark, Neil.

*Programação Web Back-End* — 3º ano, 166 horas-relógio / 200 horas-aula.
Objetivo e ementa oficiais (arquitetura da web, HTTP, servidor, arquitetura em
camadas, frameworks, integração com bancos via APIs); bibliografia oficial
(Dall'Oglio, Davis & Phillips, Mitchell, Gabardo).

**Divergência registrada:** o plano de ensino de 2024 informa **148 horas**, o
PPC informa **166 horas-relógio**. Prevaleceu o PPC por ser o documento
curricular; o programa dos quatro bimestres e os critérios de avaliação seguem
vindo do plano de ensino, que é a execução real.

Em todas as cinco disciplinas, os campos `code` fictícios (`ORG-201`, `BKD-204`,
`MOB-305`, `TAS-410`), herdados do conteúdo de exemplo, foram **removidos** —
nenhum deles existe nos documentos oficiais.

**Erro do próprio PPC, não reproduzido:** a bibliografia complementar de
Programação Móvel lista "WATSON; BERRY. *DNA: o segredo da vida*", referência de
biologia evidentemente deslocada. Foi omitida.

### Funcionalidade nova: `enabled: false` — "Em breve" (26/11/2026)

A pedido do docente: um estado para **anunciar material que ainda não foi
postado**, visível na página mas sem link. Distinto do `demo`, que já existia.

| Campo | Selo | Significado |
| --- | --- | --- |
| `demo: true` | Demonstrativo | Exemplo de estrutura; não existe como arquivo |
| `enabled: false` | **Em breve** | Material real, anunciado, ainda não postado |
| (ausente) ou `enabled: true` | — | Publicado e clicável |

Para publicar depois, basta preencher a `url` e remover a linha `enabled`.

Implementação, seguindo o padrão já usado pelo `demo`:

- `core/taxonomy.js` — duas funções exportadas, `isPending()` e
  `pendingBadge()`, que centralizam a regra num lugar só;
- `components/resource-list.js` — usa o predicado comum; item pendente não vira
  link e recebe a classe `resource--pending`;
- `components/search-box.js` e `core/search.js` — o campo é propagado para o
  índice e a sugestão de busca leva à página da disciplina, **sem link quebrado**;
- `css/components.css` — selo `.badge--soon` (matiz 250, distinta da 75 do
  demo) e esmaecimento do título pendente;
- `tools/verificar-links.mjs` — passou a reconhecer o novo estado, para não
  exigir destino de item sem link;
- `data/disciplines.js` — documentação dos dois estados no cabeçalho do arquivo.

Verificação por caso: publicado → com link, sem selo; `enabled: false` → sem
link, selo "Em breve"; `enabled: true` → com link; `demo: true` → selo
"Demonstrativo"; `demo` + `enabled: false` → prevalece "Demonstrativo".
Conferido no navegador e na busca (a sugestão aponta para
`disciplina.html?d=orgcomp#slides`). Scripts e contraste seguem passando.

Exemplo criado: **"Apresentação da disciplina"** em Organização de Computadores.

### Correção: Aplicativos Web I, não II (26/11/2026)

O docente informou que ministra **Desenvolvimento de Aplicativos Web I**. A
disciplina `backend` foi corrigida com a ementa oficial do PPC: 4º semestre, 66h
(80 horas-aula), pré-requisitos Design de Interação, Programação Orientada a
Objetos e Implementação e Operação de Bancos de Dados. Ementa: arquitetura da
web, protocolo HTTP e servidor, linguagem de script no servidor, dados de
sessão, integração com SGBDs e noções de web frameworks. Bibliografia: Sklar,
Dall'Oglio, Powers e Saraiva.

Observação: a bibliografia de Web I inclui **PHP e Node** — coerente com o
material publicado na disciplina.

### Substituição de todo o conteúdo demonstrativo (26/11/2026)

A pedido do docente, os **38 itens demonstrativos** foram substituídos por
material didático autoral. **Restam zero** no portal.

**Critério que norteou a criação:** os títulos dos demos foram ignorados quando
não correspondiam à disciplina. Os 8 de Organização de Computadores falavam de
Python, listas e dicionários; os 8 de Tópicos em Análise de Sistemas, de UML e
requisitos — tema que a ementa oficial não contempla. O material foi criado
segundo a **ementa real** de cada componente.

**Formato: HTML, não Markdown.** Markdown abre como texto cru no navegador. Em
HTML o aluno lê formatado, imprime (há CSS de impressão: o gabarito recolhe) e
usa offline. Três arquivos compartilhados evitam duplicação:
`docs/material.css`, `docs/slides.css` e `docs/slides.js`.

| Disciplina | Materiais criados |
| --- | --- |
| Organização de Computadores | Apostila de representação de dados; guia de assembly Neander; slides de sistemas de numeração; traço de execução; lista de 10 exercícios; trabalho prático com rubrica |
| Aplicativos Web I | Roteiro do projeto em 3 entregas; checklist de revisão; slides de middlewares; exemplo Prisma; laboratório de autenticação |
| Programação Móvel | Guia de ambiente Expo; slides de componentes; slides de navegação; exemplo de consumo de API; atividade com rubrica |
| Tópicos em Análise de Sistemas | Guia de V&V; estudo de caso de BI; slides de apoio à decisão; slides de testes; exemplo de suíte de testes; atividade com rubrica |
| Biblioteca técnica | Laboratório de Git; guia de Docker; folha de comandos Linux; 12 exercícios de SQL; diretriz de uso de IA; configuração do editor |

**O que não pôde ser criado** — exigiria publicar no GitHub ou gravar vídeo:
4 playlists e 1 repositório. Ficaram com `enabled: false` ("Em breve"), que é o
caso de uso exato do campo. Dois demos de repositório foram substituídos por
**repositórios reais** do docente (`TADS-organizacao_de_computadores`,
`financeres-docker`, `aula0-express`, `cartApp_com_AsynStorage`), verificados
com 200.

Reúso em vez de duplicação: o exemplo de Prisma da biblioteca técnica aponta
para o material de Aplicativos Web I, em vez de um segundo arquivo.

Verificação: **44/44 materiais respondem 200**; os três arquivos compartilhados
também; `verificar-links.mjs` e `verificar-paginas.mjs` sem problemas; contraste
em WCAG AA. Portal com **205 itens: 199 publicados, 6 "Em breve", 0
demonstrativos**.

### UX: adaptação de tela e controle de fonte (26/11/2026)

**Botão de tamanho do texto**, a pedido do docente. Quatro níveis — Normal,
Médio, Grande, Maior (100%, 115%, 130%, 150%) — percorridos a cada clique, com
a escolha salva em `localStorage`.

Implementação: `assets/js/core/escala.js` ajusta o `font-size` do elemento raiz.
Como toda a tipografia do portal usa `rem`, texto e espaçamentos crescem juntos
— ao contrário do zoom do navegador, que amplia imagens e reduz a área útil.
O valor é aplicado em `boot()`, antes de montar o layout, para a página não
saltar de tamanho. Multiplica-se o tamanho base em vez de fixar pixels, para
não desfazer uma configuração de acessibilidade já feita pelo usuário no
sistema. Em telas abaixo de 420px o rótulo fica apenas para leitores de tela.

Foi preciso acrescentar o ícone `a-large-small` a `core/icons.js` e registrar os
dois ids novos em `tools/dom-simulado.mjs` — sem isso o `verificar-paginas.mjs`
passou a acusar as 6 páginas (falso positivo, corrigido).

**Adaptação por classe de tela**, em `layout.css`: tablets em retrato (768–1024)
e paisagem (1025–1280) com container proporcional; **telas grandes (≥1600) e TV
(≥1920)** com container e tipografia maiores — numa TV o limite não é a largura,
é a distância de leitura; telas baixas e largas com cabeçalho mais compacto;
celulares ≤360px com espaçamento reduzido; e `pointer: coarse` garantindo alvos
de 44px em qualquer aparelho de toque.

Verificação em iframes de largura controlada, de 320px a 2560px:
**zero rolagem horizontal nas 8 classes de tela**. As 8 media queries novas
foram confirmadas no CSSOM do navegador.

### Restrições dadas pelo docente

- **Cesar: não incluir nada.** (Observação de contexto: não há nenhum arquivo de
  Cesar no acervo local, embora a arquitetura conste do plano de ensino oficial.)
- Simuladores `WRamses.exe` e `Daedalus.exe` (binários Windows) e os programas
  `.rad`/`.mem` de exemplo seguem fora de qualquer proposta.

### Pendências conhecidas (não corrigidas, aguardando decisão)

1. Os 8 materiais demonstrativos de `orgcomp` tratam de Python e lógica de
   programação, sem relação com a ementa.
2. `data/site.js` segue com todos os links institucionais e profissionais em
   `demo: true` (GitHub, LinkedIn, canal de videoaulas, e-mail).
3. `docs/SO` existe, mas Sistemas Operacionais não é disciplina cadastrada; há
   planos de ensino de SO (2023 e 2024) no acervo.
