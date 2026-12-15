# Quick start (5 minutes)

Nothing here touches your real `~/.claude`.

## 1. Prerequisites (1 minute)

```bash
node --version      # v20 or higher
python3 --version   # any Python 3
git --version       # on Windows, use Git Bash
```

## 2. Copy one skill and one rule into a throwaway folder (1 minute)

```bash
mkdir -p ~/.claude-kit-demo/skills ~/.claude-kit-demo/rules
cp -r skills/bug-hunt ~/.claude-kit-demo/skills/
cp rules/offline-first.md ~/.claude-kit-demo/rules/
ls ~/.claude-kit-demo/skills ~/.claude-kit-demo/rules
```

Delete it later with `rm -rf ~/.claude-kit-demo`. To use the kit for real, see "Install" in the README.

## 3. Run the eval (1 minute)

```bash
node evals/quickstart/rodar.mjs
```

Expected: a table with three arms, then `OK` and exit code 0. Running it twice writes an identical `evals/quickstart/saida.json`.

## 4. Read the result (2 minutes)

- `evals/quickstart/saida.json`: cost per task and per arm. It is a cost model from declared assumptions, not a measurement.
- `evals/quickstart/README.md`: what it does and does not measure.
- `evals/FATOS.md`: the ledger of findings F1 to F14 (the 39 measured trials). The raw runs were deleted, so the ledger cannot be re-checked from this repository.
