# Attendance Management System (MERN Stack)

A simple, beginner-friendly attendance management app built with MongoDB, Express.js, React, and Node.js.

## Features

- JWT authentication with role-based access (admin / student)
- Admin: manage students, mark attendance, view dashboard stats
- Student: view attendance history and percentage
- Duplicate attendance prevention (same student + same date)

## Project Structure

```
Attendance Management System/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Business logic
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & role checks
│   ├── server.js        # Entry point
│   └── seed.js          # Sample test data
├── frontend/
│   └── src/
│       ├── components/  # Sidebar, Layout, PrivateRoute
│       ├── pages/       # Login, Dashboards, Students, Attendance
│       ├── services/    # API calls (axios)
│       ├── context/     # AuthContext
│       └── App.jsx
└── README.md
```

## Prerequisites

- Node.js (v18+)
- MongoDB (local install or MongoDB Atlas)

## Step-by-Step Setup

### 1. Clone / open the project

```bash
cd "Attendance Management System"
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `.env` (or copy from `.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/attendance_db
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
```

Start MongoDB, then seed sample data:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

Server runs at: `http://localhost:5000`

### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the URL shown in terminal (usually `http://localhost:5173`).

## Sample Test Data

After running `npm run seed` in the backend:

| Role    | Email             | Password    |
|---------|-------------------|-------------|
| Admin   | admin@school.com  | admin123    |
| Student | john@school.com   | student123  |
| Student | jane@school.com   | student123  |
| Student | mike@school.com   | student123  |

Sample students:
- John Doe — CS001 — Computer Science
- Jane Smith — CS002 — Computer Science
- Mike Wilson — IT001 — Information Technology

Sample attendance for today and yesterday is also created.

## API Endpoints

### Auth
| Method | Endpoint           | Access | Description   |
|--------|--------------------|--------|---------------|
| POST   | /api/auth/login    | Public | Login & JWT   |

### Students (Admin only)
| Method | Endpoint              | Description      |
|--------|-----------------------|------------------|
| GET    | /api/students         | List students    |
| POST   | /api/students         | Add student      |
| PUT    | /api/students/:id     | Update student   |
| DELETE | /api/students/:id     | Delete student   |

### Attendance
| Method | Endpoint                        | Access        | Description              |
|--------|---------------------------------|---------------|--------------------------|
| POST   | /api/attendance                 | Admin         | Mark attendance (bulk)   |
| GET    | /api/attendance?date=YYYY-MM-DD | Admin         | Get records (optional date) |
| GET    | /api/attendance/student/:id     | Admin/Student | Student attendance + stats |

## Authentication Flow

1. User submits email + password on Login page
2. Backend verifies credentials with bcrypt
3. JWT is generated with `{ id, role, studentId }`
4. Token stored in `localStorage`
5. Axios interceptor adds `Authorization: Bearer <token>` to requests
6. `protect` middleware validates JWT on protected routes
7. `authorize('admin')` middleware restricts admin-only routes
8. Students can only access their own attendance via `studentId` check

## Pages

| Page              | Route               | Role    |
|-------------------|---------------------|---------|
| Login             | /login              | Public  |
| Admin Dashboard   | /admin              | Admin   |
| Students          | /admin/students     | Admin   |
| Attendance        | /admin/attendance   | Admin   |
| Student Dashboard | /student            | Student |

## Tech Used

**Backend:** express, mongoose, cors, dotenv, bcryptjs, jsonwebtoken

**Frontend:** react, react-router-dom, axios, vite

## Interview Talking Points

- MVC pattern on backend (routes → controllers → models)
- Context API for auth state (no Redux)
- REST APIs with role-based authorization
- Compound unique index prevents duplicate attendance
- bcrypt for passwords, JWT for sessions
- Functional React components with plain CSS

## Troubleshooting

- **MongoDB connection failed:** Ensure MongoDB is running locally or update `MONGODB_URI` for Atlas
- **401 Unauthorized:** Log in again; token may have expired
- **CORS issues:** Backend uses `cors()` — ensure API URL in frontend `.env` is correct
