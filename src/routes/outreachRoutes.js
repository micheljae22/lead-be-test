import express from "express";
import { runOutreachStream } from "../controllers/outreachController.js";

const router = express.Router();

router.post("/run-outreach", (req, res, next) => {
  runOutreachStream(req, res).catch(next);
});

export default router;
