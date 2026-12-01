# Daythread · 朝夕

Daythread is a local-first personal agent: living memory, multi-step plans, a policy and approval gate, a tamper-evident ledger, proactivity budgets, connectors, declarative skills, a model gateway, an MCP client, a scheduler, backups, and a local HTTP API.

Everything runs on your machine. There is no telemetry, and network access happens only if you explicitly configure a remote provider or an MCP server.

## The five problems

The hard part is not making a model smarter. It is:

1. **State** — memory across days, devices and apps, editable, traceable and deletable.
2. **Boundaries** — every external or irreversible action passes a policy engine and a human, and can be undone.
3. **Signal** — proactivity needs an interrupt budget; false positives are the first metric.
4. **Execution** — long tasks survive offline devices, crashes and model timeouts, and stay idempotent.
5. **Operations** — evals, observability, compliance, cost and supply chain.

## Three pillars

| Pillar | Definition | Acceptance |
| --- | --- | --- |
| **Living memory** | Structured facts — people, projects, preferences, promises, goals, rhythms — across sessions and devices. | Every fact can be read, edited, deleted and traced. A deletion stops participating in reasoning immediately. |
| **Proactivity** | Speak at the morning and evening anchors, close to change. | “Would a reliable person say this sentence?” False-positive rate below 5%. |
| **Execution** | Plan, call tools, check, report. | 100% of external actions pass an approval gate; idempotent; undoable. |

## What works today

- Living memory with provenance, confidence, tags, sensitivity, score, edit history, supersede, conflict detection, tombstones and FTS5 search.
- A plan runtime with validated DAGs, policy aggregation, approvals, idempotency keys, retries, checkpoints, resume, cancel, multi-step undo and budgets.
- A tamper-evident ledger: append-only events and SHA-256 chained run steps.
- Proactivity with signals, candidate scoring, an interrupt budget, quiet hours and feedback.
- A model gateway with a local deterministic provider, OpenAI-compatible HTTP and SSE, fallback, a `local_only` egress policy, an encrypted cache, a daily token budget and a usage ledger.
- An MCP client and server, connectors with OAuth2 + PKCE, declarative skills, signed backups, an encrypted secret vault, E2EE sync, a local API, and a dashboard.
- No telemetry.

## What it is not

- Not autonomous by default.
- Not a clinical or diagnostic tool.
- Not an enterprise ticketing or CRM bot.
- Not a social or content platform.
- Not bound to one model vendor.

## Status

`v0.24.0` is the brand and UI milestone. Interfaces may still change. The goal is a small, correct, auditable core with tests, not feature breadth.

## Read next

- [Getting started](getting-started.md): run the demo and the dashboard.
- [Memory and plans](memory.md): facts, plans, and the daily loop.
- [Safety](safety.md): policy, approvals, sandboxing and the ledger.
- [Operations](operations.md): connectors, models, backups and DSAR.
