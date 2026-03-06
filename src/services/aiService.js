function fillTemplate(t, vars) {
  return String(t)
    .replaceAll("{businessName}", vars.businessName ?? "")
    .replaceAll("{website}", vars.website ?? "")
    .replaceAll("{query}", vars.query ?? "");
}

export function generateOutreachMessage({
  query,
  businessName,
  website,
  emailTemplate,
  senderName,
}) {
  const vars = { query, businessName, website };

  if (emailTemplate && emailTemplate.trim().length) {
    return fillTemplate(emailTemplate, vars);
  }

  const from = senderName?.trim() || "John";
  return (
    `Hi ${businessName},\n\n` +
    `I came across your business while searching for "${query}" and noticed a couple of quick opportunities to help you get more customers online.\n\n` +
    `If you're open to it, I can share a short (free) 10–15 min walkthrough with a few easy wins.\n\n` +
    `Best,\n${from}`
  );
}
