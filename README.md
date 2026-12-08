# MediSlot Clinic Appointment Booking System (ITUE301 · Set B)

A full-stack clinic appointment scheduling and visit-tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Project Structure

```text
├── frontend/          # React + Vite SPA
├── backend/           # Express REST API + Mongoose + node-cache + EventEmitter
├── README.md
└── .gitignore
```

---

## Setup & Run Instructions

### 1. MongoDB Setup
- Ensure MongoDB Community Server is running locally on `mongodb://localhost:27017` (default database name: `medislot`).
- Seed the initial doctors (including at least one unavailable doctor) using the seed script in `/backend` (added in Task 4).

### 2. Backend Setup (Tasks 3–5)
```bash
cd backend
cp .env.example .env
npm install
npm start
```
*(Backend starts with `node server.js` or `npm start`.)*

### 3. Frontend Setup (Tasks 1–2)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

To build for production:
```bash
cd frontend
npm run build
```

---

## Task 2: Lazy Loading Bundle Size Evidence

| Build Variant | Main JS Bundle File | Main JS Size | Gzip Size | Separate `DoctorPanel` Chunk |
| --- | --- | --- | --- | --- |
| Before `React.lazy` (Task 1 baseline) | `dist/assets/index-BKBXgTuu.js` | `276.10 kB` | `87.04 kB` | No (bundled into main JS) |
| After `React.lazy + Suspense` (Task 2) | _Pending Task 2_ | _Pending_ | _Pending_ | Yes (separate chunk) |
