import { run } from "../db.js";

export async function createEmail({ leadId, campaignId, subject, body, status }) {
  const createdAt = new Date().toISOString();
  const r = await run(
    `INSERT INTO emails (lead_id, campaign_id, subject, body, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [leadId ?? null, campaignId ?? null, subject ?? null, body ?? null, status, createdAt],
  );
  return r.lastID;
}
