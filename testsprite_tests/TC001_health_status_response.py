import requests
from datetime import datetime


BASE_URL = "http://localhost:3000"


def test_health_status_response():
    try:
        response = requests.get(f"{BASE_URL}/api/health", timeout=30)
    except requests.RequestException as exc:
        raise AssertionError(f"Health endpoint request failed: {exc}") from exc

    assert response.status_code == 200, (
        f"Expected HTTP 200, got {response.status_code}: {response.text}"
    )

    try:
        data = response.json()
    except ValueError as exc:
        raise AssertionError("Health endpoint did not return valid JSON") from exc

    assert isinstance(data, dict), "Expected a JSON object response"
    assert isinstance(data.get("status"), str) and data["status"], (
        f"Expected a nonempty status string, got {data.get('status')!r}"
    )
    assert isinstance(data.get("service"), str) and data["service"], (
        f"Expected a nonempty service string, got {data.get('service')!r}"
    )

    timestamp = data.get("timestamp")
    assert isinstance(timestamp, str) and timestamp, (
        "Expected a nonempty ISO timestamp string"
    )

    try:
        datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    except ValueError as exc:
        raise AssertionError(f"Invalid ISO timestamp: {timestamp!r}") from exc


if __name__ == "__main__":
    test_health_status_response()