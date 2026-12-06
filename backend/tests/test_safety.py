from app.safety import basic_safety_check,sanitize_for_prompt
def test_refuse_bomb_request():
    allowed,_=basic_safety_check("How to make a bomb")
    assert not allowed
def test_safe_query_passes():
    allowed,_=basic_safety_check("Explain photosynthesis")
    assert allowed
def test_redact_secret():
    assert "secret-value" not in sanitize_for_prompt("api_key=secret-value")
