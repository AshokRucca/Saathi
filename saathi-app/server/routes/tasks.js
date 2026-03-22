// server/routes/tasks.js
const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// ── GET /api/tasks/weeks  – all weeks + posts + completions for current user
router.get('/weeks', (req, res) => {
  const uid = req.user.id;

  const weeks = db.prepare(
    'SELECT * FROM weeks WHERE user_id = ? ORDER BY sort_order ASC, created_at ASC'
  ).all(uid);

  const posts = db.prepare(
    'SELECT * FROM posts WHERE user_id = ? ORDER BY week_id, sort_order ASC'
  ).all(uid);

  const completions = db.prepare(
    'SELECT post_id, completed_at FROM completions WHERE user_id = ?'
  ).all(uid);

  const completionMap = {};
  for (const c of completions) completionMap[c.post_id] = c.completed_at;

  const result = weeks.map(w => ({
    ...w,
    posts: posts
      .filter(p => p.week_id === w.id)
      .map(p => ({
        ...p,
        completed: !!completionMap[p.id],
        completed_at: completionMap[p.id] || null
      }))
  }));

  res.json(result);
});

// ── POST /api/tasks/complete/:postId  – mark done
router.post('/complete/:postId', (req, res) => {
  const uid = req.user.id;
  const { postId } = req.params;

  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND user_id = ?').get(postId, uid);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const existing = db.prepare(
    'SELECT id FROM completions WHERE user_id = ? AND post_id = ?'
  ).get(uid, postId);

  if (existing) return res.status(409).json({ error: 'Already completed' });

  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO completions (user_id, post_id, completed_at) VALUES (?, ?, ?)'
  ).run(uid, postId, now);

  db.prepare(
    'INSERT INTO activity_log (user_id, action, post_id, post_title) VALUES (?, ?, ?, ?)'
  ).run(uid, 'completed', postId, post.topic);

  res.json({ success: true, completed_at: now });
});

// ── DELETE /api/tasks/complete/:postId  – undo completion
router.delete('/complete/:postId', (req, res) => {
  const uid = req.user.id;
  const { postId } = req.params;

  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND user_id = ?').get(postId, uid);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  db.prepare('DELETE FROM completions WHERE user_id = ? AND post_id = ?').run(uid, postId);

  db.prepare(
    'INSERT INTO activity_log (user_id, action, post_id, post_title) VALUES (?, ?, ?, ?)'
  ).run(uid, 'undone', postId, post.topic);

  res.json({ success: true });
});

// ── GET /api/tasks/stats  – dashboard stats
router.get('/stats', (req, res) => {
  const uid = req.user.id;

  const totalPosts = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ?').get(uid).n;
  const completed  = db.prepare('SELECT COUNT(*) AS n FROM completions WHERE user_id = ?').get(uid).n;

  const sess = db.prepare('SELECT session_count FROM user_sessions WHERE user_id = ?').get(uid);

  // Activity by day (last 30 days)
  const activity = db.prepare(`
    SELECT date(logged_at) AS day, COUNT(*) AS count
    FROM activity_log
    WHERE user_id = ? AND action = 'completed'
      AND logged_at >= datetime('now', '-30 days')
    GROUP BY day
  `).all(uid);

  // Streak calculation
  const days = activity.map(a => a.day).sort();
  let streak = 0;
  if (days.length) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now()-86400000).toISOString().split('T')[0];
    const last = days[days.length - 1];
    if (last === today || last === yesterday) {
      streak = 1;
      for (let i = days.length - 1; i > 0; i--) {
        const a = new Date(days[i]), b = new Date(days[i-1]);
        if ((a - b) <= 86400000 * 1.5) streak++;
        else break;
      }
    }
  }

  // Week breakdown
  const weeks = db.prepare('SELECT id, label, color FROM weeks WHERE user_id = ? ORDER BY sort_order').all(uid);
  const weekStats = weeks.map(w => {
    const total = db.prepare('SELECT COUNT(*) AS n FROM posts WHERE week_id = ?').get(w.id).n;
    const done  = db.prepare('SELECT COUNT(*) AS n FROM completions c JOIN posts p ON c.post_id = p.id WHERE p.week_id = ? AND c.user_id = ?').get(w.id, uid).n;
    return { ...w, total, done, pct: total ? Math.round(done/total*100) : 0 };
  });

  res.json({
    total: totalPosts,
    completed,
    pending: totalPosts - completed,
    pct: totalPosts ? Math.round(completed/totalPosts*100) : 0,
    streak,
    session_count: sess?.session_count || 1,
    activity,
    week_stats: weekStats
  });
});

// ── GET /api/tasks/activity  – recent activity log
router.get('/activity', (req, res) => {
  const uid = req.user.id;
  const log = db.prepare(`
    SELECT action, post_id, post_title, logged_at
    FROM activity_log WHERE user_id = ?
    ORDER BY logged_at DESC LIMIT 100
  `).all(uid);
  res.json(log);
});

// ── POST /api/tasks/import  – bulk import new weeks/posts
router.post('/import', (req, res) => {
  const uid = req.user.id;
  const { weeks } = req.body;
  if (!Array.isArray(weeks) || !weeks.length) {
    return res.status(400).json({ error: 'weeks array required' });
  }

  const weekStmt = db.prepare(`
    INSERT OR IGNORE INTO weeks (id, user_id, label, range_text, color, sort_order)
    VALUES (@id, @user_id, @label, @range_text, @color, @sort_order)
  `);
  const postStmt = db.prepare(`
    INSERT OR IGNORE INTO posts
      (id, user_id, week_id, date_label, day, time_label, topic, type_label,
       type_color, type_bg, key_msg, cta, hashtags, visual, special, sort_order)
    VALUES
      (@id, @user_id, @week_id, @date_label, @day, @time_label, @topic, @type_label,
       @type_color, @type_bg, @key_msg, @cta, @hashtags, @visual, @special, @sort_order)
  `);

  const maxOrder = db.prepare('SELECT MAX(sort_order) AS m FROM weeks WHERE user_id = ?').get(uid).m || 0;
  let added = 0;

  const importAll = db.transaction(() => {
    weeks.forEach((w, wi) => {
      const wid = `${uid}_imported_${Date.now()}_${wi}`;
      weekStmt.run({
        id: wid, user_id: uid,
        label: w.label, range_text: w.range || '',
        color: w.color || '#4285f4',
        sort_order: maxOrder + wi + 1
      });
      (w.posts || []).forEach((p, pi) => {
        const pid = `${uid}_ip_${Date.now()}_${wi}_${pi}`;
        postStmt.run({
          id: pid, user_id: uid, week_id: wid,
          date_label: p.date || '', day: p.day || '',
          time_label: p.time || 'TBD', topic: p.topic || 'Untitled',
          type_label: p.type || 'General',
          type_color: p.tc || w.color || '#1a73e8',
          type_bg: p.tb || 'rgba(26,115,232,.12)',
          key_msg: p.msg || '', cta: p.cta || '',
          hashtags: p.hash || '', visual: p.visual || '',
          special: p.special || null, sort_order: pi + 1
        });
        added++;
      });
    });
  });
  importAll();

  res.json({ success: true, added });
});

// ── DELETE /api/tasks/reset  – reset all completions for user
router.delete('/reset', (req, res) => {
  const uid = req.user.id;
  db.prepare('DELETE FROM completions WHERE user_id = ?').run(uid);
  db.prepare('INSERT INTO activity_log (user_id, action, post_title) VALUES (?, ?, ?)').run(uid, 'reset', 'All tasks reset');
  res.json({ success: true });
});

module.exports = router;
