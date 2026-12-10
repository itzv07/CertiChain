import base64
import json
import struct
import zlib

import requests


def test_certificate_image_text_extraction():
    base_url = "http://localhost:3000"
    endpoint = f"{base_url}/api/ai/ocr"
    timeout = 30

    def png_chunk(chunk_type, data):
        return (
            struct.pack(">I", len(data))
            + chunk_type
            + data
            + struct.pack(">I", zlib.crc32(chunk_type + data) & 0xFFFFFFFF)
        )

    image_data = b"\x00\xff\xff\xff"
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
        + png_chunk(b"IDAT", zlib.compress(image_data))
        + png_chunk(b"IEND", b"")
    )
    valid_image_base64 = base64.b64encode(png_bytes).decode("ascii")

    try:
        response = requests.post(
            endpoint,
            json={"imageBase64": valid_image_base64, "mimeType": "image/png"},
            headers={"Content-Type": "application/json"},
            timeout=timeout,
        )
    except requests.RequestException as exc:
        raise AssertionError(f"OCR request failed: {exc}") from exc

    assert response.status_code == 200, (
        f"Expected HTTP 200 for valid image, got {response.status_code}: "
        f"{response.text}"
    )
    try:
        result = response.json()
    except json.JSONDecodeError as exc:
        raise AssertionError("OCR success response was not valid JSON") from exc

    required_fields = (
        "studentName",
        "registerNumber",
        "institutionName",
        "degree",
        "department",
        "cgpa",
        "issueDate",
        "referenceKey",
        "rawText",
    )
    for field in required_fields:
        assert field in result, f"Missing documented OCR field: {field}"
        assert isinstance(result[field], str), f"{field} should be a string"

    error_payloads = (
        {"imageBase64": "not-valid-base64!", "mimeType": "image/png"},
        {"imageBase64": valid_image_base64, "mimeType": "application/pdf"},
    )
    for payload in error_payloads:
        try:
            error_response = requests.post(
                endpoint,
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=timeout,
            )
        except requests.RequestException as exc:
            raise AssertionError(f"OCR error-case request failed: {exc}") from exc

        assert error_response.status_code == 500, (
            f"Expected HTTP 500 for invalid or unsupported image, got "
            f"{error_response.status_code}: {error_response.text}"
        )
        try:
            error_body = error_response.json()
        except json.JSONDecodeError as exc:
            raise AssertionError("OCR error response was not valid JSON") from exc

        assert isinstance(error_body.get("error"), str) and error_body["error"], (
            "Error response must include a nonempty error"
        )
        assert isinstance(error_body.get("details"), str), (
            "Error response must include details"
        )


if __name__ == "__main__":
    test_certificate_image_text_extraction()