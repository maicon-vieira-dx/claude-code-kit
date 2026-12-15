# Quickstart eval: a cost model you can run

> **Cost MODEL with assumed token counts — not a measurement; it diverges from the measured ledger (cold executor measured ≈2.5x).**

**This is a cost model built from declared assumptions, not a measurement.**
The 39 original trials cannot be re-run; this eval reproduces the cost model, not the measurement.

## What it does

`rodar.mjs` reads two files and computes the theoretical cost of three arms on six synthetic mechanical tasks (rename a symbol across 8 to 12 files):

- `tarifas.json`: prices per million tokens, copied from the header of `evals/FATOS.md` (`prices_version 2026-08-14-real`).
- `tarefas.json`: the workload parameters (prefix size, tokens per call, calls per file). The anchors `4` calls for a shell loop and `24` calls file by file come from ledger fact F1; every token count is an assumption declared in the file.

Arms: single warm agent, plan handed to a cold executor, three subagents. All use the same model so that only the topology differs.

## What it does NOT measure

- Real token usage, real cache behaviour, fidelity, or quality.
- The ledger's 2.5x and 3.3x figures. With these assumptions the model ranks the cold-executor arm cheaper than the single agent, which disagrees with the ledger. The measured result came from effects this small model does not capture (for example `cache_write` dominating in the mechanical regime), so do not read the model output as evidence either way.

Use it to see how the cost arithmetic works and to plug in your own parameters.

## Run

```bash
node evals/quickstart/rodar.mjs
```

Expected: the table of totals, then `OK`, exit code 0, and `evals/quickstart/saida.json` written. Two runs produce byte-identical files.
Invalid or missing input prints `ERROR ...` and exits with code 1. The script needs no network, does not read `~/.claude`, and writes only `saida.json` in this folder.
