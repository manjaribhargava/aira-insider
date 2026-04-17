# aiRA Insider

Gamified insider program dashboard — React + TypeScript frontend, Python FastAPI backend, PostgreSQL.

```
aira-insider/
├── web/   # React + Vite + TypeScript  →  Railway service "web"
└── app/   # FastAPI + SQLAlchemy       →  Railway service "app" (+ Postgres plugin)
```

---

## Local development

You need two terminals: one for the backend, one for the frontend. The backend requires PostgreSQL running locally.

### 1. Backend (`app/`)

**First-time setup:**
```bash
cd app
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env — point DATABASE_URL at your local Postgres, e.g.:
#   DATABASE_URL=postgresql+asyncpg://localhost/aira_insider

createdb aira_insider          # one-time
alembic upgrade head           # create tables
python -m src.seed             # load seed data (10 members, 12 badges, 8 missions, 5 enrollments)
```

**Every run:**
```bash
cd app
source .venv/bin/activate
uvicorn src.main:app --reload --port 8000
```

- API root: http://localhost:8000
- OpenAPI (Swagger) docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

### 2. Frontend (`web/`)

**First-time setup:**
```bash
cd web
npm install
cp .env.example .env.local
# .env.local defaults to VITE_API_URL=http://localhost:8000 (no edit needed for local dev)
```

**Every run:**
```bash
cd web
npm run dev
# http://localhost:5173
```

---

## Deploy to Railway

Create one Railway project with **3 services**, all from this repo:

### 1. Postgres
Add the Postgres plugin template. This exposes `${{ Postgres.DATABASE_URL }}` as a Railway variable reference.

### 2. `app` service (backend)
- **Root Directory**: `app`
- **Variables**:
  - `DATABASE_URL` = `${{ Postgres.DATABASE_URL }}`
  - `CORS_ORIGINS` = `https://<your-web-service>.up.railway.app,http://localhost:5173`
  - `PYTHON_VERSION` = `3.12`
- The `railway.toml` inside `app/` handles:
  - Build: auto-detects `requirements.txt` via Nixpacks
  - Pre-deploy: runs `alembic upgrade head && python -m src.seed`
  - Start: `gunicorn` with uvicorn workers
  - Healthcheck: `/health`
- Click "Generate Domain" — this URL goes into the web service's `VITE_API_URL`.

### 3. `web` service (frontend)
- **Root Directory**: `web`
- **Variables**:
  - `VITE_API_URL` = `https://<your-app-service>.up.railway.app`
- The `railway.toml` inside `web/` handles build (`npm ci && npm run build`) and start (`npx serve -s dist`).
- **Note:** `VITE_*` vars are build-time. Changing `VITE_API_URL` requires a redeploy, not just a restart.
- Click "Generate Domain" — this is your public site.

### 4. Enable Postgres realtime (optional)
Not used in the current version (no subscriptions), but if you wire them up later: Postgres → Database → Replication.

---

## Verification after deploy

```bash
curl https://<app>.up.railway.app/health                      # {"status":"ok"}
curl https://<app>.up.railway.app/members | jq '. | length'   # 10
curl https://<app>.up.railway.app/enrollments | jq '. | length'  # 5
```

Open the web domain — the Dashboard should render with Manjari's profile, live data from the API. Approve an enrollment in Admin Panel, refresh the page, and verify persistence.

---

## Architecture notes

- **No auth yet.** `currentUser` is hardcoded as Manjari (member id `'1'`) in `web/src/context/AppContext.tsx`. Introducing auth later means adding a login page, swapping `CURRENT_USER_ID` for a value derived from a JWT/session, and tightening the RLS-equivalent policies (all endpoints currently open).
- **Seed is idempotent.** `app/src/seed.py` uses `INSERT ... ON CONFLICT DO NOTHING` with deterministic IDs, so re-running on every deploy never overwrites admin actions taken in production.
- **Frontend data flow.** `AppContext` keeps the same public surface (`useApp()`) as before. Internally it now reads from TanStack Query caches and writes via mutations that invalidate those caches. Pages and components don't need to change when data moves from Context to the server.
- **The badges list** (`web/src/data/mockData.ts → ALL_BADGES`) is still a client-side constant for display metadata. The backend seeds the same rows into the `badges` table, but the catalog never changes per user. Badge *ownership* lives server-side in `member_badges`.
