#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════════
# Saathi Calendar v2 — Automated Setup Script
# Supports: Node.js 18, 20, 22, 23+ | macOS, Linux, WSL
# Usage: bash install.sh
# ═══════════════════════════════════════════════════════════════════════════════
set -e

# Colors
B='\033[0;34m'; G='\033[0;32m'; Y='\033[1;33m'
R='\033[0;31m'; BOLD='\033[1m'; DIM='\033[2m'; NC='\033[0m'

echo -e "\n${BOLD}${B}╔═══════════════════════════════════════╗${NC}"
echo -e "${BOLD}${B}║   Saathi Calendar v2 — Setup          ║${NC}"
echo -e "${BOLD}${B}╚═══════════════════════════════════════╝${NC}\n"

# ── Check Node.js ─────────────────────────────────────────────────────────────
echo -e "${BOLD}[1/5] Checking prerequisites...${NC}"

if ! command -v node &>/dev/null; then
  echo -e "${R}  ✗  Node.js not found!${NC}"
  echo -e "     Install from: https://nodejs.org (choose LTS)"
  echo -e "     Or with nvm:  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash"
  exit 1
fi

NODE_MAJOR=$(node -e "process.stdout.write(String(parseInt(process.version.slice(1))))")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo -e "${R}  ✗  Node.js v${NODE_MAJOR} found — v18 or higher required${NC}"
  echo -e "     Run: nvm install 23 && nvm use 23"
  exit 1
fi

echo -e "${G}  ✓  Node.js $(node --version)${NC}"
echo -e "${G}  ✓  npm $(npm --version)${NC}"

# ── Install backend dependencies ───────────────────────────────────────────────
echo -e "\n${BOLD}[2/5] Installing backend dependencies...${NC}"
npm install --no-fund --no-audit 2>&1 | tail -3
echo -e "${G}  ✓  Backend packages installed${NC}"

# ── Install frontend dependencies ─────────────────────────────────────────────
echo -e "\n${BOLD}[3/5] Installing frontend dependencies...${NC}"
cd client && npm install --no-fund --no-audit 2>&1 | tail -3 && cd ..
echo -e "${G}  ✓  Frontend packages installed${NC}"

# ── Create database directory ──────────────────────────────────────────────────
echo -e "\n${BOLD}[4/5] Setting up database directory...${NC}"
mkdir -p server/data
echo -e "${G}  ✓  server/data/ directory ready${NC}"

# ── Environment variables ──────────────────────────────────────────────────────
echo -e "\n${BOLD}[5/5] Checking environment configuration...${NC}"

if [ ! -f ".env" ]; then
  cp .env.example .env

  if command -v openssl &>/dev/null; then
    JWT_S=$(openssl rand -hex 32)
    ADM_S=$(openssl rand -hex 32)
    SETUP=$(openssl rand -hex 16)

    if [[ "$OSTYPE" == "darwin"* ]]; then
      sed -i '' "s|REPLACE_WITH_RANDOM_64_CHAR_HEX_STRING|${JWT_S}|" .env
      sed -i '' "s|REPLACE_WITH_DIFFERENT_RANDOM_64_CHAR_HEX_STRING|${ADM_S}|" .env
      sed -i '' "s|REPLACE_WITH_YOUR_CHOSEN_SETUP_KEY|${SETUP}|" .env
    else
      sed -i  "s|REPLACE_WITH_RANDOM_64_CHAR_HEX_STRING|${JWT_S}|" .env
      sed -i  "s|REPLACE_WITH_DIFFERENT_RANDOM_64_CHAR_HEX_STRING|${ADM_S}|" .env
      sed -i  "s|REPLACE_WITH_YOUR_CHOSEN_SETUP_KEY|${SETUP}|" .env
    fi

    echo -e "${G}  ✓  .env created with auto-generated secure keys${NC}"
    echo -e "${DIM}     JWT_SECRET and ADMIN_JWT_SECRET are unique 64-char hex strings${NC}"
    echo -e "${Y}  ★  ADMIN_SETUP_KEY = ${SETUP}${NC}"
    echo -e "${Y}     (You will need this to create your first admin account)${NC}"
  else
    echo -e "${Y}  ⚠  .env created — please set secure values manually${NC}"
    echo -e "     See SETUP_GUIDE.md for instructions"
  fi
else
  echo -e "${G}  ✓  .env already exists (using existing configuration)${NC}"
  SETUP=$(grep "^ADMIN_SETUP_KEY=" .env | cut -d= -f2)
fi

# ── Done ───────────────────────────────────────────────────────────────────────
echo -e "\n${BOLD}${G}╔═══════════════════════════════════════╗${NC}"
echo -e "${BOLD}${G}║   ✅  Setup complete!                  ║${NC}"
echo -e "${BOLD}${G}╚═══════════════════════════════════════╝${NC}"

echo -e "\n${BOLD}Next steps:${NC}\n"
echo -e "  ${BOLD}1. Start the app:${NC}"
echo -e "     ${B}npm run dev${NC}\n"
echo -e "  ${BOLD}2. Open the app:${NC}"
echo -e "     ${B}http://localhost:5173${NC}           → Main app"
echo -e "     ${B}http://localhost:5173/register${NC}  → Create user account\n"
echo -e "  ${BOLD}3. Set up admin panel:${NC}"
echo -e "     ${B}http://localhost:5173/admin/setup${NC}"

if [ -n "$SETUP" ]; then
  echo -e "     Setup Key: ${Y}${SETUP}${NC}"
fi

echo -e "\n  ${DIM}Full guide: SETUP_GUIDE.md${NC}\n"
