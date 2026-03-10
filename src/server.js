import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { initDb } from "./db.js";
import outreachRoutes from "./routes/outreachRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve the dashboard frontend over HTTP (required for ES module scripts).
// Repo layout assumes:
//   lead-app/
//     lead-be-test/
//     lead-app-fe/
const feDir = path.resolve(__dirname, "..", "..", "lead-app-fe");
app.get("/", (req, res) => {
  res.sendFile(path.join(feDir, "index.html"));
});

// Multi-page frontend routes (served as static HTML entrypoints)
app.get(["/history", "/history/"], (req, res) => {
  res.sendFile(path.join(feDir, "history", "index.html"));
});

app.get(["/templates", "/templates/"], (req, res) => {
  res.sendFile(path.join(feDir, "templates", "index.html"));
});

app.use(express.static(feDir, { index: false }));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api", outreachRoutes);
app.use("/api", historyRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err?.message || "Internal Server Error" });
});

await initDb();

app.listen(config.port, () => {
  console.log(`lead-be-test listening on http://localhost:${config.port}`);
});
