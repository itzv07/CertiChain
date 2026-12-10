import requests


BASE_URL = "http://localhost:3000"


def test_credential_assistant_chat():
    url = f"{BASE_URL}/api/ai/chat"
    headers = {"Content-Type": "application/json"}
    timeout = 30

    valid_payload = {
        "messages": [
            {"role": "user", "content": "How can I verify the authenticity of a digital credential?"}
        ],
        "contextData": {
            "platform": "CertiChain",
            "topic": "credential verification",
        },
    }

    try:
        response = requests.post(
            url, json=valid_payload, headers=headers, timeout=timeout
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Valid chat request failed: {exc}") from exc

    assert response.status_code == 200, (
        f"Expected HTTP 200 for valid chat request, got {response.status_code}: "
        f"{response.text}"
    )
    try:
        data = response.json()
    except ValueError as exc:
        raise AssertionError("Valid chat response was not valid JSON") from exc

    assert isinstance(data, dict), "Chat response must be a JSON object"
    assert isinstance(data.get("reply"), str), "Chat response must contain a string reply"
    assert data["reply"].strip(), "Assistant reply must be nonempty"

    malformed_payload = {}
    try:
        error_response = requests.post(
            url, json=malformed_payload, headers=headers, timeout=timeout
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Malformed chat request failed: {exc}") from exc

    assert error_response.status_code == 500, (
        f"Expected HTTP 500 for malformed chat request, got "
        f"{error_response.status_code}: {error_response.text}"
    )
    try:
        error_data = error_response.json()
    except ValueError as exc:
        raise AssertionError("Malformed chat response was not valid JSON") from exc

    assert isinstance(error_data, dict), "Error response must be a JSON object"
    assert isinstance(error_data.get("error"), str) and error_data["error"], (
        "Error response must contain a nonempty error string"
    )
    assert isinstance(error_data.get("details"), str), (
        "Error response must contain a details string"
    )


if __name__ == "__main__":
    test_credential_assistant_chat()