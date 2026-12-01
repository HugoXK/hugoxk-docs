# Latent

Latent is an evidence-driven idea development platform. It is not an idea generator.

Most tools optimize for producing more text. Latent optimizes for the thing a person needs after a good idea arrives half-formed: **a version they can see, question, test, and act on.**

You wake up with three keywords. Latent gives you three candidate reconstructions, the assumptions it had to make, the confidence behind each one, the questions that would collapse the uncertainty fastest, and a one-page brief you can hand to a person or an agent.

## The problem

A good idea rarely arrives finished. It arrives as three keywords, a voice note at midnight, a sketch on a napkin, or a sentence you cannot finish. Four failure modes are common:

1. **Passive storage.** Note apps keep the fragment forever and never develop it.
2. **Confident invention.** A chat model fills the gaps and hides that it did.
3. **Premature execution.** An agent runs with an unapproved guess, spends money, or ships the wrong thing.
4. **Volume without judgement.** A generator produces twenty ideas, none worth a week of work.

## The thesis

> The idea already exists. The job is to develop it, and to be honest about what was developed versus what was invented.

The photographic metaphor is load-bearing. A latent image is already on the film; the developer does not invent it, it makes it visible. Latent's promise is **development**, not creation. The user remains the author; the system is the darkroom.

## The loop

```text
Capture → Develop → Incubate → Verify → Compile → Learn
   ↑                                              │
   └────────── memory / calibration ──────────────┘
```

- **Capture** must be cheaper than forgetting.
- **Develop** must expose assumptions, not hide them.
- **Incubate** must be patient and proactive.
- **Verify** must be falsifiable: every gate names what would prove it wrong.
- **Compile** must be honest: units, risks, and unknowns.
- **Learn** must close the loop: predicted confidence versus the real outcome.

## Five primitives

| Primitive | What it holds |
| --- | --- |
| **Fragment** | A raw capture with provenance: text, voice, image, link, sketch. |
| **Idea** | Hypotheses, assumptions, open questions, status and version. |
| **Claim** | A statement with value, unit, conditions, sources and confidence. |
| **Gate** | A falsifier, controls, evidence and a go/no-go decision. |
| **Brief** | A compiled one-pager or spec with risks and unknowns. |

## What it is not

- Not an idea factory. A better-developed idea is the goal, not more ideas.
- Not a chatbot with a template. The ledger, gates and provenance are the product.
- Not an autonomous decision-maker. A human approves every gate that changes scope, spend or risk.
- Not a code runner. It compiles a spec; a runtime executes it.
- Not a replacement for a domain expert.

## Status

`v0.2.0-alpha.0` is an early, working vertical slice: the core state machine, claim ledger, gate engine, brief compiler, information-gain interviewer, SQLite store, CLI, local Fastify API, and the iGEM pack.

Reconstruction is a deterministic template, **not a model**; a real model adapter is next. The schemas and decisions remain the contract the runtime is held to.

## Read next

- [Getting started](getting-started.md): run the offline vertical slice.
- [Reconstruction](reconstruction.md): hypotheses, assumptions and the next question.
- [Evidence and gates](evidence.md): claims, gates and the compiler.
- [Operations](operations.md): the store, model providers and the trust boundary.
