import sys
import os
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "supported_classes" in data

def test_model_status():
    response = client.get("/api/model/status")
    assert response.status_code == 200
    data = response.json()
    assert "loaded" in data

def test_model_classes():
    response = client.get("/api/model/classes")
    assert response.status_code == 200
    data = response.json()
    assert "all_trained_classes" in data

def test_dataset_stats():
    response = client.get("/api/dataset/stats")
    assert response.status_code == 200

def test_history_endpoints():
    response = client.get("/api/history")
    assert response.status_code == 200

if __name__ == "__main__":
    test_health()
    test_model_status()
    test_model_classes()
    test_dataset_stats()
    test_history_endpoints()
    print("ALL BACKEND API TESTS PASSED SUCCESSFULLY!")
