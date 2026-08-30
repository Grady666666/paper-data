# Supplementary data — Paper B (npj Heritage Science)

**Article:** *An ontology and source-attributed knowledge graph for the
computational heritage of Chinese mantic arts: Qimen Dunjia and Meihua
Yishu* (Mingyu Gao).

This package accompanies the submission and contains every artifact the
article's Data availability and Code availability statements promise.

## Contents

| File | Description | Licence |
|---|---|---|
| `sources.csv` | The 44-item edition-attributed source corpus (Table 1 of the article): 40 canonical pre-modern works + 4 modern scholarly studies; per-item witness, holding library, access date, and source-level verification status (36 verified / 7 partial / 1 disputed). | CC-BY 4.0 |
| `divergences.csv` | The 21-point divergence register (Table 2): 17 Qimen Dunjia points (14 chart loci D0–D5 + 3 corpus-level rows DV-7/DV-11/DV-12) and 4 Meihua Yishu points (MV-1–MV-4); per-row default position, competing variant, and rule-level verification status (15 `verified>=3` outright; DV-15 split `verified>=3 / single-source`; 1 `single-source`; 4 `unverified-mainstream`; 0 `lost-apocryphal`). Lines beginning `#` are provenance comments. | CC-BY 4.0 |
| `evidence.csv` | Per-attestation evidence mapping: for every register row, the default-side and variant-side sources with their edition/juan-level loci. | CC-BY 4.0 |
| `b_graph_export.py` | Python 3 (standard library only) export script: derives from `sources.csv` + `divergences.csv` every node count of Table 4 that is fixed by the released artefacts (Manual = 44, Edition = 44, Rule = 21, Verification = 21, verified≥3 count = 16 as used by CQ2) and the CQ3 divergence count, and emits the equivalent Cypher `MATCH` queries for a live Neo4j instance. | MIT |

## Reproducing the article's numbers

```bash
python3 b_graph_export.py --sources sources.csv --divergences divergences.csv
```

The output reproduces the node counts of Table 4 and the counts reported
in the Evaluation paragraph (21 register rows; 16 with a verified≥3
status; 1 single-source; 4 unverified-mainstream; 0 lost-apocryphal).
