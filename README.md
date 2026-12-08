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
- Seed the initial doctors (3 available + 1 unavailable) and clinic staff accounts (`clinic@medislot.in` / `Clinic@123` with `role: 'admin'`, plus `doctor@medislot.in` / `Doctor@123` with `role: 'doctor'`) using:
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
| After `React.lazy + Suspense` (Task 2) | `dist/assets/index-NgXYy_67.js` | `302.11 kB` | `93.37 kB` | Yes — `dist/assets/DoctorPanel-CISm234r.js` (`11.01 kB`, gzip `3.52 kB`) |

> Note: `DoctorPanel` (`11.01 kB`) is emitted as an independent async chunk loaded only when `/doctor` is visited; the main bundle grew between Task 1 and Task 2+ due to adding `fetch` API integration, clinic landing sections, `DoctorLoginPage`, and client-side filter controls.

---

## Task 3: Richardson Maturity Model Level

**Level Reached: Level 2 (Resources + HTTP Verbs + Status Codes)**

The MediSlot API models domain entities as distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/my`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia controls (`_links`) in response payloads, so it sits at Level 2 rather than Level 3.

---

## Task 5: Caching Response-Time Evidence & Scaling Analysis

### (b) `GET /api/v1/doctors` Cache Timing Table (`X-Cache: MISS` vs `HIT`)

| Run | Cache `MISS` (Client / Server ms) | Cache `HIT` (Client / Server ms) |
| --- | --- | --- |
| Run 1 | `13.38 ms` / `9.08 ms` | `3.60 ms` / `1.28 ms` |
| Run 2 | `4.56 ms` / `3.38 ms` | `2.15 ms` / `0.84 ms` |
| Run 3 | `3.89 ms` / `2.82 ms` | `1.93 ms` / `0.53 ms` |
| **Average** | **`7.28 ms` / `5.09 ms`** | **`2.56 ms` / `0.88 ms`** |

**Interpretation:** Cache `HIT` responses are roughly **3x faster end-to-end** (and **5.8x faster** on server processing time) because they read directly from Node.js process RAM via `node-cache`, avoiding MongoDB network round-trips, query parsing, and sorting on every morning-rush request.

### (c) Non-Blocking Event-Driven Reminder Log Evidence

```text
[REMINDER] start [2026-12-08T08:46:50.394Z] Sending SMS for MS1796719610386580 (Dr. Ananya Mehta on 2026-12-10 at 11:30)
[POST] [/api/v1/appointments] [201] [19.67 ms]
[REMINDER] done [2026-12-08T08:46:52.396Z] SMS reminder delivered for MS1796719610386580
```

### (d) Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` becomes inconsistent across processes (invalidating on Instance 1 leaves Instances 2 and 3 serving stale doctor availability), and an in-process `EventEmitter` isolates background jobs to the handling instance where an instance crash drops pending reminders. Additionally, the read-then-write slot-clash `findOne` check suffers from race conditions when two concurrent bookings for the same doctor/slot hit different instances simultaneously. To keep the API layer **stateless** and horizontally scalable, replace `node-cache` with a shared **Redis** cache, replace the local `EventEmitter` with a durable message queue (**BullMQ/Redis** or **RabbitMQ**), and enforce atomicity with a **MongoDB partial unique index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `status: { $ne: 'cancelled' }`) or distributed lock so no state or coordination lives inside individual Node processes.
