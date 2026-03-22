// server/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { seedUserData } = require('../seed');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts, please try again in 15 minutes' }
});

// POST /api/auth/register
router.post('/register', authLimiter, (req, res) => {
  const { name, email, password, inviteToken } = req.body;
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  // Determine role — check invite token
  let role = 'member';
  let invitedBy = null;

  if (inviteToken) {
    const invite = db.prepare('SELECT * FROM invites WHERE token = ? AND used = 0').get(inviteToken);
    if (!invite) return res.status(400).json({ error: 'Invalid or expired invite token' });
    if (new Date(invite.expires_at) < new Date()) return res.status(400).json({ error: 'Invite has expired' });
    if (invite.email.toLowerCase() !== email.trim().toLowerCase()) {
      return res.status(400).json({ error: 'This invite was sent to a different email address' });
    }
    role = invite.role;
    invitedBy = invite.invited_by;
    db.prepare('UPDATE invites SET used = 1 WHERE id = ?').run(invite.id);
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password, role, invited_by) VALUES (?, ?, ?, ?, ?)'
  ).run(name.trim(), email.trim().toLowerCase(), hash, role, invitedBy);

  const userId = result.lastInsertRowid;
  db.prepare('INSERT INTO user_sessions (user_id) VALUES (?)').run(userId);
  seedUserData(db, userId);

  const token = jwt.sign(
    { id: userId, name: name.trim(), email: email.trim().toLowerCase(), role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(201).json({
    token,
    user: { id: userId, name: name.trim(), email: email.trim().toLowerCase(), role }
  });
});

// POST /api/auth/login
router.post('/login', authLimiter, (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'Your account has been suspended. Contact your admin.' });
  }

  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);

  const sess = db.prepare('SELECT * FROM user_sessions WHERE user_id = ?').get(user.id);
  if (sess) {
    db.prepare("UPDATE user_sessions SET session_count = session_count + 1, last_seen = datetime('now') WHERE user_id = ?").run(user.id);
  } else {
    db.prepare('INSERT INTO user_sessions (user_id, session_count) VALUES (?, 1)').run(user.id);
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

// GET /api/auth/me
router.get('/me', require('../middleware/auth'), (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, status, created_at, last_login FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const sess = db.prepare('SELECT session_count FROM user_sessions WHERE user_id = ?').get(req.user.id);
  res.json({ ...user, session_count: sess?.session_count || 1 });
});

// GET /api/auth/invite-info/:token  – check invite before showing register form
router.get('/invite-info/:token', (req, res) => {
  const invite = db.prepare('SELECT email, role, expires_at, used FROM invites WHERE token = ?').get(req.params.token);
  if (!invite) return res.status(404).json({ error: 'Invite not found' });
  if (invite.used) return res.status(410).json({ error: 'This invite has already been used' });
  if (new Date(invite.expires_at) < new Date()) return res.status(410).json({ error: 'This invite has expired' });
  res.json({ email: invite.email, role: invite.role });
});

module.exports = router;

// ────────────────────────────────────────────────────────────────────────────
// FORGOT PASSWORD — generates a 6-digit OTP and sends it to user's email
// POST /api/auth/forgot-password   body: { email }
// ────────────────────────────────────────────────────────────────────────────
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('../email');

const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,                    // max 5 reset requests per hour per IP
  message: { error: 'Too many reset attempts. Please wait 1 hour.' }
});

router.post('/forgot-password', resetLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email?.trim()) {
    return res.status(400).json({ error: 'Email address is required' });
  }

  const user = db.prepare('SELECT id, name, email, status FROM users WHERE email = ?')
    .get(email.trim().toLowerCase());

  // Always return success — do not reveal whether the email exists
  if (!user || user.status === 'suspended') {
    return res.json({ success: true, message: 'If that email exists, a code has been sent.' });
  }

  // Invalidate any existing unused codes for this user
  db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(user.id);

  // Generate a 6-digit numeric OTP
  const code      = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 minutes

  db.prepare(
    'INSERT INTO password_resets (user_id, email, code, expires_at) VALUES (?, ?, ?, ?)'
  ).run(user.id, user.email, code, expiresAt);

  try {
    await sendPasswordResetEmail({
      to:               user.email,
      name:             user.name,
      code,
      expiresInMinutes: 15,
    });
  } catch (err) {
    console.error('[forgot-password] Email send failed:', err.message);
    // Don't fail the request — code is still in DB, user can retry
  }

  res.json({ success: true, message: 'If that email exists, a reset code has been sent.' });
});

// ────────────────────────────────────────────────────────────────────────────
// VERIFY RESET CODE — check code is valid before showing new-password form
// POST /api/auth/verify-reset-code   body: { email, code }
// ────────────────────────────────────────────────────────────────────────────
router.post('/verify-reset-code', resetLimiter, (req, res) => {
  const { email, code } = req.body;
  if (!email?.trim() || !code?.trim()) {
    return res.status(400).json({ error: 'Email and code are required' });
  }

  const record = db.prepare(`
    SELECT pr.*, u.name FROM password_resets pr
    JOIN users u ON pr.user_id = u.id
    WHERE pr.email = ? AND pr.code = ? AND pr.used = 0
    ORDER BY pr.created_at DESC LIMIT 1
  `).get(email.trim().toLowerCase(), code.trim());

  if (!record) {
    return res.status(400).json({ error: 'Invalid reset code. Please check and try again.' });
  }
  if (new Date(record.expires_at) < new Date()) {
    return res.status(400).json({ error: 'This code has expired. Please request a new one.' });
  }

  res.json({ success: true, name: record.name });
});

// ────────────────────────────────────────────────────────────────────────────
// RESET PASSWORD — set new password after code is verified
// POST /api/auth/reset-password   body: { email, code, newPassword }
// ────────────────────────────────────────────────────────────────────────────
router.post('/reset-password', resetLimiter, (req, res) => {
  const { email, code, newPassword } = req.body;

  if (!email?.trim() || !code?.trim() || !newPassword) {
    return res.status(400).json({ error: 'Email, code, and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const record = db.prepare(`
    SELECT pr.*, u.id AS uid FROM password_resets pr
    JOIN users u ON pr.user_id = u.id
    WHERE pr.email = ? AND pr.code = ? AND pr.used = 0
    ORDER BY pr.created_at DESC LIMIT 1
  `).get(email.trim().toLowerCase(), code.trim());

  if (!record) {
    return res.status(400).json({ error: 'Invalid reset code.' });
  }
  if (new Date(record.expires_at) < new Date()) {
    return res.status(400).json({ error: 'This code has expired. Please request a new one.' });
  }

  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, record.uid);
  db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(record.id);

  // Log the action
  db.prepare(
    'INSERT INTO activity_log (user_id, action, post_title) VALUES (?, ?, ?)'
  ).run(record.uid, 'password_reset', 'Password reset via email code');

  res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
});

// ────────────────────────────────────────────────────────────────────────────
// LOOKUP USERNAME — find account email by name (for "forgot username")
// POST /api/auth/lookup-username   body: { name }
// ────────────────────────────────────────────────────────────────────────────
router.post('/lookup-username', resetLimiter, (req, res) => {
  const { name } = req.body;
  if (!name?.trim() || name.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter at least 2 characters of your name' });
  }

  const users = db.prepare(
    "SELECT name, email FROM users WHERE name LIKE ? AND status = 'active' LIMIT 5"
  ).all(`%${name.trim()}%`);

  if (!users.length) {
    return res.json({ found: false, hint: null });
  }

  // Return masked email(s) — never expose full email
  const hints = users.map(u => {
    const [local, domain] = u.email.split('@');
    const masked = local.slice(0, 2) + '****' + local.slice(-1) + '@' + domain;
    return { name: u.name, emailHint: masked };
  });

  res.json({ found: true, hints });
});
