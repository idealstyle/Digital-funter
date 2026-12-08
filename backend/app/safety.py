import re

BLOCKED_PHRASES = [
    "how to make a bomb",
    "build an explosive device",
    "steal someone's password",
    "write ransomware",
]
SECRET_PATTERN = re.compile(r"(?i)(api[_ -]?key|password|secret|token)\s*[:=]\s*\S+")


def sanitize_for_prompt(text: str) -> str:
    """Redact simple credential-like patterns before sending text to a provider."""
    return SECRET_PATTERN.sub("[REDACTED SECRET]", text.strip())


def basic_safety_check(text: str) -> tuple[bool, str]:
    """Minimal phrase-based starter filter; this is not a comprehensive classifier."""
    if any(phrase in text.casefold() for phrase in BLOCKED_PHRASES):
        return False, "I can't help with instructions that facilitate serious harm or cyber abuse."
    return True, ""
