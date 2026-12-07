# Backend - AI-Based Smart Healthcare Appointment and Queue Management System

Team: CSE4104-7B-T09 | Course: CSE 4104 Software Development III

## Tech Stack
Node.js, Express.js, PostgreSQL, JWT, bcrypt, express-validator

## Setup
1. Create a PostgreSQL database named `smart_healthcare`.
2. Run `database/schema.sql`, then `database/seed.sql`.
3. In `backend/`, create a `.env` file:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=smart_healthcare
JWT_SECRET=your_long_random_secret
```
4. Run:
```
npm install
npm run dev
```
Server runs at http://localhost:5000

## Implemented APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Logged in |
| GET | /api/profile | Logged in |
| PUT | /api/profile | Logged in |
| GET | /api/doctors | Public |
| GET | /api/doctors/:doctorId | Public |
| GET | /api/doctors/:doctorId/schedules | Public |
| POST | /api/appointments | Patient |
| GET | /api/appointments | Patient |
| PATCH | /api/appointments/:id/cancel | Patient |
| GET | /api/appointments/:id/queue | Patient |
| GET | /api/doctor/appointments | Doctor |
| PATCH | /api/doctor/appointments/:id/status | Doctor |
| GET | /api/admin/users | Admin |

## Authentication
Passwords are hashed with bcrypt. Login returns a JWT. Logout invalidates old tokens using a `token_version` column. Role checks protect patient, doctor and admin routes.

## Not Yet Implemented (planned for later weeks)
Admin doctor/schedule management, AI specialty suggestion, waiting-time estimation, Socket.IO live updates.