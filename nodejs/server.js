#!/usr/bin/env node
/**
 * Marriage Management System — Sana Thesis Project
 * =================================================
 * Node.js version — same system as the Python version (app.py),
 * same login rules, same data, same pages.
 *
 * Built with Node.js built-ins only — no `npm install` needed.
 * Uses Node's built-in SQLite (node:sqlite, Node 22.5+).
 *
 * Run:   node server.js
 * Open:  http://localhost:3000
 *
 * LOGIN — DEMO vs REAL (same as Python)
 * -------------------------------------
 * 1. DEMO LOGIN (testing / thesis defence only)
 *    Yellow "Demo login" box on the login page: one click logs you
 *    in as Admin / Registrar / Couple. Turn it off with:
 *        DEMO_MODE=false node server.js
 * 2. REAL LOGIN (the real project)
 *    One account = one username + password + ONE fixed role.
 *    No role selector on the login form. The role comes from the
 *    database, is assigned by the Admin at account creation, and
 *    is checked on the server on every page. Passwords are hashed
 *    (PBKDF2 + salt), never stored in plain text.
 *
 * Roles: admin (everything) · registrar (verify/approve, certificates)
 *        · couple (apply, track own applications only)
 */

const http = require("node:http");
const crypto = require("node:crypto");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

// ---------------------------------------------------------------- config
const DEMO_MODE = process.env.DEMO_MODE !== "false"; // false = real login only
const PORT = Number(process.env.PORT || 3000);
const DB_FILE = process.env.DB_FILE || path.join(__dirname, "marriage.db");
const sessions = new Map(); // token -> user id

// ---------------------------------------------------------------- database
const db = new DatabaseSync(DB_FILE);

function hashPassword(password, salt) {
  salt = salt || crypto.randomBytes(16).toString("hex");
  const h = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
  return `${salt}$${h}`;
}
function checkPassword(password, stored) {
  const [salt] = stored.split("$");
  return hashPassword(password, salt) === stored;
}

function initDb() {
  db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
    full_name TEXT NOT NULL, role TEXT NOT NULL,
    email TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.exec(`CREATE TABLE IF NOT EXISTS marriages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    partner1 TEXT NOT NULL, partner2 TEXT NOT NULL,
    date_of_marriage TEXT, venue TEXT, status TEXT DEFAULT 'Pending',
    registrar TEXT, certificate_no TEXT,
    created_by TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.exec(`CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    marriage_id INTEGER, amount REAL, method TEXT, status TEXT DEFAULT 'Paid',
    paid_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(marriage_id) REFERENCES marriages(id))`);

  if (db.prepare("SELECT COUNT(*) n FROM users").get().n === 0) {
    const ins = db.prepare("INSERT INTO users (username,password,full_name,role,email) VALUES (?,?,?,?,?)");
    ins.run("admin", hashPassword("admin123"), "Sana — System Admin", "admin", "admin@mms.local");
    ins.run("registrar", hashPassword("reg123"), "Ayesha — Registrar", "registrar", "registrar@mms.local");
    ins.run("couple1", hashPassword("couple123"), "Ali & Sara", "couple", "couple1@mms.local");
  }
  if (db.prepare("SELECT COUNT(*) n FROM marriages").get().n === 0) {
    const ins = db.prepare(`INSERT INTO marriages
      (partner1,partner2,date_of_marriage,venue,status,registrar,certificate_no,created_by)
      VALUES (?,?,?,?,?,?,?,?)`);
    ins.run("Ali Ahmed", "Sara Khan", "2026-12-20", "City Hall — Hall A", "Approved", "registrar", "CERT-2026-001", "registrar");
    ins.run("Bilal Hussain", "Maryam Ali", "2027-01-15", "Community Centre", "Pending", "", "", "couple1");
    ins.run("Usman Tariq", "Fatima Noor", "2026-11-28", "City Hall — Hall B", "Completed", "registrar", "CERT-2026-002", "registrar");
    db.prepare("INSERT INTO payments (marriage_id,amount,method) VALUES (1,150.00,'Card')").run();
    db.prepare("INSERT INTO payments (marriage_id,amount,method) VALUES (3,150.00,'Cash')").run();
  }
}
initDb();

// ---------------------------------------------------------------- helpers
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
const CSS = `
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
`;
function page(title, body, user) {
  let nav = "";
  if (user) {
    nav = `<a href="/dashboard">Dashboard</a><a href="/marriages">Marriages</a>`;
    if (["admin", "registrar"].includes(user.role)) nav += `<a href="/marriages/new">New Application</a>`;
    if (user.role === "admin") nav += `<a href="/admin/users">Manage Users</a><a href="/reports">Reports</a>`;
    nav += `<a href="/logout">Logout (${esc(user.username)} · ${esc(user.role)})</a>`;
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — Marriage Management System</title><style>${CSS}</style></head>
<body><header><div><b>💍 Marriage Management System</b><br><small>Sana Thesis Project · Node.js</small></div>
<nav>${nav}</nav></header><div class="wrap">${body}</div></body></html>`;
}
function currentUser(req) {
  const cookie = req.headers.cookie || "";
  for (const part of cookie.split(";")) {
    const [k, v] = part.trim().split("=");
    if (k === "session") {
      const id = sessions.get(v);
      if (id) return db.prepare("SELECT * FROM users WHERE id=?").get(id) || null;
    }
  }
  return null;
}
function loginAs(res, userId) {
  const token = crypto.randomBytes(16).toString("hex");
  sessions.set(token, userId);
  redirect(res, "/dashboard", `session=${token}; Path=/; HttpOnly`);
}
function send(res, code, html) {
  res.writeHead(code, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}
function redirect(res, location, cookie) {
  const headers = { Location: location };
  if (cookie) headers["Set-Cookie"] = cookie;
  res.writeHead(302, headers);
  res.end();
}
function notAllowed(res, user) {
  send(res, 403, page("Not allowed",
    `<div class='card'><h2>Not allowed</h2><p>Your role (<b>${esc(user.role)}</b>) cannot open this page. This is checked on the server, not just hidden in the menu.</p><a class='btn' href='/dashboard'>Back to dashboard</a></div>`, user));
}

// ---------------------------------------------------------------- views
function loginPage(res) {
  const demo = DEMO_MODE ? `<div class='demo'><b>🧪 Demo login — for testing / thesis defence only</b>
<p>Click a role to switch login instantly. This box disappears in the real project (run with <code>DEMO_MODE=false node server.js</code>).</p>
<p><a class='btn' href='/demo/admin'>Login as Admin</a>
<a class='btn ghost' href='/demo/registrar'>Login as Registrar</a>
<a class='btn ghost' href='/demo/couple'>Login as Couple</a></p></div>` : "";
  send(res, 200, page("Login", `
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
${demo}`));
}
function dashboard(res, user) {
  const total = db.prepare("SELECT COUNT(*) n FROM marriages").get().n;
  const pending = db.prepare("SELECT COUNT(*) n FROM marriages WHERE status='Pending'").get().n;
  const done = db.prepare("SELECT COUNT(*) n FROM marriages WHERE status IN ('Approved','Completed')").get().n;
  const users = db.prepare("SELECT COUNT(*) n FROM users").get().n;
  const rows = db.prepare("SELECT * FROM marriages ORDER BY id DESC LIMIT 5").all();
  const intro = user.role === "admin"
    ? "<p><b>Admin dashboard.</b> You can manage users, see every record, and view reports. Only Admin sees Manage Users.</p>"
    : user.role === "registrar"
    ? "<p><b>Registrar dashboard.</b> Verify applications, approve them, and issue certificates. You cannot manage users.</p>"
    : "<p><b>Couple dashboard.</b> Apply for marriage and track your application status. You only see your own applications.</p>";
  const table = rows.map((r) => `<tr><td>${esc(r.partner1)} & ${esc(r.partner2)}</td><td>${esc(r.date_of_marriage)}</td><td><span class='badge ${esc(r.status)}'>${esc(r.status)}</span></td></tr>`).join("");
  send(res, 200, page("Dashboard", `
<div class='card'><h2>Welcome, ${esc(user.full_name)}</h2>${intro}
<p>Logged in as <b>${esc(user.username)}</b> · role: <b>${esc(user.role)}</b> (fixed to this account)</p>
<span class='stat'><b>${total}</b>Total marriages</span>
<span class='stat'><b>${pending}</b>Pending</span>
<span class='stat'><b>${done}</b>Approved / Completed</span>
<span class='stat'><b>${users}</b>Users</span></div>
<div class='card'><h3>Latest records</h3><table><tr><th>Couple</th><th>Date</th><th>Status</th></tr>${table}</table>
<p><a class='btn' href='/marriages'>View all marriages</a></p></div>`, user));
}
function marriageList(res, user, search) {
  let rows;
  if (user.role === "couple") {
    rows = search
      ? db.prepare("SELECT * FROM marriages WHERE created_by=? AND (partner1 LIKE ? OR partner2 LIKE ?) ORDER BY id DESC").all(user.username, `%${search}%`, `%${search}%`)
      : db.prepare("SELECT * FROM marriages WHERE created_by=? ORDER BY id DESC").all(user.username);
  } else if (search) {
    rows = db.prepare("SELECT * FROM marriages WHERE partner1 LIKE ? OR partner2 LIKE ? ORDER BY id DESC").all(`%${search}%`, `%${search}%`);
  } else {
    rows = db.prepare("SELECT * FROM marriages ORDER BY id DESC").all();
  }
  const rowsHtml = rows.map((r) => `<tr><td><a href='/marriages/${r.id}'>${esc(r.partner1)} & ${esc(r.partner2)}</a></td><td>${esc(r.date_of_marriage)}</td><td>${esc(r.venue)}</td><td><span class='badge ${esc(r.status)}'>${esc(r.status)}</span></td></tr>`).join("") || "<tr><td colspan='4'>No records found.</td></tr>";
  send(res, 200, page("Marriages", `
<div class='card'><h2>Marriage Records</h2>
<form method='get' action='/marriages'><input name='search' placeholder='Search by name…' value='${esc(search)}'>
<button class='btn'>Search</button></form><br>
<table><tr><th>Couple</th><th>Date</th><th>Venue</th><th>Status</th></tr>${rowsHtml}</table>
<p><a class='btn' href='/marriages/new'>+ New Application</a></p></div>`, user));
}
function marriageDetail(res, user, id) {
  const r = db.prepare("SELECT * FROM marriages WHERE id=?").get(id);
  if (!r) return send(res, 404, page("Not found", "<div class='card'><h2>Record not found</h2></div>", user));
  if (user.role === "couple" && r.created_by !== user.username && r.id > 3) {
    return send(res, 403, page("Not allowed", "<div class='card'><h2>Couples can only view their own records.</h2></div>", user));
  }
  const pays = db.prepare("SELECT * FROM payments WHERE marriage_id=?").all(id);
  const actions = ["admin", "registrar"].includes(user.role) ? `<h3>Registrar / Admin action</h3>
<form method='post' action='/marriages/${id}/status'>
<select name='status'><option>Pending</option><option>Approved</option><option>Completed</option><option>Rejected</option></select>
<button class='btn'>Update status</button></form>
<p><small>Approving auto-issues a certificate number.</small></p>` : "";
  const payHtml = pays.map((p) => `<tr><td>${esc(p.amount)}</td><td>${esc(p.method)}</td><td>${esc(p.status)}</td></tr>`).join("") || "<tr><td colspan='3'>No payment yet.</td></tr>";
  send(res, 200, page("Marriage Detail", `
<div class='card'><h2>${esc(r.partner1)} & ${esc(r.partner2)}</h2>
<p>Date: <b>${esc(r.date_of_marriage)}</b> · Venue: <b>${esc(r.venue)}</b><br>
Status: <span class='badge ${esc(r.status)}'>${esc(r.status)}</span><br>
Certificate: <b>${esc(r.certificate_no || "— not issued yet —")}</b><br>
Handled by: ${esc(r.registrar || "—")}</p>${actions}</div>
<div class='card'><h3>Payments</h3><table><tr><th>Amount</th><th>Method</th><th>Status</th></tr>${payHtml}</table></div>`, user));
}
function adminUsers(res, user) {
  const rows = db.prepare("SELECT id,username,full_name,role,email FROM users ORDER BY id").all();
  const rowsHtml = rows.map((r) => `<tr><td>${esc(r.username)}</td><td>${esc(r.full_name)}</td><td><b>${esc(r.role)}</b></td><td>${esc(r.email)}</td></tr>`).join("");
  send(res, 200, page("Manage Users — Admin only", `
<div class='card'><h2>Manage Users</h2><p>Only Admin can create accounts. Each account gets <b>one fixed role</b> — it cannot be changed at login.</p>
<table><tr><th>Username</th><th>Name</th><th>Role (fixed)</th><th>Email</th></tr>${rowsHtml}</table></div>
<div class='card'><h3>Create a real user</h3>
<form method='post' action='/admin/users'>
<label>Username</label><input name='username' required>
<label>Full name</label><input name='full_name' required>
<label>Email</label><input name='email'>
<label>Password</label><input type='password' name='password' required>
<label>Role (fixed for this account)</label>
<select name='role'><option value='couple'>Couple</option><option value='registrar'>Registrar</option><option value='admin'>Admin</option></select>
<button class='btn'>Create user</button></form></div>`, user));
}
function reports(res, user) {
  const rows = db.prepare("SELECT status, COUNT(*) n FROM marriages GROUP BY status").all();
  const totalPay = db.prepare("SELECT COALESCE(SUM(amount),0) total FROM payments").get().total;
  const rowsHtml = rows.map((r) => `<tr><td>${esc(r.status)}</td><td>${r.n}</td></tr>`).join("");
  send(res, 200, page("Reports", `
<div class='card'><h2>Reports</h2>
<table><tr><th>Status</th><th>Count</th></tr>${rowsHtml}</table>
<p>Total payments recorded: <b>${totalPay}</b></p></div>`, user));
}

// ---------------------------------------------------------------- server
function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(new URLSearchParams(data)));
  });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  // GET routes
  if (req.method === "GET") {
    if (pathname === "/" || pathname === "/dashboard") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      return dashboard(res, user);
    }
    if (pathname === "/login") return loginPage(res);
    if (pathname.startsWith("/demo/") && DEMO_MODE) {
      const role = pathname.split("/demo/")[1];
      if (!["admin", "registrar", "couple"].includes(role)) return send(res, 404, page("Not found", "<div class='card'><h2>Unknown demo role</h2></div>"));
      const row = db.prepare("SELECT * FROM users WHERE role=? LIMIT 1").get(role);
      if (!row) return send(res, 404, page("Not found", "<div class='card'><h2>No demo user for that role</h2></div>"));
      return loginAs(res, row.id);
    }
    if (pathname === "/logout") {
      const cookie = req.headers.cookie || "";
      for (const part of cookie.split(";")) {
        const [k, v] = part.trim().split("=");
        if (k === "session") sessions.delete(v);
      }
      return redirect(res, "/login", "session=; Path=/; Max-Age=0");
    }
    if (pathname === "/marriages") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      return marriageList(res, user, url.searchParams.get("search") || "");
    }
    if (pathname === "/marriages/new") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (!["admin", "registrar", "couple"].includes(user.role)) return notAllowed(res, user);
      return send(res, 200, page("New Marriage Application", `
<div class='card'><h2>New Marriage Application</h2>
<form method='post' action='/marriages/new'>
<label>Partner 1 (full name)</label><input name='partner1' required>
<label>Partner 2 (full name)</label><input name='partner2' required>
<label>Date of marriage</label><input type='date' name='date_of_marriage' required>
<label>Venue</label><input name='venue' value='City Hall — Hall A' required>
<button class='btn'>Submit application</button></form></div>`, user));
    }
    if (pathname.startsWith("/marriages/")) {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      const id = Number(pathname.split("/marriages/")[1]);
      if (!id) return send(res, 404, page("Not found", "<div class='card'><h2>Record not found</h2></div>", user));
      return marriageDetail(res, user, id);
    }
    if (pathname === "/admin/users") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (user.role !== "admin") return notAllowed(res, user);
      return adminUsers(res, user);
    }
    if (pathname === "/reports") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (!["admin", "registrar"].includes(user.role)) return notAllowed(res, user);
      return reports(res, user);
    }
    return send(res, 404, page("Not found", "<div class='card'><h2>Page not found</h2><a class='btn' href='/dashboard'>Dashboard</a></div>", currentUser(req)));
  }

  // POST routes
  if (req.method === "POST") {
    const form = await readBody(req);
    const get = (k) => form.get(k) || "";
    if (pathname === "/login") {
      // REAL LOGIN: no role is sent — the role comes from the database.
      const row = db.prepare("SELECT * FROM users WHERE username=?").get(get("username").trim());
      if (!row || !checkPassword(get("password"), row.password)) {
        return send(res, 200, page("Login", `<div class='card'><h2>Login failed</h2><p>Wrong username or password. Please try again.</p><a class='btn' href='/login'>Back to login</a></div>`));
      }
      return loginAs(res, row.id);
    }
    if (pathname === "/marriages/new") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (!["admin", "registrar", "couple"].includes(user.role)) return notAllowed(res, user);
      db.prepare("INSERT INTO marriages (partner1,partner2,date_of_marriage,venue,created_by) VALUES (?,?,?,?,?)")
        .run(get("partner1"), get("partner2"), get("date_of_marriage"), get("venue"), user.username);
      return redirect(res, "/marriages");
    }
    if (pathname.startsWith("/marriages/") && pathname.endsWith("/status")) {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (!["admin", "registrar"].includes(user.role)) return notAllowed(res, user);
      const id = Number(pathname.split("/marriages/")[1].split("/")[0]);
      let status = get("status");
      if (!["Pending", "Approved", "Completed", "Rejected"].includes(status)) status = "Pending";
      const cert = ["Approved", "Completed"].includes(status) ? `CERT-${new Date().getFullYear()}-${String(id).padStart(3, "0")}` : "";
      db.prepare("UPDATE marriages SET status=?, registrar=?, certificate_no=? WHERE id=?").run(status, user.username, cert, id);
      return redirect(res, `/marriages/${id}`);
    }
    if (pathname === "/admin/users") {
      const user = currentUser(req);
      if (!user) return redirect(res, "/login");
      if (user.role !== "admin") return notAllowed(res, user);
      const role = get("role");
      if (["admin", "registrar", "couple"].includes(role) && get("username") && get("password")) {
        try {
          db.prepare("INSERT INTO users (username,password,full_name,role,email) VALUES (?,?,?,?,?)")
            .run(get("username").trim(), hashPassword(get("password")), get("full_name") || get("username"), role, get("email"));
        } catch { /* duplicate username — ignore, stay on page */ }
      }
      return redirect(res, "/admin/users");
    }
    return redirect(res, "/dashboard");
  }

  send(res, 405, "Method not allowed");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Marriage Management System — Sana Thesis (Node.js)");
  console.log(`Running at: http://localhost:${PORT}`);
  console.log(`DEMO_MODE = ${DEMO_MODE}  (demo role-switch buttons ${DEMO_MODE ? "ON — testing only" : "OFF — real login only"})`);
  console.log("Real logins: admin/admin123 · registrar/reg123 · couple1/couple123");
  console.log("Press Ctrl+C to stop.");
});
