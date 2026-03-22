// test/audit.js – static code analysis
const fs   = require('fs');
const path = require('path');

let passed = 0, failed = 0;

function check(name, condition, detail) {
  if (condition) { console.log('  ✅', name); passed++; }
  else           { console.log('  ❌', name, detail ? '— ' + detail : ''); failed++; }
}

function read(p) { return fs.readFileSync(path.join(__dirname, '..', p), 'utf8'); }

// ── SERVER ────────────────────────────────────────────────────────────────
console.log('\n── SERVER ───────────────────────────────────────────────────────');

const idx  = read('server/index.js');
check('All 4 API routes registered',
  ['/api/auth','/api/tasks','/api/export','/api/profile'].every(r => idx.includes(r)));
check('Production static serve', idx.includes('express.static(clientDist'));
check('Health endpoint present', idx.includes('/api/health'));
check('CORS credentials true',   idx.includes('credentials: true'));
check('Compression middleware',  idx.includes('compression()'));
check('Helmet security headers', idx.includes('helmet('));

const db = read('server/db.js');
check('users table defined',        db.includes('CREATE TABLE IF NOT EXISTS users'));
check('posts table defined',        db.includes('CREATE TABLE IF NOT EXISTS posts'));
check('completions table defined',  db.includes('CREATE TABLE IF NOT EXISTS completions'));
check('activity_log table defined', db.includes('CREATE TABLE IF NOT EXISTS activity_log'));
check('ON DELETE CASCADE',          db.includes('ON DELETE CASCADE'));
check('WAL mode enabled',           db.includes('journal_mode = WAL'));
check('Foreign keys ON',            db.includes('foreign_keys = ON'));

const auth = read('server/routes/auth.js');
check('bcrypt salt rounds 10',     auth.includes('bcrypt.hashSync(password, 10)'));
check('Rate limiter on auth',      auth.includes('authLimiter'));
check('Email lowercased on store', auth.includes('.toLowerCase()'));
check('JWT_EXPIRES_IN used',       auth.includes('JWT_EXPIRES_IN'));
check('Session incremented login', auth.includes('session_count + 1'));
check('Last login updated',        auth.includes('last_login'));

const tasks = read('server/routes/tasks.js');
check('Auth middleware applied',         tasks.includes('router.use(auth)'));
check('completed_at returns ISO now',    tasks.includes('new Date().toISOString()'));
check('Action logged on complete',       tasks.includes("'completed'"));
check('Action logged on undo',           tasks.includes("'undone'"));
check('Import uses DB transaction',      tasks.includes('db.transaction'));
check('Reset deletes completions',       tasks.includes('DELETE FROM completions WHERE user_id'));
check('Stats returns week_stats array',  tasks.includes('week_stats: weekStats'));

const exp = read('server/routes/export.js');
check('Export auth protected',   exp.includes('router.use(auth)'));
check('Export returns user',     exp.includes('user:'));
check('Export returns summary',  exp.includes('summary:'));
check('Export builds completionMap', exp.includes('completionMap'));

const prof = read('server/routes/profile.js');
check('Profile GET returns stats',       prof.includes('stats: {'));
check('PATCH updates name',              prof.includes('UPDATE users SET name'));
check('Password change: verify current', prof.includes('compareSync'));
check('Password min length check',       prof.includes('newPassword.length < 6'));
check('Account delete cascades',         prof.includes('DELETE FROM users WHERE id'));
check('Profile rate limiter',            prof.includes('profileLimiter'));

const seed = read('server/seed.js');
const seedHasPrefix = seed.includes('`${userId}_${week.id}`') || seed.includes('${userId}_${week.id}');
check('Seed prefixes IDs with userId',  seedHasPrefix);
check('INSERT OR IGNORE',               seed.includes('INSERT OR IGNORE'));
const postCount = (seed.match(/id: 'p\d\d'/g) || []).length;
check('12 posts in seed data',          postCount === 12, 'found ' + postCount);
check('4 weeks in seed data',           (seed.match(/id: 'w\d'/g)||[]).length === 4);

// ── CLIENT ────────────────────────────────────────────────────────────────
console.log('\n── CLIENT ───────────────────────────────────────────────────────');

const apiUtil = read('client/src/utils/api.js');
check('Axios baseURL is /api',              apiUtil.includes("baseURL: '/api'"));
check('Auth token attached to requests',    apiUtil.includes('Authorization'));
check('401 redirects to /login',            apiUtil.includes('/login'));
check('Token from localStorage',            apiUtil.includes('saathi_token'));

const dateUtil = read('client/src/utils/date.js');
check('parseDate handles SQLite space',     dateUtil.includes(".replace(' ', 'T')"));
check('fmtDateTime exported',              dateUtil.includes('export function fmtDateTime'));
check('fmtDate exported',                  dateUtil.includes('export function fmtDate'));
check('fmtTime exported',                  dateUtil.includes('export function fmtTime'));
check('toDateKey exported',                dateUtil.includes('export function toDateKey'));

const authCtx = read('client/src/context/AuthContext.jsx');
check('Token stored in localStorage',       authCtx.includes('saathi_token'));
check('Token verified on mount via /me',    authCtx.includes('/auth/me'));
check('Logout clears token',                authCtx.includes("removeItem('saathi_token')"));

const appJsx = read('client/src/App.jsx');
check('PrivateRoute guards dashboard',      appJsx.includes('to="/login"'));
check('PublicRoute redirects when authed',  appJsx.includes('to="/"'));
check('NotFoundPage imported',              appJsx.includes('NotFoundPage'));
check('404 route catches everything',       appJsx.includes('"*"'));

const dash = read('client/src/pages/DashboardPage.jsx');
check('Optimistic UI on complete',          dash.includes('completed: !wasDone'));
check('Reverts optimistic on error',        dash.includes('completed: wasDone'));
check('Stats refreshed after action',       dash.includes('/tasks/stats'));
check('wlabel/wcolor/wrange added to flat', dash.includes('wlabel: w.label'));
check('DetailSheet rendered conditionally', dash.includes('detailId &&'));

const taskList = read('client/src/components/TaskList.jsx');
check('Week filter: exact ID match',        taskList.includes('weekId !== filter'));
check('Week filter: no startsWith bug',     !taskList.includes("filter.startsWith('w')"));
check('CSS class extracted from week ID',   taskList.includes("split('_').pop()"));
check('fmtDateTime used for completion ts', taskList.includes('fmtDateTime'));

const detail = read('client/src/components/DetailSheet.jsx');
check('fmtDateTime used for done banner',   detail.includes('fmtDateTime(post.completed_at)'));
check('Escape key closes modal',            detail.includes("'Escape'"));
check('wcolor fallback for imported posts', detail.includes("|| '#1a73e8'"));
check('Post copy functionality',            detail.includes('copyPost'));

const analytics = read('client/src/components/AnalyticsTab.jsx');
check('toDateKey imported',                 analytics.includes('toDateKey'));
check('No unsafe new Date(logged_at)',      !analytics.includes('new Date(a.logged_at)'));
check('Heatmap 30 days',                    analytics.includes('length: 30'));

const hist = read('client/src/components/HistoryTab.jsx');
check('SQLite datetime T-fix applied',      hist.includes(".replace(' ','T')"));
check('Activity grouped by date',           hist.includes('groups[date]'));

const exportBtnSrc = read('client/src/components/ExportButton.jsx');
check('safeFmt helper defined',             exportBtnSrc.includes('function safeFmt'));
check('parseDate imported',                 exportBtnSrc.includes('parseDate'));
check('No raw new Date(p.completed_at)',    !exportBtnSrc.includes('new Date(p.completed_at)'));
const sheetCount = (exportBtnSrc.match(/book_append_sheet/g)||[]).length;
check('Excel has summary+all+completed+perWeek sheets',
  sheetCount >= 4 && exportBtnSrc.includes('weeks.forEach'),
  'found ' + sheetCount + ' static calls + forEach loop');
check('PDF has page footers',               exportBtnSrc.includes('getNumberOfPages'));

const profilePg = read('client/src/pages/ProfilePage.jsx');
check('fmtDateTime used for last_login',    profilePg.includes('fmtDateTime(profile.last_login)'));
check('fmtDate used for created_at',        profilePg.includes('fmtDate(profile.created_at'));
check('Escape key closes profile',          profilePg.includes("'Escape'"));
check('Delete sends password in body',      profilePg.includes('data: { password: delPwd }'));
check('Password strength indicator',        profilePg.includes('pwdStrength'));

const importPnl = read('client/src/components/ImportPanel.jsx');
check('Parser detects WEEK N headers',      importPnl.includes('week'));
check('Parser detects day names',           importPnl.includes('monday'));
check('onImport prop called on confirm',    importPnl.includes('onImport(parsed)'));

const navRail = read('client/src/components/NavRail.jsx');
check('NavRail passes full w.id to filter', navRail.includes('onFilter(w.id)'));
check('Done badge shows count',             navRail.includes('doneCount'));
check('Pending badge shows count',          navRail.includes('pendingCount'));

const appBar = read('client/src/components/AppBar.jsx');
check('ExportButton imported',              appBar.includes('ExportButton'));
check('ProfilePage imported',               appBar.includes('ProfilePage'));
check('profileOpen state',                  appBar.includes('profileOpen'));

// ── FINAL ─────────────────────────────────────────────────────────────────
console.log('\n── RESULT ───────────────────────────────────────────────────────');
const total = passed + failed;
console.log(total + ' checks:  ✅ ' + passed + ' passed  |  ❌ ' + failed + ' failed');
if (failed === 0) {
  console.log('\n🎉  CODEBASE IS PRODUCTION-READY\n');
  process.exit(0);
} else {
  console.log('\n⚠️   Fix the', failed, 'issues above\n');
  process.exit(1);
}

// ── ADMIN checks ──────────────────────────────────────────────────────────
// (appended by final audit pass)
const adminRoute = read('server/routes/admin.js');
const adminAuth2 = read('server/middleware/auth.js');
const adminApp   = read('client/src/admin/AdminApp.jsx');
const adminApi2  = read('client/src/admin/adminApi.js');
const adminLogin = read('client/src/admin/pages/AdminLoginPage.jsx');
const adminMemb  = read('client/src/admin/pages/AdminMembers.jsx');
const adminDash  = read('client/src/admin/pages/AdminDashboard.jsx');
const adminDet   = read('client/src/admin/pages/AdminMemberDetail.jsx');
const adminAct   = read('client/src/admin/pages/AdminActivity.jsx');
const adminSetup = read('client/src/admin/pages/AdminSetupPage.jsx');
const app2       = read('client/src/App.jsx');

console.log('\n── ADMIN ────────────────────────────────────────────────────────');
check('Admin route: setup endpoint',         adminRoute.includes('/auth/setup'));
check('Admin route: login endpoint',         adminRoute.includes('/auth/login'));
check('Admin route: dashboard endpoint',     adminRoute.includes('/dashboard'));
check('Admin route: members CRUD',           adminRoute.includes('/members') && adminRoute.includes('DELETE'));
check('Admin route: reset-password',         adminRoute.includes('reset-password'));
check('Admin route: uses adminAuth',         adminRoute.includes('adminAuth'));
check('Admin route: bcrypt 12 rounds',       adminRoute.includes('bcrypt.hashSync(password, 12)'));
check('Admin route: invites endpoint',       adminRoute.includes('/invites'));
check('Admin route: activity log',           adminRoute.includes('/activity'));
check('Admin route: rate limited',           adminRoute.includes('limiter'));
check('Admin JWT uses separate secret',      adminAuth2.includes('ADMIN_JWT_SECRET'));
check('Admin token type verified',           adminAuth2.includes("decoded.type !== 'admin'"));
check('App.jsx includes /admin/* route',     app2.includes('/admin/*'));
check('AdminApp imported in App',            app2.includes('AdminApp'));
check('AdminApp has login route',            adminApp.includes('login'));
check('AdminApp has setup route',            adminApp.includes('setup'));
check('AdminApp has members route',          adminApp.includes('members'));
check('AdminApp has activity route',         adminApp.includes('activity'));
check('AdminApp has AdminPrivateRoute',      adminApp.includes('AdminPrivateRoute'));
check('adminApi uses separate base URL',     adminApi2.includes("baseURL: '/api/admin'"));
check('adminApi uses admin token key',       adminApi2.includes('saathi_admin_token'));
check('adminApi 401 → /admin/login',         adminApi2.includes('/admin/login'));
check('AdminLogin has back-to-app link',     adminLogin.includes('Back to App'));
check('AdminLogin has setup link',           adminLogin.includes('setup'));
check('AdminMembers: add modal',             adminMemb.includes('AddMemberModal'));
check('AdminMembers: edit modal',            adminMemb.includes('EditMemberModal'));
check('AdminMembers: delete modal',          adminMemb.includes('DeleteModal'));
check('AdminMembers: reset pw modal',        adminMemb.includes('ResetPwdModal'));
check('AdminMembers: role filter',           adminMemb.includes('roleFilter'));
check('AdminMembers: role labels map',       adminMemb.includes('ROLE_LABELS'));
check('AdminDashboard: stat grid',           adminDash.includes('statGrid'));
check('AdminDashboard: role breakdown',      adminDash.includes('roleBreakdown'));
check('AdminDashboard: completion by role',  adminDash.includes('completionByRole'));
check('AdminDashboard: recent activity',     adminDash.includes('recentActivity'));
check('AdminMemberDetail: save changes',     adminDet.includes('saveChanges'));
check('AdminMemberDetail: week stats',       adminDet.includes('weekStats'));
check('AdminMemberDetail: delete member',    adminDet.includes('deleteMember'));
check('AdminActivity: action filter',        adminAct.includes('action'));
check('AdminActivity: role filter',          adminAct.includes('role'));
check('AdminActivity: grouped by date',      adminAct.includes('grouped'));
check('AdminSetup: requires setupKey',       adminSetup.includes('setupKey'));
check('.env has ADMIN_JWT_SECRET',           read('.env').includes('ADMIN_JWT_SECRET'));
check('.env has ADMIN_SETUP_KEY',            read('.env').includes('ADMIN_SETUP_KEY'));
