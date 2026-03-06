import { all, get, run } from "../db.js";

export async function upsertLead(lead) {
  const createdAt = new Date().toISOString();

  const existing = await get(`SELECT * FROM leads WHERE hash = ?`, [lead.hash]);
  if (existing) return existing;

  const r = await run(
    `INSERT INTO leads (
      hash, name, phone, website, email, address, category, source,
      score, status, created_at, last_outreach_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      lead.hash,
      lead.name,
      lead.phone ?? null,
      lead.website ?? null,
      lead.email ?? null,
      lead.address ?? null,
      lead.category ?? null,
      lead.source ?? null,
      lead.score ?? 0,
      lead.status ?? null,
      createdAt,
      lead.lastOutreachAt ?? null,
    ],
  );

  return get(`SELECT * FROM leads WHERE id = ?`, [r.lastID]);
}

export async function setLeadStatus({ leadId, status }) {
  await run(`UPDATE leads SET status = ? WHERE id = ?`, [status, leadId]);
  return get(`SELECT * FROM leads WHERE id = ?`, [leadId]);
}

export async function setLeadLastOutreach({ leadId }) {
  const ts = new Date().toISOString();
  await run(`UPDATE leads SET last_outreach_at = ? WHERE id = ?`, [ts, leadId]);
  return get(`SELECT * FROM leads WHERE id = ?`, [leadId]);
}

export async function listLatestLeads({ limit = 50 } = {}) {
  return all(
    `SELECT * FROM leads
     ORDER BY datetime(created_at) DESC
     LIMIT ?`,
    [limit],
  );
}
