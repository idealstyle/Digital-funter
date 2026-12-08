"""Tests for the prototype API usage quota and cooldown behavior."""

import pytest
from fastapi import HTTPException

import app.main as main


def test_four_questions_allowed_and_fifth_is_rate_limited() -> None:
    client_key = "digital-funter-test-rate-limit"
    main.quota_state.pop(client_key, None)
    try:
        for _ in range(main.QUESTION_LIMIT):
            main.consume_question(client_key)

        state = main.quota_state[client_key]
        assert state["count"] == main.QUESTION_LIMIT
        assert state["blocked_until"] > main.time.time()

        with pytest.raises(HTTPException) as error:
            main.consume_question(client_key)

        assert error.value.status_code == 429
        assert int(error.value.headers["Retry-After"]) > 0
    finally:
        main.quota_state.pop(client_key, None)


def test_quota_resets_after_six_hour_cooldown(monkeypatch: pytest.MonkeyPatch) -> None:
    client_key = "digital-funter-test-cooldown"
    main.quota_state.pop(client_key, None)
    current_time = 1_000_000.0
    monkeypatch.setattr(main.time, "time", lambda: current_time)

    try:
        for _ in range(main.QUESTION_LIMIT):
            main.consume_question(client_key)

        current_time += main.WINDOW_SECONDS + 1
        main.consume_question(client_key)

        assert main.quota_state[client_key]["count"] == 1
        assert main.quota_state[client_key]["blocked_until"] == 0
    finally:
        main.quota_state.pop(client_key, None)
