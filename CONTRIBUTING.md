# Contributing to HLDGym

Thank you for contributing!

## Setup

```bash
git clone https://github.com/satyasai1916/HLD-GYM.git
cd HLD-GYM
cp .env.example .env

# Python
python3 -m venv apps/api/.venv
source apps/api/.venv/bin/activate
pip install -e apps/api[dev] -e packages/evaluator -e packages/scoring

# JS
npm install

# Infra
docker compose -f docker/docker-compose.yml up postgres redis -d
make migrate
make seed
```

## Development

```bash
make dev-api    # FastAPI on :8000, hot reload
make dev-web    # Next.js on :3000, HMR
make test       # pytest + (jest if configured)
make lint       # ruff + eslint
```

## Branching

- `main` — stable, release-tagged
- `dev` — integration branch for PRs
- Feature branches: `feat/your-feature`
- Bug fixes: `fix/short-description`

## Adding a Problem

1. Create `packages/problems/<slug>.yaml` — use `url-shortener.yaml` as the template.
2. Run `make seed` — it validates and upserts into the DB.
3. Verify with `curl http://localhost:8000/api/v1/problems`.
4. Open a PR with just the YAML file.

## Commit style

Use imperative mood: "add rate limiter", "fix seed idempotency", "update WhatsApp rubric".

## Release

Tag `vX.Y.Z` on `main` after acceptance criteria pass. Update `CHANGELOG.md` before tagging.
