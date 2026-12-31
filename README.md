# DaviDev

Portfólio, blog e painel de conteúdo de **Davi Afonso**, desenvolvedor full stack (.NET e React). O site é bilíngue (pt-BR e en), tem tema claro e escuro e foi construído como um produto de software: PRD antes da arquitetura, arquitetura antes do código, e os documentos versionados junto com ele.

**No ar:** [portfolio.davidev.net.br](https://portfolio.davidev.net.br)

> **In English:** this is the source code of my portfolio, blog and CMS. It is a TypeScript monorepo with hexagonal architecture: Next.js 15 hosts the site and a Fastify API, with PostgreSQL on Neon. The site is available [in English](https://portfolio.davidev.net.br/en).

![Página inicial do portfólio, com título, foto e dados de Davi Afonso](apps/web/public/images/projetos/davidev-portfolio-produto.jpg)

## Sumário

- [O que tem aqui](#o-que-tem-aqui)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Comandos](#comandos)
- [Testes e CI](#testes-e-ci)
- [API](#api)
- [Banco de dados](#banco-de-dados)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Deploy](#deploy)
- [Como foi construído](#como-foi-construído)
- [Contato](#contato)

## O que tem aqui

**Site público**

- Projetos com o problema, o que foi entregue, as decisões técnicas e o custo de cada escolha.
- Experiência, forma de trabalho com IA e página de infraestrutura e redes.
- Blog com categorias, tags, sumário do artigo e barra de progresso de leitura.
- Formulário de contato com verificação anti-spam e limite de envios.

**Painel administrativo (`/admin`)**

- Editor de posts em Markdown com pré-visualização e histórico de versões.
- Rascunho, publicação e lixeira com restauração.
- Categorias e tags nos dois idiomas.
- Consulta das mensagens recebidas pelo formulário.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3 |
| API | Fastify 5, Zod, OpenAPI com `@fastify/swagger` |
| Dados | PostgreSQL no Neon (driver HTTP), Drizzle ORM |
| Autenticação | JWT de acesso e refresh token, senhas com bcrypt |
| Serviços | Cloudflare Turnstile, Resend, Plausible |
| Testes | Vitest, PGlite, Playwright, axe-core |
| Qualidade | dependency-cruiser, TypeScript estrito, GitHub Actions |
| Monorepo e deploy | pnpm workspaces, Vercel |

## Arquitetura

É um monolito modular com arquitetura hexagonal. As regras de negócio ficam no centro e não conhecem banco, HTTP nem framework.

```mermaid
flowchart TB
    visitante([Visitante]) --> paginas
    admin([Administrador]) --> painel

    subgraph web["apps/web (Next.js)"]
        paginas["Páginas públicas"]
        painel["Painel /admin"]
        rota["Rota /api/*"]
        raiz["composition-root.ts"]
    end

    painel -->|HTTP| rota
    rota --> http["packages/http<br/>Fastify"]
    paginas -->|chamada direta no servidor| raiz
    raiz -->|monta os casos de uso| app
    http --> app["packages/application<br/>casos de uso e portas"]
    app --> dominio["packages/domain<br/>entidades e regras"]
    infra["packages/infrastructure<br/>Drizzle, Resend, Turnstile"] -->|implementa as portas| app
    raiz -->|injeta os adaptadores| infra
    infra --> neon[("PostgreSQL")]
```

O dado chega por dois caminhos, ambos pelos mesmos casos de uso:

1. **Leitura pública:** as páginas do blog chamam o caso de uso direto no servidor, sem requisição HTTP para a própria API.
2. **Painel e formulário:** o navegador chama `/api/v1/*`, e uma rota do Next.js repassa a requisição ao Fastify.

### Estrutura de pastas

```text
.
├── apps/web/               Site, painel, rota da API e testes de ponta a ponta
├── packages/
│   ├── domain/             Entidades, objetos de valor e eventos, sem dependências externas
│   ├── application/        Casos de uso e portas (interfaces)
│   ├── infrastructure/     Drizzle, migrations, seed, Resend, Turnstile e bcrypt
│   ├── http/               API Fastify, rotas e JWT
│   └── api-client/         Cliente TypeScript gerado pelo Orval
├── design/                 Telas e tokens de referência da interface
├── docs/                   PRD, arquitetura e relatórios
├── specs/                  Especificação, plano, tarefas e contrato OpenAPI
└── .github/workflows/      Pipeline de CI
```

### Regras de dependência

O [`dependency-cruiser`](dependency-cruiser.config.js) reprova o CI quando uma destas regras é quebrada:

| Regra | O que garante |
| --- | --- |
| DEP-1 | `domain` não importa outro pacote nem biblioteca externa |
| DEP-2 | `application` não importa `infrastructure`, `http`, `api-client` nem `apps` |
| DEP-4 | Páginas e componentes não importam `infrastructure`; só o `composition-root.ts` e as rotas de API podem |
| DEP-5 | Nenhum pacote importa `apps/web` |
| Ciclos | Não há dependência circular |

A [constituição do projeto](.specify/memory/constitution.md) define também DEP-3, DEP-6 e DEP-7, que não têm regra automática nessa configuração.

### Decisões principais

As decisões completas, com as alternativas descartadas, estão em [`docs/architecture.md`](docs/architecture.md).

| ADR | Decisão | Custo assumido |
| --- | --- | --- |
| 001 | Monolito modular em um único deploy serverless | Site e API são publicados juntos |
| 002 | Arquitetura hexagonal | Mais arquivos e camadas do que um site deste tamanho exigiria |
| 003 | Duas entradas para os casos de uso: HTTP e chamada direta | Dois caminhos até o dado |
| 004 | Monorepo com pnpm workspaces | Configuração inicial mais elaborada |
| 005 | Eventos de domínio no próprio processo, sem message broker | Sem nova tentativa automática se um evento falhar |

O ADR-005 ainda não está ligado ao fluxo: os eventos existem em `domain`, mas nenhum caso de uso os publica.

## Como rodar

**Pré-requisitos:** Node.js 22 e pnpm 9.15.4 (`corepack enable`).

```bash
git clone https://github.com/DaviAfonso88/Portifolio.git
cd Portifolio
pnpm install
pnpm dev
```

O site abre em [http://localhost:3000](http://localhost:3000). Sem `DATABASE_URL`, o blog roda em memória: dá para navegar, mas nada fica salvo.

### Com banco de dados

1. Crie um banco PostgreSQL no [Neon](https://neon.tech).
2. Copie o modelo de variáveis para as duas pastas que o leem. O Next.js carrega o arquivo de `apps/web`, e as migrations carregam o de `packages/infrastructure`:

   ```bash
   cp .env.example apps/web/.env
   cp .env.example packages/infrastructure/.env
   ```

3. Preencha pelo menos `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` nos dois arquivos. O Git ignora ambos.
4. Crie as tabelas, o administrador e as categorias iniciais:

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

5. Rode `pnpm dev` e entre em [http://localhost:3000/admin](http://localhost:3000/admin).

> [!WARNING]
> Rodar o seed de novo sobrescreve o e-mail e a senha do administrador com os valores das variáveis.

## Variáveis de ambiente

O modelo comentado está em [`.env.example`](.env.example).

| Variável | Para que serve | Sem ela |
| --- | --- | --- |
| `DATABASE_URL` | Conexão com o PostgreSQL | O blog roda em memória; em produção, o build é recusado |
| `JWT_SECRET` | Assina os tokens do painel | Usa um valor padrão público: **obrigatória em produção** |
| `COOKIE_SECRET` | Segredo do plugin de cookies da API | Usa um valor padrão público |
| `RATE_LIMIT_SALT` | Protege os identificadores do limite de envios | Usa um valor padrão público |
| `CRON_SECRET` | Autoriza a manutenção diária | A rota responde 401 |
| `ADMIN_EMAIL` | E-mail do administrador criado pelo seed | Usa o e-mail definido no código do seed |
| `ADMIN_PASSWORD` | Senha do administrador criado pelo seed | O seed não roda |
| `TURNSTILE_SECRET_KEY` | Valida o anti-spam no servidor | A API não valida o token: **obrigatória em produção** |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Exibe o anti-spam no formulário | O formulário avisa que a verificação está indisponível |
| `RESEND_API_KEY` | Envia o alerta de nova mensagem | O e-mail não é enviado |
| `CONTACT_ALERT_EMAIL` | Recebe o alerta de nova mensagem | Usa o e-mail definido no código |

Variáveis que começam com `NEXT_PUBLIC_` entram no build. Configure-as antes do deploy.

## Comandos

Execute na raiz do repositório.

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Inicia o ambiente de desenvolvimento |
| `pnpm build` | Gera o build de produção |
| `pnpm start` | Serve o build gerado |
| `pnpm typecheck` | Verifica os tipos |
| `pnpm arch:check` | Verifica as regras de dependência |
| `pnpm test` | Roda todos os testes do Vitest |
| `pnpm test:unit` | Roda os testes de `domain` e `application` |
| `pnpm test:integration` | Roda os testes de `infrastructure` |
| `pnpm test:coverage` | Mede a cobertura de `domain` e `application` |
| `pnpm test:e2e` | Roda os testes de ponta a ponta no Chromium |
| `pnpm test:a11y` | Roda os testes de acessibilidade |
| `pnpm api:generate` | Gera o cliente da API a partir do OpenAPI |
| `pnpm db:generate` | Cria uma migration a partir do schema |
| `pnpm db:migrate` | Aplica as migrations |
| `pnpm db:seed` | Cria o administrador e as categorias e tags iniciais |

## Testes e CI

A suíte do Vitest tem **202 testes em 24 arquivos** (dezembro de 2026). Os testes de integração usam o PGlite, um PostgreSQL que roda dentro do Node.js, então não exigem banco externo. A cobertura mínima em `domain` e `application` é de 80% de linhas, funções e instruções e 75% de ramificações, conferida por `pnpm test:coverage`.

Cada pull request e cada push na `main` passa por cinco verificações no [GitHub Actions](.github/workflows/ci.yml):

1. Tipos (`pnpm typecheck`)
2. Regras de dependência (`pnpm arch:check`)
3. Testes unitários (`pnpm test:unit`)
4. Testes de integração (`pnpm test:integration`)
5. Build (`pnpm build`)

Os testes de ponta a ponta e de acessibilidade ficam fora do CI. Para rodá-los localmente, instale o navegador uma vez e gere o build antes:

```bash
pnpm --filter @davidev/web exec playwright install chromium
pnpm build
pnpm test:e2e
```

## API

Com o servidor ligado, a especificação fica em `/api/openapi.json`, e a página do Swagger, em `/api/docs`. As rotas principais, todas com o prefixo `/api/v1`:

| Rota | Acesso | Uso |
| --- | --- | --- |
| `GET /health` | Público | Estado da API |
| `GET /posts` e `GET /posts/:locale/:slug` | Público | Artigos publicados |
| `GET /categories` e `GET /tags` | Público | Categorias e tags |
| `POST /contact` | Público | Envio do formulário |
| `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me` | Sessão | Login e sessão do painel |
| `/admin/posts` | Administrador | Posts, publicação, lixeira e versões |
| `/admin/categories` e `/admin/tags` | Administrador | Categorias e tags |
| `/admin/messages` | Administrador | Mensagens recebidas |

O cliente em `packages/api-client` é gerado a partir de [`openapi.yaml`](specs/001-davidev-portfolio/contracts/openapi.yaml). Não edite o arquivo gerado à mão.

## Banco de dados

```mermaid
erDiagram
    admin_user ||--o{ refresh_token : possui
    category ||--o{ post : classifica
    post ||--o{ post_slug : "tem atuais e antigos"
    post ||--o{ post_version : "guarda versões"
    post ||--o{ post_tag : recebe
    tag ||--o{ post_tag : marca
    contact_message {
        uuid id
        text message
        timestamp created_at
    }
    rate_limit_counter {
        varchar key
        timestamp window_start
        int hits
    }
```

- Cada idioma de um artigo é um registro em `post`, e as traduções compartilham o `translation_group_id`.
- Os slugs antigos ficam guardados em `post_slug`, e a API redireciona cada um para o atual com HTTP 301.
- O schema está em [`schema.ts`](packages/infrastructure/src/db/schema.ts).

## Segurança e privacidade

- Content Security Policy com nonce por requisição, HSTS e bloqueio de exibição em iframes.
- Token de acesso com validade de 15 minutos. O refresh token dura 7 dias, em cookie `httpOnly` e `SameSite=Strict`.
- Limite de envios guardado no PostgreSQL, porque a memória não é compartilhada entre funções serverless.
- Conteúdo dos artigos sanitizado antes de aparecer na página.
- Mensagens de contato apagadas após 24 meses por uma rotina diária.

Encontrou uma falha de segurança? Escreva para o [e-mail de contato](#contato) em vez de abrir uma issue pública.

## Deploy

O site roda na Vercel, com `apps/web` como diretório do projeto. Antes do primeiro deploy:

1. Configure as [variáveis de ambiente](#variáveis-de-ambiente) no projeto da Vercel.
2. Aplique as migrations no banco de produção com `pnpm db:migrate`.
3. Rode `pnpm db:seed` uma vez para criar o administrador.

O [`vercel.json`](apps/web/vercel.json) agenda a rotina de manutenção para as 3h UTC. A configuração de DNS para o envio de e-mails está em [`docs/dns-email-deliverability.md`](docs/dns-email-deliverability.md).

## Como foi construído

O projeto segue Spec-Driven Development com o Spec Kit. Agentes de IA implementaram tarefas já especificadas, dentro de regras e verificações definidas antes do código.

| Documento | Conteúdo |
| --- | --- |
| [PRD](docs/prd.md) | Problema, público, escopo e regras de negócio |
| [Arquitetura](docs/architecture.md) | Estrutura, ADRs, riscos e contratos |
| [Constituição](.specify/memory/constitution.md) | Regras que o código não pode quebrar |
| [Especificação](specs/001-davidev-portfolio/spec.md) | Comportamento esperado |
| [Plano](specs/001-davidev-portfolio/plan.md) e [tarefas](specs/001-davidev-portfolio/tasks.md) | Execução técnica |

A versão comentada desse processo está em [Como este site foi construído](https://portfolio.davidev.net.br/pt-BR/como-foi-construido).

## Contato

**Davi Afonso**, Lagoa Santa, MG. Remoto ou híbrido.

- Site: [portfolio.davidev.net.br](https://portfolio.davidev.net.br)
- LinkedIn: [davi-afonso](https://www.linkedin.com/in/davi-afonso)
- GitHub: [DaviAfonso88](https://github.com/DaviAfonso88)
- E-mail: [daviafonso5894@gmail.com](mailto:daviafonso5894@gmail.com)
