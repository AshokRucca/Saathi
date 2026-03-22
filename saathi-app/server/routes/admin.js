// server/routes/admin.js – Admin panel API
const express    = require('express');
const bcrypt     = require('bcryptjs');
const jwt        = require('jsonwebtoken');
const crypto     = require('crypto');
const rateLimit  = require('express-rate-limit');
const db         = require('../db');
const { adminAuth } = require('../middleware/auth');
const { seedUserData } = require('../seed');

const router = express.Router();

const limiter = rateLimit({ windowMs: 15*60*1000, max: 30,
  message: { error: 'Too many requests, slow down.' } });

const ADMIN_SECRET = () => process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET + '_admin';
const ROLES        = db.ROLES;

// ── POST /api/admin/auth/setup  – create first admin (only if none exists) ─
router.post('/auth/setup', limiter, (req, res) => {
  const { name, email, password, setupKey } = req.body;
  if (setupKey !== (process.env.ADMIN_SETUP_KEY || 'saathi_setup_2026')) {
    return res.status(403).json({ error: 'Invalid setup key' });
  }
  const existing = db.prepare('SELECT id FROM admins LIMIT 1').get();
  if (existing) return res.status(409).json({ error: 'Admin already exists. Use login.' });
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be 8+ characters' });

  const hash = bcrypt.hashSync(password, 12);
  const r    = db.prepare('INSERT INTO admins (name, email, password) VALUES (?,?,?)').run(name.trim(), email.trim().toLowerCase(), hash);
  const token = jwt.sign({ id: r.lastInsertRowid, name: name.trim(), email: email.trim().toLowerCase(), type: 'admin' }, ADMIN_SECRET(), { expiresIn: '12h' });
  res.status(201).json({ token, admin: { id: r.lastInsertRowid, name: name.trim(), email: email.trim().toLowerCase() } });
});

// ── POST /api/admin/auth/login ─────────────────────────────────────────────
router.post('/auth/login', limiter, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }
  db.prepare("UPDATE admins SET last_login = datetime('now') WHERE id = ?").run(admin.id);
  const token = jwt.sign({ id: admin.id, name: admin.name, email: admin.email, type: 'admin' }, ADMIN_SECRET(), { expiresIn: '12h' });
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } });
});

// ── GET /api/admin/auth/me ─────────────────────────────────────────────────
router.get('/auth/me', adminAuth, (req, res) => {
  const admin = db.prepare('SELECT id,name,email,created_at,last_login FROM admins WHERE id=?').get(req.admin.id);
  if (!admin) return res.status(404).json({ error: 'Admin not found' });
  res.json(admin);
});

// ─── All routes below require admin auth ───────────────────────────────────
router.use(adminAuth);

// ── GET /api/admin/dashboard  – overview stats ─────────────────────────────
router.get('/dashboard', (req, res) => {
  const totalUsers    = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  const activeUsers   = db.prepare("SELECT COUNT(*) AS n FROM users WHERE status='active'").get().n;
  const totalPosts    = db.prepare('SELECT COUNT(*) AS n FROM posts').get().n;
  const totalDone     = db.prepare('SELECT COUNT(*) AS n FROM completions').get().n;
  const recentSignups = db.prepare("SELECT COUNT(*) AS n FROM users WHERE created_at >= datetime('now','-7 days')").get().n;
  const roleBreakdown = db.prepare("SELECT role, COUNT(*) AS n FROM users GROUP BY role").all();
  const recentActivity = db.prepare(`
    SELECT al.action, al.post_title, al.logged_at, u.name AS user_name, u.role
    FROM activity_log al JOIN users u ON al.user_id = u.id
    ORDER BY al.logged_at DESC LIMIT 20
  `).all();
  const completionByRole = db.prepare(`
    SELECT u.role, COUNT(c.id) AS completions
    FROM completions c JOIN users u ON c.user_id = u.id
    GROUP BY u.role
  `).all();
  res.json({ totalUsers, activeUsers, totalPosts, totalDone, recentSignups, roleBreakdown, recentActivity, completionByRole });
});

// ── GET /api/admin/members  – all users with stats ─────────────────────────
router.get('/members', (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.last_login,
           inviter.name AS invited_by_name,
           (SELECT COUNT(*) FROM posts WHERE user_id = u.id)       AS total_posts,
           (SELECT COUNT(*) FROM completions WHERE user_id = u.id) AS completed,
           (SELECT session_count FROM user_sessions WHERE user_id = u.id) AS sessions
    FROM users u
    LEFT JOIN users inviter ON u.invited_by = inviter.id
    ORDER BY u.created_at DESC
  `).all();
  res.json(users);
});

// ── POST /api/admin/members  – create member directly ─────────────────────
router.post('/members', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });
  if (!ROLES.includes(role)) return res.status(400).json({ error: `Invalid role. Choose: ${ROLES.join(', ')}` });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be 6+ characters' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash = bcrypt.hashSync(password, 10);
  const r    = db.prepare('INSERT INTO users (name,email,password,role,invited_by) VALUES (?,?,?,?,?)').run(name.trim(), email.trim().toLowerCase(), hash, role, null);
  const uid  = r.lastInsertRowid;
  db.prepare('INSERT INTO user_sessions (user_id) VALUES (?)').run(uid);
  seedUserData(db, uid);

  res.status(201).json({
    id: uid, name: name.trim(), email: email.trim().toLowerCase(), role,
    status: 'active', total_posts: 12, completed: 0, sessions: 0
  });
});

// ── GET /api/admin/members/:id  – single member detail ────────────────────
router.get('/members/:id', (req, res) => {
  const user = db.prepare(`
    SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.last_login,
           (SELECT COUNT(*) FROM posts WHERE user_id = u.id)       AS total_posts,
           (SELECT COUNT(*) FROM completions WHERE user_id = u.id) AS completed,
           (SELECT session_count FROM user_sessions WHERE user_id = u.id) AS sessions
    FROM users u WHERE u.id = ?
  `).get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Member not found' });

  const recentActivity = db.prepare(`
    SELECT action, post_title, logged_at FROM activity_log
    WHERE user_id = ? ORDER BY logged_at DESC LIMIT 20
  `).all(req.params.id);

  const weekStats = db.prepare('SELECT id,label,color FROM weeks WHERE user_id=? ORDER BY sort_order').all(req.params.id).map(w => {
    const total = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE week_id=?').get(w.id).n;
    const done  = db.prepare('SELECT COUNT(*) AS n FROM completions c JOIN posts p ON c.post_id=p.id WHERE p.week_id=? AND c.user_id=?').get(w.id, req.params.id).n;
    return { ...w, total, done, pct: total ? Math.round(done/total*100) : 0 };
  });

  res.json({ ...user, recentActivity, weekStats });
});

// ── PATCH /api/admin/members/:id  – update role/status/name ───────────────
router.patch('/members/:id', (req, res) => {
  const { role, status, name } = req.body;
  const user = db.prepare('SELECT id,role FROM users WHERE id=?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Member not found' });

  if (role && !ROLES.includes(role)) return res.status(400).json({ error: `Invalid role` });
  if (status && !['active','suspended'].includes(status)) return res.status(400).json({ error: 'Status must be active or suspended' });

  const updates = [];
  const vals    = [];
  if (role)   { updates.push('role=?');   vals.push(role); }
  if (status) { updates.push('status=?'); vals.push(status); }
  if (name)   { updates.push('name=?');   vals.push(name.trim()); }
  if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });

  vals.push(req.params.id);
  db.prepare(`UPDATE users SET ${updates.join(',')} WHERE id=?`).run(...vals);

  const updated = db.prepare('SELECT id,name,email,role,status FROM users WHERE id=?').get(req.params.id);
  res.json(updated);
});

// ── DELETE /api/admin/members/:id  – delete member ────────────────────────
router.delete('/members/:id', (req, res) => {
  const user = db.prepare('SELECT id,name FROM users WHERE id=?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Member not found' });
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ success: true, message: `${user.name} deleted` });
});

// ── POST /api/admin/members/:id/reset-password ────────────────────────────
router.post('/members/:id/reset-password', (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'Password must be 6+ characters' });
  const user = db.prepare('SELECT id FROM users WHERE id=?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Member not found' });
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password=? WHERE id=?').run(hash, req.params.id);
  res.json({ success: true });
});

// ── POST /api/admin/invites  – generate invite link ──────────────────────
router.post('/invites', (req, res) => {
  const { email, role } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  if (!ROLES.includes(role)) return res.status(400).json({ error: `Invalid role` });

  const existing = db.prepare('SELECT id FROM users WHERE email=?').get(email.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const token    = crypto.randomBytes(32).toString('hex');
  const expires  = new Date(Date.now() + 7*24*60*60*1000).toISOString();
  db.prepare('INSERT INTO invites (token,email,role,invited_by,expires_at) VALUES (?,?,?,?,?)').run(token, email.trim().toLowerCase(), role, null, expires);
  const inviteUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?token=${token}`;
  res.json({ token, inviteUrl, email: email.trim().toLowerCase(), role, expires });
});

// ── GET /api/admin/invites  – list all invites ────────────────────────────
router.get('/invites', (req, res) => {
  const invites = db.prepare('SELECT id,email,role,used,created_at,expires_at FROM invites ORDER BY created_at DESC').all();
  res.json(invites);
});

// ── DELETE /api/admin/invites/:id  – revoke invite ───────────────────────
router.delete('/invites/:id', (req, res) => {
  db.prepare('DELETE FROM invites WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ── GET /api/admin/activity  – platform-wide activity log ─────────────────
router.get('/activity', (req, res) => {
  const log = db.prepare(`
    SELECT al.id, al.action, al.post_title, al.logged_at,
           u.name AS user_name, u.email AS user_email, u.role AS user_role
    FROM activity_log al JOIN users u ON al.user_id = u.id
    ORDER BY al.logged_at DESC LIMIT 200
  `).all();
  res.json(log);
});

module.exports = router;
