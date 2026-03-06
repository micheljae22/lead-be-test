import nodemailer from "nodemailer";
import { config } from "../config.js";

function createTransport() {
  if (!config.gmailUser || !config.gmailPass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: config.gmailUser,
      pass: config.gmailPass,
    },
  });
}

export async function sendEmail({ to, subject, body, fromName, fromEmail }) {
  if (!to) return { status: "failed", error: "Missing recipient" };

  const transport = createTransport();
  if (!transport) {
    return {
      status: "failed",
      error: "Missing GMAIL_USER/GMAIL_PASS in environment",
    };
  }

  const fromAddr = fromEmail || config.defaultFromEmail || config.gmailUser;
  const from = fromName ? `${fromName} <${fromAddr}>` : fromAddr;

  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text: body,
    });
    return { status: "sent" };
  } catch (err) {
    return { status: "failed", error: err?.message || String(err) };
  }
}
