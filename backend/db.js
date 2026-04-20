const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.VERCEL
  ? '/tmp/parktrack.db'
  : process.env.RENDER
  ? '/tmp/parktrack.db'
  : path.join(__dirname, '../database/parktrack.db');
const schemaPath = path.join(__dirname, '../database/schema.sql');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(schemaPath, 'utf8');
db.exec(schema);

module.exports = db;
