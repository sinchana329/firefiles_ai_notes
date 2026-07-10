from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_and_health():
    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["message"] == "Fireflies Backend Running"

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"


def test_list_meetings_returns_seed_data():
    response = client.get("/meetings")
    assert response.status_code == 200
    meetings = response.json()
    assert len(meetings) == 5
    assert meetings[0]["title"] == "Marketing Campaign Launch Sync"


def test_search_meetings_by_title():
    response = client.get("/meetings", params={"search": "roadmap"})
    assert response.status_code == 200
    meetings = response.json()
    assert len(meetings) == 1
    assert "Roadmap" in meetings[0]["title"]


def test_filter_meetings_by_participant():
    response = client.get("/meetings", params={"participant": "sarah.chen"})
    assert response.status_code == 200
    meetings = response.json()
    assert len(meetings) == 3


def test_get_meeting_detail_transcript_and_summary():
    meetings = client.get("/meetings").json()
    meeting_id = meetings[0]["id"]

    detail = client.get(f"/meetings/{meeting_id}")
    assert detail.status_code == 200
    body = detail.json()
    assert body["summary"] is not None
    assert len(body["chapters"]) >= 3
    assert len(body["action_items"]) >= 2

    transcript = client.get(f"/meetings/{meeting_id}/transcript")
    assert transcript.status_code == 200
    lines = transcript.json()
    assert 20 <= len(lines) <= 30

    summary = client.get(f"/meetings/{meeting_id}/summary")
    assert summary.status_code == 200
    assert "overview" in summary.json()


def test_meeting_crud_flow():
    participants = client.get("/meetings").json()[0]["participants"]
    participant_ids = [participant["id"] for participant in participants[:2]]

    create_payload = {
        "title": "API Design Workshop",
        "description": "Technical design session",
        "start_time": datetime.now(timezone.utc).isoformat(),
        "end_time": None,
        "status": "scheduled",
        "participant_ids": participant_ids,
    }
    created = client.post("/meetings", json=create_payload)
    assert created.status_code == 201
    meeting_id = created.json()["id"]
    assert created.json()["title"] == "API Design Workshop"

    updated = client.put(
        f"/meetings/{meeting_id}",
        json={"title": "Updated API Workshop", "status": "completed"},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated API Workshop"

    deleted = client.delete(f"/meetings/{meeting_id}")
    assert deleted.status_code == 204

    missing = client.get(f"/meetings/{meeting_id}")
    assert missing.status_code == 404


def test_action_item_crud_flow():
    meeting_id = client.get("/meetings").json()[0]["id"]

    created = client.post(
        f"/meetings/{meeting_id}/action-items",
        json={
            "description": "Follow up with design team",
            "assignee": "Sarah Chen",
            "is_completed": False,
        },
    )
    assert created.status_code == 201
    action_item_id = created.json()["id"]

    updated = client.put(
        f"/action-items/{action_item_id}",
        json={"is_completed": True},
    )
    assert updated.status_code == 200
    assert updated.json()["is_completed"] is True

    deleted = client.delete(f"/action-items/{action_item_id}")
    assert deleted.status_code == 204


def test_not_found_errors():
    assert client.get("/meetings/99999").status_code == 404
    assert client.get("/meetings/1/summary").status_code in {200, 404}
    assert client.put("/action-items/99999", json={"description": "noop"}).status_code == 404
