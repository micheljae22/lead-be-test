import fs from "node:fs";
import path from "node:path";
import sqlite3 from "sqlite3";
import { config } from "./config.js";

sqlite3.verbose();

let db;

function ensureDbDir(dbFile) {
  const dir = path.dirname(dbFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function getDb() {
  if (!db) throw new Error("DB not initialized. Call initDb() first.");
  return db;
}

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

export async function initDb() {
  ensureDbDir(config.dbFile);

  db = new sqlite3.Database(config.dbFile);

  await run(
    `CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      query TEXT NOT NULL,
      created_at TEXT NOT NULL,
      total_leads INTEGER DEFAULT 0,
      sent INTEGER DEFAULT 0,
      failed INTEGER DEFAULT 0
    )`,
  );

  await run(
    `CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hash TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT,
      website TEXT,
      email TEXT,
      address TEXT,
      category TEXT,
      source TEXT,
      score REAL DEFAULT 0,
      status TEXT,
      created_at TEXT NOT NULL,
      last_outreach_at TEXT
    )`,
  );

  await run(
    `CREATE TABLE IF NOT EXISTS emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER,
      campaign_id INTEGER,
      subject TEXT,
      body TEXT,
      status TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(lead_id) REFERENCES leads(id),
      FOREIGN KEY(campaign_id) REFERENCES campaigns(id)
    )`,
  );
}
