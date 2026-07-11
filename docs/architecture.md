# HLDGym Architecture

## System Overview

```
Browser (Next.js)
  │
  │  GET /api/v1/problems          → problem picker
  │  POST /api/v1/sessions         → start interview
  │  POST /api/v1/sessions/:id/steps   → submit answer + AI key header
  │  GET  /api/v1/sessions/:id/report  → final scorecard
  │
  ▼
FastAPI (Python)
  │
  ├── problems router   → reads from PostgreSQL (seeded from YAML)
  │
  └── sessions router
        │
        ├── validate step ordering
        ├── call evaluator service
        │     │
        │     └── packages/evaluator/evaluator.py
        │           │
        │           ├── load prompt from packages/prompts/step_NN_*.txt
        │           ├── call LiteLLM (routes to OpenAI / Anthropic / Gemini)
        │           │   using X-AI-Key and X-AI-Provider from request headers
        │           │   (key is NEVER stored — used only for this call)
        │           └── parse + validate JSON response (retry x3 on failure)
        │
        ├── upsert Step row (PostgreSQL)
        ├── advance session.current_step
        └── if step 15: compute final score → update session.status = "completed"

PostgreSQL
  ├── problems table (seeded from packages/problems/*.yaml)
  ├── sessions table
  └── steps table (answer + feedback JSONB)

Redis (optional)
  └── feedback cache: hash(problem_id, step, answer) → feedback JSON (1h TTL)
```

## Request Flow: Submit Step

```
Browser
  └── POST /api/v1/sessions/{id}/steps
      Headers: X-AI-Provider: anthropic
               X-AI-Key: sk-ant-...
      Body:    {step_number: 3, answer: "..."}

FastAPI sessions router
  ├── load Session + prior Steps from PostgreSQL (selectinload)
  ├── check: step_number == session.current_step
  ├── check: Redis cache hit? → return cached feedback
  ├── call evaluator.evaluate_step()
  │     ├── build system prompt (system_base.txt + step_03_*.txt)
  │     ├── inject: problem context, user answer, prior answers
  │     └── litellm.acompletion(model="claude-sonnet-4-5", api_key=X-AI-Key)
  │           → returns JSON: {score, strengths, missing_points, ...}
  ├── upsert Step row
  ├── cache feedback in Redis
  ├── increment session.current_step (or mark completed)
  └── return StepResponse
```

## Package Layout

```
hld-gym/
├── apps/
│   ├── api/                 FastAPI backend
│   │   ├── main.py          App entry point + middleware
│   │   ├── app/
│   │   │   ├── config.py    Pydantic settings
│   │   │   ├── database.py  Async SQLAlchemy engine
│   │   │   ├── models.py    ORM: Problem, Session, Step
│   │   │   ├── schemas.py   Pydantic request/response schemas
│   │   │   ├── routers/     problems.py, sessions.py
│   │   │   ├── services/    evaluator.py (adapter), scoring.py
│   │   │   ├── middleware.py  KeySanitization, RequestLogging
│   │   │   └── cache.py     Optional Redis caching
│   │   ├── alembic/         DB migrations
│   │   └── scripts/         seed_problems.py
│   │
│   └── web/                 Next.js 15 frontend
│       └── src/
│           ├── app/         Pages: /, /interview/[id], /report/[id]
│           ├── components/  ProblemCard, StepPanel, FeedbackPanel,
│           │                ProgressBar, ScoreCard, MermaidRenderer,
│           │                ApiKeySetup
│           └── lib/         api.ts (fetch client), store.ts (Zustand)
│
├── packages/
│   ├── evaluator/           LiteLLM wrapper + prompt assembly
│   ├── prompts/             15 step prompt .txt files + system_base.txt
│   ├── problems/            YAML problem definitions
│   ├── scoring/             Weighted score computation
│   └── schemas/             Zod TypeScript schemas (mirrors Pydantic)
│
└── docker/                  docker-compose.yml + Dockerfiles
```

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| AI key storage | Never persisted; request header only | Security — no secrets management needed |
| Provider routing | LiteLLM | Single async interface for OpenAI/Anthropic/Gemini |
| Prompt storage | .txt files in packages/prompts/ | Non-developers can improve prompts via PRs |
| Step ordering | Enforced sequentially by API | Interview fidelity; simplifies evaluator context |
| Problem definitions | YAML → seeded to DB | Community contributions via simple text files |
| Frontend state | Zustand | Selector-based subscriptions prevent unnecessary re-renders |
