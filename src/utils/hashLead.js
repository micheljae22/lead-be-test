import crypto from "node:crypto";

export function hashLead(lead) {
  const name = String(lead?.name ?? "").trim().toLowerCase();
  const website = String(lead?.website ?? "").trim().toLowerCase();
  const email = String(lead?.email ?? "").trim().toLowerCase();
  const phone = String(lead?.phone ?? "").trim().toLowerCase();

  const raw = [name, website, email, phone].join("|");
  return crypto.createHash("sha256").update(raw).digest("hex");
}
