# 💬 WhatsApp Notes

Sistema de notas e lembretes integrado ao WhatsApp via **whatsapp-web.js**.  
Receba e envie mensagens, salve notas e agende lembretes — tudo armazenado no Supabase.

---

## Stack

| Camada     | Tecnologia                                  |
|------------|---------------------------------------------|
| Backend    | Node.js + TypeScript + Express + Socket.IO  |
| WhatsApp   | whatsapp-web.js (via Puppeteer)             |
| ORM        | Prisma                                      |
| Banco      | PostgreSQL via Supabase                     |
| Frontend   | React + Vite + TypeScript + Tailwind CSS    |
| Realtime   | Socket.IO                                   |
| State      | TanStack Query (React Query)                |

---

## Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com) (gratuita)
- Google Chrome ou Chromium instalado (para o Puppeteer)

---

## Setup

### 1. Clone e instale dependências

```bash
git clone <repo>
cd whatsapp-notes
npm install
```

### 2. Configure o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Vá em **Settings → Database → Connection string**
3. Copie as URLs de **Transaction Mode** (porta 6543) e **Session Mode** (porta 5432)

### 3. Configure o backend

```bash
cp backend/.env.example backend/.env
```

Edite `backend/.env`:

```env
DATABASE_URL="postgresql://postgres.[REF]:[SENHA]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[REF]:[SENHA]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
PORT=3001
FRONTEND_URL=http://localhost:5173
WA_SESSION_PATH=./.wa-session
```

### 4. Configure o frontend

```bash
cp frontend/.env.example frontend/.env
```

`frontend/.env`:

```env
VITE_API_URL=http://localhost:3001
```

### 5. Rode as migrations do banco

```bash
npm run db:migrate
# ou apenas push sem migration history:
# npm run db:push
```

### 6. Inicie o projeto

```bash
npm run dev
```

Acesse: **http://localhost:5173**

---

## Conectando o WhatsApp

1. Abra o app no browser
2. Na sidebar, clique em **"Conectar WhatsApp"**
3. Um QR Code aparecerá — escaneie com o WhatsApp do celular:
   - WhatsApp → ⋮ → Aparelhos conectados → Conectar aparelho
4. Após autenticação, o status muda para **"Conectado"** ✅

A sessão é salva localmente em `.wa-session/` — não precisa escanear novamente.

---

## Comandos especiais no WhatsApp

Envie estes comandos **para o número conectado** para usar as funcionalidades:

| Comando | Descrição |
|---------|-----------|
| `!nota Comprar pão` | Salva como nota |
| `📝 Ideia importante` | Salva como nota (emoji) |
| `!lembrete 10min Tomar remédio` | Lembrete em 10 minutos |
| `!lembrete 30min Reunião` | Lembrete em 30 minutos |
| `!lembrete 2h Ligar pro cliente` | Lembrete em 2 horas |
| `!lembrete 14:30 Dentista` | Lembrete às 14h30 do dia atual |
| `!lembrete amanhã 09:00 Academia` | Lembrete para amanhã |
| `Texto com #tag #outraTag` | Adiciona tags à mensagem |

---

## Estrutura do projeto

```
whatsapp-notes/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # Models: Contact, Message, Reminder
│   └── src/
│       ├── controllers/          # Lógica das rotas HTTP
│       ├── services/
│       │   ├── whatsapp.service.ts  # Cliente WA + listeners
│       │   └── reminder.service.ts  # Scheduler de lembretes
│       ├── routes/               # Definição das rotas Express
│       ├── lib/
│       │   └── prisma.ts         # Singleton do Prisma Client
│       └── server.ts             # Entry point: Express + Socket.IO
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Sidebar.tsx
        │   ├── MessageCard.tsx
        │   ├── QRModal.tsx
        │   ├── SendMessageModal.tsx
        │   └── WAStatusBadge.tsx
        ├── hooks/
        │   ├── useMessages.ts    # CRUD de mensagens via React Query
        │   ├── useContacts.ts    # Contatos
        │   └── useWhatsApp.ts    # Status WA + Socket.IO events
        ├── pages/
        │   ├── DashboardPage.tsx
        │   ├── MessagesPage.tsx
        │   ├── NotesPage.tsx
        │   ├── RemindersPage.tsx
        │   ├── ContactsPage.tsx
        │   └── TagsPage.tsx
        ├── lib/
        │   ├── api.ts            # Axios configurado
        │   └── socket.ts         # Socket.IO client
        └── types/index.ts        # Tipos TypeScript compartilhados
```

---

## API REST

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/whatsapp/status` | Status da conexão WA |
| GET | `/api/messages` | Listar mensagens (com filtros) |
| GET | `/api/messages/tags` | Listar todas as tags |
| GET | `/api/messages/:id` | Buscar mensagem |
| POST | `/api/messages/send` | Enviar mensagem |
| PATCH | `/api/messages/:id` | Atualizar mensagem |
| DELETE | `/api/messages/:id` | Excluir mensagem |
| GET | `/api/contacts` | Listar contatos |
| GET | `/api/contacts/:id` | Buscar contato com histórico |
| PATCH | `/api/contacts/:id` | Atualizar nome do contato |

### Query params de `/api/messages`

| Param | Tipo | Descrição |
|-------|------|-----------|
| `search` | string | Busca no corpo da mensagem |
| `tag` | string | Filtra por tag |
| `isNote` | boolean | Apenas notas |
| `isReminder` | boolean | Apenas lembretes |
| `contactId` | string | Filtra por contato |
| `page` | number | Paginação (padrão: 1) |
| `limit` | number | Itens por página (padrão: 20) |

---

## Eventos Socket.IO

| Evento | Direção | Payload |
|--------|---------|---------|
| `wa:status` | Server → Client | `{ status: WAStatus }` |
| `wa:qr` | Server → Client | `{ qr: string }` (data URL) |
| `wa:message` | Server → Client | `Message` (objeto completo) |

---

## Scripts disponíveis

```bash
npm run dev          # Inicia backend + frontend simultaneamente
npm run db:migrate   # Cria/aplica migrations do Prisma
npm run db:push      # Push do schema sem migration history
npm run db:generate  # Regenera o Prisma Client
npm run db:studio    # Abre o Prisma Studio (GUI do banco)
npm run build        # Build de produção
```
