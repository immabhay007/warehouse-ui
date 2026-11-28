# Warehouse Management System – Frontend

A React + TypeScript frontend for the Warehouse Management System (WMS) full-stack assessment.

## Live Demo

- **Live Application:** https://warehouse-ui-rose.vercel.app
- **Live API:** https://wms-api-5hhx.onrender.com
- **API Source Code:** https://github.com/immabhay007/warehouse-api

## Documentation

- [DESIGN.md](DESIGN.md) - Architecture, interpretation, and trade-offs.
- [AI_USAGE.md](AI_USAGE.md) - AI tool usage and verification steps.

## Tech Stack

- React
- TypeScript
- Vite
- npm
- Playwright (End-to-End Testing)

## Requirements

- Node.js 18 or later (tested with Node.js 20)
- npm 9 or later

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/immabhay007/warehouse-ui.git
cd warehouse-ui
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

For the hosted API, use:

```env
VITE_API_BASE_URL=https://wms-api-5hhx.onrender.com
```

### 4. Start the backend

The UI requires the Warehouse Management API to be running locally on port `8000`. 

Clone the [API repository](https://github.com/immabhay007/warehouse-api), set it up, and run it:

```bash
git clone https://github.com/immabhay007/warehouse-api.git
cd warehouse-api
python -m venv .venv

Activate the virtual environment:
    Windows (PowerShell): .\.venv\Scripts\Activate.ps1
    Mac/Linux: source .venv/bin/activate

Install dependencies
    pip install -r requirements.txt
    python manage.py migrate --noinput

    python manage.py seed_demo
    python manage.py runserver 127.0.0.1:8000 --noreload

The API will now be available at http://127.0.0.1:8000.
    
### 5. Start the frontend

```bash
npm start
```

## Playwright End-to-End Tests

### 1. Install Playwright Chromium

```bash
npx playwright install chromium
```

### 2. Configure test credentials


```powershell
$env:EVAL_ADMIN_USERNAME="demo_admin"
$env:EVAL_ADMIN_PASSWORD="LocalAdmin-2026-Xk9pLqZt"

$env:EVAL_AUDITOR_USERNAME="demo_auditor"
$env:EVAL_AUDITOR_PASSWORD="LocalAudit-2026-Tz4mWnYc"

$env:EVAL_TECHNICIAN_USERNAME="demo_technician"
$env:EVAL_TECHNICIAN_PASSWORD="LocalTech-2026-Rf7vBcHd"
```

### 3. Configure application URLs

```powershell
$env:API_BASE_URL="http://127.0.0.1:8000"
$env:UI_BASE_URL="http://localhost:5173"
$env:PLAYWRIGHT_JSON_OUTPUT_FILE="playwright-report/results.json"
```

### 4. Run the tests

```bash
npm test
```

### Test Results

**4 passed | 0 failed | 0 skipped**

All four end-to-end tests passed in the reported test run.

## Demo Accounts (Hosted)

The following demo accounts are available:

| Role | Username |
|---|---|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Demo passwords are provided separately through the assessment submission form.

## Database Configuration

The application supports different database configurations depending on the environment:

| Environment | Database |
|---|---|
| Local evaluation | SQLite |
| Hosted deployment | Neon PostgreSQL |

The application uses the same business logic across both environments.

**Concurrency handling:** `select_for_update` database-level row locking is active on PostgreSQL. SQLite does not provide equivalent row-level locking behavior.

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Hosted Database:** Neon PostgreSQL

## Known Limitations

1. **Render Free Tier:** Services may spin down after 15 minutes of inactivity. The initial API request can take approximately 30 seconds if the service needs to wake up.
2. **Keep-Alive:** A background cron job pings the API every five minutes to reduce cold starts. This does not guarantee that the service will always remain active.
3. **SQLite Concurrency:** SQLite does not support the same row-level locking behavior as PostgreSQL. Concurrency protection using `select_for_update` is therefore active only on PostgreSQL.