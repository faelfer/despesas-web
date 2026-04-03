# Despesas API - Especificacao Spec-Driven Development

## 1. Objetivo da Especificacao
Este documento define, de forma orientada a contrato (spec-driven), todos os endpoints expostos via Swagger/OpenAPI da aplicacao `Despesas API`.

Objetivos:
- Estabelecer contrato HTTP unico para frontend, QA e backend.
- Tornar explicitas regras de autenticacao/autorizacao por endpoint.
- Definir payloads e codigos de resposta esperados.
- Servir como base para testes de contrato e testes de integracao.

## 2. Fontes de Verdade
- OpenAPI/Swagger UI: `/docs`
- OpenAPI JSON: `/q/openapi` (padrao Quarkus) e endpoint publico configurado `/docs.json`
- Recursos JAX-RS (`src/main/java/com/despesas/resource`)

## 3. Convencoes Globais
- Base URL local: `http://localhost:8080`
- Content-Type de request: `application/json`
- Content-Type de response: `application/json` (exceto redirecionamentos)
- Autenticacao: Bearer JWT (`Authorization: Bearer <token>`)
- IDs principais: `UUID`

### 3.1 Regras de seguranca
Endpoints publicos (sem token):
- `POST /api/auth/login`
- `GET /api/auth/logout`
- `GET /api/auth/info`
- `GET /docs`
- `GET /docs.json`
- `GET /health`

Endpoints protegidos exigem JWT valido. Alguns exigem role especifica:
- Role `user`: categorias, despesas, itens, `/api/usuarios/me`
- Role `admin`: gerenciamento de usuarios (`/api/usuarios` e `/api/usuarios/keycloak`)

### 3.2 Contrato de erro padrao
Formato padrao de erro:

```json
{
  "status": 400,
  "message": "descricao do erro",
  "timestamp": "2026-04-03T10:15:30"
}
```

Possiveis codigos globais:
- `400` erro de validacao/entrada
- `401` nao autenticado/credenciais invalidas
- `403` sem permissao (role insuficiente)
- `404` recurso nao encontrado
- `500` erro interno

### 3.3 Contrato de paginacao
Endpoints paginados retornam:

```json
{
  "items": [],
  "page": 0,
  "pageSize": 20,
  "totalItems": 0,
  "totalPages": 0
}
```

Regras:
- `page` default: `0`
- `pageSize` default: `20`
- `pageSize` maximo: `100`

## 4. Modelos de Dados (Resumo)

### 4.1 Requests
- `LoginRequest`
  - `username` (string, obrigatorio)
  - `password` (string, obrigatorio)

- `CategoriaRequest`
  - `nome` (string, obrigatorio, max 100)
  - `descricao` (string, opcional, max 500)

- `ItemRequest`
  - `nome` (string, obrigatorio, max 255)
  - `descricao` (string, opcional, max 500)
  - `valor` (decimal, obrigatorio, > 0)

- `ItemDespesaRequest`
  - `itemId` (UUID, obrigatorio)
  - `unidades` (int, obrigatorio, min 1)
  - `valorPorUnidade` (decimal, obrigatorio, > 0)

- `DespesaRequest`
  - `categoriaId` (UUID, obrigatorio)
  - `itens` (lista de `ItemDespesaRequest`, opcional)

- `KeycloakUserRequest`
  - `username` (string, obrigatorio)
  - `email` (string, obrigatorio, formato email)
  - `firstName` (string, obrigatorio)
  - `lastName` (string, obrigatorio)
  - `password` (string, obrigatorio)

### 4.2 Responses
- `LoginResponse`: `access_token`, `refresh_token`, `token_type`, `expires_in`
- `CategoriaResponse`: `id`, `dataCriacao`, `nome`, `descricao`
- `ItemResponse`: `id`, `dataCriacao`, `nome`, `descricao`, `valor`
- `ItemDespesaResponse`: `id`, `dataCriacao`, `unidades`, `valorPorUnidade`, `item`
- `DespesaResponse`: `id`, `dataCriacao`, `valorTotal`, `categoria`, `itens`
- `UsuarioResponse`: `id`, `dataCriacao`, `nomeCompleto`, `email`, `keycloakId`
- `AuthInfoResponse`: `authServerUrl`, `clientId`, `scopes`
- `TokenInfoResponse`: `tokenInfo` (mapa com claims do JWT)

## 5. Especificacao dos Endpoints

## 5.1 Autenticacao (`/api/auth`)

### 5.1.1 POST /api/auth/login
- Objetivo: autenticar usuario no Keycloak e retornar tokens.
- Autenticacao: publica.
- Request body: `LoginRequest`.
- Respostas:
  - `200`: `LoginResponse`
  - `400`: username/password ausente
  - `401`: credenciais invalidas
  - `502`: falha de comunicacao com Keycloak

Exemplo request:

```json
{
  "username": "usuario@email.com",
  "password": "senha123"
}
```

### 5.1.2 GET /api/auth/logout
- Objetivo: iniciar fluxo de logout OIDC no Keycloak.
- Autenticacao: publica.
- Query params:
  - `redirect_uri` (opcional)
- Respostas:
  - `302`: redireciona para endpoint de logout do Keycloak

### 5.1.3 GET /api/auth/info
- Objetivo: expor configuracao OIDC necessaria para clientes.
- Autenticacao: publica.
- Respostas:
  - `200`: `AuthInfoResponse`

### 5.1.4 GET /api/auth/token-info
- Objetivo: retornar claims do JWT corrente.
- Autenticacao: JWT valido.
- Respostas:
  - `200`: `TokenInfoResponse`
  - `401`: token ausente/invalido

## 5.2 Categorias (`/api/categorias`)
Requer role `user`.

### 5.2.1 GET /api/categorias
- Objetivo: listar categorias do usuario autenticado.
- Query params:
  - `nome` (opcional, filtro por nome)
  - `page` (opcional, default 0)
  - `pageSize` (opcional, default 20, max 100)
- Respostas:
  - `200`: `PageResponse<CategoriaResponse>`

### 5.2.2 GET /api/categorias/{id}
- Objetivo: buscar categoria por ID.
- Path params:
  - `id` (UUID)
- Respostas:
  - `200`: `CategoriaResponse`
  - `404`: categoria nao encontrada

### 5.2.3 POST /api/categorias
- Objetivo: criar categoria.
- Request body: `CategoriaRequest`.
- Respostas:
  - `201`: `CategoriaResponse` + header `Location`
  - `400`: erro de validacao

### 5.2.4 PUT /api/categorias/{id}
- Objetivo: atualizar categoria.
- Path params:
  - `id` (UUID)
- Request body: `CategoriaRequest`.
- Respostas:
  - `200`: `CategoriaResponse`
  - `400`: erro de validacao
  - `404`: categoria nao encontrada

### 5.2.5 DELETE /api/categorias/{id}
- Objetivo: remover categoria.
- Path params:
  - `id` (UUID)
- Respostas:
  - `204`: removido com sucesso
  - `404`: categoria nao encontrada

## 5.3 Despesas (`/api/despesas`)
Requer role `user`.

### 5.3.1 GET /api/despesas
- Objetivo: listar despesas do usuario com filtros.
- Query params:
  - `categoriaId` (UUID, opcional)
  - `valorMin` (decimal, opcional)
  - `valorMax` (decimal, opcional)
  - `page` (opcional, default 0)
  - `pageSize` (opcional, default 20, max 100)
- Respostas:
  - `200`: `PageResponse<DespesaResponse>`

### 5.3.2 GET /api/despesas/{id}
- Objetivo: buscar despesa por ID (inclui itens).
- Path params:
  - `id` (UUID)
- Respostas:
  - `200`: `DespesaResponse`
  - `404`: despesa nao encontrada

### 5.3.3 POST /api/despesas
- Objetivo: criar despesa e calcular valor total automaticamente.
- Request body: `DespesaRequest`.
- Respostas:
  - `201`: `DespesaResponse` + header `Location`
  - `400`: erro de validacao

### 5.3.4 PUT /api/despesas/{id}
- Objetivo: atualizar despesa e recalcular valor total.
- Path params:
  - `id` (UUID)
- Request body: `DespesaRequest`.
- Respostas:
  - `200`: `DespesaResponse`
  - `400`: erro de validacao
  - `404`: despesa nao encontrada

### 5.3.5 DELETE /api/despesas/{id}
- Objetivo: remover despesa e itens vinculados.
- Path params:
  - `id` (UUID)
- Respostas:
  - `204`: removida com sucesso
  - `404`: despesa nao encontrada

## 5.4 Itens (`/api/itens`)
Requer role `user`.

### 5.4.1 GET /api/itens
- Objetivo: listar itens do catalogo global.
- Query params:
  - `nome` (opcional)
  - `page` (opcional, default 0)
  - `pageSize` (opcional, default 20, max 100)
- Respostas:
  - `200`: `PageResponse<ItemResponse>`

### 5.4.2 GET /api/itens/{id}
- Objetivo: buscar item por ID.
- Path params:
  - `id` (UUID)
- Respostas:
  - `200`: `ItemResponse`
  - `404`: item nao encontrado

### 5.4.3 POST /api/itens
- Objetivo: criar item no catalogo.
- Request body: `ItemRequest`.
- Respostas:
  - `201`: `ItemResponse` + header `Location`
  - `400`: erro de validacao

### 5.4.4 PUT /api/itens/{id}
- Objetivo: atualizar item existente.
- Path params:
  - `id` (UUID)
- Request body: `ItemRequest`.
- Respostas:
  - `200`: `ItemResponse`
  - `400`: erro de validacao
  - `404`: item nao encontrado

### 5.4.5 DELETE /api/itens/{id}
- Objetivo: remover item.
- Path params:
  - `id` (UUID)
- Respostas:
  - `204`: removido com sucesso
  - `404`: item nao encontrado

## 5.5 Usuarios (`/api/usuarios`)

### 5.5.1 GET /api/usuarios/me
- Objetivo: retornar usuario autenticado e criar registro local no primeiro acesso.
- Autorizacao: role `user`.
- Respostas:
  - `200`: `UsuarioResponse`

### 5.5.2 GET /api/usuarios
- Objetivo: listar usuarios locais.
- Autorizacao: role `admin`.
- Respostas:
  - `200`: `UsuarioResponse[]`

### 5.5.3 GET /api/usuarios/keycloak
- Objetivo: listar usuarios do Keycloak.
- Autorizacao: role `admin`.
- Respostas:
  - `200`: lista de `UserRepresentation` (payload do Keycloak)

### 5.5.4 POST /api/usuarios/keycloak
- Objetivo: criar usuario no Keycloak com role `user`.
- Autorizacao: role `admin`.
- Request body: `KeycloakUserRequest`.
- Respostas:
  - `201`: criado com sucesso + header `Location`
  - `400`: erro de validacao

### 5.5.5 DELETE /api/usuarios/keycloak/{id}
- Objetivo: remover usuario do Keycloak por ID.
- Autorizacao: role `admin`.
- Path params:
  - `id` (string, ID do Keycloak)
- Respostas:
  - `204`: removido com sucesso

## 6. Matriz Consolidada de Endpoints

| Metodo | Endpoint | Publico | Role Necessaria | Retorno principal |
|---|---|---|---|---|
| POST | /api/auth/login | Sim | - | LoginResponse |
| GET | /api/auth/logout | Sim | - | 302 redirect |
| GET | /api/auth/info | Sim | - | AuthInfoResponse |
| GET | /api/auth/token-info | Nao | JWT | TokenInfoResponse |
| GET | /api/categorias | Nao | user | PageResponse<CategoriaResponse> |
| GET | /api/categorias/{id} | Nao | user | CategoriaResponse |
| POST | /api/categorias | Nao | user | CategoriaResponse |
| PUT | /api/categorias/{id} | Nao | user | CategoriaResponse |
| DELETE | /api/categorias/{id} | Nao | user | 204 |
| GET | /api/despesas | Nao | user | PageResponse<DespesaResponse> |
| GET | /api/despesas/{id} | Nao | user | DespesaResponse |
| POST | /api/despesas | Nao | user | DespesaResponse |
| PUT | /api/despesas/{id} | Nao | user | DespesaResponse |
| DELETE | /api/despesas/{id} | Nao | user | 204 |
| GET | /api/itens | Nao | user | PageResponse<ItemResponse> |
| GET | /api/itens/{id} | Nao | user | ItemResponse |
| POST | /api/itens | Nao | user | ItemResponse |
| PUT | /api/itens/{id} | Nao | user | ItemResponse |
| DELETE | /api/itens/{id} | Nao | user | 204 |
| GET | /api/usuarios/me | Nao | user | UsuarioResponse |
| GET | /api/usuarios | Nao | admin | UsuarioResponse[] |
| GET | /api/usuarios/keycloak | Nao | admin | UserRepresentation[] |
| POST | /api/usuarios/keycloak | Nao | admin | 201 + Location |
| DELETE | /api/usuarios/keycloak/{id} | Nao | admin | 204 |

## 7. Criterios de Aceite (Spec-Driven)
Para considerar esta especificacao atendida:
- Todo endpoint listado acima deve estar visivel no Swagger UI.
- Contratos de request/response devem bater com DTOs e codigos HTTP definidos.
- Endpoints publicos devem ser acessiveis sem token.
- Endpoints protegidos devem rejeitar acesso sem JWT com `401`/`403` conforme regra de autorizacao.
- Validacoes de campo devem retornar `400` no formato `ErrorResponse`.

## 8. Rastreabilidade
Origem da especificacao:
- `AuthResource`
- `CategoriaResource`
- `DespesaResource`
- `ItemResource`
- `UsuarioResource`
- Configuracoes de seguranca e OpenAPI em `application.properties`
