# High-level design

## The problem

Drivers scan parcels at each step. Each scan is an event with an event ID, a shipment ID, a status and a time. Scans can arrive **twice** (a phone retries after a dropped reply) and **out of time order** (a phone that was offline syncs later). We need the **latest status of each shipment**, and it must stay right as the number of scans grows very large.

## The core rule

The status is a **forward-only state machine**:

```
picked_up ──► in_transit ──► delivered
     └──────────────────────────▲
```

- A scan is applied only if it moves the shipment **forward** (skipping a step is allowed).
- A scan for the same or an earlier status changes nothing. It is still **kept in the history**, marked not applied.
- So a shipment's latest status is the **furthest status any of its scans reached**. That answer is the same in every arrival order, and a duplicate can never move a shipment twice.

The rule lives in one place: the transition table in `src/domains/shipment/constants.ts`. Both the B1 function and the database update use it.

## Components

```mermaid
flowchart LR
    Phone["Driver app"] -->|"POST /api/scans"| Router
    UI["Demo page (React)"] -->|"POST /api/scans<br/>GET /api/shipments"| Router
    Router["Router + Zod validation"] --> Controller
    Controller --> Service["ShipmentService"]
    Service --> ScanRepo["ScanEventRepository"]
    Service --> ShipRepo["ShipmentRepository"]
    ScanRepo --> DB[("PostgreSQL")]
    ShipRepo --> DB
```

| Layer | Folder | Job |
|---|---|---|
| Router | `src/routers` | Routes, and Zod validation at the edge. A bad request gets a 400 and is never stored. |
| Controller | `domains/shipment/controller` | Reads the request, calls the service, writes the response. No business logic. |
| Service | `domains/shipment/service` | The ingest flow and the forward-only rule. Owns the transaction. |
| Repository | `domains/shipment/repository` | All Sequelize calls. Nothing above it knows about the ORM. |
| Utilities | `domains/shipment/utilities` | Pure functions: the B1 function, transition checks, mappers. |

## What happens to one scan

```mermaid
sequenceDiagram
    participant S as ShipmentService
    participant E as scan_events
    participant P as shipments
    S->>E: insert if (event_id, status) is new
    alt already stored
        E-->>S: duplicate → stop, nothing changes
    else new scan
        S->>P: create the shipment if it does not exist yet
        alt shipment existed
            S->>P: UPDATE … SET status WHERE status IN (statuses that can move to this one)
        end
        S->>E: mark applied, only if the shipment moved
    end
```

All of this runs in **one transaction per scan**, so the history and the current status never disagree.

## Data

**`scan_events`** is append-only. It holds every accepted scan in arrival order.

| Column | Notes |
|---|---|
| `id` | arrival order |
| `event_id`, `status` | **unique together**: a retried scan is not stored twice |
| `shipment_id` | indexed |
| `scanned_at` | when the driver scanned it |
| `received_at` | when the server got it |
| `applied` | true if it moved the shipment forward |

**`shipments`** holds the current status per shipment: what a tracking page reads.

| Column | Notes |
|---|---|
| `shipment_id` | primary key |
| `status` | furthest status reached |
| `last_scan_at` | scan time of the scan that set the status |

## What can go wrong, and what happens

| Situation | What happens | Covered by |
|---|---|---|
| A phone retries the same scan | The unique key on `(event_id, status)` stops the second insert. The outcome is `duplicate`. | integration test |
| An older scan arrives late | The conditional update matches no row. The scan is stored with `applied = false`. The outcome is `not_forward`. | integration test |
| Scans for one shipment arrive at the same moment | The forward move is a single `UPDATE … WHERE status IN (…)`, so Postgres locks the row and re-checks the condition. An older scan cannot overwrite a newer one. | integration test |
| Bad input (unknown status, unreadable time, missing ID) | The whole request is rejected with a 400 before anything is stored. | integration test |
| The server crashes in the middle of a batch | Each scan has its own transaction, so scans already processed are saved and the current one rolls back. The phone retries the whole batch, and the saved scans come back as duplicates. | by design |
| The database is down | The API returns 500. The phone keeps its scans and retries. | by design |

## When the list grows very large

- **The B1 function** reads the scans once and keeps one status per shipment: **O(n) time, O(s) memory** for s shipments. It takes any iterable, so it can run over a stream that never fits in memory.
- **Splitting the work:** shipments never affect each other, so scans can be split by shipment ID across workers. Each worker's result is final for its own shipments.
- **The service** does one small transaction per scan. Its limit is database writes, not CPU. Splitting by shipment ID works here too, and every write touches one shipment row.

## Out of scope, on purpose

The brief names three scenarios: duplicates, out-of-order arrival, and very large lists. Nothing else is built.

- **Failed delivery attempts and returns.** In real logistics a parcel can go out, fail, and go out again. That is a loop, not a backward move. It would be added as new statuses and edges in the transition table (for example `delivery_failed → in_transit`). Because the journey would no longer be a straight line, "furthest status" would then need an ordering such as the scan time inside each loop. That change is contained in the table and the B1 function.
- **Phone clock skew.** The brief gives one time per scan. Ordering here does not depend on time at all, so a wrong phone clock affects only "last scan" on the page.
- **Authentication, pagination of `GET /api/shipments`, database migrations.** Needed for production. Left out to keep the demo small. Tables are created with `sync()` at start-up.
