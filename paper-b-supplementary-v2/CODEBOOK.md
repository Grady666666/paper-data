# Supplementary Codebook 1 — Stance-role coding of attestations

Companion to *Source attributed knowledge graph for the computational heritage of Qimen Dunjia and Meihua Yishu* (Heritage Science, revised submission). This codebook defines the four decisions a coder makes for every attestation record in `attestations.csv`, gives the decision procedure, worked examples taken from the released file, and the reliability protocol.

## 1. Unit of coding

An **attestation record** is one statement (or one group of statements) at one **locator** (manual, edition, juan) that bears on one **position** of one **register row**. A register row (`divergences.csv`) contains one default position and one or more variant positions. If the same passage bears on two positions of the same row, two records are created (one per position) and the role `parallel_locus` is used where appropriate (§3.4).

Every record therefore has the following fields (columns of `attestations.csv`):

| Column | Content | Controlled vocabulary |
|---|---|---|
| `register_id` | Register row | `DV-1` … `DV-17`, `MV-1` … `MV-4` |
| `position` | Position within the row | `default`, `variant` (`v1`, `v2` for the two variants of DV-15) |
| `source_id` | Corpus item (edition-attributed) | `S01` … `S44` (`sources.csv`) |
| `locator` | Where the statement is found | free text: `juan n: section` |
| `symbol_set` | Symbol set manipulated at the locus | identifier from `symbols.csv`, or empty for corpus-level rows |
| `stance_role` | What the source does with respect to the position | §3 |
| `evidence_strength` | How directly the statement is given | `explicit`, `corroborating` (§4) |
| `note` | Coder note | free text |

## 2. Decision procedure (four decisions per record)

1. **Does the passage state the position?** Read the passage against the wording of the position in `divergences.csv`. If the passage states the position as the source's own reading, go to decision 3 with role `asserts`. If it mentions the position only to report, comment on, or reject it, go to §3.2–3.5. If it states an underlying cosmological correspondence that the position presupposes but not the rule, use `grounds` (§3.3).
2. **What does the source do with the statement?** Choose the stance role (§3). This is the label subjected to the inter-coder reliability round.
3. **Where is the passage?** Record the edition (from `sources.csv`) and the locator with the juan number and the section title as printed. For commentaries, the locator ends in `: zhu` (interlinear commentary) or `: zhuwen`.
4. **Is the statement explicit or corroborating?** `explicit` if the source states the rule as a rule (an instruction, a definition, a worked example with the rule named). `corroborating` if the source states the outcome in passing, in a different context (for example a five-phase attribution from which the rule follows), or if the statement is indirect.

## 3. Stance roles

### 3.1 `asserts`
The source states the position as its own reading. Counts as a witness under R1, R2 and R3.

> **Example (DV-7, default).** `遁甲演義` (S18), juan shang: *甲辰在五，天禽為直符 … 乃寄在坤二宮* — the manual states that the *tianqin* star is lodged in *kun*-2. Role `asserts`, strength `explicit`.
>
> **Rule.** A commentary can also assert: where the interlinear commentary adopts a reading and proceeds on it, the role is `asserts`, not `commentary` (§8).

### 3.2 `reports_variant`
The source mentions the position as another's variant and does not adopt it. Does not count as a witness.

> **Example (DV-7, variant).** `御定奇門寶鑑` (S24), juan 2: the manual reports that some practitioners lodge the star in the north-east in the *yin* cycle (*yi ben*, "another school") and proceeds on the default reading. Role `reports_variant`. Records of this kind were counted as witnesses for the variant in the first submission; under R1 only the sources that assert the variant are counted.

### 3.3 `grounds`
The source attests an underlying cosmological correspondence that the position presupposes, but not the rule itself. Does not count as a witness. Used for foundational classics.

> **Example (MV-3, default).** `五行大義` (S08), juan 2: *sanshiliu yi*: the correspondence of the trigrams and the twelve branches. This grounds the trigram-to-branch reading of the response period but is not a Meihua rule. Role `grounds`. A pre-Song text cannot witness a rule of a system attributed to the Song.

### 3.4 `parallel_locus`
The source states the position at a different locus of the same work while stating the opposing position at the locus of the register row (an internal inconsistency between sections of one manual). Does not count as a witness for the position it is listed under.

> **Example (DV-4, variant).** `奇門遁甲秘笈大全` (S21), juan 2: *dipan*: the same locus states both readings. Role `parallel_locus`.
>
> **Example (DV-9, variant).** `御定奇門寶鑑` (S24), juan 3: *zhixing*: the manual gives the execution interval elsewhere in the same work, while distinguishing the two intervals at the locus of the row.

### 3.5 `commentary`
The position occurs only in the interlinear commentary of the cited edition, not in the base text. Does not count as a witness.

> **Example (DV-16, variant).** `御定奇門寶鑑` (S24), juan 1: *zhu*: alternative thresholds for the day count appear in the interlinear commentary, not in the base text. Role `commentary`.

## 4. Evidence strength

| Value | Definition |
|---|---|
| `explicit` | The rule is stated as an instruction, definition or worked example with the rule named. |
| `corroborating` | The outcome is stated in passing or follows from an attribution given in another context (e.g. `景祐遁甲符應經` S09 and `武經總要` S40 on the central palace: five-phase attribution from which the residence in *kun*-2 follows). |

Evidence strength is recorded but does not change the witness count; it is reported by CQ1 and used to order results.

## 5. Dependence edges (`dependencies.csv`)

A separate table records dependence between witnesses: `definitional` (two commentaries on one base text; several manuals by one author), `documented` (an encyclopaedic compilation reproduces an earlier text, with the reproduced text named), `presumed` (court and late compilations and treatises of the hymn tradition; basis stated, awaiting confirmation against each work's table of contents). Edges are directed from the dependent work to the base text. R2 collapses `definitional` and `documented` edges; R3 also collapses `presumed` edges.

## 6. Counting regimes and statuses

| Regime | Witnesses counted |
|---|---|
| R0 count-only | Every record listed on the position's side, whatever its role |
| R1 role-aware | Records with role `asserts` |
| R2 genealogical | R1, with witnesses linked by `definitional`/`documented` edges collapsed into one lineage (bridging through a base text cited in the same row is allowed) |
| R3 strict | R2 plus `presumed` edges |

Status from the count *n*: `verified>=3` (n ≥ 3), `corroborated-2` (n = 2), `single-source` (n = 1), `reported-only` (n = 0). Rationale overrides: `unverified-mainstream` (protocol rule 4: DV-1, DV-10, MV-2, MV-4) and `lost-apocryphal` (none in the register). The primary status is the R2 status.

## 7. Reliability protocol

* Sample: 30 attestation records, fixed by `b_iaa.py sample` with a seed: one record for each of the 22 variant positions plus 8 further records covering both systems and all five stance roles (`iaa_sample.csv`).
* Worked examples: every example in §3 is drawn from an attestation record that is **not** part of the 30-record sample, so that the coder is never shown the answer to a sampled record.
* Design: intra-coder test-retest. The author re-codes the same 30 records from the cited editions, blind to the original labels and after an interval, recording the second labelling in `iaa_labels_retest.csv` (shuffled record order, no author labels shown). A second human coder could not be arranged for this release; the article states this as a limitation.
* Statistic: Cohen's κ on the stance-role label, with an asymptotic 95% confidence interval and a percentile bootstrap interval (2,000 resamples), interpreted on the Landis–Koch scale. Run `b_iaa.py kappa` after `stance_role_retest` is filled; the script writes `iaa_result_retest.json` (κ, agreement, confusion matrix, list of disagreements).
* Disagreements are resolved by re-reading the passage at the locator; the resolved labels replace the author's labels in `attestations.csv`, and `b_graph_export.py` is re-run so that every count and status in the article is recomputed.

## 8. Boundaries between roles that are easy to confuse

| Situation | Role |
|---|---|
| The source quotes a variant in order to reject it | `reports_variant` |
| The source gives a rule in the base text and a different reading in its commentary | base text: `asserts` for the base-text position; commentary: `commentary` for the other position |
| Two sections of one manual give different rules at different loci | `asserts` at the locus of the row; `parallel_locus` for the other locus |
| A foundational classic gives the cosmological correspondence the rule rests on | `grounds` |
| A modern scholarly study describes the rules of a school | not admitted as an attestation (protocol rule 6); modern studies are corpus items only |
