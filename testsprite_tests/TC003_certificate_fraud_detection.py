import requests

BASE_URL = "http://localhost:3000"
TIMEOUT = 30


def test_certificate_fraud_detection():
    url = f"{BASE_URL}/api/ai/fraud-detect"
    headers = {"Content-Type": "application/json"}
    valid_payload = {
        "imageBase64": (
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8"
            "/x8AAwMCAO+/pWQAAAAASUVORK5CYII="
        ),
        "mimeType": "image/png",
        "certificateText": (
            "Bachelor of Science in Computer Science. Student: Alex Morgan. "
            "Register Number: CS2024001. Institution: Example University. "
            "CGPA: 3.8. Issue Date: 2024-06-15."
        ),
        "expectedRecord": {
            "studentName": "Alex Morgan",
            "registerNumber": "CS2024001",
            "institutionName": "Example University",
            "degree": "Bachelor of Science",
            "department": "Computer Science",
            "cgpa": "3.8",
            "issueDate": "2024-06-15",
        },
    }

    try:
        response = requests.post(
            url, json=valid_payload, headers=headers, timeout=TIMEOUT
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Fraud detection request failed: {exc}") from exc

    assert response.status_code in (200, 500), (
        f"Unexpected status {response.status_code}: {response.text}"
    )
    try:
        result = response.json()
    except ValueError as exc:
        raise AssertionError("Fraud detection response was not valid JSON") from exc

    assert isinstance(result, dict), "Fraud detection response must be a JSON object"

    if response.status_code == 200:
        required_fields = {
            "fraudProbability",
            "verdict",
            "confidenceScore",
            "findings",
            "visualAnomaliesDetected",
            "summary",
        }
        assert required_fields.issubset(result), (
            f"Missing response fields: {required_fields - result.keys()}"
        )
        assert isinstance(result["fraudProbability"], (int, float))
        assert isinstance(result["verdict"], str) and result["verdict"].strip()
        assert isinstance(result["confidenceScore"], (int, float))
        assert isinstance(result["findings"], list)
        assert all(isinstance(finding, str) for finding in result["findings"])
        assert isinstance(result["visualAnomaliesDetected"], bool)
        assert isinstance(result["summary"], str) and result["summary"].strip()
    else:
        assert isinstance(result.get("error"), str) and result["error"].strip()
        assert "verdict" not in result, "Inference failure must not include a final verdict"

    try:
        missing_input_response = requests.post(
            url, json={}, headers=headers, timeout=TIMEOUT
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Missing-input request failed: {exc}") from exc

    assert missing_input_response.status_code >= 400, (
        f"Expected an error for missing inputs, got "
        f"{missing_input_response.status_code}: {missing_input_response.text}"
    )
    try:
        missing_input_result = missing_input_response.json()
    except ValueError as exc:
        raise AssertionError("Missing-input error response was not valid JSON") from exc

    assert isinstance(missing_input_result, dict)
    assert isinstance(missing_input_result.get("error"), str)
    assert missing_input_result["error"].strip()
    assert "verdict" not in missing_input_result, (
        "Missing inputs must not produce a final fraud verdict"
    )


if __name__ == "__main__":
    test_certificate_fraud_detection()