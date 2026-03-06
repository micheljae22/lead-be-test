import express from "express";
import { deleteHistoryRow, getHistory } from "../controllers/historyController.js";

const router = express.Router();

router.get("/history", (req, res, next) => {
  getHistory(req, res).catch(next);
});

router.delete("/history/:id", (req, res, next) => {
  deleteHistoryRow(req, res).catch(next);
});

export default router;
