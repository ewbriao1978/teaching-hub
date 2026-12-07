# Banco de questões — Programação Web Back-End

**Curso:** Ensino Médio Integrado — Informática para Internet · 3º ano · 166h
**Componente:** Programação Web Back-End
**Formato:** questões objetivas estilo ENEM — texto-base contextualizado, 5 alternativas, **uma única correta**
**Questões:** 25 (9 fáceis · 10 médias · 6 difíceis)
**Elaborado em:** 06/12/2026

---

## Como usar este banco

- Todo trecho de código vem de **repositórios reais da disciplina** (coluna *Fonte* do
  mapa abaixo). O aluno que acompanhou as aulas reconhece o projeto de origem.
- A cobertura segue os **quatro bimestres** do plano de ensino: PHP + MySQL,
  CodeIgniter 4, Laravel e Node.js/MongoDB.
- O **gabarito comentado** está na seção final, com a justificativa da alternativa
  correta **e o motivo de erro de cada distrator** — use na devolutiva da prova.
- Para uma prova de 12 questões equilibrada entre bimestres, sugere-se 3 questões de
  cada bloco, com a proporção **5 fáceis + 5 médias + 2 difíceis**.
- Os trechos foram levemente normalizados (indentação, nomes de host) sem alterar o
  comportamento do código original.

### Mapa de questões

| # | Tema | Bimestre | Nível | Fonte |
| --- | --- | --- | --- | --- |
| 1 | Papéis de Model, View e Controller | 2º | Fácil | `CRUD_codeigniter_2025` |
| 2 | `method="post"` e `$_POST` | 1º | Fácil | `TADS2026_MYSQL_PURE_PHP` |
| 3 | `$_SERVER["REQUEST_METHOD"]` | 1º | Fácil | `TADS2026_MYSQL_PURE_PHP` |
| 4 | `require_once` e reúso da conexão | 1º | Fácil | `TADS2026_MYSQL_PURE_PHP` |
| 5 | Percurso do resultado com `while` | 1º | Fácil | `TADS2026_MYSQL_PURE_PHP` |
| 6 | `$this->request->getPost()` | 2º | Fácil | `CRUD_codeigniter_2025` |
| 7 | `@csrf` no Blade | 3º | Fácil | `LARAVEL_CRUD_2026_BASICO` |
| 8 | Migrations e `php artisan migrate` | 3º | Fácil | `LARAVEL_CRUD_2026_BASICO` |
| 9 | Status `201` em API Express | 4º | Fácil | `API_Database_Mongo` |
| 10 | `password_hash` e `password_verify` | 1º | Média | `TADS2026_MYSQL_PURE_PHP` |
| 11 | `session_start()` e `$_SESSION` | 1º | Média | `proj-session` |
| 12 | Placeholders de rota `(:num)` e `$1` | 2º | Média | `CRUD_codeigniter_2025` |
| 13 | `save()` inserindo ou atualizando | 2º | Média | `CRUD_codeigniter_2025` |
| 14 | Flashdata com `redirect()->with()` | 2º | Média | `CRUD_codeigniter_2025` |
| 15 | Eloquent: `all()`, `find()`, `destroy()` | 3º | Média | `LARAVEL_CRUD_2026_BASICO` |
| 16 | `{{ }}` × `{!! !!}` no Blade | 3º | Média | `LARAVEL_CRUD_2026_BASICO` |
| 17 | `$timestamps = false` | 3º | Média | `LARAVEL_CRUD_2026_BASICO` |
| 18 | Documento e coleção no MongoDB | 4º | Média | `MongoNodeJSCRUD` |
| 19 | Persistência × estado em memória | 4º | Média | `API_Database_Mongo` |
| 20 | Injeção de SQL e *prepared statements* | 1º | Difícil | `TADS2026_MYSQL_PURE_PHP` |
| 21 | XSS na listagem e `htmlspecialchars` | 1º | Difícil | `TADS2026_MYSQL_PURE_PHP` |
| 22 | `header("Location:")` após saída | 1º | Difícil | `TADS2026_MYSQL_PURE_PHP` |
| 23 | `$allowedFields` e *mass assignment* | 2º | Difícil | `CRUD_codeigniter_2025` |
| 24 | `@method('DELETE')` e *method spoofing* | 3º | Difícil | `LARAVEL_CRUD_2026_BASICO` |
| 25 | Exclusão por `GET` e semântica do HTTP | 2º | Difícil | `CRUD_codeigniter_2025` |

---

## Questões

### Questão 1 — Papéis de Model, View e Controller

**Nível:** Fácil · **Fonte:** `CRUD_codeigniter_2025`

O CRUD de clientes feito em CodeIgniter 4 está distribuído em três arquivos:

```
app/Controllers/Home.php
app/Models/ClientesModel.php
app/Views/lista_dados.php
```

De acordo com o padrão arquitetural adotado na disciplina, a atribuição correta de cada
arquivo é:

A) o `Home.php` monta a tabela HTML exibida ao usuário, o `ClientesModel.php` recebe a requisição e o `lista_dados.php` conversa com o banco de dados.
B) o `ClientesModel.php` define as rotas da aplicação, o `Home.php` configura a conexão com o banco e o `lista_dados.php` valida os dados recebidos do formulário.
C) os três arquivos têm o mesmo papel e a divisão existe apenas para organizar o repositório em pastas distintas.
D) o `Home.php` recebe a requisição e coordena a resposta, o `ClientesModel.php` representa a tabela `clientes` e intermedia o acesso ao banco, e o `lista_dados.php` apresenta os dados.
E) o `lista_dados.php` recebe a requisição e decide qual consulta executar, enquanto o `Home.php` apenas declara os campos aceitos pela tabela do banco.

---

### Questão 2 — `method="post"` e `$_POST`

**Nível:** Fácil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

No projeto de PHP puro com MySQL, o formulário de cadastro é este:

```html
<form method="POST" action="inserir.php">
  <input type="text" name="nome" required>
  <input type="text" name="username" required>
  <input type="password" name="passwd" required>
  <input type="submit" value="Adicionar Usuario">
</form>
```

Um aluno trocou `method="POST"` por `method="GET"` e o script passou a falhar com
avisos de índice indefinido em `$_POST["nome"]`. A explicação é:

A) o PHP popula `$_POST` apenas com dados enviados pelo método `POST`; com `GET`, os valores passam a chegar em `$_GET`, anexados à URL.
B) campos do tipo `password` só podem ser transmitidos por `POST`, e a troca invalida o formulário inteiro.
C) o atributo `action` deixa de funcionar com `method="GET"`, e por isso nenhum dado é enviado ao servidor.
D) o método `GET` exige que todos os campos do formulário tenham o atributo `value` preenchido previamente no HTML.
E) a troca de método obriga a renomear o arquivo de destino para `inserir.html`, pois `GET` não aciona scripts PHP.

---

### Questão 3 — `$_SERVER["REQUEST_METHOD"]`

**Nível:** Fácil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

O arquivo `inserir.php` exibe o formulário e processa o envio no mesmo script:

```php
<form method="POST" action="inserir.php"> ... </form>

<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nome = $_POST["nome"];
    // ... grava no banco
}
?>
```

A finalidade da condição `if ($_SERVER["REQUEST_METHOD"] == "POST")` é:

A) verificar se o servidor web está configurado para aceitar o método `POST` antes de exibir o formulário na tela.
B) autenticar o usuário antes da gravação, pois somente requisições `POST` partem de sessões já iniciadas no servidor.
C) garantir que o usuário preencheu todos os campos obrigatórios declarados no formulário antes de a gravação acontecer.
D) definir o método que será usado pelo formulário, substituindo nesse ponto o atributo `method` declarado na marcação HTML.
E) impedir que o bloco de gravação seja executado quando a página é apenas aberta pelo navegador, rodando-o somente quando o formulário é submetido.

---

### Questão 4 — `require_once` e reúso da conexão

**Nível:** Fácil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

Os quatro scripts do CRUD (`inserir.php`, `listar.php`, `editar.php`, `excluir.php`)
começam com a mesma linha:

```php
require_once 'conexao.php';
```

E o arquivo incluído contém:

```php
<?php
$conn = mysqli_connect("localhost", "root", "", "EXEMPLO_BD2026");
if (!$conn) {
    die("Falha na conexão: " . mysqli_connect_error());
}
?>
```

O ganho obtido com essa organização é:

A) a conexão passa a ser compartilhada entre todos os usuários simultâneos da aplicação, reduzindo o número total de conexões abertas no servidor MySQL.
B) o MySQL deixa de exigir senha para o usuário `root`, pois a conexão passa a ser considerada interna ao próprio servidor web.
C) os dados de conexão ficam escritos em um único lugar e são reaproveitados pelos demais scripts, de modo que uma alteração de banco ou de credencial se faz em um só arquivo.
D) as consultas SQL dos quatro scripts passam a ser verificadas automaticamente contra o esquema do banco antes de serem executadas.
E) o PHP passa a executar os quatro scripts em sequência a cada requisição, garantindo que o banco esteja sempre atualizado.

---

### Questão 5 — Percurso do resultado com `while`

**Nível:** Fácil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

A listagem de usuários é construída assim:

```php
$sql = "SELECT * FROM usuarios";
$result = mysqli_query($conn, $sql);

if (mysqli_num_rows($result) > 0) {
    while ($row = mysqli_fetch_assoc($result)) {
        echo "<tr><td>" . $row["id"] . "</td><td>" . $row["nome"] . "</td></tr>";
    }
} else {
    echo "Nenhum usuário encontrado.";
}
```

Sobre o funcionamento desse trecho, é correto afirmar que:

A) `mysqli_fetch_assoc` devolve uma linha por chamada, como array associativo indexado pelos nomes das colunas, e retorna `null` quando não há mais linhas, encerrando o laço.
B) `mysqli_fetch_assoc` devolve todas as linhas de uma vez em um array, e o `while` apenas repete a impressão da mesma linha até o limite da tabela.
C) o laço `while` é desnecessário, pois `mysqli_query` já imprime o conjunto de resultados completo no formato de tabela HTML.
D) o acesso `$row["nome"]` falha, porque `mysqli_fetch_assoc` indexa o array apenas por números, exigindo o uso de `$row[1]`.
E) a chamada de `mysqli_num_rows` consome o conjunto de resultados, de modo que o `while` seguinte nunca é executado nenhuma vez.

---

### Questão 6 — `$this->request->getPost()`

**Nível:** Fácil · **Fonte:** `CRUD_codeigniter_2025`

No controlador do CRUD em CodeIgniter 4, os dados do formulário são lidos assim:

```php
public function inserirDados() {
    $clientesModel = new ClientesModel();
    $nome     = $this->request->getPost('nome');
    $endereco = $this->request->getPost('endereco');
    $email    = $this->request->getPost('email');
    // ...
}
```

A vantagem de usar `$this->request->getPost('nome')` em vez de `$_POST['nome']` é:

A) o método do framework grava o valor automaticamente no banco de dados, dispensando a chamada posterior ao model.
B) o acesso direto a `$_POST` é proibido pelo PHP a partir da versão 8 e provoca erro fatal em qualquer aplicação que ainda o utilize.
C) o método do framework criptografa o valor recebido antes de entregá-lo ao controlador, o que dispensa qualquer validação posterior dos dados.
D) o método do framework devolve `null` quando o campo não foi enviado, evitando aviso de índice indefinido, e passa o valor pelo objeto de requisição do framework, o que mantém o código testável e uniforme.
E) o método do framework converte todos os valores recebidos para o tipo declarado na migration da tabela correspondente, impedindo erros de tipo.

---

### Questão 7 — `@csrf` no Blade

**Nível:** Fácil · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

O formulário de cadastro em Laravel é este:

```blade
<form action="/formulario" method="post">
    @csrf
    <input type="text" name="nome" placeholder="Digite seu nome">
    <input type="email" name="email" placeholder="Digite seu email">
    <button type="submit">Enviar</button>
</form>
```

Um aluno removeu a diretiva `@csrf` e o envio passou a falhar com a mensagem
*"419 | Page Expired"*. A razão é:

A) a diretiva `@csrf` é responsável por abrir a conexão com o banco de dados antes de o formulário ser submetido ao controlador.
B) a diretiva `@csrf` define o atributo `action` do formulário, e sem ela a requisição é enviada para um endereço inexistente na aplicação.
C) a diretiva `@csrf` insere no formulário um campo oculto com um token de sessão que o Laravel confere em requisições de escrita, barrando envios sem token válido.
D) a diretiva `@csrf` converte o método do formulário de `post` para `put`, exigência do Laravel para rotas que gravam dados no banco.
E) a diretiva `@csrf` valida o formato do campo de e-mail no navegador, e sua ausência faz o servidor rejeitar o conteúdo enviado como malformado.

---

### Questão 8 — Migrations e `php artisan migrate`

**Nível:** Fácil · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

O projeto Laravel da disciplina traz o arquivo
`database/migrations/2026_03_30_224814_create_usuarios.php`:

```php
public function up(): void
{
    Schema::create('usuarios', function (Blueprint $table) {
        $table->id();
        $table->string('nome');
        $table->string('email');
    });
}

public function down(): void
{
    Schema::dropIfExists('usuarios');
}
```

A função desse arquivo e o comando que o aplica ao banco são:

A) o arquivo é um backup do banco em formato PHP, restaurado com `php artisan db:seed` sempre que o ambiente é recriado.
B) o arquivo guarda os dados de exemplo usados nas aulas e é inserido na tabela com o comando `php artisan serve` ao subir o servidor.
C) o arquivo define o modelo Eloquent da tabela `usuarios` e é carregado automaticamente a cada requisição atendida pela aplicação.
D) o arquivo contém as regras de validação dos campos do formulário e é processado pelo comando `php artisan route:list` antes das requisições.
E) o arquivo descreve a estrutura da tabela em código versionado, permitindo criá-la e desfazê-la de forma reproduzível; é aplicado com `php artisan migrate`.

---

### Questão 9 — Status `201` em API Express

**Nível:** Fácil · **Fonte:** `API_Database_Mongo`

No primeiro exemplo de API do 4º bimestre, a rota de cadastro é:

```js
app.post('/usuarios', (req, res) => {
    users.push(req.body);
    res.status(201).json(req.body);
});
```

O código `201` foi escolhido porque:

A) é o código padrão de qualquer resposta em formato JSON, diferenciando-a das respostas que devolvem HTML ao navegador.
B) indica que um novo recurso foi criado em consequência da requisição, que é exatamente a semântica da operação de cadastro.
C) informa ao cliente que a requisição foi recebida, mas o cadastro ainda será processado mais tarde por uma rotina em segundo plano.
D) sinaliza que o recurso foi criado em outro endereço e que o cliente deve repetir a requisição no novo local indicado pelo servidor.
E) é exigido pelo método `res.json()`, que recusa qualquer código da família `2xx` diferente de `201` ao serializar objetos.

---

### Questão 10 — `password_hash` e `password_verify`

**Nível:** Média · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

No cadastro de usuários, a senha é gravada assim:

```php
$hashed_passwd = password_hash($passwd, PASSWORD_DEFAULT);
$sql = "INSERT INTO usuarios (nome, username, passwd) VALUES ('$nome', '$username', '$hashed_passwd')";
```

Para implementar a tela de login, um aluno escreveu a seguinte verificação:

```php
$hash_digitado = password_hash($_POST["passwd"], PASSWORD_DEFAULT);
$sql = "SELECT * FROM usuarios WHERE username = '$user' AND passwd = '$hash_digitado'";
```

Nenhum usuário consegue entrar, mesmo digitando a senha correta. A causa e a correção
adequadas são:

A) o tipo da coluna `passwd` é curto demais para armazenar o hash; a correção é ampliá-la para `TEXT` e repetir a consulta como está.
B) o problema está no `SELECT *`, que não consegue recuperar colunas com conteúdo codificado; a correção é listar explicitamente as colunas desejadas na consulta.
C) a constante `PASSWORD_DEFAULT` muda entre versões do PHP; a correção é fixar `PASSWORD_BCRYPT` nos dois pontos e manter a comparação dentro da consulta SQL.
D) a função `password_hash` gera um *salt* aleatório a cada chamada, então o hash do mesmo texto nunca se repete; a verificação deve buscar o usuário e comparar com `password_verify($_POST["passwd"], $row["passwd"])`.
E) a função `password_hash` devolve `false` quando recebe dados de `$_POST`; a correção é copiar o valor para uma variável intermediária antes de gerar o hash.

---

### Questão 11 — `session_start()` e `$_SESSION`

**Nível:** Média · **Fonte:** `proj-session`

Uma equipe precisa manter o usuário autenticado entre páginas de um sistema em PHP.
A implementação correta desse controle envolve:

A) chamar `session_start()` antes de qualquer saída, gravar os dados em `$_SESSION` e repetir a chamada nas páginas seguintes, pois o PHP identifica a sessão pelo cookie enviado pelo navegador.
B) gravar o nome do usuário em uma variável global comum no topo de cada arquivo, pois o PHP preserva variáveis globais entre requisições sucessivas do mesmo visitante.
C) guardar os dados em um arquivo de texto no servidor, nomeado com o endereço IP do visitante, uma vez que o PHP não dispõe de mecanismo próprio de sessão.
D) enviar o nome do usuário como parâmetro na URL de todos os links do sistema, pois esse é o único meio de transportar estado entre requisições HTTP.
E) definir a variável em `$_SESSION` sem nenhuma chamada prévia, já que o PHP inicia a sessão automaticamente na primeira requisição de qualquer visitante.

---

### Questão 12 — Placeholders de rota `(:num)` e `$1`

**Nível:** Média · **Fonte:** `CRUD_codeigniter_2025`

O arquivo de rotas do CRUD em CodeIgniter 4 contém:

```php
$routes->get('/excluir/(:num)', 'Home::excluir/$1');
$routes->get('/editar/(:any)', 'Home::editar/$1');
```

Sobre essas duas linhas, é correto afirmar que:

A) `(:num)` e `(:any)` são equivalentes e aceitam qualquer conteúdo no segmento da URL; o `$1` apenas numera a ordem de declaração das rotas no arquivo.
B) `$1` indica o número da rota na pilha de roteamento, e o valor capturado na URL fica disponível no controlador por meio de `$_GET['id']`.
C) `(:num)` casa somente com segmentos numéricos e `(:any)` com qualquer conteúdo de um segmento; `$1` repassa o valor capturado como primeiro argumento do método do controlador.
D) `(:num)` converte o valor capturado para inteiro e o grava na sessão, de onde o método `excluir()` o recupera sem receber parâmetro algum.
E) ambas as rotas exigem que o método do controlador seja declarado como estático, pois `$1` é resolvido antes de a classe `Home` ser instanciada.

---

### Questão 13 — `save()` inserindo ou atualizando

**Nível:** Média · **Fonte:** `CRUD_codeigniter_2025`

O controlador usa dois métodos diferentes do model:

```php
// no cadastro
$data = ['nome' => $nome, 'endereco' => $endereco, 'email' => $email];
$clientesModel->save($data);

// na edição
$clientesModel->update($id, $data);
```

Sobre o comportamento de `save()` na classe `CodeIgniter\Model`, é correto afirmar que:

A) o método `save()` sempre insere um novo registro, e qualquer atualização exige obrigatoriamente a chamada de `update()` com o identificador.
B) o método `save()` substitui todas as linhas da tabela pelos dados recebidos, razão pela qual a edição precisa usar `update()` com o identificador.
C) o método `save()` grava os dados em cache e só os envia ao banco quando `update()` é chamado em seguida, no mesmo ciclo de requisição.
D) o método `save()` apenas valida os dados segundo as regras do model e devolve `true`, sem executar qualquer comando no banco de dados.
E) o método `save()` decide entre inserir e atualizar conforme a presença da chave primária nos dados recebidos: ausente, insere; presente, atualiza o registro correspondente.

---

### Questão 14 — Flashdata com `redirect()->with()`

**Nível:** Média · **Fonte:** `CRUD_codeigniter_2025`

Após inserir um cliente, o controlador responde assim:

```php
if ($clientesModel->save($data)) {
    return redirect()->to('/listar_dados')->with('success', 'Dados inseridos com sucesso!');
} else {
    return redirect()->to('/')->with('errors', $clientesModel->errors());
}
```

Sobre o mecanismo empregado nessas duas linhas, é correto afirmar que:

A) a mensagem é anexada à URL de destino como parâmetro de consulta e fica visível na barra de endereços do navegador após o redirecionamento.
B) a mensagem é gravada na sessão como *flashdata*, fica disponível apenas na requisição seguinte e é descartada depois, o que permite exibi-la na tela de destino após o redirecionamento.
C) a mensagem é gravada permanentemente na sessão do usuário e precisa ser removida manualmente com `session()->remove()` ao final de cada exibição.
D) a mensagem é enviada no corpo da resposta do redirecionamento, de modo que a página de destino a recebe como variável de *view* sem envolver a sessão.
E) a mensagem é registrada no arquivo de log da aplicação, e a exibição ao usuário depende de leitura explícita desse arquivo pela *view* de destino.

---

### Questão 15 — Eloquent: `all()`, `find()`, `destroy()`

**Nível:** Média · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

O controlador Laravel da disciplina usa três chamadas do Eloquent:

```php
$data    = Usuarios::all();
$usuario = Usuarios::find($id_editar);
Usuarios::destroy($id_excluir);
```

A correspondência correta entre cada chamada e seu resultado é:

A) `all()` devolve a primeira linha da tabela, `find()` devolve a coleção completa de registros e `destroy()` apaga a tabela do banco de dados.
B) `all()` devolve um array de arrays associativos, `find()` exige a coluna de busca como segundo argumento e `destroy()` apenas marca o registro como inativo.
C) as três chamadas só montam a consulta e nada executam, sendo necessário encadear `->get()` em cada uma para que o banco seja efetivamente acessado.
D) `all()` devolve uma coleção com todos os registros da tabela, `find()` devolve um único registro pela chave primária (ou `null`) e `destroy()` remove o registro de identificador informado.
E) `all()` e `find()` são equivalentes e diferem apenas na ordenação do resultado, enquanto `destroy()` remove todos os registros que casam com os dados informados.

---

### Questão 16 — `{{ }}` × `{!! !!}` no Blade

**Nível:** Média · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

A listagem em Blade imprime os dados assim:

```blade
@foreach($usuarios as $usuario)
  <tr>
    <td>{{ $usuario->nome }}</td>
    <td>{{ $usuario->email }}</td>
  </tr>
@endforeach
```

Um usuário cadastrou-se com o nome `<script>alert('oi')</script>`. Ao abrir a listagem,
o resultado observado e sua explicação são:

A) o texto aparece na tela como escrito, porque `{{ }}` escapa os caracteres especiais antes de imprimir; seria executado se a view usasse `{!! !!}`.
B) o alerta é executado pelo navegador, porque o Blade entrega o conteúdo das variáveis exatamente como veio do banco de dados.
C) a página deixa de carregar e exibe erro de compilação do template, pois o Blade recusa variáveis que contenham marcação HTML.
D) o nome aparece vazio na coluna, já que o Blade remove silenciosamente qualquer conteúdo entre sinais de menor e maior antes da impressão.
E) o comportamento depende apenas do navegador utilizado, pois o Blade não interfere no conteúdo das variáveis que imprime na view.

---

### Questão 17 — `$timestamps = false`

**Nível:** Média · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

A migration da tabela `usuarios` não cria colunas de data:

```php
Schema::create('usuarios', function (Blueprint $table) {
    $table->id();
    /* $table->timestamps(); */
    $table->string('nome');
    $table->string('email');
});
```

E o model correspondente declara:

```php
class Usuarios extends Model
{
    public $timestamps = false;
    protected $fillable = ['nome', 'email'];
}
```

A razão de ser da linha `public $timestamps = false;` é:

A) desativar o registro de data e hora apenas nas consultas de leitura, mantendo-o nas operações de escrita realizadas pelo Eloquent.
B) impedir que o Laravel aplique fuso horário aos valores lidos do banco, evitando diferença de horas na exibição dos registros na tela.
C) informar ao Eloquent que a tabela não possui as colunas `created_at` e `updated_at`; sem isso, o framework tentaria gravá-las e a consulta falharia com erro de coluna inexistente.
D) dispensar a execução da migration da tabela, pois o Eloquent passa a criar as colunas necessárias sob demanda na primeira gravação.
E) tornar a tabela compatível com bancos que não suportam o tipo `timestamp`, hipótese em que o Laravel grava as datas como texto simples.

---

### Questão 18 — Documento e coleção no MongoDB

**Nível:** Média · **Fonte:** `MongoNodeJSCRUD`

No 4º bimestre, a disciplina passa do MySQL para o MongoDB. Um aluno pergunta como
traduzir o que já sabe de banco relacional para o novo modelo.

A correspondência conceitual correta é:

A) a coleção corresponde ao banco de dados inteiro, e o documento corresponde a uma coluna da tabela, sempre do mesmo tipo em todos os registros gravados.
B) a coleção corresponde a uma consulta armazenada e o documento ao resultado dessa consulta, recalculado a cada acesso feito pela aplicação.
C) os dois modelos são idênticos em estrutura, mudando apenas a nomenclatura adotada: toda coleção exige esquema fixo declarado antes da primeira inserção.
D) o documento corresponde ao banco de dados e a coleção ao índice criado sobre ele, razão pela qual não existe equivalente de tabela no MongoDB.
E) a coleção corresponde aproximadamente à tabela e o documento à linha; a diferença essencial é que documentos de uma mesma coleção não precisam ter o mesmo conjunto de campos.

---

### Questão 19 — Persistência × estado em memória

**Nível:** Média · **Fonte:** `API_Database_Mongo`

A primeira versão da API do 4º bimestre guarda os dados assim:

```js
const users = [];

app.post('/usuarios', (req, res) => {
    users.push(req.body);
    res.status(201).json(req.body);
});

app.get('/usuarios', (req, res) => {
    res.json(users);
});
```

Os testes funcionam: o `POST` cadastra e o `GET` lista. Ainda assim, a aula seguinte
substitui o array por um banco de dados. A justificativa técnica é:

A) o array `users` tem capacidade limitada a algumas centenas de posições, e o banco de dados é introduzido para permitir volumes maiores de cadastro.
B) o array vive na memória do processo, então todo o conteúdo desaparece quando o servidor é reiniciado e não é compartilhado entre instâncias da aplicação.
C) o método `push` não funciona com objetos recebidos em `req.body`, e a troca pelo banco é necessária para que os dados sejam efetivamente gravados.
D) o Express impede o uso de variáveis declaradas fora das rotas a partir da versão 5, exigindo que todo estado passe por um sistema de persistência externo.
E) a listagem com `res.json(users)` devolve os registros em ordem aleatória, e somente um banco de dados garante que eles sejam apresentados na ordem de cadastro.

---

### Questão 20 — Injeção de SQL e *prepared statements*

**Nível:** Difícil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

O script de atualização do CRUD em PHP puro monta a consulta por concatenação:

```php
$id_para_atualizar = $_POST["id"];
$nome_edit         = $_POST["nome_edit"];
$username_edit     = $_POST["username_edit"];

$sql = "UPDATE usuarios SET nome = '$nome_edit', username = '$username_edit'
        WHERE id = $id_para_atualizar";
mysqli_query($conn, $sql);
```

Em uma aula de segurança, pede-se a análise do trecho. A avaliação correta é:

A) o código é seguro, porque os valores vêm de `$_POST` e o PHP trata automaticamente o conteúdo de requisições `POST` antes de disponibilizá-lo ao script.
B) o risco existe apenas se o banco for acessado por usuário com privilégio administrativo; a defesa adequada é criar um usuário MySQL com permissão restrita e manter a consulta como está.
C) o código é seguro para os campos de texto por causa das aspas simples, e a correção necessária se limita a envolver `$id_para_atualizar` em aspas na cláusula `WHERE`.
D) o código está vulnerável a injeção de SQL, pois a entrada do usuário é interpolada na consulta; a defesa adequada é usar consulta preparada, com `mysqli_prepare` e `bind_param` (ou PDO), separando comando e dados.
E) a vulnerabilidade é eliminada pelos atributos `required` dos campos do formulário, que impedem o envio de conteúdo inesperado pelo navegador do usuário.

---

### Questão 21 — XSS na listagem e `htmlspecialchars`

**Nível:** Difícil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

Na listagem de usuários, os valores vindos do banco são impressos diretamente:

```php
while ($row = mysqli_fetch_assoc($result)) {
    echo "<td>" . $row["nome"] . "</td>";
    echo "<td>" . $row["username"] . "</td>";
}
```

Suponha que um atacante tenha conseguido cadastrar, no campo `nome`, o conteúdo
`<script src="http://exemplo.invalido/x.js"></script>`.

A consequência e a mitigação corretas são:

A) o navegador de quem abrir a listagem executa o script no contexto da aplicação, o que caracteriza XSS armazenado; a mitigação é escapar a saída, por exemplo com `htmlspecialchars($row["nome"], ENT_QUOTES, 'UTF-8')`.
B) nenhuma consequência, pois o conteúdo foi gravado como texto no banco e o navegador trata como texto tudo o que vem de uma consulta SQL.
C) a consequência é apenas visual, pois a marcação desalinha a tabela; a mitigação é aplicar CSS com largura fixa nas colunas da listagem.
D) a consulta `SELECT` falha ao recuperar a linha, porque o MySQL rejeita conteúdo com marcação HTML em colunas do tipo `VARCHAR`.
E) o risco é eliminado por `mysqli_fetch_assoc`, que já converte caracteres especiais em entidades HTML ao montar o array associativo da linha.

---

### Questão 22 — `header("Location:")` após saída

**Nível:** Difícil · **Fonte:** `TADS2026_MYSQL_PURE_PHP`

Dois scripts do projeto redirecionam de maneiras diferentes. O primeiro usa a função do
PHP:

```php
<?php
require_once 'conexao.php';
$sql = "UPDATE usuarios SET nome = '$nome_edit' WHERE id = $id";
if (mysqli_query($conn, $sql)) {
    header("Location: http://localhost:8080/listar.php");
}
?>
```

O segundo, depois de já ter emitido HTML, recorre ao JavaScript:

```php
<script>
  window.location.href = "http://localhost:8080/listar.php";
</script>
```

A explicação técnica para a diferença de abordagem é:

A) as duas formas são equivalentes em qualquer situação, e a escolha entre elas depende somente da preferência de quem escreve o código.
B) `header()` funciona apenas em requisições `POST`, e o redirecionamento por JavaScript é obrigatório em todo script alcançado por meio do método `GET`.
C) `header()` envia um cabeçalho HTTP e só funciona antes de qualquer saída ao cliente; depois de o corpo começar a ser enviado, a chamada falha com *"headers already sent"* e o redirecionamento pelo navegador passa a ser a alternativa viável.
D) o redirecionamento por JavaScript é mais seguro, pois `header()` expõe a URL de destino nos cabeçalhos da resposta e pode ser interceptado no caminho.
E) `header()` exige que a URL informada pertença ao mesmo arquivo em execução, e o `window.location.href` é necessário sempre que o destino for outro script da aplicação.

---

### Questão 23 — `$allowedFields` e *mass assignment*

**Nível:** Difícil · **Fonte:** `CRUD_codeigniter_2025`

O model do CRUD em CodeIgniter 4 declara:

```php
class ClientesModel extends Model
{
    protected $table         = 'clientes';
    protected $primaryKey    = 'id';
    protected $protectFields = true;
    protected $allowedFields = ['nome', 'endereco', 'email'];
}
```

A tabela `clientes` recebeu uma coluna nova, `tipo`, e o formulário passou a enviá-la.
O controlador foi ajustado para incluir `'tipo' => $this->request->getPost('tipo')` no
array `$data`. Ainda assim, a coluna `tipo` continua gravada com o valor padrão do banco.

A explicação e a correção corretas são:

A) o problema está na migration da coluna `tipo`, que precisa ser declarada como `nullable` para que o model aceite gravar o valor enviado pelo formulário.
B) o controlador precisa instanciar o model com `new ClientesModel(true)` para habilitar campos adicionados depois da criação original da classe.
C) o model exige que todo campo novo tenha regra declarada em `$validationRules`, e sem ela o valor recebido é substituído pelo padrão definido no banco de dados.
D) o método `save()` grava apenas os três primeiros campos do array recebido, e a correção é dividir a operação em duas chamadas consecutivas ao model.
E) o `$allowedFields` lista os campos que o model permite gravar; com `$protectFields` ativo, os demais são descartados em silêncio, e a correção é acrescentar `'tipo'` a essa lista.

---

### Questão 24 — `@method('DELETE')` e *method spoofing*

**Nível:** Difícil · **Fonte:** `LARAVEL_CRUD_2026_BASICO`

A rota de exclusão e o formulário correspondentes são:

```php
Route::delete('/produtos_remover/{id_excluir}', [MeuController::class, 'deletaProduto']);
```

```blade
<form action="/produtos_remover/{{ $usuario->id }}" method="post">
    @csrf
    @method('DELETE')
    <button type="submit">Excluir</button>
</form>
```

Um aluno removeu a linha `@method('DELETE')` e passou a receber erro `405 Method Not
Allowed`. A explicação correta é:

A) a diretiva `@method('DELETE')` altera o atributo `method` do formulário de `post` para `delete` no HTML gerado, e sem ela o navegador envia a requisição com o método errado.
B) formulários HTML só enviam `GET` ou `POST`; a diretiva insere o campo oculto `_method`, que o Laravel lê para tratar a requisição como `DELETE` — sem ele, o `POST` não casa com a rota declarada.
C) a diretiva registra dinamicamente uma rota `POST` equivalente à rota `DELETE`, e sua remoção faz a aplicação perder o caminho correspondente ao formulário.
D) a diretiva é o que informa ao Laravel o identificador a excluir, e sem ela o parâmetro `{id_excluir}` chega vazio, o que provoca a recusa da requisição.
E) a diretiva substitui o `@csrf` nas requisições de exclusão, de modo que sua remoção deixa o formulário sem token e a requisição é barrada pelo middleware.

---

### Questão 25 — Exclusão por `GET` e semântica do HTTP

**Nível:** Difícil · **Fonte:** `CRUD_codeigniter_2025`

A exclusão de clientes no CRUD de CodeIgniter 4 está declarada assim, e é acionada por
um link na listagem:

```php
$routes->get('/excluir/(:num)', 'Home::excluir/$1');
```

```html
<a href="/excluir/7">Excluir</a>
```

Em revisão de código, aponta-se que essa escolha é problemática. A análise correta é:

A) não há problema algum: `GET` é o método indicado para exclusões, porque não transporta corpo de requisição e mantém a URL simples de acionar.
B) o problema está no placeholder `(:num)`, que não valida o identificador recebido; trocá-lo por `(:any)` e manter o método `GET` resolve a questão apontada na revisão.
C) o problema é apenas de desempenho, pois requisições `GET` são armazenadas em cache pelo navegador e a exclusão acabaria sendo executada duas vezes para o mesmo registro.
D) `GET` deve ser um método seguro, isto é, sem efeito colateral sobre o estado do servidor; exclusões por `GET` podem ser disparadas por pré-carregamento do navegador, rastreadores ou uma simples tag de imagem em outro site, e o adequado é usar `DELETE` (ou `POST`) em formulário com proteção CSRF.
E) o problema é a ausência de confirmação na interface; acrescentar um `confirm()` em JavaScript ao link elimina integralmente o risco associado à rota.

---

## Gabarito comentado

### 1 — D

É a divisão do padrão MVC como aplicada no projeto: o **Controller** (`Home.php`) recebe
a requisição, decide o que fazer e escolhe a resposta; o **Model**
(`ClientesModel.php`) representa a tabela `clientes` e encapsula o acesso ao banco; a
**View** (`lista_dados.php`) apresenta os dados recebidos.

- **A** inverte completamente os três papéis.
- **B** rotas ficam em `app/Config/Routes.php` e a conexão, em `app/Config/Database.php`.
- **C** a separação tem efeito funcional: cada camada tem responsabilidade distinta e pode ser alterada sem as outras.
- **E** a view não decide consultas, e os campos aceitos pela tabela são declarados no model.

### 2 — A

As superglobais do PHP são populadas conforme o método da requisição: `$_POST` recebe os
dados enviados no corpo de uma requisição `POST`; `$_GET`, os pares chave-valor da
*query string*. Mudando o método no formulário, os campos passam a chegar em `$_GET` e
os acessos a `$_POST` resultam em aviso de índice indefinido.

- **B** `type="password"` apenas oculta a digitação na tela; não restringe o método (e enviar senha por `GET` é péssima prática justamente porque *funciona*, expondo o valor na URL).
- **C** `action` funciona com qualquer método.
- **D** `value` não tem relação com o método usado.
- **E** o PHP executa o script independentemente do método da requisição.

### 3 — E

O script serve à dupla finalidade de exibir o formulário e processá-lo. Na primeira
visita, o método é `GET` e a condição é falsa: só o formulário aparece. Após a submissão,
o método é `POST` e o bloco de gravação roda. Sem essa guarda, o PHP tentaria ler
`$_POST` em toda abertura da página.

- **A** a condição inspeciona a requisição atual, não a configuração do servidor.
- **B** não há relação entre método HTTP e sessão iniciada.
- **C** a verificação de preenchimento é outra, feita campo a campo (ou pelo `required` no HTML).
- **D** quem define o método da requisição é o formulário; o script apenas o consulta.

### 4 — C

É o motivo de incluir a conexão em um arquivo único: centralizar host, usuário, senha e
nome do banco. Trocar de servidor ou de credencial passa a exigir a edição de um só
arquivo. O `require_once` ainda evita incluir o mesmo arquivo duas vezes na mesma
execução, o que redefiniria `$conn`.

- **A** cada requisição PHP abre sua própria conexão; não há compartilhamento entre visitantes.
- **B** a exigência de senha é configuração do MySQL, não do PHP.
- **D** não existe verificação automática de SQL contra o esquema.
- **E** `require_once 'conexao.php'` inclui **apenas** esse arquivo; os demais scripts continuam independentes.

### 5 — A

`mysqli_fetch_assoc` avança o cursor e devolve uma linha por chamada, como array
associativo cujas chaves são os nomes das colunas. Esgotadas as linhas, devolve `null`,
o que torna falsa a condição do `while` e encerra o laço — idioma clássico de percurso de
resultado em PHP procedural.

- **B** para obter todas as linhas de uma vez existe `mysqli_fetch_all`.
- **C** `mysqli_query` devolve o conjunto de resultados; não imprime nada.
- **D** indexação numérica é o comportamento de `mysqli_fetch_row`; `fetch_assoc` indexa por nome.
- **E** `mysqli_num_rows` apenas consulta a contagem e não move o cursor.

### 6 — D

O objeto de requisição do framework padroniza o acesso à entrada: devolve `null` para
campo ausente (evitando o aviso de índice indefinido), permite filtros, e mantém o
controlador desacoplado das superglobais — o que torna o código testável, pois a
requisição pode ser simulada.

- **A** gravar é responsabilidade do model.
- **B** `$_POST` segue disponível em PHP 8; a questão é de boa prática, não de proibição.
- **C** não há criptografia nem validação implícita; validação continua necessária.
- **E** conversão de tipos conforme a migration não é feita pelo objeto de requisição.

### 7 — C

`@csrf` gera `<input type="hidden" name="_token" value="...">`. O middleware
`VerifyCsrfToken` compara esse valor com o token da sessão em requisições `POST`, `PUT`,
`PATCH` e `DELETE`. Sem correspondência, o Laravel responde `419`. A proteção impede que
outro site faça o navegador do usuário autenticado submeter requisições em seu nome.

- **A** a conexão com o banco é configurada em `.env`/`config/database.php`.
- **B** `action` está escrito explicitamente na marcação.
- **D** `@csrf` não altera o método; mudança de método é papel de `@method`.
- **E** validação de formato de e-mail é feita pelo atributo `type="email"` e pelas regras de validação no servidor.

### 8 — E

Migrations descrevem a estrutura do banco em código versionado: `up()` cria, `down()`
desfaz. `php artisan migrate` aplica as pendentes e registra o que já rodou, de modo que
qualquer integrante da equipe reproduz o mesmo esquema.

- **A** `db:seed` insere dados de povoamento, assunto dos seeders.
- **B** `artisan serve` sobe o servidor de desenvolvimento.
- **C** o model Eloquent é `app/Models/Usuarios.php`.
- **D** regras de validação ficam em *form requests* ou no controlador; `route:list` apenas lista rotas.

### 9 — B

`201 Created` é o status previsto para criação bem-sucedida de recurso — exatamente o que
a rota `POST /usuarios` faz. O comentário do próprio arquivo de aula registra a ideia:
"funcionou e fiz aquilo que tu requisitaste".

- **A** não há código vinculado ao formato da resposta; `Content-Type` cuida disso.
- **C** "recebida, processamento posterior" é `202 Accepted`.
- **D** criação com indicação de outro endereço remete a `3xx`/cabeçalho `Location`, não a `201`.
- **E** `res.json()` funciona com qualquer código de status.

### 10 — D

`password_hash` embute um *salt* aleatório no resultado, então duas chamadas com a mesma
senha produzem hashes diferentes. Comparar hashes dentro do `SELECT` nunca casa. O fluxo
correto é buscar o usuário pelo `username`, recuperar o hash gravado e chamar
`password_verify($senha_digitada, $hash_do_banco)`, que extrai o salt do próprio hash e
refaz o cálculo. Convém ainda tratar a consulta com *prepared statement* (ver questão 20).

- **A** o tamanho da coluna importa (hash do bcrypt tem 60 caracteres), mas ampliá-la não faz a comparação por igualdade funcionar.
- **B** `SELECT *` recupera qualquer coluna normalmente.
- **C** fixar o algoritmo não remove o salt aleatório; o problema permanece.
- **E** `password_hash` aceita strings de `$_POST` sem qualquer problema.

### 11 — A

`session_start()` inicia ou retoma a sessão e precisa ser chamado **antes de qualquer
saída**, pois envia o cookie de identificação (`PHPSESSID`) nos cabeçalhos. Os dados
gravados em `$_SESSION` ficam no servidor e são reencontrados nas requisições seguintes
pelo identificador que o navegador reenvia no cookie.

- **B** cada requisição PHP é um processo novo: variáveis globais não sobrevivem.
- **C** o PHP tem mecanismo próprio de sessão; e IP não identifica usuário (redes com NAT compartilham o mesmo IP).
- **D** passar identidade por URL é frágil e vazável por histórico, `Referer` e compartilhamento de link.
- **E** o início automático depende da diretiva `session.auto_start`, desativada por padrão; não se pode contar com ela.

### 12 — C

`(:num)` casa apenas com dígitos e `(:any)` com qualquer conteúdo de um segmento. O `$1`
no destino repassa o primeiro grupo capturado como argumento do método — daí
`Home::excluir/$1` chegar a `public function excluir($id)`.

- **A** `(:num)` é restritivo, e `$1` não numera declarações.
- **B** o valor chega como parâmetro do método, não em `$_GET`.
- **D** não há gravação em sessão nem conversão automática de tipo.
- **E** os métodos do controlador são de instância; o framework instancia a classe.

### 13 — E

`CodeIgniter\Model::save()` inspeciona os dados: se a chave primária estiver presente,
executa `update`; se não, `insert`. É o que permite usar o mesmo método nos dois fluxos.
No projeto, o cadastro passa `$data` sem `id` — logo, insere.

- **A** `save()` também atualiza, conforme a chave primária.
- **B** `save()` nunca substitui a tabela inteira.
- **C** não há escrita diferida; a operação vai ao banco na chamada.
- **D** `save()` valida **e** grava.

### 14 — B

`with()` em um `RedirectResponse` grava *flashdata* na sessão: o dado vive por uma
requisição e é descartado depois. É o mecanismo adequado ao padrão *redirect after post*,
em que a mensagem é produzida em uma requisição e exibida na seguinte, recuperada com
`session()->getFlashdata('success')`.

- **A** nada é anexado à URL; a mensagem não aparece na barra de endereços.
- **C** o descarte é automático — é justamente o que distingue flashdata de dado comum de sessão.
- **D** um redirecionamento `3xx` não carrega variáveis de view; haveria perda de dado sem a sessão.
- **E** não há relação com o arquivo de log.

### 15 — D

São três operações distintas do Eloquent: `all()` devolve uma `Collection` com todos os
registros; `find($id)` busca pela chave primária e devolve o model ou `null`;
`destroy($id)` remove o registro de identificador informado (aceitando também array de
ids).

- **A** inverte `all()` e `find()` e descreve `destroy()` como `DROP TABLE`.
- **B** `all()` devolve coleção de models; `find()` recebe a chave primária; remoção lógica exige `SoftDeletes`.
- **C** `all()`, `find()` e `destroy()` executam de imediato; `->get()` encerra consultas construídas com o *query builder* (`where(...)->get()`).
- **E** `all()` e `find()` têm finalidades diferentes, e `destroy()` opera por identificador.

### 16 — A

`{{ $var }}` compila para `htmlspecialchars`, convertendo `<`, `>`, `"` e `&` em
entidades — o conteúdo aparece como texto literal, sem executar. A forma `{!! $var !!}`
imprime sem escapar e, com dado de usuário, abre caminho para XSS.

- **B** é o comportamento de `{!! !!}`, não de `{{ }}`.
- **C** o Blade compila normalmente; o conteúdo é apenas dado.
- **D** não há remoção de conteúdo: há conversão em entidades, e o texto aparece inteiro.
- **E** o escape acontece no servidor, antes de o HTML chegar ao navegador.

### 17 — C

Por padrão, o Eloquent presume as colunas `created_at` e `updated_at` e tenta preenchê-las
em cada gravação. Como a migration comenta `$table->timestamps()`, essas colunas não
existem, e o `INSERT` falharia com erro de coluna desconhecida. `public $timestamps =
false` desliga esse comportamento — é a linha que mantém o projeto coerente com sua
própria migration.

- **A** o controle vale para escrita; leitura não grava datas.
- **B** fuso horário é configuração de `config/app.php` e de *casts*.
- **D** sem migration não há tabela: o Eloquent não cria colunas sob demanda.
- **E** não há conversão de tipo por compatibilidade de banco.

### 18 — E

A analogia usada em aula: banco → banco, **coleção ≈ tabela**, **documento ≈ linha**,
campo ≈ coluna. A diferença decisiva é a ausência de esquema rígido: documentos da mesma
coleção podem ter conjuntos distintos de campos, o que desloca para a aplicação (ou para
uma camada como o Mongoose) a responsabilidade pela consistência.

- **A** confunde coleção com banco e documento com coluna.
- **B** consulta armazenada que se recalcula remete a *view* do modelo relacional.
- **C** não há exigência de esquema fixo — é o ponto em que os modelos mais diferem.
- **D** a coleção, não o documento, é o agrupamento; índices são outra coisa.

### 19 — B

O array `users` é estado do processo Node: vive na memória e morre com ele. Reiniciar o
servidor (ou subir uma segunda instância para balancear carga) revela o problema — os
dados somem ou divergem entre instâncias. Persistência externa resolve durabilidade e
compartilhamento, e ainda habilita consulta, índice e transação.

- **A** o limite não é de capacidade do array, e sim de durabilidade.
- **C** `push` funciona perfeitamente com o objeto de `req.body`.
- **D** não há tal restrição no Express 5.
- **E** o array preserva a ordem de inserção; ordenação não é o motivo da troca.

### 20 — D

Interpolar entrada do usuário em SQL permite que o conteúdo enviado seja interpretado
como **comando**. Em `WHERE id = $id_para_atualizar`, sem aspas e sem validação, um valor
como `1 OR 1=1` afeta todas as linhas; em campos de texto, fechar a aspa simples permite
anexar comandos. A defesa correta não é escapar manualmente, e sim **separar comando de
dado** com consulta preparada: `mysqli_prepare` + `mysqli_stmt_bind_param`, ou PDO com
parâmetros nomeados.

- **A** o PHP não sanitiza `$_POST`; a extinta `magic_quotes` foi removida justamente por dar falsa segurança.
- **B** privilégio mínimo reduz o dano, mas não elimina a vulnerabilidade: a injeção continua possível dentro do que o usuário do banco pode fazer.
- **C** aspas delimitam, mas não impedem que a entrada as feche — é exatamente o vetor clássico de injeção.
- **E** `required` é validação de navegador, contornável por qualquer cliente HTTP.

### 21 — A

Dado gravado no banco e impresso sem escape caracteriza **XSS armazenado**: o script roda
no navegador de cada visitante, na origem da aplicação, podendo ler cookies acessíveis,
disparar requisições autenticadas e alterar a página. A defesa é escapar **na saída**,
com `htmlspecialchars` (atenção ao contexto: atributo, URL e JavaScript exigem escapes
próprios). Validar na entrada ajuda, mas o escape de saída é o controle que impede a
execução.

- **B** o navegador não distingue a procedência do HTML que recebe; se vier marcação, ele interpreta.
- **C** o efeito é execução de código, não desalinhamento visual.
- **D** o MySQL grava a marcação como texto, sem recusa.
- **E** `mysqli_fetch_assoc` apenas transporta o valor; não converte entidades.

### 22 — C

`header()` escreve na seção de cabeçalhos da resposta HTTP, que é enviada **antes** do
corpo. Qualquer `echo`, HTML fora de `<?php ?>` ou mesmo espaço em branco antes da tag de
abertura já inicia o corpo; a partir daí, `header()` emite o aviso *"Cannot modify header
information – headers already sent"* e não redireciona. O `window.location.href` do
segundo script é o contorno adotado porque a saída já havia começado. A solução correta é
reorganizar o script para redirecionar antes de qualquer saída (ou usar `ob_start()`).

- **A** as duas formas diferem em camada (HTTP × navegador), momento e confiabilidade.
- **B** `header()` não depende do método da requisição.
- **D** redirecionamento por cabeçalho não é menos seguro; é o mecanismo padrão do protocolo.
- **E** `header("Location: ...")` aceita qualquer URL de destino.

### 23 — E

`$allowedFields` é a lista branca de campos que o model aceita gravar; com
`$protectFields = true` (padrão), tudo que estiver fora dela é **descartado em silêncio**
por `save()`, `insert()` e `update()`. É a proteção do CodeIgniter contra *mass
assignment* — impede que um campo extra enviado no formulário (`admin`, `id`, `saldo`)
chegue ao banco. Ao criar coluna nova que deva ser gravada pela aplicação, acrescenta-se
o campo à lista.

- **A** `nullable` afeta a aceitação de nulo pelo banco, não o filtro do model.
- **B** não existe esse parâmetro de construtor.
- **C** `$validationRules` valida; não substitui valores pelo padrão do banco.
- **D** `save()` não se limita a três campos.

### 24 — B

HTML suporta apenas `GET` e `POST` em formulários. Para usar os demais verbos, o Laravel
emprega *method spoofing*: `@method('DELETE')` gera
`<input type="hidden" name="_method" value="DELETE">`, e o middleware do framework
reescreve o método da requisição. Sem o campo, chega um `POST` em
`/produtos_remover/7`, para o qual só existe rota `DELETE` — daí o `405`.

- **A** o HTML gerado mantém `method="post"`; o que muda é o campo oculto.
- **C** nenhuma rota é registrada em tempo de execução pela diretiva.
- **D** o identificador vem do segmento da URL (`{id_excluir}`).
- **E** `@method` e `@csrf` são independentes e cumprem funções distintas.

### 25 — D

A especificação do HTTP classifica `GET` como método **seguro**: não deve produzir efeito
colateral. Exclusão atrás de `GET` pode ser disparada sem intenção do usuário — por
pré-carregamento do navegador, por um rastreador que siga links, por uma extensão, ou por
um `<img src="https://seusite/excluir/7">` em página de terceiro, caso em que o navegador
da vítima autenticada executa a exclusão. O correto é `DELETE` (ou `POST`) em formulário
com token CSRF, como faz o projeto Laravel da disciplina.

- **A** inverte a regra: `GET` é justamente o método que não deve alterar estado.
- **B** `(:any)` é **menos** restritivo que `(:num)`; a troca piora a validação e não toca no método.
- **C** o cache pode agravar o quadro, mas o problema central é de semântica e segurança, não de desempenho.
- **E** `confirm()` protege contra clique acidental do próprio usuário, mas não contra requisição disparada por terceiro — a validação no cliente é sempre contornável.

---

## Chave de resposta

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D | A | E | C | A | D | C | E | B | D | A | C | E |

| 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B | D | A | C | E | B | D | A | C | E | B | D |

---

## Repositórios usados como fonte

| Repositório | O que foi aproveitado |
| --- | --- |
| [TADS2026_MYSQL_PURE_PHP](https://github.com/ewbriao1978/TADS2026_MYSQL_PURE_PHP) | `conexao.php`, `inserir.php`, `listar.php`, `editar.php`, `atualizar.php`, `excluir.php` |
| [proj-session](https://github.com/ewbriao1978/proj-session) | controle de sessão em PHP |
| [CRUD_codeigniter_2025](https://github.com/ewbriao1978/CRUD_codeigniter_2025) | `Routes.php`, `Home.php`, `ClientesModel.php`, views de lista e edição |
| [LARAVEL_CRUD_2026_BASICO](https://github.com/ewbriao1978/LARAVEL_CRUD_2026_BASICO) | `web.php`, `MeuController.php`, model `Usuarios`, migration `create_usuarios`, views Blade |
| `API_Database_Mongo` — **somente local**, sem repositório no GitHub: `~/sources/nodejs_sources/ProgramacaoWEBBACKEND/API_Database_Mongo` | API Express mínima com array em memória e status `201` |
| [MongoNodeJSCRUD](https://github.com/ewbriao1978/MongoNodeJSCRUD) | CRUD com MongoDB, usado como referência conceitual |

### Repositórios de apoio para ampliar o banco

Caso queira acrescentar questões, estes repositórios cobrem temas ainda não explorados
aqui: [`oop_php_basica`](https://github.com/ewbriao1978/oop_php_basica) (classes, herança
e visibilidade em PHP), [`UploadProjectCodeigniter2026`](https://github.com/ewbriao1978/UploadProjectCodeigniter2026)
(upload de arquivos), [`LoginCodeigniter2026Prj`](https://github.com/ewbriao1978/LoginCodeigniter2026Prj)
e [`aulaLogin_2025`](https://github.com/ewbriao1978/aulaLogin_2025) (autenticação em CI 4),
[`LARAVEL_DOCKERIZADO_2026`](https://github.com/ewbriao1978/LARAVEL_DOCKERIZADO_2026)
(containers) e [`phpbasico`](https://github.com/ewbriao1978/phpbasico) (sintaxe e
estruturas de controle).
