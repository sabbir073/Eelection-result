import Database from "better-sqlite3";
import path from "path";
import os from "os";

// Store DB outside project dir to avoid OneDrive sync + HMR triggering reloads
const DB_DIR = path.join(os.tmpdir(), "election-monitor");
const DB_PATH = path.join(DB_DIR, "election.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initTables(db);
  }
  return db;
}

function initTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS candidates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS centers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      position INTEGER NOT NULL UNIQUE,
      total_voter INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      center_id INTEGER NOT NULL,
      candidate_id INTEGER NOT NULL,
      vote_count INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (center_id) REFERENCES centers(id),
      FOREIGN KEY (candidate_id) REFERENCES candidates(id),
      UNIQUE(center_id, candidate_id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}
