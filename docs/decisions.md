# Decision records

Short records of the choices behind this service, and why.

## 1. Only handle what the brief names

**Decision:** handle duplicates, out-of-order arrival and very large lists. Nothing else.
**Why:** every extra scenario is more code to read and defend. The HLD lists what was left out and where it would go.

## 2. "Latest" means furthest forward, not last to arrive

**Decision:** the status is a forward-only state machine. A scan applies only if it moves the shipment forward.
**Why:** arrival order is not event order. With a forward-only rule the answer is the same in every arrival order, and duplicates need no special case.
**Trade-off:** the brief says "latest". In normal cases latest and furthest are the same. When they differ, the scan that would move the shipment backwards is kept in the history and not applied.

## 3. A straight journey, built as a transition table

**Decision:** `picked_up → in_transit → delivered`, with skipping allowed, written as a table of allowed moves.
**Why:** it matches the brief exactly. Adding statuses later is a change to the table, not a rewrite.

## 4. Keep every scan, with an `applied` flag

**Decision:** an append-only `scan_events` table records every accepted scan, and whether it moved the shipment.
**Why:** when a customer says "it says delivered but I never got it", the full history, including scans that arrived late, is the first thing to look at. The log is the audit trail. No separate review queue is needed.

## 5. A duplicate is the same event ID and the same status

**Decision:** unique key on `(event_id, status)`.
**Why:** a retry of the same scan is a no-op at insert. If the same event ID ever arrives with a different status, it still reaches the state machine instead of being silently swallowed.

## 6. Validate at the edge

**Decision:** Zod checks every request before the controller runs. A bad batch is rejected whole, with a 400.
**Why:** the domain code only ever sees clean, typed scans, so it stays as small as the problem.

## 7. Express, Sequelize, PostgreSQL

**Decision:** Express routes, Sequelize models and repositories, PostgreSQL.
**Why:** well-known tools. The two behaviours that matter, an idempotent insert and a conditional forward-only update, are each a single readable repository call, and Postgres row locking makes the update safe when scans arrive at the same time.

## 8. Layered like a production service

**Decision:** router → controller → service → repository, with interfaces, types, enums and utilities in their own files.
**Why:** each layer has one job, and the pure B1 function stays independent of HTTP and the database, so it can be tested and reused on its own.
