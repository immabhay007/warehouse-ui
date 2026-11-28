# Warehouse Management System (UI)

React + TypeScript frontend for the Warehouse Management full-stack assessment.

- **Live UI:** https://warehouse-ui-rose.vercel.app
- **Live API:** https://wms-api-5hhx.onrender.com
- **API Repository:** https://github.com/immabhay007/warehouse-api

## Supported Runtimes
- Node.js 18+ (tested on Node 20)
- npm 9+

## Local Setup

1. Install dependencies:
   ```bash
   npm install

2. Create .env.local (or use .env):   
    VITE_API_BASE_URL=http://127.0.0.1:8000

3. Ensure the API is running locally on port 8000.

4. Start the development server:
    npm start

Playwright End-to-End Tests:
    # Install the browser once
    npx playwright install chromium

    # Set the required environment variables (use your local passwords)
    $env:EVAL_ADMIN_USERNAME="demo_admin"
    $env:EVAL_ADMIN_PASSWORD="LocalAdmin-2026-Xk9pLqZt"
    $env:EVAL_AUDITOR_USERNAME="demo_auditor"
    $env:EVAL_AUDITOR_PASSWORD="LocalAudit-2026-Tz4mWnYc"
    $env:EVAL_TECHNICIAN_USERNAME="demo_technician"
    $env:EVAL_TECHNICIAN_PASSWORD="LocalTech-2026-Rf7vBcHd"

    $env:API_BASE_URL="http://127.0.0.1:8000"
    $env:UI_BASE_URL="http://localhost:5173"
    $env:PLAYWRIGHT_JSON_OUTPUT_FILE="playwright-report/results.json"

    # Run tests
    npm test

Test Results: 4 passed, 0 failed, 0 skipped.

Demo Accounts (Hosted)
    Admin: demo_admin
    Auditor: demo_auditor
    Technician: demo_technician
    (Passwords are provided in the submission form, not committed to this repo).


Known Limitations
Render's free tier spins down after 15 minutes of inactivity. A background cron job pings the API every 5 minutes to keep it warm, but the initial connection may still take ~30 seconds if the service just woke up.

Local evaluation uses SQLite; hosted evaluation uses Neon Postgres. The application code behaves identically on both, but select_for_update concurrency protection is only active on Postgres.