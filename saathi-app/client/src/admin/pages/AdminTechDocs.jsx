// src/admin/pages/AdminTechDocs.jsx
// Full technical reference: database schema, auth system, email, backend inspection
import React, { useState, useEffect } from 'react'
import adminApi from '../adminApi'
import '../admin.css'
import styles from './AdminTechDocs.module.css'

const Section = ({ id, title, icon, children }) => (
  <div className={styles.section} id={id}>
    <div className={styles.sectionHeader}>
      <span className={styles.sectionIcon}>{icon}</span>
      <h2 className={styles.sectionTitle}>{title}</h2>
    </div>
    <div className={styles.sectionBody}>{children}</div>
  </div>
)

const Code = ({ children, lang = '' }) => (
  <pre className={styles.code}><code className={lang}>{children}</code></pre>
)

const Tag = ({ color = '#5b8dee', children }) => (
  <span className={styles.tag} style={{ background: color + '18', color, border: `1px solid ${color}30` }}>
    {children}
  </span>
)

const Row = ({ label, value, mono = false }) => (
  <div className={styles.row}>
    <span className={styles.rowLabel}>{label}</span>
    <span className={styles.rowValue} style={mono ? { fontFamily: 'monospace', fontSize: 12 } : {}}>{value}</span>
  </div>
)

export default function AdminTechDocs() {
  const [health, setHealth] = useState(null)
  const [tab, setTab] = useState('database')

  useEffect(() => {
    fetch('/api/health').then(r => r.json()).then(setHealth).catch(() => {})
  }, [])

  const tabs = [
    { id: 'database',    label: '🗄️  Database'         },
    { id: 'auth',        label: '🔐  Authentication'    },
    { id: 'email',       label: '📧  Email & Reset'     },
    { id: 'backend',     label: '🔍  Backend Inspector' },
    { id: 'api',         label: '📡  API Reference'     },
  ]

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <div className="adm-page-title">Technical Documentation</div>
          <div className="adm-page-sub">Database, authentication, email, and backend inspection guide</div>
        </div>
        {health && (
          <div className={styles.healthBadge}>
            <span className={styles.healthDot} />
            API healthy · Node {health.node} · {new Date(health.ts).toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Tab nav */}
      <div className={styles.tabNav}>
        {tabs.map(t => (
          <button key={t.id} className={`${styles.tabBtn} ${tab === t.id ? styles.tabBtnOn : ''}`}
            onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── DATABASE ── */}
      {tab === 'database' && (
        <div className={styles.content}>
          <Section id="db-overview" title="What database is used?" icon="🗄️">
            <div className={styles.highlightBox} style={{ borderColor: '#5b8dee' }}>
              <div className={styles.highlightTitle}>SQLite via better-sqlite3</div>
              <div className={styles.highlightSub}>
                A single file database — no separate server needed, zero configuration, production-ready.
              </div>
            </div>
            <div className={styles.grid2}>
              <Row label="Engine"         value="SQLite 3.x"                      />
              <Row label="Node driver"    value="better-sqlite3 v11"               />
              <Row label="File location"  value="./server/data/saathi.db" mono     />
              <Row label="Mode"           value="WAL (Write-Ahead Logging)"        />
              <Row label="Foreign keys"   value="ON — enforced at DB level"        />
              <Row label="Encoding"       value="UTF-8"                            />
            </div>
            <p className={styles.note}>
              <strong>WAL mode</strong> allows simultaneous reads while a write is happening — 
              much faster than default journal mode for a web app.
            </p>
          </Section>

          <Section id="db-location" title="Where is the database file?" icon="📁">
            <Code>{`./server/data/saathi.db       ← main database
./server/data/saathi.db-wal   ← write-ahead log (auto-managed)
./server/data/saathi.db-shm   ← shared memory index (auto-managed)`}</Code>
            <p className={styles.note}>
              The <code>.db-wal</code> and <code>.db-shm</code> files are normal — SQLite creates them automatically in WAL mode.
              Only the <code>.db</code> file needs to be backed up.
            </p>
            <div className={styles.cmdBlock}>
              <div className={styles.cmdLabel}>Inspect the database with SQLite CLI</div>
              <Code>{`# Install SQLite (if not already installed)
# Mac:    brew install sqlite
# Ubuntu: sudo apt install sqlite3
# Windows: download from https://sqlite.org/download.html

# Open the database
sqlite3 server/data/saathi.db

# Once inside, run these commands:
.tables                    -- list all tables
.schema users              -- show users table structure
SELECT * FROM users;       -- see all users (passwords are bcrypt hashed)
SELECT id, name, email, role, status, created_at FROM users;
SELECT * FROM password_resets ORDER BY created_at DESC LIMIT 10;
.quit                      -- exit`}</Code>
            </div>
          </Section>

          <Section id="db-tables" title="Database tables" icon="📋">
            {[
              {
                name: 'users',
                color: '#5b8dee',
                desc: 'All registered user accounts',
                cols: [
                  ['id', 'INTEGER PK', 'Auto-incremented user ID'],
                  ['name', 'TEXT', 'Display name'],
                  ['email', 'TEXT UNIQUE', 'Login email (lowercase, unique)'],
                  ['password', 'TEXT', 'bcrypt hash — NEVER the real password'],
                  ['role', 'TEXT', 'member | graphic_designer | head | ceo | super_admin'],
                  ['status', 'TEXT', 'active | suspended'],
                  ['created_at', 'TEXT', 'SQLite datetime string'],
                  ['last_login', 'TEXT', 'Updated on every login'],
                ],
              },
              {
                name: 'admins',
                color: '#a78bfa',
                desc: 'Admin panel accounts (completely separate from users)',
                cols: [
                  ['id', 'INTEGER PK', 'Admin ID'],
                  ['name', 'TEXT', 'Admin display name'],
                  ['email', 'TEXT UNIQUE', 'Admin login email'],
                  ['password', 'TEXT', 'bcrypt hash (12 rounds — stronger than users)'],
                  ['last_login', 'TEXT', 'Updated on admin login'],
                ],
              },
              {
                name: 'password_resets',
                color: '#34c88a',
                desc: 'OTP codes for forgot-password flow',
                cols: [
                  ['id', 'INTEGER PK', 'Reset request ID'],
                  ['user_id', 'INTEGER FK', 'References users.id (cascade delete)'],
                  ['email', 'TEXT', 'The email the code was sent to'],
                  ['code', 'TEXT', '6-digit numeric OTP'],
                  ['used', 'INTEGER', '0 = unused, 1 = already used'],
                  ['created_at', 'TEXT', 'When the code was generated'],
                  ['expires_at', 'TEXT', '15 minutes after created_at'],
                ],
              },
              {
                name: 'activity_log',
                color: '#fbbf24',
                desc: 'Every action tracked (task complete, undo, reset, password change)',
                cols: [
                  ['id', 'INTEGER PK', 'Log entry ID'],
                  ['user_id', 'INTEGER FK', 'Who did the action'],
                  ['action', 'TEXT', 'completed | undone | reset | password_reset | password_changed'],
                  ['post_id', 'TEXT', 'Which post (if applicable)'],
                  ['post_title', 'TEXT', 'Task title at time of action'],
                  ['logged_at', 'TEXT', 'SQLite datetime — "2026-03-16 10:30:00"'],
                ],
              },
            ].map(table => (
              <div key={table.name} className={styles.tableCard}>
                <div className={styles.tableCardHeader}>
                  <code className={styles.tableName} style={{ color: table.color }}>{table.name}</code>
                  <span className={styles.tableDesc}>{table.desc}</span>
                </div>
                <table className="adm-table" style={{ marginTop: 0 }}>
                  <thead>
                    <tr><th>Column</th><th>Type</th><th>Description</th></tr>
                  </thead>
                  <tbody>
                    {table.cols.map(([col, type, desc]) => (
                      <tr key={col}>
                        <td><code style={{ color: table.color, fontFamily: 'monospace' }}>{col}</code></td>
                        <td><Tag color="#8b93b0">{type}</Tag></td>
                        <td style={{ color: '#8b93b0', fontSize: 12 }}>{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </Section>
        </div>
      )}

      {/* ── AUTHENTICATION ── */}
      {tab === 'auth' && (
        <div className={styles.content}>
          <Section id="auth-overview" title="How authentication works" icon="🔐">
            <div className={styles.grid2}>
              <div className={styles.highlightBox} style={{ borderColor: '#5b8dee' }}>
                <div className={styles.highlightTitle}>User Authentication</div>
                <div className={styles.highlightSub}>JWT tokens signed with <code>JWT_SECRET</code></div>
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <Row label="Algorithm"   value="HS256 (HMAC-SHA256)" />
                  <Row label="Stored in"   value="localStorage" />
                  <Row label="Key name"    value="saathi_token" mono />
                  <Row label="Expiry"      value="7 days (configurable)" />
                  <Row label="Verified at" value="Every app load via /api/auth/me" />
                </div>
              </div>
              <div className={styles.highlightBox} style={{ borderColor: '#a78bfa' }}>
                <div className={styles.highlightTitle}>Admin Authentication</div>
                <div className={styles.highlightSub}>Separate JWT signed with <code>ADMIN_JWT_SECRET</code></div>
                <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <Row label="Algorithm"   value="HS256 (HMAC-SHA256)" />
                  <Row label="Stored in"   value="localStorage" />
                  <Row label="Key name"    value="saathi_admin_token" mono />
                  <Row label="Expiry"      value="12 hours" />
                  <Row label="Isolated"    value="Cannot be used as user token" />
                </div>
              </div>
            </div>
          </Section>

          <Section id="auth-passwords" title="How passwords are stored" icon="🔒">
            <div className={styles.highlightBox} style={{ borderColor: '#34c88a' }}>
              <div className={styles.highlightTitle}>bcrypt hashing — passwords are NEVER stored in plain text</div>
            </div>
            <div className={styles.grid2}>
              <Row label="Library"          value="bcryptjs v2.4.3" />
              <Row label="User salt rounds" value="10 (industry standard)" />
              <Row label="Admin salt rounds" value="12 (extra secure)" />
              <Row label="Hash format"      value="$2a$10$..." mono />
            </div>
            <Code>{`// When user registers or changes password:
const hash = bcrypt.hashSync(plainTextPassword, 10);
// Stored in DB: "$2a$10$9xJQp4Qm8Z3K..." (60 chars, unreadable)

// When user logs in:
const valid = bcrypt.compareSync(enteredPassword, storedHash);
// Returns true or false — original password never recovered`}</Code>
            <p className={styles.note}>
              ✅ Even if someone steals the database, they <strong>cannot read any passwords</strong>. 
              bcrypt is one-way — there is no way to reverse a hash back to the original password.
            </p>
          </Section>

          <Section id="auth-flow" title="Login flow step by step" icon="🔄">
            <div className={styles.flowSteps}>
              {[
                ['1', '#5b8dee', 'User submits email + password', 'POST /api/auth/login'],
                ['2', '#a78bfa', 'Server looks up user by email in SQLite', 'SELECT * FROM users WHERE email = ?'],
                ['3', '#fbbf24', 'bcrypt compares entered password vs stored hash', 'compareSync(entered, hash)'],
                ['4', '#34c88a', 'If valid — generate JWT token', 'jwt.sign({id, name, email, role}, JWT_SECRET)'],
                ['5', '#f05252', 'Token returned to browser, stored in localStorage', 'key: saathi_token'],
                ['6', '#5b8dee', 'Every API request sends token in header', 'Authorization: Bearer <token>'],
                ['7', '#34c88a', 'Middleware verifies token on every request', 'jwt.verify(token, JWT_SECRET)'],
              ].map(([num, color, action, detail]) => (
                <div key={num} className={styles.flowStep}>
                  <div className={styles.flowNum} style={{ background: color }}>{num}</div>
                  <div>
                    <div className={styles.flowAction}>{action}</div>
                    <code className={styles.flowDetail}>{detail}</code>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="auth-roles" title="Role-based access" icon="👥">
            <table className="adm-table">
              <thead>
                <tr><th>Role</th><th>Dashboard</th><th>Own Tasks</th><th>Team Tasks</th><th>Admin Panel</th></tr>
              </thead>
              <tbody>
                {[
                  ['super_admin', '#a78bfa', '✅', '✅', '✅', '✅ Full access'],
                  ['ceo',         '#fbbf24', '✅', '✅', '✅', '❌'],
                  ['head',        '#5b8dee', '✅', '✅', '✅', '❌'],
                  ['graphic_designer', '#34c88a', '✅', '✅', '❌', '❌'],
                  ['member',      '#8b93b0', '✅', '✅', '❌', '❌'],
                ].map(([role, color, dash, own, team, adm]) => (
                  <tr key={role}>
                    <td><span className={`role-badge role-${role}`}>{role}</span></td>
                    <td>{dash}</td><td>{own}</td><td>{team}</td>
                    <td style={{ color: adm.includes('✅') ? '#34c88a' : '#f05252' }}>{adm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      )}

      {/* ── EMAIL & RESET ── */}
      {tab === 'email' && (
        <div className={styles.content}>
          <Section id="email-overview" title="How email works" icon="📧">
            <div className={styles.highlightBox} style={{ borderColor: '#34c88a' }}>
              <div className={styles.highlightTitle}>
                In development mode (default): no email is needed
              </div>
              <div className={styles.highlightSub}>
                When no SMTP is configured, reset codes are <strong>printed directly to your terminal</strong>. 
                Look for the box with ╔══╗ borders in the terminal where you ran <code>npm run dev</code>.
              </div>
            </div>
            <p className={styles.note}>
              The library used is <strong>Nodemailer v6</strong> — the most widely used Node.js email library.
              It supports Gmail, SendGrid, Mailgun, Brevo, and any SMTP provider.
            </p>
          </Section>

          <Section id="email-dev" title="Finding reset codes in development" icon="🖥️">
            <p style={{ color: '#8b93b0', fontSize: 14, marginBottom: 16 }}>
              When someone clicks "Forgot password?" in dev mode, look in your <strong>backend terminal</strong> for:
            </p>
            <Code>{`╔══════════════════════════════════════════════════╗
║  📧  PASSWORD RESET EMAIL (DEV — no SMTP set)    ║
╠══════════════════════════════════════════════════╣
║  To:      user@example.com                       ║
║  Name:    Priya Sharma                           ║
║  Code:    847291                                 ║
║  Expires: 15 minutes                             ║
╚══════════════════════════════════════════════════╝`}</Code>
            <p className={styles.note}>
              The 6-digit code shown (e.g. <code>847291</code>) is what the user enters on the reset page.
            </p>
          </Section>

          <Section id="email-production" title="Setting up real email (production)" icon="⚙️">
            <p style={{ color: '#8b93b0', fontSize: 14, marginBottom: 16 }}>
              Edit your <code>.env</code> file and uncomment one of these options:
            </p>

            <div className={styles.emailOption}>
              <div className={styles.emailOptionTitle}>Option A — Gmail</div>
              <Code>{`# 1. Enable 2-Step Verification on your Gmail
# 2. Go to: Google Account → Security → 2-Step Verification → App passwords
# 3. Click "Create app password" → select "Mail" → copy the 16-char code
# 4. Paste below (NOT your real Gmail password)

SMTP_SERVICE=gmail
SMTP_USER=yourname@gmail.com
SMTP_PASS=abcd efgh ijkl mnop    # 16-char App Password`}</Code>
            </div>

            <div className={styles.emailOption}>
              <div className={styles.emailOptionTitle}>Option B — SendGrid (free 100 emails/day)</div>
              <Code>{`# 1. Sign up at https://sendgrid.com (free tier: 100 emails/day)
# 2. Go to Settings → API Keys → Create API Key
# 3. Copy the key (starts with "SG.")

SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`}</Code>
            </div>

            <div className={styles.emailOption}>
              <div className={styles.emailOptionTitle}>Option C — Brevo (free 300 emails/day)</div>
              <Code>{`# 1. Sign up at https://brevo.com (free tier: 300 emails/day)
# 2. Go to SMTP & API → SMTP tab → copy login and password

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_brevo_login@example.com
SMTP_PASS=your_brevo_smtp_key`}</Code>
            </div>
          </Section>

          <Section id="forgot-flow" title="Forgot password flow" icon="🔑">
            <div className={styles.flowSteps}>
              {[
                ['1', '#5b8dee', 'User clicks "Forgot password?" on login page', '/forgot-password'],
                ['2', '#5b8dee', 'User enters their email address', 'POST /api/auth/forgot-password'],
                ['3', '#a78bfa', 'Server generates a 6-digit OTP (e.g. 847291)', 'Stored in password_resets table, expires in 15 min'],
                ['4', '#fbbf24', 'Code is emailed (or printed to terminal in dev)', 'Nodemailer → SMTP or console'],
                ['5', '#34c88a', 'User enters the 6-digit code', 'POST /api/auth/verify-reset-code'],
                ['6', '#34c88a', 'User sets a new password', 'POST /api/auth/reset-password'],
                ['7', '#34c88a', 'Password hashed with bcrypt, saved to DB', 'Old code marked as used'],
              ].map(([num, color, action, detail]) => (
                <div key={num} className={styles.flowStep}>
                  <div className={styles.flowNum} style={{ background: color }}>{num}</div>
                  <div>
                    <div className={styles.flowAction}>{action}</div>
                    <code className={styles.flowDetail}>{detail}</code>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="forgot-username" title="Forgot username flow" icon="👤">
            <div className={styles.flowSteps}>
              {[
                ['1', '#5b8dee', 'User clicks "Forgot username?" on login page', '/forgot-username'],
                ['2', '#5b8dee', 'User enters their display name (partial ok)', 'POST /api/auth/lookup-username'],
                ['3', '#34c88a', 'Server searches for matching active accounts', 'SELECT * FROM users WHERE name LIKE ?'],
                ['4', '#fbbf24', 'Returns masked email hint — e.g. pr****a@gmail.com', 'Never reveals full email'],
                ['5', '#5b8dee', 'User recognizes their email and goes to forgot-password', 'Uses hint to request reset code'],
              ].map(([num, color, action, detail]) => (
                <div key={num} className={styles.flowStep}>
                  <div className={styles.flowNum} style={{ background: color }}>{num}</div>
                  <div>
                    <div className={styles.flowAction}>{action}</div>
                    <code className={styles.flowDetail}>{detail}</code>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>
      )}

      {/* ── BACKEND INSPECTOR ── */}
      {tab === 'backend' && (
        <div className={styles.content}>
          <Section id="inspect-overview" title="How to inspect backend data" icon="🔍">
            <p style={{ color: '#8b93b0', fontSize: 14, marginBottom: 20 }}>
              There are three ways to inspect what's happening in the backend — what emails are registered, 
              what passwords look like, what tokens exist.
            </p>

            <div className={styles.inspectMethod}>
              <div className={styles.inspectTitle}>
                <Tag color="#5b8dee">Method 1</Tag> — Admin Panel (this panel)
              </div>
              <p style={{ color: '#8b93b0', fontSize: 13 }}>
                The easiest way. Use the Members and Activity pages to see all users, 
                their roles, task progress, and every action they've taken.
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <a href="/admin/members" className="adm-btn adm-btn-ghost adm-btn-sm">View Members →</a>
                <a href="/admin/activity" className="adm-btn adm-btn-ghost adm-btn-sm">View Activity →</a>
              </div>
            </div>

            <div className={styles.inspectMethod}>
              <div className={styles.inspectTitle}>
                <Tag color="#34c88a">Method 2</Tag> — SQLite CLI (direct database access)
              </div>
              <Code>{`# Open the database file directly
sqlite3 server/data/saathi.db

# ─── See all registered users ───────────────────────────
SELECT id, name, email, role, status, created_at FROM users;

# ─── See password hashes (bcrypt — not readable) ────────
SELECT email, password FROM users;
# Output:  user@test.com | $2a$10$Xk9mQ2R...  ← unreadable hash

# ─── See all reset codes ────────────────────────────────
SELECT pr.email, pr.code, pr.used, pr.expires_at, u.name
FROM password_resets pr JOIN users u ON pr.user_id = u.id
ORDER BY pr.created_at DESC;

# ─── See recent activity ────────────────────────────────
SELECT u.name, al.action, al.post_title, al.logged_at
FROM activity_log al JOIN users u ON al.user_id = u.id
ORDER BY al.logged_at DESC LIMIT 20;

# ─── Count users by role ────────────────────────────────
SELECT role, COUNT(*) as count FROM users GROUP BY role;

# ─── See admin accounts ─────────────────────────────────
SELECT id, name, email, last_login FROM admins;

# ─── Exit ───────────────────────────────────────────────
.quit`}</Code>
            </div>

            <div className={styles.inspectMethod}>
              <div className={styles.inspectTitle}>
                <Tag color="#fbbf24">Method 3</Tag> — Terminal logs (request logging)
              </div>
              <p style={{ color: '#8b93b0', fontSize: 13, marginBottom: 10 }}>
                When <code>NODE_ENV=development</code>, Morgan logs every incoming request to the backend terminal:
              </p>
              <Code>{`# You will see output like this in your terminal:
POST /api/auth/login       200  45ms   ← successful login
POST /api/auth/login       401  12ms   ← wrong password
POST /api/auth/register    201  89ms   ← new account created
GET  /api/tasks/weeks      200  8ms    ← loading tasks
POST /api/auth/forgot-password 200 34ms ← reset code requested

# For reset codes specifically, look for the box:
╔══════════════════════════════════════════╗
║  📧  PASSWORD RESET EMAIL (DEV)          ║
║  Code:    847291                         ║
╚══════════════════════════════════════════╝`}</Code>
            </div>

            <div className={styles.inspectMethod}>
              <div className={styles.inspectTitle}>
                <Tag color="#a78bfa">Method 4</Tag> — API health endpoint
              </div>
              <Code>{`# Check server is running and see Node version:
curl http://localhost:4000/api/health

# Response:
{
  "status": "ok",
  "version": "2.0.0",
  "node": "v23.x.x",
  "ts": "2026-03-19T10:30:00.000Z"
}`}</Code>
            </div>
          </Section>

          <Section id="inspect-security" title="Security notes" icon="🛡️">
            <table className="adm-table">
              <thead><tr><th>What</th><th>How it's protected</th></tr></thead>
              <tbody>
                {[
                  ['Passwords in database',        'bcrypt hash — mathematically impossible to reverse'],
                  ['Passwords in network traffic', 'Never transmitted after login — only JWT tokens travel'],
                  ['JWT tokens',                   'Signed with secret key — tampered tokens are rejected'],
                  ['Admin vs user tokens',         'Different secrets — admin token cannot act as user token'],
                  ['Reset codes',                  'OTP valid only 15 minutes, one-use, then marked as used'],
                  ['Rate limiting',                '20 req/15min on login, 5 req/hour on reset endpoints'],
                  ['SQL injection',                'All queries use prepared statements — never string concat'],
                  ['CORS',                         'Only configured CLIENT_URL origin allowed in production'],
                ].map(([what, how]) => (
                  <tr key={what}>
                    <td style={{ fontWeight: 500, color: '#e8eaf6' }}>{what}</td>
                    <td style={{ color: '#8b93b0', fontSize: 13 }}>{how}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      )}

      {/* ── API REFERENCE ── */}
      {tab === 'api' && (
        <div className={styles.content}>
          <Section id="api-auth" title="Authentication endpoints" icon="🔐">
            <table className="adm-table">
              <thead><tr><th>Method</th><th>Endpoint</th><th>Body</th><th>Description</th></tr></thead>
              <tbody>
                {[
                  ['POST', '/api/auth/register',          '{name, email, password}',         'Create account → returns JWT token'],
                  ['POST', '/api/auth/login',             '{email, password}',               'Sign in → returns JWT token'],
                  ['GET',  '/api/auth/me',                'Bearer token header',             'Verify token → returns user object'],
                  ['POST', '/api/auth/forgot-password',   '{email}',                         'Send 6-digit OTP to email'],
                  ['POST', '/api/auth/verify-reset-code', '{email, code}',                   'Check OTP is valid + not expired'],
                  ['POST', '/api/auth/reset-password',    '{email, code, newPassword}',      'Set new password, mark code used'],
                  ['POST', '/api/auth/lookup-username',   '{name}',                          'Find account by name → masked email hint'],
                ].map(([method, path, body, desc]) => (
                  <tr key={path}>
                    <td><Tag color={method === 'GET' ? '#34c88a' : '#5b8dee'}>{method}</Tag></td>
                    <td><code style={{ fontSize: 12, color: '#c4c9e0' }}>{path}</code></td>
                    <td><code style={{ fontSize: 11, color: '#8b93b0' }}>{body}</code></td>
                    <td style={{ fontSize: 13, color: '#8b93b0' }}>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section id="api-tasks" title="Task endpoints (require user token)" icon="✅">
            <table className="adm-table">
              <thead><tr><th>Method</th><th>Endpoint</th><th>Description</th></tr></thead>
              <tbody>
                {[
                  ['GET',    '/api/tasks/weeks',            'All weeks + posts + completion status'],
                  ['POST',   '/api/tasks/complete/:postId', 'Mark a post as done'],
                  ['DELETE', '/api/tasks/complete/:postId', 'Undo completion'],
                  ['GET',    '/api/tasks/stats',            'Stats, streak, week breakdown'],
                  ['GET',    '/api/tasks/activity',         'Last 100 activity log entries'],
                  ['POST',   '/api/tasks/import',           'Bulk import posts from text'],
                  ['DELETE', '/api/tasks/reset',            'Reset all completions'],
                ].map(([method, path, desc]) => (
                  <tr key={path}>
                    <td><Tag color={method === 'GET' ? '#34c88a' : method === 'DELETE' ? '#f05252' : '#5b8dee'}>{method}</Tag></td>
                    <td><code style={{ fontSize: 12, color: '#c4c9e0' }}>{path}</code></td>
                    <td style={{ fontSize: 13, color: '#8b93b0' }}>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section id="api-admin" title="Admin endpoints (require admin token)" icon="🛡️">
            <table className="adm-table">
              <thead><tr><th>Method</th><th>Endpoint</th><th>Description</th></tr></thead>
              <tbody>
                {[
                  ['POST',   '/api/admin/auth/setup',              'Create first admin (one-time)'],
                  ['POST',   '/api/admin/auth/login',              'Admin sign in'],
                  ['GET',    '/api/admin/dashboard',               'Platform stats overview'],
                  ['GET',    '/api/admin/members',                 'All users with stats'],
                  ['POST',   '/api/admin/members',                 'Create new member'],
                  ['PATCH',  '/api/admin/members/:id',             'Edit role/status/name'],
                  ['DELETE', '/api/admin/members/:id',             'Delete member + all data'],
                  ['POST',   '/api/admin/members/:id/reset-password', 'Set new password for member'],
                  ['GET',    '/api/admin/activity',                'Platform-wide activity log'],
                ].map(([method, path, desc]) => (
                  <tr key={path}>
                    <td><Tag color={method === 'GET' ? '#34c88a' : method === 'DELETE' ? '#f05252' : method === 'PATCH' ? '#fbbf24' : '#5b8dee'}>{method}</Tag></td>
                    <td><code style={{ fontSize: 12, color: '#c4c9e0' }}>{path}</code></td>
                    <td style={{ fontSize: 13, color: '#8b93b0' }}>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      )}
    </div>
  )
}
