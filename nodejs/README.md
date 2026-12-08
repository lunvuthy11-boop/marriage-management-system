# Marriage Management System — Node.js version

Same system as the Python version (`../app.py`), rewritten in Node.js.
Same login rules, same roles, same pages, same sample data.

**No `npm install` needed** — Node.js built-ins only
(`node:http`, `node:sqlite`, `node:crypto`). Needs Node 22.5+.

## How to run

```bash
node server.js
# or: npm start
```

Then open http://localhost:3000

The database (`marriage.db`, SQLite) is created automatically on first run.

## Login — demo vs real

- **Demo login:** yellow box on the login page — click Admin / Registrar / Couple to switch role instantly. Testing / defence only. Turn it off with:
  ```bash
  DEMO_MODE=false node server.js
  ```
- **Real login:** username + password only, no role selector. The role is fixed to the account, assigned by the Admin at creation, and checked on the server on every page.

Real accounts: `admin` / `admin123` · `registrar` / `reg123` · `couple1` / `couple123`

## Python vs Node.js — which one to use?

Pick **one** for the thesis. They do the same thing:

| | Python | Node.js |
|---|---|---|
| File | `../app.py` | `server.js` (here) |
| Run | `python3 app.py` | `node server.js` |
| Port | 8000 | 3000 |
| Needs | Python 3 | Node 22.5+ |

Don't run both on the same port at the same time — change the port with `PORT=8001 node server.js` if needed.

## Reset the demo data

```bash
rm marriage.db
node server.js
```
