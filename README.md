# CampusPulse 🎓⚡
> **Smart Campus Issue and Resource Tracker** — MCA Final Year Project

CampusPulse is a comprehensive web application built using the **MERN** stack (MongoDB, Express, React, Node.js) to improve accountability and tracking for campus complaints and equipment issues.

---

## 🚀 Key Highlights & Architectural Pillars
1. **Automated SLA Escalation Engine**: Issues are tracked against configurable Service Level Agreements (Critical 24h, High 48h, Medium 72h, Low 120h). An hourly background cron automatically escalates overdue issues to warden/HOD/admin with email and in-app alerts.
2. **Equipment QR Code Management**: Admins can generate downloadable QR codes for lab systems, projectors, and hostel amenities. Students scan codes to launch pre-filled complaint forms instantly.
3. **Role-Based Campus Access**: Dedicated student, staff, and admin workspaces protect access to campus reporting and operations.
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
│   ├── models/                 # 5 Core Mongoose Models
│   │   ├── User.js             # RBAC roles: student, staff, admin
│   │   ├── Complaint.js        # SLA due, timeline audit, ratings
│   │   ├── Equipment.js        # QR reference & serial numbers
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
The main administrator account is created automatically on backend startup if it does not
already exist. Configure `MAIN_ADMIN_EMAIL` and `MAIN_ADMIN_PASSWORD` in `server/.env` before
the first start; existing administrator credentials are never replaced. Student accounts are
created through public registration. `npm run seed` is optional, creates development demo
accounts/data only, and does not need to be rerun after a backend restart.
`SLA_ESCALATION_INTERVAL_HOURS` controls the minimum interval between escalation levels, and
`EXPOSE_RESET_TOKEN=true` is intended only for local development. The client can set
`VITE_API_ORIGIN` when uploaded image URLs are served by a separate API origin.

To use optional development demo accounts, run the seed once and enter their credentials
manually. The client does not bundle demo passwords. Use the registration page for student
accounts.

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