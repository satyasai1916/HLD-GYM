import pytest
from httpx import AsyncClient

from app.models import Problem


@pytest.mark.asyncio
async def test_list_problems_empty(client: AsyncClient):
    resp = await client.get("/api/v1/problems")
    assert resp.status_code == 200
    assert resp.json() == []


@pytest.mark.asyncio
async def test_list_problems(client: AsyncClient, sample_problem: Problem):
    resp = await client.get("/api/v1/problems")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 1
    assert data[0]["id"] == "test-problem"
    assert data[0]["title"] == "Test Problem"


@pytest.mark.asyncio
async def test_get_problem(client: AsyncClient, sample_problem: Problem):
    resp = await client.get("/api/v1/problems/test-problem")
    assert resp.status_code == 200
    assert resp.json()["id"] == "test-problem"


@pytest.mark.asyncio
async def test_get_problem_not_found(client: AsyncClient):
    resp = await client.get("/api/v1/problems/nonexistent")
    assert resp.status_code == 404
