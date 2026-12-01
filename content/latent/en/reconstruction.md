# Reconstruction

Reconstruction is the moment a fragment becomes an idea. It does not produce one confident answer. It produces a small candidate set, the assumptions behind each candidate, and the question that would collapse the most uncertainty.

## Three variants, not one

Every reconstruction runs a diversity pass: multiple personas, a cross-domain analogy, and an adversarial critic. The result is a candidate set:

| Variant | What it explores |
| --- | --- |
| Conservative | The smallest defensible version of the idea. |
| Ambitious | The version that would matter if the hard part works. |
| Cross-domain | The same mechanism borrowed from another field. |

Each hypothesis records its statement, its variant, its assumptions with a risk level, the claims it relies on, its open questions ranked by information gain, and a confidence with an explicit basis.

## Assumptions are first-class

An assumption is not a footnote. It is an object the user can confirm, correct or delete. Every reconstruction carries an assumption ledger that names:

- what the system had to invent to make the idea coherent;
- how risky that invention is (`low`, `medium`, `high`);
- which claim in the ledger depends on it.

If an assumption is load-bearing and unconfirmed, the idea cannot be promoted to verification. That is the point.

## The interviewer

The interviewer maintains a `ConstraintState` and asks the question with the highest expected information gain, not a fixed questionnaire.

- Each question carries option priors.
- Information gain is the Shannon entropy of those priors, discounted by the confidence already recorded.
- A blocking question gets a 3× weight, so a constraint that can stop the project is asked before a merely informative one.
- `answerConstraint` writes the variable, removes it from `unknowns`, and recomputes `blocking_unknowns`.
- `isReadyForVerification` is true only when every blocking question has a confident answer.

The `v0.2` implementation is a transparent heuristic, not a calibrated model. `v0.3` replaces the priors with observed outcomes and keeps the same interface.

## Confidence has a basis

Confidence is not a number the model asserts. It has a basis:

- `A`: peer-reviewed characterisation or a verified source.
- `B`: registry, team-wiki, or other secondary data.
- `C`: sequence or inference only, with no functional data.
- `expert`: a named human judgement, recorded as such.

In the iGEM vertical, a `C` component is budgeted as “we must re-characterise it”, never as “we can use it”.

## The model adapter

`ModelReconstructor` implements the same port and speaks the OpenAI-compatible chat-completions API. It enforces a strict JSON contract:

- exactly three variants;
- non-empty assumptions and claims;
- claims only `inferred` or `unknown`;
- `confidence_basis: "C"`.

A `verified` claim is rejected and repaired once. A second failure stops the job. There is no silent fallback to the template, because a silent fallback would make the provenance lie.

## Biosafety runs first

Before reconstruction, `develop()` passes the fragment text and string constraint values through the biosafety classifier on the shared path. Every vertical goes through it; there is no pack flag. A refusal raises `BiosafetyError`, records a content-free `biosafety.refused` event, and fails the request. No model or automatic path can override it.

## Read next

- [Evidence and gates](evidence.md): how a reconstruction becomes a decision.
- [Operations](operations.md): where the model boundary sits.
