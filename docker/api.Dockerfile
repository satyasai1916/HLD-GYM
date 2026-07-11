FROM python:3.13-slim AS base

WORKDIR /app

# Copy package metadata + source before editable install
COPY apps/api/ apps/api/
COPY packages/evaluator/ packages/evaluator/
COPY packages/scoring/ packages/scoring/
COPY packages/problems/ packages/problems/
COPY packages/prompts/ packages/prompts/

RUN pip install --no-cache-dir \
    -e apps/api \
    -e packages/evaluator \
    -e packages/scoring

EXPOSE 8000
