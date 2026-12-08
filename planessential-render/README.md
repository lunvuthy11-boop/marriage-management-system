# PlanEssential Render Test Systems

Two live test links from one Node.js codebase:

- **Client System** (`APP_MODE=client`): public website before register/login, email registration, Telegram/Google/phone-email local demo sign-in, create event, guests, per-guest invitation links/QR tickets, RSVP, expenses, wedding gifts, Scan QR paste fallback, template editor basics, guest packs and paid templates.
- **Admin System** (`APP_MODE=admin`): admin login, dashboard, clients, events, guests/expenses/gifts/template views, requests/payments approval, templates, guest-pack pricing, and settings.

Both systems are Khmer-first with EN/ខ្មែរ toggle and soft pink theme.

## Database

Both services share one PostgreSQL database through `DATABASE_URL`, so client registrations, events, guests, RSVPs, expenses, gifts, requests, templates, packs, settings, sessions, and demo confirmation codes persist across restarts/redeploys and are visible to Admin where the data model connects them.

For team testing, the app stores the shared application state in one JSONB row:

```sql
app_state (
  id TEXT PRIMARY KEY,
  state JSONB NOT NULL,
  version BIGINT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
)
```

The table is created automatically. Demo data is seeded only when the `planessential` state row does not exist; existing database state is not overwritten on restart or redeploy. Each API request reloads the shared state inside a PostgreSQL transaction and locks the state row while handling the request, then saves successful mutations before responding.

If `DATABASE_URL` is not set, the app falls back to in-memory demo data for local testing and logs that clearly. If `DATABASE_URL` is set but PostgreSQL cannot be reached or initialized, startup fails clearly instead of silently falling back to volatile data.

## Local run

Install dependencies once:

```bash
npm install
```

Client without a database:

```bash
APP_MODE=client PORT=3000 npm start
```

Open http://localhost:3000

Admin without a database:

```bash
APP_MODE=admin PORT=3001 npm start
```

Open http://localhost:3001

To test shared persistence locally, set the same `DATABASE_URL` for both processes:

```bash
DATABASE_URL=postgres://user:password@localhost:5432/planessential APP_MODE=client PORT=3000 npm start
DATABASE_URL=postgres://user:password@localhost:5432/planessential APP_MODE=admin PORT=3001 npm start
```

Admin demo login:

- Click **Demo Admin**, or
- Email: `admin@planessential.local`
- Password: `admin123`

## Render deployment

### Manual services in the existing repository

The code currently lives under `planessential-render/` in the existing GitHub repository. For manually created Render services:

1. Create a Render Postgres database named `planessential-db` in the **same region** as both web services if you use its internal connection string.
2. Create two free Node web services from the repository and branch:
   - `planessential-client` with `APP_MODE=client`
   - `planessential-admin` with `APP_MODE=admin`
3. For both services set:
   - Root Directory: `planessential-render`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
   - `NODE_VERSION=20`
   - `DATABASE_URL` = the same Render Postgres internal connection string
4. Deploy both services and send the two Render links to the team for testing.

Render provides `PORT` automatically. The app listens on `process.env.PORT || 3000` and `0.0.0.0`.

### Blueprint file

`render.yaml` declares both web services and the free `planessential-db` PostgreSQL database, and injects `DATABASE_URL` into both services with `fromDatabase`.

This Blueprint is written for the current repository layout, where the app folder is `planessential-render/` inside a larger repo. That is why each service has:

```yaml
rootDir: planessential-render
```

When creating a Blueprint from the existing repository, set the Blueprint path to `planessential-render/render.yaml` if Render asks for a path. If this folder later becomes the root of its own repository, remove `rootDir: planessential-render` from both services or change it to `.`.

The Blueprint places both services and the database in `singapore` so the internal database connection string works. If manually created services are in another region, create the database in that same region or use the database external connection string.

## Important test limitations

- The JSONB `app_state` design is intentionally simple for team testing. It preserves the current features and shared Client/Admin state, but a production version should use structured tables, migrations, backups, and stronger account security.
- Render free PostgreSQL is for testing and may have plan/expiry limits; upgrade before relying on it for real customer data.
- Google/Telegram entry is local demo entry, not verified OAuth.
- Email registration shows a demo confirmation code in the UI; no real email is sent.
- Guest-pack/template buying creates pending Admin-approval requests; no live ABA/Wing/KHQR/card checkout is connected.
- QR tickets are generated QR-like demo codes with per-guest links/codes; Scan QR supports paste/type fallback.
