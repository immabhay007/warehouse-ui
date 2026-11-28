# Design Decisions

## Interpretation & Assumptions
- **A1 Transfer Point:** Treated as a transient zone. Unload removes the pallet from the database entirely, simulating it leaving the warehouse stock.
- **History Chart:** The brief allows sample history. The past 6 days are fixed synthetic snapshots (ranging from 4 to 11 occupied locations). Today's data point is recalculated *live* on every load/unload operation, ensuring the chart always matches the current map state.
- **Stock Limits:** Each storage location holds exactly 1 pallet. Pallet numbers and barcodes are globally unique.

## Architecture & Data Model
- **Backend:** Django 5 + DRF + JWT (`simplejwt`). SQLite for local, Neon Postgres for production.
- **Models:** `User` (role-based), `Location` (grid), `Pallet` (OneToOne with Location), `Shuttle` (singleton), `Operation` (audit log), `OccupancySnapshot` (daily history).
- **Frontend:** React + Vite + TypeScript + MUI. State is managed via Context API (`AuthContext`). Data fetching uses native `fetch` with a custom wrapper that handles automatic JWT refresh on 401 errors.

## Permissions & Security
- **Admin:** Full access. Can create/deactivate users, change roles, and perform load/unload.
- **Auditor:** Read-only. Can view the map, shuttle, and dashboard. The backend explicitly rejects POST requests to `/load/` and `/unload/` with a 403.
- **Technician:** Can view the map and shuttle, and perform load/unload. The backend rejects access to `/users/` and `/dashboard/` with a 403.
- Role restrictions are enforced server-side, and the frontend hides UI elements based on the JWT user payload.

## Validation & Failure Scenarios
- **Concurrent Loads:** The backend uses `transaction.atomic()` and `select_for_update()` on the target location. This prevents two technicians from loading a pallet into the same spot simultaneously (safe on Postgres).
- **Load Validation:** Rejects occupied destinations, invalid locations, A1 as a destination, duplicate pallet numbers, and duplicate barcodes.
- **Unload Validation:** Rejects empty locations and A1.
- **Self-Lockout:** Admins cannot deactivate their own accounts (enforced server-side).

## Trade-offs & Deferred Work
- **Polling vs WebSockets:** The brief allows polling. We poll every 3 seconds for the map and 5 seconds for the dashboard. This is simpler and more resilient than WebSockets for a free-tier deployment, though slightly less real-time.
- **No Tray Clear Operation:** A1 is never "cleared" because the brief states it is transient and has no separate clear operation.
- **Optimistic UI:** The map does not use optimistic UI. It waits for the API to respond and the next poll (or explicit re-fetch) to update, preventing state desync.