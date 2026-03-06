import dotenv from "dotenv";

dotenv.config();

const required = (key, fallback = "") => process.env[key] ?? fallback;

export const config = {
  port: Number(required("PORT", "3000")),
  dbFile: required("DB_FILE", "./data/lead_db.sqlite"),
  gmailUser: required("GMAIL_USER", ""),
  gmailPass: required("GMAIL_PASS", ""),
  emailMode: required("EMAIL_MODE", "mock"),
  emailOverrideTo: required("EMAIL_OVERRIDE_TO", ""),
  defaultFromName: required("DEFAULT_FROM_NAME", "RankRadar"),
  defaultFromEmail: required("DEFAULT_FROM_EMAIL", ""),
};
