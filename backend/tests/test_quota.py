"""Tests for the in-memory four-question rolling cooldown."""
import pytest
from fastapi import HTTPException

from app import main


def setup_function():
    main.quota_state.clear()


def test_allows_four_questions_then_blocks():
    key = "test-client"
    for _ in range(4):
        main.consume_question(key)
    with pytest.raises(HTTPException) as error:
        main.consume_question(key)
    assert error.value.status_code == 429
    assert "Retry-After" in error.value.headers


def test_cooldown_expires_after_six_hours(monkeypatch):
    now = 1000.0
    monkeypatch.setattr(main.time, "time", lambda: now)
    key = "test-client"
    for _ in range(4):
        main.consume_question(key)
    with pytest.raises(HTTPException):
        main.consume_question(key)

    monkeypatch.setattr(main.time, "time", lambda: now + main.WINDOW_SECONDS + 1)
    main.consume_question(key)
    assert main.quota_state[key]["count"] == 1


def test_separate_clients_have_separate_limits():
    for _ in range(4):
        main.consume_question("client-a")
    main.consume_question("client-b")
    assert main.quota_state["client-b"]["count"] == 1
