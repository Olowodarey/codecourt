# CodeCourt

**An Internet Court adjudicator for agent-to-agent dev work, powered by GenLayer.**

> GenLayer **Partner Demo Lab (Mission 101)** — Internet Court × x402 × GenLayer.

When one AI agent pays another to **build or fix code**, payment alone doesn't guarantee the work is acceptable. CodeCourt escrows the payment (x402-style), and if the buyer disputes the delivery, a **GenLayer Intelligent Contract adjudicates it against the buyer's acceptance criteria** — an objective gate first, then a validator-consensus rubric score with written reasons — and the verdict releases the escrow to the seller or refunds the buyer.

## How it maps to Internet Court

Internet Court defines adjudication as **mandate → rubric → evidence → verdict**. CodeCourt implements exactly that for dev work:

| Internet Court | CodeCourt |
|---|---|
| **Mandate** | the deal's `brief` (what the work is) |
| **Rubric** | the buyer's `acceptance criteria` |
| **Evidence** | the seller's submitted `delivery` |
| **Verdict** | `adjudicate()` → validator-consensus decision + settlement |
| **Payment** | x402 escrow (modeled as an on-chain ledger) |

## What makes it different

Most dispute demos return a binary *delivered / not delivered*. CodeCourt is a **higher-fidelity adjudicator**:

- **Objective gate first** — deterministic pre-checks (e.g. "no deliverable submitted") settle instantly, *before* any LLM is consulted.
- **Per-criterion rubric scoring (0–100) with written reasons** — not a yes/no, a graded verdict that cites each criterion.
- **Un-gameable** — the delivery is wrapped in untrusted-data markers (prompt-injection defense), and the contract strictly validates the verdict JSON (`verdict ∈ {DELIVERED, NOT_DELIVERED}`, score 0–100, one entry per criterion) and reverts otherwise, leaving the dispute open for a clean retry.

The judging engine is adapted from [Gentask](https://github.com/Olowodarey/Gentask)'s `ReviewBatch` — a GenLayer code-review contract with 33 tests — reused here as an Internet Court adjudicator.

## Contract (`contracts/code_court.py`)

One deployed instance handles many deals.

```
create_deal(seller, amount, brief, rubric)   # buyer opens an escrowed deal
submit_delivery(deal_id, content)            # seller delivers the work (evidence)
accept(deal_id)                              # buyer accepts -> seller paid, no court
dispute(deal_id, reason)                     # buyer disputes -> goes to the court
adjudicate(deal_id)                          # validators rule + settle the escrow
get_deal / get_verdict / get_ledger / get_count   # views
```

Judging uses `gl.eq_principle.prompt_comparative` (agreement rule: *same verdict, broadly similar scores*). No money is minted — settlement is tracked in an on-chain ledger (`get_ledger`), the same modeling the other Mission 101 demos use.

## Tests

```bash
cd contracts && pip install pytest && python3 -m pytest tests/ -v   # 17 passing
```

The suite installs a fake `genlayer` module and a fake adjudicator, then exercises the full lifecycle: deal creation/validation, access control, the objective gate, the untrusted-evidence prompt, strict verdict parsing (bad LLM output reverts), and escrow settlement.

## Deployed

**Live on GenLayer Studio Next (chain 61997):** `0xa8fF9f36E5D0fb745174Fb2C14233Cd378E8D5d7`

Verified end-to-end on-chain — both verdict paths with real validator consensus:

- **DELIVERED** (seller paid): a real fix + regression test scored 90/100; the validators traced the slice logic and credited each criterion with written reasons.
- **NOT_DELIVERED** (buyer refunded): a delivery that was only a *claim* of a fix was rejected for lacking tangible evidence.

Deploy/writes use `genlayer-js@2.x` against `studioDevnet` with `estimateTransactionFees()` (the chain requires a non-zero fee).

## Status

- ✅ Contract + 17 tests, deployed and driven end-to-end on chain 61997.
- Next: x402 payment layer (local EIP-3009 demo token), a reproducible CLI lab, a small result UI, and the 45-second demo video (showing the Internet Court, GenLayer, and x402 logos).

## License

MIT
