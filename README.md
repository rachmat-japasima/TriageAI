# TriageAI

TriageAI is an AI-powered **Support Triage & Recovery Hub** that asynchronously processes customer complaints into prioritized, structured, and ready-to-send responses.

This project demonstrates **production-ready full-stack engineering** with async processing, strict AI validation, and Docker-first setup.

---

## 🚀 Features

### Core Features
- **Async Ticket Ingestion**
  - `POST /tickets` returns immediately (`201 Created`)
  - AI processing runs in the background
- **AI Triage Engine**
  - Categorization: Billing / Technical / Feature Request
  - Sentiment score (1–10)
  - Urgency: Low / Medium / High
  - AI-generated draft response
- **Strict AI Validation**
  - JSON Schema + Zod validation
  - Graceful handling of malformed AI output
- **Agent Dashboard**
  - Ticket list view
  - Ticket detail view with AI draft
  - Manual resolution support

---

## 🧱 Architecture Overview

```
Frontend (Next.js)
        │
        ▼
Backend API (Express + Prisma)
        │
        ▼
Redis Queue (BullMQ)
        │
        ▼
Worker (AI Processing)
        │
        ▼
PostgreSQL
```

**Key principle:**  
The API never blocks on AI calls. All heavy work is processed asynchronously by a background worker.

---

## 🛠 Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Axios

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL

### Background Jobs
- BullMQ
- Redis

### AI
- OpenAI Responses API
- JSON Schema enforcement

### Infrastructure
- Docker
- Docker Compose

---

## 📦 Project Structure

```
.
├─ backend/
│  ├─ src/
│  │  ├─ routes/
│  │  ├─ jobs/
│  │  ├─ ai/
│  │  ├─ db.ts
│  │  └─ index.ts
│  └─ prisma/
│
├─ frontend/
│  ├─ src/
│  │  ├─ app/
│  │  └─ lib/
│  ├─ Dockerfile
│  └─ next.config.js
│
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

---

## ⚙️ Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

### `.env.example`
```env
POSTGRES_USER=app
POSTGRES_PASSWORD=app
POSTGRES_DB=app

OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4.1-mini
```

---

## 🐳 Run with Docker (Recommended)

### Build & start all services
```bash
docker compose up --build
```

### Run in background
```bash
docker compose up -d --build
```

### Stop services
```bash
docker compose down
```

### Reset database
```bash
docker compose down -v
```

---

## 🌐 Access URLs

- Frontend: http://localhost:3000
- Tickets Dashboard: http://localhost:3000/tickets
- Backend API: http://localhost:8000

---

## 🔄 Async Processing Flow

1. User submits a ticket
2. Backend stores ticket with status `NEW`
3. Ticket is queued in Redis (BullMQ)
4. Worker processes the ticket using AI
5. Ticket updated with AI result
6. Status changes to `READY`

---

## 🧪 Example API Request

```bash
curl -X POST http://localhost:8000/tickets   -H "Content-Type: application/json"   -d '{
    "subject": "Login issue",
    "complaint": "I cannot log in after resetting my password."
  }'
```

---

## 🧠 Engineering Decisions

- Async-first architecture for scalability
- Background workers for AI processing
- Strict schema validation for AI safety
- Client-side data fetching to avoid build-time dependency
- Docker Compose for reproducible local setup

---

## 🧩 Trade-offs

- Authentication not implemented
- Polling instead of WebSockets
- Minimal UI styling (engineering-focused)

---

## 📈 Future Improvements

- WebSocket live updates
- Auth & role-based access
- Retry & DLQ for failed jobs
- Observability & metrics
- Streaming AI responses

---

## 👤 Author

**Rachmat**  
Full-stack Engineer  
Built as a technical assessment demonstrating production-ready system design.

---

## 📄 License

MIT
