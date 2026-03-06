import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { initDb } from "./db.js";
import outreachRoutes from "./routes/outreachRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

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
