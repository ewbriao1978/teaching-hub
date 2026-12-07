# Banco de questões — Desenvolvimento de Aplicativos Web I

**Curso:** Tecnologia em Análise e Desenvolvimento de Sistemas (TADS) — 4º semestre · 66h
**Componente:** Desenvolvimento de Aplicativos Web I
**Formato:** questões objetivas estilo ENEM — texto-base contextualizado, 5 alternativas, **uma única correta**
**Questões:** 25 (9 fáceis · 10 médias · 6 difíceis)
**Elaborado em:** 06/12/2026

---

## Como usar este banco

- Todo trecho de código vem de **repositórios reais da disciplina** (coluna *Fonte* do
  mapa abaixo). O aluno que estudou os exemplos de aula reconhece o código.
- O **gabarito comentado** está na seção final, com a justificativa da alternativa
  correta **e o motivo de erro de cada distrator** — use na devolutiva da prova.
- Para montar uma prova de 10 questões, sugere-se **4 fáceis + 4 médias + 2 difíceis**,
  cobrindo as quatro unidades da ementa.
- Os trechos foram levemente normalizados (indentação, remoção de comentários longos)
  sem alterar o comportamento do código original.

### Mapa de questões

| # | Tema | Unidade da ementa | Nível | Fonte |
| --- | --- | --- | --- | --- |
| 1 | Métodos HTTP e semântica | Arquitetura da web e servidor | Fácil | `aula0-express` |
| 2 | Códigos de status 2xx | Arquitetura da web e servidor | Fácil | `aulaPrisma_0_2025_com_readme` |
| 3 | Rota e `res.json()` | Script no servidor | Fácil | `aula0-express` |
| 4 | CommonJS × ESM | Script no servidor | Fácil | `aula0-express` / `API_Database_Mongo` |
| 5 | Organização em camadas | Noções de web frameworks | Fácil | `aulaPrisma_0_2025_com_readme` |
| 6 | Segredos em `.env` | Sessão e integração com dados | Fácil | `api-auth-mvp-jwt` |
| 7 | Hash de senha | Sessão e integração com dados | Fácil | `Aula1SemBancoDeDadosNodeINTEGRADO2026` |
| 8 | Schema Prisma | Noções de web frameworks | Fácil | `aulaPrisma_0_2025_com_readme` |
| 9 | Modelo de execução do Node | Script no servidor | Fácil | — |
| 10 | `express.json()` e `req.body` | Script no servidor | Média | `aulaPrisma_0_2025_com_readme` |
| 11 | Ordem de middlewares e `next()` | Noções de web frameworks | Média | `Aula-middleware-controller` |
| 12 | CORS | Arquitetura da web e servidor | Média | `aulaPrisma_0_2025_com_readme` |
| 13 | `migrate dev` × `generate` × `db push` | Noções de web frameworks | Média | `aulaPrisma_0_2025_com_readme` |
| 14 | `findUnique` × `findFirst` × `findMany` | Noções de web frameworks | Média | `aulaPrisma_0_2025_com_readme` |
| 15 | `req.params` e conversão de tipo | Script no servidor | Média | `aulaPrisma_0_2025_com_readme` |
| 16 | 400 × 404 × 500 | Arquitetura da web e servidor | Média | `aulaPrisma_0_2025_com_readme` |
| 17 | Esquema `Bearer` | Sessão e integração com dados | Média | `api-auth-mvp-jwt` |
| 18 | `express-session` | Sessão e integração com dados | Média | `Aula-middleware-controller` |
| 19 | `ParseIntPipe` e parâmetros no NestJS | Noções de web frameworks | Média | `NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca` |
| 20 | Ponto de montagem do `Router` | Script no servidor | Difícil | `aulaPrisma_0_2025_com_readme` |
| 21 | Validação e valores *falsy* | Script no servidor | Difícil | `aulaPrisma_0_2025_com_readme` |
| 22 | Conteúdo e segurança do JWT | Sessão e integração com dados | Difícil | `api-auth-mvp-jwt` |
| 23 | 401 × 403 | Sessão e integração com dados | Difícil | `api-auth-mvp-jwt` |
| 24 | Sessão × JWT | Sessão e integração com dados | Difícil | `api-auth-mvp-jwt` / `Aula-middleware-controller` |
| 25 | `ValidationPipe` com `whitelist` | Noções de web frameworks | Difícil | `NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca` |

---

## Questões

### Questão 1 — Métodos HTTP e semântica

**Nível:** Fácil · **Fonte:** `aula0-express`

No primeiro servidor da disciplina, uma equipe precisa publicar a API de funcionários.
O analista responsável escreveu o seguinte rascunho da documentação:

> "A rota que **devolve a lista** de funcionários deve usar um método que não altera o
> estado do servidor e pode ser repetido à vontade sem efeito colateral. A rota que
> **cadastra** um funcionário novo deve usar um método que cria um recurso a cada
> chamada."

Considerando a semântica definida pelo protocolo HTTP, os métodos que atendem,
respectivamente, à listagem e ao cadastro são:

A) `GET` e `POST`
B) `POST` e `GET`
C) `PUT` e `PATCH`
D) `GET` e `PUT`
E) `HEAD` e `DELETE`

---

### Questão 2 — Códigos de status 2xx

**Nível:** Fácil · **Fonte:** `aulaPrisma_0_2025_com_readme`

Observe o trecho do controlador de funcionários usado em aula:

```js
async cadastrarFuncionario(req, res) {
  const { nome, email, salario } = req.body;
  const novoFuncionario = await prisma.funcionarios.create({
    data: { nome, email, salario: parseFloat(salario) },
  });
  res.status(201).json(novoFuncionario);
}
```

Um colega sugere trocar `201` por `200`, alegando que "o resultado é o mesmo, porque
os dois são códigos de sucesso". Sobre essa sugestão, é correto afirmar que:

A) a troca é indiferente, pois o navegador trata 200 e 201 exatamente da mesma forma.
B) o código `200` é obrigatório em respostas que contenham corpo JSON, e `201` só pode ser usado em respostas vazias.
C) o código `201` deve ser mantido, porque informa especificamente que um novo recurso foi criado, o que é a semântica da operação de cadastro.
D) o código `201` indica que a requisição foi aceita, mas o processamento ainda não terminou, o que não corresponde ao caso.
E) a troca é necessária, pois `201` pertence à família de erros do cliente.

---

### Questão 3 — Rota e `res.json()`

**Nível:** Fácil · **Fonte:** `aula0-express`

O primeiro servidor Express da disciplina é este:

```js
const express = require('express');
const app = express();
const PORT = 3000;

app.get('/produtos', (req, res) => {
  const produtos = [
    { id: 1, nome: 'Iphone', preco: 8000.00 },
    { id: 2, nome: 'Nintendo Switch 2', preco: 4500.00 },
    { id: 3, nome: 'Cassio Watch', preco: 500.00 }
  ];
  res.json(produtos);
});

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
```

Ao acessar `http://localhost:3000/produtos` pelo navegador, o resultado é:

A) um erro 404, porque falta declarar a rota `/` antes de `/produtos`.
B) uma página HTML com uma tabela de três produtos.
C) um erro de execução, porque `res.json()` só aceita objetos, não arrays.
D) a mensagem `Servidor rodando na porta 3000`, que é o retorno do `app.listen`.
E) o array dos três produtos serializado em JSON, com o cabeçalho `Content-Type: application/json`.

---

### Questão 4 — CommonJS × ESM

**Nível:** Fácil · **Fonte:** `aula0-express` / `API_Database_Mongo`

Dois projetos da disciplina carregam o Express de maneiras diferentes:

```js
// Projeto A
const express = require('express');

// Projeto B
import express from 'express';
```

O Projeto B foi copiado para dentro do Projeto A e passou a falhar com
`SyntaxError: Cannot use import statement outside a module`.
A providência correta para que a sintaxe do Projeto B funcione é:

A) instalar o Express novamente com `npm install express --save`.
B) declarar `"type": "module"` no `package.json` do projeto (ou usar a extensão `.mjs`).
C) renomear o arquivo para `.html`, pois `import` é sintaxe de navegador.
D) executar o arquivo com `node --no-warnings`, que habilita a sintaxe moderna.
E) nenhuma, pois as duas sintaxes são equivalentes e intercambiáveis em qualquer arquivo.

---

### Questão 5 — Organização em camadas

**Nível:** Fácil · **Fonte:** `aulaPrisma_0_2025_com_readme`

O projeto da aula de Prisma está organizado assim:

```
app.js
server.js
routes/FuncionariosRoutes.js
controllers/FuncionariosController.js
prisma/schema.prisma
```

Com base na separação de responsabilidades adotada na disciplina, o arquivo
`routes/FuncionariosRoutes.js` tem como função principal:

A) executar as consultas ao banco de dados e tratar os erros do SGBD.
B) gerar o HTML devolvido ao navegador a partir dos dados consultados.
C) definir as tabelas e os tipos de dados do banco de dados.
D) associar cada caminho e método HTTP à função do controlador que deve atendê-lo.
E) iniciar o servidor e escolher a porta de escuta da aplicação.

---

### Questão 6 — Segredos em `.env`

**Nível:** Fácil · **Fonte:** `api-auth-mvp-jwt`

No MVP de autenticação usado em aula, a chave de assinatura do token está escrita
diretamente no código-fonte:

```js
const SECRET = "segredo_super_mvp";
```

O código foi enviado para um repositório público no GitHub. A principal consequência
desse procedimento e a correção adequada são:

A) qualquer pessoa com acesso ao repositório pode assinar tokens válidos; a chave deve sair do código para uma variável de ambiente, em arquivo `.env` listado no `.gitignore`.
B) o efeito é sobre a validade do token, que passa a expirar mais rápido do que o configurado; a correção é aumentar o valor de `expiresIn` na chamada de `jwt.sign`.
C) não há consequência de segurança, pois a chave está declarada em uma constante `const` e o próprio JavaScript impede sua leitura em tempo de execução; nenhuma correção é necessária.
D) o servidor deixa de aceitar requisições HTTPS, porque a chave de assinatura do token é a mesma usada no handshake TLS; a correção é instalar um certificado válido no servidor.
E) a consequência é apenas de desempenho: chaves curtas obrigam a biblioteca a repetir o cálculo da assinatura, o que torna a verificação de cada requisição mais lenta.

---

### Questão 7 — Hash de senha

**Nível:** Fácil · **Fonte:** `Aula1SemBancoDeDadosNodeINTEGRADO2026`

Na aula sobre cadastro de usuários sem banco de dados, a senha recebida no corpo da
requisição não é guardada como o usuário a digitou: ela passa antes por uma função de
*hash* (no projeto, com a biblioteca `bcrypt`).

A razão técnica central para essa prática é:

A) reduzir o tamanho do dado armazenado, economizando espaço no banco.
B) permitir que o servidor recupere e envie a senha por e-mail quando o usuário a esquecer.
C) impedir que alguém com acesso ao armazenamento descubra as senhas originais, já que o hash é uma transformação de mão única.
D) acelerar a comparação de senhas no momento do login.
E) criptografar o tráfego entre o navegador e o servidor, substituindo o HTTPS.

---

### Questão 8 — Schema Prisma

**Nível:** Fácil · **Fonte:** `aulaPrisma_0_2025_com_readme`

Considere o modelo declarado no `schema.prisma` da disciplina:

```prisma
model Funcionarios {
  id      Int    @id @default(autoincrement())
  nome    String
  email   String @unique
  salario Float
}
```

Sobre esse modelo, é correto afirmar que:

A) o campo `nome` aceita valor nulo, porque não recebeu nenhum atributo que o torne obrigatório no modelo.
B) o atributo `@unique` aplicado ao `email` cria uma chave primária composta pelos campos `id` e `email` em conjunto.
C) o campo `id` precisa ser informado no corpo da requisição de cadastro, já que o modelo não define nenhum valor inicial para ele.
D) o tipo `Float` cria uma coluna de texto no banco, pois o Prisma não possui tipo próprio para números decimais.
E) o campo `email` não admite valores repetidos na tabela, e o `id` é a chave primária gerada automaticamente pelo banco.

---

### Questão 9 — Modelo de execução do Node

**Nível:** Fácil

Durante a aula sobre o funcionamento do servidor, o professor afirma que o Node.js
atende muitas requisições simultâneas **sem criar uma thread por requisição**.

O mecanismo que explica esse comportamento é:

A) a criação automática, pelo runtime, de um processo filho dedicado a cada conexão aberta, descartado tão logo a resposta correspondente seja enviada ao cliente.
B) o uso obrigatório de um servidor web externo à frente da aplicação, como o Apache, ao qual cabe distribuir as conexões e realizar de fato o processamento paralelo.
C) a compilação prévia de todo o código JavaScript para código de máquina antes da execução, o que torna cada requisição rápida o suficiente para dispensar qualquer concorrência.
D) um laço de eventos (*event loop*) de thread única, que despacha operações de entrada e saída de forma assíncrona e processa os retornos por meio de callbacks, promessas e `async/await`.
E) a execução de cada rota declarada em uma thread do sistema operacional que o Express reserva na inicialização, mantendo-a dedicada àquele caminho enquanto o servidor estiver no ar.

---

### Questão 10 — `express.json()` e `req.body`

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

Um aluno removeu uma linha do `server.js` do projeto de funcionários, que ficou assim:

```js
const express = require('express');
const cors = require('cors');
const funcRoutes = require('./routes/FuncionariosRoutes');

const app = express();
app.use(cors());
app.use(funcRoutes);

app.listen(3000);
```

Em seguida, enviou um `POST /cadastrar` com corpo JSON válido pelo Thunder Client e
recebeu `500` com a mensagem de erro no console. O motivo mais provável é:

A) a ausência do `app.use(express.json())`, de modo que `req.body` fica `undefined` e a desestruturação do corpo não encontra os campos.
B) a ausência de `app.use(cors())` na aplicação, middleware obrigatório para qualquer requisição do tipo `POST`, independentemente da origem de onde ela parte.
C) a falta de uma função de callback no `app.listen`, que é o ponto em que o Express habilita a leitura do corpo das requisições recebidas.
D) o uso de `app.use(funcRoutes)` em vez de registrar cada rota com `app.get` e `app.post`, pois `app.use` bloqueia os métodos de escrita do roteador.
E) a ordem das importações no início do arquivo, que precisa declarar o módulo de rotas antes do módulo `express` para que o roteador seja reconhecido.

---

### Questão 11 — Ordem de middlewares e `next()`

**Nível:** Média · **Fonte:** `Aula-middleware-controller`

No CRUD de livros com Handlebars, o servidor registra um middleware próprio antes das
rotas da aplicação:

```js
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg   = req.flash("error_msg");
  res.locals.errors      = req.session.errors;
  next();
});

app.use(appRoutes);
```

Um aluno comentou a linha `next()` e a aplicação passou a "travar": o navegador fica
carregando e nenhuma página é exibida. A explicação correta é:

A) a chamada de `next()` é o que envia a resposta ao cliente; sem ela, o Express conclui o ciclo sem nada para devolver ao navegador.
B) sem `next()`, o middleware não transfere o controle para o próximo da cadeia; a requisição nunca chega às rotas e fica sem resposta até o tempo limite.
C) a chamada de `next()` reinicia o servidor ao final de cada requisição e, sem ela, a porta 3000 permanece ocupada pela conexão anterior.
D) o erro tem origem no Handlebars, que exige a chamada de `next()` no middleware anterior para compilar os templates da pasta `views`.
E) a chamada de `next()` é opcional nesse contexto, e o travamento decorre da ausência de `app.use(express.static())` na configuração da aplicação.

---

### Questão 12 — CORS

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

A API de funcionários roda em `http://localhost:3000` e o front-end, em
`http://localhost:5173`. Ao abrir a tela de listagem, o navegador exibe no console:
*"blocked by CORS policy"*. Chamando a mesma URL pelo Thunder Client, a resposta vem
normalmente, com status `200`.

A interpretação correta e a solução aplicada no projeto são:

A) a API está no ar apenas para clientes HTTP de linha de comando e caiu para o navegador; a solução é reiniciar o servidor Node e recarregar a página do front-end.
B) o erro é do front-end, que está usando `axios` quando essa requisição precisaria ser feita com a API `fetch` nativa do navegador, única capaz de ler respostas de outra porta.
C) a porta `5173` está bloqueada pelo firewall da máquina e por isso a resposta não chega ao front-end; a solução é liberar essa porta nas regras do sistema operacional.
D) o problema está no método HTTP empregado, pois requisições `GET` entre portas distintas não são permitidas; a solução é trocar as chamadas de listagem por `POST`.
E) a restrição é imposta pelo navegador a requisições entre origens diferentes; o servidor precisa autorizar a origem por meio dos cabeçalhos CORS, o que no projeto é feito com `app.use(cors())`.

---

### Questão 13 — `migrate dev` × `generate` × `db push`

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

Um aluno acrescentou o campo `cargo String` ao modelo `Funcionarios` no
`schema.prisma`, salvou o arquivo e reiniciou o servidor. Ao chamar
`prisma.funcionarios.create()` com o novo campo, recebeu erro informando que a
propriedade `cargo` não existe.

O comando que resolve o problema **gerando um arquivo de migração versionado**,
aplicando a alteração ao banco e atualizando o cliente é:

A) `npx prisma generate`
B) `npx prisma studio`
C) `npm install @prisma/client`
D) `npx prisma migrate dev --name add_cargo`
E) `npx prisma validate`

---

### Questão 14 — `findUnique` × `findFirst` × `findMany`

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

No controlador de funcionários, a busca por identificador usa:

```js
const funcionario = await prisma.funcionarios.findUnique({
  where: { id: parseInt(id) },
});
```

Pediu-se uma nova rota que busque **o primeiro funcionário cujo salário seja maior que
5000**. Considerando que `salario` não é um campo único, o método adequado é:

A) `findUnique`, informando `where: { salario: { gt: 5000 } }`.
B) `findMany`, porque é o único método que aceita operadores de comparação.
C) `findFirst`, porque aceita qualquer filtro e devolve o primeiro registro correspondente.
D) `create`, porque o Prisma não oferece consultas com comparação numérica.
E) `findUniqueOrThrow`, porque lança exceção quando há mais de um resultado.

---

### Questão 15 — `req.params` e conversão de tipo

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

Observe a rota e o controlador correspondentes:

```js
router.get('/mostrar/:id', funcionariosController.mostrarFuncionario);

// controller
const { id } = req.params;
const funcionario = await prisma.funcionarios.findUnique({
  where: { id: parseInt(id) },
});
```

A razão pela qual `parseInt(id)` é necessário é:

A) os valores de `req.params` chegam sempre como *string*, e o campo `id` do modelo é `Int`; sem a conversão, o tipo não corresponde ao esperado pelo cliente Prisma.
B) a chamada de `parseInt` protege a aplicação contra injeção de SQL, por validar o parâmetro recebido na URL antes de ele ser incorporado à consulta.
C) o cliente Prisma exige que todo valor usado em `where` seja passado como texto, e é `parseInt` que faz a conversão do parâmetro para esse formato esperado.
D) sem a conversão, o Express não consegue associar a URL recebida ao padrão `/mostrar/:id` e a requisição nem chega a ser encaminhada ao controlador.
E) a conversão é apenas um hábito de estilo adotado no projeto, sem qualquer efeito sobre o resultado da consulta executada pelo Prisma.

---

### Questão 16 — 400 × 404 × 500

**Nível:** Média · **Fonte:** `aulaPrisma_0_2025_com_readme`

O controlador de funcionários usa três códigos de erro distintos:

```js
if (!id) {
  return res.status(400).json({ error: 'ID do funcionário é obrigatório' });
}
const funcionario = await prisma.funcionarios.findUnique({ where: { id: parseInt(id) } });
if (!funcionario) {
  return res.status(404).json({ error: 'Funcionário não encontrado' });
}
// ...
catch (error) {
  res.status(500).json({ error: 'Erro ao buscar funcionário' });
}
```

A associação correta entre código e situação é:

A) 400 para falha interna, 404 para dado mal formado e 500 para recurso ausente.
B) 400, 404 e 500 são equivalentes e a escolha é apenas estética.
C) 400 e 404 indicam erros do servidor; 500 indica erro do cliente.
D) 400 para recurso ausente, 404 para falta de autenticação e 500 para excesso de requisições.
E) 400 para requisição mal formada pelo cliente, 404 para recurso inexistente e 500 para falha não prevista no servidor.

---

### Questão 17 — Esquema `Bearer`

**Nível:** Média · **Fonte:** `api-auth-mvp-jwt`

O middleware de autenticação da aula extrai o token assim:

```js
const authHeader = req.headers["authorization"];
if (!authHeader) {
  return res.status(401).json({ message: "Token não fornecido" });
}
const token = authHeader.split(" ")[1];
```

Um aluno testou a rota protegida enviando o cabeçalho
`Authorization: eyJhbGciOiJIUzI1NiIs...` (apenas o token, sem prefixo) e recebeu erro,
mesmo com um token recém-gerado e válido. A causa é:

A) tokens JWT não podem ser transportados em cabeçalhos de requisição por limite de tamanho e devem ser enviados sempre no corpo, em um campo chamado `token`.
B) o código espera o formato `Bearer <token>` e pega a posição `[1]` após dividir pelo espaço; sem o prefixo, `[1]` é `undefined` e a verificação falha.
C) o token expirou no instante do envio, porque a opção `expiresIn` está definida como `"1h"` e esse valor é interpretado pela biblioteca como uma hora no passado.
D) o cabeçalho `Authorization` é de uso reservado ao navegador e é removido pelo Express antes de a requisição alcançar os middlewares da aplicação.
E) a chamada de `split(" ")` exige que o token não contenha pontos como separadores, e o JWT é justamente formado por três partes separadas por ponto.

---

### Questão 18 — `express-session`

**Nível:** Média · **Fonte:** `Aula-middleware-controller`

No CRUD de livros, a sessão é configurada assim:

```js
app.use(session({
  secret: "a_any_key_for_this_project",
  resave: false,
  saveUninitialized: false
}));
```

Sobre essa configuração, é correto afirmar que:

A) `secret` define o tempo de vida do cookie de sessão em segundos, de modo que a string informada é convertida internamente em um prazo de expiração pela biblioteca.
B) `saveUninitialized: false` impede o uso de `req.flash` em qualquer ponto da aplicação, porque mensagens relâmpago são gravadas em sessões ainda vazias e seriam descartadas.
C) `resave: false` desativa por completo o mecanismo de sessão e faz a aplicação passar a funcionar sem estado, exigindo que todo dado do usuário seja reenviado em cada requisição.
D) `secret` é a chave usada para assinar o cookie de identificação da sessão; `saveUninitialized: false` evita gravar sessões que nunca receberam dados, e `resave: false` evita regravar sessões não modificadas.
E) a configuração mostrada guarda os dados da sessão no navegador do usuário, e não no servidor, o que dispensa armazenamento do lado da aplicação e torna o `secret` desnecessário.

---

### Questão 19 — `ParseIntPipe` e parâmetros no NestJS

**Nível:** Média · **Fonte:** `NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca`

No projeto *biblioteca* em NestJS, o controlador de livros declara:

```ts
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
  return this.livros.findOne(id);
}
```

Ao requisitar `GET /livros/abc`, o comportamento esperado é:

A) o parâmetro chega como `NaN` e o serviço devolve `404`.
B) a requisição chega ao serviço com `id` igual a `0`.
C) o `ParseIntPipe` rejeita a conversão antes de o método ser executado e a API responde `400 Bad Request`.
D) o NestJS devolve `500`, pois o pipe lança exceção não tratada.
E) a rota não é encontrada e a resposta é `404`, pois `:id` só aceita dígitos.

---

### Questão 20 — Ponto de montagem do `Router`

**Nível:** Difícil · **Fonte:** `aulaPrisma_0_2025_com_readme`

O projeto da aula de Prisma tem **dois** arquivos que montam a aplicação. O roteador é
sempre o mesmo:

```js
// routes/FuncionariosRoutes.js
router.get('/listar', funcionariosController.listarFuncionarios);
```

```js
// app.js  (usado pelos testes automatizados)
app.use(express.json());
app.use('/funcionarios', require('./routes/FuncionariosRoutes.js'));
```

```js
// server.js  (usado para rodar o servidor)
app.use(express.json());
app.use(cors());
app.use(funcRoutes);
app.listen(3000);
```

Executando `node server.js`, a URL que lista os funcionários é:

A) `GET http://localhost:3000/listar`, pois em `server.js` o roteador é montado na raiz, sem prefixo.
B) `GET http://localhost:3000/funcionarios/listar`, pois o prefixo é definido pelo nome do arquivo de rotas.
C) `GET http://localhost:3000/funcionarios`, pois o Express deriva o prefixo do nome do modelo Prisma.
D) qualquer uma das duas, pois o Express aceita a rota com e sem prefixo.
E) nenhuma: o servidor não sobe, porque `app.js` e `server.js` definem a mesma rota.

---

### Questão 21 — Validação e valores *falsy*

**Nível:** Difícil · **Fonte:** `aulaPrisma_0_2025_com_readme`

A validação do cadastro de funcionários é esta:

```js
const { nome, email, salario } = req.body;

if (!nome || !email || !salario) {
  return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
}
```

O setor de pessoal informa que precisa cadastrar um estagiário **não remunerado**,
com `salario` igual a `0`. Ao enviar `{"nome":"Ana","email":"ana@ifrs.edu.br","salario":0}`,
a API responde `400`.

A explicação e a correção adequadas são:

A) o erro vem do Prisma, que rejeita valores iguais a zero em colunas do tipo `Float` por ambiguidade com nulo; a correção é declarar o campo `salario` como `Int` no `schema.prisma`.
B) o corpo enviado é JSON inválido, porque a especificação do formato não admite o literal `0` como valor numérico; a correção é enviar `"0"` como texto e converter no servidor.
C) não há erro algum a corrigir: `400` é a resposta correta para esse caso, pois salário igual a zero é considerado valor inválido pela especificação do HTTP para recursos de pessoal.
D) o problema está na desestruturação do corpo, que converte valores numéricos iguais a zero em `undefined`; a correção é abandoná-la e ler `req.body.salario` diretamente no controlador.
E) `0` é um valor *falsy* em JavaScript, então `!salario` é verdadeiro e a requisição é barrada; a verificação deve testar a ausência do campo, por exemplo com `salario === undefined` ou `salario == null`.

---

### Questão 22 — Conteúdo e segurança do JWT

**Nível:** Difícil · **Fonte:** `api-auth-mvp-jwt`

Na rota de login da aula, o token é gerado assim:

```js
const token = jwt.sign(
  { id: fakeUser.id, username: fakeUser.username },
  SECRET,
  { expiresIn: "1h" }
);
```

Um aluno colou o token resultante em um visualizador de JWT e conseguiu ler `id` e
`username` sem informar a chave secreta. Diante disso, a afirmação correta é:

A) o visualizador conseguiu quebrar a criptografia do token por força bruta, o que indica que a chave secreta escolhida é curta demais; com uma chave longa o payload ficaria ilegível.
B) o *payload* de um JWT é apenas codificado em Base64URL, não cifrado; a assinatura garante integridade e autenticidade, não sigilo — logo, não se deve colocar dado sensível no *payload*.
C) o token foi gerado sem a opção `expiresIn` e, por não ter prazo de validade, é emitido em formato legível para que o cliente possa inspecionar seu conteúdo.
D) houve falha da biblioteca `jsonwebtoken`, que deveria ter cifrado o *payload* com a chave informada antes de concatenar as três partes do token.
E) quem consegue ler o *payload* pode também gerar tokens válidos, porque a terceira parte do token contém a chave de assinatura usada pelo servidor na emissão.

---

### Questão 23 — 401 × 403

**Nível:** Difícil · **Fonte:** `api-auth-mvp-jwt`

O middleware da aula responde com dois códigos diferentes:

```js
if (!authHeader) {
  return res.status(401).json({ message: "Token não fornecido" });
}

jwt.verify(token, SECRET, (err, decoded) => {
  if (err) {
    return res.status(403).json({ message: "Token inválido" });
  }
  req.user = decoded;
  next();
});
```

Em uma revisão de código, discute-se a adequação desses códigos à semântica do HTTP.
A análise correta é:

A) os dois casos deveriam devolver `403`, pois em ambos o acesso ao recurso acabou recusado pelo servidor, e é esse o código reservado a qualquer recusa de acesso.
B) os dois casos deveriam devolver `400`, pois o problema está sempre na requisição enviada pelo cliente, que deixou de informar credencial válida no cabeçalho.
C) o `401` está errado e o `403` está certo: a ausência de token caracteriza proibição de acesso, enquanto um token adulterado é apenas requisição mal formada.
D) ambos tratam de falha de autenticação e o mais adequado seria `401` nos dois; `403` cabe ao caso em que o usuário está autenticado, mas não tem permissão para o recurso.
E) a escolha entre os dois códigos é livre, pois a especificação do HTTP define semântica apenas para as famílias `2xx` e `5xx`, deixando os `4xx` a critério da aplicação.

---

### Questão 24 — Sessão × JWT

**Nível:** Difícil · **Fonte:** `api-auth-mvp-jwt` / `Aula-middleware-controller`

A disciplina usa duas estratégias de autenticação em projetos diferentes: no CRUD de
livros, sessão de servidor com `express-session`; no MVP de autenticação, JWT enviado
no cabeçalho `Authorization`.

A diferença essencial entre as duas abordagens e a implicação prática correspondente são:

A) na sessão o servidor guarda o estado e o cliente carrega só um identificador, o que permite invalidar o acesso de imediato; no JWT o estado viaja no token, o que facilita escalar sem armazenamento compartilhado, mas torna a revogação antecipada um problema à parte.
B) a sessão é criptografada de ponta a ponta e o JWT trafega em texto claro; por isso apenas a sessão oferece sigilo suficiente para ser usada em produção, e o JWT se restringe a ambientes de teste.
C) o JWT exige banco de dados e a sessão não, pois cada token precisa ser persistido no servidor para que a assinatura possa ser conferida a cada requisição; já a sessão é validada apenas em memória, sem consulta externa.
D) as duas abordagens são tecnicamente equivalentes e produzem o mesmo comportamento: muda apenas o nome do cabeçalho HTTP usado para transportar a credencial, `Cookie` em um caso e `Authorization` no outro.
E) a sessão funciona somente em aplicações que renderizam HTML no servidor, porque depende de template engine, e o JWT funciona somente em APIs que não usam cookies, porque o padrão proíbe armazená-lo no navegador.

---

### Questão 25 — `ValidationPipe` com `whitelist`

**Nível:** Difícil · **Fonte:** `NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca`

No projeto *biblioteca*, o `main.ts` registra um pipe global e o DTO de criação declara
os campos aceitos:

```ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
```

```ts
export class CreateLivroDto {
  @IsString() titulo: string;
  @IsString() autor: string;
  @IsOptional() @IsString() isbn?: string;
  @IsInt() @Min(0) estoque: number;
}
```

Um atacante envia `POST /livros` com o corpo
`{"titulo":"X","autor":"Y","estoque":1,"id":999,"role":"admin"}`.
O comportamento da aplicação é:

A) os campos `id` e `role` chegam ao serviço e são gravados no banco, pois o cliente Prisma aceita qualquer propriedade recebida no objeto `data` e cria as colunas correspondentes.
B) a requisição é rejeitada com `401 Unauthorized`, porque `role` é um campo reservado ao subsistema de autenticação e seu envio é interpretado como tentativa de elevação de privilégio.
C) os campos `id` e `role` são descartados antes de chegarem ao serviço, porque não existem no DTO e `whitelist: true` remove propriedades não declaradas; o livro é criado apenas com os campos válidos.
D) a aplicação responde `500 Internal Server Error`, porque o `ValidationPipe` lança uma exceção não tratada sempre que encontra propriedades desconhecidas no corpo da requisição.
E) nada é validado nesse corpo, pois a opção `whitelist` só entra em vigor quando cada campo do DTO é anotado também com `@Exclude()`, o que não ocorre em `CreateLivroDto`.

---

## Gabarito comentado

### 1 — A

A ementa trata da semântica do HTTP. `GET` é método **seguro e idempotente**: destina-se
a recuperar representação de recurso, sem alterar estado. `POST` não é idempotente e
cria um recurso a cada chamada — exatamente a descrição do texto-base.

- **B** inverte os papéis.
- **C** `PUT` substitui um recurso inteiro e `PATCH` o altera parcialmente; nenhum dos dois serve para listar.
- **D** `PUT` é idempotente: repetir a chamada não cria registros novos, logo não corresponde a "cria um recurso a cada chamada".
- **E** `HEAD` devolve só cabeçalhos e `DELETE` remove recurso.

### 2 — C

`201 Created` é a resposta canônica para criação bem-sucedida de recurso. Manter a
distinção documenta a API e permite ao cliente reagir de forma diferente a criação e a
consulta.

- **A** o navegador até se comporta de modo semelhante, mas a resposta é consumida por clientes programáticos, para os quais o código é informação útil; e a corretude semântica não depende do navegador.
- **B** respostas `201` podem perfeitamente conter corpo — é o que o código faz.
- **D** "aceita, processamento ainda não concluído" é `202 Accepted`.
- **E** erros de cliente são da família `4xx`.

### 3 — E

`res.json()` serializa o valor recebido (objeto **ou** array) e define
`Content-Type: application/json`.

- **A** rotas são independentes; não há exigência de ordem nem de rota raiz.
- **B** não há template nem `res.render()`.
- **C** `res.json()` aceita qualquer valor serializável, inclusive arrays.
- **D** o callback de `app.listen` escreve no console do servidor, não na resposta.

### 4 — B

`import`/`export` (ESM) exige que o Node trate o arquivo como módulo: `"type": "module"`
no `package.json` ou extensão `.mjs`. Sem isso, o Node interpreta o arquivo como
CommonJS e a sintaxe é inválida.

- **A** o erro é de sintaxe, não de dependência ausente.
- **C** `import` é sintaxe padrão de JavaScript, válida em Node e no navegador.
- **D** `--no-warnings` apenas silencia avisos.
- **E** há diferenças reais de carregamento (síncrono × assíncrono, `__dirname`, resolução de caminhos) e o modo do arquivo é determinado pela configuração.

### 5 — D

Na divisão adotada no projeto, `routes/` mapeia método + caminho para a função do
controlador; `controllers/` concentra a lógica de atendimento e o acesso ao Prisma;
`prisma/schema.prisma` descreve o modelo de dados; `server.js` sobe o servidor.

- **A** é papel do controlador (e do cliente Prisma).
- **B** não há camada de visão nesse projeto, que devolve JSON.
- **C** é papel do `schema.prisma`.
- **E** é papel do `server.js`.

### 6 — A

Com a chave de assinatura conhecida, qualquer pessoa pode forjar um token válido com
o `id` e o `username` que quiser e acessar as rotas protegidas. A chave é segredo de
configuração: deve vir do ambiente (`process.env`), com o `.env` fora do controle de
versão. Chave já exposta deve ser **rotacionada**, pois permanece no histórico do Git.

- **B** `expiresIn` limita a validade, mas o atacante gera tokens novos à vontade.
- **C** constante em JavaScript não oferece proteção alguma contra leitura do código.
- **D** HTTPS é assunto ortogonal ao segredo de assinatura.
- **E** o custo de verificação não é o problema em questão.

### 7 — C

Hash criptográfico é transformação de mão única: não há operação inversa que recupere a
senha. Guardado o hash, o vazamento do banco não entrega as senhas. Com `bcrypt`, soma-se
o *salt* aleatório por senha e o custo computacional ajustável, que dificultam ataques de
dicionário e tabelas pré-computadas.

- **A** o hash do bcrypt tem tamanho fixo (60 caracteres) e normalmente é maior que a senha.
- **B** é justamente o que o hash impossibilita — e por isso sistemas sérios enviam link de redefinição, não a senha.
- **D** bcrypt é deliberadamente **lento**, para encarecer ataques de força bruta.
- **E** proteção do tráfego é papel do TLS/HTTPS.

### 8 — E

`@id @default(autoincrement())` define chave primária com valor gerado pelo banco;
`@unique` cria restrição de unicidade na coluna `email`.

- **A** no Prisma, campos são obrigatórios por padrão; opcional exige `String?`.
- **B** `@unique` em um campo cria índice único simples; chave composta se declara com `@@id`.
- **C** o `id` é gerado pelo banco e não deve ser enviado no cadastro.
- **D** `Float` mapeia tipo numérico de ponto flutuante (`DOUBLE` no MySQL).

### 9 — D

O Node executa o JavaScript da aplicação em uma única thread, coordenada pelo *event
loop*; operações de I/O são delegadas (libuv) e seus resultados retornam como callbacks,
promessas ou continuações de `async/await`. Daí o alto número de conexões concorrentes
sem uma thread por requisição.

- **A** não há processo por conexão (esse é o modelo clássico de alguns servidores, não o do Node).
- **B** o Node é, ele mesmo, o servidor HTTP; não depende de Apache.
- **C** o V8 compila em JIT, mas isso não tem relação com concorrência.
- **E** o Express não reserva threads do sistema operacional por rota.

### 10 — A

`express.json()` é o middleware que lê o corpo da requisição e popula `req.body`. Sem
ele, `req.body` fica `undefined` e `const { nome, email, salario } = req.body` lança
`TypeError`, caindo no `catch` que responde `500`.

- **B** CORS é restrição de navegador; não afeta cliente HTTP como o Thunder Client, e não tem relação com leitura de corpo.
- **C** o callback de `app.listen` é só para log.
- **D** `app.use` com roteador aceita todos os métodos definidos nele.
- **E** a ordem dos `require` no topo é irrelevante; o que importa é a ordem dos `app.use`.

### 11 — B

Middleware em Express recebe `(req, res, next)` e tem duas saídas legítimas: responder
(`res.send`, `res.json`, `res.render`…) ou chamar `next()` para passar adiante. Sem
nenhuma das duas, a requisição fica pendurada e o cliente espera até o tempo limite.

- **A** `next()` não envia resposta; isso é papel dos métodos de `res`.
- **C** nada em `next()` reinicia o servidor.
- **D** o Handlebars não participa dessa cadeia.
- **E** `express.static()` serve arquivos estáticos e não tem relação com o travamento.

### 12 — E

CORS é política aplicada **pelo navegador**: ele só entrega ao JavaScript a resposta de
outra origem se o servidor autorizar com `Access-Control-Allow-Origin` (e demais
cabeçalhos). Clientes HTTP comuns não aplicam a política — por isso o Thunder Client
funciona. No projeto, `app.use(cors())` emite esses cabeçalhos.

- **A** a API responde `200`, logo não está fora do ar.
- **B** a política independe da biblioteca usada no front-end.
- **C** se a porta estivesse bloqueada, a aplicação front-end não carregaria.
- **D** trocar o método não altera a política de origem.

### 13 — D

`prisma migrate dev --name <nome>` cria o arquivo SQL de migração em
`prisma/migrations/`, aplica-o ao banco de desenvolvimento e regenera o cliente — é o
fluxo usado no projeto, cujo histórico de migrações está versionado.

- **A** `generate` só regenera o cliente: o banco continua sem a coluna.
- **B** `studio` abre a interface de inspeção de dados.
- **C** reinstalar o pacote não altera schema nem banco.
- **E** `validate` apenas verifica a sintaxe do schema.
- *(Observação: `db push` sincroniza o banco com o schema, mas **não** gera migração versionada — por isso não atende ao enunciado.)*

### 14 — C

`findFirst` aceita qualquer condição em `where`, inclusive operadores como `gt`, e
devolve o primeiro registro que satisfaz o filtro (ou `null`).

- **A** `findUnique` só aceita filtro por campo único ou chave primária.
- **B** `findMany` também aceita comparações, mas devolve uma lista — não "o primeiro"; a afirmação de exclusividade está errada.
- **D** `create` insere registro.
- **E** `findUniqueOrThrow` lança exceção quando **não** encontra o registro, e continua exigindo campo único.

### 15 — A

Parâmetros de rota, de consulta e de cabeçalho chegam como texto. Como `id` é `Int` no
schema, o filtro precisa ser numérico; passar `"3"` onde se espera `3` resulta em erro
de validação do cliente Prisma.

- **B** proteção contra injeção vem do Prisma, que parametriza as consultas; `parseInt` não é mecanismo de segurança (e aceita entradas como `"12abc"`).
- **C** é o contrário: o Prisma espera o tipo declarado no modelo.
- **D** a associação da rota é feita pelo Express antes de o controlador rodar.
- **E** sem a conversão a consulta falha; não é questão de estilo.

### 16 — E

É a tradução direta das famílias de status: `4xx` para erro atribuível ao cliente —
`400` para requisição mal formada, `404` para recurso inexistente — e `5xx` para falha
do servidor, usada no `catch` como rede de segurança.

- **A** troca os papéis: põe falha interna em `400` e recurso ausente em `500`.
- **B** a especificação define a semântica; usar código errado quebra clientes que dependem dela (por exemplo, para decidir entre repetir a requisição e corrigir os dados).
- **C** inverte as famílias: `4xx` é erro do cliente e `5xx`, do servidor.
- **D** `404` não indica falta de autenticação (isso é `401`) nem `500` excesso de requisições (isso é `429`).

### 17 — B

O esquema `Bearer` do HTTP prevê `Authorization: Bearer <token>`. O código divide a
string pelo espaço e usa a posição `[1]`. Sem o prefixo, não há espaço: `[1]` é
`undefined`, `jwt.verify` falha e a resposta é de erro — embora o token em si seja
válido.

- **A** o cabeçalho `Authorization` é exatamente o lugar previsto para credenciais.
- **C** `expiresIn: "1h"` dá uma hora de validade.
- **D** o Express entrega todos os cabeçalhos em `req.headers`.
- **E** os pontos do JWT separam header, payload e assinatura e não interferem no `split(" ")`.

### 18 — D

`secret` assina o cookie que transporta o identificador da sessão, permitindo detectar
adulteração. `saveUninitialized: false` não grava sessão que nunca recebeu dado (economiza
armazenamento e evita cookie desnecessário); `resave: false` evita regravar sessão
inalterada a cada requisição.

- **A** tempo de vida se configura em `cookie.maxAge`.
- **B** `req.flash` funciona porque a sessão passa a ter dados quando a mensagem é gravada.
- **C** `resave` não desliga a sessão.
- **E** por padrão os dados ficam no servidor (em memória, nesse projeto); o navegador guarda apenas o identificador assinado.

### 19 — C

Pipes do NestJS atuam **antes** do método do controlador. `ParseIntPipe` tenta converter
o parâmetro para inteiro e, falhando, lança `BadRequestException`, traduzida em
`400 Bad Request`.

- **A** o pipe não deixa `NaN` passar.
- **B** não há conversão para valor padrão.
- **D** a exceção é de tipo HTTP conhecido, tratada pelo filtro padrão como `400`.
- **E** `:id` em NestJS casa com qualquer segmento; a restrição de tipo vem do pipe.

### 20 — A

O prefixo de um `Router` é definido no momento da montagem. Em `app.js`, usado pelos
testes com `supertest`, a montagem é `app.use('/funcionarios', ...)` e o caminho completo
fica `/funcionarios/listar`. Em `server.js`, que é o arquivo executado em aula, a montagem
é `app.use(funcRoutes)` — raiz — e o caminho é `/listar`. É uma divergência real entre os
dois arquivos do projeto e explica o `404` que aparece quando se testa a URL dos testes
contra o servidor em execução.

- **B** o Express não deriva prefixo do nome do arquivo.
- **C** nem do nome do modelo Prisma.
- **D** só existe a rota efetivamente montada.
- **E** os dois arquivos criam aplicações independentes; nada impede que coexistam.

### 21 — E

Em JavaScript os valores *falsy* incluem `0`, `""`, `null`, `undefined`, `NaN` e `false`.
Como `0` é *falsy*, `!salario` é `true` e o salário zero é tratado como campo ausente.
Verificação de presença deve testar presença: `salario === undefined`, `salario == null`,
ou `Object.hasOwn(req.body, 'salario')`. O mesmo cuidado vale para `nome` igual a `""`,
em que a intenção de barrar coincide com o efeito, mas por motivo diferente.

- **A** `Float` aceita `0` sem qualquer problema.
- **B** `0` é número JSON válido; enviar `"0"` apenas disfarça o erro — e mudaria o tipo recebido.
- **C** salário zero é caso de negócio legítimo (estagiário não remunerado), e `400` aqui é falso positivo.
- **D** a desestruturação preserva o valor `0`.

### 22 — B

JWT no formato JWS tem três partes codificadas em Base64URL: header, payload e
assinatura. Codificação **não é** cifragem: qualquer um lê o payload. O que a assinatura
garante é que o conteúdo não foi alterado e que foi emitido por quem detém a chave.
Consequência prática: nunca colocar CPF, senha ou dado sensível no payload.

- **A** não houve quebra de criptografia — não havia criptografia.
- **C** o token da aula é gerado **com** `expiresIn: "1h"`, e o prazo de validade não tem relação alguma com a legibilidade do payload.
- **D** o comportamento é o especificado para JWS; a biblioteca está correta.
- **E** ler o payload não revela a chave; forjar token exige a chave secreta (que, nesse projeto, está exposta por outro motivo — ver questão 6).

### 23 — D

`401 Unauthorized` significa, na prática, **não autenticado**: credencial ausente,
inválida ou expirada — e a resposta deveria acompanhar `WWW-Authenticate`.
`403 Forbidden` é para requisição autenticada cuja identidade não tem permissão sobre o
recurso. Token ausente e token inválido são ambos falha de autenticação, logo `401` nos
dois casos; o `403` do código da aula é um desvio didaticamente útil de discutir.

- **A** confunde "acesso recusado" com "sem permissão": nem toda recusa é `403`.
- **B** `400` é para requisição mal formada, não para falha de credencial.
- **C** inverte o diagnóstico: token ausente não é proibição, e token adulterado não é requisição mal formada.
- **E** a semântica dos códigos é normativa (RFC 9110) e clientes dependem dela — por exemplo, para decidir entre renovar o token e avisar o usuário.

### 24 — A

A oposição é **com estado × sem estado**. Sessão: o servidor guarda os dados e o cliente
carrega um identificador assinado; apagar a sessão encerra o acesso na hora, mas é
preciso armazenamento compartilhado quando há mais de uma instância. JWT: as informações
viajam no token assinado e o servidor não precisa consultar armazenamento para validar;
em troca, um token válido continua aceito até expirar, e revogação exige mecanismo
adicional (lista de revogados, tokens de curta duração com *refresh*, versão de credencial).

- **B** a sessão não é cifrada: o cookie é assinado, e os dados ficam do lado do servidor.
- **C** é o inverso: a validação do JWT dispensa consulta a armazenamento.
- **D** a diferença é de arquitetura, não de nome de cabeçalho.
- **E** há APIs que usam sessão por cookie e aplicações renderizadas no servidor que usam JWT; a escolha não é determinada pelo tipo de interface.

### 25 — C

Com `whitelist: true`, o `ValidationPipe` remove do objeto validado toda propriedade que
não esteja declarada no DTO. `id` e `role` desaparecem antes de o serviço ser chamado —
é a defesa contra *mass assignment* registrada no comentário do `main.ts` do projeto.
Para **rejeitar** a requisição em vez de limpá-la, acrescenta-se
`forbidNonWhitelisted: true`, e a resposta passa a ser `400`.

- **A** o serviço nunca recebe esses campos.
- **B** `401` é falha de autenticação, assunto do `AuthGuard`.
- **D** `whitelist` sozinho descarta em silêncio; não lança exceção.
- **E** `whitelist` depende dos decoradores do `class-validator` nos campos do DTO, não de `@Exclude()`.

---

## Chave de resposta

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | C | E | B | D | A | C | E | D | A | B | E | D |

| 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | A | E | B | D | C | A | E | B | D | A | C |

---

## Repositórios usados como fonte

| Repositório | O que foi aproveitado |
| --- | --- |
| [aula0-express](https://github.com/ewbriao1978/aula0-express) | `server.js` com rotas `/` e `/produtos`, Express 5 |
| [aulaPrisma_0_2025_com_readme](https://github.com/ewbriao1978/aulaPrisma_0_2025_com_readme) | `schema.prisma`, `FuncionariosController.js`, `FuncionariosRoutes.js`, `app.js` × `server.js` |
| [api-auth-mvp-jwt](https://github.com/ewbriao1978/api-auth-mvp-jwt) | rota de login, `authMiddleware`, `SECRET` em código |
| [Aula-middleware-controller](https://github.com/ewbriao1978/Aula-middleware-controller) | `express-session`, `connect-flash`, middleware próprio com `next()` |
| [Aula1SemBancoDeDadosNodeINTEGRADO2026](https://github.com/ewbriao1978/Aula1SemBancoDeDadosNodeINTEGRADO2026) | hash de senha com bcrypt, antes do banco |
| [NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca](https://github.com/ewbriao1978/NESTJS_JWT_PRISMA_7.10.0_profissional-biblioteca) | `main.ts` com `ValidationPipe`, `auth.guard.ts`, `livros.controller.ts`, DTOs |
| `API_Database_Mongo` — **somente local**, sem repositório no GitHub: `~/sources/nodejs_sources/ProgramacaoWEBBACKEND/API_Database_Mongo` | exemplo de `import` ESM com `"type": "module"` (questão 4) |
