# AI Usage

- **Tools Used:** Gemini 1.5 Pro (via AI Studio/CLI), GitHub Copilot.
- **Tasks Supported:** 
  - Scaffolding the Django models and DRF serializers.
  - Writing the JWT authentication wrapper (`api.ts`) and React hooks.
  - Generating the Playwright test suite structure.
  - Writing the initial drafts of the documentation.
- **Verification & Corrections:**
  - **CORS Errors:** AI initially suggested setting `CORS_ALLOWED_ORIGINS=*`. This failed Django's strict validation on Render. Corrected by explicitly setting the Vercel URL (without a trailing slash).
  - **Chart Overlap:** AI's initial MUI BarChart config placed the legend inside the chart canvas, overlapping the bars. Corrected by disabling the built-in legend and rendering a custom `Stack` above the chart.
  - **Database Constraints:** Verified that `select_for_update` works on Postgres (hosted) but is a no-op on SQLite (local). Documented this as a known limitation.
  - **Verification Strategy:** Every AI-generated file was manually reviewed, and the entire system was verified end-to-end using Playwright (4/4 tests passing) and manual role-testing.
- **Remaining Uncertainty:** The exact cold-start duration on Render's free tier may vary depending on their current infrastructure load, but the 5-minute cron-job should mitigate this.