
# TestSprite AI Testing Report(MCP)

---

## 1️⃣ Document Metadata
- **Project Name:** CertiChain
- **Date:** 2026-12-10
- **Prepared by:** TestSprite AI Team

---

## 2️⃣ Requirement Validation Summary

#### Test TC001 health status response
- **Test Code:** [TC001_health_status_response.py](./TC001_health_status_response.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/4db7cdd3-c55e-45bc-a6d9-4ea12541ed4e
- **Status:** ✅ Passed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---

#### Test TC002 credential assistant chat
- **Test Code:** [TC002_credential_assistant_chat.py](./TC002_credential_assistant_chat.py)
- **Test Error:** Traceback (most recent call last):
  File "/var/task/runner.py", line 234, in run
    ran = _invoke_uncalled_tests(env, called_during_exec)
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/var/task/runner.py", line 87, in _invoke_uncalled_tests
    fn()
  File "<string>", line 50, in test_credential_assistant_chat
AssertionError: Expected HTTP 500 for malformed chat request, got 200: {"reply":"Hello! I am the CertiChain AI Assistant. I can help you quickly and securely verify the authenticity of academic or professional credentials using our decentralized verification pipeline.\n\nHere is how the verification process works:\n\n1. **Instant O(1) Pre-Check (Bloom Filter):** We run the credential's cryptographic signature through our high-efficiency Bloom Filter to instantly check existence without bogging down the network.\n2. **Decentralized Integrity Check (SHA-256 & IPFS):** We compare the document's hash against the immutable record stored on the Ethereum blockchain (`CertificateRegistry.sol`) and retrieve the original artifact from IPFS.\n3. **Issuer Authentication:** We verify that the issuing institution is an accredited member of our trusted decentralized consortium.\n\n**How would you like to proceed?** \nIf you have a certificate file, hash, or credential ID you would like to verify, please provide it, and I will guide you through the verification process."}

- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/053e2a3d-51ea-461f-8c53-5b8182097843
- **Status:** ❌ Failed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---

#### Test TC003 certificate fraud detection
- **Test Code:** [TC003_certificate_fraud_detection.py](./TC003_certificate_fraud_detection.py)
- **Test Error:** Traceback (most recent call last):
  File "/var/task/runner.py", line 234, in run
    ran = _invoke_uncalled_tests(env, called_during_exec)
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/var/task/runner.py", line 87, in _invoke_uncalled_tests
    fn()
  File "<string>", line 79, in test_certificate_fraud_detection
AssertionError: Expected an error for missing inputs, got 200: {"fraudProbability":100,"verdict":"TAMPERED_FORGERY","confidenceScore":99,"ocrExtractedName":"N/A","ocrExtractedDegree":"N/A","ocrExtractedCgpa":"N/A","ocrExtractedIssuer":"N/A","findings":["No text details or certificate image provided for extraction.","Expected blockchain master record is completely empty.","Unable to verify cryptographic proofs, digital signatures, or visual authenticity due to lack of input data."],"visualAnomaliesDetected":true,"summary":"The analysis could not be completed because no certificate data or master record was provided. Treated as unverified and flagged due to missing expected validation parameters."}

- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/a7504f1a-51f7-423c-980b-516762f4ed03
- **Status:** ❌ Failed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---

#### Test TC004 certificate image text extraction
- **Test Code:** [TC004_certificate_image_text_extraction.py](./TC004_certificate_image_text_extraction.py)
- **Test Error:** Traceback (most recent call last):
  File "/var/task/runner.py", line 234, in run
    ran = _invoke_uncalled_tests(env, called_during_exec)
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/var/task/runner.py", line 87, in _invoke_uncalled_tests
    fn()
  File "<string>", line 63, in test_certificate_image_text_extraction
AssertionError: studentName should be a string

- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/a0f0152c-af71-460c-a716-1bbc16e8bb93
- **Status:** ❌ Failed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---

#### Test TC005 guest verification rate limit
- **Test Code:** [TC005_guest_verification_rate_limit.py](./TC005_guest_verification_rate_limit.py)
- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/373407d3-21c4-4a36-848a-42f0520c1121
- **Status:** ✅ Passed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---

#### Test TC006 certificate metadata ipfs pinning
- **Test Code:** [TC006_certificate_metadata_ipfs_pinning.py](./TC006_certificate_metadata_ipfs_pinning.py)
- **Test Error:** Traceback (most recent call last):
  File "/var/task/runner.py", line 234, in run
    ran = _invoke_uncalled_tests(env, called_during_exec)
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/var/task/runner.py", line 87, in _invoke_uncalled_tests
    fn()
  File "<string>", line 62, in test_certificate_metadata_ipfs_pinning
AssertionError: Expected HTTP 400 for invalid metadata, got 200: {"cid":"bafkreiheer37al43vyowqpajovxrvrrmmm7vsqz3hallenqfuo37shb3cu","pinned":true,"provider":"filebase","gatewayUrl":"https://ipfs.filebase.io/ipfs/bafkreiheer37al43vyowqpajovxrvrrmmm7vsqz3hallenqfuo37shb3cu"}

- **Test Visualization and Result:** https://www.testsprite.com/dashboard-v3/o/fdde0d1e-71bd-5a14-8fbc-da511ee77d42/projects/mcp/457fe5c5-286b-5e49-a439-9672c3a6f056/test/030fa589-0757-4995-920d-02dc650b90a7
- **Status:** ❌ Failed
- **Analysis / Findings:** {{TODO:AI_ANALYSIS}}.
---


## 3️⃣ Coverage & Matching Metrics

- **33.33** of tests passed

| Requirement        | Total Tests | ✅ Passed | ❌ Failed  |
|--------------------|-------------|-----------|------------|
| ...                | ...         | ...       | ...        |
---


## 4️⃣ Key Gaps / Risks
{AI_GNERATED_KET_GAPS_AND_RISKS}
---