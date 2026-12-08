# SwiftParcel — Courier Booking & Tracking System

SwiftParcel is a full-stack courier booking and tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB Atlas (Mongoose)** for the ITUE301 Open-Book Practical Examination (Set A). Customers can register, sign in, book standard or express parcels with live fare estimation, filter and cancel booked parcels, while agents manage hub availability and parcel delivery progression.

---

## 1. Backend Run Instructions

```bash
cd backend
npm install
```

Create `backend/.env` (use `backend/.env.example` as reference):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/swiftparcel?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
```

Seed initial hubs, customer, and agent accounts, then start the server:

```bash
npm run seed
npm start
# Or directly: node server.js
```

---

## 2. Frontend Run Instructions

```bash
cd frontend
npm install
```

Ensure `frontend/.env` contains:

```env
VITE_API_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

Build for production (verifies lazy-loaded `AgentPanel` chunk):

```bash
npm run build
```

---

## 3. MongoDB Atlas Setup Steps

1. Log in to **MongoDB Atlas** and create a free M0 cluster.
2. Under **Database Access**, create a database user with read/write privileges and note the username and password.
3. Under **Network Access**, allow access from your current IP address (or `0.0.0.0/0` for temporary lab testing).
4. Click **Connect → Drivers**, copy the `mongodb+srv://...` connection string, replace `<password>`, add `/swiftparcel` before the query parameters, and paste it into `MONGO_URI` inside `backend/.env`.

---

## 4. Richardson Maturity Model

**Level Reached: Level 2 (Resources + HTTP Verbs & Status Codes)**

- Endpoints are structured around domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) rather than a single RPC endpoint, and use standard HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- It stops at Level 2 rather than Level 3 because JSON responses do not include HATEOAS hypermedia links (`_links`) to advertise subsequent state transitions.

---

## 5. Bundle Size Table (Lazy Loading `AgentPanel`)

| Build Configuration | Main JS Bundle Size | `AgentPanel` Chunk Size |
| :--- | :--- | :--- |
| Before lazy loading (static import) | TODO | N/A |
| After lazy loading (`React.lazy` + `Suspense`) | TODO | TODO |

---

## 6. Cache Timing Table (`GET /api/v1/hubs`)

| Run # | Cache `MISS` Time (ms) | Cache `HIT` Time (ms) |
| :--- | :--- | :--- |
| 1 | TODO | TODO |
| 2 | TODO | TODO |
| 3 | TODO | TODO |
| **Average** | **TODO** | **TODO** |

**Interpretation:** TODO (compare average `MISS` latency querying MongoDB Atlas vs. average `HIT` latency served directly from `node-cache` in memory).

---

## 7. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 Express instances behind a load balancer, `node-cache` stores data per-process in each instance's local memory, so different instances serve inconsistent or stale hub lists and `cache.del('hubs:all')` only invalidates the single instance that handled the `PATCH` request. Similarly, the in-process `EventEmitter` only delivers `'parcel-booked'` events inside the same Node process and drops pending 2-second notification jobs if an instance crashes or restarts. To keep the API layer **stateless**, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a durable distributed message queue such as **RabbitMQ**, **Kafka**, or **BullMQ (backed by Redis)**.
