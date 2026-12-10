# Shipment tracking: latest status per shipment

Shipa screening task B1. Driver scan events can arrive **twice** or **out of time order**. This service keeps each shipment's latest status correct anyway, and keeps the full history of every scan.

![Demo: an offline phone, the server's decisions, and the customer's tracking page](docs/demo.jpg)

The demo page (`npm run web`) shows the whole path:

1. **Driver's phone:** scan parcels, lose signal, and let the outbox flush late, twice and newest first.
2. **Server decisions:** each scan's outcome (applied, duplicate, late) and its latency.
3. **Customer tracking page:** what the customer sees. It never moves backwards. "Behind the scenes" shows the stored history.
4. **Push the backend:** a burst of parallel requests for one parcel, a malformed scan (400), and a consistency check that replays the stored history through the B1 function in the browser.

## The answer to B1

The function is [`latestStatusPerShipment`](src/domains/shipment/utilities/latest-status.ts). A status only moves forward, so a shipment's latest status is the furthest status any of its scans reached:

- the same answer in every arrival order;
- a duplicate can never move a shipment twice;
- one pass, one status kept per shipment: **O(n) time, O(s) memory** for s shipments, so it also works on a stream.

The service around it applies the same rule in PostgreSQL. The design is in [docs/HLD.md](docs/HLD.md), and the reasons for each choice are in [docs/decisions.md](docs/decisions.md).

## Run it

Needs Node 22.18 or later (it runs TypeScript directly) and Docker.

```bash
npm install
npm run db:up
npm test
```

Then, in two terminals:

```bash
npm run api
```

```bash
npm run web
```

Open http://localhost:5173. Postgres runs on port 5433, so it does not clash with a local one.

## API

| Method | Path | Body / result |
|---|---|---|
| `POST` | `/api/scans` | An array of `{ eventId, shipmentId, status, scannedAt }` (1 to 500 scans, processed in order). Returns each scan's outcome: `applied`, `duplicate` or `not_forward`. A malformed batch returns 400 and nothing is stored. |
| `GET` | `/api/shipments` | Every shipment with its current status and its history. |
| `DELETE` | `/api/demo-data` | Clears all data. Only when `NODE_ENV` is not `production`. |

## Layout

```
src/
  routers/                  routes and edge validation
  domains/shipment/
    controller/             HTTP in and out, no business logic
    service/                the ingest flow and the forward-only rule
    repository/             all database access
    models/                 Sequelize models
    utilities/              pure functions: the B1 function, transitions, mappers
    interface.ts  types.ts  enums.ts  constants.ts  validation.ts
  commons/                  shared middleware, utils, types
  container.ts              wires models → repositories → service → controller
web/                        the demo page (React and Vite)
test/
  unit/                     the B1 function
  integration/              the API against a real PostgreSQL
```

## Tests

- **Unit:** the brief's example, the empty list, duplicates, a late older scan, all 120 arrival orders of the brief's scans, and a one-pass stream.
- **Integration (real PostgreSQL):** the brief through the API, a retry stored once, a late scan kept but not applied, reverse arrival, scans for one shipment arriving at the same moment, the stored statuses matching a replay of the history through the B1 function, and a malformed batch rejected with nothing stored.
