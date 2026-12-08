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
- Ensure MongoDB Community Server is running locally on `mongodb://localhost:27017` (database: `medislot`).
- Seed the initial doctors (3 available + 1 unavailable) and a doctor login (`doctor@medislot.in` / `Doctor@123`) using:
  ```bash
  cd backend
  npm run seed
  ```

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
| After `React.lazy + Suspense` (Task 2) | `dist/assets/index-C5irMzF1.js` | `279.29 kB` | `87.92 kB` | Yes — `dist/assets/DoctorPanel-CwGSnHJ8.js` (`1.73 kB`, gzip `0.78 kB`) |

> Note: `DoctorPanel` (`1.73 kB`) is emitted as an independent async chunk loaded only when `/doctor` is visited; the main bundle grew slightly between Task 1 and Task 2 due to adding `fetch` API integration, registration fields, and client-side filter controls.

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (Resources + HTTP Verbs + Status Codes)**

The MediSlot API models domain entities as distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/my`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia controls (`_links`) in response payloads, so it sits at Level 2 rather than Level 3.
