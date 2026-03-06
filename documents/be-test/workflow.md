# Outreach Workflow

This describes what happens when the frontend calls `POST /api/run-outreach`.

## Pipeline
1. **Validate input**
   - Ensure `query` exists and is non-empty.

2. **Create campaign**
   - Insert a row in `campaigns` with the query and timestamp.

3. **Scrape leads (mock)**
   - `scraperService.scrapeLeadsMock(query)` returns 5–10 fake leads.

4. **Deduplicate**
   - For each lead, generate a stable `hash` using `utils/hashLead.js`.
   - Drop duplicates within the request.

5. **Score leads**
   - Compute `score` for each lead using `utils/scoreLead.js`.

6. **Generate outreach message**
   - If `emailTemplate` is provided: fill placeholders.
   - Else: generate a default friendly message.

7. **Send email (if possible)**
   - If `lead.email` exists, use Nodemailer (Gmail SMTP).
   - SMTP config comes from env vars (`GMAIL_USER`, `GMAIL_PASS`).

8. **Persist results**
   - Upsert lead into `leads`.
   - Insert email record into `emails` with subject/body/status.
   - Update campaign totals.

9. **Stream progress**
   - Stream `status` updates while processing.
   - Stream one `result` per processed lead.
   - Stream final `done` message.

## Streaming Notes
The response is NDJSON: each message is a single JSON object followed by `\n`.

This is designed to match a frontend that reads the response body as a stream.
