import uuid
from datetime import datetime
import requests


BASE_URL = "http://localhost:3000"


def test_guest_verification_rate_limit():
    guest_id = f"tc005-{uuid.uuid4()}"
    url = f"{BASE_URL}/api/verify/check-rate-limit"
    headers = {"Content-Type": "application/json", "Accept": "application/json"}

    try:
        initial_response = requests.post(
            url,
            json={"guestId": guest_id},
            headers=headers,
            timeout=30,
        )
        assert initial_response.status_code == 200, (
            f"Expected initial request to return 200; got "
            f"{initial_response.status_code}: {initial_response.text}"
        )
        initial_data = initial_response.json()
        assert initial_data.get("allowed") is True, initial_data
        assert initial_data.get("remaining") == 0, (
            f"Expected no checks remaining after the one permitted check; got "
            f"{initial_data.get('remaining')!r}"
        )

        exhausted_response = requests.post(
            url,
            json={"guestId": guest_id},
            headers=headers,
            timeout=30,
        )
        assert exhausted_response.status_code == 429, (
            f"Expected quota exhaustion to return 429; got "
            f"{exhausted_response.status_code}: {exhausted_response.text}"
        )
        exhausted_data = exhausted_response.json()
        assert exhausted_data.get("allowed") is False, exhausted_data
        assert exhausted_data.get("remaining") == 0, exhausted_data

        reset_at = exhausted_data.get("resetAt")
        assert isinstance(reset_at, str) and reset_at, exhausted_data
        try:
            datetime.fromisoformat(reset_at.replace("Z", "+00:00"))
        except ValueError as exc:
            raise AssertionError(f"resetAt is not a valid ISO timestamp: {reset_at!r}") from exc

        assert isinstance(exhausted_data.get("message"), str), exhausted_data
        assert exhausted_data["message"].strip(), exhausted_data

    except requests.RequestException as exc:
        raise AssertionError(f"Rate-limit API request failed: {exc}") from exc


if __name__ == "__main__":
    test_guest_verification_rate_limit()