"""
Pytest fixtures shared across all test modules.
Uses httpx.AsyncClient with the FastAPI app in test mode and an in-memory
MongoDB substitute via mongomock-motor.
"""
import asyncio
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from unittest.mock import AsyncMock, MagicMock, patch

# ── Shared event loop (required for pytest-asyncio) ────────────────────────────
@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


# ── Mock database ──────────────────────────────────────────────────────────────
class _InMemoryCollection:
    """Minimal in-memory collection that mimics Motor's async API."""

    def __init__(self):
        self._docs: list[dict] = []

    async def insert_one(self, doc: dict):
        self._docs.append(dict(doc))
        return MagicMock(inserted_id=doc.get("_id"))

    async def insert_many(self, docs: list[dict]):
        for doc in docs:
            self._docs.append(dict(doc))
        return MagicMock()

    async def find_one(self, query: dict, projection: dict | None = None):
        for doc in self._docs:
            if _matches(doc, query):
                return dict(doc)
        return None

    def find(self, query: dict | None = None, projection: dict | None = None):
        query = query or {}
        results = [dict(d) for d in self._docs if _matches(d, query)]
        return _AsyncCursor(results)

    async def update_one(self, query: dict, update: dict):
        for doc in self._docs:
            if _matches(doc, query):
                if "$set" in update:
                    doc.update(update["$set"])
                if "$push" in update:
                    for k, v in update["$push"].items():
                        doc.setdefault(k, []).append(v)
                return MagicMock(modified_count=1)
        return MagicMock(modified_count=0)

    async def delete_one(self, query: dict):
        for i, doc in enumerate(self._docs):
            if _matches(doc, query):
                self._docs.pop(i)
                return MagicMock(deleted_count=1)
        return MagicMock(deleted_count=0)

    async def count_documents(self, query: dict):
        return sum(1 for d in self._docs if _matches(d, query))

    def aggregate(self, pipeline: list):
        return _AsyncCursor([])

    def sort(self, *args, **kwargs):
        return self

    def skip(self, n: int):
        return self

    def limit(self, n: int):
        return self

    def __aiter__(self):
        return iter([])


class _AsyncCursor:
    def __init__(self, items: list):
        self._items = items
        self._index = 0

    def sort(self, *a, **kw):
        return self

    def skip(self, n: int):
        self._items = self._items[n:]
        return self

    def limit(self, n: int):
        self._items = self._items[:n]
        return self

    def __aiter__(self):
        return self

    async def __anext__(self):
        if self._index >= len(self._items):
            raise StopAsyncIteration
        item = self._items[self._index]
        self._index += 1
        return item

    async def to_list(self, n: int):
        return self._items[:n]


def _matches(doc: dict, query: dict) -> bool:
    """Minimal MongoDB query matcher (equality and $or)."""
    for k, v in query.items():
        if k == "$or":
            if not any(_matches(doc, sub) for sub in v):
                return False
        elif k == "$and":
            if not all(_matches(doc, sub) for sub in v):
                return False
        elif isinstance(v, dict):
            # Operators like $regex are not fully supported; skip
            pass
        else:
            if doc.get(k) != v:
                return False
    return True


class _MockDB:
    def __init__(self):
        self._collections: dict[str, _InMemoryCollection] = {}

    def __getitem__(self, name: str) -> _InMemoryCollection:
        if name not in self._collections:
            self._collections[name] = _InMemoryCollection()
        return self._collections[name]

    async def command(self, cmd: str):
        return {"ok": 1}


@pytest.fixture
def mock_db() -> _MockDB:
    return _MockDB()


# ── Test app client ────────────────────────────────────────────────────────────
@pytest_asyncio.fixture
async def client(mock_db):
    from app.main import app
    from app.core.dependencies import get_db

    async def _override_db():
        return mock_db

    app.dependency_overrides[get_db] = _override_db

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as ac:
        yield ac

    app.dependency_overrides.clear()


# ── Helper: create and authenticate a user ─────────────────────────────────────
@pytest_asyncio.fixture
async def auth_headers(client: AsyncClient):
    """Register a test user and return Authorization headers."""
    reg = await client.post("/api/v1/auth/register", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "testpassword123",
        "confirm_password": "testpassword123",
    })
    assert reg.status_code == 201, reg.text
    token = reg.json()["tokens"]["accessToken"]
    return {"Authorization": f"Bearer {token}"}


@pytest_asyncio.fixture
async def admin_headers(client: AsyncClient, mock_db):
    """Create an admin user and return Authorization headers."""
    from app.core.security import hash_password
    from app.models.user import UserInDB

    admin = UserInDB(
        email="admin@example.com",
        name="Admin User",
        hashed_password=hash_password("adminpass123"),
        role="admin",
    )
    await mock_db["users"].insert_one(admin.model_dump(by_alias=True))

    login = await client.post("/api/v1/auth/login", json={
        "email": "admin@example.com",
        "password": "adminpass123",
    })
    assert login.status_code == 200, login.text
    token = login.json()["tokens"]["accessToken"]
    return {"Authorization": f"Bearer {token}"}
