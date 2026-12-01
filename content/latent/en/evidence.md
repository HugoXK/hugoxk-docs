# Evidence and gates

An idea becomes actionable only when its claims survive inspection. Latent separates three things that chat products usually blend together: what is known, what was inferred, and what is still unknown.

## The state machine

```text
fragment ──capture──► captured
captured ──develop──► developed
developed ──incubate──► incubating
incubating ──promote──► verifying
verifying ──pass──► viable ──compile──► briefed
verifying ──fail──► parked | killed
viable ──outcome──► learned
```

A transition is atomic with its event. A rejected transition leaves the prior state and writes a `transition_rejected` event with the reason. A new idea version never mutates an old one; versions are immutable.

A `pass` is tied to an evidence snapshot and an idea version. New evidence can invalidate it and move the idea back to `verifying`. That is not a bug; it is the difference between a decision and a wish.

## The claim ledger

Every claim carries:

- the value, unit and conditions;
- its sources or the explicit absence of one;
- a status: `verified`, `inferred`, or `unknown`;
- a confidence and its basis.

A claim without a source is `inferred` or `unknown`. It never renders as a fact, and the compiler demotes an unsupported claim rather than dressing it in a fluent sentence.

## Gates

A gate is a falsifier with a decision attached:

| Part | Meaning |
| --- | --- |
| Falsifier | What observation would prove the idea wrong. |
| Controls | What is compared against what. |
| Fallback | What the project does if the gate fails. |
| Decision | `pass`, `fail`, `unknown`, or a human `waived`. |

The gate engine is frozen. A model can propose a gate result, but it cannot waive a hard gate. A waiver is human-only and writes an audit event with `decided_by` as `rule`, `model` or `human`.

## The compiler

The compiler emits either a one-page brief or an executable spec. It refuses when:

- a blocking constraint is unanswered;
- a hard gate is not `pass` or `waived`;
- a load-bearing assumption is unconfirmed;
- a numeric claim lacks a unit or a sanity bound.

The refusal is recorded, not swallowed. A brief that hides its unknowns is worse than no brief.

## Memory and calibration

The memory graph connects fragments, ideas, claims, gates and outcomes. `memory connect` explains the path between two objects; `memory export` writes an open JSON graph.

The learning loop compares predicted confidence with the recorded outcome. The next reconstruction starts from your taste and your results, not the model's average.

## The contact sheet

`/ui` is the console, and `/` is an alias. The metaphor is a contact sheet: every fragment is a frame on the strip, and selecting one opens a single-idea workbench. The workbench shows the three reconstructions, the assumption ledger, the claim ledger with confidence basis, the gate stack, and the next question.

Answers are written back through the constraint route, so the sheet is a record of what was decided, not a dashboard of what exists.

## Read next

- [Operations](operations.md): the trust boundary behind the ledger.
