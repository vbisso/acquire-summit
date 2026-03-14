import express from "express";
import cors from "cors";
import Database from "better-sqlite3";

const app = express();
const db = new Database("leads.db");

// ── Create table if it doesn't exist ──────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name       TEXT NOT NULL,
    last_name        TEXT NOT NULL,
    email            TEXT NOT NULL,
    practice_name    TEXT,
    specialty        TEXT,
    annual_revenue   TEXT,
    phone            TEXT,
    utm_source       TEXT,
    utm_medium       TEXT,
    utm_campaign     TEXT,
    utm_content      TEXT,
    referral_channel TEXT DEFAULT 'direct',
    created_at       TEXT DEFAULT (datetime('now'))
  )
`);

app.use(cors());
app.use(express.json());

// ── POST /api/leads/submit ─────────────────────────────────────
app.post("/api/leads/submit", (req, res) => {
  const {
    first_name,
    last_name,
    email,
    practice_name,
    specialty,
    annual_revenue,
    phone,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    referral_channel,
  } = req.body;

  // Basic validation
  if (!first_name || !email || !specialty) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const insert = db.prepare(`
    INSERT INTO leads (
      first_name, last_name, email, practice_name,
      specialty, annual_revenue, phone,
      utm_source, utm_medium, utm_campaign, utm_content,
      referral_channel
    ) VALUES (
      @first_name, @last_name, @email, @practice_name,
      @specialty, @annual_revenue, @phone,
      @utm_source, @utm_medium, @utm_campaign, @utm_content,
      @referral_channel
    )
  `);

  const result = insert.run({
    first_name,
    last_name,
    email,
    practice_name: practice_name || null,
    specialty,
    annual_revenue: annual_revenue || null,
    phone: phone || null,
    utm_source: utm_source || null,
    utm_medium: utm_medium || null,
    utm_campaign: utm_campaign || null,
    utm_content: utm_content || null,
    referral_channel: referral_channel || "direct",
  });

  console.log(
    `✓ New lead saved — ID ${result.lastInsertRowid} | ${email} | source: ${referral_channel || "direct"}`,
  );

  res.status(201).json({ success: true, id: result.lastInsertRowid });
});

// ── GET /api/leads — view all leads ───────────────────────────
app.get("/api/leads", (req, res) => {
  const leads = db
    .prepare("SELECT * FROM leads ORDER BY created_at DESC")
    .all();
  res.json(leads);
});

// ── Start server ───────────────────────────────────────────────
app.listen(3001, () => {
  console.log("Server running at http://localhost:3001");
});
