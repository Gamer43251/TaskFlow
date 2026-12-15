import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_task_crud(client):
    created = client.post(
        "/tasks/",
        json={
            "title": "Buy milk",
            "description": "Semi skimmed",
            "due_date": "2026-12-20",
            "priority": "High",
        },
    )

    assert created.status_code == 201
    task = created.json()
    assert task["title"] == "Buy milk"
    assert task["is_completed"] is False
    task_id = task["id"]

    listed = client.get("/tasks/")
    assert listed.status_code == 200
    assert any(item["id"] == task_id for item in listed.json())

    fetched = client.get(f"/tasks/{task_id}")
    assert fetched.status_code == 200
    assert fetched.json()["title"] == "Buy milk"

    updated = client.put(
        f"/tasks/{task_id}",
        json={"title": "Buy oat milk", "is_completed": True},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Buy oat milk"
    assert updated.json()["is_completed"] is True

    deleted = client.delete(f"/tasks/{task_id}")
    assert deleted.status_code == 204

    missing = client.get(f"/tasks/{task_id}")
    assert missing.status_code == 404


def test_rejects_empty_title_and_invalid_priority(client):
    empty_title = client.post("/tasks/", json={"title": "", "priority": "Medium"})
    assert empty_title.status_code == 422

    invalid_priority = client.post(
        "/tasks/",
        json={"title": "Read notes", "priority": "Urgent"},
    )
    assert invalid_priority.status_code == 422


def test_missing_task_returns_404(client):
    assert client.get("/tasks/99999").status_code == 404
    assert client.put("/tasks/99999", json={"title": "Gone"}).status_code == 404
    assert client.delete("/tasks/99999").status_code == 404
