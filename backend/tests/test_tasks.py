def create_user_and_token(client, email):
    client.post(
        "/api/v1/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": "testpassword123",
        },
    )

    response = client.post(
        "/api/v1/auth/login",
        data={
            "username": email,
            "password": "testpassword123",
        },
    )

    return response.json()["access_token"]


def test_create_task(client):
    token = create_user_and_token(client, "user1@example.com")

    response = client.post(
        "/api/v1/tasks",
        headers={"Authorization": f"Bearer {token}"},
        json={"title": "Test Nexora task"},
    )

    assert response.status_code == 201
    assert response.json()["title"] == "Test Nexora task"
    assert response.json()["priority"] == "Medium"
    assert response.json()["status"] == "Pending"


def test_list_tasks(client):
    token = create_user_and_token(client, "user2@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    client.post(
        "/api/v1/tasks",
        headers=headers,
        json={"title": "First task"},
    )

    response = client.get("/api/v1/tasks", headers=headers)

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "First task"


def test_update_task(client):
    token = create_user_and_token(client, "user3@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/v1/tasks",
        headers=headers,
        json={"title": "Original task"},
    )

    task_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/tasks/{task_id}",
        headers=headers,
        json={"status": "Completed", "priority": "High"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Completed"
    assert response.json()["priority"] == "High"


def test_delete_task(client):
    token = create_user_and_token(client, "user4@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/v1/tasks",
        headers=headers,
        json={"title": "Task to delete"},
    )

    task_id = created.json()["id"]

    deleted = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers=headers,
    )

    assert deleted.status_code == 204

    listed = client.get("/api/v1/tasks", headers=headers)
    assert listed.status_code == 200
    assert listed.json() == []


def test_tasks_require_authentication(client):
    response = client.get("/api/v1/tasks")

    assert response.status_code == 401


def test_user_cannot_access_another_users_task(client):
    token_a = create_user_and_token(client, "owner@example.com")
    token_b = create_user_and_token(client, "other@example.com")

    created = client.post(
        "/api/v1/tasks",
        headers={"Authorization": f"Bearer {token_a}"},
        json={"title": "Private task"},
    )

    task_id = created.json()["id"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    listed = client.get("/api/v1/tasks", headers=headers_b)
    updated = client.patch(
        f"/api/v1/tasks/{task_id}",
        headers=headers_b,
        json={"title": "Unauthorized change"},
    )
    deleted = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers=headers_b,
    )

    assert listed.status_code == 200
    assert listed.json() == []
    assert updated.status_code == 404
    assert deleted.status_code == 404
