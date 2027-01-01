# ADR 014: Store orders in PostgreSQL

## Status
Accepted

## Context
Orders need transactions across order lines and payments. The team
already operates PostgreSQL. Expected load: about 200 writes per second.

## Decision
Store orders in PostgreSQL, one schema per service.

## Consequences
+ ACID transactions, mature tooling, no new technology to operate
- Scaling writes horizontally will need partitioning (revisit at 2,000 writes/s)
