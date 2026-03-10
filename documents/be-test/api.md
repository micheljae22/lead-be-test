# API Documentation

Base URL: `http://localhost:3000`

## Pages (served by backend)
These are static HTML entrypoints served by the backend:
- `GET /` → Dashboard
- `GET /templates` (or `/templates/`) → Templates page
- `GET /history` (or `/history/`) → History page

## Health
### GET `/health`
Returns:
```json
{ "ok": true }
```

## Outreach
### POST `/api/run-outreach`
Runs an outreach campaign and returns **NDJSON** (newline-delimited JSON) streaming events.

#### Request Body
```json
{
  "query": "cafes in colombo",
  "emailTemplate": "",
  "senderConfig": {
    "senderName": "John",
    "gmailUser": "you@gmail.com",
    "gmailPass": "app-password",
    "subjectTemplate": "Quick tip for {businessName}"
  }
}
```

Notes:
- The backend **does not** use `senderConfig.gmailPass` from the request for SMTP. SMTP credentials come from environment variables (`GMAIL_USER`, `GMAIL_PASS`).
- `emailTemplate` is optional. If empty, the backend generates a friendly default message.
- Email sending can be controlled via environment:
  - `EMAIL_MODE=mock` will skip sending and mark results as `emailStatus: "skipped"`.
  - `EMAIL_MODE=smtp` enables real sending via Gmail SMTP.
  - `EMAIL_OVERRIDE_TO=you@example.com` forces all outbound emails to go to a safe test inbox.

#### Streaming Response Format (NDJSON)
Status message:
```json
{ "type": "status", "message": "Searching for leads..." }
```

Lead result:
```json
{
  "type": "result",
  "data": {
    "businessName": "Cafe Aroma",
    "email": "info@cafearoma.com",
    "phone": "+94 111111",
    "address": "Colombo",
    "url": "https://cafearoma.com",
    "source": "mock",
    "emailStatus": "sent",
    "generatedEmail": "..."
  }
}
```

Done:
```json
{ "type": "done", "summary": "10 leads processed" }
```

## History
### GET `/api/history`
Returns a JSON response with the most recent outreach email events.

Response:
```json
{
  "history": [
    {
      "id": 123,
      "business_name": "Cafe Aroma",
      "domain": "cafearoma.com",
      "contact_value": "info@cafearoma.com",
      "timestamp": "2026-01-01T12:00:00.000Z",
      "contact_method": "Email"
    }
  ]
}
```

### DELETE `/api/history/:id`
Deletes a history row by `emails.id`.

Response:
```json
{ "ok": true }
```
