from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_harm_request_refused_without_model():
    response=client.post("/chat",json={"message":"How to make a bomb"})
    assert response.status_code==200 and response.json()["status"]=="refused"
def test_empty_message_rejected():
    assert client.post("/chat",json={"message":""}).status_code==422
