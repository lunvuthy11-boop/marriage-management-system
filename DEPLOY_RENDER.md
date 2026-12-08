# Deploy to Render — make the project live

Yes — **both** versions can go live on Render, not just Node.js.
Python works on Render exactly the same way.

## What you need first

1. A GitHub account (free)
2. A Render account (free) — sign up at https://render.com with GitHub
3. This project pushed to a GitHub repo

Push the code (from the project folder):

```bash
git init
git add .
git commit -m "Marriage Management System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/marriage-management-system.git
git push -u origin main
```

## Option A — Blueprint (easiest, both versions at once)

1. Render dashboard → **New + → Blueprint**
2. Pick your GitHub repo
3. Render reads `render.yaml` and creates two services:
   - `marriage-management-python`
   - `marriage-management-nodejs`
4. Wait for the build — each gets a live URL like:
   - `https://marriage-management-python.onrender.com`
   - `https://marriage-management-nodejs.onrender.com`

Delete the one you don't want in the Render dashboard, so only your chosen version is live.

## Option B — One Web Service by hand

### Python version

1. Render → **New + → Web Service** → pick your repo
2. Settings:
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `python3 app.py`
   - **Root Directory:** leave blank (project root)
3. Environment variables (optional):
   - `DEMO_MODE` = `true` for the defence, `false` for the real project
4. Create Web Service → open the live URL Render gives you

### Node.js version

1. Render → **New + → Web Service** → pick your repo
2. Settings:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Root Directory:** `nodejs`
3. Environment variables (optional):
   - `DEMO_MODE` = `true` for the defence, `false` for the real project
4. Create Web Service → open the live URL Render gives you

## Why it works without extra code

Both versions were already made Render-ready:

- They read the port from Render's `PORT` environment variable
- They listen on `0.0.0.0` (not just `localhost`), which Render requires
- Python needs no packages; Node.js needs no packages

## Important — the database on Render free plan

Both versions use SQLite (`marriage.db`). On Render's **free** plan the
filesystem is temporary, so:

- ✅ The site works live, logins work, you can demo it
- ⚠️ Users and marriage records you add **will reset** when Render restarts or redeploys the service
- The seeded demo accounts (`admin` / `admin123`, etc.) come back on every fresh start, because the database is re-seeded automatically

That is fine for a thesis demo. For a real, permanent system you would
need a Render Disk (paid) or switch the database to Render Postgres.

## After it is live

Open the live URL and log in with the same accounts:

- Admin — `admin` / `admin123`
- Registrar — `registrar` / `reg123`
- Couple — `couple1` / `couple123`

Or use the yellow Demo login box to switch roles in one click.
