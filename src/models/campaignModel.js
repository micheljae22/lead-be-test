import { get, run } from "../db.js";

export async function createCampaign({ query }) {
  const createdAt = new Date().toISOString();
  const r = await run(
    `INSERT INTO campaigns (query, created_at, total_leads, sent, failed)
     VALUES (?, ?, 0, 0, 0)`
    ,
    [query, createdAt],
  );
  return getCampaignById(r.lastID);
}

export function getCampaignById(id) {
  return get(`SELECT * FROM campaigns WHERE id = ?`, [id]);
}

export async function updateCampaignTotals({
  campaignId,
  totalLeads,
  sent,
  failed,
}) {
  await run(
    `UPDATE campaigns
     SET total_leads = ?, sent = ?, failed = ?
     WHERE id = ?`,
    [totalLeads, sent, failed, campaignId],
  );
  return getCampaignById(campaignId);
}
