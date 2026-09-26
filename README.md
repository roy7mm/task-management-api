# Task Management REST API

A production-style, secure CRUD REST API for managing user tasks, built with **Node.js**, **Express.js**, **SQLite**, **JWT authentication**, and **bcryptjs**.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Architecture & Structure](#-project-architecture--structure)
- [Database Schema & Design](#-database-schema--design)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the Server](#running-the-server)
  - [Running Tests](#running-tests)
- [Authentication & Security](#-authentication--security)
  - [JWT Workflow](#jwt-workflow)
  - [Password Hashing](#password-hashing)
  - [User Isolation](#user-isolation)
- [API Endpoints Reference](#-api-endpoints-reference)
  - [Response Format Conventions](#response-format-conventions)
  - [HTTP Status Codes](#http-status-codes)
  - [1. Authentication Endpoints](#1-authentication-endpoints)
    - [POST /api/auth/register](#post-apiauthregister)
    - [POST /api/auth/login](#post-apiauthlogin)
  - [2. Protected Task Endpoints](#2-protected-task-endpoints)
    - [GET /api/tasks](#get-apitasks)
    - [GET /api/tasks/:id](#get-apitasksid)
    - [POST /api/tasks](#post-apitasks)
    - [PUT /api/tasks/:id](#put-apitasksid)
    - [DELETE /api/tasks/:id](#delete-apitasksid)
  - [3. System / Health Check](#3-system--health-check)
    - [GET /api/health](#get-apihealth)
- [Postman Setup & Testing](#-postman-setup--testing)
- [License](#-license)

---

## 🚀 Overview

The **Task Management REST API** provides user registration, login with JSON Web Tokens (JWT), and full CRUD operations on tasks. All task endpoints are protected by token authentication, and data is isolated so each user can only read, create, update, or delete their own tasks.

---

## ✨ Features

- **Robust Authentication**: Secure registration and login using JWT (JSON Web Tokens) and `bcryptjs` password hashing (salt rounds: 10).
- **Zero Password Exposure**: Passwords are never stored in plain text and are strictly omitted from all API responses.
- **Strict User Isolation**: Multi-tenant data integrity where tasks belong to the user who created them; access to other users' tasks is prohibited.
- **SQLite Database with Foreign Keys**: Automatic table and index creation on startup with `PRAGMA foreign_keys = ON;`.
- **Input Validation**: Request validation powered by `express-validator` with consistent 400 Bad Request error responses.
- **Standardized Response Format**: Every response returns a consistent JSON schema (`{ success, message, data/errors }`).
- **Comprehensive Test Suite**: Automated integration and security test suite testing 20+ test scenarios.
- **Postman Collection Included**: Complete Postman collection with automatic JWT token capture.

---

## 🛠 Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Node.js** | JavaScript runtime environment |
| **Express.js** | Fast, unopinionated web framework |
| **SQLite3** | Lightweight, file-based relational database engine |
| **bcryptjs** | Password hashing algorithm |
| **jsonwebtoken (JWT)** | Stateless bearer token authentication |
| **express-validator** | Request payload and URL parameter validation |
| **dotenv** | Environment variable management |
| **cors** | Cross-Origin Resource Sharing middleware |

---

## 📂 Project Architecture & Structure

```
task-management-api/
├── data/                         # SQLite database storage (git-ignored)
│   └── tasks.db
├── src/
│   ├── config/
│   │   └── env.js                # Environment configuration loader
│   ├── controllers/
│   │   ├── authController.js     # Auth logic (register, login)
│   │   └── taskController.js     # Task CRUD logic with user isolation
│   ├── database/
│   │   ├── connection.js         # SQLite connection & async promise helpers
│   │   └── initDb.js             # Automatic schema & index creation
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT Bearer authentication verification
│   │   ├── errorHandler.js       # Global 404 & 500 error handlers
│   │   └── validateMiddleware.js # express-validator error formatter
│   ├── models/
│   │   ├── taskModel.js          # Task database queries & type formatting
│   │   └── userModel.js          # User database queries
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── index.js              # Central route aggregator
│   │   └── taskRoutes.js         # /api/tasks protected routes
│   ├── validators/
│   │   ├── authValidator.js      # Register & login validation rules
│   │   └── taskValidator.js      # Task creation & update validation rules
│   └── app.js                    # Express app configuration & middlewares
├── test/
│   └── api.test.js               # Automated integration & security test suite
├── .env                          # Local environment variables (git-ignored)
├── .env.example                  # Template for environment configuration
├── .gitignore                    # Git ignore file (excludes secrets & db)
├── package.json                  # NPM dependencies & scripts
├── postman_collection.json       # Ready-to-import Postman collection
├── README.md                     # Complete project documentation
└── server.js                     # Application entry point
```

---

## 🗄 Database Schema & Design

SQLite database tables are created automatically on startup. Foreign key constraints are enforced with `PRAGMA foreign_keys = ON;`.

### Users Table (`users`)

| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique user identifier |
| `name` | `TEXT` | `NOT NULL` | User full name |
| `email` | `TEXT` | `NOT NULL UNIQUE` | Unique email address (lowercased) |
| `password` | `TEXT` | `NOT NULL` | bcrypt-hashed password string |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Account creation timestamp |

### Tasks Table (`tasks`)

| Field | Type | Modifiers | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique task identifier |
| `title` | `TEXT` | `NOT NULL` | Task title |
| `description` | `TEXT` | `NULL` | Optional task details |
| `completed` | `INTEGER` | `NOT NULL DEFAULT 0` | 0 for false, 1 for true (mapped to boolean in JSON) |
| `user_id` | `INTEGER` | `NOT NULL` | Foreign key referencing `users(id)` ON DELETE CASCADE |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Task creation timestamp |
| `updated_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Last updated timestamp |

---

## 🏁 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) (v8 or higher)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/task-management-api.git
   cd task-management-api
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port number the HTTP server listens on |
| `NODE_ENV` | No | `development` | Environment mode (`development`, `production`, `test`) |
| `JWT_SECRET` | **Yes** | — | Strong secret key for signing & verifying JWT tokens |
| `JWT_EXPIRES_IN`| No | `24h` | Token expiration duration (e.g., `1h`, `24h`, `7d`) |
| `DB_PATH` | No | `./data/tasks.db` | Path to SQLite database file |

> [!IMPORTANT]
> Always generate a secure, random string for `JWT_SECRET` in production environments. Never commit `.env` containing production secrets to GitHub.

### Running the Server

- **Start in production mode:**
  ```bash
  npm start
  ```

- **Start in development mode (with auto-reload):**
  ```bash
  npm run dev
  ```

Once started, the API will be accessible at: `http://localhost:5000/api`

### Running Tests

Execute the automated end-to-end integration and security test suite:
```bash
npm test
```

---

## 🔐 Authentication & Security

### JWT Workflow

1. User sends credentials to `POST /api/auth/login`.
2. The server verifies credentials against the stored bcrypt hash.
3. If valid, the server returns a signed JWT containing `{ id: user.id, email: user.email }`.
4. The client includes the token in the `Authorization` header for protected endpoints:
   ```http
   Authorization: Bearer <your_jwt_token>
   ```
5. `authMiddleware` intercepts incoming requests, validates the signature, verifies expiration, checks if the user exists, and attaches `req.user` to the request.

### Password Hashing

- Plain-text passwords are **never** stored.
- Password hashing uses `bcryptjs` with 10 salt rounds before database persistence.

### User Isolation

- Every task query is scoped to `user_id = req.user.id`.
- Attempts by User A to fetch, update, or delete a task belonging to User B will return **404 Not Found**, preventing resource enumeration.

---

## 📡 API Endpoints Reference

### Response Format Conventions

#### Standard Success Response (`200 OK` / `201 Created`)
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "id": 1,
      "title": "Build REST API",
      "description": "Complete production setup",
      "completed": false,
      "user_id": 1,
      "created_at": "2026-09-26 09:30:00",
      "updated_at": "2026-09-26 09:30:00"
    }
  }
}
```

#### Standard Error Response (`400`, `401`, `404`, `500`)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Title is required",
    "Password must be at least 6 characters long"
  ]
}
```

### HTTP Status Codes

| Code | Status | Description |
| :--- | :--- | :--- |
| `200` | OK | Successful read, update, or deletion |
| `201` | Created | Successful user registration or task creation |
| `400` | Bad Request | Validation failure, duplicate email, or malformed input |
| `401` | Unauthorized | Missing, invalid, or expired JWT token, or incorrect credentials |
| `404` | Not Found | Requested task or route not found |
| `500` | Server Error | Unhandled internal server error |

---

### 1. Authentication Endpoints

#### `POST /api/auth/register`
Registers a new user account.

- **Authentication**: None
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Success Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": 1,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "created_at": "2026-09-26 09:30:00"
      }
    }
  }
  ```
- **Error Response (`400 Bad Request`)**:
  ```json
  {
    "success": false,
    "message": "Registration failed",
    "errors": [
      "An account with this email address already exists"
    ]
  }
  ```

---

#### `POST /api/auth/login`
Authenticates a user and returns a signed JWT.

- **Authentication**: None
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "created_at": "2026-09-26 09:30:00"
      }
    }
  }
  ```
- **Error Response (`401 Unauthorized`)**:
  ```json
  {
    "success": false,
    "message": "Authentication failed",
    "errors": [
      "Invalid email or password"
    ]
  }
  ```

---

### 2. Protected Task Endpoints

*All task endpoints require the `Authorization: Bearer <token>` header.*

---

#### `GET /api/tasks`
Retrieves all tasks belonging to the authenticated user.

- **Authentication**: `Bearer <token>`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**: None
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Tasks retrieved successfully",
    "data": {
      "count": 2,
      "tasks": [
        {
          "id": 2,
          "title": "Set up CI/CD pipeline",
          "description": "Configure GitHub Actions workflow",
          "completed": false,
          "user_id": 1,
          "created_at": "2026-09-26 09:35:00",
          "updated_at": "2026-09-26 09:35:00"
        },
        {
          "id": 1,
          "title": "Design Database Schema",
          "description": "Create users and tasks tables with foreign keys",
          "completed": true,
          "user_id": 1,
          "created_at": "2026-09-26 09:30:00",
          "updated_at": "2026-09-26 09:32:00"
        }
      ]
    }
  }
  ```

---

#### `GET /api/tasks/:id`
Retrieves a single task by ID (only if owned by authenticated user).

- **Authentication**: `Bearer <token>`
- **Headers**: `Authorization: Bearer <token>`
- **URL Parameters**: `id` (integer, required)
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Task retrieved successfully",
    "data": {
      "task": {
        "id": 1,
        "title": "Design Database Schema",
        "description": "Create users and tasks tables with foreign keys",
        "completed": true,
        "user_id": 1,
        "created_at": "2026-09-26 09:30:00",
        "updated_at": "2026-09-26 09:32:00"
      }
    }
  }
  ```
- **Error Response (`404 Not Found`)**:
  ```json
  {
    "success": false,
    "message": "Task not found",
    "errors": [
      "Task with ID 1 not found or you do not have permission to view it"
    ]
  }
  ```

---

#### `POST /api/tasks`
Creates a new task for the authenticated user.

- **Authentication**: `Bearer <token>`
- **Headers**:
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "title": "Write Unit and Integration Tests",
    "description": "Verify all edge cases and isolation logic",
    "completed": false
  }
  ```
- **Success Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Task created successfully",
    "data": {
      "task": {
        "id": 3,
        "title": "Write Unit and Integration Tests",
        "description": "Verify all edge cases and isolation logic",
        "completed": false,
        "user_id": 1,
        "created_at": "2026-09-26 09:40:00",
        "updated_at": "2026-09-26 09:40:00"
      }
    }
  }
  ```
- **Error Response (`400 Bad Request`)**:
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": [
      "Title is required"
    ]
  }
  ```

---

#### `PUT /api/tasks/:id`
Updates an existing task belonging to the authenticated user.

- **Authentication**: `Bearer <token>`
- **Headers**:
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **URL Parameters**: `id` (integer, required)
- **Request Body** *(at least one field required)*:
  ```json
  {
    "title": "Write Unit and Integration Tests (Complete)",
    "completed": true
  }
  ```
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Task updated successfully",
    "data": {
      "task": {
        "id": 3,
        "title": "Write Unit and Integration Tests (Complete)",
        "description": "Verify all edge cases and isolation logic",
        "completed": true,
        "user_id": 1,
        "created_at": "2026-09-26 09:40:00",
        "updated_at": "2026-09-26 09:45:00"
      }
    }
  }
  ```
- **Error Response (`404 Not Found`)**:
  ```json
  {
    "success": false,
    "message": "Task not found",
    "errors": [
      "Task with ID 3 not found or you do not have permission to update it"
    ]
  }
  ```

---

#### `DELETE /api/tasks/:id`
Deletes an existing task belonging to the authenticated user.

- **Authentication**: `Bearer <token>`
- **Headers**: `Authorization: Bearer <token>`
- **URL Parameters**: `id` (integer, required)
- **Request Body**: None
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Task deleted successfully",
    "data": {
      "id": 3
    }
  }
  ```
- **Error Response (`404 Not Found`)**:
  ```json
  {
    "success": false,
    "message": "Task not found",
    "errors": [
      "Task with ID 3 not found or you do not have permission to delete it"
    ]
  }
  ```

---

### 3. System / Health Check

#### `GET /api/health`
Returns API health and server uptime status.

- **Authentication**: None
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Task Management REST API is healthy and operational",
    "data": {
      "timestamp": "2026-09-26T09:30:00.000Z",
      "uptime": "120.45s"
    }
  }
  ```

---

## 📮 Postman Setup & Testing

A complete Postman collection is provided in the repository as [`postman_collection.json`](./postman_collection.json).

### Importing into Postman

1. Open **Postman**.
2. Click **Import** (top left).
3. Drag and drop `postman_collection.json` or choose the file.
4. The collection `Task Management REST API` will be imported with pre-configured endpoints and variables (`baseUrl`, `token`, `taskId`).

### Step-by-Step Testing Guide

1. **Step 1: Register User**
   - Open `Auth` > `1. Register User`
   - Click **Send**
   - Expected status: `201 Created`

2. **Step 2: Login User**
   - Open `Auth` > `2. Login User`
   - Click **Send**
   - Expected status: `200 OK`
   - *Note: The test script automatically saves the returned JWT token into the collection variable `{{token}}`.*

3. **Step 3: Create Task**
   - Open `Tasks` > `3. Create Task`
   - Click **Send**
   - Expected status: `201 Created`
   - *Note: The test script automatically saves the created `taskId` into the collection variable `{{taskId}}`.*

4. **Step 4: Get All Tasks**
   - Open `Tasks` > `4. Get All Tasks`
   - Click **Send**
   - Expected status: `200 OK`

5. **Step 5: Get Task by ID**
   - Open `Tasks` > `5. Get Task by ID`
   - Click **Send**
   - Expected status: `200 OK`

6. **Step 6: Update Task**
   - Open `Tasks` > `6. Update Task`
   - Click **Send**
   - Expected status: `200 OK`

7. **Step 7: Delete Task**
   - Open `Tasks` > `7. Delete Task`
   - Click **Send**
   - Expected status: `200 OK`

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
