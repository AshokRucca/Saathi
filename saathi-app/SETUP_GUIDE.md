# Saathi Calendar v2 — Complete Setup Guide

> Works with **Node.js 18, 20, 22, 23** and npm 9+

---

## Prerequisites

You need **Node.js** and **npm** installed. That's it.

### Check if you have them

Open a terminal (Command Prompt / PowerShell on Windows, Terminal on Mac/Linux) and run:

```bash
node --version
npm --version
```

**You need:** Node.js **v18 or higher** (v20, v22, v23 all work perfectly).

### Install Node.js if you don't have it

Download the **LTS** version from: **https://nodejs.org**

Or use a version manager:

**Mac / Linux:**
```bash
# Install nvm (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash

# Reload your shell
source ~/.bashrc        # Linux
source ~/.zshrc         # Mac (zsh)

# Install Node 23
nvm install 23
nvm use 23
```

**Windows:**
```powershell
# Install via winget
winget install OpenJS.NodeJS.LTS

# Or download from https://nodejs.org and run the installer
```

---

## Part 1 — Download & Extract

```bash
# Extract the zip
unzip saathi-app-admin.zip

# Enter the project folder
cd saathi-app

# Confirm you are inside the right folder — you should see:
ls
# client/  server/  package.json  .env  README.md  etc.
```

---

## Part 2 — Install Dependencies

Run these commands **once** after first downloading the project:

```bash
# Step 1: Install backend packages (Express, SQLite, JWT, etc.)
npm install

# Step 2: Install frontend packages (React, Vite, etc.)
cd client && npm install && cd ..

# Step 3: Create the database directory
mkdir -p server/data
```

**What this does:**
- `npm install` → downloads ~50 backend packages into `node_modules/`
- `cd client && npm install && cd ..` → downloads ~20 frontend packages
- `mkdir -p server/data` → creates the folder where the SQLite database file will live
- The database file (`saathi.db`) is created automatically when you first start the server

---

## Part 3 — Configure Environment Variables (.env)

The `.env` file is **already pre-filled** and ready for local development. You don't need to change anything to get started.

Open `.env` in any text editor to see the configuration:

```bash
# View the .env file
cat .env
```

### What each variable means

```
PORT=4000
```
The port number the backend API server runs on.
- Default is `4000`. You can change it if port 4000 is busy on your machine.
- The frontend will automatically proxy API requests to this port.

---

```
JWT_SECRET=saathi_user_secret_change_me_before_production_2026
```
A secret key used to **sign and verify user login tokens**.
- Think of it as a password that encrypts all user sessions.
- For local development: the default value works fine.
- For production: **you must change this** to a random string.

**How to generate a secure value:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy the output (a 64-character hex string) and paste it as the value.

---

```
JWT_EXPIRES_IN=7d
```
How long a user stays logged in after signing in.
- `7d` = 7 days, `1d` = 1 day, `24h` = 24 hours, `1h` = 1 hour
- After this time, the user must log in again.

---

```
NODE_ENV=development
```
Controls the app's operating mode.
- `development` → enables detailed request logging, relaxed CORS, dev-friendly errors
- `production` → disables logs, strict CORS, serves the built React app from the server

**For local use, always keep this as `development`.**

---

```
CLIENT_URL=http://localhost:5173
```
The URL of the frontend app.
- In development: always `http://localhost:5173`
- In production on a server: change to your actual domain, e.g. `https://saathi.example.com`
- This controls which origin is allowed to make API requests (CORS).

---

```
DB_PATH=./server/data/saathi.db
```
The file path where the SQLite database is stored.
- The file is created automatically on first run.
- It stores all users, posts, completions, and activity.
- To **reset everything**, delete this file: `rm server/data/saathi.db`

---

```
ADMIN_JWT_SECRET=saathi_admin_secret_change_me_before_production_2026
```
A separate secret key used **only** for admin panel login tokens.
- **Must be different from `JWT_SECRET`** — this is what keeps admin and user sessions completely isolated.
- Admin tokens cannot be used as user tokens, and vice versa.
- For production: generate a new random value same way as `JWT_SECRET`.

**How to generate:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

```
ADMIN_SETUP_KEY=saathi_setup_2026
```
A one-time password used to create the **first admin account**.
- You enter this key at `http://localhost:5173/admin/setup`
- Once the admin account is created, this key has no further effect.
- Change it to something private before deploying to production.
- Can be any string you choose.

---

### Production .env example

If you deploy to a server (Render, Railway, VPS), use values like this:

```env
PORT=4000
JWT_SECRET=a3f8c2d1e9b7f4a6c8e2d0b5f3a7c9e1d2b4f6a8c0e3d5b7f9a1c3e5d7b9f2a4
JWT_EXPIRES_IN=7d
NODE_ENV=production
CLIENT_URL=https://saathi.yourdomain.com
DB_PATH=./server/data/saathi.db
ADMIN_JWT_SECRET=b2e9d1c7f4a3e8b6d0c4f2a9e7b5d3c1f8a6e4b2d0c8f6a4e2b0d8c6f4a2e9b7d5
ADMIN_SETUP_KEY=my_private_setup_key_2026
```

---

## Part 4 — Start the App

```bash
npm run dev
```

This single command starts **both servers simultaneously**:

| Server | URL | What it does |
|--------|-----|-------------|
| Backend API | `http://localhost:4000` | Handles login, data, database |
| Frontend React | `http://localhost:5173` | The web interface you see |

You will see output like:
```
[backend]  ╔════════════════════════════════════════╗
[backend]  ║   Saathi Calendar API  v2.0.0          ║
[backend]  ╚════════════════════════════════════════╝
[backend]
[backend]    🚀  Server:  http://localhost:4000
[backend]    📊  Mode:    development
[backend]    🔷  Node:    v23.x.x
[backend]    🗄️  DB:      ./server/data/saathi.db
[frontend]
[frontend]   VITE v6.x.x  ready in 800ms
[frontend]
[frontend]   ➜  Local:   http://localhost:5173/
```

---

## Part 5 — Open the App

Open your browser and go to: **http://localhost:5173**

---

## Part 6 — First-Time Setup

### A) Create your user account

1. Go to **http://localhost:5173/register**
2. Enter your **name**, **email**, and **password** (min 6 characters)
3. Click **"Create account"**
4. Your February 2026 content calendar loads automatically ✓

### B) Create the admin account (one time only)

1. Go to **http://localhost:5173/admin/setup**
2. Enter the **Setup Key**: `saathi_setup_2026`
   *(this is the value of `ADMIN_SETUP_KEY` in your `.env`)*
3. Enter your **admin name**, **email**, and **password** (min 8 characters)
4. Click **"Create Admin Account"**
5. You are taken directly to the admin dashboard ✓

**After this, admin setup page is disabled forever.** All future admin logins go through:
**http://localhost:5173/admin/login**

---

## All URLs

| URL | Purpose |
|-----|---------|
| `http://localhost:5173` | Main app (user dashboard) |
| `http://localhost:5173/login` | User sign in |
| `http://localhost:5173/register` | Create user account |
| `http://localhost:5173/admin/setup` | Create first admin (one time only) |
| `http://localhost:5173/admin/login` | Admin sign in |
| `http://localhost:5173/admin` | Admin dashboard |
| `http://localhost:5173/admin/members` | Manage team members |
| `http://localhost:5173/admin/activity` | Platform activity log |
| `http://localhost:4000/api/health` | API health check |

---

## All Commands

```bash
npm run dev        # ← USE THIS EVERY DAY — starts both servers

npm run server     # Start only backend (port 4000)
npm run client     # Start only frontend (port 5173)

npm run build      # Build React for production (creates client/dist/)
npm start          # Run production server (port 4000, serves everything)

node test/audit.js # Run 130-point code audit
```

---

## Troubleshooting

### Error: "Port 4000 already in use"

```bash
# Kill whatever is using port 4000
npx kill-port 4000

# Or on Mac/Linux:
lsof -ti:4000 | xargs kill -9

# On Windows PowerShell:
netstat -ano | findstr :4000
# Find the PID number in the output, then:
taskkill /PID <PID_NUMBER> /F

# Then restart:
npm run dev
```

### Error: "Port 5173 already in use"

```bash
npx kill-port 5173
# Then restart:
npm run dev
```

### Error: "Cannot find module" or "MODULE_NOT_FOUND"

```bash
# Delete all installed packages and reinstall
rm -rf node_modules client/node_modules
npm install
cd client && npm install && cd ..
npm run dev
```

### Error: "better-sqlite3" fails to install / build error

This happens when better-sqlite3 needs to compile for your specific Node version:

```bash
# Rebuild native modules for your current Node version
npm rebuild better-sqlite3

# If that fails, reinstall it:
npm uninstall better-sqlite3
npm install better-sqlite3
```

### Database locked or corrupted

```bash
# Delete the database — it will be recreated fresh on next start
rm server/data/saathi.db
npm run dev
```

### Forgot admin password

```bash
# Delete database (this resets ALL data including all user accounts)
rm server/data/saathi.db
npm run dev
# Then redo admin setup at: http://localhost:5173/admin/setup
```

### Windows: "npm run dev" doesn't work

Open **two separate terminal windows**:

```
# Terminal 1 — Backend
npm run server

# Terminal 2 — Frontend
npm run client
```

### Node version is too old

```bash
# Check your version
node --version

# If below v18, install Node 23 via nvm:
nvm install 23
nvm use 23

# Verify
node --version   # Should show v23.x.x
```

---

## Deploy to Render.com (Free Hosting)

1. **Push to GitHub:**
```bash
git init
git add .
git commit -m "Saathi Calendar v2"
git remote add origin https://github.com/YOUR_USERNAME/saathi-calendar.git
git push -u origin main
```

2. Go to **https://render.com** → Sign in → **New → Web Service**
3. Connect your GitHub repository
4. Render reads `render.yaml` automatically
5. Click **Deploy**
6. Add **Environment Variables** in the Render dashboard:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | *(run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)* |
| `ADMIN_JWT_SECRET` | *(run same command again for a different value)* |
| `ADMIN_SETUP_KEY` | *(any private string you choose)* |
| `CLIENT_URL` | *(your Render app URL, e.g. `https://saathi-calendar.onrender.com`)* |

7. Your app is live ✓

---

## Generate Secure Keys (Quick Reference)

Run this command **three times** — each gives a unique 64-char hex key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Example output:
```
a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2
```

- First run → use as `JWT_SECRET`
- Second run → use as `ADMIN_JWT_SECRET`
- Third run → optionally use as `ADMIN_SETUP_KEY` (or just type something memorable)
