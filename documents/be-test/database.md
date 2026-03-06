# Database (SQLite)

## File Location
The SQLite database file is created automatically at:

`./data/lead_db.sqlite`

The code ensures the `./data` directory exists on startup.

## Tables

### campaigns
Tracks each outreach run.

Columns:
- `id` (PK)
- `query` (TEXT)
- `created_at` (TEXT, ISO timestamp)
- `total_leads` (INTEGER)
- `sent` (INTEGER)
- `failed` (INTEGER)

### leads
Stores unique leads (deduplicated by `hash`).

Columns:
- `id` (PK)
- `hash` (TEXT, UNIQUE)
- `name` (TEXT)
- `phone` (TEXT)
- `website` (TEXT)
- `email` (TEXT)
- `address` (TEXT)
- `category` (TEXT)
- `source` (TEXT)
- `score` (REAL)
- `status` (TEXT)
- `created_at` (TEXT)
- `last_outreach_at` (TEXT)

### emails
Stores the generated email content per lead per campaign.

Columns:
- `id` (PK)
- `lead_id` (FK → leads.id)
- `campaign_id` (FK → campaigns.id)
- `subject` (TEXT)
- `body` (TEXT)
- `status` (TEXT)
- `created_at` (TEXT)

## Why separate leads vs emails?
- `leads` represents the business identity.
- `emails` represents an outreach attempt (content + status) for a given campaign.

This makes it easier to query history and keep campaign-level stats.
