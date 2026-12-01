# Lares · 家灵

Lares is an agent-native companion engine. It gives a character the three things most chat products cannot keep at once:

1. **Memory with a causal shape.** Facts, events, promises, and corrections are stored with provenance, decay, and branch isolation.
2. **A life of its own.** A persistent runtime tracks mood, energy, and affinity, and a proactive policy decides when a message is worth the interruption.
3. **A stable self.** A character card compiles into a reviewable `PersonaSpec` plus a deterministic critic, so the voice survives long conversations and model swaps.

## Why the name

In ancient Rome, every household had its **Lares** — guardian spirits of the hearth, the family, and its memory. They were not gods of war or commerce. They were the small, local presence that made a house a home.

That is the product thesis. Most AI companions are **sessions**: you open a chat, the character forgets, you close it. Lares is built around **presence**.

| Term | Meaning |
| --- | --- |
| **Lar** | one character |
| **Lares** | your collection of characters |
| **Lararium** | the home or shelf where your Lares live |
| **Keeper** | the user whose story is being kept |
| **Relic** | a memory with provenance |
| **Canon** | the fixed facts of a character |
| **Hearth** | the proactive scheduler and its quiet hours |

## The core loop

```text
proactive message or user message
  -> retrieval (branch-aware, budgeted)
  -> persona assembly
  -> streamed reply
  -> async memory extraction
  -> relationship update
  -> next proactive decision
```

The loop is designed so the **first token never waits** on memory extraction, moderation, or proactive scheduling.

## Correctness invariants

1. Every model-visible memory has provenance.
2. A memory belongs to exactly one branch.
3. Rollback tombstones, never deletes, memories after the rollback turn.
4. A user correction supersedes the old relic; the old one remains auditable.
5. Proactive messages are opt-in, rate-limited, and quiet-hour aware.
6. Safety gates run before generation and after generation.
7. The chat path never blocks on the agent path.

## What it is not

- Not a session-based chat product with a memory feature bolted on.
- Not an open character marketplace at launch.
- Not a model. It is a companion engine with adapters.
- Not a clinical or crisis service.

## Status

`v0.1.0` is in development. The engine, HTTP service, and reference adapters are implemented and tested: 289 tests, 87% coverage, CompanionBench v0 and v1 passing, `ruff` clean. The DeepSeek Harness plugin, mobile client, and model-backed critic are next.

## Read next

- [Getting started](getting-started.md): run the deterministic demo and the service.
- [Memory](memory.md): relics, branches, decay and rollback.
- [Persona and proactivity](persona.md): canon, critique and the hearth.
- [Operations](operations.md): tenancy, auth, billing and deployment.
