# MatchMetrics — Back-end

API REST desenvolvida em **NestJS** para gerenciamento de campeonatos, regiões, times, partidas e contas de usuários do **MatchMetrics**, com autenticação baseada em JWT e tokens de atualização (*refresh tokens*) e documentação interativa via **Swagger / OpenAPI**.

---

## Sumário

- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Execução e Scripts](#execução-e-scripts)
- [Documentação Interativa (Swagger / OpenAPI)](#documentação-interativa-swagger--openapi)
- [Autenticação, Sessões e Controle de Acesso](#autenticação-sessões-e-controle-de-acesso)
- [Formato Padrão de Respostas](#formato-padrão-de-respostas)
- [Referência de Endpoints](#referência-de-endpoints)
- [Códigos de Erro](#códigos-de-erro)
- [Estrutura do Projeto](#estrutura-do-projeto)

---

## Tecnologias

- **[NestJS 11](https://nestjs.com/)** & **TypeScript**
- **[Prisma ORM](https://www.prisma.io/)** com **PostgreSQL**
- **[Zod](https://zod.dev/)** para validação de variáveis de ambiente, parâmetros, queries e corpos de requisição
- **[@nestjs/jwt](https://github.com/nestjs/jwt)** & **bcrypt** para geração/verificação de JWT e hash de senhas
- **[@nestjs/schedule](https://docs.nestjs.com/techniques/task-scheduling)** para limpeza periódica de sessões expiradas
- **[@nestjs/swagger](https://docs.nestjs.com/openapi/introduction)** para documentação OpenAPI 3 e interface Swagger UI

---

## Pré-requisitos

- **Node.js** (v20+ recomendado)
- **pnpm** (`10.10.0`)
- **PostgreSQL** em execução

---

## Instalação e Configuração

1. **Clone o repositório e instale as dependências:**

   ```bash
   git clone <url-do-repositorio>
   cd matchmetrics-backend
   pnpm install
   ```

2. **Configure as variáveis de ambiente:**

   Crie um arquivo `.env` na raiz do projeto (validado na inicialização pelo módulo `EnvModule` via `src/env/env.schema.ts`):

   | Variável        | Obrigatória | Padrão | Regras / Descrição |
   | --------------- | ----------- | ------ | ------------------ |
   | `DATABASE_URL`  | Sim         | —      | URL válida de conexão com o PostgreSQL. |
   | `JWT_SECRET`    | Sim         | —      | Chave secreta para assinatura de JWT (mínimo de **64 caracteres**). |
   | `ROOT_EMAIL`    | Sim         | —      | E-mail válido para o usuário administrador inicial (*root*). |
   | `ROOT_PASSWORD` | Sim         | —      | Senha do usuário *root*: entre 8 e 255 caracteres, contendo pelo menos 1 letra maiúscula, 1 letra minúscula, 1 número e 1 caractere especial (`!@#$%^&*()_+-=[]{};':"\|,.<>/?`). |
   | `PORT`          | Não         | `3000` | Porta HTTP em que o servidor será iniciado. |

   Exemplo de `.env`:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/matchmetrics?schema=public"
   JWT_SECRET="substitua-por-uma-chave-secreta-aleatoria-com-pelo-menos-64-caracteres"
   ROOT_EMAIL="admin@matchmetrics.local"
   ROOT_PASSWORD="RootPassword1!"
   PORT=3000
   ```

3. **Gere o Prisma Client e sincronize o banco de dados:**

   ```bash
   pnpm exec prisma generate
   pnpm exec prisma db push
   ```

   > **Usuário administrador inicial (*root*):** Ao iniciar a aplicação (`AdminService.onApplicationBootstrap`), caso ainda não exista nenhum usuário com papel `ADMIN` no banco, o sistema cria automaticamente a conta utilizando `ROOT_EMAIL` e `ROOT_PASSWORD`. Se o e-mail já estiver em uso por outro usuário, a inicialização falha com `RootCredentialsConflictError` (`E009`).

---

## Execução e Scripts

| Script             | Comando                 | Descrição |
| ------------------ | ----------------------- | --------- |
| Desenvolvimento    | `pnpm run start:dev`    | Inicia em modo *watch*. |
| Execução padrão    | `pnpm run start`        | Inicia a aplicação sem *watch*. |
| Debug              | `pnpm run start:debug`  | Inicia em modo *debug* com *watch*. |
| Build              | `pnpm run build`        | Compila o projeto TypeScript para `dist/`. |
| Produção           | `pnpm run start:prod`   | Executa `node dist/main`. |
| Lint               | `pnpm run lint`         | Executa ESLint com correção automática. |
| Formatação         | `pnpm run format`       | Formata `src/**/*.ts` e `test/**/*.ts` com Prettier. |
| Testes unitários   | `pnpm run test`         | Executa os testes unitários com Jest. |
| Cobertura          | `pnpm run test:cov`     | Executa os testes com relatório de cobertura. |
| Testes E2E         | `pnpm run test:e2e`     | Executa os testes end-to-end (`test/jest-e2e.json`). |

---

## Documentação Interativa (Swagger / OpenAPI)

Com a aplicação em execução (ex.: na porta padrão `3000`):

- **Swagger UI:** `http://localhost:3000/docs`
- **Especificação OpenAPI (JSON):** `http://localhost:3000/docs-json`

Para testar rotas protegidas no Swagger UI:

1. Faça login em `POST /log-in`.
2. Copie os valores retornados nos cabeçalhos da resposta HTTP:
   - `Authorization` (remova o prefixo `Bearer ` ao colar no campo `access-token` do botão **Authorize**)
   - `X-Refresh-Token` (cole no campo `refresh-token` do botão **Authorize**)

---

## Autenticação, Sessões e Controle de Acesso

### Cabeçalhos de Sessão

As sessões utilizam dois cabeçalhos HTTP:

- `Authorization: Bearer <accessToken>` — JWT assinado com `JWT_SECRET`, com expiração de **5 minutos**.
- `X-Refresh-Token: <refreshToken>` — Token aleatório armazenado na tabela `Session`, com expiração de **30 dias**.

### Rotação Automática e Limpeza

- No login (`POST /log-in`), a API cria uma sessão no banco e retorna ambos os tokens nos cabeçalhos `Authorization` e `X-Refresh-Token` da resposta.
- Em rotas protegidas (`AuthGuard`), se o `accessToken` estiver ausente, inválido ou expirado, mas `X-Refresh-Token` for válido e atender ao nível de acesso exigido, a sessão é **rotacionada atomicamente**: um novo `accessToken` e um novo `refreshToken` são emitidos nos cabeçalhos da resposta.
- No logout (`POST /log-out`), o cabeçalho `X-Refresh-Token` é necessário para remover a sessão do banco; a resposta limpa os cabeçalhos `Authorization` e `X-Refresh-Token` (`""`).
- Uma tarefa agendada (`@Cron(CronExpression.EVERY_HOUR)`) remove sessões expiradas automaticamente a cada hora.

### Papéis e Hierarquia

| Papel   | Hierarquia | Decorador          | Descrição |
| ------- | ---------- | ------------------ | --------- |
| `guest` | `0`        | `@Public()`        | Acesso público (sem autenticação obrigatória). |
| `user`  | `1`        | `@Authenticated()` | Requer usuário autenticado (`USER` ou `ADMIN`). |
| `admin` | `2`        | `@AdminOnly()`     | Requer usuário administrador (`ADMIN`). |

### CORS

Configurado globalmente em `src/main.ts`:
- `origin: '*'`
- `allowedHeaders`: `['Content-Type', 'Authorization', 'X-Refresh-Token']`
- `exposedHeaders`: `['Authorization', 'X-Refresh-Token']`

---

## Formato Padrão de Respostas

### Sucesso (`SuccessResponseBody`)

Sem dados (`NoDataSuccessResponseBody`):

```json
{
  "statusCode": 200,
  "timestamp": "2026-01-01T12:00:00.000Z",
  "message": "Operation completed successfully"
}
```

Com dados (`SuccessResponseBody<T>`):

```json
{
  "statusCode": 200,
  "timestamp": "2026-01-01T12:00:00.000Z",
  "message": "Operation completed successfully",
  "data": {}
}
```

### Erro (`ErrorResponseBody`)

Capturado globalmente por `ExceptionFilter`:

```json
{
  "statusCode": 400,
  "timestamp": "2026-01-01T12:00:00.000Z",
  "errorCode": "E002",
  "message": "Validation error"
}
```

---

## Referência de Endpoints

### Visão Geral das Rotas

| Recurso       | Método   | Rota                             | Acesso        | Status |
| ------------- | -------- | -------------------------------- | ------------- | ------ |
| Auth          | `POST`   | `/sign-up`                       | Público       | `201`  |
| Auth          | `POST`   | `/log-in`                        | Público       | `200`  |
| Auth          | `POST`   | `/log-out`                       | Autenticado   | `200`  |
| Auth          | `GET`    | `/auth/status`                   | Público       | `200`  |
| Auth          | `GET`    | `/whoami`                        | Autenticado   | `200`  |
| Users         | `DELETE` | `/users/me`                      | Autenticado   | `200`  |
| Admin         | `POST`   | `/admin/promote-user/:email`     | Administrador | `200`  |
| Championships | `GET`    | `/championships`                 | Público*      | `200`  |
| Championships | `GET`    | `/championships/:slug`           | Público       | `200`  |
| Championships | `GET`    | `/championships/:slug/matches`   | Público       | `200`  |
| Championships | `POST`   | `/championships`                 | Administrador | `201`  |
| Championships | `PUT`    | `/championships/:slug`           | Administrador | `200`  |
| Championships | `DELETE` | `/championships/:slug`           | Administrador | `200`  |
| Regions       | `POST`   | `/region`                        | Administrador | `201`  |
| Regions       | `PUT`    | `/region/:slug`                  | Administrador | `200`  |
| Regions       | `DELETE` | `/region/:slug`                  | Administrador | `200`  |
| Teams         | `POST`   | `/team`                          | Administrador | `201`  |
| Teams         | `PUT`    | `/team/:slug`                    | Administrador | `200`  |
| Teams         | `DELETE` | `/team/:slug`                    | Administrador | `200`  |
| Matches       | `POST`   | `/match`                         | Administrador | `201`  |
| Matches       | `PUT`    | `/match/:id`                     | Administrador | `200`  |
| Matches       | `DELETE` | `/match/:id`                     | Administrador | `200`  |

\* `GET /championships` é público, porém exige autenticação caso a query `favorited` seja informada (`E006`).

> **Nota sobre `/championships`:** `ChampionshipController` está implementado em `src/championship/championship.controller.ts` (incluindo seus decoradores Swagger), porém atualmente não está registrado em `controllers` dentro de `src/championship/championship.module.ts`. Por isso, suas 6 rotas não são montadas em tempo de execução nem exibidas em `/docs` até que o controller seja registrado no módulo.

---

### Auth

#### `POST /sign-up`
Registra um novo usuário com papel padrão `USER`.
- **Acesso:** Público
- **Body:**
  - `email` (`string`, e-mail válido)
  - `password` (`string`, 8–255 caracteres, ao menos 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial)
- **Respostas:** `201` (`NoDataSuccessResponseBody`), `400` (`E002`), `409` (`E001`)

#### `POST /log-in`
Autentica um usuário e cria uma sessão retornando `Authorization` e `X-Refresh-Token` nos headers da resposta.
- **Acesso:** Público
- **Body:**
  - `email` (`string`, e-mail válido)
  - `password` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E005`), `404` (`E003`)

#### `POST /log-out`
Encerra a sessão atual removendo o refresh token do banco e limpando os headers de token na resposta.
- **Acesso:** Autenticado (requer `X-Refresh-Token`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `401` (`E004`)

#### `GET /auth/status`
Verifica se os cabeçalhos da requisição correspondem a um token JWT ou refresh token válido.
- **Acesso:** Público (autenticação opcional)
- **Respostas:** `200` (`{ authenticated: boolean }`)

#### `GET /whoami`
Retorna os dados do usuário autenticado (`id`, `email`, `role`).
- **Acesso:** Autenticado
- **Respostas:** `200` (`{ id: string, email: string, role: string }`), `401` (`E004`), `404` (`E003`)

---

### Users

#### `DELETE /users/me`
Valida a senha atual do usuário autenticado, encerra a sessão e remove a conta.
- **Acesso:** Autenticado (requer `X-Refresh-Token` para encerrar a sessão)
- **Body:**
  - `password` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`, `E005`)

---

### Admin

#### `POST /admin/promote-user/:email`
Promove o usuário identificado pelo e-mail ao papel `ADMIN`.
- **Acesso:** Administrador
- **Params:**
  - `email` (`string`, e-mail válido)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`, `E007`), `401` (`E004`), `404` (`E003`)

---

### Championships

> **Observação:** Atualmente `ChampionshipController` não está listado em `controllers` em `src/championship/championship.module.ts`; as especificações abaixo refletem a implementação do controller e seus decoradores Swagger.

#### `GET /championships`
Lista campeonatos ordenados por nome com suporte a filtros e paginação (10 itens por página).
- **Acesso:** Público (ou Autenticado quando `favorited` for informado)
- **Query Params (todos opcionais):**
  - `search` (`string`) — busca por nome (case-insensitive)
  - `year` (`number`) — filtra pelo ano contido na temporada
  - `regionSlug` (`string`) — filtra pelo slug da região
  - `favorited` (`'true' | 'false'`) — requer autenticação (`E006` se não autenticado)
  - `page` (`number`) — página (10 itens por página)
- **Respostas:** `200` (`ChampionshipWithCountryAndFavoritedStatus[]`), `400` (`E002`), `401` (`E006`)

#### `GET /championships/:slug`
Busca os detalhes de um campeonato pelo `slug`, incluindo sua `region`.
- **Acesso:** Público
- **Params:** `slug` (`string`)
- **Respostas:** `200` (`ChampionshipWithRegion`), `400` (`E002`), `404` (`E010`)

#### `GET /championships/:slug/matches`
Lista as partidas de um campeonato ordenadas por data decrescente.
- **Acesso:** Público
- **Params:** `slug` (`string`)
- **Query Params (todos opcionais):**
  - `search` (`string`) — busca por nome do time mandante ou visitante
  - `minDate` (`date`) — data mínima
  - `maxDate` (`date`) — data máxima
  - `page` (`number`) — página (10 itens por página)
- **Respostas:** `200` (`MatchWithTeams[]`), `400` (`E002`), `404` (`E010`)

#### `POST /championships`
Cria um novo campeonato vinculado a uma região existente.
- **Acesso:** Administrador
- **Body:**
  - `name` (`string`, 3–255 caracteres)
  - `slug` (`string`, 3–255 caracteres, apenas `[a-z0-9-]`)
  - `season` (`string`, formato `YYYY` ou `YYYY-YYYY`)
  - `regionSlug` (`string`)
- **Respostas:** `201` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E012`), `409` (`E011`)

#### `PUT /championships/:slug`
Atualiza os dados de um campeonato existente.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Body (todos opcionais):** `name`, `newSlug`, `season`, `regionSlug`
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E010`, `E012`), `409` (`E011`)

#### `DELETE /championships/:slug`
Remove um campeonato pelo `slug`.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E010`)

---

### Regions

#### `POST /region`
Cria uma nova região.
- **Acesso:** Administrador
- **Body:**
  - `name` (`string`, 3–255 caracteres)
  - `slug` (`string`, 3–255 caracteres, apenas `[a-z0-9-]`)
  - `flag` (`string`, URL válida)
- **Respostas:** `201` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `409` (`E013`)

#### `PUT /region/:slug`
Atualiza os dados de uma região existente.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Body (todos opcionais):** `name`, `newSlug`, `flag`
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E012`), `409` (`E013`)

#### `DELETE /region/:slug`
Remove uma região pelo `slug`.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E012`)

---

### Teams

#### `POST /team`
Cria um novo time.
- **Acesso:** Administrador
- **Body:**
  - `name` (`string`, 3–255 caracteres)
  - `slug` (`string`, 3–255 caracteres, apenas `[a-z0-9-]`)
  - `shield` (`string`, URL válida)
- **Respostas:** `201` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `409` (`E015`)

#### `PUT /team/:slug`
Atualiza os dados de um time existente.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Body (todos opcionais):** `name`, `newSlug`, `shield`
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E014`), `409` (`E015`)

#### `DELETE /team/:slug`
Remove um time pelo `slug`.
- **Acesso:** Administrador
- **Params:** `slug` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E014`)

---

### Matches

#### `POST /match`
Cria uma nova partida associada a um campeonato e dois times existentes, retornando o `id` gerado.
- **Acesso:** Administrador
- **Body:**
  - `championshipSlug` (`string`)
  - `homeTeam`: `{ slug: string, goals: number, penalties?: number }`
  - `awayTeam`: `{ slug: string, goals: number, penalties?: number }`
  - `date` (`date`)
- **Respostas:** `201` (`{ id: string }`), `400` (`E002`), `401` (`E004`), `404` (`E010`, `E014`)

#### `PUT /match/:id`
Atualiza os dados de uma partida existente.
- **Acesso:** Administrador
- **Params:** `id` (`string`)
- **Body (todos opcionais):** `championshipSlug`, `homeTeam`, `awayTeam`, `date`
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E016`, `E010`, `E014`)

#### `DELETE /match/:id`
Remove uma partida pelo `id`.
- **Acesso:** Administrador
- **Params:** `id` (`string`)
- **Respostas:** `200` (`NoDataSuccessResponseBody`), `400` (`E002`), `401` (`E004`), `404` (`E016`)

---

## Códigos de Erro

| Código | Nome                                | Status HTTP | Descrição |
| ------ | ----------------------------------- | ----------- | --------- |
| `E000` | `UNKNOWN`                           | `500`       | Erro interno desconhecido no servidor. |
| `E001` | `EMAIL_ALREADY_IN_USE`              | `409`       | O e-mail informado já está em uso por outro usuário. |
| `E002` | `VALIDATION_ERROR`                  | `400`       | Erro de validação nos parâmetros, queries ou corpo da requisição. |
| `E003` | `USER_DOES_NOT_EXIST`               | `404`       | O usuário especificado não existe no banco de dados. |
| `E004` | `ROLE_UNAUTHORIZED`                 | `401`       | O papel atual do usuário é inferior ao exigido pela rota (ou sessão inválida). |
| `E005` | `INVALID_CREDENTIALS`               | `401`       | As credenciais informadas são inválidas. |
| `E006` | `PARAMETER_REQUIRES_AUTHENTICATION` | `401`       | O parâmetro informado requer autenticação para ser utilizado. |
| `E007` | `USER_ALREADY_HAS_THIS_ROLE`        | `400`       | O usuário informado já possui o papel atribuído. |
| `E008` | `ROOT_CREDENTIALS_NOT_DEFINED`      | `500`       | Código reservado para credenciais root não definidas. |
| `E009` | `ROOT_CREDENTIALS_CONFLICT`         | `500`       | Conflito ao criar o usuário root porque já existe usuário com essas credenciais. |
| `E010` | `CHAMPIONSHIP_NOT_FOUND`            | `404`       | Campeonato não encontrado. |
| `E011` | `CHAMPIONSHIP_SLUG_ALREADY_IN_USE`  | `409`       | O slug do campeonato já está em uso. |
| `E012` | `REGION_NOT_FOUND`                  | `404`       | Região não encontrada. |
| `E013` | `REGION_SLUG_ALREADY_IN_USE`        | `409`       | O slug da região já está em uso. |
| `E014` | `TEAM_NOT_FOUND`                    | `404`       | Time não encontrado. |
| `E015` | `TEAM_SLUG_ALREADY_IN_USE`          | `409`       | O slug do time já está em uso. |
| `E016` | `MATCH_NOT_FOUND`                   | `404`       | Partida não encontrada. |

---

## Estrutura do Projeto

```text
├── prisma/
│   └── schema.prisma            # Modelos User, Session, Championship, Region, Team e Match
├── src/
│   ├── admin/                   # Promoção de usuários e criação automática do admin root
│   ├── auth/                    # Cadastro, login, logout, status, whoami, JWT, sessões e guards
│   ├── championship/            # Listagem, detalhes, partidas e CRUD de campeonatos
│   ├── common/                  # Erros, exceções HTTP, bodies de resposta e utilitários
│   ├── env/                     # Validação e leitura de variáveis de ambiente
│   ├── exception-filter/        # Filtro global de exceções (ErrorResponseBody)
│   ├── match/                   # CRUD de partidas
│   ├── prisma/                  # Integração com Prisma Client
│   ├── region/                  # CRUD de regiões
│   ├── swagger/                 # Configuração do Swagger/OpenAPI e DTOs compartilhados
│   ├── team/                    # CRUD de times
│   ├── user/                    # Gerenciamento da conta do usuário autenticado
│   ├── zod-validation/          # Pipe de validação com Zod
│   ├── app.module.ts
│   └── main.ts
└── test/                        # Configuração e testes E2E
```
