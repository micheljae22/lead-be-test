import { createCampaign, updateCampaignTotals } from "../models/campaignModel.js";
import { createEmail } from "../models/emailModel.js";
import { setLeadLastOutreach, setLeadStatus, upsertLead } from "../models/leadModel.js";
import { config } from "../config.js";
import { generateOutreachMessage } from "../services/aiService.js";
import { scrapeLeadsMock } from "../services/scraperService.js";
import { sendEmail } from "../services/outreachService.js";
import { initNdjsonStream, writeDone, writeResult, writeStatus } from "../stream/streamWriter.js";
import { hashLead } from "../utils/hashLead.js";
import { scoreLead } from "../utils/scoreLead.js";

function normalizeLead(raw) {
  return {
    name: String(raw?.name ?? "").trim() || "Unknown",
    phone: raw?.phone ? String(raw.phone).trim() : "",
    website: raw?.website ? String(raw.website).trim() : "",
    email: raw?.email ? String(raw.email).trim() : "",
    address: raw?.address ? String(raw.address).trim() : "",
    category: raw?.category ? String(raw.category).trim() : "",
    source: raw?.source ? String(raw.source).trim() : "mock",
  };
}

function toFrontendResult({ lead, emailStatus, generatedEmail, url }) {
  return {
    businessName: lead.name,
    email: lead.email || "",
    phone: lead.phone || "",
    address: lead.address || "",
    url: url || (lead.website ? `https://${lead.website}` : ""),
    source: lead.source || "mock",
    emailStatus,
    generatedEmail: generatedEmail || "",
  };
}

function parseBooleanFlag(v, defaultValue = true) {
  if (v === undefined || v === null) return defaultValue;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (s === "true" || s === "1" || s === "yes" || s === "y" || s === "on") return true;
    if (s === "false" || s === "0" || s === "no" || s === "n" || s === "off") return false;
  }
  return Boolean(v);
}

export async function runOutreachStream(req, res) {
  initNdjsonStream(res);

  const body = req.body || {};
  const query = String(body.query || "").trim();
  const sendEmails = parseBooleanFlag(body.sendEmails, true);

  if (!query) {
    writeStatus(res, "Invalid query");
    writeDone(res, "0 leads processed");
    res.end();
    return;
  }

  const emailTemplate = String(body.emailTemplate || "");
  const senderConfig = body.senderConfig || {};

  writeStatus(res, "Creating campaign...");
  const campaign = await createCampaign({ query });

  writeStatus(res, "Searching for leads...");
  const rawLeads = await scrapeLeadsMock(query);

  const seen = new Set();
  const leads = rawLeads
    .map(normalizeLead)
    .map((l) => ({ ...l, hash: hashLead(l) }))
    .filter((l) => {
      if (seen.has(l.hash)) return false;
      seen.add(l.hash);
      return true;
    })
    .map((l) => ({ ...l, score: scoreLead(l) }));

  let sent = 0;
  let failed = 0;
  let processed = 0;

  for (const lead of leads) {
    processed++;
    writeStatus(res, `Processing ${processed}/${leads.length}: ${lead.name}`);

    const message = generateOutreachMessage({
      query,
      businessName: lead.name,
      website: lead.website,
      emailTemplate,
      senderName: senderConfig.senderName,
    });

    const subjectTemplate = String(senderConfig.subjectTemplate || "");
    const subject = subjectTemplate
      ? subjectTemplate.replaceAll("{businessName}", lead.name)
      : `Quick tip for ${lead.name}`;

    let emailStatus = "no email found";
    let sendError = "";

    if (lead.email) {
      const overrideTo = String(config.emailOverrideTo || "").trim();
      const effectiveTo = overrideTo || lead.email;

      if (!sendEmails) {
        emailStatus = "skipped";
        writeStatus(
          res,
          `Email sending disabled for this run (draft-only mode). Would have sent to ${lead.email}.`,
        );
      } else if (config.emailMode !== "smtp") {
        emailStatus = "skipped";
        writeStatus(
          res,
          `Email sending skipped (EMAIL_MODE=${config.emailMode}). Would have sent to ${lead.email}.`,
        );
      } else {
        if (overrideTo) {
          writeStatus(res, `EMAIL_OVERRIDE_TO active. Sending ${lead.name} to ${overrideTo}.`);
        }

        const r = await sendEmail({
          to: effectiveTo,
          subject,
          body: message,
          fromName: senderConfig.senderName,
          fromEmail: senderConfig.gmailUser,
        });

        if (r.status === "sent") {
          emailStatus = "sent";
          sent++;
        } else {
          emailStatus = "failed to send";
          failed++;
          sendError = r.error || "";
        }
      }
    }

    const savedLead = await upsertLead({
      hash: lead.hash,
      name: lead.name,
      phone: lead.phone,
      website: lead.website,
      email: lead.email,
      address: lead.address,
      category: lead.category,
      source: lead.source,
      score: lead.score,
      status: emailStatus,
      lastOutreachAt: emailStatus === "sent" ? new Date().toISOString() : null,
    });

    await setLeadStatus({ leadId: savedLead.id, status: emailStatus });
    if (emailStatus === "sent") await setLeadLastOutreach({ leadId: savedLead.id });

    await createEmail({
      leadId: savedLead.id,
      campaignId: campaign.id,
      subject,
      body: message,
      status: emailStatus,
    });

    writeResult(
      res,
      toFrontendResult({
        lead,
        emailStatus,
        generatedEmail: message,
      }),
    );

    if (sendError) writeStatus(res, `Send failed for ${lead.name}: ${sendError}`);
  }

  await updateCampaignTotals({
    campaignId: campaign.id,
    totalLeads: leads.length,
    sent,
    failed,
  });

  writeDone(res, `${leads.length} leads processed`);
  res.end();
}
