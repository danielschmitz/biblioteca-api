# Biblioteca API

Uma simples API para biblioteca

## Instalação

```
git clone <url>
cd biblioteca-api
npm install
```

## Execução

```
npm start
```

# API

## URL Base

```
http://localhost:3001
```

## Endpoints Principais

### 1. Livros

#### GET /livros - Listar todos os livros
```bash
curl -X GET "http://localhost:3001/livros"
```

#### GET /livros?parametros - Filtrar livros
```bash
# Filtrar por gênero
curl -X GET "http://localhost:3001/livros?genero=Fantasia"

# Filtrar por autor
curl -X GET "http://localhost:3001/livros?autor=George Orwell"

# Filtrar livros disponíveis
curl -X GET "http://localhost:3001/livros?disponivel=true"

# Múltiplos filtros
curl -X GET "http://localhost:3001/livros?genero=Fantasia&disponivel=true"

# Buscar por título (usando like)
curl -X GET "http://localhost:3001/livros?titulo_like=Senhor"

# Ordenar por título
curl -X GET "http://localhost:3001/livros?_sort=titulo&_order=asc"

# Paginação
curl -X GET "http://localhost:3001/livros?_page=2&_limit=5"
```

#### GET /livros/:id - Obter livro específico
```bash
curl -X GET "http://localhost:3001/livros/1"
```

#### POST /livros - Criar novo livro
```bash
curl -X POST "http://localhost:3001/livros" \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Novo Livro",
    "autor": "Novo Autor",
    "isbn": "9781234567890",
    "anoPublicacao": 2023,
    "editora": "Nova Editora",
    "genero": "Ficção",
    "paginas": 300,
    "idioma": "Português",
    "sinopse": "Sinopse do novo livro",
    "disponivel": true,
    "ativo": true
  }'
```

#### PUT /livros/:id - Atualizar livro
```bash
curl -X PUT "http://localhost:3001/livros/1" \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Título Atualizado",
    "disponivel": false
  }'
```

#### PATCH /livros/:id - Atualizar parcialmente livro
```bash
curl -X PATCH "http://localhost:3001/livros/1" \
  -H "Content-Type: application/json" \
  -d '{
    "disponivel": true
  }'
```

#### DELETE /livros/:id - Excluir livro
```bash
curl -X DELETE "http://localhost:3001/livros/1"
```

### 2. Usuários

#### GET /usuarios - Listar todos os usuários
```bash
curl -X GET "http://localhost:3001/usuarios"
```

#### GET /usuarios?parametros - Filtrar usuários
```bash
# Filtrar por tipo
curl -X GET "http://localhost:3001/usuarios?tipo=Estudante"

# Filtrar usuários ativos
curl -X GET "http://localhost:3001/usuarios?ativo=true"

# Buscar por nome
curl -X GET "http://localhost:3001/usuarios?nome_like=Ana"
```

#### POST /usuarios - Criar novo usuário
```bash
curl -X POST "http://localhost:3001/usuarios" \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Novo Usuário",
    "email": "novo@email.com",
    "telefone": "(11) 99999-9999",
    "endereco": "Rua Nova, 123",
    "dataNascimento": "1990-01-01",
    "ativo": true,
    "tipo": "Comum"
  }'
```

### 3. Empréstimos

#### GET /emprestimos - Listar todos os empréstimos
```bash
curl -X GET "http://localhost:3001/emprestimos"
```

#### GET /emprestimos?parametros - Filtrar empréstimos
```bash
# Filtrar por status
curl -X GET "http://localhost:3001/emprestimos?status=Emprestado"

# Filtrar por usuário
curl -X GET "http://localhost:3001/emprestimos?usuarioId=1"

# Filtrar empréstimos em atraso
curl -X GET "http://localhost:3001/emprestimos?dataPrevistaDevolucao_lte=2023-10-20&status=Emprestado"

# Expandir dados do livro e usuário
curl -X GET "http://localhost:3001/emprestimos?_expand=livro&_expand=usuario"
```

#### POST /emprestimos - Criar novo empréstimo
```bash
curl -X POST "http://localhost:3001/emprestimos" \
  -H "Content-Type: application/json" \
  -d '{
    "livroId": 1,
    "usuarioId": 1,
    "observacoes": "Empréstimo para estudo"
  }'
```

### 4. Reservas

#### GET /reservas - Listar todas as reservas
```bash
curl -X GET "http://localhost:3001/reservas"
```

#### GET /reservas?parametros - Filtrar reservas
```bash
# Filtrar por status
curl -X GET "http://localhost:3001/reservas?status=Ativa"

# Filtrar por usuário
curl -X GET "http://localhost:3001/reservas?usuarioId=1"
```

#### POST /reservas - Criar nova reserva
```bash
curl -X POST "http://localhost:3001/reservas" \
  -H "Content-Type: application/json" \
  -d '{
    "livroId": 2,
    "usuarioId": 1,
    "status": "Ativa"
  }'
```

## Endpoints Personalizados

### 1. Devolução de Empréstimo

#### PATCH /emprestimos/:id/devolver - Registrar devolução
```bash
curl -X PATCH "http://localhost:3001/emprestimos/1/devolver" \
  -H "Content-Type: application/json" \
  -d '{
    "observacoes": "Livro devolvido em perfeito estado"
  }'
```

### 2. Renovação de Empréstimo

#### PATCH /emprestimos/:id/renovar - Renovar empréstimo
```bash
curl -X PATCH "http://localhost:3001/emprestimos/1/renovar" \
  -H "Content-Type: application/json" \
  -d '{
    "dias": 7
  }'
```

### 3. Consulta de Disponibilidade

#### GET /livros/:id/disponibilidade - Verificar disponibilidade
```bash
curl -X GET "http://localhost:3001/livros/2/disponibilidade"
```

### 4. Relatórios

#### GET /relatorios/livros-mais-emprestados - Livros mais emprestados
```bash
# Top 10 livros mais emprestados
curl -X GET "http://localhost:3001/relatorios/livros-mais-emprestados"

# Top 5 livros mais emprestados
curl -X GET "http://localhost:3001/relatorios/livros-mais-emprestados?limit=5"
```

### 5. Dashboard

#### GET /dashboard - Dados resumidos
```bash
curl -X GET "http://localhost:3001/dashboard"
```

## Operadores de Filtro Avançados

O JSON Server suporta vários operadores para consultas avançadas:

### Operadores de Comparação
```bash
# Maior que
curl -X GET "http://localhost:3001/livros?paginas_gt=300"

# Maior ou igual
curl -X GET "http://localhost:3001/livros?paginas_gte=300"

# Menor que
curl -X GET "http://localhost:3001/livros?paginas_lt=200"

# Menor ou igual
curl -X GET "http://localhost:3001/livros?paginas_lte=200"

# Diferente de
curl -X GET "http://localhost:3001/livros?genero_ne=Ficção"
```

### Operadores de Texto
```bash
# Contém (case insensitive)
curl -X GET "http://localhost:3001/livros?titulo_like=senhor"

# Não contém
curl -X GET "http://localhost:3001/livros?titulo_nlike=harry"
```

### Operadores de Array
```bash
# Para quando você tem campos com array de valores
curl -X GET "http://localhost:3001/recursos?tags_like=javascript"
```

### Combinação de Filtros
```bash
# Múltiplos critérios
curl -X GET "http://localhost:3001/livros?genero=Fantasia&paginas_gt=300&disponivel=true"
```

## Operadores de Paginação e Ordenação

```bash
# Paginação
curl -X GET "http://localhost:3001/livros?_page=2&_limit=10"

# Ordenação
curl -X GET "http://localhost:3001/livros?_sort=anoPublicacao&_order=desc"

# Paginação + Ordenação + Filtro
curl -X GET "http://localhost:3001/livros?genero=Ficção&_sort=titulo&_order=asc&_page=1&_limit=5"
```

## Expandir Relacionamentos

```bash
# Empréstimos com dados expandidos de livro e usuário
curl -X GET "http://localhost:3001/emprestimos?_expand=livro&_expand=usuario"

# Livros com dados de categoria (se houver relação)
curl -X GET "http://localhost:3001/livros?_expand=categoria"

# Aninhamento profundo (se houver relações)
curl -X GET "http://localhost:3001/emprestimos?usuarioId=1&_expand=livro"
```

## Exemplos de Casos de Uso Completos

### 1. Emprestar um livro
```bash
# Primeiro verifica se o livro está disponível
curl -X GET "http://localhost:3001/livros/2/disponibilidade"

# Se disponível, cria o empréstimo
curl -X POST "http://localhost:3001/emprestimos" \
  -H "Content-Type: application/json" \
  -d '{
    "livroId": 2,
    "usuarioId": 1,
    "observacoes": "Empréstimo para pesquisa acadêmica"
  }'
```

### 2. Verificar livros emprestados por um usuário
```bash
curl -X GET "http://localhost:3001/emprestimos?usuarioId=1&status=Emprestado&_expand=livro"
```

### 3. Gerar relatório de livros em atraso
```bash
# Usando data atual no formato ISO (ajuste conforme sua data)
curl -X GET "http://localhost:3001/emprestimos?dataPrevistaDevolucao_lte=2023-10-20&status=Emprestado&_expand=livro&_expand=usuario"
```

### 4. Buscar livros de um autor específico que estão disponíveis
```bash
curl -X GET "http://localhost:3001/livros?autor=J.K. Rowling&disponivel=true"
```

## Notas Importantes

1. **Timestamp automático**: Todos os POST e PUT requests recebem automaticamente `createdAt` e `updatedAt`
2. **Validações**: Os endpoints personalizados validam regras de negócio
3. **Atualizações em cascata**: A devolução de um empréstimo atualiza automaticamente a disponibilidade do livro
4. **Reservas**: A criação de um empréstimo cancela automaticamente reservas ativas para o mesmo livro

