const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const os = require("os");
const DATA_DIR = path.join(os.tmpdir(), "election-monitor");
const DB_PATH = path.join(DATA_DIR, "election.db");
const CENTERS_PATH = path.join(__dirname, "..", "src", "data", "centers.json");

// Ensure data directory exists
fs.mkdirSync(DATA_DIR, { recursive: true });

// Delete existing DB for clean seed
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log("Deleted existing database.");
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Create tables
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

// Read centers data
const centersJson = JSON.parse(fs.readFileSync(CENTERS_PATH, "utf-8"));

// Insert in a transaction for speed
const insertAll = db.transaction(() => {
  // Insert candidates
  const insertCandidate = db.prepare("INSERT INTO candidates (name) VALUES (?)");
  insertCandidate.run("এস এম জাহাঙ্গীর হোসেন");
  insertCandidate.run("আরিফুল ইসলাম");
  console.log("Inserted 2 candidates.");

  // Insert centers
  const insertCenter = db.prepare(
    "INSERT INTO centers (name, position, total_voter) VALUES (?, ?, ?)"
  );
  for (const center of centersJson) {
    insertCenter.run(center.name, center.serial, center.count);
  }
  console.log(`Inserted ${centersJson.length} centers.`);

  // Insert vote rows (zero votes)
  const insertVote = db.prepare(
    "INSERT INTO votes (center_id, candidate_id, vote_count) VALUES (?, ?, 0)"
  );
  const allCenters = db.prepare("SELECT id FROM centers ORDER BY position").all();
  for (const center of allCenters) {
    insertVote.run(center.id, 1);
    insertVote.run(center.id, 2);
  }
  console.log(`Inserted ${allCenters.length * 2} vote rows (zero votes).`);

  // Insert default settings
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
    "result_found",
    "0"
  );
  console.log("Inserted default settings.");
});

insertAll();

db.close();
console.log("\nDatabase seeded successfully at:", DB_PATH);
console.log(`Total centers: ${centersJson.length}`);
