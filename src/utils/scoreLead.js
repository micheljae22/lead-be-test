export function scoreLead(lead) {
  let score = 0;
  if (lead.email) score += 50;
  if (lead.website) score += 20;
  if (lead.phone) score += 10;
  if (lead.address) score += 10;
  if (lead.category) score += 10;
  return Math.min(100, score);
}
