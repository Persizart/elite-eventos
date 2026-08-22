# Elite Eventos

Plataforma full stack para criação, venda e validação de ingressos.

[Ver aplicação publicada](https://elite-eventos.vercel.app)

## Funcionalidades

- Catálogo público com busca e filtro por localização.
- Painel para criação, publicação e gerenciamento de eventos.
- Reserva de ingressos com controle de disponibilidade.
- Pagamento simulado com aprovação e recusa.
- Emissão de ingresso com QR Code e código manual.
- Compartilhamento de ingressos por link.
- Portaria com validação e proteção contra uso duplicado.
- Autenticação e autorização por perfil: cliente, organizador e portaria.

## Tecnologias

**Frontend:** React, TypeScript, Vite, React Router e Axios.

**Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT e Zod.

**Qualidade:** Oxlint, Prettier, Vitest, Node Test Runner e GitHub Actions.

## Executando localmente

### Pré-requisitos

- Node.js 22 ou superior
- Docker
- Chave de API da TMDb

### Banco de dados

```bash
docker compose up -d
```

### Backend

```bash
cd backend
npm install
```

Copie `.env.example` para `.env` e configure os valores necessários.

```bash
npm run prisma:generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

A API estará disponível em `http://localhost:3333`.

### Frontend

```bash
cd frontend
npm install
```

Copie `.env.example` para `.env`.

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

## Contas de demonstração

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Organizador | `organizador@eliteeventos.dev` | `Dev@1234` |
| Cliente | `cliente1@eliteeventos.dev` | `Dev@1234` |
| Portaria | `portaria@eliteeventos.dev` | `Dev@1234` |

## Pagamento simulado

Nenhuma cobrança real é realizada e os dados do cartão não são armazenados.

- Aprovado: `4242424242424242`
- Recusado: `4000000000000000`

## Qualidade

```bash
cd backend
npm run quality

cd ../frontend
npm run quality
```

Esses comandos executam lint, verificação de formatação, testes, TypeScript e build. O mesmo processo é executado automaticamente pelo GitHub Actions.

## Estrutura

O backend é organizado por domínio em módulos de autenticação, eventos, reservas, pagamentos, ingressos e portaria. No frontend, páginas coordenam os dados enquanto hooks e componentes específicos concentram lógica e apresentação.

## Observações

- O pagamento é intencionalmente simulado.
- A reserva funciona por quantidade, sem mapa de assentos.
- IA foi utilizada como apoio em revisão, investigação de erros e documentação.
