from sqlalchemy.exc import SQLAlchemyError

from app import main


def test_health_live_returns_alive(client):
    response = client.get("/health/live")

    assert response.status_code == 200
    assert response.json() == {
        "status": "alive",
        "service": "Nexora API",
    }


def test_legacy_health_route_remains_available(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "alive",
        "service": "Nexora API",
    }


def test_health_ready_when_database_is_available(client):
    response = client.get("/health/ready")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ready",
        "service": "Nexora API",
        "database": "connected",
    }


def test_health_ready_returns_503_when_database_is_unavailable(
    client, monkeypatch
):
    def fail_connect():
        raise SQLAlchemyError("Database unavailable")

    monkeypatch.setattr(main.engine, "connect", fail_connect)

    response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.json() == {
        "status": "unavailable",
        "service": "Nexora API",
        "database": "disconnected",
    }