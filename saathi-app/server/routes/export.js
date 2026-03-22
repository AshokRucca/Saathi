// server/routes/export.js
// Excel + PDF export endpoints
const express = require('express');
const db      = require('../db');
const auth    = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// ── GET /api/export/data  ─────────────────────────────────────────────────
// Returns the full structured JSON needed by the frontend to build Excel/PDF
router.get('/data', (req, res) => {
  const uid = req.user.id;

  const weeks = db.prepare(
    'SELECT * FROM weeks WHERE user_id = ? ORDER BY sort_order ASC'
  ).all(uid);

  const posts = db.prepare(
    'SELECT * FROM posts WHERE user_id = ? ORDER BY week_id, sort_order ASC'
  ).all(uid);

  const completions = db.prepare(
    'SELECT post_id, completed_at FROM completions WHERE user_id = ?'
  ).all(uid);

  const completionMap = {};
  for (const c of completions) completionMap[c.post_id] = c.completed_at;

  const user = db.prepare('SELECT name, email, created_at FROM users WHERE id = ?').get(uid);
  const sess = db.prepare('SELECT session_count FROM user_sessions WHERE user_id = ?').get(uid);

  const totalPosts = posts.length;
  const completed  = Object.keys(completionMap).length;

  const result = weeks.map(w => ({
    ...w,
    posts: posts
      .filter(p => p.week_id === w.id)
      .map(p => ({
        ...p,
        completed:    !!completionMap[p.id],
        completed_at: completionMap[p.id] || null,
      }))
  }));

  res.json({
    user:          { ...user, session_count: sess?.session_count || 1 },
    weeks:         result,
    summary: {
      total:     totalPosts,
      completed,
      pending:   totalPosts - completed,
      pct:       totalPosts ? Math.round(completed / totalPosts * 100) : 0,
      generated: new Date().toISOString(),
    }
  });
});

module.exports = router;
