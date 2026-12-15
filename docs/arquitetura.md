# Architecture

How the pieces of the kit fit together. Every node below is a file or folder in this repository.

```mermaid
flowchart LR
  S[settings.json] --> H[hooks/ guards and nudges]
  S --> K[skills/ 8 skills]
  R[rules/ glob-triggered rules] --> K
  K --> P[skills/plan-generation]
  K --> B[skills/bug-hunt]
  H --> G[hooks/graphify-gate.py]
  H --> C[hooks/circuit-breaker.sh]
  K --> E[evals/ charter, ledger, graders]
  H --> E
  E --> CH[evals/CHARTER.md]
  E --> F[evals/FATOS.md findings F1 to F14]
  E --> GR[evals/graders/token-usage.mjs]
  E --> Q[evals/quickstart/rodar.mjs cost model]
```

- `settings.json` wires the global hooks; `settings.local.repo-exemplo.json` shows the per-repository wiring.
- Hooks are guards (they can deny a tool call) and nudges (they only add context).
- Skills carry the procedures. `evals/` measures what a setup costs and whether it still gets the work right; `evals/FATOS.md` is the ledger and `evals/quickstart/` is the small runnable model.
