# Janus

Janus is a market agent with two faces: **Memory** records what you believed, what you knew, and how it turned out; **Foresight** turns that record into calibrated probabilities about what comes next.

It is local-first, point-in-time, and built to be audited. The stock market is the testbed; the durable asset is the memory, the prediction ledger, and the calibration loop.

## Why a market agent

The market is noisy, adversarial, and non-stationary, which makes it a good place to test a memory-and-foresight system:

- every claim has a timestamp;
- every forecast has an outcome;
- every outcome can be scored;
- every regime change punishes a stale memory.

Most finance tools optimize for a trading decision. Janus optimizes for the loop that makes decisions better over time.

```text
Observe → Analyze → Predict → Decide (paper) → Review → Calibrate → Improve
   ↑                                                                    │
   └──────────────────── memory / provenance ──────────────────────────┘
```

## What it is

- A personal, point-in-time market memory: observations, theses, forecasts, and outcomes with provenance.
- A probabilistic forecast ledger with calibration, not a price oracle.
- An analysis engine for market, sector, and stock features.
- A DSH plugin and an MCP server over a Python core.
- Local-first, free-data by default, and model-agnostic.

## What it is not

- Not a stock picker or a trading bot.
- Not a broker integration; it does not execute trades.
- Not a promise of returns.
- Not a full terminal.
- Not a hindsight machine: every forecast is written before its outcome exists.
- Not investment advice.

## The two faces

**Memory** is the point-in-time record. An observation is stored with the time it was published, the time it was observed, and the interval over which it is valid. A forecast is stored before the outcome, and a review is stored after it. Nothing is silently rewritten.

**Foresight** is the probability layer. It produces direction probabilities, return quantiles, regime probabilities, event probabilities, and scenario trees with explicit assumptions and falsifiers. A forecast that is accurate but overconfident is not a good forecast.

## Status

`v0.1.0` is a scaffold. The point-in-time store, indicator engine, prediction ledger, calibration primitives, persona profile, and DSH plugin skeleton are in place. Live adapters, the full dashboard set, the complete forecast engine, and the review workflow are next.

The demo is fully offline: no API key and no network.

## Read next

- [Getting started](getting-started.md) runs the demo and opens the console.
- [Point-in-time memory](memory.md) explains the three timestamps.
- [Forecasts and calibration](forecasting.md) explains what is scored and how.
- [Operations](operations.md) covers serving, auth, and backups.
