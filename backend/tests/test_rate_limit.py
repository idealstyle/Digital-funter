"""Tests confirming the temporary unlimited-chat mode."""

from fastapi.testclient import TestClient
import app.main as main


def test_more_than_four_questions_are_allowed(monkeypatch) -> None:
    async def fake_generate_reply(message: str) -> str:
        return "Test reply"

    monkeypatch.setattr(main, "generate_reply", fake_generate_reply)
    client = TestClient(main.app)

    for index in range(6):
        response = client.post("/chat", json={"message": f"Test question {index}"})
        assert response.status_code == 200
        assert response.json()["reply"] == "Test reply"
