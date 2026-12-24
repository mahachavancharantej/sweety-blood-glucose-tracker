# Sweety – Blood Glucose Tracker

A small app where a diabetes patient logs up to 4 blood glucose readings a day and views daily, month-to-date and previous-month reports.

**Stack:** Node.js + Express API · PostgreSQL (`pg`, plain SQL) · React (Vite) · JWT auth · bcrypt password hashing.

```
sweety/
├─ server/   Express API (src/routes, src/lib = pure logic, tests/)
├─ client/   React app (Vite)
├─ docker-compose.yml   PostgreSQL for local dev
└─ .env.example
```

## 1. Install
Requires Node 18+ (tested on 22) and PostgreSQL 14+ (or Docker).

```bash
cd server && npm install
cd ../client && npm install
```

## 2. Database
Option A – Docker: `docker compose up -d` (from the repo root).
Option B – local Postgres: `createdb sweety` and adjust `DATABASE_URL`.

```bash
cp .env.example server/.env      # then edit JWT_SECRET
cd server
npm run migrate                  # creates tables (safe to re-run)
npm run seed                     # demo user + ~45 days of readings
```
Demo login: **demo@sweety.app / Demo@1234**

## 3. Run
```bash
cd server && npm run dev         # API on http://localhost:4000
cd client && npm run dev         # UI  on http://localhost:5173 (proxies /api to the server)
```

## 4. Tests
```bash
cd server && npm test
```
Uses Node's built-in test runner (no DB needed). They cover every validation rule, report date ranges
(incl. January and leap-year February), and the highest/lowest/average/count maths.

## API
| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | returns `{ token, user }` |
| GET | `/api/auth/me` | current user |
| GET | `/api/readings?date=YYYY-MM-DD` | readings of one day |
| GET | `/api/readings?page=1&limit=20` | paginated history (bonus) |
| POST / PUT / DELETE | `/api/readings[/:id]` | body `{ date, slot, value }` |
| GET | `/api/reports?date=YYYY-MM-DD` | daily + month-to-date + previous month |

Slots: `morning`, `after_breakfast`, `after_lunch`, `after_dinner`.
Errors are `{ error: "message", field? }` with a 4xx status; the UI shows `error` as-is.

## Notes
**Assumptions**
- Validation lives in one pure function (`server/src/lib/validate.js`), used by both POST and PUT. The DB also enforces `UNIQUE(user_id, date, slot)` and `CHECK (value BETWEEN 40 AND 600)` as a safety net.
- Order of checks: required → whole number 40–600 → valid slot/date → not in future → max 4/day → duplicate slot. The 4/day check comes before the duplicate check, otherwise a full day would always say "already have a … reading" and the 4/day message could never appear.
- "Previous month" is the full calendar month before the *selected* date's month. "Month-to-date" is the 1st through the selected date.
- Average is rounded to 1 decimal; with zero readings the stats are `null` and the UI shows an empty state.
- "Today" is the server's local date when validating; the date picker uses the browser's. Fine for one timezone; see below.
- Dates are stored as Postgres `DATE` and passed around as `YYYY-MM-DD` strings to avoid timezone shifts.
- I used `bcryptjs` (same bcrypt algorithm, pure JS) to avoid native build problems on student machines; swapping to `bcrypt` is a one-line change.
- JWT is kept in `localStorage` for simplicity.
- Bonus done: pagination on `GET /readings`, and `docker-compose.yml` for PostgreSQL.

**With more time**
- Store a per-user timezone so "future date" is correct worldwide.
- API integration tests (supertest + a test database) and React Testing Library tests for the reading form.
- Rate-limit login, httpOnly-cookie auth, refresh tokens.
- Line chart of the month (Recharts), Redis caching of reports, doctor role.
- Show glucose ranges (low / in range / high) with colour; CSV export for doctor visits.

## Screenshots / recording
Add yours in `docs/` after running the app (login → add reading → trigger each error → reports).
