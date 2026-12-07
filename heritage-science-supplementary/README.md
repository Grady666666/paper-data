# Supplementary data — paper B (revised submission)

Source attributed knowledge graph for the computational heritage of Qimen Dunjia and Meihua Yishu (Heritage Science, revised submission).
Licence: CC-BY 4.0 (data); MIT (scripts).

## Files

| Supplementary Data | File(s) | Content |
|---|---|---|
| 1 | `sources.csv` | Edition-attributed corpus, 44 items (title as printed, romanised title, attribution, lineage, school, witness, holding library, access date, source-level status, metadata note) |
| 2 | `divergences.csv` (21 rows), `attestations.csv` (108 records), `dependencies.csv` (11 edges) | Divergence register, position-level attestation records with stance role, locator and evidence strength, dependence table between witnesses |
| 3 | `symbols.csv` (87 symbols, 11 sets), `loci.csv` (10), `schools.csv` (8) | Controlled vocabularies |
| 4 | `graph_export.json`, `summary.json` | Exported graph instance (389 nodes, 609 relationships) and every number reported in the article |
| — | `cypher_load.cyp`, `cq_queries.cyp` | Neo4j load statements (UNWIND … MERGE with inline properties) and the six competency questions (plus CQ6b) |
| Codebook | `CODEBOOK.md` | Stance-role coding with worked examples and the reliability protocol |
| Reliability | `b_iaa.py`, `iaa_sample.csv`, `iaa_labels_coder_b.csv` | Seeded 30-record sample, coder-B template (to be filled), κ computation |

Scripts (Python 3, standard library only):

```
python b_graph_export.py      # rebuilds graph_export.json, summary.json, cypher_load.cyp,
                              # cq_queries.cyp, export_report.txt; simulates the CQs and checks
                              # every query against the exported schema (must print PASS)
python b_iaa.py sample        # regenerates the fixed 30-record sample and the blank coder-B template
python b_iaa.py kappa         # computes Cohen's kappa after stance_role_b is filled -> iaa_result.json
```

Loading the graph into Neo4j: run the statements of `cypher_load.cyp` in order (they are independent and idempotent), then `cq_queries.cyp`.

## Column conventions

* `sources.csv`: `source_status` ∈ {`verified`, `partial`, `disputed`}; `holding_library` = `unresolved` where the held copy is not identified; `access_date` is the date of the re-verification round and must be confirmed by the author before resubmission.
* `divergences.csv`: `locus_id` empty for the two rows without a single locus (DV-7, DV-12); rationales that invoke protocol rule 4 contain the string `protocol rule 4`.
* `attestations.csv`: `stance_role` ∈ {`asserts`, `grounds`, `parallel_locus`, `reports_variant`, `commentary`}; `evidence_strength` ∈ {`explicit`, `corroborating`}; `position` ∈ {`default`, `variant`, `v1`, `v2`}.
* `dependencies.csv`: columns `dependent_source`, `ancestor_source`, `basis`, `confidence` ∈ {`definitional`, `documented`, `presumed`}, `note`.
* CSV files are RFC 4180 (fields containing commas are quoted); UTF-8 with BOM.

## Rule identifiers in the graph

`R-<row>` for the default position (e.g. `R-DV-7`), `R-<row>-v` for a single variant (`R-DV-7-v`), `R-DV-15-v1` / `R-DV-15-v2` for the two variants of DV-15. Verification node ids are `V-` plus the rule id.

## Open items before resubmission (see AUTHOR-ACTION-LIST.md)

1. Locator of S29 (Qimen Dunjia yuanling jing) for the DV-7 variant: `juan to be supplied in re-verification`.
2. Confirmation of the five `presumed` dependence edges against each work's table of contents.
3. Access dates (`2026-12-07`).
4. Inter-coder round: fill `iaa_labels_coder_b.csv`, run `b_iaa.py kappa`, re-run `b_graph_export.py`.
