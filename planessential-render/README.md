# PlanEssential Render Test Systems

Two live test links from one Node.js codebase:

- **Client System** (`APP_MODE=client`): public website before register/login, email registration, Telegram/Google/phone-email local demo sign-in, create event, guests, per-guest invitation links/QR tickets, RSVP, expenses, wedding gifts, Scan QR paste fallback, template editor basics, guest packs and paid templates.
- **Admin System** (`APP_MODE=admin`): admin login, dashboard, clients, events, guests/expenses/gifts/template views, requests/payments approval, templates, guest-pack pricing, and settings.

Both systems are Khmer-first with EN/ខ្មែរ toggle and soft pink theme. No npm dependencies are required; the server uses Node.js built-ins only.

## Local run

Client:

```bash
APP_MODE=client PORT=3000 node server.js
```

Open http://localhost:3000

Admin:

```bash
APP_MODE=admin PORT=3001 node server.js
```

Open http://localhost:3001

Admin demo login:

- Click **Demo Admin**, or
- Email: `admin@planessential.local`
- Password: `admin123`

## Render Blueprint deployment

1. Push this folder to a GitHub repository.
2. In Render, choose **New +** → **Blueprint**.
3. Connect the GitHub repository.
4. Render reads `render.yaml` and creates two free web services:
   - `planessential-client`
   - `planessential-admin`
5. Deploy both services and send the two Render links to the team for testing.

Render provides `PORT` automatically. The app listens on `process.env.PORT || 3000` and `0.0.0.0`.

## Important test limitations

- Data is stored **in memory** for team testing and resets when a service restarts or redeploys.
- Client and Admin are separate services with separate data stores; they do **not live-sync** yet.
- Google/Telegram entry is local demo entry, not verified OAuth.
- Email registration shows a demo confirmation code in the UI; no real email is sent.
- Guest-pack/template buying creates pending Admin-approval requests; no live ABA/Wing/KHQR/card checkout is connected.
- QR tickets are generated QR-like demo codes with per-guest links/codes; Scan QR supports paste/type fallback.
