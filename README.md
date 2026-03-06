# lead-be-test

Simple Node.js backend for a Lead Outreach Platform.

## Tech
- Node.js >= 18
- Express
- SQLite (sqlite3)
- Nodemailer (Gmail SMTP)
- dotenv
- CORS
- NDJSON streaming

## Setup
1. Install dependencies:

```bash
npm install
```

2. Create `.env`:

```bash
copy .env.example .env
```

3. Fill in Gmail SMTP credentials (use an **App Password**):
- `GMAIL_USER`
- `GMAIL_PASS`

4. Start server:

```bash
node src/server.js
```

Server runs at `http://localhost:3000`.

## Main Endpoint
`POST /api/run-outreach`

Returns **newline-delimited JSON** (NDJSON) with `status`, `result`, and `done` messages.

## Notes
- Scraping is mocked in `src/services/scraperService.js`.
- Database file auto-creates at `./data/lead_db.sqlite`.
