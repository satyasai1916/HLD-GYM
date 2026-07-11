.PHONY: dev dev-api dev-web test lint migrate seed install

dev:
	docker compose -f docker/docker-compose.yml up --build

dev-infra:
	docker compose -f docker/docker-compose.yml up postgres redis -d

dev-api:
	cd apps/api && source .venv/bin/activate && uvicorn main:app --reload --host 0.0.0.0 --port 8000

dev-web:
	cd apps/web && npm run dev

test:
	cd apps/api && source .venv/bin/activate && pytest tests/ -v
	cd apps/web && npm test --if-present

lint:
	cd apps/api && source .venv/bin/activate && ruff check .
	cd apps/web && npm run lint

migrate:
	cd apps/api && source .venv/bin/activate && alembic upgrade head

seed:
	cd apps/api && source .venv/bin/activate && python scripts/seed_problems.py

install:
	python3 -m venv apps/api/.venv
	apps/api/.venv/bin/pip install -e apps/api -e packages/evaluator -e packages/scoring
	npm install
