# ═══════════════════════════════════════════════════════════════════════════
# SAATHI CALENDAR — COMPLETE TERMINAL SETUP & RUN GUIDE
# ═══════════════════════════════════════════════════════════════════════════
#
# Prerequisites: Node.js v18+, npm v9+
# Check:  node --version   (need v18+)
#         npm --version    (need v9+)
#
# If you don't have Node.js:
#   Download from: https://nodejs.org/en/download
#   (Choose LTS version — 20.x or 22.x)
# ═══════════════════════════════════════════════════════════════════════════


# ─────────────────────────────────────────────────────────────────────────────
# STEP 1 — UNZIP THE PROJECT
# ─────────────────────────────────────────────────────────────────────────────

unzip saathi-app-admin.zip
cd saathi-app


# ─────────────────────────────────────────────────────────────────────────────
# STEP 2 — INSTALL ALL DEPENDENCIES (run once)
# ─────────────────────────────────────────────────────────────────────────────

# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install && cd ..

# Create the database directory
mkdir -p server/data


# ─────────────────────────────────────────────────────────────────────────────
# STEP 3 — ENVIRONMENT VARIABLES (already pre-filled in .env)
# ─────────────────────────────────────────────────────────────────────────────

# The .env file is already configured and ready to use for local development.
# You can view it:
cat .env

# It contains:
#   PORT=4000                          → API server port
#   JWT_SECRET=...                     → User session secret
#   JWT_EXPIRES_IN=7d                  → Token lifetime
#   NODE_ENV=development
#   CLIENT_URL=http://localhost:5173
#   DB_PATH=./server/data/saathi.db   → SQLite database location
#   ADMIN_JWT_SECRET=...               → Admin session secret (separate)
#   ADMIN_SETUP_KEY=saathi_setup_2026  → One-time admin setup key


# ─────────────────────────────────────────────────────────────────────────────
# STEP 4 — START DEVELOPMENT SERVERS
# ─────────────────────────────────────────────────────────────────────────────

# This single command starts BOTH servers at once:
#   → Backend API on   http://localhost:4000
#   → Frontend React on http://localhost:5173

npm run dev

# You will see output like:
#   [0] 🚀  Saathi API running at http://localhost:4000
#   [1]   VITE v5.x.x  ready in XXX ms
#   [1]   ➜  Local: http://localhost:5173/

# Open your browser and go to:
#   http://localhost:5173


# ─────────────────────────────────────────────────────────────────────────────
# STEP 5 — FIRST TIME: CREATE YOUR ACCOUNT
# ─────────────────────────────────────────────────────────────────────────────

# 1. Go to:  http://localhost:5173/register
# 2. Enter your name, email, and password
# 3. Click "Create account"
# 4. Your February 2026 content calendar loads automatically ✓


# ─────────────────────────────────────────────────────────────────────────────
# STEP 6 — FIRST TIME: SET UP THE ADMIN PANEL
# ─────────────────────────────────────────────────────────────────────────────

# 1. Go to:  http://localhost:5173/admin/setup
# 2. Enter the Setup Key:   saathi_setup_2026
# 3. Enter your admin name, email, and password (min 8 chars)
# 4. Click "Create Admin Account"
# 5. You are now logged into the admin panel ✓

# After setup, admin login is always at:
#   http://localhost:5173/admin/login


# ─────────────────────────────────────────────────────────────────────────────
# ALL URLS AT A GLANCE
# ─────────────────────────────────────────────────────────────────────────────

#  Main App:
#    http://localhost:5173              → Dashboard (login required)
#    http://localhost:5173/login        → User login
#    http://localhost:5173/register     → Create user account

#  Admin Panel:
#    http://localhost:5173/admin/setup  → First-time admin setup (once only)
#    http://localhost:5173/admin/login  → Admin login
#    http://localhost:5173/admin        → Admin dashboard
#    http://localhost:5173/admin/members        → Manage team members
#    http://localhost:5173/admin/members/:id    → Member detail & edit
#    http://localhost:5173/admin/activity       → Platform activity log

#  API (backend):
#    http://localhost:4000/api/health   → Server health check


# ─────────────────────────────────────────────────────────────────────────────
# QUICK REFERENCE — ALL AVAILABLE COMMANDS
# ─────────────────────────────────────────────────────────────────────────────

npm run dev          # Start both servers (development) ← USE THIS DAILY

npm run server       # Start only the backend API (port 4000)
npm run client       # Start only the frontend React (port 5173)

npm run build        # Build React frontend for production (creates client/dist/)
npm start            # Start production server (serves API + built frontend on port 4000)

node test/audit.js   # Run 130-check codebase audit


# ─────────────────────────────────────────────────────────────────────────────
# PRODUCTION BUILD & RUN (same machine, single port)
# ─────────────────────────────────────────────────────────────────────────────

# Build the React app
npm run build

# Start production server (everything on port 4000)
npm start

# Now open:  http://localhost:4000
# (Both API and frontend served from single port in production mode)


# ─────────────────────────────────────────────────────────────────────────────
# DEPLOY TO RENDER.COM (free hosting)
# ─────────────────────────────────────────────────────────────────────────────

# 1. Push your project to GitHub:
git init
git add .
git commit -m "Saathi Calendar v1"
git remote add origin https://github.com/YOUR_USERNAME/saathi-calendar.git
git push -u origin main

# 2. Go to https://render.com → New → Web Service
# 3. Connect your GitHub repository
# 4. Render reads render.yaml automatically — click Deploy
# 5. Set these environment variables in Render dashboard:
#      NODE_ENV          = production
#      JWT_SECRET        = (generate a strong random string)
#      ADMIN_JWT_SECRET  = (another strong random string)
#      ADMIN_SETUP_KEY   = (your chosen setup key)
# 6. Your app is live at:  https://saathi-calendar.onrender.com


# ─────────────────────────────────────────────────────────────────────────────
# DEPLOY TO RAILWAY.APP
# ─────────────────────────────────────────────────────────────────────────────

# 1. Push to GitHub (same as above)
# 2. Go to https://railway.app → New Project → Deploy from GitHub
# 3. Select your repo — Railway reads railway.json automatically
# 4. Add environment variables:
#      NODE_ENV          = production
#      PORT              = 4000
#      JWT_SECRET        = (strong random string)
#      ADMIN_JWT_SECRET  = (different strong random string)
#      ADMIN_SETUP_KEY   = (your chosen key)
#      CLIENT_URL        = https://YOUR-APP.up.railway.app
#      DB_PATH           = ./server/data/saathi.db
# 5. Add a Volume: mount at /app/server/data  (persists the SQLite database)


# ─────────────────────────────────────────────────────────────────────────────
# TROUBLESHOOTING
# ─────────────────────────────────────────────────────────────────────────────

# PORT ALREADY IN USE?
#   Kill whatever is using port 4000:
lsof -ti:4000 | xargs kill -9 2>/dev/null || true
#   Kill port 5173:
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
#   Then restart:
npm run dev

# NODE VERSION TOO OLD?
node --version   # Must be v18+
#   Install Node v20 via nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc    # or: source ~/.zshrc
nvm install 20
nvm use 20

# DATABASE LOCKED / CORRUPTED?
#   Delete the DB and it will be re-created fresh on next start:
rm -f server/data/saathi.db
npm run dev

# FORGOT ADMIN PASSWORD?
#   Delete the DB (resets everything) and redo setup:
rm -f server/data/saathi.db
npm run dev
#   Then go to: http://localhost:5173/admin/setup

# MODULES NOT FOUND?
#   Re-install everything:
rm -rf node_modules client/node_modules
npm install
cd client && npm install && cd ..
npm run dev

# WINDOWS USERS — use these instead if commands fail:
#   Instead of:  npm run dev
#   Run these in two separate terminals:
#     Terminal 1:  npm run server
#     Terminal 2:  npm run client


# ─────────────────────────────────────────────────────────────────────────────
# COMPLETE FIRST-RUN CHECKLIST
# ─────────────────────────────────────────────────────────────────────────────

# □ 1. node --version           → shows v18+ or higher
# □ 2. npm install              → installs backend packages
# □ 3. cd client && npm install && cd ..  → installs frontend packages
# □ 4. mkdir -p server/data    → creates database folder
# □ 5. npm run dev             → starts both servers
# □ 6. Open http://localhost:5173/register  → create your user account
# □ 7. Open http://localhost:5173/admin/setup  → create admin account
#       (Setup Key: saathi_setup_2026)
# □ 8. Log in at http://localhost:5173  → main app ready ✓
# □ 9. Log in at http://localhost:5173/admin/login  → admin panel ready ✓
