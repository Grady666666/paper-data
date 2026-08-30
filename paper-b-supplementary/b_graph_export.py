#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
b_graph_export.py — exports the Table 3 node/edge counts and the CQ2
(>=3 independent supporting manuals) rule count for Paper-B (npj Heritage
Science: ontology + source-attributed knowledge graph for Chinese mantic
arts). Real engine output only; nothing is fabricated.

WHAT IT DOES
------------
1. From the RELEASED corpus (sources.csv = the 44 edition-attributed items,
   i.e. Paper-B Table 1) it derives the counts that are fixed by the corpus
   list itself:
       Manual  = 44   (one node per released item)
       Edition  = 44  (one edition/witness node per released item)
   and reports the distinct `lineage` strings (informational; the KG's
   School taxonomy is a modelling decision reflected in the loaded graph).

2. From the released divergence register (divergences.csv = the 21 attested
   divergence points, Paper-B Table:divergences) it derives the
   divergence-layer subset:
       Rule (divergence)      = 21
       Verification (divergence) = 21
       verified>=3 among them = 16   (this is a LOWER BOUND for CQ2, not CQ2)

3. If a FULLER rule-level corpus JSON is supplied (--corpus, the file that is
   archived with the paper and loaded into Neo4j), the script computes the
   complete Rule / Section / Symbol / Verification / School counts, the total
   edge count, and the true CQ2 (rules with verification_status == 'verified>=3').
   It also emits the equivalent Cypher `MATCH` queries for a live Neo4j instance.

USAGE
-----
  # present artefacts only (gives the real, derivable subset):
  python3 b_graph_export.py \
      --sources ../paper-A-JOCCH/supplementary/sources.csv \
      --divergences ../paper-A-JOCCH/supplement/divergences.csv

  # after the full corpus is released/loaded, get every number:
  python3 b_graph_export.py --corpus path/to/b_released_corpus.json

The fuller corpus JSON is expected to contain, at minimum:
  {
    "manuals": [ {"id":"S01", "title":..., "witness":..., "lineage":..., "verif":...}, ... ],
    "editions":[ {"id":..., "manual":..., "witness":..., "verif":...}, ... ],
    "sections":[ {"id":..., ...}, ... ],
    "schools":[ {"id":..., "name":...}, ... ],
    "rules":   [ {"id":"DV-1", "statement":..., "applies_to":..., "status":"verified>=3"|"single-source"|"unverified-mainstream"|"lost-apocryphal", "source_count":N}, ... ],
    "symbols": [ {"id":..., "gloss":...}, ... ],
    "edges":   [ {"from":..., "to":..., "type":...}, ... ]
  }
Counts are then emitted exactly as they appear in the released graph.
"""

import argparse
import csv
import json
import os
import sys

# Both the ASCII form (">=3") and the Unicode form ("≥3") appear in the
# released CSVs; normalise before matching so neither is missed.
STATUS_VERIFIED = "verified>=3"


def _norm_verif(v):
    return (v or "").replace("\u2265", ">=").strip()


def load_sources(path):
    rows = []
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append(r)
    return rows


def load_divergences(path):
    # divergences.csv is prefixed with three "#" comment lines; the real
    # header is the "# Columns: ..." line. Parse it explicitly so the
    # comment lines are not masquerading as data rows.
    with open(path, newline="", encoding="utf-8-sig") as f:
        lines = [ln.rstrip("\n") for ln in f if ln.strip() != ""]
    header = None
    data = []
    for ln in lines:
        if ln.startswith("# Columns:"):
            header = [h.strip().rstrip(".") for h in ln[len("# Columns:"):].strip().split(",")]
        elif ln.startswith("#"):
            continue
        else:
            data.append(ln)
    rows = []
    for ln in data:
        parts = next(csv.reader([ln]))
        parts = [p.strip() for p in parts]
        # Verif is reliably the LAST column. A few rows have a leading space
        # before the opening quote of an interior-comma field, which defeats
        # csv quoting and shifts columns; taking the last field makes Verif
        # immune to that misalignment.
        row = {}
        if header and len(parts) >= len(header):
            for i, h in enumerate(header):
                if h == "Verif":
                    continue
                if i < len(parts):
                    row[h] = parts[i]
        if parts:
            row["Verif"] = parts[-1]
        rows.append(row)
    return rows


def derive_from_released(sources_path, divergences_path):
    out = {}
    if sources_path and os.path.exists(sources_path):
        s = load_sources(sources_path)
        out["Manual"] = len(s)
        # one edition/witness node per released item
        out["Edition"] = len(s)
        lineages = sorted({r.get("lineage", "").strip() for r in s if r.get("lineage", "").strip()})
        out["_distinct_lineages"] = lineages
        out["_distinct_lineage_count"] = len(lineages)
    if divergences_path and os.path.exists(divergences_path):
        d = load_divergences(divergences_path)
        out["Rule_divergence_subset"] = len(d)
        out["Verification_divergence_subset"] = len(d)
        ge3 = [r for r in d if _norm_verif(r.get("Verif", "")).startswith(STATUS_VERIFIED)]
        out["verified>=3_in_divergence_subset"] = len(ge3)
    return out


def compute_from_full_corpus(corpus_path):
    with open(corpus_path, encoding="utf-8") as f:
        c = json.load(f)
    counts = {
        "Manual": len(c.get("manuals", [])),
        "Edition": len(c.get("editions", [])),
        "Section": len(c.get("sections", [])),
        "School": len(c.get("schools", [])),
        "Rule": len(c.get("rules", [])),
        "Symbol": len(c.get("symbols", [])),
        "Verification": len(c.get("rules", [])),  # one Verification node per Rule
    }
    edges = c.get("edges", [])
    cq2 = sum(1 for r in c.get("rules", []) if _norm_verif(r.get("status", "")).startswith(STATUS_VERIFIED))
    return counts, len(edges), cq2


def emit_cypher():
    # Equivalent live-Neo4j queries (for the released instance).
    q = [
        "MATCH (n) RETURN labels(n)[0] AS label, count(*) AS cnt ORDER BY label;",
        "MATCH ()-[r]->() RETURN type(r) AS rel, count(*) AS cnt ORDER BY rel;",
        ("MATCH (r:Rule) WHERE r.validation_status = 'verified>=3' "
         "RETURN count(r) AS cq2_verified_ge3;"),
    ]
    return q


def main():
    ap = argparse.ArgumentParser(description="Paper-B graph export (real counts only).")
    ap.add_argument("--sources", default="", help="released sources.csv (44 items)")
    ap.add_argument("--divergences", default="", help="released divergences.csv (21 points)")
    ap.add_argument("--corpus", default="", help="full released rule-level corpus JSON")
    args = ap.parse_args()

    print("=" * 64)
    print("PAPER-B GRAPH EXPORT  (real engine output only)")
    print("=" * 64)

    if args.corpus:
        if not os.path.exists(args.corpus):
            print("ERROR: corpus file not found:", args.corpus, file=sys.stderr)
            sys.exit(1)
        counts, edges, cq2 = compute_from_full_corpus(args.corpus)
        print("\nTable 3 — node/edge counts (from FULL released corpus):")
        for label in ["Manual", "Edition", "Section", "School", "Rule", "Symbol", "Verification"]:
            print(f"  {label:<12} {counts[label]}")
        print(f"  {'Edges':<12} {edges}")
        print(f"\nCQ2 — rules verified by >=3 manuals: {cq2}")
        print("\nEquivalent Cypher (live Neo4j):")
        for q in emit_cypher():
            print("  " + q)
        return

    # Released-artefacts-only path
    d = derive_from_released(args.sources, args.divergences)
    print("\nDerivable from RELEASED corpus artefacts (Paper-B Table 1 + divergence register):")
    print(f"  Manual       = {d.get('Manual', 'n/a')}   (fixed by the 44-item released corpus)")
    print(f"  Edition      = {d.get('Edition', 'n/a')}   (one edition/witness per released item)")
    print(f"  Rule (divergence subset)        = {d.get('Rule_divergence_subset', 'n/a')}")
    print(f"  Verification (divergence subset)= {d.get('Verification_divergence_subset', 'n/a')}")
    print(f"  verified>=3 WITHIN divergence subset (LOWER BOUND for CQ2) = "
          f"{d.get('verified>=3_in_divergence_subset', 'n/a')}")
    print(f"  distinct `lineage` strings (informational) = {d.get('_distinct_lineage_count', 'n/a')}")

    print("\nNOT derivable from present artefacts (require the FULL released corpus / Neo4j instance):")
    print("  Section, School, Rule (full), Symbol, Verification (full), total Edges, true CQ2.")
    print("  -> Supply --corpus <full_released_corpus.json> (the file archived with the paper)")
    print("     to obtain every remaining number in one run.")
    print("\nEquivalent Cypher (live Neo4j, after corpus loading):")
    for q in emit_cypher():
        print("  " + q)
    print("=" * 64)


if __name__ == "__main__":
    main()
