# Marriage Management System — Sana Thesis Project

Built in **Python** (standard library only — no `pip install` needed).

## How to run

```bash
python3 app.py
```

Then open http://localhost:8000

The database (`marriage.db`, SQLite) is created automatically on first run, with sample data.

## Docker (optional — not required)

The system does **not** need Docker. It runs with plain `python3 app.py`.

If you want to run it in Docker instead:

```bash
docker compose up --build
```

Then open http://localhost:8000

Or without Compose:

```bash
docker build -t marriage-management-system .
docker run -p 8000:8000 -v mms-data:/data marriage-management-system
```

The database is stored in a Docker volume (`mms-data`), so users and records survive a container rebuild.

## Login — demo vs real (the key point)

### 1. Demo login — for testing / thesis defence only

On the login page there is a yellow **"Demo login"** box:

> Login as Admin · Login as Registrar · Login as Couple

One click logs you in as that role, so you can switch roles fast and show each dashboard during a demo.

Turn it **off** for the real project in `app.py`:

```python
DEMO_MODE = False
```

When it is off, the demo box disappears completely.

### 2. Real login — the real project

A real user has **one account, one username + password, and one fixed role** stored in the database.

- There is **no role selector** on the real login form.
- The server looks up the role from the database after checking the password.
- The role **cannot be changed at login**.
- Only an Admin can create accounts and assign a role, at **Manage Users → Create a real user**.
- Passwords are stored hashed (PBKDF2 + salt), never in plain text.
- Every page checks the role **on the server**, not just by hiding menu links — e.g. a Couple visiting `/admin/users` gets "Not allowed".

### Real accounts (seeded for testing)

| Username | Password | Role | Can do |
|---|---|---|---|
| `admin` | `admin123` | Admin | Everything: manage users, all records, reports |
| `registrar` | `reg123` | Registrar | Verify / approve marriages, issue certificates, ceremonies |
| `couple1` | `couple123` | Couple | Apply for marriage, track own status |

**Change these passwords before real use** — they are only for the thesis demo. Create real users from Manage Users as Admin.

## What the system does

- **Dashboard** — different for Admin / Registrar / Couple, with counts and latest records
- **Marriage Records** — list, search by name, view detail
- **New Application** — Couple / Registrar / Admin can apply
- **Approve / Reject** — Registrar and Admin only; approving auto-issues a certificate number (e.g. `CERT-2026-001`)
- **Payments** — recorded per marriage
- **Manage Users** — Admin only; create accounts with a fixed role
- **Reports** — Admin / Registrar; counts by status, total payments

## Deploy live on Render

Yes — Python can go live on Render too, exactly like Node.js. See `DEPLOY_RENDER.md` for the full steps, and `render.yaml` for the one-click Blueprint setup.

Short version: push to GitHub → Render → New Web Service → Python, Build `pip install -r requirements.txt`, Start `python3 app.py`. Node.js is the same, with Root Directory `nodejs`, Build `npm install`, Start `node server.js`.

One warning: on Render's free plan the SQLite database resets when the service restarts — fine for a thesis demo, not for a permanent real system.

## Node.js version

Same system, rewritten in Node.js — see `nodejs/server.js` (no `npm install` needed, Node 22.5+).

```bash
cd nodejs
node server.js
```

Then open http://localhost:3000 — same logins, same demo / real login rules. Pick **one** version for the thesis, Python or Node.js, not both.

## Files

| File | What it is |
|---|---|
| `app.py` | The whole system in Python: web server, login, roles, database, pages |
| `nodejs/server.js` | The same system in Node.js |
| `requirements.txt` | Empty on purpose — Python standard library only |
| `marriage.db` | Created on first run (SQLite) — not included, safe to delete to reset |

## For the thesis write-up

Suggested wording for the login section:

> *The system implements role-based access control with three roles (Admin, Registrar, Couple). For demonstration, a demo login allows one-click role switching. In production, `DEMO_MODE` is disabled and authentication is username/password only; the role is bound to the account in the database at creation time by the Admin and is verified server-side on every request, so a user cannot escalate their role by changing the login form.*

## Reset the demo data

```bash
rm marriage.db
python3 app.py
```
