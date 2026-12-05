"""
Tests for interview session endpoints:
  POST /api/v1/interviews        (start session)
  GET  /api/v1/interviews        (list sessions)
  GET  /api/v1/interviews/{id}   (get session)
  POST /api/v1/interviews/{id}/answers   (submit answer)
  POST /api/v1/interviews/{id}/complete  (complete session)

Also covers:
  POST /api/v1/questions/generate
  POST /api/v1/answers/evaluate
"""
import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio

START_PAYLOAD = {
    "category": "behavioral",
    "difficulty": "medium",
    "mode": "text",
    "num_questions": 2,
}


# ── Session lifecycle ──────────────────────────────────────────────────────────

class TestInterviewSessions:
    async def test_start_session(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        assert resp.status_code == 201
        body = resp.json()
        assert body["category"] == "behavioral"
        assert body["difficulty"] == "medium"
        assert body["status"] == "in_progress"
        assert len(body["questions"]) == 2

    async def test_start_session_unauthenticated(self, client: AsyncClient):
        resp = await client.post("/api/v1/interviews", json=START_PAYLOAD)
        assert resp.status_code == 401

    async def test_list_sessions_empty(self, client: AsyncClient, auth_headers: dict):
        resp = await client.get("/api/v1/interviews", headers=auth_headers)
        assert resp.status_code == 200
        body = resp.json()
        assert "sessions" in body
        assert "total" in body
        assert body["total"] == 0

    async def test_list_sessions_after_start(self, client: AsyncClient, auth_headers: dict):
        await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        resp = await client.get("/api/v1/interviews", headers=auth_headers)
        assert resp.status_code == 200
        assert resp.json()["total"] == 1

    async def test_get_session(self, client: AsyncClient, auth_headers: dict):
        start = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        session_id = start.json()["_id"]

        resp = await client.get(f"/api/v1/interviews/{session_id}", headers=auth_headers)
        assert resp.status_code == 200
        assert resp.json()["_id"] == session_id

    async def test_get_session_not_found(self, client: AsyncClient, auth_headers: dict):
        resp = await client.get("/api/v1/interviews/nonexistent-id", headers=auth_headers)
        assert resp.status_code == 404

    async def test_submit_answer(self, client: AsyncClient, auth_headers: dict):
        start = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        body = start.json()
        session_id = body["_id"]
        question_id = body["questions"][0]["id"]

        resp = await client.post(
            f"/api/v1/interviews/{session_id}/answers",
            json={
                "question_id": question_id,
                "content": "I led a team of three engineers to deliver a critical feature on time. "
                           "We used agile sprints and daily stand-ups to stay aligned.",
                "duration_seconds": 45,
            },
            headers=auth_headers,
        )
        assert resp.status_code == 201
        answer = resp.json()
        assert answer["question_id"] == question_id
        assert "evaluation" in answer
        assert answer["evaluation"]["score"] >= 0

    async def test_submit_answer_wrong_question(self, client: AsyncClient, auth_headers: dict):
        start = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        session_id = start.json()["_id"]

        resp = await client.post(
            f"/api/v1/interviews/{session_id}/answers",
            json={
                "question_id": "nonexistent-question-id",
                "content": "Some answer",
            },
            headers=auth_headers,
        )
        assert resp.status_code == 404

    async def test_complete_session(self, client: AsyncClient, auth_headers: dict):
        start = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        body = start.json()
        session_id = body["_id"]
        question_id = body["questions"][0]["id"]

        # Submit one answer first
        await client.post(
            f"/api/v1/interviews/{session_id}/answers",
            json={"question_id": question_id, "content": "My answer here."},
            headers=auth_headers,
        )

        # Complete
        resp = await client.post(
            f"/api/v1/interviews/{session_id}/complete",
            headers=auth_headers,
        )
        assert resp.status_code == 200
        completed = resp.json()
        assert completed["status"] == "completed"
        assert completed["overall_score"] is not None

    async def test_complete_session_no_answers(self, client: AsyncClient, auth_headers: dict):
        start = await client.post("/api/v1/interviews", json=START_PAYLOAD, headers=auth_headers)
        session_id = start.json()["_id"]

        resp = await client.post(
            f"/api/v1/interviews/{session_id}/complete",
            headers=auth_headers,
        )
        assert resp.status_code == 200
        # No answers → score should be 0
        assert resp.json()["overall_score"] == 0.0


# ── Question generation ────────────────────────────────────────────────────────

class TestQuestionGeneration:
    async def test_generate_behavioral(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post(
            "/api/v1/questions/generate",
            json={"category": "behavioral", "difficulty": "medium", "count": 3},
            headers=auth_headers,
        )
        assert resp.status_code == 200
        questions = resp.json()
        assert isinstance(questions, list)
        assert len(questions) <= 3
        for q in questions:
            assert "text" in q
            assert "id" in q

    async def test_generate_technical(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post(
            "/api/v1/questions/generate",
            json={"category": "technical", "difficulty": "hard", "count": 2},
            headers=auth_headers,
        )
        assert resp.status_code == 200
        assert len(resp.json()) <= 2

    async def test_generate_requires_auth(self, client: AsyncClient):
        resp = await client.post(
            "/api/v1/questions/generate",
            json={"category": "behavioral", "difficulty": "easy", "count": 1},
        )
        assert resp.status_code == 401


# ── Standalone answer evaluation ───────────────────────────────────────────────

class TestAnswerEvaluation:
    async def test_evaluate_answer(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post(
            "/api/v1/answers/evaluate",
            json={
                "question_id": "q-001",
                "question_text": "Tell me about a time you handled a conflict at work.",
                "question_category": "behavioral",
                "answer_content": (
                    "I once disagreed with a colleague about the best architecture for our service. "
                    "I scheduled a meeting to discuss our different viewpoints, and we ended up "
                    "combining the best aspects of both approaches."
                ),
            },
            headers=auth_headers,
        )
        assert resp.status_code == 200
        evaluation = resp.json()
        assert "score" in evaluation
        assert 0 <= evaluation["score"] <= 100
        assert "feedback" in evaluation
        assert "strengths" in evaluation
        assert "improvements" in evaluation

    async def test_evaluate_requires_auth(self, client: AsyncClient):
        resp = await client.post(
            "/api/v1/answers/evaluate",
            json={
                "question_id": "q-001",
                "question_text": "Any question",
                "question_category": "behavioral",
                "answer_content": "Any answer",
            },
        )
        assert resp.status_code == 401


# ── Coding problems ────────────────────────────────────────────────────────────

class TestCodingProblems:
    async def test_list_problems(self, client: AsyncClient, auth_headers: dict):
        resp = await client.get("/api/v1/coding/problems", headers=auth_headers)
        assert resp.status_code == 200
        body = resp.json()
        assert "problems" in body
        assert "total" in body

    async def test_list_problems_unauthenticated(self, client: AsyncClient):
        resp = await client.get("/api/v1/coding/problems")
        assert resp.status_code == 401
