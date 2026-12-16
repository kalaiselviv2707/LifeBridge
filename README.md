# LifeBridge — Intelligent Post-Accident Emergency Coordination Platform

Built for **Road Safety Hackathon 2027**. LifeBridge is a MERN + Socket.IO emergency coordination platform connecting accident reporters, ambulance operators, hospital administrators, and central command administrators in real time.

## Architecture & Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Recharts, React Leaflet + OpenStreetMap, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Socket.IO, Helmet, Express Rate Limit, Express Validator, Multer
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## Project Structure

```text
lifebridge/
  backend/
    config/         # MongoDB connection
    controllers/    # Route handlers
    middleware/     # Auth, validation, error handling, file upload
    models/         # User, Accident, Ambulance, Hospital, Assignment, Notification
    routes/         # Express REST API routers
    seed/           # Tamil Nadu demo dataset seeder
    services/       # Intelligent coordination engine & Socket.IO notifications
    sockets/        # Socket.IO room & auth setup
    utils/          # Haversine distance, ETA, ApiError
    server.js
  frontend/
    src/
      components/   # MapView, DashboardLayout, StatCard, ToastContainer, ConfirmDialog
      context/      # AuthContext, NotificationContext
      pages/        # public/, ambulance/, hospital/, admin/
      routes/       # Role-guarded AppRoutes
      services/     # Axios client & Socket.IO client
      utils/        # Constants, CSV export
```

## Local Setup & Installation

### 1. Prerequisites
- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas connection string)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` with your `MONGODB_URI`, a strong `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173`.

Seed the Tamil Nadu demo dataset:
```bash
npm run seed
```
Start the backend API server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` has:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
Start the frontend dev server:
```bash
npm run dev
```

## Demo Login Credentials (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| Super Admin | `admin@lifebridge.demo` | `Password@123` |
| Ambulance Operator 1 | `amb1@lifebridge.demo` | `Password@123` |
| Ambulance Operator 2 | `amb2@lifebridge.demo` | `Password@123` |
| Hospital Admin (Chennai) | `hosp1@lifebridge.demo` | `Password@123` |
| Hospital Admin (Coimbatore) | `hosp2@lifebridge.demo` | `Password@123` |
| Hospital Admin (Madurai) | `hosp3@lifebridge.demo` | `Password@123` |
| Public User | `public@lifebridge.demo` | `Password@123` |

## Environment Variables

### Backend (`backend/.env`)
- `PORT`: Server port (default `5000`)
- `NODE_ENV`: `development` or `production`
- `MONGODB_URI`: MongoDB / MongoDB Atlas URI
- `JWT_SECRET`: Secret key for signing JWT tokens
- `JWT_EXPIRES_IN`: Token lifetime (e.g., `7d`)
- `CLIENT_URL`: Allowed CORS origin(s), comma-separated
- `MAX_FILE_SIZE_MB`: Max accident photo upload size in MB (default `5`)

### Frontend (`frontend/.env`)
- `VITE_API_URL`: Backend REST API base URL (e.g., `https://lifebridge-api.onrender.com/api`)
- `VITE_SOCKET_URL`: Backend Socket.IO base URL (e.g., `https://lifebridge-api.onrender.com`)

## REST API Overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `GET /api/auth/users`
- **Accidents:** `POST /api/accidents`, `GET /api/accidents`, `GET /api/accidents/:id`, `PATCH /api/accidents/:id/status`
- **Ambulances:** `POST /api/ambulances`, `GET /api/ambulances`, `GET /api/ambulances/available`, `PATCH /api/ambulances/:id/location`, `PATCH /api/ambulances/:id/status`
- **Hospitals:** `POST /api/hospitals`, `GET /api/hospitals`, `GET /api/hospitals/:id`, `PATCH /api/hospitals/:id/readiness`
- **Assignments & Coordination:** `GET /api/assignments/recommend/:accidentId`, `POST /api/assignments`, `GET /api/assignments`, `GET /api/assignments/:id`, `PATCH /api/assignments/:id/status`
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- **Analytics:** `GET /api/analytics/dashboard`, `GET /api/analytics/accidents`, `GET /api/analytics/hotspots`

## Deployment Guide

### MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Allow network access (`0.0.0.0/0` for Render dynamic IPs) and create a database user.
3. Copy the connection string into `MONGODB_URI`.

### Render (Backend)
1. Create a new **Web Service** pointing to `lifebridge/backend`.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` set to your Vercel URL, `NODE_ENV=production`).

### Vercel (Frontend)
1. Import the repository and set Root Directory to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add `VITE_API_URL` and `VITE_SOCKET_URL` pointing to your Render backend URL.
4. `frontend/vercel.json` handles client-side React Router rewrites.

## Clinical Disclaimer
LifeBridge provides operational coordination and routing decision support. Reported urgency is not a medical diagnosis; medical triage and treatment decisions remain with qualified healthcare professionals.
