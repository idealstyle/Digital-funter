"""Basic health and identity tests for the Digital Funter API."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "Digital Funter"}


def test_root_endpoint_identifies_service() -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["name"] == "Digital Funter"
    assert response.json()["status"] == "mvp"
