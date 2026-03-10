# Backend Architecture (lead-be-test)

## Overview
This backend is a small, modular Node.js (ES modules) project built with Express. It exposes an NDJSON streaming endpoint for running outreach campaigns and a simple history API.

## Frontend serving (static)
This backend also serves the frontend UI (ES module scripts require HTTP) from a sibling folder `lead-app-fe/`.

Recommended layout:

```
lead-app/
  lead-be-test/
  lead-app-fe/
```

Static entry pages served by `src/server.js`:
- `/` → `lead-app-fe/index.html`
- `/history` and `/history/` → `lead-app-fe/history/index.html`
- `/templates` and `/templates/` → `lead-app-fe/templates/index.html`

## High-level Components
- **Express server** (`src/server.js`)
  - Sets up middleware (CORS, JSON parsing)
  - Mounts API routes
  - Initializes SQLite database on startup

- **Config** (`src/config.js`)
  - Loads environment variables via `dotenv`
  - Centralizes settings like port and DB file path
  - Provides email safety controls (`EMAIL_MODE`, `EMAIL_OVERRIDE_TO`)

- **Database layer** (`src/db.js`)
  - Creates `./data` directory if missing
  - Opens SQLite database
  - Creates required tables (`campaigns`, `leads`, `emails`)
  - Exposes promise-based helpers: `run`, `get`, `all`

- **Routes** (`src/routes/*`)
  - `outreachRoutes.js` → `POST /api/run-outreach`
  - `historyRoutes.js` → `GET /api/history`, `DELETE /api/history/:id`

- **Controllers** (`src/controllers/*`)
  - `outreachController.js` orchestrates the outreach pipeline and writes NDJSON events
  - `historyController.js` returns history and supports delete

- **Services** (`src/services/*`)
  - `scraperService.js`: mock lead scraping
  - `aiService.js`: message generation (template or fallback)
  - `outreachService.js`: email sending via Nodemailer

- **Models** (`src/models/*`)
  - Thin DB helpers for `campaigns`, `leads`, and `emails`

- **Utilities** (`src/utils/*`)
  - `hashLead.js`: stable hash used for deduplication
  - `scoreLead.js`: simple lead scoring for MVP

- **Streaming** (`src/stream/streamWriter.js`)
  - Small helpers for NDJSON streaming (`status`, `result`, `done`)

## Request Lifecycle (summary)
1. Frontend calls `POST /api/run-outreach`.
2. A campaign row is created.
3. Mock leads are generated, hashed, deduplicated, and scored.
4. For each lead:
   - Generate message
   - Attempt email send (if lead has email and `EMAIL_MODE=smtp`)
   - Persist lead + email record in SQLite
   - Stream a `result` message to frontend
5. Write final `done` message.

## Environment Variables (summary)
- `PORT`: server port (default `3000`)
- `DB_FILE`: SQLite file path (default `./data/lead_db.sqlite`)
- `GMAIL_USER`, `GMAIL_PASS`: Gmail SMTP credentials (use an App Password)
- `DEFAULT_FROM_NAME`, `DEFAULT_FROM_EMAIL`: From header defaults
- `EMAIL_MODE`:
  - `mock` (default): never send real email; results use `emailStatus: "skipped"`
  - `smtp`: enable real sending through Nodemailer
- `EMAIL_OVERRIDE_TO`: if set, forces all outbound mail to a safe test inbox
