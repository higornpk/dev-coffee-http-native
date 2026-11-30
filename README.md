
# Dev Coffee API

API REST para gerenciamento de pedidos de uma cafeteria, desenvolvida como atividade prática (AP2) da disciplina de Desenvolvimento Back-End.

## Objetivo

Implementar um servidor HTTP utilizando exclusivamente os recursos nativos do Node.js, sem frameworks ou dependências externas.

## Tecnologias utilizadas

- JavaScript
- Node.js
- Módulo nativo HTTP
- Streams e Buffers
- Node Test Runner
- Git e GitHub

## Funcionalidades

- Cadastro de pedidos com ID sequencial.
- Listagem de todos os pedidos.
- Consulta de pedidos por ID.
- Filtragem por status.
- Atualização de status.
- Exclusão de pedidos.
- Validação de dados e tratamento de erros.

## Como executar

Requisitos: Node.js 18 ou superior.

Execute no terminal:

```bash
npm start
```

O servidor estará disponível em:

http://localhost:3000

Não é necessário instalar dependências.

## Endpoints

| Método | Rota | Retorno |
|---|---|---|
| GET | /orders | 200 |
| GET | /orders?status=pendente | 200 |
| GET | /orders/:id | 200 ou 404 |
| POST | /orders | 201 ou 400 |
| PATCH | /orders/:id/status | 200, 400 ou 404 |
| DELETE | /orders/:id | 204 ou 404 |

Rotas e métodos não implementados retornam 404.

## Exemplos de requisições

Os exemplos abaixo podem ser executados no PowerShell com o servidor em funcionamento.

### Cadastrar pedido

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/orders" -Method Post -ContentType "application/json" -Body '{"client":"Carlos","item":"Cappuccino"}'
```

### Listar pedidos

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/orders" -Method Get
```

### Consultar pedido por ID

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/orders/1" -Method Get
```

### Filtrar pedidos por status

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/orders?status=pendente" -Method Get
```

### Atualizar status

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/orders/1/status" -Method Patch -ContentType "application/json" -Body '{"status":"pronto"}'
```

### Excluir pedido

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/orders/1" -Method Delete
```

## Modelo de pedido

```json
{
    "id": 1,
    "client": "Carlos",
    "item": "Cappuccino",
    "status": "pendente"
}
```

Os status permitidos são:

- pendente
- pronto
- cancelado

Os pedidos são armazenados em memória e serão perdidos quando o servidor for encerrado.


## Exemplos utilizando cURL

Inicie o servidor no diretório do projeto com `npm start`.

Os comandos abaixo utilizam a sintaxe do Bash e podem ser
executados no Git Bash. Os exemplos pressupõem um servidor
recém-iniciado e devem ser executados na ordem apresentada.

### Cadastrar pedido

```bash
curl -i -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"client":"Carlos","item":"Cappuccino"}'
```

### Listar pedidos

```bash
curl -i http://localhost:3000/orders
```

### Consultar pedido por ID

```bash
curl -i http://localhost:3000/orders/1
```

### Filtrar pedidos

```bash
curl -i "http://localhost:3000/orders?status=pendente"
```

### Atualizar status

```bash
curl -i -X PATCH http://localhost:3000/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"pronto"}'
```

### Excluir pedido

```bash
curl -i -X DELETE http://localhost:3000/orders/1
```

### Consultar rota inexistente

```bash
curl -i http://localhost:3000/invalid
```


## Testes automatizados

Inicie o servidor em um terminal:

```bash
npm start
```

Em outro terminal, execute:

```bash
npm test
```

Os testes verificam o ciclo de gerenciamento de pedidos, validações, tratamento de erros e códigos de resposta HTTP.

## Autor

Higor Pereira de Carvalho

- Curso: Análise e Desenvolvimento de Sistemas
- Instituição: ULBRA
- Disciplina: Desenvolvimento Back-End
- Atividade: AP2
