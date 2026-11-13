# CampusPulse 🎓⚡
> **Smart Campus Issue and Resource Tracker** — MCA Final Year Project

CampusPulse is a comprehensive, production-grade web application built using the **MERN** stack (MongoDB, Express, React, Node.js) to resolve the lack of accountability and tracking in campus complaints and facility reservations.

---

## 🚀 Key Highlights & Architectural Pillars
1. **Automated SLA Escalation Engine**: Issues are tracked against configurable Service Level Agreements (Critical 24h, High 48h, Medium 72h, Low 120h). An hourly background cron automatically escalates overdue issues to warden/HOD/admin with email and in-app alerts.
2. **Equipment QR Code Management**: Admins can generate downloadable QR codes for lab systems, projectors, and hostel amenities. Students scan codes to launch pre-filled complaint forms instantly.
3. **Double-Booking Free Facility Reservation**: Compound indexed slot-overlap prevention for labs, seminar halls, and equipment with multi-tier approval workflows.
4. **Campus Problem Hotspot Analytics & Heatmap**: Interactive Leaflet maps rendering issue density by building and room, with Recharts metrics and CSV exports.

---

## 🛠️ Tech Stack
- **Frontend**: React (Vite), React Router v6, Tailwind CSS, Axios, Recharts, Leaflet, html5-qrcode, react-hot-toast, Lucide React
- **Backend**: Node.js v24, Express.js 4.21, Mongoose 8.9
- **Database**: MongoDB (Atlas-ready, local fallback supported)
- **Security & Integrity**: Helmet, CORS, Express-Rate-Limit, Express-Mongo-Sanitize, BCrypt, Cookie-Parser, Zod validation
- **Testing**: Jest + Supertest

---

## 📂 Project Structure
```text
campuspulse/
├── client/                     # Frontend Single Page App (React + Vite)
│   ├── src/
│   │   ├── components/         # Navbar, Footer, UI Badges
│   │   ├── pages/              # LandingPage, Health & System Monitor
│   │   ├── services/           # Axios API instance with interceptors
│   │   ├── App.jsx             # React Router & Global Toast Provider
│   │   └── main.jsx
│   ├── tailwind.config.js      # Custom theme colors & SLA palette
│   └── vite.config.js          # Reverse proxy for /api -> localhost:5001
├── server/                     # Backend REST API
│   ├── config/
│   │   ├── db.js               # Robust Mongoose connection manager
│   │   └── env.js              # Environment parser & defaults
│   ├── models/                 # 7 Core Mongoose Models
│   │   ├── User.js             # RBAC roles: student, staff, admin
│   │   ├── Complaint.js        # SLA due, timeline audit, ratings
│   │   ├── Equipment.js        # QR reference & serial numbers
│   │   ├── Resource.js         # Labs, halls, capacity
│   │   ├── Booking.js          # Time-overlap index
│   │   ├── Notification.js     # System & real-time alerts
│   │   └── SLAConfig.js        # Configurable SLA thresholds
│   ├── middleware/
│   │   ├── errorHandler.js     # Centralized error handler
│   │   ├── notFound.js         # Standardized 404 handler
│   │   └── rateLimiter.js      # Anti-abuse API rate limiting
│   ├── routes/
│   │   ├── health.routes.js    # Detailed system & DB diagnostics
│   │   └── index.js            # /api/v1 router aggregation
│   ├── utils/
│   │   ├── apiResponse.js      # Standard { success, message, data }
│   │   ├── apiError.js         # Operational error subclass
│   │   └── asyncHandler.js     # Async controller wrapper
│   ├── tests/
│   │   └── health.test.js      # Jest + Supertest verification
│   └── server.js               # Express application entrypoint
├── .env.example                # Unified environment blueprint
└── package.json                # Monorepo dev commands (concurrently)
```

---

## 🏁 Quick Start

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (Tested on Node v24)
- **MongoDB**: Local MongoDB instance (`mongodb://127.0.0.1:27017/campuspulse`) or MongoDB Atlas URI

### 2. Environment Setup
The server reads configuration from `server/.env`. A pre-configured development `.env` is already created. For custom configurations, copy from `.env.example`:
```bash
cp .env.example server/.env
```
The main administrator account is created only by `npm run seed`; public registration rejects
the reserved admin address. Set `MAIN_ADMIN_EMAIL` for a different seeded address if needed.
`SLA_ESCALATION_INTERVAL_HOURS` controls the minimum interval between escalation levels, and
`EXPOSE_RESET_TOKEN=true` is intended only for local development. The client can set
`VITE_API_ORIGIN` when uploaded image URLs are served by a separate API origin.

### 3. Install Dependencies
```bash
# In the root directory:
npm run install:all # Or individually in server and client
```

### 4. Run the Project
To run both backend and frontend concurrently:
```bash
npm run dev
```
- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5001](http://localhost:5001)
- **Health Diagnostic**: [http://localhost:5001/api/v1/health](http://localhost:5001/api/v1/health)

### 5. Run Automated Tests
```bash
npm run test:server
```

---

## 📋 12-Week Roadmap Status

- [x] **Phase 1: Setup and DB Connection (W1)** — Monorepo scaffolding, Express security middleware, Mongoose 7 models, Health diagnostic API, React+Vite Tailwind client, Jest test suite.
- [x] **Phase 2: Auth + RBAC (W2)** — JWT access token + refresh token in httpOnly cookie, password hashing, role-based protection.
- [x] **Phase 3: Complaint Module + Photo Upload + Timeline (W3-4)** — Multer 5MB upload, category/priority validation, audit trail.
- [x] **Phase 4: Equipment + QR Flow (W5)** — QR generation, print view, QR scan to pre-filled form.
- [x] **Phase 5: SLA Cron + Escalation + Email Alerts (W6)** — Hourly node-cron, Nodemailer and in-app notifications.
- [ ] **Phase 6: Resource Booking with Overlap Prevention (W7-8)** — Conflict detection, calendar view, staff approvals.
- [x] **Phase 7: Notifications (W9)** — Protected notification API, polling bell, and notification history.
- [ ] **Phase 8: Analytics + Heatmap + CSV Export (W10-11)** — Leaflet problem hotspot map, Recharts, CSV reports.
- [x] **Phase 9: Tests, Seed Data, README & Deployment (W12)** — Integration tests, demo seed data, and documented API roadmap.
