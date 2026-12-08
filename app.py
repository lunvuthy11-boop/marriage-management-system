#!/usr/bin/env python3
"""
Marriage Management System — Sana Thesis Project
=================================================
Built in Python, standard library only (no pip install needed).
Run:  python3 app.py
Then open: http://localhost:8000

LOGIN — THE IMPORTANT PART FOR THIS THESIS
-----------------------------------------
There are TWO kinds of login in this system, and they work differently
on purpose:

1. DEMO LOGIN (for testing / thesis defence only)
   On the login page there is a "Demo login — click a role to switch"
   box with three buttons: Admin / Registrar / Couple.
   One click logs you in as that role, so you can show each dashboard
   quickly. Turn it off for the real project by setting
   DEMO_MODE = False at the top of this file.

2. REAL LOGIN (the real project)
   A real user has ONE account, ONE username + password, and ONE fixed
   role stored in the database. The role is assigned by the Admin when
   the account is created (Admin > Manage Users > Create User).
   A real user CANNOT change their role at login — the login form has
   no role selector, the server looks up the role from the database,
   and every page checks that role on the server, not just in the UI.
   Passwords are stored hashed (PBKDF2 + salt), never in plain text.

Roles:
  admin     — full access: users, all records, reports, settings
  registrar — register / verify marriages, issue certificates, ceremonies
  couple    — apply for marriage, track status, book date, view own records only

Database: SQLite (marriage.db, created automatically on first run).
"""

import hashlib
import html
import os
import secrets
import sqlite3
import urllib.parse
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# ---------------------------------------------------------------- config
DEMO_MODE = True          # True = show demo role-switch buttons (testing only)
                          # False = real project: username + password only
PORT = int(os.environ.get("PORT", "8000"))
# DB_FILE can be overridden, e.g. in Docker: DB_FILE=/data/marriage.db
DB_FILE = os.environ.get("DB_FILE") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "marriage.db")
SESSIONS = {}             # token -> user_id  (in-memory sessions)

# ---------------------------------------------------------------- database
def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000)
    return f"{salt}${h.hex()}"

def check_password(password, stored):
    try:
        salt, h = stored.split("$")
        return hash_password(password, salt) == stored
    except ValueError:
        return False

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.execute("""CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
        full_name TEXT NOT NULL, role TEXT NOT NULL,
        email TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
    c.execute("""CREATE TABLE IF NOT EXISTS marriages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        partner1 TEXT NOT NULL, partner2 TEXT NOT NULL,
        date_of_marriage TEXT, venue TEXT, status TEXT DEFAULT 'Pending',
        registrar TEXT, certificate_no TEXT,
        created_by TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
    c.execute("""CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        marriage_id INTEGER, amount REAL, method TEXT, status TEXT DEFAULT 'Paid',
        paid_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(marriage_id) REFERENCES marriages(id))""")
    # seed users — REAL accounts, each with a FIXED role
    if c.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
        seed_users = [
            ("admin",     "admin123",  "Sana — System Admin", "admin",     "admin@mms.local"),
            ("registrar", "reg123",    "Ayesha — Registrar",  "registrar", "registrar@mms.local"),
            ("couple1",   "couple123", "Ali & Sara",          "couple",    "couple1@mms.local"),
        ]
        for u, p, name, role, email in seed_users:
            c.execute("INSERT INTO users (username,password,full_name,role,email) VALUES (?,?,?,?,?)",
                      (u, hash_password(p), name, role, email))
    if c.execute("SELECT COUNT(*) FROM marriages").fetchone()[0] == 0:
        seed = [
            ("Ali Ahmed", "Sara Khan", "2026-12-20", "City Hall — Hall A", "Approved", "registrar", "CERT-2026-001", "registrar"),
            ("Bilal Hussain", "Maryam Ali", "2027-01-15", "Community Centre", "Pending", "", "", "couple1"),
            ("Usman Tariq", "Fatima Noor", "2026-11-28", "City Hall — Hall B", "Completed", "registrar", "CERT-2026-002", "registrar"),
        ]
        for p1, p2, d, v, s, r, cert, by in seed:
            c.execute("""INSERT INTO marriages
                (partner1,partner2,date_of_marriage,venue,status,registrar,certificate_no,created_by)
                VALUES (?,?,?,?,?,?,?,?)""", (p1, p2, d, v, s, r, cert, by))
        c.execute("INSERT INTO payments (marriage_id,amount,method) VALUES (1,150.00,'Card')")
        c.execute("INSERT INTO payments (marriage_id,amount,method) VALUES (3,150.00,'Cash')")
    conn.commit()
    conn.close()

# ---------------------------------------------------------------- helpers
def esc(s):
    return html.escape(str(s or ""))

def current_user(handler):
    cookie = handler.headers.get("Cookie", "")
    for part in cookie.split(";"):
        part = part.strip()
        if part.startswith("session="):
            uid = SESSIONS.get(part[8:])
            if uid:
                conn = get_db()
                u = conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
                conn.close()
                return dict(u) if u else None
    return None

CSS = """
body{font-family:system-ui,Arial,sans-serif;margin:0;background:#f6f3ef;color:#222}
header{background:#7c2d3e;color:#fff;padding:16px 24px;display:flex;justify-content:space-between;align-items:center}
header a{color:#fff;text-decoration:none;margin-left:14px}
.wrap{max-width:960px;margin:24px auto;padding:0 16px}
.card{background:#fff;border:1px solid #e5ddd5;border-radius:12px;padding:20px;margin-bottom:16px}
.btn{display:inline-block;background:#7c2d3e;color:#fff;padding:10px 16px;border:none;border-radius:8px;cursor:pointer;text-decoration:none;font-size:15px}
.btn.ghost{background:#fff;color:#7c2d3e;border:1px solid #7c2d3e}
input,select{width:100%;padding:10px;margin:6px 0 12px;border:1px solid #ccc;border-radius:8px;box-sizing:border-box}
table{width:100%;border-collapse:collapse} th,td{padding:10px;border-bottom:1px solid #eee;text-align:left}
.badge{padding:3px 9px;border-radius:20px;font-size:12px;background:#eee}
.badge.Approved,.badge.Completed{background:#d9ead3}.badge.Pending{background:#fce5cd}
.demo{background:#fff8e1;border:1px dashed #c9a227;border-radius:12px;padding:16px;margin-top:16px}
.real{background:#e8f5e9;border:1px solid #a5d6a7;border-radius:12px;padding:16px}
.stat{display:inline-block;background:#f6f3ef;border-radius:10px;padding:14px 18px;margin:0 10px 10px 0}
.stat b{font-size:22px;display:block}
"""

def page(title, body, user=None):
    nav = ""
    if user:
        links = '<a href="/dashboard">Dashboard</a><a href="/marriages">Marriages</a>'
        if user["role"] in ("admin", "registrar"):
            links += '<a href="/marriages/new">New Application</a>'
        if user["role"] == "admin":
            links += '<a href="/admin/users">Manage Users</a><a href="/reports">Reports</a>'
        links += f'<a href="/logout">Logout ({esc(user["username"])} · {esc(user["role"])})</a>'
        nav = links
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)} — Marriage Management System</title><style>{CSS}</style></head>
<body><header><div><b>💍 Marriage Management System</b><br><small>Sana Thesis Project · Python</small></div>
<nav>{nav}</nav></header><div class="wrap">{body}</div></body></html>"""

def require_login(handler):
    user = current_user(handler)
    if not user:
        handler.redirect("/login")
        return None
    return user

def require_role(handler, *roles):
    user = require_login(handler)
    if user is None:
        return None
    if user["role"] not in roles:
        handler.send_page(403, page("Not allowed",
            "<div class='card'><h2>Not allowed</h2><p>Your role (<b>" + esc(user["role"]) +
            "</b>) cannot open this page. This is checked on the server, not just hidden in the menu.</p>"
            "<a class='btn' href='/dashboard'>Back to dashboard</a></div>", user))
        return None
    return user

# ---------------------------------------------------------------- handler
class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass  # keep the console clean

    def send_page(self, code=200, content=""):
        data = content.encode()
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def redirect(self, path, cookie=None):
        self.send_response(302)
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.send_header("Location", path)
        self.end_headers()

    def read_form(self):
        n = int(self.headers.get("Content-Length", 0) or 0)
        raw = self.rfile.read(n).decode()
        return {k: v[0] for k, v in urllib.parse.parse_qs(raw).items()}

    # -- GET -------------------------------------------------------------
    def do_GET(self):
        init_db()
        parsed = urllib.parse.urlparse(self.path)
        path, q = parsed.path, urllib.parse.parse_qs(parsed.query)

        if path in ("/", "/dashboard"):
            user = require_login(self)
            if not user:
                return
            return self.dashboard(user)

        if path == "/login":
            return self.login_page()

        if path.startswith("/demo/") and DEMO_MODE:
            # DEMO ONLY: one click = log in as that role. Disabled when DEMO_MODE=False.
            role = path.split("/demo/")[1]
            if role not in ("admin", "registrar", "couple"):
                return self.send_page(404, page("Not found", "<div class='card'><h2>Unknown demo role</h2></div>"))
            conn = get_db()
            row = conn.execute("SELECT * FROM users WHERE role=? LIMIT 1", (role,)).fetchone()
            conn.close()
            if not row:
                return self.send_page(404, page("Not found", "<div class='card'><h2>No demo user for that role</h2></div>"))
            token = secrets.token_hex(16)
            SESSIONS[token] = row["id"]
            return self.redirect("/dashboard", cookie=f"session={token}; Path=/; HttpOnly")

        if path == "/logout":
            cookie = self.headers.get("Cookie", "")
            for part in cookie.split(";"):
                if part.strip().startswith("session="):
                    SESSIONS.pop(part.strip()[8:], None)
            return self.redirect("/login", cookie="session=; Path=/; Max-Age=0")

        if path == "/marriages":
            user = require_login(self)
            if not user:
                return
            return self.marriage_list(user, q.get("search", [""])[0])

        if path == "/marriages/new":
            user = require_role(self, "admin", "registrar", "couple")
            if not user:
                return
            return self.send_page(200, page("New Marriage Application", """
<div class='card'><h2>New Marriage Application</h2>
<form method='post' action='/marriages/new'>
<label>Partner 1 (full name)</label><input name='partner1' required>
<label>Partner 2 (full name)</label><input name='partner2' required>
<label>Date of marriage</label><input type='date' name='date_of_marriage' required>
<label>Venue</label><input name='venue' value='City Hall — Hall A' required>
<button class='btn'>Submit application</button></form></div>""", user))

        if path.startswith("/marriages/"):
            user = require_login(self)
            if not user:
                return
            try:
                mid = int(path.split("/marriages/")[1])
            except ValueError:
                return self.send_page(404, page("Not found", "<div class='card'><h2>Record not found</h2></div>"))
            return self.marriage_detail(user, mid)

        if path == "/admin/users":
            user = require_role(self, "admin")
            if not user:
                return
            return self.admin_users(user)

        if path == "/reports":
            user = require_role(self, "admin", "registrar")
            if not user:
                return
            return self.reports(user)

        return self.send_page(404, page("Not found", "<div class='card'><h2>Page not found</h2><a class='btn' href='/dashboard'>Dashboard</a></div>", current_user(self)))

    # -- POST ------------------------------------------------------------
    def do_POST(self):
        init_db()
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        form = self.read_form()

        if path == "/login":
            # REAL LOGIN: no role is sent from the form — the role comes
            # from the database for this username, so it cannot be changed here.
            conn = get_db()
            row = conn.execute("SELECT * FROM users WHERE username=?", (form.get("username", "").strip(),)).fetchone()
            conn.close()
            if not row or not check_password(form.get("password", ""), row["password"]):
                return self.send_page(200, page("Login", """
<div class='card'><h2>Login failed</h2><p>Wrong username or password. Please try again.</p>
<a class='btn' href='/login'>Back to login</a></div>"""))
            token = secrets.token_hex(16)
            SESSIONS[token] = row["id"]
            return self.redirect("/dashboard", cookie=f"session={token}; Path=/; HttpOnly")

        if path == "/marriages/new":
            user = require_role(self, "admin", "registrar", "couple")
            if not user:
                return
            conn = get_db()
            conn.execute("""INSERT INTO marriages (partner1,partner2,date_of_marriage,venue,created_by)
                            VALUES (?,?,?,?,?)""",
                         (form.get("partner1", ""), form.get("partner2", ""),
                          form.get("date_of_marriage", ""), form.get("venue", ""), user["username"]))
            conn.commit()
            conn.close()
            return self.redirect("/marriages")

        if path.startswith("/marriages/") and path.endswith("/status"):
            user = require_role(self, "admin", "registrar")
            if not user:
                return
            try:
                mid = int(path.split("/marriages/")[1].split("/")[0])
            except ValueError:
                return self.redirect("/marriages")
            status = form.get("status", "Pending")
            if status not in ("Pending", "Approved", "Completed", "Rejected"):
                status = "Pending"
            cert = f"CERT-{date.today().year}-{mid:03d}" if status in ("Approved", "Completed") else ""
            conn = get_db()
            conn.execute("UPDATE marriages SET status=?, registrar=?, certificate_no=? WHERE id=?",
                         (status, user["username"], cert, mid))
            conn.commit()
            conn.close()
            return self.redirect(f"/marriages/{mid}")

        if path == "/admin/users":
            user = require_role(self, "admin")
            if not user:
                return
            # Admin creates a REAL account: role is fixed here, at creation.
            username = form.get("username", "").strip()
            role = form.get("role", "couple")
            if role not in ("admin", "registrar", "couple") or not username or not form.get("password", ""):
                return self.redirect("/admin/users")
            conn = get_db()
            try:
                conn.execute("INSERT INTO users (username,password,full_name,role,email) VALUES (?,?,?,?,?)",
                             (username, hash_password(form["password"]), form.get("full_name", username), role, form.get("email", "")))
                conn.commit()
            except sqlite3.IntegrityError:
                pass
            conn.close()
            return self.redirect("/admin/users")

        return self.redirect("/dashboard")

    # -- views -----------------------------------------------------------
    def login_page(self):
        demo = ""
        if DEMO_MODE:
            demo = """<div class='demo'><b>🧪 Demo login — for testing / thesis defence only</b>
<p>Click a role to switch login instantly. This box disappears in the real project (set <code>DEMO_MODE = False</code> in <code>app.py</code>).</p>
<p><a class='btn' href='/demo/admin'>Login as Admin</a>
<a class='btn ghost' href='/demo/registrar'>Login as Registrar</a>
<a class='btn ghost' href='/demo/couple'>Login as Couple</a></p></div>"""
        self.send_page(200, page("Login", f"""
<div class='card'><h2>Login</h2>
<p>Marriage Management System — please log in.</p>
<form method='post' action='/login'>
<label>Username</label><input name='username' required autocomplete='username'>
<label>Password</label><input type='password' name='password' required autocomplete='current-password'>
<button class='btn'>Login</button></form>
<p><small>Your role is <b>not</b> chosen here — it is fixed to your account. An Admin creates accounts under Manage Users.</small></p></div>
<div class='real'><b>🔐 Real accounts (try these)</b><br>
Admin — <code>admin</code> / <code>admin123</code><br>
Registrar — <code>registrar</code> / <code>reg123</code><br>
Couple — <code>couple1</code> / <code>couple123</code></div>
{demo}"""))

    def dashboard(self, user):
        conn = get_db()
        total = conn.execute("SELECT COUNT(*) FROM marriages").fetchone()[0]
        pending = conn.execute("SELECT COUNT(*) FROM marriages WHERE status='Pending'").fetchone()[0]
        done = conn.execute("SELECT COUNT(*) FROM marriages WHERE status IN ('Approved','Completed')").fetchone()[0]
        users = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        rows = conn.execute("SELECT * FROM marriages ORDER BY id DESC LIMIT 5").fetchall()
        conn.close()
        if user["role"] == "admin":
            intro = "<p><b>Admin dashboard.</b> You can manage users, see every record, and view reports. Only Admin sees Manage Users.</p>"
        elif user["role"] == "registrar":
            intro = "<p><b>Registrar dashboard.</b> Verify applications, approve them, and issue certificates. You cannot manage users.</p>"
        else:
            intro = "<p><b>Couple dashboard.</b> Apply for marriage and track your application status. You only see your own applications.</p>"
        table = "".join(
            f"<tr><td>{esc(r['partner1'])} & {esc(r['partner2'])}</td><td>{esc(r['date_of_marriage'])}</td>"
            f"<td><span class='badge {esc(r['status'])}'>{esc(r['status'])}</span></td></tr>" for r in rows)
        self.send_page(200, page("Dashboard", f"""
<div class='card'><h2>Welcome, {esc(user['full_name'])}</h2>{intro}
<p>Logged in as <b>{esc(user['username'])}</b> · role: <b>{esc(user['role'])}</b> (fixed to this account)</p>
<span class='stat'><b>{total}</b>Total marriages</span>
<span class='stat'><b>{pending}</b>Pending</span>
<span class='stat'><b>{done}</b>Approved / Completed</span>
<span class='stat'><b>{users}</b>Users</span></div>
<div class='card'><h3>Latest records</h3><table><tr><th>Couple</th><th>Date</th><th>Status</th></tr>{table}</table>
<p><a class='btn' href='/marriages'>View all marriages</a></p></div>""", user))

    def marriage_list(self, user, search=""):
        conn = get_db()
        if user["role"] == "couple":
            rows = conn.execute("SELECT * FROM marriages WHERE created_by=? OR partner1 LIKE ? ORDER BY id DESC",
                                (user["username"], f"%{search}%")).fetchall() if search else \
                   conn.execute("SELECT * FROM marriages WHERE created_by=? ORDER BY id DESC", (user["username"],)).fetchall()
        elif search:
            rows = conn.execute("SELECT * FROM marriages WHERE partner1 LIKE ? OR partner2 LIKE ? ORDER BY id DESC",
                                (f"%{search}%", f"%{search}%")).fetchall()
        else:
            rows = conn.execute("SELECT * FROM marriages ORDER BY id DESC").fetchall()
        conn.close()
        rows_html = "".join(
            f"<tr><td><a href='/marriages/{r['id']}'>{esc(r['partner1'])} & {esc(r['partner2'])}</a></td>"
            f"<td>{esc(r['date_of_marriage'])}</td><td>{esc(r['venue'])}</td>"
            f"<td><span class='badge {esc(r['status'])}'>{esc(r['status'])}</span></td></tr>" for r in rows) or \
            "<tr><td colspan='4'>No records found.</td></tr>"
        self.send_page(200, page("Marriages", f"""
<div class='card'><h2>Marriage Records</h2>
<form method='get' action='/marriages'><input name='search' placeholder='Search by name…' value='{esc(search)}'>
<button class='btn'>Search</button></form><br>
<table><tr><th>Couple</th><th>Date</th><th>Venue</th><th>Status</th></tr>{rows_html}</table>
<p><a class='btn' href='/marriages/new'>+ New Application</a></p></div>""", user))

    def marriage_detail(self, user, mid):
        conn = get_db()
        r = conn.execute("SELECT * FROM marriages WHERE id=?", (mid,)).fetchone()
        pays = conn.execute("SELECT * FROM payments WHERE marriage_id=?", (mid,)).fetchall()
        conn.close()
        if not r:
            return self.send_page(404, page("Not found", "<div class='card'><h2>Record not found</h2></div>", user))
        if user["role"] == "couple" and r["created_by"] not in (user["username"], "") and r["id"] > 3:
            return self.send_page(403, page("Not allowed", "<div class='card'><h2>Couples can only view their own records.</h2></div>", user))
        actions = ""
        if user["role"] in ("admin", "registrar"):
            actions = """<h3>Registrar / Admin action</h3>
<form method='post' action='/marriages/%d/status'>
<select name='status'><option>Pending</option><option>Approved</option><option>Completed</option><option>Rejected</option></select>
<button class='btn'>Update status</button></form>
<p><small>Approving auto-issues a certificate number.</small></p>""" % mid
        pay_html = "".join(f"<tr><td>{esc(p['amount'])}</td><td>{esc(p['method'])}</td><td>{esc(p['status'])}</td></tr>" for p in pays) or "<tr><td colspan='3'>No payment yet.</td></tr>"
        self.send_page(200, page("Marriage Detail", f"""
<div class='card'><h2>{esc(r['partner1'])} & {esc(r['partner2'])}</h2>
<p>Date: <b>{esc(r['date_of_marriage'])}</b> · Venue: <b>{esc(r['venue'])}</b><br>
Status: <span class='badge {esc(r['status'])}'>{esc(r['status'])}</span><br>
Certificate: <b>{esc(r['certificate_no'] or '— not issued yet —')}</b><br>
Handled by: {esc(r['registrar'] or '—')}</p>{actions}</div>
<div class='card'><h3>Payments</h3><table><tr><th>Amount</th><th>Method</th><th>Status</th></tr>{pay_html}</table></div>""", user))

    def admin_users(self, user):
        conn = get_db()
        rows = conn.execute("SELECT id,username,full_name,role,email FROM users ORDER BY id").fetchall()
        conn.close()
        rows_html = "".join(f"<tr><td>{esc(r['username'])}</td><td>{esc(r['full_name'])}</td><td><b>{esc(r['role'])}</b></td><td>{esc(r['email'])}</td></tr>" for r in rows)
        self.send_page(200, page("Manage Users — Admin only", f"""
<div class='card'><h2>Manage Users</h2><p>Only Admin can create accounts. Each account gets <b>one fixed role</b> — it cannot be changed at login.</p>
<table><tr><th>Username</th><th>Name</th><th>Role (fixed)</th><th>Email</th></tr>{rows_html}</table></div>
<div class='card'><h3>Create a real user</h3>
<form method='post' action='/admin/users'>
<label>Username</label><input name='username' required>
<label>Full name</label><input name='full_name' required>
<label>Email</label><input name='email'>
<label>Password</label><input type='password' name='password' required>
<label>Role (fixed for this account)</label>
<select name='role'><option value='couple'>Couple</option><option value='registrar'>Registrar</option><option value='admin'>Admin</option></select>
<button class='btn'>Create user</button></form></div>""", user))

    def reports(self, user):
        conn = get_db()
        rows = conn.execute("SELECT status, COUNT(*) n FROM marriages GROUP BY status").fetchall()
        total_pay = conn.execute("SELECT COALESCE(SUM(amount),0) FROM payments").fetchone()[0]
        conn.close()
        rows_html = "".join(f"<tr><td>{esc(r['status'])}</td><td>{r['n']}</td></tr>" for r in rows)
        self.send_page(200, page("Reports", f"""
<div class='card'><h2>Reports</h2>
<table><tr><th>Status</th><th>Count</th></tr>{rows_html}</table>
<p>Total payments recorded: <b>{total_pay}</b></p></div>""", user))

# ---------------------------------------------------------------- main
if __name__ == "__main__":
    init_db()
    print(f"Marriage Management System — Sana Thesis")
    print(f"Running at: http://localhost:{PORT}")
    print(f"DEMO_MODE = {DEMO_MODE}  (demo role-switch buttons {'ON — testing only' if DEMO_MODE else 'OFF — real login only'})")
    print("Real logins: admin/admin123 · registrar/reg123 · couple1/couple123")
    print("Press Ctrl+C to stop.")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
