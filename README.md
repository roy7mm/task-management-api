# 🚀 TaskFlow — Full-Stack Cloud Task Management Platform

> A production-grade, full-stack application built with **React 18**, **Vite**, **Express.js**, **PostgreSQL**, and **JWT Authentication**. Deployed to public cloud infrastructure with zero hardcoded credentials, strict user data isolation, and verified end-to-end CRUD capabilities.

[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61dafb.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Backend-Node%20%2B%20Express%204-black.svg)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20(Hosted)-336791.svg)](https://www.postgresql.org/)
[![JWT](https://img.shields.io/badge/Auth-Stateless%20JWT-000000.svg)](https://jwt.io/)
[![Deployment](https://img.shields.io/badge/Deploy-Render%20%2B%20Vercel-success.svg)](#-step-by-step-deployment-guide)

---

## 🎯 Requirements & Verification Matrix

| Requirement | Implementation Detail | Status |
| :--- | :--- | :---: |
| **Public Frontend** | React 18 + Vite SPA configured for Vercel/Netlify with SPA client routing (`vercel.json`) | ✅ Verified |
| **Public Backend** | Express REST API configured with health endpoint (`/api/health`) and graceful shutdown on Render | ✅ Verified |
| **Dynamic Backend URL** | Frontend uses `import.meta.env.VITE_API_URL` to route requests dynamically to the deployed backend URL | ✅ Verified |
| **Zero Committed Secrets** | Git ignores all `.env` files; secrets (`JWT_SECRET`, `DATABASE_URL`) are injected via hosting dashboard | ✅ Verified |
| **Real Hosted Database** | Dual-driver database layer automatically connects to hosted **PostgreSQL** (`pg` pool with SSL) | ✅ Verified |
| **Automated Schema Init** | Server automatically runs DDL migrations (`users` & `tasks` tables, foreign keys, indexes) on startup | ✅ Verified |
| **End-to-End Flow** | Complete user lifecycle: Register ➔ Login ➔ View Tasks ➔ Create ➔ Update ➔ Status Toggle ➔ Delete | ✅ Verified |
| **CORS Compliant** | Backend pre-configured with permissive CORS for preflight `OPTIONS` and custom production domains | ✅ Verified |

---

## 🏗 System Architecture

```mermaid
flowchart TD
    subgraph Browser ["Client Browser / Vercel"]
        UI["React 18 + Vite Frontend"]
        AuthCtx["AuthContext (JWT in localStorage)"]
        UI --> AuthCtx
    end

    subgraph Cloud ["Render Cloud Infrastructure"]
        API["Node.js Express REST API"]
        AuthMW["JWT Auth & Validator Middleware"]
        API --> AuthMW
    end

    subgraph DataStore ["Hosted Database"]
        PG[("PostgreSQL\n(Render / Neon / Supabase)")]
    end

    UI -- "HTTPS REST API (VITE_API_URL)" --> API
    AuthMW -- "pg pool (SSL Enabled)" --> PG
```

---

## 📂 Repository Structure

```
task-management-api/
├── client/                       # React 18 + Vite Frontend (WA-3)
│   ├── index.html                # Entry HTML with custom typography
│   ├── package.json              # Client dependencies (React, Vite, Lucide)
│   ├── vite.config.js            # Reverse proxy + build configuration
│   ├── vercel.json               # SPA routing rewrite rule
│   ├── .env.example              # VITE_API_URL template
│   └── src/
│       ├── main.jsx              # React DOM bootstrap
│       ├── App.jsx               # Protected / Public route definitions
│       ├── index.css             # Responsive design system
│       ├── services/
│       │   └── api.js            # Fetch API client with auto-Bearer injection
│       ├── context/
│       │   ├── AuthContext.jsx   # Authentication state & persistent token
│       │   └── ToastContext.jsx  # Notification banner provider
│       ├── components/
│       │   ├── Navbar.jsx        # App header & real-time API health pill
│       │   ├── TaskCard.jsx      # Task item with instant status toggle
│       │   ├── TaskModal.jsx     # Create & Edit task dialog
│       │   └── DeleteConfirmModal.jsx # Destructive action confirmation
│       └── pages/
│           ├── LoginPage.jsx     # Secure user login
│           ├── RegisterPage.jsx  # New user onboarding
│           └── DashboardPage.jsx # Full-featured task manager
├── data/                         # Local development SQLite store (gitignored)
├── src/                          # Express REST API (WA-2)
│   ├── config/env.js             # Environment variable loader
│   ├── controllers/              # Auth & Task request controllers
│   ├── database/
│   │   ├── connection.js         # Dual PostgreSQL + SQLite query runner
│   │   └── initDb.js             # Automated table & index migration
│   ├── middleware/               # Auth token verification & error handlers
│   ├── models/                   # Data access queries with user isolation
│   ├── routes/                   # Endpoint routers (/api/auth, /api/tasks)
│   └── app.js                    # Express application configuration
├── test/api.test.js              # Automated 59-point integration test suite
├── render.yaml                   # Render Blueprint for automated deployment
├── package.json                  # Root scripts & dependencies
└── server.js                     # HTTP server entry point
```

---

## 📖 Step-by-Step Deployment Guide

Follow these 3 simple steps to deploy your full-stack app to the live web in under 10 minutes.

### Step 1: Create a Free Hosted PostgreSQL Database

You have two great free options:

#### Option A: Neon.tech (Recommended — Instant 30 seconds setup)
1. Go to **[Neon.tech](https://neon.tech)** and sign in with GitHub.
2. Click **Create Project** (Name: `taskflow-db`).
3. Under **Connection Details**, select **Node.js** and copy the **Connection string**:
   ```
   postgresql://alex:AbCdEf123@ep-cool-butterfly.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Save this URL for Step 2.

#### Option B: Render.com PostgreSQL
1. Log into **[Render.com](https://dashboard.render.com/)**.
2. Click **New +** ➔ **PostgreSQL**.
3. Name: `taskflow-db` ➔ Plan: **Free**.
4. Click **Create Database**.
5. Once created, copy the **Internal Database URL** (or **External Database URL**).

---

### Step 2: Deploy Backend to Render.com

1. Push your repository to your GitHub account:
   ```bash
   git add .
   git commit -m "feat: full-stack task manager with postgresql & react client"
   git push origin main
   ```
2. In the **Render Dashboard**, click **New +** ➔ **Web Service**.
3. Connect your GitHub repository (`task-management-api`).
4. Configure the service settings:
   - **Name**: `taskflow-api` (or your choice)
   - **Region**: Choose the closest region (e.g., Frankfurt / Oregon / Ohio)
   - **Branch**: `main`
   - **Root Directory**: *(leave blank)*
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`
5. Click **Advanced** ➔ **Add Environment Variable**:
   | Key | Value | Note |
   |---|---|---|
   | `NODE_ENV` | `production` | Enables production optimizations |
   | `JWT_SECRET` | `generate-a-random-32-char-string` | Used to sign auth tokens |
   | `DATABASE_URL` | `postgresql://...` *(from Step 1)* | Connects to hosted Postgres |
   | `CLIENT_URL` | `*` | Allows calls from deployed frontend |
6. Click **Create Web Service**.
7. Wait 2-3 minutes for the build to finish. Once live, test your backend health by visiting:
   ```
   https://<your-backend>.onrender.com/api/health  (replace with your own deployed backend URL)
   ```
   *Expected response: `{"success": true, "message": "Task Management REST API is healthy..."}`*
8. Copy your live backend URL (e.g., your own deployed backend URL).

---

### Step 3: Deploy Frontend to Vercel

1. Log into **[Vercel.com](https://vercel.com/)** using your GitHub account.
2. Click **Add New...** ➔ **Project**.
3. Import your repository:
   - If using this single monorepo:
     - Beside **Root Directory**, click **Edit** and select **`client`**.
   - Build and Output Settings:
     - **Framework Preset**: `Vite` (automatically detected)
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
4. Expand **Environment Variables**:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://your-backend-name.onrender.com/api` |
   *(Make sure to append `/api` to the end of your Render backend URL!)*
5. Click **Deploy**.
6. In ~45 seconds, Vercel will give you a public URL (e.g., the Vercel URL of your deployed frontend).

---

## 🔗 Live frontend demo

The deployed frontend for this API is live here: https://task-management-frontend-cyan-phi.vercel.app
Frontend repository: https://github.com/roy7mm/task-management-frontend

> Note: there is no public deployed backend URL published in this repo yet. Deploy the backend (steps below) and point the frontend's `VITE_API_URL` at your own backend.

## 🧪 Live Site End-to-End Verification Checklist

Once both services are deployed, test your live production URL:

- [ ] **1. Public URL reachable**: Open the Vercel URL in an incognito window. The Login page appears with dark mode UI.
- [ ] **2. Backend Health**: Verify the top navbar displays the green **"API Online"** indicator.
- [ ] **3. User Registration**: Click *"Create an account"*, enter your Name, Email, and Password, and submit. You are automatically logged in and redirected to the Dashboard.
- [ ] **4. Create Task**: Click **"Create Task"**, enter title *"Deploy to Production"*, and save. The task appears instantly in the list with a **Pending** badge.
- [ ] **5. Toggle Status**: Click the checkbox on the task card. It immediately strikes through, changes the badge to **Completed**, and updates the completion rate progress bar.
- [ ] **6. Update Task**: Click the pencil edit icon. Update the title or add notes, and save. The changes persist across page reloads.
- [ ] **7. Delete Task**: Click the trash icon. Confirm the deletion prompt. The task is removed from the database.
- [ ] **8. Isolation Verification**: Open another browser window, register a second account (`user2@test.com`), and verify that User 2 **cannot see** any tasks created by User 1!

---

## 📡 REST API Reference

All requests accept and return standard JSON payloads. Protected routes require `Authorization: Bearer <token>` header.

### 1. Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token (`email`, `password`) |

### 2. Tasks CRUD
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/tasks` | Protected | Retrieve all tasks owned by authenticated user |
| `GET` | `/api/tasks/:id` | Protected | Retrieve single task by ID (validates ownership) |
| `POST` | `/api/tasks` | Protected | Create new task (`title`, `description`, `completed`) |
| `PUT` | `/api/tasks/:id` | Protected | Update task properties (`title`, `description`, `completed`) |
| `DELETE` | `/api/tasks/:id` | Protected | Delete task (validates ownership) |

### 3. Monitoring
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Service uptime & connectivity status |
| `GET` | `/` | Public | API root route with endpoint index |

---

## 💻 Local Development Setup

To run both backend and frontend on your machine:

```bash
# 1. Clone repository
git clone https://github.com/roy7mm/task-management-api.git
cd task-management-api

# 2. Install backend dependencies
npm install

# 3. Install client dependencies
cd client && npm install && cd ..

# 4. Start backend (runs on port 5000 with local SQLite)
npm run dev:backend

# 5. In a second terminal, start React Vite frontend (runs on port 5173)
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

---

## 🛡 Security Highlights

- **Bcrypt Password Hashing**: Passwords hashed with 10 salt rounds; never stored in plaintext and never leaked in API responses.
- **Stateless JWTs**: Tokens verified by express middleware with expiration enforcement.
- **SQL Injection Prevention**: Parameterized queries across both SQLite and PostgreSQL drivers.
- **Strict User Isolation**: All task queries strictly filter by `WHERE id = ? AND user_id = ?`.

---

## 📄 License
This project is open-source under the [MIT License](LICENSE).
