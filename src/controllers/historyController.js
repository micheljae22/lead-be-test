import { all, run } from "../db.js";

export async function getHistory(req, res) {
  const rows = await all(
    `SELECT
      emails.id as id,
      leads.name as business_name,
      leads.website as domain,
      leads.email as contact_value,
      emails.created_at as timestamp,
      CASE
        WHEN leads.email IS NOT NULL AND leads.email != '' THEN 'Email'
        ELSE 'Unknown'
      END as contact_method
    FROM emails
    LEFT JOIN leads ON leads.id = emails.lead_id
    ORDER BY datetime(emails.created_at) DESC
    LIMIT 200`,
  );

  res.json({ history: rows });
}

export async function deleteHistoryRow(req, res) {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await run(`DELETE FROM emails WHERE id = ?`, [id]);
  res.json({ ok: true });
}
