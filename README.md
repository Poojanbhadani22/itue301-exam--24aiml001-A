# SwiftParcel — ITUE301 Set A

Courier booking and parcel tracking built for the ITUE301 Advanced Web Development Frameworks practical examination.

## Stack and layout

- `frontend/` — React 19, Vite, React Router, context-based authentication.
- `backend/` — Express REST API, Mongoose models, JWT/bcrypt, node-cache, and an event-driven notification listener.
- MongoDB database: `swiftparcel`; collections are named `Customer`, `Hub`, and `Parcel`.

## Setup and run

Requirements: Node.js 20.19+ and MongoDB running locally or a MongoDB connection string.

1. Copy `.env.example` to `backend/.env`, set `MONGO_URI` and replace `JWT_SECRET` with a long random value.
2. In `backend/`, run `npm install`, then `npm run seed` to create the three sample hubs.
3. In `frontend/`, create `.env.local` containing `VITE_API_URL=http://localhost:5000/api/v1`, then run `npm install`.
4. Start the API with `cd backend` then `npm start` (or `npm run dev` for watch mode).
5. In another terminal, start the UI with `cd frontend` then `npm run dev`, and open the URL printed by Vite.

At the repository root, `npm install` installs the development runner; `npm run dev` starts both applications and `npm run build` builds the frontend.

### Agent account

Register a customer account in the UI first. Promote that account directly in MongoDB; registration always creates a customer:

```javascript
use swiftparcel
db.Customer.updateOne({ email: "agent@example.com" }, { $set: { role: "agent" } })
```

Sign in again to receive a token containing the agent role. Do not put database credentials or real secrets in Git.

## API summary

All routes are prefixed with `/api/v1`.

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public; 60-second cache |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels` | Agent; lists parcels with sender name and origin hub |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owning customer |
| PATCH | `/parcels/:id/status` | Agent |

Protected API calls use `Authorization: Bearer <token>`. Agents can list parcels and advance each parcel by one delivery step at a time. New bookings may include an optional `receiverName`; older parcels without it display “Not provided”. Parcel charges are calculated by the backend using `round((₹50 + ₹20 × weightKg) × (express ? 1.5 : 1))`. A notification listener simulates an SMS asynchronously after a parcel is booked.

### Agent parcel management

Sign in with an agent account and open **Agent tools**. Search by tracking ID, select a parcel to view its sender, receiver (when provided), destination, origin hub, and current status, then use **Update status** to advance one allowed step. Agents see parcels from `GET /api/v1/parcels`; the server only returns the sender name and origin-hub name/city. Customers cannot access this endpoint or update parcel status. Customer tracking remains available at `GET /api/v1/parcels/my`.

### Richardson Maturity Model

The API reaches **Level 2**: it exposes resource-oriented URLs and uses HTTP methods and status codes to describe operations and outcomes.
It does not implement Level 3 hypermedia controls; clients know the available routes in advance.

## Measurements and evidence to collect

Build output depends on the installed Node/Vite versions. Record the `dist/assets/*.js` byte sizes from the two builds below; use the main entry file for the table and include the AgentPanel chunk in the after screenshot.

| Build | Main JS bundle (bytes) |
|---|---:|
| Before lazy loading (static AgentPanel import) | 272,257 |
| After lazy loading | 272,062 |

The lazy build also emits `AgentPanel-BWfS0NLp.js` (2,130 bytes). These sizes were measured from local Vite production builds in this workspace; the generated hash can differ on rebuild.

Capture a screenshot of the successful build showing the separate AgentPanel chunk. In browser DevTools, select Slow 3G, open the application, then navigate to `/agent`; capture the Network request for that chunk. The chunk should not be requested before navigating to the lazy route.

For caching, use Postman or Thunder Client to issue three consecutive `GET /api/v1/hubs` requests and record response times and `X-Cache` values. The first request should be `MISS`; subsequent requests should be `HIT` until the TTL expires or a hub is changed.

| Request | X-Cache | Response time (ms) |
|---|---|---:|
| MISS 1 | MISS | _measure_ |
| MISS 2 (after cache invalidation/expiry) | MISS | _measure_ |
| MISS 3 (after cache invalidation/expiry) | MISS | _measure_ |
| HIT 1 | HIT | _measure_ |
| HIT 2 | HIT | _measure_ |
| HIT 3 | HIT | _measure_ |
| Average MISS | — | _calculate_ |
| Average HIT | — | _calculate_ |

Calculate each average from the three observations. Interpret the difference using your measured values rather than copied/example timings.

To capture non-blocking notification evidence, book a parcel and save the backend console output. The `[POST] ... [201] ...` request log should appear before the matching `[NOTIFY] done` line, which is delayed by approximately two seconds.

### Scaling analysis

With three backend instances, each `node-cache` is private to one process, so reads may be stale or vary by instance; replace it with a shared cache such as Redis.
An in-process EventEmitter only reaches listeners in the process that accepted the request, so work can be lost on a restart and is not shared across instances.
Replace it with a durable shared queue/broker such as RabbitMQ, Redis Streams, or Kafka, with independent worker consumers.
Keep API instances stateless: store shared state and queued work outside the process so any instance can handle any request.

## Report and submission checklist

- Create `[RollNo]_SetA_Report.pdf` and include the build/lazy-load screenshots, the network screenshot, cache timings and averages, and the request-vs-notification console evidence.
- Test an error mapping (for example, duplicate email returns 409 or invalid schema data returns 400) and include its response in the report.
- Create the public repository `itue301-exam--24aiml001-A`; submit its URL and final commit SHA together with the PDF using the faculty Google Form.
- Ensure no `.env` or credentials are committed. The example environment file is safe to commit.

## Validation commands

```powershell
cd frontend
npm run build
npm run lint
```
