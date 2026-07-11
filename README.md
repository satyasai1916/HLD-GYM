# HLD Gym

AI-powered **High-Level Design** interview practice — step by step, with real feedback.

Work through a structured **15-step** system design interview. After each step, an AI interviewer scores your answer, calls out gaps, and asks follow-ups — similar to a real mock interview.

**Bring your own AI API key (BYOK).** HLD Gym never stores your key. Keys stay in browser `localStorage` and are sent only as request headers for that call.

| Provider | Get a key | Model used |
|----------|-----------|------------|
| OpenAI | [platform.openai.com](https://platform.openai.com) | gpt-4o |
| Anthropic | [console.anthropic.com](https://console.anthropic.com) | claude-sonnet-4-5 |
| Gemini | [aistudio.google.com](https://aistudio.google.com) | gemini-1.5-pro |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommended — easiest path)
- Git
- An API key from OpenAI, Anthropic, or Gemini

For non-Docker local development you also need **Node.js 20+** and **Python 3.11–3.13**.

---

## Quick start (Docker)

This is the simplest way to run HLD Gym on your machine.

```bash
git clone https://github.com/satyasai1916/HLD-GYM.git
cd HLD-GYM

# Create local env from the example (never commit .env)
cp .env.example .env

# Build and start Postgres, Redis, API, and Web
docker compose -f docker/docker-compose.yml up --build
```

When containers are healthy:

| App | URL |
|-----|-----|
| Web UI | http://localhost:3000 |
| API docs | http://localhost:8000/docs |

1. Open http://localhost:3000  
2. Paste your AI provider API key  
3. Pick a problem and start practicing  

Stop everything:

```bash
docker compose -f docker/docker-compose.yml down
```

Reset the database volume (wipes local interview data):

```bash
docker compose -f docker/docker-compose.yml down -v
```

---

## What you will practice

1. Pick a problem (URL Shortener, WhatsApp, Rate Limiter, and more)  
2. Work through **15 structured steps**  
3. Get AI feedback after every step (score, strengths, missing points, follow-ups)  
4. Revise or continue  
5. Finish with a scored report (0–100, Junior → Principal)

### The 15 steps

| # | Step | # | Step |
|---|------|---|------|
| 1 | Requirement Clarification | 9 | Database Selection |
| 2 | Functional Requirements | 10 | Data Flow |
| 3 | Non-Functional Requirements | 11 | Caching |
| 4 | Scale Estimation | 12 | Reliability |
| 5 | Core Entities | 13 | Security |
| 6 | High-Level Architecture | 14 | Observability |
| 7 | Service Decomposition | 15 | Tradeoffs |
| 8 | APIs and Event Contracts | | |

---

## Local development (without full Docker app build)

Use this when you want hot reload on API and Web. Still use Docker for Postgres and Redis.

### 1. Environment

```bash
cp .env.example .env
```

`.env` is gitignored. Do **not** put AI API keys in `.env` — enter them in the browser UI.

### 2. Start Postgres + Redis

```bash
docker compose -f docker/docker-compose.yml up postgres redis -d
```

Default DB URL in `.env.example` matches compose (`localhost:5432`).

### 3. API

```bash
# Create venv
python3 -m venv apps/api/.venv

# macOS / Linux
source apps/api/.venv/bin/activate

# Windows PowerShell
# .\apps\api\.venv\Scripts\Activate.ps1

pip install -e "apps/api[dev]" -e packages/evaluator -e packages/scoring

cd apps/api
alembic upgrade head
python scripts/seed_problems.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API: http://localhost:8000 · Docs: http://localhost:8000/docs

### 4. Web (new terminal)

```bash
npm install
npm run build --workspace=packages/schemas
npm run dev:web
```

Web: http://localhost:3000

### Make targets (macOS / Linux)

```bash
make dev-infra   # postgres + redis
make migrate
make seed
make dev-api
make dev-web
```

---

## Project layout

```
HLD-GYM/
├── apps/
│   ├── api/          FastAPI backend (sessions, evaluation, scoring)
│   └── web/          Next.js frontend
├── packages/
│   ├── problems/     Problem YAML files
│   ├── prompts/      Step prompt templates
│   ├── evaluator/    LiteLLM evaluation logic
│   ├── scoring/      Final score / level mapping
│   └── schemas/      Shared Zod/TS types
├── docker/           Dockerfiles + compose
└── docs/             Architecture notes
```

**Stack:** Next.js 15 · FastAPI · PostgreSQL · Redis (optional) · LiteLLM

---

## Environment variables

Copy `.env.example` → `.env`. Common values:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Async Postgres URL |
| `REDIS_URL` | Redis URL (empty string disables cache) |
| `NEXT_PUBLIC_API_BASE_URL` | Browser → API base URL |
| `JWT_SECRET` | Optional auth; leave placeholder for local anonymous use |
| `CORS_ORIGINS` | Allowed web origins |

AI keys are **not** configured in `.env`. They are sent per request as `X-AI-Provider` and `X-AI-Key`.

---

## Adding problems

Problems live in `packages/problems/` as YAML. Use `url-shortener.yaml` as a template, then re-seed:

```bash
# With local venv activated
python apps/api/scripts/seed_problems.py

# Or restart the API container (it seeds on startup)
docker compose -f docker/docker-compose.yml up api -d --force-recreate
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for schema details.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `docker compose` cannot connect | Start Docker Desktop and wait until it is ready |
| Port 3000 / 8000 / 5432 in use | Stop the other process or change ports in `docker/docker-compose.yml` |
| Web loads but no problems | Check API logs: `docker compose -f docker/docker-compose.yml logs api` |
| AI evaluation fails | Confirm your provider key in the UI and that the provider has quota |
| Windows `make` errors | Use the PowerShell commands in the local-dev section instead |

---

## Security notes

- Never commit `.env` or real API keys  
- AI keys stay in the browser and are only forwarded for evaluation calls  
- `.env.example` is safe to commit; it has placeholders only  

---

## License

MIT — see [LICENSE](LICENSE).
