// server/db.js – SQLite database setup and schema
const Database = require('better-sqlite3');
const path = require('path');
const fs   = require('fs');

const dbDir = path.dirname(process.env.DB_PATH || './server/data/saathi.db');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(process.env.DB_PATH || './server/data/saathi.db');

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Role constants ─────────────────────────────────────────────────────────
// super_admin  : platform owner — full access + admin panel management
// ceo          : full task access, visible in team roster
// head         : full task access, visible in team roster
// graphic_designer : task access for assigned content, no admin panel
// member       : view + complete tasks, no admin panel
const ROLES            = ['super_admin','ceo','head','graphic_designer','member'];
const FULL_ACCESS_ROLES = ['super_admin','ceo','head'];

// ── Schema ─────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    email        TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password     TEXT    NOT NULL,
    role         TEXT    NOT NULL DEFAULT 'member',
    status       TEXT    NOT NULL DEFAULT 'active',
    invited_by   INTEGER REFERENCES users(id),
    created_at   TEXT    DEFAULT (datetime('now')),
    last_login   TEXT
  );

  CREATE TABLE IF NOT EXISTS admins (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password   TEXT    NOT NULL,
    created_at TEXT    DEFAULT (datetime('now')),
    last_login TEXT
  );

  CREATE TABLE IF NOT EXISTS weeks (
    id         TEXT    PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label      TEXT    NOT NULL,
    range_text TEXT    NOT NULL,
    color      TEXT    NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS posts (
    id           TEXT    PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week_id      TEXT    NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
    date_label   TEXT    NOT NULL,
    day          TEXT    NOT NULL,
    time_label   TEXT    NOT NULL,
    topic        TEXT    NOT NULL,
    type_label   TEXT    NOT NULL,
    type_color   TEXT    NOT NULL DEFAULT '#1a73e8',
    type_bg      TEXT    NOT NULL DEFAULT 'rgba(26,115,232,.12)',
    key_msg      TEXT    DEFAULT '',
    cta          TEXT    DEFAULT '',
    hashtags     TEXT    DEFAULT '',
    visual       TEXT    DEFAULT '',
    special      TEXT    DEFAULT NULL,
    assigned_to  INTEGER REFERENCES users(id),
    sort_order   INTEGER DEFAULT 0,
    created_at   TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS completions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id      TEXT    NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    completed_at TEXT    NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, post_id)
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action     TEXT    NOT NULL,
    post_id    TEXT,
    post_title TEXT,
    logged_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS user_sessions (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_count INTEGER DEFAULT 1,
    last_seen     TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS invites (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    token      TEXT    NOT NULL UNIQUE,
    email      TEXT    NOT NULL,
    role       TEXT    NOT NULL DEFAULT 'member',
    invited_by INTEGER REFERENCES users(id),
    used       INTEGER DEFAULT 0,
    created_at TEXT    DEFAULT (datetime('now')),
    expires_at TEXT    NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_week    ON posts(week_id);
  CREATE INDEX IF NOT EXISTS idx_posts_user    ON posts(user_id);
  CREATE INDEX IF NOT EXISTS idx_completions_u ON completions(user_id);
  CREATE INDEX IF NOT EXISTS idx_log_user      ON activity_log(user_id);
  CREATE INDEX IF NOT EXISTS idx_users_role    ON users(role);
  CREATE INDEX IF NOT EXISTS idx_users_status  ON users(status);
`);

module.exports = db;
module.exports.ROLES            = ROLES;
module.exports.FULL_ACCESS_ROLES = FULL_ACCESS_ROLES;

// ── Password Reset tokens (added for forgot-password feature) ──────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS password_resets (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email      TEXT    NOT NULL,
    code       TEXT    NOT NULL,
    used       INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT    NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_resets_email ON password_resets(email);
  CREATE INDEX IF NOT EXISTS idx_resets_code  ON password_resets(code);
`);
