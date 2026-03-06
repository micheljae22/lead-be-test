# Module Guide

## src/server.js
- App entry point.
- Initializes DB.
- Registers routes.

## src/config.js
- Loads `.env`.
- Exposes a `config` object used across the app.
- Includes email safety settings:
  - `EMAIL_MODE` (default: `mock`)
  - `EMAIL_OVERRIDE_TO` (optional)

## src/db.js
- Creates DB directory if needed.
- Opens SQLite DB.
- Creates tables with `CREATE TABLE IF NOT EXISTS`.
- Exposes promise helpers (`run`, `get`, `all`).

## src/routes/outreachRoutes.js
- Defines `POST /api/run-outreach`.

## src/routes/historyRoutes.js
- Defines `GET /api/history` and `DELETE /api/history/:id`.

## src/controllers/outreachController.js
- Orchestrates the outreach pipeline.
- Uses services + models.
- Streams NDJSON via `streamWriter`.
- Applies email safety controls:
  - When `EMAIL_MODE` is not `smtp`, email sending is skipped and results use `emailStatus: "skipped"`.
  - When `EMAIL_OVERRIDE_TO` is set, all emails are redirected to that address.

## src/controllers/historyController.js
- Returns history and deletes history rows.

## src/services/scraperService.js
- Mock scraper for MVP.

## src/services/aiService.js
- Generates outreach message.
- If template provided, fills `{businessName}`, `{website}`, `{query}`.

## src/services/outreachService.js
- Sends email via Nodemailer (Gmail SMTP).

## src/models/*.js
- Small, focused DB access functions.

## src/utils/*.js
- Helper functions:
  - lead hashing for dedupe
  - lead scoring

## src/stream/streamWriter.js
- NDJSON helpers: `writeStatus`, `writeResult`, `writeDone`.
