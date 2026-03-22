// server/routes/profile.js
const express  = require('express');
const bcrypt   = require('bcryptjs');
const db       = require('../db');
const auth     = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const router = express.Router();
router.use(auth);

const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many requests, please try again later' }
});

// ── GET /api/profile  ─────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const uid  = req.user.id;
  const user = db.prepare('SELECT id, name, email, created_at, last_login FROM users WHERE id = ?').get(uid);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const sess  = db.prepare('SELECT session_count, last_seen FROM user_sessions WHERE user_id = ?').get(uid);
  const total = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?').get(uid).n;
  const done  = db.prepare('SELECT COUNT(*) AS n FROM completions WHERE user_id = ?').get(uid).n;
  const weeks = db.prepare('SELECT COUNT(*) AS n FROM weeks WHERE user_id = ?').get(uid).n;
  const logs  = db.prepare('SELECT COUNT(*) AS n FROM activity_log WHERE user_id = ?').get(uid).n;

  res.json({
    ...user,
    session_count: sess?.session_count || 1,
    last_seen:     sess?.last_seen || null,
    stats: { total_posts: total, completed: done, weeks, activity_events: logs }
  });
});

// ── PATCH /api/profile  – update name ─────────────────────────────────────
router.patch('/', profileLimiter, (req, res) => {
  const uid  = req.user.id;
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name.trim(), uid);
  res.json({ success: true, name: name.trim() });
});

// ── POST /api/profile/change-password ─────────────────────────────────────
router.post('/change-password', profileLimiter, (req, res) => {
  const uid = req.user.id;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Both current and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(uid);
  if (!bcrypt.compareSync(currentPassword, user.password)) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, uid);

  db.prepare('INSERT INTO activity_log (user_id, action, post_title) VALUES (?, ?, ?)').run(uid, 'password_changed', 'Password changed');
  res.json({ success: true });
});

// ── DELETE /api/profile  – delete account ────────────────────────────────
router.delete('/', profileLimiter, (req, res) => {
  const uid = req.user.id;
  const { password } = req.body;

  if (!password) return res.status(400).json({ error: 'Password required to delete account' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(uid);
  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Password is incorrect' });
  }

  // Cascade delete (FK ON DELETE CASCADE handles related data)
  db.prepare('DELETE FROM users WHERE id = ?').run(uid);
  res.json({ success: true });
});

module.exports = router;
