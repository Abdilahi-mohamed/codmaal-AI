# API

Use /api as the base. Send JSON except where indicated. Authenticated requests use Authorization Bearer with the access token. Errors contain an error string. Expect 400 for validation, 401 for invalid sessions, 403 for permissions, 409 for stale writes, 429 for limits and 502/503 for providers.

| Route | Method | Purpose |
|---|---|---|
| health | GET | Storage and configured AI features |
| register, login | POST | Email or international phone, password, optional remember and device. Registration requires owner and business. |
| refresh | POST | Present refresh credential as bearer. Both credentials rotate. |
| logout, revoke | POST | End current session or revoke a device by id |
| workspace | GET | Role-filtered data. Optional from and to dates use YYYY-MM-DD. |
| profile, branch, employee, employee/status | POST | Owner changes with confirmed true |
| branch/select | POST | Select branch by id and clear pending command |
| prepare | POST | Supply branchId, command and optional stable key. Returns id, key, branchId, expires and record. |
| transactions | POST | Supply only the proposal id, key, branchId and confirmed true. Repeated keys do not commit twice. |
| cancel | POST | Discard pending action |
| ai/interpret | POST | Text in text field. Returns a proposal or message. |
| ai/transcribe, ai/receipt | POST | Raw audio or JPEG/PNG up to 5 MB |
| ai/speech | POST | Text in text field. Response is MP3. |
| seen, ticket | POST | Mark alerts read or submit confirmed support message |
| admin/list | GET | Separate platform key. Only platform metadata and support tickets. |
| admin/update, admin/message, admin/limit, admin/ticket | POST | Platform key, id, version, confirmed and endpoint-specific values. |

The typed field list in frontend/src/modules/transactions/forms.js supplies the app form contract. See [OpenAPI](openapi.json) for request shapes and backend/test for executable examples.
