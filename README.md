# ✚ CarePlus Hospitals — Full-Stack Hospital Website

> **Final-Year Major Project** | Multi-speciality Hospital with AI Chatbot, Appointment Booking & Video Consultation

---

## 🚀 Quick Start

```bash
# 1. Clone / navigate to project folder
cd careplus-hospital

# 2. Install dependencies (one time)
npm install

# 3. Set up environment
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY (optional — chatbot falls back automatically without it)

# 4. Start the server
npm start

# 5. Open in browser
# Main site:   http://localhost:3000
# Admin panel: http://localhost:3000/admin  (password: set in your .env file)
```

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        BROWSER (Frontend)                        │
│  HTML / CSS / Vanilla JS  ·  No frameworks                       │
│  public/index.html · public/css/style.css · public/js/app.js     │
└───────────────────────┬──────────────────────────────────────────┘
                        │ HTTP / REST (fetch API)
┌───────────────────────▼──────────────────────────────────────────┐
│                    Node.js + Express (Backend)                    │
│  server.js                                                        │
│  ├── routes/api.js      → departments, doctors, slots, bookings   │
│  ├── routes/chat.js     → Gemini AI + rule-based fallback         │
│  └── routes/admin.js    → admin panel API (password protected)    │
└──────────┬──────────────────────────────┬────────────────────────┘
           │                              │
┌──────────▼──────────┐       ┌──────────▼─────────────────────────┐
│  SQLite Database     │       │  External Services (optional/free) │
│  db/careplus.db      │       │  • Google Gemini 1.5 Flash API     │
│  • departments       │       │    (falls back if key missing)     │
│  • doctors           │       │  • Jitsi Meet (meet.jit.si)        │
│  • appointments      │       │    Free WebRTC video calls         │
└──────────────────────┘       └────────────────────────────────────┘
```

---

## ✅ Feature Checklist

| Feature | Status |
|---|---|
| Home page with hero, stats, quick links | ✅ Working |
| About section with mission/vision | ✅ Working |
| Centres of Excellence (6 specialities) with tabs | ✅ Working |
| CoE detail view: treatments, doctors, FAQs | ✅ Working |
| Mega-menu navigation | ✅ Working |
| Infrastructure section (8 facilities) | ✅ Working |
| Why Choose Us (6 reasons + testimonials) | ✅ Working |
| Doctors: search by name/speciality, filter by dept | ✅ Working |
| Contact section with map link | ✅ Working |
| Footer with all links | ✅ Working |
| **Appointment booking (4-step)** | ✅ Working |
| Slot availability (blocked if booked) | ✅ Working |
| Double-booking prevention | ✅ Working |
| SQLite persistence | ✅ Working |
| Booking confirmation ticket | ✅ Working |
| Printable ticket | ✅ Working |
| Lookup by ID + phone | ✅ Working |
| Cancel appointment | ✅ Working |
| **Admin panel** (password login) | ✅ Working |
| Admin: list all appointments + filters | ✅ Working |
| Admin: status update (complete/cancel) | ✅ Working |
| Admin: summary counts | ✅ Working |
| Admin: doctor view with video links | ✅ Working |
| **Jitsi video consultation** | ✅ Working |
| Camera/mic check before joining | ✅ Working |
| Jitsi embed iframe | ✅ Working |
| Patient link + doctor link generated | ✅ Working |
| **AI Chatbot (Gemini)** | ✅ Working |
| Gemini API (key in .env, never in frontend) | ✅ Working |
| Automatic rule-based fallback if no key | ✅ Working |
| Symptom → department suggestion | ✅ Working |
| Emergency detection → call 108 | ✅ Working |
| Dark mode / Light mode toggle | ✅ Working |
| Fully responsive (mobile) | ✅ Working |
| Accessible (ARIA labels, keyboard nav) | ✅ Working |
| No secrets in frontend code | ✅ Working |

---

## 📁 Project Files

```
careplus-hospital/
├── server.js                  ← Express app entry point
├── package.json               ← Dependencies & scripts
├── .env                       ← Your secrets (not committed)
├── .env.example               ← Template for setup
├── README.md                  ← This file
│
├── db/
│   └── database.js            ← SQLite setup + seed data
│
├── routes/
│   ├── api.js                 ← REST API (depts, doctors, slots, appointments)
│   ├── chat.js                ← Gemini AI chatbot + rule-based fallback
│   └── admin.js               ← Admin panel API (password protected)
│
└── public/                    ← Static files served by Express
    ├── index.html             ← Main single-page website
    ├── css/
    │   └── style.css          ← All styles (light/dark, responsive)
    ├── js/
    │   ├── data.js            ← Shared frontend data (infra, why, testimonials, FAQs)
    │   └── app.js             ← All frontend logic
    └── pages/
        ├── admin.html         ← Admin panel
        └── confirmation.html  ← Booking confirmation page
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key | No (chatbot falls back) |
| `ADMIN_PASSWORD` | Admin panel password | Yes (default: set in your .env file) |
| `PORT` | Server port | No (default: 3000) |

Get a free Gemini API key at: https://aistudio.google.com/app/apikey

---

## 🎓 Viva Explanation (How Each Part Works)

### 1. Backend (Node.js + Express)
`server.js` starts an HTTP server. All API requests (`/api/*`) go to route handlers in `/routes/`. Express serves the static HTML/CSS/JS files from `/public/`. There are no HTML templates — the frontend fetches data from the API and builds the UI dynamically.

### 2. Database (SQLite + better-sqlite3)
`db/database.js` creates a file-based SQLite database (`careplus.db`) on first run and seeds it with 6 departments and 12 doctors. `better-sqlite3` is synchronous and needs no connection management — perfect for demos. Appointments are stored with status ('confirmed'/'cancelled'/'completed') and a unique booking ID.

### 3. Appointment Booking
When the user books:
1. Frontend POSTs to `/api/appointments`
2. Backend checks if the slot is already taken (conflict query)
3. If clear, inserts and returns the booking with a unique ID (`CP12345`)
4. If it's a video booking, a Jitsi room name is generated and stored
5. The frontend shows a confirmation ticket the user can print

### 4. Admin Panel (`/admin`)
A separate HTML page that prompts for a password. All admin API calls send the password as a header (`x-admin-password`). The backend checks it against the `.env` value. The admin can filter, view, update statuses, and see per-doctor schedules with video room links.

### 5. Jitsi Video Consultation
No backend involvement beyond generating the room name. The frontend loads `https://meet.jit.si/<roomName>` in an `<iframe>`. The room name is derived from the booking ID, ensuring each appointment has its own private room. Both patient and doctor open the same URL — Jitsi handles WebRTC peer-to-peer connection.

### 6. AI Chatbot (Gemini)
The frontend sends the user's message to `/api/chat` (backend). The backend:
1. Checks for `GEMINI_API_KEY` in `.env`
2. If present, calls Gemini 1.5 Flash with hospital context (departments, doctors, timings) and returns the AI response
3. If the key is missing or the API fails → automatically uses the rule-based fallback (keyword matching)
4. The API key NEVER reaches the browser

---

## 🛡️ Security Notes
- Gemini API key is in `.env` only, never in any frontend file
- Admin password is verified server-side
- Input validation on all booking fields
- Parameterised SQLite queries (no SQL injection)

---

## 📞 Demo Credentials
- **Admin password**: `set in your .env file` (change in `.env`)
- **Emergency (fictional)**: 040-4000-0000
- This is an **academic project** — not for real medical use
