# Supplementary material — Qimen-Dunjia & Meihua-Yishu engine (paper A)

This repository accompanies the JOCCH submission (double-anonymous review copy).
It contains the engine, the test suite, the evaluation scripts, and the data
tables cited in the paper. All material is released for reproducibility; it
makes **no claim about the predictive efficacy** of the systems modelled.

## Layout
- `utils/` — engine source (8 Qimen schools + Meihua Yishu), lunar & Yijing data.
- `tests/` — test harness (rotating-plate, flying-plate, Meihua).
- `tools/eval_sweep.js` — enumerates the realised instant set `|S|`, runs all 8
  configs, computes detector/oracle agreement `p` and benchmark coverage `k`.
- `tools/dataset_d_example.js` — reproduces the Dataset-D worked example
  (`instant`, `b_A`, `b_B`, `n`).
- `tools/litsearch_openalex.js` — reproducible literature counts (`n1`–`n4`).
- `tools/audit_thirdparty.js` — third-party audit harness (G3). The author
  populates `audit/tool_outputs.json` from real third-party generators, then runs
  this script.
- `audit/SAMPLE_tool_outputs.json` — schema template for the audit input.
- `litsearch.csv` — literature-search log (§3.2).
- `supplement/divergences.csv` — machine-readable `Table tab:divergences` (21 rows).

## Reproducing the reported numbers
1. `node tools/eval_sweep.js` → `|S|=288`, `p=100.00%`, `k=9/9`, `N=23`.
2. `node tools/dataset_d_example.js` → `instant=2024-01-01 12:00`, `b_A=1`, `b_B=2`, `n=5`.
3. `node tools/litsearch_openalex.js` → `n1=58`, `n3=11`, `n2=84`, `n4=1` (OpenAlex).
4. Third-party audit (G3): fill `audit/tool_outputs.json`, then
   `node tools/audit_thirdparty.js`.

## Double-blind note
The data-availability link in the paper points to the **anonymous.4open.science/r/4JOCCH-8908**
mirror of this repository, not to the bare GitHub URL. When generating the
mirror, set "Terms to anonymize" to include any author-identifying strings
(e.g. the GitHub handle, email address, local username, and real name used in
the authors' private backend), so that no such string appears in the public
mirror. The bare GitHub repository is the authors' private backend and is never
linked from the manuscript.
