# Saathi Calendar — Full Stack App

A production-ready content calendar with JWT auth, SQLite persistence, analytics, Excel/PDF export, and account management.

---

## Tech Stack

| Layer     | Technology                             |
|-----------|----------------------------------------|
| Frontend  | React 18 + Vite + CSS Modules          |
| Backend   | Node.js + Express                      |
| Database  | SQLite via `better-sqlite3`            |
| Auth      | JWT + bcryptjs                         |
| Export    | SheetJS (Excel, 5 sheets) + jsPDF (A4) |

---

## Run Locally — 3 steps

**Requires Node.js v18+**

```bash
# 1. Install everything
bash install.sh

# 2. Start both servers (one command)
npm run dev

# 3. Open your browser
open http://localhost:5173
```

Register a new account — your February 2026 content plan loads automatically.

---

## Project Structure

```
saathi-app/
├── server/
│   ├── index.js            Express entry (serves API + React build in prod)
│   ├── db.js               SQLite schema — auto-creates all tables on startup
│   ├── seed.js             Seeds default Feb 2026 content for new users
│   ├── middleware/
│   │   └── auth.js         JWT verification middleware
│   ├── routes/
│   │   ├── auth.js         POST /register  POST /login  GET /me
│   │   ├── tasks.js        GET /weeks  POST|DELETE /complete/:id  GET /stats  POST /import
│   │   ├── export.js       GET /data  (structured export payload)
│   │   └── profile.js      GET|PATCH /  POST /change-password  DELETE /
│   └── data/               SQLite DB lives here (auto-created)
│
├── client/
│   ├── src/
│   │   ├── App.jsx                   Routes (public/private guards)
│   │   ├── context/
│   │   │   ├── AuthContext.jsx        JWT storage, login/register/logout
│   │   │   └── SnackContext.jsx       Global toast notifications
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx          Split-panel login
│   │   │   ├── RegisterPage.jsx       Split-panel registration
│   │   │   ├── DashboardPage.jsx      Main app — all state lives here
│   │   │   ├── ProfilePage.jsx        Modal: name, password, delete account
│   │   │   └── NotFoundPage.jsx       404
│   │   ├── components/
│   │   │   ├── AppBar.jsx             Top bar: search, import, export, avatar menu
│   │   │   ├── NavRail.jsx            Left sidebar: filter + tab navigation
│   │   │   ├── StatCards.jsx          4 metric cards (total/done/pending/pct)
│   │   │   ├── ProgressBar.jsx        Month progress + streak display
│   │   │   ├── TaskList.jsx           Week groups + task rows
│   │   │   ├── DetailSheet.jsx        Full post detail modal (all fields)
│   │   │   ├── ImportPanel.jsx        Text import + auto-parse + preview
│   │   │   ├── ExportButton.jsx       Excel (5 sheets) + PDF dropdown
│   │   │   ├── AnalyticsTab.jsx       Heatmap, weekly bars, badges
│   │   │   └── HistoryTab.jsx         Activity log grouped by date
│   │   ├── utils/api.js               Axios + auth interceptor
│   │   └── styles/globals.css         Design tokens + utility classes
│   └── vite.config.js                 Dev proxy to :4000
│
├── install.sh              One-command setup
├── Procfile                Railway/Heroku/Render start command
├── render.yaml             Render one-click deploy config
├── railway.json            Railway deploy config
└── netlify.toml            Netlify frontend-only config
```

---

## API Reference

### Auth  `POST /api/auth/*`
| Endpoint    | Body                      | Returns          |
|-------------|---------------------------|------------------|
| `/register` | `{name, email, password}` | `{token, user}`  |
| `/login`    | `{email, password}`       | `{token, user}`  |
| `/me`       | — (Bearer token)          | user object      |

### Tasks  `(Bearer token required)`
| Method   | Endpoint                       | Description                      |
|----------|--------------------------------|----------------------------------|
| GET      | `/api/tasks/weeks`             | All weeks + posts + completions  |
| POST     | `/api/tasks/complete/:postId`  | Mark done (logs to activity)     |
| DELETE   | `/api/tasks/complete/:postId`  | Undo completion                  |
| GET      | `/api/tasks/stats`             | Stats + streak + week breakdown  |
| GET      | `/api/tasks/activity`          | Last 100 activity log entries    |
| POST     | `/api/tasks/import`            | Bulk import `{weeks:[...]}`      |
| DELETE   | `/api/tasks/reset`             | Reset all completions            |

### Export  `(Bearer token required)`
| Method | Endpoint          | Description                                    |
|--------|-------------------|------------------------------------------------|
| GET    | `/api/export/data`| Full export payload (used by Excel/PDF client) |

### Profile  `(Bearer token required)`
| Method  | Endpoint                          | Description            |
|---------|-----------------------------------|------------------------|
| GET     | `/api/profile`                    | Full profile + stats   |
| PATCH   | `/api/profile`                    | Update name            |
| POST    | `/api/profile/change-password`    | Change password        |
| DELETE  | `/api/profile`                    | Delete account         |

---

## Deploy to Production

### Option A — Render (Recommended, free tier)

1. Push to GitHub
2. Go to [render.com](https://render.com) → New → Web Service → connect repo
3. Render reads `render.yaml` automatically — click **Deploy**
4. Set env vars in Render dashboard:
   ```
   NODE_ENV=production
   JWT_SECRET=<generate a strong random string>
   ```
5. Render provides a persistent disk for the SQLite file — no extra DB needed.

### Option B — Railway

1. Push to GitHub
2. Go to [railway.app](https://railway.app) → New Project → GitHub repo
3. Railway reads `railway.json` — set env vars in the Railway dashboard:
   ```
   NODE_ENV=production
   JWT_SECRET=<strong random string>
   CLIENT_URL=https://your-app.up.railway.app
   DB_PATH=./server/data/saathi.db
   ```
4. Add a Volume mount: `/app/server/data` for DB persistence

### Option C — Any VPS (Ubuntu)

```bash
git clone <your-repo>
cd saathi-app
bash install.sh
npm run build
NODE_ENV=production JWT_SECRET=<secret> npm start
# App runs on port 4000
# Set up nginx to proxy and use pm2 for process management
```

---

## Environment Variables

| Variable        | Required | Default       | Description                      |
|-----------------|----------|---------------|----------------------------------|
| `PORT`          | No       | `4000`        | Server port                      |
| `JWT_SECRET`    | **Yes**  | —             | Strong random string (min 32 ch) |
| `JWT_EXPIRES_IN`| No       | `7d`          | Token lifetime                   |
| `NODE_ENV`      | No       | `development` | Set to `production` for deploy   |
| `CLIENT_URL`    | No       | localhost     | Allowed CORS origin in prod      |
| `DB_PATH`       | No       | `./server/data/saathi.db` | SQLite file path    |

---

## Features

- **Per-user data** — each account has isolated weeks, posts, completions, and activity log
- **Persistent SQLite** — every action saved; survives server restarts
- **Optimistic UI** — task completion updates instantly, syncs to DB in background
- **Session tracking** — visit counter, last-login, 30-day activity heatmap, streak calculation
- **Full task detail** — click any row → modal with every field (topic, key message, CTA, hashtags, visual, special action)
- **Smart text import** — paste any structured content plan; auto-parses weeks/days/fields
- **Excel export** — 5 sheets: Summary, All Tasks, Completed Tasks, + one sheet per week
- **PDF export** — full A4 report with stat boxes, progress bar, weekly breakdown, post details
- **Account settings** — update name, change password, delete account (with confirmation)
- **Analytics** — 30-day heatmap, weekly progress bars, achievement badges
- **Activity history** — complete log grouped by date with timestamps
- **Rate limiting** — auth routes limited (20 req/15 min), profile routes (30 req/15 min)
- **Security** — bcrypt password hashing, helmet headers, CORS, parameterized SQL

