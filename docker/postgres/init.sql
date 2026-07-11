-- Runs once on first docker compose up.
-- POSTGRES_USER / POSTGRES_DB already create the hldgym role and database.
-- Alembic handles the schema; keep this as a no-op placeholder for extensions.
SELECT 1;
