"""
Tests for authentication endpoints:
  POST /api/v1/auth/register
  POST /api/v1/auth/login
  POST /api/v1/auth/refresh
  GET  /api/v1/auth/me
  POST /api/v1/auth/logout
  POST /api/v1/auth/change-password
"""
import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio

REGISTER_PAYLOAD = {
    "name": "Alice Smith",
    "email": "alice@example.com",
    "password": "securepassword1",
    "confirm_password": "securepassword1",
}

LOGIN_PAYLOAD = {
    "email": "alice@example.com",
    "password": "securepassword1",
}


# ── Register ───────────────────────────────────────────────────────────────────

class TestRegister:
    async def test_register_success(self, client: AsyncClient):
        resp = await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        assert resp.status_code == 201
        body = resp.json()
        assert "user" in body
        assert "tokens" in body
        assert body["user"]["email"] == REGISTER_PAYLOAD["email"]
        assert body["user"]["name"] == REGISTER_PAYLOAD["name"]
        # accessToken is present (camelCase from backend alias_generator)
        assert "accessToken" in body["tokens"]
        assert "refreshToken" in body["tokens"]

    async def test_register_duplicate_email(self, client: AsyncClient):
        await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        resp = await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        assert resp.status_code == 400
        assert "already registered" in resp.json()["detail"]

    async def test_register_password_mismatch(self, client: AsyncClient):
        payload = {**REGISTER_PAYLOAD, "confirm_password": "wrongpassword"}
        resp = await client.post("/api/v1/auth/register", json=payload)
        assert resp.status_code == 400
        assert "Passwords do not match" in resp.json()["detail"]

    async def test_register_invalid_email(self, client: AsyncClient):
        payload = {**REGISTER_PAYLOAD, "email": "not-an-email"}
        resp = await client.post("/api/v1/auth/register", json=payload)
        assert resp.status_code == 422  # Pydantic validation error


# ── Login ──────────────────────────────────────────────────────────────────────

class TestLogin:
    async def test_login_success(self, client: AsyncClient):
        # First register
        await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        # Then login
        resp = await client.post("/api/v1/auth/login", json=LOGIN_PAYLOAD)
        assert resp.status_code == 200
        body = resp.json()
        assert "user" in body
        assert "tokens" in body
        assert body["user"]["email"] == LOGIN_PAYLOAD["email"]

    async def test_login_wrong_password(self, client: AsyncClient):
        await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        resp = await client.post(
            "/api/v1/auth/login",
            json={**LOGIN_PAYLOAD, "password": "wrongpassword"},
        )
        assert resp.status_code == 401
        assert "Invalid email or password" in resp.json()["detail"]

    async def test_login_unknown_email(self, client: AsyncClient):
        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@example.com", "password": "any"},
        )
        assert resp.status_code == 401

    async def test_login_missing_fields(self, client: AsyncClient):
        resp = await client.post("/api/v1/auth/login", json={"email": "a@b.com"})
        assert resp.status_code == 422


# ── Token refresh ──────────────────────────────────────────────────────────────

class TestRefresh:
    async def test_refresh_success(self, client: AsyncClient):
        reg = await client.post("/api/v1/auth/register", json=REGISTER_PAYLOAD)
        refresh_token = reg.json()["tokens"]["refreshToken"]

        resp = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert "accessToken" in body
        assert "refreshToken" in body

    async def test_refresh_invalid_token(self, client: AsyncClient):
        resp = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": "not.a.valid.token"},
        )
        assert resp.status_code == 401


# ── /me ────────────────────────────────────────────────────────────────────────

class TestMe:
    async def test_get_me_authenticated(self, client: AsyncClient, auth_headers: dict):
        resp = await client.get("/api/v1/auth/me", headers=auth_headers)
        assert resp.status_code == 200
        body = resp.json()
        assert "user" in body
        assert body["user"]["email"] == "test@example.com"

    async def test_get_me_unauthenticated(self, client: AsyncClient):
        resp = await client.get("/api/v1/auth/me")
        assert resp.status_code == 401


# ── Logout ─────────────────────────────────────────────────────────────────────

class TestLogout:
    async def test_logout_authenticated(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post("/api/v1/auth/logout", headers=auth_headers)
        assert resp.status_code == 200
        assert "message" in resp.json()

    async def test_logout_unauthenticated(self, client: AsyncClient):
        resp = await client.post("/api/v1/auth/logout")
        assert resp.status_code == 401


# ── Change password ────────────────────────────────────────────────────────────

class TestChangePassword:
    async def test_change_password_success(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post(
            "/api/v1/auth/change-password",
            headers=auth_headers,
            json={
                "current_password": "testpassword123",
                "new_password": "newpassword456",
            },
        )
        assert resp.status_code == 200
        assert "changed" in resp.json()["message"].lower()

    async def test_change_password_wrong_current(self, client: AsyncClient, auth_headers: dict):
        resp = await client.post(
            "/api/v1/auth/change-password",
            headers=auth_headers,
            json={
                "current_password": "wrongcurrentpassword",
                "new_password": "newpassword456",
            },
        )
        assert resp.status_code == 400
        assert "incorrect" in resp.json()["detail"].lower()
