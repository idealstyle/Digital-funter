import re
BLOCKED_PHRASES=["how to make a bomb","build an explosive device","steal someone's password","write ransomware"]
SECRET_PATTERN=re.compile(r"(?i)(api[_ -]?key|password|secret|token)\\s*[:=]\\s*\\S+")
def sanitize_for_prompt(text:str)->str:
    return SECRET_PATTERN.sub("[REDACTED SECRET]",text.strip())
def basic_safety_check(text:str)->tuple[bool,str]:
    if any(p in text.casefold() for p in BLOCKED_PHRASES):
        return False,"I can't help with instructions that facilitate serious harm or cyber abuse."
    return True,""
