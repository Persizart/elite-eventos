Elite Eventos

```text
Deploy do site : https://elite-eventos.vercel.app
```

Plataforma full stack de eventos e ingressos desenvolvida para o Desafio Elite Dev 2026.

O sistema permite que organizadores criem e publiquem eventos a partir de um catálogo externo, clientes reservem e comprem ingressos com pagamento simulado, e usuários de portaria validem ingressos por QR Code ou código manual.

Funcionalidades

Público e cliente

Navegação pelos eventos publicados

Busca de eventos

Filtro por localização

Visualização de data, local, preço e disponibilidade

Cadastro e autenticação de cliente

Reserva por quantidade de ingressos

Pagamento simulado com cenários de aprovação e recusa

Área "Meus ingressos"

QR Code individual por ingresso

Código manual como alternativa ao QR

Compartilhamento de ingresso por link

Organizador

Autenticação com papel ORGANIZER

Busca de filmes no catálogo da TMDb

Criação de eventos em rascunho

Definição de local, cidade, data, preço e capacidade

Publicação de eventos

Edição de eventos

Exclusão de rascunhos

Cancelamento de eventos publicados

Visualização da capacidade e disponibilidade

Portaria

Autenticação com papel GATE

Seleção de cidade

Seleção de evento filtrada pela cidade

Leitura de QR Code pela câmera

Validação por código manual

Retorno para ingresso válido, inválido, já utilizado ou pertencente a outro evento

Proteção contra validação duplicada

Stack

Front-end

React

TypeScript

Vite

React Router

Axios

CSS

Back-end

Node.js

Express

TypeScript

Prisma ORM

PostgreSQL

JWT

bcrypt

Zod

QRCode

TMDb API

Infraestrutura

Docker

Docker Compose

PostgreSQL 16

Estrutura do projeto
```text
elite-tickets/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── lib/
│       ├── middlewares/
│       └── modules/
│           ├── auth/
│           ├── catalog/
│           ├── events/
│           ├── gate/
│           ├── payments/
│           ├── reservations/
│           └── tickets/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── routes/
│       └── services/
├── docker-compose.yml
└── README.md
```
Pré-requisitos

O ambiente utilizado durante o desenvolvimento foi:

Node.js 24

npm

Docker Desktop

Uma chave de API da TMDb

Configuração

Clone o repositório e entre na pasta do projeto:

git clone <URL_DO_REPOSITORIO>
cd elite-tickets

1. Banco de dados

Na raiz do projeto, inicie o PostgreSQL:

docker compose up -d

O Docker Compose utiliza:

Host: localhost
Porta: 5432
Banco: elite_eventos
Usuário: elite
Senha: elite_dev

2. Back-end

Entre na pasta:

cd backend

Instale as dependências:

npm install

Crie um arquivo .env dentro de backend:
```text
DATABASE_URL="postgresql://elite:elite_dev@localhost:5432/elite_eventos?schema=public"
PORT=3333
JWT_SECRET="substitua-por-uma-chave-local"
TMDB_API_KEY="sua-chave-da-tmdb"
TICKET_SECRET="substitua-por-outra-chave-local"
```
Não utilize os valores acima como segredos de produção.

Gere o Prisma Client:

npx prisma generate

Aplique as migrations:

npx prisma migrate deploy

Carregue os dados de teste:

npx prisma db seed

Inicie a API:

npm run dev

A API ficará disponível em:

http://localhost:3333

Health check:

http://localhost:3333/health

3. Front-end

Em outro terminal:

cd frontend
npm install

Crie o arquivo .env dentro de frontend:

VITE_API_URL=http://localhost:3333/api

Inicie o front-end:

npm run dev

O Vite normalmente disponibiliza a aplicação em:

http://localhost:5173

Dados de teste

O seed cria os usuários necessários para percorrer os fluxos da aplicação.

Papel

E-mail

Senha
```text
Organizador

organizador@eliteeventos.dev

Dev@1234
```
```text
Cliente 1

cliente1@eliteeventos.dev

Dev@1234
```
```text
Cliente 2

cliente2@eliteeventos.dev

Dev@1234
```
```text
Portaria

portaria@eliteeventos.dev

Dev@1234
```
O seed também inclui pelo menos um evento publicado com ingressos disponíveis.

Fluxo sugerido para avaliação

Organizador

Entre com a conta de organizador.

Acesse o painel.

Crie um novo evento.

Pesquise e selecione um filme da TMDb.

Informe local, cidade, data, preço e capacidade.

Salve o evento como rascunho.

Publique o evento.

Edite ou cancele o evento pelo painel, se desejar.

Cliente

Entre com uma das contas de cliente.

Acesse um evento publicado.

Escolha a quantidade de ingressos.

Faça a reserva.

Prossiga para o pagamento simulado.

Após a aprovação, acesse "Meus ingressos".

Visualize o QR Code e o código manual.

Gere ou abra o link de compartilhamento.

Portaria

Entre com a conta de portaria.

Escolha a cidade.

Selecione o evento.

Leia o QR Code pela câmera ou informe o código manual.

Valide o ingresso.

Tente validar o mesmo ingresso novamente para conferir o retorno de ingresso já utilizado.

Tente validar um ingresso de outro evento para conferir o retorno de evento incorreto.

Pagamento simulado

Nenhuma transação financeira real é realizada.

Para facilitar a avaliação:

Um número de cartão aceito pelo formulário que não termine em 0000 gera pagamento aprovado.

Um número de cartão terminado em 0000 gera pagamento recusado.

Em caso de recusa, a quantidade reservada retorna para a disponibilidade do evento.

Exemplos:

Aprovado: 4242424242424242
Recusado: 4000000000000000

Os dados do cartão não são persistidos.

Decisões técnicas

Reserva por quantidade

O desafio permite implementar mapa de assentos ou reserva por quantidade. Foi escolhida a reserva por quantidade para manter o fluxo completo e consistente de ponta a ponta.

A capacidade disponível é controlada no back-end para evitar que duas reservas consumam o mesmo estoque.

Catálogo externo

Foi utilizada a TMDb como fonte externa para criação dos eventos. O organizador escolhe um filme do catálogo e complementa os dados específicos da sessão, como local, cidade, data, capacidade e preço.

Segurança dos ingressos

Cada ingresso possui identificadores próprios para validação.

O QR Code utiliza um token protegido por segredo da aplicação. No banco é armazenada a representação necessária para validação, evitando depender apenas de um identificador público previsível.

A validação na portaria também impede que o mesmo ingresso seja utilizado duas vezes.

Separação de papéis

A aplicação possui três papéis distintos:

CUSTOMER

ORGANIZER

GATE

As rotas protegidas verificam autenticação e autorização de acordo com o papel do usuário.

Filtro de cidade na portaria

A seleção de cidade foi adicionada para reduzir a chance de uma portaria validar ingressos contra o evento errado quando existem eventos em locais diferentes. Depois da escolha da cidade, a lista de eventos é filtrada para aquele local.

Comandos úteis

Qualidade obrigatória antes de commits e pull requests:

```text
cd backend
npm run quality

cd ../frontend
npm run quality
```

O backend executa tipagem, testes automatizados e build. O frontend trata avisos de lint como falha e executa o build de produção. Consulte `CONTRIBUTING.md` para a convenção de commits e as regras de organização.

Verificar tipos do back-end

cd backend
npm run typecheck

Gerar build do back-end

cd backend
npm run build

Gerar build do front-end

cd frontend
npm run build

Abrir Prisma Studio

cd backend
npx prisma studio

Parar o banco

Na raiz:

docker compose down

Limitações conhecidas

O pagamento é intencionalmente simulado e não utiliza um provedor financeiro real.

Foi implementada reserva por quantidade, não mapa de assentos.

A expiração da reserva é tratada pelo fluxo da aplicação, sem um worker dedicado executando continuamente em segundo plano.

A aplicação foi desenvolvida e validada principalmente em ambiente local.

Uso de IA

A IA foi utilizada como ferramenta de apoio e pair programming durante o desenvolvimento.

Ferramenta utilizada

ChatGPT 19% / Claude 25%

Onde a IA foi utilizada

Discussão e revisão da arquitetura

Organização dos módulos do back-end

Apoio em uma parte da implementação e revisão de trechos de código

Investigação de erros durante o desenvolvimento

Revisão de regras de reserva, pagamento, ingressos e portaria

Organização da documentação final

Trabalho realizado diretamente por mim

Além do apoio da IA, participei diretamente da implementação e dos ajustes do projeto, incluindo partes do back-end e do front-end, configurei e testei PostgreSQL, Docker, Prisma, codigos e a integração com a TMDb, executei e validei endpoints e fluxos da aplicação e tomei as decisões finais de produto, interface e comportamento do sistema.

A IA foi usada como ferramenta de desenvolvimento, mas as mudanças eram aplicadas, executadas, testadas e avaliadas no projeto antes de serem mantidas.

Principais cuidados adotados

Senhas armazenadas com hash

Autenticação com JWT

Autorização baseada em papéis

Segredos fora do repositório

Controle de disponibilidade no back-end

Token de ingresso protegido

Bloqueio de validação duplicada

Dados de cartão não persistidos

Tratamento explícito dos principais estados de pagamento e validação

Status

O fluxo principal está implementado de ponta a ponta:
```text
Catálogo externo
      ↓
Criação e publicação do evento
      ↓
Reserva por quantidade
      ↓
Pagamento simulado
      ↓
Emissão do ingresso
      ↓
QR Code / compartilhamento
      ↓
Validação na portaria
```
