#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
b_iaa.py -- inter-coder agreement for the stance-role coding (standard library only).

Protocol (Methods, "Evaluation design"):
  * one attestation record per variant position (22 positions: 21 'variant' plus the
    two variant positions of DV-15), taking the asserting record when a variant
    position has more than one record;
  * 8 further records covering both systems (qimen, meihua) and all five
    stance roles (reports_variant occurs only among the DV-7 citing sources);
    the remainder is drawn from default-position records;
  * the resulting 30 records form a fixed, seeded sample (iaa_sample.csv).
  * Coder A = the author's labels (attestations.csv, column stance_role).
  * Test-retest = the author re-codes the same 30 records from the cited editions,
    blind to the original labels and after an interval, filling column
    stance_role_retest in iaa_labels_retest.csv (shuffled record order, no author
    labels shown). A second human coder could not be arranged for this release.

Usage
  python b_iaa.py sample          # (re)generate iaa_sample.csv and the blank
                                  # iaa_labels_retest.csv template
  python b_iaa.py kappa           # Cohen's kappa of the author's labels against
                                  # iaa_labels_retest.csv (column stance_role_retest),
                                  # writes iaa_result_retest.json
  python b_iaa.py kappa <label_file> <label_column> <out_json>
                                  # the same statistic against any other label file
"""
import csv, random, sys, os, math, json
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROLES = ["asserts", "grounds", "parallel_locus", "reports_variant", "commentary"]
SEED = 20260817
N_DEFAULT = 8

# Records used as worked examples in CODEBOOK.md section 3. They are excluded from the
# sample so that a coder trained on the codebook is never shown the answer to a sampled
# record (the codebook examples are drawn from outside the 30-record sample).
EXCLUDE = {
    ("DV-7", "default", "S18", "juan shang"),
    ("DV-7", "variant", "S24", "juan 2"),
    ("MV-3", "default", "S08", "juan 2: sanshiliu yi"),
    ("DV-4", "variant", "S21", "juan 2: dipan"),
    ("DV-9", "variant", "S24", "juan 3: zhixing"),
    ("DV-16", "variant", "S24", "juan 1: zhu"),
}


def rec_key(a):
    return (a["register_id"], a["position"], a["source_id"], a["locator"])


def read_csv(name):
    with open(os.path.join(HERE, name), encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(name, rows, fields):
    with open(os.path.join(HERE, name), "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, quoting=csv.QUOTE_MINIMAL)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k, "") for k in fields})


def make_sample():
    atts = read_csv("attestations.csv")
    divs = {r["id"]: r for r in read_csv("divergences.csv")}
    for a in atts:
        a["system"] = divs[a["register_id"]]["system"]
    atts = [a for a in atts if rec_key(a) not in EXCLUDE]
    variants = [a for a in atts if a["position"] != "default"]
    # one record per variant position: prefer 'asserts', else first record
    per_pos = {}
    for a in variants:
        k = (a["register_id"], a["position"])
        if k not in per_pos or (a["stance_role"] == "asserts" and per_pos[k]["stance_role"] != "asserts"):
            per_pos[k] = a
    sample = list(per_pos.values())
    assert len(sample) == 22, "expected 22 variant positions, got %d" % len(sample)
    # 8 further records: cover both systems and all five roles (the citing sources of
    # DV-7 are the only reports_variant records, so they are drawn from the variant side),
    # then fill at random from default-position records
    defaults = [a for a in atts if a["position"] == "default"]
    extra_pool = defaults + [a for a in variants if a["stance_role"] != "asserts"]
    rng = random.Random(SEED)
    chosen = []
    def key(a):
        return (a["register_id"], a["position"], a["source_id"], a["locator"])
    def pick(pred, pool):
        taken = {key(x) for x in chosen} | {key(x) for x in per_pos.values()}
        c = [a for a in pool if pred(a) and key(a) not in taken]
        if not c:
            return None
        a = rng.choice(sorted(c, key=lambda x: (x["register_id"], x["source_id"], x["locator"])))
        chosen.append(a)
        return a
    # roles present only among defaults: grounds (meihua); ensure each role x system
    for role in ROLES:
        pick(lambda a, role=role: a["stance_role"] == role, extra_pool)
    for sysname in ("qimen", "meihua"):
        pick(lambda a, s=sysname: a["system"] == s, defaults)
    while len(chosen) < N_DEFAULT:
        pick(lambda a: True, defaults)
    sample = list(per_pos.values()) + chosen[:N_DEFAULT]
    assert len(sample) == 30
    assert len({rec_key(a) for a in sample}) == 30, "sample contains duplicate records"
    sample.sort(key=lambda a: (a["register_id"], a["position"], a["source_id"]))
    fields = ["sample_id", "register_id", "position", "system", "source_id", "locator",
              "symbol_set", "stance_role", "evidence_strength", "note"]
    rows = []
    for i, a in enumerate(sample, 1):
        r = {"sample_id": "IAA-%02d" % i}
        r.update({k: a.get(k, "") for k in fields[1:]})
        rows.append(r)
    write_csv("iaa_sample.csv", rows, fields)
    # coder-B template: shuffled, without author labels
    rng2 = random.Random(SEED + 1)
    trows = [{"sample_id": r["sample_id"], "register_id": r["register_id"], "position": r["position"],
              "source_id": r["source_id"], "locator": r["locator"], "stance_role_retest": ""}
             for r in rows]
    rng2.shuffle(trows)
    write_csv("iaa_labels_retest.csv", trows, list(trows[0].keys()))
    print("iaa_sample.csv: 30 records (22 variant positions, 8 defaults)")
    print("  roles in sample:", dict(Counter(r["stance_role"] for r in rows)))
    print("  systems in sample:", dict(Counter(r["system"] for r in rows)))
    print("iaa_labels_retest.csv: template written; fill stance_role_retest (one of %s)" % ROLES)


def kappa(label_file="iaa_labels_retest.csv", label_col="stance_role_retest", out_name="iaa_result_retest.json"):
    a_rows = read_csv("iaa_sample.csv")
    b_rows = read_csv(label_file)
    b = {r["sample_id"]: r[label_col].strip() for r in b_rows}
    pairs = [(r["stance_role"], b.get(r["sample_id"], "")) for r in a_rows]
    missing = [r["sample_id"] for r in a_rows if not b.get(r["sample_id"], "")]
    if missing:
        print("labels missing in %s (column %s) for %d record(s): %s" % (label_file, label_col, len(missing), missing))
        sys.exit(1)
    bad = [p for p in pairs if p[0] not in ROLES or p[1] not in ROLES]
    if bad:
        print("labels outside the role vocabulary: %s" % bad)
        sys.exit(1)
    n = len(pairs)
    cats = sorted({c for p in pairs for c in p})
    po = sum(1 for p in pairs if p[0] == p[1]) / n
    ca = Counter(p[0] for p in pairs)
    cb = Counter(p[1] for p in pairs)
    pe = sum((ca[c] / n) * (cb[c] / n) for c in cats)
    k = (po - pe) / (1 - pe) if pe < 1 else 1.0
    # variance for kappa under H0 (Fleiss, Levin & Paik 2003, eq. 18.14), normal-approx. 95% CI
    # plus bootstrap CI (percentile, 2000 resamples, fixed seed)
    pa = {c: ca[c] / n for c in cats}
    pb = {c: cb[c] / n for c in cats}
    # asymptotic standard error of kappa (Fleiss 1981, eq. 13.8): sqrt(po(1-po) / (n(1-pe)^2))
    se = math.sqrt(po * (1 - po) / (n * (1 - pe) ** 2)) if pe < 1 else 0.0
    ci_normal = (k - 1.96 * se, k + 1.96 * se)
    rng = random.Random(SEED)
    boots = []
    for _ in range(2000):
        s = [pairs[rng.randrange(n)] for _ in range(n)]
        po_b = sum(1 for p in s if p[0] == p[1]) / n
        ca_b = Counter(p[0] for p in s)
        cb_b = Counter(p[1] for p in s)
        pe_b = sum((ca_b[c] / n) * (cb_b[c] / n) for c in cats)
        boots.append((po_b - pe_b) / (1 - pe_b) if pe_b < 1 else 1.0)
    boots.sort()
    lo, hi = boots[int(0.025 * len(boots))], boots[int(0.975 * len(boots)) - 1]
    def landis_koch(k):
        if k < 0: return "poor"
        return ("<0.20 slight" if k < 0.20 else "0.21-0.40 fair" if k < 0.41 else
                "0.41-0.60 moderate" if k < 0.61 else "0.61-0.80 substantial" if k < 0.81 else "0.81-1.00 almost perfect")
    conf = Counter(pairs)
    out = {
        "n": n, "observed_agreement": round(po, 4), "expected_agreement": round(pe, 4),
        "cohens_kappa": round(k, 4), "kappa_se_asymptotic": round(se, 4),
        "ci95_normal": [round(ci_normal[0], 4), round(ci_normal[1], 4)],
        "ci95_bootstrap_percentile": [round(lo, 4), round(hi, 4)],
        "landis_koch": landis_koch(k),
        "confusion_matrix_rows_coderA_cols_coderB": {a: {b: conf.get((a, b), 0) for b in ROLES} for a in ROLES},
        "disagreements": [dict(sample_id=r["sample_id"], register_id=r["register_id"], position=r["position"],
                                source_id=r["source_id"], coder_A=r["stance_role"], coder_B=b[r["sample_id"]])
                           for r in a_rows if r["stance_role"] != b[r["sample_id"]]],
    }
    with open(os.path.join(HERE, out_name), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(json.dumps({k: v for k, v in out.items() if k not in ("confusion_matrix_rows_coderA_cols_coderB", "disagreements")}, indent=2))
    print("confusion matrix (rows coder A, cols comparison coder):")
    for a in ROLES:
        print("  %-16s" % a, out["confusion_matrix_rows_coderA_cols_coderB"][a])
    print("written %s" % out_name)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "help"
    if cmd == "sample":
        make_sample()
    elif cmd == "kappa":
        label_file = sys.argv[2] if len(sys.argv) > 2 else "iaa_labels_retest.csv"
        label_col = sys.argv[3] if len(sys.argv) > 3 else "stance_role_retest"
        out_name = sys.argv[4] if len(sys.argv) > 4 else "iaa_result_retest.json"
        kappa(label_file, label_col, out_name)
    else:
        print(__doc__)
