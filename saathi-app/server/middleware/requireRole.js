// server/middleware/requireRole.js
// Used on user routes to check role-based permissions.
const db = require('../db');

module.exports = function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const uid  = req.user?.id;
    if (!uid) return res.status(401).json({ error: 'Not authenticated' });

    const user = db.prepare('SELECT role, status FROM users WHERE id = ?').get(uid);
    if (!user)                          return res.status(404).json({ error: 'User not found' });
    if (user.status !== 'active')       return res.status(403).json({ error: 'Account suspended' });
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ error: `Role '${user.role}' does not have access` });
    }
    req.userRole = user.role;
    next();
  };
};
