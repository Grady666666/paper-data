// Competency questions for the released instance (b_graph_export.py v2).
// Each query is followed by the answer derived by the same script.

// CQ1. Which witnesses attest the constant-residence rule, in what stance role and with what evidence strength?
// CQ1
MATCH (r:Rule {id: 'R-DV-7'})-[a:ATTESTED_BY]->(s:Section)<-[:HAS_SECTION]-(m:Manual)
RETURN m.id AS source, m.title_zh AS title, s.locator AS locus,
       a.role AS role, a.evidence_strength AS strength
ORDER BY a.evidence_strength, m.id;

// CQ2. Which default positions carry the verified>=3 status in the primary (R2) assignment?
// CQ2
MATCH (r:Rule)-[:VALIDATED_BY]->(v:Verification)
WHERE v.status = 'verified>=3' AND r.position = 'default'
RETURN r.register_id AS register_row, v.n_r0 AS n_count_only, v.n_r2 AS n_genealogical
ORDER BY r.register_id;

// CQ3. Which transmission schools assert each side of a divergence row?
// CQ3
MATCH (r:Rule)-[a:ATTESTED_BY {role: 'asserts'}]->(:Section)<-[:HAS_SECTION]-(:Manual)-[:BELONGS_TO]->(s:School)
RETURN r.register_id AS register_row, r.position AS position,
       collect(DISTINCT s.name_pinyin) AS asserting_schools
ORDER BY register_row, position;

// CQ4. How many sources actually assert the yin-dun-in-gen-8 variant, and how many merely report it?
// CQ4
MATCH (r:Rule {id: 'R-DV-7-v'})-[a:ATTESTED_BY]->(s:Section)<-[:HAS_SECTION]-(m:Manual)
RETURN a.role AS role, collect(m.title_zh) AS sources, count(m) AS n
ORDER BY role;

// CQ5. Which positions change status once textual dependence between witnesses is taken into account?
// CQ5
MATCH (r:Rule)-[:VALIDATED_BY]->(v:Verification)
WHERE v.status_r1 <> v.status_r3
RETURN r.register_id AS register_row, r.position AS position,
       v.n_r1 AS witnesses_role_aware, v.n_r3 AS witnesses_strict,
       v.status_r1 AS status_role_aware, v.status_r3 AS status_strict
ORDER BY register_row, position;

// CQ6. Which symbol set does the heaven plate manipulate, which symbols does it contain, and which manual sections instantiate it?
// CQ6
MATCH (l:Locus {id: 'D2b'})-[:MANIPULATES]->(c:SymbolSet)<-[:MEMBER_OF]-(y:Symbol)
RETURN c.id AS symbol_set, count(y) AS n_symbols, collect(y.name_zh) AS members;

// CQ6b. Sections instantiating the nine-star set
// CQ6b
MATCH (sec:Section)-[:INSTANCES]->(:SymbolSet {id: 'jiuxing'})<-[:HAS_SECTION]-(m:Manual)
RETURN m.id AS source, sec.locator AS locus
ORDER BY source, locus;

