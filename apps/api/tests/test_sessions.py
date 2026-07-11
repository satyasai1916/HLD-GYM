import pytest
from httpx import AsyncClient

from app.models import Problem


@pytest.mark.asyncio
async def test_create_session(client: AsyncClient, sample_problem: Problem):
    resp = await client.post("/api/v1/sessions", json={"problem_id": "test-problem"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["problem_id"] == "test-problem"
    assert data["status"] == "in_progress"
    assert data["current_step"] == 1


@pytest.mark.asyncio
async def test_create_session_unknown_problem(client: AsyncClient):
    resp = await client.post("/api/v1/sessions", json={"problem_id": "does-not-exist"})
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_get_session(client: AsyncClient, sample_problem: Problem):
    create = await client.post("/api/v1/sessions", json={"problem_id": "test-problem"})
    session_id = create.json()["id"]
    resp = await client.get(f"/api/v1/sessions/{session_id}")
    assert resp.status_code == 200
    assert resp.json()["id"] == session_id


@pytest.mark.asyncio
async def test_submit_step_missing_ai_key(client: AsyncClient, sample_problem: Problem):
    create = await client.post("/api/v1/sessions", json={"problem_id": "test-problem"})
    session_id = create.json()["id"]
    resp = await client.post(
        f"/api/v1/sessions/{session_id}/steps",
        json={"step_number": 1, "answer": "I would ask about scale and requirements."},
    )
    assert resp.status_code == 422  # missing X-AI-Key header


@pytest.mark.asyncio
async def test_submit_step_sequential_enforcement(client: AsyncClient, sample_problem: Problem):
    create = await client.post("/api/v1/sessions", json={"problem_id": "test-problem"})
    session_id = create.json()["id"]
    # Try submitting step 2 before step 1
    resp = await client.post(
        f"/api/v1/sessions/{session_id}/steps",
        json={"step_number": 2, "answer": "Some functional requirements here."},
        headers={"X-AI-Key": "fake-key", "X-AI-Provider": "openai"},
    )
    assert resp.status_code == 422
    assert "order" in resp.json()["detail"].lower()


@pytest.mark.asyncio
async def test_full_interview_flow(client: AsyncClient, sample_problem: Problem):
    create = await client.post("/api/v1/sessions", json={"problem_id": "test-problem"})
    session_id = create.json()["id"]

    # Submit all 15 steps (evaluator returns stub)
    for step_num in range(1, 16):
        resp = await client.post(
            f"/api/v1/sessions/{session_id}/steps",
            json={
                "step_number": step_num,
                "answer": f"Answer for step {step_num} with sufficient detail.",
            },
            headers={"X-AI-Key": "fake-key", "X-AI-Provider": "openai"},
        )
        assert resp.status_code == 200, f"Step {step_num} failed: {resp.json()}"
        data = resp.json()
        assert data["step_number"] == step_num
        assert data["feedback"] is not None

    # Get report
    report = await client.get(f"/api/v1/sessions/{session_id}/report")
    assert report.status_code == 200
    rdata = report.json()
    assert rdata["final_score"] >= 0
    assert rdata["level"] in ("Junior", "Mid", "Senior", "Staff", "Principal")
    assert len(rdata["steps"]) == 15
