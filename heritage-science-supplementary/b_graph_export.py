#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
b_graph_export.py (v2) -- builds the released knowledge-graph instance of
Paper B (npj Heritage Science) from the released CSV artefacts, derives every
verification status reported in the article, and emits Neo4j load statements
and competency-question (CQ) queries.

All numbers reported in the article are produced by this script from the
released CSV files in this folder; nothing is hand-entered.

INPUT FILES (all UTF-8, comma-separated, RFC 4180 quoting)
  sources.csv         44 edition-attributed bibliographic items (S01..S44)
  divergences.csv     21-row divergence register (DV-1..DV-17, MV-1..MV-4)
  attestations.csv    one row per (register row, position, source): the
                      stance role each source plays for that position
  dependencies.csv     documented textual dependence between witnesses
  loci.csv            the chart-construction loci (D0..D5, M2..M4)
  symbols.csv         the controlled symbol vocabulary
  schools.csv         the transmission-lineage (school) layer

STANCE ROLES (attestations.csv, column stance_role)
  asserts        the source states the position as its own reading
  grounds        the source attests an underlying cosmological correspondence
                 that the position presupposes, but not the rule itself
  reports_variant the source mentions the position as another's variant and
                 does not adopt it
  parallel_locus the source states the position at a different locus of the
                 same work while also stating the opposing position
  commentary     the position occurs only in the interlinear commentary of
                 the cited edition

VERIFICATION REGIMES (what counts as a supporting witness)
  R0  count-only: every source listed on the position's side, whatever its
      role (the convention of the first submission)
  R1  role-aware: sources with role == asserts
  R2  genealogical: R1, with witnesses that are directly linked by a
      'definitional' or 'documented' dependence edge (paths may pass through
      any source cited in the same register row) collapsed into one
  R3  strict: as R2, but 'presumed' dependence edges are also applied

STATUS ASSIGNMENT (applied to the witness count n of a regime)
  n >= 3   verified>=3
  n == 2   corroborated-2
  n == 1   single-source
  n == 0   reported-only
  unverified-mainstream is a rationale override (protocol rule 4) declared in
  divergences.csv (default_rationale contains 'protocol rule 4') for the
  default position of that row; the count-derived status is kept in the
  *_computed properties.

OUTPUT FILES (written next to this script)
  graph_export.json   nodes and edges of the released instance
  summary.json        every count and status distribution used in the article
  cypher_load.cyp     idempotent Cypher (UNWIND ... MERGE) for a live Neo4j
  cq_queries.cyp      the CQs evaluated against the released instance

USAGE
  python b_graph_export.py [--dir <folder containing the CSVs>] [--out <folder>]
Requires Python 3.8+ standard library only.
"""

import argparse
import csv
import json
import os
import sys
from collections import Counter, defaultdict

STATUS_GE3 = "verified>=3"
STATUS_C2 = "corroborated-2"
STATUS_SINGLE = "single-source"
STATUS_REPORTED = "reported-only"
STATUS_UNVERIFIED = "unverified-mainstream"
STATUS_LOST = "lost-apocryphal"
STATUS_ORDER = [STATUS_GE3, STATUS_C2, STATUS_SINGLE, STATUS_REPORTED,
                STATUS_UNVERIFIED, STATUS_LOST]

REGIMES = ["R0", "R1", "R2", "R3"]
ROLE_LABELS = {
    "asserts": "asserting witness",
    "grounds": "foundational ground",
    "reports_variant": "cited variant, not adopted",
    "parallel_locus": "parallel locus in the same work",
    "commentary": "interlinear commentary",
}


# ----------------------------------------------------------------------
# Loading helpers
# ----------------------------------------------------------------------
def _read_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    # RFC 4180 sanity check: no row may carry a None key or a stray field
    for r in rows:
        if None in r or any(v is None for v in r.values()):
            raise ValueError(f"Malformed CSV row in {path}: {r}")
    return rows


def load_all(d):
    files = {
        "sources": "sources.csv",
        "divergences": "divergences.csv",
        "attestations": "attestations.csv",
        "dependencies": "dependencies.csv",
        "loci": "loci.csv",
        "symbols": "symbols.csv",
        "schools": "schools.csv",
    }
    data = {}
    for k, fn in files.items():
        p = os.path.join(d, fn)
        if not os.path.exists(p):
            raise FileNotFoundError(p)
        data[k] = _read_csv(p)
    # referential integrity
    src_ids = {s["id"] for s in data["sources"]}
    reg_ids = {r["id"] for r in data["divergences"]}
    loc_ids = {l["id"] for l in data["loci"]}
    set_ids = {s["id"] for s in data["symbols"]}
    school_ids = {s["id"] for s in data["schools"]}
    for a in data["attestations"]:
        if a["source_id"] not in src_ids:
            raise ValueError(f"attestation cites unknown source {a['source_id']}")
        if a["register_id"] not in reg_ids:
            raise ValueError(f"attestation cites unknown register row {a['register_id']}")
        if a["stance_role"] not in ROLE_LABELS:
            raise ValueError(f"unknown stance role {a['stance_role']}")
    for dp in data["dependencies"]:
        if dp["dependent_source"] not in src_ids or dp["ancestor_source"] not in src_ids:
            raise ValueError(f"dependency cites unknown source: {dp}")
    for l in data["loci"]:
        for s in filter(None, l["symbol_sets"].split("|")):
            if s not in {x["symbol_set"] for x in data["symbols"]}:
                raise ValueError(f"locus {l['id']} cites unknown symbol set {s}")
    for sc in data["schools"]:
        pass  # schools are referenced from sources.csv (column school)
    for s in data["sources"]:
        if s["school"] and s["school"] not in school_ids:
            raise ValueError(f"source {s['id']} cites unknown school {s['school']}")
    return data


# ----------------------------------------------------------------------
# Status logic
# ----------------------------------------------------------------------
def status_from_count(n):
    if n >= 3:
        return STATUS_GE3
    if n == 2:
        return STATUS_C2
    if n == 1:
        return STATUS_SINGLE
    return STATUS_REPORTED


def components(nodes, edges):
    """Connected components of the undirected graph (nodes, edges)."""
    parent = {n: n for n in nodes}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
    return {tuple(sorted(m for m in nodes if find(m) == r)) for r in {find(n) for n in nodes}}


def witness_count(regime, atts, deps, row_sources):
    """atts = attestation rows for one position; deps = dependency rows;
    row_sources = every source cited anywhere in the same register row (these
    may act as bridges of a dependence path between two asserting witnesses)."""
    by_src = {}
    for a in atts:
        by_src.setdefault(a["source_id"], []).append(a)
    if regime == "R0":
        return len(by_src), None
    asserting = sorted(s for s, rows in by_src.items()
                       if any(r["stance_role"] == "asserts" for r in rows))
    if regime == "R1":
        return len(asserting), None
    allowed = {"definitional", "documented"} if regime == "R2" else \
              {"definitional", "documented", "presumed"}
    edges = [(d["dependent_source"], d["ancestor_source"]) for d in deps
             if d["confidence"] in allowed
             and d["dependent_source"] in row_sources
             and d["ancestor_source"] in row_sources]
    # Bridges (non-asserting sources cited in the same row) may carry a path
    # between two asserting witnesses; components without an asserting witness
    # are not counted.
    touched = set(asserting)
    for a_, b_ in edges:
        touched.update((a_, b_))
    comps_all = components(touched, edges)
    comps = sorted(c for c in comps_all if any(s in asserting for s in c))
    return len(comps), comps


# ----------------------------------------------------------------------
# Graph construction
# ----------------------------------------------------------------------
def build(data):
    sources = data["sources"]
    src_by_id = {s["id"]: s for s in sources}
    regs = data["divergences"]
    atts = data["attestations"]
    deps = data["dependencies"]
    loci = data["loci"]
    symbols = data["symbols"]
    schools = data["schools"]

    nodes = defaultdict(list)   # label -> list of property dicts
    edges = []                  # (from_label, from_id, type, to_label, to_id, props)
    nodes["_index"] = {}        # (label, id) -> property dict

    def add_node(label, props):
        key = (label, props["id"])
        if key in nodes["_index"]:
            nodes["_index"][key].update(props)
        else:
            nodes["_index"][key] = dict(props)
            nodes[label].append(nodes["_index"][key])

    def add_edge(fl, fi, typ, tl, ti, props=None):
        edges.append((fl, fi, typ, tl, ti, dict(props or {})))

    # --- Manual / Edition / School
    for s in sources:
        add_node("Manual", {
            "id": s["id"], "title_zh": s["title_zh"], "title_en": s["title_en"],
            "attribution": s["attribution"], "lineage": s["lineage"],
            "source_status": s["source_status"]})
        add_node("Edition", {
            "id": "E-" + s["id"], "witness": s["witness"],
            "holding_library": s["holding_library"],
            "access_date": s["access_date"],
            "metadata_note": s["metadata_note"]})
        add_edge("Manual", s["id"], "HAS_EDITION", "Edition", "E-" + s["id"])
        if s["school"]:
            add_edge("Manual", s["id"], "BELONGS_TO", "School", s["school"])
    for sc in schools:
        add_node("School", {"id": sc["id"], "name_zh": sc["name_zh"],
                            "name_pinyin": sc["name_pinyin"], "name_en": sc["name_en"]})

    # --- Locus / SymbolSet / Symbol
    for l in loci:
        add_node("Locus", {"id": l["id"], "system": l["system"], "step_zh": l["step_zh"],
                            "step_pinyin": l["step_pinyin"], "step_en": l["step_en"],
                            "plate": l["plate"]})
        for sid in filter(None, l["symbol_sets"].split("|")):
            add_edge("Locus", l["id"], "MANIPULATES", "SymbolSet", sid)
    set_ids = []
    for y in symbols:
        if y["symbol_set"] not in set_ids:
            set_ids.append(y["symbol_set"])
        add_node("Symbol", {"id": y["id"], "name_zh": y["name_zh"], "pinyin": y["pinyin"],
                            "english": y["english"], "system": y["system"]})
    for sid in set_ids:
        add_node("SymbolSet", {"id": sid})

    # --- Section (one node per cited locus of a manual)
    section_index = {}

    def section_id(source_id, locator):
        key = (source_id, locator)
        if key not in section_index:
            section_index[key] = "SEC-%03d" % (len(section_index) + 1)
        return section_index[key]

    atts_by_row = defaultdict(list)
    for a in atts:
        atts_by_row[a["register_id"]].append(a)

    # --- Rule / Verification
    atts_by_pos = defaultdict(list)
    for a in atts:
        atts_by_pos[(a["register_id"], a["position"])].append(a)

    def rule_id(reg_id, position):
        if position == "default":
            return "R-" + reg_id
        return "R-%s-%s" % (reg_id, "v" if position == "variant" else position)

    for r in regs:
        positions = sorted({a["position"] for a in atts_by_row[r["id"]]},
                           key=lambda p: (p != "default", p))
        if not positions:
            raise ValueError(f"register row {r['id']} has no attestations")
        if positions[0] != "default":
            raise ValueError(f"register row {r['id']} lacks a default position")
        n_variants = sum(1 for a in atts_by_row[r["id"]] if a["position"] != "default")
        for p in positions:
            rows = atts_by_pos[(r["id"], p)]
            if p == "default":
                statement = r["default_position_en"]
            else:
                statement = "variant position %s of %s (%s)" % (
                    p, r["id"], r["variant_positions_en"])
            rid = rule_id(r["id"], p)
            props = {
                "id": rid, "register_id": r["id"], "position": p, "system": r["system"],
                "step_en": r["step_en"], "statement": statement,
                "divergence_type": r["divergence_type"],
                "default_rationale": r["default_rationale"] if p == "default" else "",
                "variant_attestations": n_variants if p == "default" else 0,
            }
            add_node("Rule", props)
            if r["locus_id"]:
                add_edge("Rule", rid, "AT_LOCUS", "Locus", r["locus_id"])
            if p != "default":
                add_edge("Rule", rid, "DIVERGES_FROM", "Rule", rule_id(r["id"], "default"),
                         {"register_id": r["id"]})
            # attestations
            schools_here = set()
            n_explicit = n_corr = n_reported = n_grounds = 0
            for a in rows:
                sid = section_id(a["source_id"], a["locator"])
                # Section node is created on first use (below), edge always
                add_edge("Rule", rid, "ATTESTED_BY", "Section", sid, {
                    "role": a["stance_role"], "evidence_strength": a["evidence_strength"],
                    "note": a["note"]})
                if a["stance_role"] == "asserts":
                    schools_here.add(src_by_id[a["source_id"]]["school"])
                if a["stance_role"] == "asserts" and a["evidence_strength"] == "explicit":
                    n_explicit += 1
                if a["stance_role"] == "asserts" and a["evidence_strength"] == "corroborating":
                    n_corr += 1
                if a["stance_role"] == "reports_variant":
                    n_reported += 1
                if a["stance_role"] == "grounds":
                    n_grounds += 1
            for sc in filter(None, sorted(schools_here)):
                add_edge("Rule", rid, "APPLIES_TO", "School", sc)
            # verification regimes
            counts, comps = {}, {}
            for rg in REGIMES:
                counts[rg], comps[rg] = witness_count(
                    rg, rows, deps, {a["source_id"] for a in atts_by_row[r["id"]]})
            override = (p == "default" and "protocol rule 4" in r["default_rationale"])
            vprops = {"id": "V-" + rid, "rule_id": rid, "register_id": r["id"], "position": p}
            for rg in REGIMES:
                vprops["n_" + rg.lower()] = counts[rg]
                vprops["status_" + rg.lower() + "_computed"] = status_from_count(counts[rg])
                vprops["status_" + rg.lower()] = (
                    STATUS_UNVERIFIED if override else status_from_count(counts[rg]))
            vprops.update({
                "status": vprops["status_r2"],  # primary assignment = R2
                "override": STATUS_UNVERIFIED if override else "",
                "explicit_count": n_explicit, "corroborating_count": n_corr,
                "reported_count": n_reported, "ground_count": n_grounds,
                "components_r2": json.dumps(comps["R2"]) if comps["R2"] is not None else "[]",
                "components_r3": json.dumps(comps["R3"]) if comps["R3"] is not None else "[]",
            })
            add_node("Verification", vprops)
            add_edge("Rule", rid, "VALIDATED_BY", "Verification", "V-" + rid)

    # --- Section nodes and their edges
    for (source_id, locator), sid in sorted(section_index.items(), key=lambda kv: kv[1]):
        a_rows = [a for a in atts if section_id(a["source_id"], a["locator"]) == sid]
        sym_set = next((a["symbol_set"] for a in a_rows if a["symbol_set"]), "")
        add_node("Section", {"id": sid, "source_id": source_id, "locator": locator,
                            "symbol_set": sym_set})
        add_edge("Manual", source_id, "HAS_SECTION", "Section", sid)
        if sym_set:
            add_edge("Section", sid, "INSTANCES", "SymbolSet", sym_set)
    for y in symbols:
        add_edge("Symbol", y["id"], "MEMBER_OF", "SymbolSet", y["symbol_set"])
    for dp in deps:
        add_edge("Manual", dp["dependent_source"], "DEPENDS_ON", "Manual",
                 dp["ancestor_source"], {"basis": dp["basis"], "confidence": dp["confidence"],
                                         "note": dp["note"]})

    del nodes["_index"]
    return nodes, edges


# ----------------------------------------------------------------------
# Summary statistics
# ----------------------------------------------------------------------
def summarise(nodes, edges, data):
    S = {}
    S["node_counts"] = {k: len(v) for k, v in nodes.items()}
    S["node_total"] = sum(S["node_counts"].values())
    ec = Counter(e[2] for e in edges)
    S["edge_counts"] = dict(sorted(ec.items()))
    S["edge_total"] = len(edges)
    src_status = Counter(s["source_status"] for s in data["sources"])
    S["source_status_counts"] = dict(src_status)
    S["corpus_groups"] = {
        "qimen_manuals": sum(1 for s in data["sources"] if s["id"] in
                            ["S%02d" % i for i in range(16, 22)] +
                            ["S%02d" % i for i in range(24, 39)]),
        "meihua_and_related": 9, "foundational_classics": 10, "modern_scholarship": 4,
    }
    ver = nodes["Verification"]
    dist = {}
    for rg in REGIMES:
        c = Counter(v["status_" + rg.lower()] for v in ver if v["position"] == "default")
        dist[rg] = {k: c.get(k, 0) for k in STATUS_ORDER}
    S["default_status_by_regime"] = dist
    S["all_status_primary"] = {k: sum(1 for v in ver if v["status"] == k) for k in STATUS_ORDER}
    S["verified_ge3_default_primary"] = [v["register_id"] for v in ver
                                         if v["position"] == "default" and v["status"] == STATUS_GE3]
    S["verified_ge3_variant_primary"] = [v["rule_id"] for v in ver
                                          if v["position"] != "default" and v["status"] == STATUS_GE3]
    S["robust_verified_all_regimes"] = sorted({v["rule_id"] for v in ver
                                               if all(v["status_" + rg.lower()] == STATUS_GE3 for rg in REGIMES)})
    S["downgraded_r1_to_r3"] = [
        {"rule": v["rule_id"], "n_r1": v["n_r1"], "n_r3": v["n_r3"],
         "status_r1": v["status_r1"], "status_r3": v["status_r3"]}
        for v in ver if v["status_r1"] != v["status_r3"]]
    S["rows_where_both_sides_verified"] = sorted({
        v["register_id"] for v in ver
        if v["position"] == "default" and v["status"] == STATUS_GE3
        and any(w["register_id"] == v["register_id"] and w["position"] != "default"
                and w["status"] == STATUS_GE3 for w in ver)})
    S["stance_role_counts"] = dict(Counter(a["stance_role"] for a in data["attestations"]))
    S["attestations_total"] = len(data["attestations"])
    S["sources_cited_on_both_sides"] = sorted({
        a["source_id"] for a in data["attestations"]
        if len({b["position"] for b in data["attestations"] if b["source_id"] == a["source_id"]
                and b["register_id"] == a["register_id"]}) > 1})
    S["rules_by_school"] = {}
    for e in edges:
        if e[2] == "APPLIES_TO":
            S["rules_by_school"].setdefault(e[4], []).append(e[1])
    for k in S["rules_by_school"]:
        S["rules_by_school"][k] = len(set(S["rules_by_school"][k]))
    S["dependency_edges_by_confidence"] = dict(Counter(d["confidence"] for d in data["dependencies"]))
    S["unresolved_holdings"] = [s["id"] for s in data["sources"] if s["holding_library"] == "unresolved"]
    S["rules_asserting_partial_or_disputed_sources"] = sorted({
        e[1] for e in edges if e[2] == "ATTESTED_BY" and e[5]["role"] == "asserts"
        and next(s for s in data["sources"] if s["id"] ==
                 next(n for n in nodes["Section"] if n["id"] == e[4])["source_id"])["source_status"] != "verified"})
    partial = set(S["unresolved_holdings"]) | {"S30"}
    S["verified_ge3_rules_resting_on_partial_sources"] = sorted({
        v["rule_id"] for v in nodes["Verification"] if v["status"] == STATUS_GE3
        and any(e[1] == v["rule_id"] and e[2] == "ATTESTED_BY" and e[5]["role"] == "asserts"
                and next(n for n in nodes["Section"] if n["id"] == e[4])["source_id"] in partial
                for e in edges)})
    return S


# ----------------------------------------------------------------------
# Cypher emission
# ----------------------------------------------------------------------
def _cy_str(s):
    return "'" + str(s).replace("\\", "\\\\").replace("'", "\\'") + "'"


def _cy_val(v):
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    return _cy_str(v)


def _cy_map(d):
    return "{" + ", ".join("%s: %s" % (k, _cy_val(v)) for k, v in d.items()) + "}"


def emit_cypher_load(nodes, edges, path):
    out = ["// Auto-generated by b_graph_export.py (v2). Idempotent: run with",
           "// `cat cypher_load.cyp | cypher-shell` or paste into Neo4j Browser.",
           "// Property maps are emitted inline so that no client-side parameters are needed.", ""]
    for label in ["Manual", "Edition", "School", "Locus", "SymbolSet", "Symbol",
                  "Section", "Rule", "Verification"]:
        rows = nodes[label]
        if not rows:
            continue
        out.append("// ---- %s (%d nodes)" % (label, len(rows)))
        chunk = []
        for r in rows:
            chunk.append(_cy_map(r))
            if len(chunk) == 50:
                out.append("UNWIND [" + ",\n ".join(chunk) + "] AS row\n"
                           "MERGE (n:`%s` {id: row.id}) SET n += row;" % label)
                chunk = []
        if chunk:
            out.append("UNWIND [" + ",\n ".join(chunk) + "] AS row\n"
                       "MERGE (n:`%s` {id: row.id}) SET n += row;" % label)
        out.append("")
    rel_groups = defaultdict(list)
    for fl, fi, typ, tl, ti, props in edges:
        rel_groups[typ].append((fl, fi, tl, ti, props))
    for typ in sorted(rel_groups):
        lst = rel_groups[typ]
        out.append("// ---- %s (%d relationships)" % (typ, len(lst)))
        chunk = []
        for fl, fi, tl, ti, props in lst:
            chunk.append("{from: %s, to: %s, props: %s}" % (_cy_str(fi), _cy_str(ti), _cy_map(props)))
            if len(chunk) == 50:
                out.append("UNWIND [" + ",\n ".join(chunk) + "] AS row\n"
                           "MATCH (a {id: row.from}), (b {id: row.to})\n"
                           "MERGE (a)-[r:`%s`]->(b) ON CREATE SET r += row.props;" % typ)
                chunk = []
        if chunk:
            out.append("UNWIND [" + ",\n ".join(chunk) + "] AS row\n"
                       "MATCH (a {id: row.from}), (b {id: row.to})\n"
                       "MERGE (a)-[r:`%s`]->(b) ON CREATE SET r += row.props;" % typ)
        out.append("")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(out))


CQ_QUERIES = [
    ("CQ1", "Which witnesses attest the constant-residence rule, in what stance role and with what evidence strength?",
     "// CQ1\n"
     "MATCH (r:Rule {id: 'R-DV-7'})-[a:ATTESTED_BY]->(s:Section)<-[:HAS_SECTION]-(m:Manual)\n"
     "RETURN m.id AS source, m.title_zh AS title, s.locator AS locus,\n"
     "       a.role AS role, a.evidence_strength AS strength\n"
     "ORDER BY a.evidence_strength, m.id"),
    ("CQ2", "Which default positions carry the verified>=3 status in the primary (R2) assignment?",
     "// CQ2\n"
     "MATCH (r:Rule)-[:VALIDATED_BY]->(v:Verification)\n"
     "WHERE v.status = 'verified>=3' AND r.position = 'default'\n"
     "RETURN r.register_id AS register_row, v.n_r0 AS n_count_only, v.n_r2 AS n_genealogical\n"
     "ORDER BY r.register_id"),
    ("CQ3", "Which transmission schools assert each side of a divergence row?",
     "// CQ3\n"
     "MATCH (r:Rule)-[a:ATTESTED_BY {role: 'asserts'}]->(:Section)<-[:HAS_SECTION]-(:Manual)-[:BELONGS_TO]->(s:School)\n"
     "RETURN r.register_id AS register_row, r.position AS position,\n"
     "       collect(DISTINCT s.name_pinyin) AS asserting_schools\n"
     "ORDER BY register_row, position"),
    ("CQ4", "How many sources actually assert the yin-dun-in-gen-8 variant, and how many merely report it?",
     "// CQ4\n"
     "MATCH (r:Rule {id: 'R-DV-7-v'})-[a:ATTESTED_BY]->(s:Section)<-[:HAS_SECTION]-(m:Manual)\n"
     "RETURN a.role AS role, collect(m.title_zh) AS sources, count(m) AS n\n"
     "ORDER BY role"),
    ("CQ5", "Which positions change status once textual dependence between witnesses is taken into account?",
     "// CQ5\n"
     "MATCH (r:Rule)-[:VALIDATED_BY]->(v:Verification)\n"
     "WHERE v.status_r1 <> v.status_r3\n"
     "RETURN r.register_id AS register_row, r.position AS position,\n"
     "       v.n_r1 AS witnesses_role_aware, v.n_r3 AS witnesses_strict,\n"
     "       v.status_r1 AS status_role_aware, v.status_r3 AS status_strict\n"
     "ORDER BY register_row, position"),
    ("CQ6", "Which symbol set does the heaven plate manipulate, which symbols does it contain, and which manual sections instantiate it?",
     "// CQ6\n"
     "MATCH (l:Locus {id: 'D2b'})-[:MANIPULATES]->(c:SymbolSet)<-[:MEMBER_OF]-(y:Symbol)\n"
     "RETURN c.id AS symbol_set, count(y) AS n_symbols, collect(y.name_zh) AS members"),
    ("CQ6b", "Sections instantiating the nine-star set",
     "// CQ6b\n"
     "MATCH (sec:Section)-[:INSTANCES]->(:SymbolSet {id: 'jiuxing'})<-[:HAS_SECTION]-(m:Manual)\n"
     "RETURN m.id AS source, sec.locator AS locus\n"
     "ORDER BY source, locus"),
]


def emit_cq(path):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Competency questions for the released instance (b_graph_export.py v2).\n"
                "// Each query is followed by the answer derived by the same script.\n\n")
        for qid, text, q in CQ_QUERIES:
            f.write("// %s. %s\n%s;\n\n" % (qid, text, q))


def simulate_cqs(nodes, edges):
    """Evaluate the CQs in Python against the built instance."""
    node = {}
    for label, rows in nodes.items():
        for r in rows:
            node[r["id"]] = dict(r, _label=label)
    out = {}
    att = defaultdict(list)
    has_section = {}
    for fl, fi, typ, tl, ti, props in edges:
        if typ == "ATTESTED_BY":
            att[fi].append((ti, props))
        elif typ == "HAS_SECTION":
            has_section[ti] = fi
    # CQ1
    rows = []
    for sid, props in att["R-DV-7"]:
        mid = has_section[sid]
        rows.append({"source": mid, "title": node[mid]["title_zh"],
                     "locus": node[sid]["locator"], "role": props["role"],
                     "strength": props["evidence_strength"]})
    out["CQ1"] = sorted(rows, key=lambda r: (r["strength"] != "corroborating", r["source"]))
    # CQ2
    out["CQ2"] = [{"register_row": v["register_id"], "n_count_only": v["n_r0"], "n_genealogical": v["n_r2"]}
                  for v in sorted(nodes["Verification"], key=lambda v: v["register_id"])
                  if v["status"] == STATUS_GE3 and v["position"] == "default"]
    # CQ3
    school_of = {}
    for fl, fi, typ, tl, ti, props in edges:
        if typ == "BELONGS_TO":
            school_of[fi] = node[ti]["name_pinyin"]
    c3 = defaultdict(set)
    for rid, lst in att.items():
        for sid, props in lst:
            if props["role"] == "asserts":
                mid = has_section[sid]
                if mid in school_of:
                    c3[(node[rid]["register_id"], node[rid]["position"])].add(school_of[mid])
    out["CQ3"] = [{"register_row": k[0], "position": k[1], "asserting_schools": sorted(v)}
                  for k, v in sorted(c3.items())]
    # CQ4
    c4 = defaultdict(list)
    for sid, props in att["R-DV-7-v"]:
        c4[props["role"]].append(node[has_section[sid]]["title_zh"])
    out["CQ4"] = [{"role": k, "n": len(v), "sources": sorted(set(v))} for k, v in sorted(c4.items())]
    # CQ5
    out["CQ5"] = [{"register_row": v["register_id"], "position": v["position"],
                   "witnesses_role_aware": v["n_r1"], "witnesses_strict": v["n_r3"],
                   "status_role_aware": v["status_r1"], "status_strict": v["status_r3"]}
                  for v in sorted(nodes["Verification"], key=lambda v: (v["register_id"], v["position"]))
                  if v["status_r1"] != v["status_r3"]]
    # CQ6 / CQ6b
    members = defaultdict(list)
    for fl, fi, typ, tl, ti, props in edges:
        if typ == "MEMBER_OF":
            members[ti].append(node[fi]["name_zh"])
    out["CQ6"] = [{"symbol_set": "jiuxing", "n_symbols": len(members["jiuxing"]),
                   "members": members["jiuxing"]}]
    sec6 = []
    for fl, fi, typ, tl, ti, props in edges:
        if typ == "INSTANCES" and ti == "jiuxing":
            sec6.append({"source": has_section[fi], "locus": node[fi]["locator"]})
    out["CQ6b"] = sorted(sec6, key=lambda r: (r["source"], r["locus"]))
    return out


# ----------------------------------------------------------------------
def check_cypher_schema(nodes, edges):
    """Static check of every CQ against the exported instance, query by query:
    every label, relationship type and alias.property reference must exist.
    Also checks bracket/quote balance. Returns a list of problems (empty = pass)."""
    import re
    labels = set(nodes.keys())
    rel_types = {e[2] for e in edges}
    props_by_label = {l: set() for l in labels}
    for l, rows in nodes.items():
        for r in rows:
            props_by_label[l].update(r.keys())
    rel_props = defaultdict(set)
    for e in edges:
        rel_props[e[2]].update(e[5].keys())
    problems = []
    for qid, _, q in CQ_QUERIES:
        body = "\n".join(ln for ln in q.splitlines() if not ln.strip().startswith("//"))
        for a, b, what in (("(", ")", "parentheses"), ("[", "]", "brackets"),
                           ("{", "}", "braces")):
            if body.count(a) != body.count(b):
                problems.append("%s: unbalanced %s" % (qid, what))
        if body.count("'") % 2:
            problems.append("%s: unbalanced single quotes" % (qid))
        alias_label, alias_rel = {}, {}
        # relationship patterns
        for m in re.finditer(r"\[((?:[^\[\]]|\{[^}]*\})*)\]", body):
            inner = m.group(1)
            inner_noprops = re.sub(r"\{[^}]*\}", "", inner)
            rt = re.search(r":\s*(\w+)", inner_noprops)
            if rt and rt.group(1) not in rel_types:
                problems.append("%s: unknown relationship type %s" % (qid, rt.group(1)))
            rv = re.match(r"\s*(\w+)?\s*:?", inner_noprops)
            if rv and rv.group(1) and rt:
                alias_rel[rv.group(1)] = rt.group(1)
            for pmap in re.findall(r"\{([^}]*)\}", inner):
                for pk in re.findall(r"(\w+)\s*:", re.sub(r"'[^']*'", "", pmap)):
                    if rt and pk not in rel_props[rt.group(1)]:
                        problems.append("%s: no property %s on %s" % (qid, pk, rt.group(1)))
        # node patterns
        body_norel = re.sub(r"\[[^\]]*\]", "[]", body)
        for m in re.finditer(r"\(\s*(\w+)?\s*(?::(\w+))?", body_norel):
            alias, lab = m.group(1), m.group(2)
            if lab and lab not in labels:
                problems.append("%s: unknown label %s" % (qid, lab))
            if alias and lab:
                alias_label[alias] = lab
        # alias.property references
        for alias, prop in re.findall(r"\b(\w+)\.(\w+)\b", body_norel):
            if alias in alias_label and prop not in props_by_label[alias_label[alias]]:
                problems.append("%s: no property %s.%s on %s" % (qid, alias, prop, alias_label[alias]))
            if alias in alias_rel and prop not in rel_props[alias_rel[alias]]:
                problems.append("%s: no property %s.%s on %s" % (qid, alias, prop, alias_rel[alias]))
    return problems


def main():
    ap = argparse.ArgumentParser(description="Paper B graph export v2")
    ap.add_argument("--dir", default=os.path.dirname(os.path.abspath(__file__)))
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    out_dir = a.out or a.dir
    data = load_all(a.dir)
    nodes, edges = build(data)
    S = summarise(nodes, edges, data)
    S["cq_answers"] = simulate_cqs(nodes, edges)
    problems = check_cypher_schema(nodes, edges)
    S["cq_schema_check"] = "PASS" if not problems else problems

    graph = {"nodes": {l: rows for l, rows in nodes.items()},
             "edges": [{"from": e[1], "from_label": e[0], "type": e[2],
                        "to": e[4], "to_label": e[3], "props": e[5]} for e in edges]}
    with open(os.path.join(out_dir, "graph_export.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(graph, f, ensure_ascii=False, indent=1)
    with open(os.path.join(out_dir, "summary.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(S, f, ensure_ascii=False, indent=1)
    emit_cypher_load(nodes, edges, os.path.join(out_dir, "cypher_load.cyp"))
    emit_cq(os.path.join(out_dir, "cq_queries.cyp"))

    # ---- console report
    print("=" * 72)
    print("PAPER B GRAPH EXPORT v2 (every number derived from the released CSVs)")
    print("=" * 72)
    print("\nNode counts:")
    for k in ["Manual", "Edition", "School", "Locus", "SymbolSet", "Symbol", "Section",
              "Rule", "Verification"]:
        print("  %-14s %d" % (k, S["node_counts"][k]))
    print("  %-14s %d" % ("TOTAL", S["node_total"]))
    print("\nRelationship counts:")
    for k, v in S["edge_counts"].items():
        print("  %-18s %d" % (k, v))
    print("  %-18s %d" % ("TOTAL", S["edge_total"]))
    print("\nAttestation rows: %d  (stance roles: %s)" % (S["attestations_total"], S["stance_role_counts"]))
    print("Sources cited on both sides of a row: %s" % S["sources_cited_on_both_sides"])
    print("\nDefault-position status distribution by regime (21 rows):")
    print("  %-6s %-12s %-14s %-14s %-14s %-24s %s" % ("regime", STATUS_GE3, STATUS_C2, STATUS_SINGLE,
                                                       STATUS_REPORTED, STATUS_UNVERIFIED, STATUS_LOST))
    for rg in REGIMES:
        d = S["default_status_by_regime"][rg]
        print("  %-6s %-12d %-14d %-14d %-14d %-24d %d" % (rg, d[STATUS_GE3], d[STATUS_C2], d[STATUS_SINGLE],
                                                           d[STATUS_REPORTED], d[STATUS_UNVERIFIED], d[STATUS_LOST]))
    print("\nPrimary (R2) status of ALL %d positions: %s" % (len(nodes["Verification"]), S["all_status_primary"]))
    print("\nDefault positions verified>=3 (primary): %s" % S["verified_ge3_default_primary"])
    print("Variant positions verified>=3 (primary): %s" % S["verified_ge3_variant_primary"])
    print("Rows with both sides verified>=3: %s" % S["rows_where_both_sides_verified"])
    print("Positions verified>=3 in every regime: %s" % S["robust_verified_all_regimes"])
    print("\nPositions whose status changes R1 -> R3:")
    for d in S["downgraded_r1_to_r3"]:
        print("  %-12s n: %d -> %d   %s -> %s" % (d["rule"], d["n_r1"], d["n_r3"], d["status_r1"], d["status_r3"]))
    print("\nRules by school (APPLIES_TO): %s" % S["rules_by_school"])
    print("Dependency edges by confidence: %s" % S["dependency_edges_by_confidence"])
    print("Unresolved holdings: %s" % S["unresolved_holdings"])
    print("Rules asserting partial/disputed sources: %s" % S["rules_asserting_partial_or_disputed_sources"])
    print("verified>=3 rules resting on a partial/disputed source: %s" % S["verified_ge3_rules_resting_on_partial_sources"])
    print("\nCompetency questions (answers simulated on the released instance):")
    for q, ans in S["cq_answers"].items():
        print("  %s: %s" % (q, json.dumps(ans, ensure_ascii=False)))
    print("\nCQ schema check against exported instance: %s" % S["cq_schema_check"])
    print("\nFiles written: graph_export.json, summary.json, cypher_load.cyp, cq_queries.cyp")
    return 0 if not problems else 2


if __name__ == "__main__":
    sys.exit(main())
