import requests


def test_certificate_metadata_ipfs_pinning():
    base_url = "http://localhost:3000"
    endpoint = f"{base_url}/api/ipfs/pin"
    headers = {"Content-Type": "application/json"}
    timeout = 30

    valid_payload = {
        "metadata": {
            "studentName": "Alex Morgan",
            "registerNumber": "CERT-2026-001",
            "institutionName": "Example University",
            "degree": "Bachelor of Science",
            "issueDate": "2026-12-10",
        },
        "name": "certificate-CERT-2026-001",
    }

    try:
        response = requests.post(
            endpoint, json=valid_payload, headers=headers, timeout=timeout
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Valid IPFS pin request failed: {exc}") from exc

    assert response.status_code == 200, (
        f"Expected HTTP 200 for valid metadata, got {response.status_code}: "
        f"{response.text}"
    )
    try:
        result = response.json()
    except ValueError as exc:
        raise AssertionError("Valid pin response was not valid JSON") from exc

    assert isinstance(result.get("cid"), str) and result["cid"].strip(), (
        f"Expected a nonempty CID, got: {result.get('cid')!r}"
    )
    assert result.get("pinned") is True, (
        f"Expected pinned to be true, got: {result.get('pinned')!r}"
    )
    assert isinstance(result.get("provider"), str) and result["provider"].strip(), (
        f"Expected a nonempty provider, got: {result.get('provider')!r}"
    )
    assert isinstance(result.get("gatewayUrl"), str) and result["gatewayUrl"].strip(), (
        f"Expected a nonempty gatewayUrl, got: {result.get('gatewayUrl')!r}"
    )

    invalid_payload = {
        "metadata": "invalid metadata; expected an object",
        "name": "invalid-certificate-metadata",
    }

    try:
        invalid_response = requests.post(
            endpoint, json=invalid_payload, headers=headers, timeout=timeout
        )
    except requests.RequestException as exc:
        raise AssertionError(f"Invalid IPFS pin request failed: {exc}") from exc

    assert invalid_response.status_code == 400, (
        f"Expected HTTP 400 for invalid metadata, got "
        f"{invalid_response.status_code}: {invalid_response.text}"
    )


if __name__ == "__main__":
    test_certificate_metadata_ipfs_pinning()