#!/usr/bin/env node
/*
 * audit_thirdparty.js — independent-implementation audit (paper §6.6 / L1007).
 *
 * SOLUTION for TBDs J, j1, j2, j3, d, d_undoc, ell:
 *   The author selects publicly available Qimen chart generators, runs each on the
 *   sweep subset S0, and transcribes each tool's four-plate chart into the engine's
 *   chart format (see audit/tool_outputs.json and audit/SAMPLE_tool_outputs.json).
 *   This script then:
 *     - J  = number of tools meeting the three inclusion criteria.
 *     - classifies every included tool as matching exactly one named configuration
 *       (j1) or mixing loci across lineages (j2, with the mixing loci j3);
 *     - d  = plate loci on which the included tools ACTUALLY DISAGREE, element by
 *       element, across all shared instants of S0 (true pairwise divergence);
 *     - d_undoc = loci the author marks undocumented in any tool interface/manual
 *       (read from tool_outputs.json's top-level `undocLoci` array);
 *     - ell = number of tools that expose the rule/source behind a chart element.
 *
 * Run:  node tools/audit_thirdparty.js   (after populating audit/tool_outputs.json)
 *
 * NOTE: third-party tool binaries are NOT bundled here; the author supplies the
 * transcribed chart outputs. Without that input the script reports what is missing.
 */
const algo = require('../utils/qimen-algo.js');
const fs = require('fs');
const path = require('path');

const ROT = ['chaibu', 'zhirun', 'zhangshi', 'yinyang'];
const FLY = ['faqiao', 'zhigui', 'maoshan_feipan', 'mingfa'];
const ALL = [...ROT, ...FLY];

// FIX (2026-08-16): pass the school KEY, not the config object, to createPan/
// createFeiPan — those functions do QIMEN_SCHOOLS[key] || DEFAULT and would
// otherwise silently collapse every config to DEFAULT_SCHOOL.
function runConfig(date, schoolKey) {
  const cfg = ROT.includes(schoolKey) ? algo.QIMEN_SCHOOLS[schoolKey] : algo.FEIPAN_SCHOOLS[schoolKey];
  const j = algo.getJuFromDate(date, cfg.dingJu);
  return ROT.includes(schoolKey)
    ? algo.createPan(j.isYang, j.juShu, 6, j.dayGanzhi, schoolKey)
    : algo.createFeiPan(j.isYang, j.juShu, 6, j.dayGanzhi, schoolKey);
}
function getPalace(chart, g) { return chart.palaces.find(p => p.gongNum === g); }
const FIELDS = ['men', 'xing', 'shen', 'tianPanGan', 'digan', 'neiwai'];
// Center palace (5): third-party sites place the single central stem in different
// slots (sky vs earth line) or leave star/god unrendered — a display convention,
// not a rule divergence. Only the mechanically derived digan and positional
// neiwai are comparable there.
function differs(pa, pb, f) {
  if (pa.gongNum === 5 && f !== 'digan' && f !== 'neiwai') return false;
  return pa[f] !== pb[f];
}

// loci where toolChart differs from a named-config chart
function diffLoci(toolChart, cfgChart) {
  const loci = new Set();
  for (const f of FIELDS) {
    for (const g of [1,2,3,4,5,6,7,8,9]) {
      const pa = getPalace(toolChart, g), pb = getPalace(cfgChart, g);
      if (pa && pb && differs(pa, pb, f)) loci.add(f);
    }
  }
  if ((toolChart.zhishiMen || null) !== (cfgChart.zhishiMen || null)) loci.add('value_envoy');
  return loci;
}

// actual element-level disagreement between two tool charts (pairwise divergence)
function pairwiseLoci(a, b) {
  const loci = new Set();
  for (const f of FIELDS) {
    for (const g of [1,2,3,4,5,6,7,8,9]) {
      const pa = getPalace(a, g), pb = getPalace(b, g);
      if (pa && pb && differs(pa, pb, f)) loci.add(f);
    }
  }
  if ((a.zhishiMen || null) !== (b.zhishiMen || null)) loci.add('value_envoy');
  return loci;
}

function main() {
  const inPath = path.join(__dirname, '..', 'audit', 'tool_outputs.json');
  if (!fs.existsSync(inPath)) {
    console.log('INPUT REQUIRED: ' + inPath + ' is missing.');
    console.log('Provide one entry per candidate tool, e.g. (see audit/SAMPLE_tool_outputs.json):');
    console.log('  { "toolId":"T1", "meetsInclusion":true, "exposesRule":false,');
    console.log('    "charts": { "2024-01-01": <engine-chart palaces array> } }');
    console.log('Top-level "undocLoci":[...] optionally marks undocumented divergent loci.');
    console.log('Then re-run: node tools/audit_thirdparty.js');
    return;
  }
  const data = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  const tools = Array.isArray(data) ? data : (data.tools || []);
  const undoc = Array.isArray(data) ? [] : (data.undocLoci || []);
  // Author-curated open questions: engine-side divergences that are DOCUMENTED
  // (recorded in tool_outputs.json `openQuestions` and narrated in the paper).
  // Diffs confined to these loci on charts flagged with a _note do NOT indicate
  // lineage-mixing by the third-party tool.
  const oqLoci = new Set((data.openQuestions || []).reduce((a, q) => a.concat(q.loci), []));

  // G3 sweep subset S0: baseline instant + four seasonal/yin-yang expansion instants
  // (B6, 2026-08-22): spring equinox (yang), summer solstice (yin), autumnal
  // equinox (yin), winter-solstice-window (chaibu/zhirun boundary case).
  // All captured live at 12:00 CST; see audit/capture_b6_live.js + B6_verification_report.md.
  // G3 sweep subset S0: baseline instant + four seasonal/yin-yang expansion instants
  // (B6, 2026-08-22): spring equinox (yang), summer solstice (yin), autumnal
  // equinox (yin), winter-solstice-window (chaibu/zhirun boundary case).
  // All captured live at 12:00 CST; see audit/capture_b6_live.js + B6_verification_report.md.
  const S0 = ['2024-01-01', '2024-03-20', '2024-06-21', '2024-09-23', '2024-12-25'];
  const J = tools.filter(t => t.meetsInclusion).length;
  let j1 = 0, j2 = 0; const j3 = new Set(); const annot = [];
  for (const t of tools) {
    if (!t.meetsInclusion) continue;
    const covered = S0.filter(date => t.charts[date]);
    // diagnostics: loci where the tool diverges from every named config (intersection)
    let mixedLoci = null;
    for (const date of covered) {
      for (const k of ALL) {
        const dl = diffLoci(t.charts[date], runConfig(date, k));
        if (mixedLoci === null) mixedLoci = new Set(dl);
        else for (const l of mixedLoci) if (!dl.has(l)) mixedLoci.delete(l);
      }
    }
    if (!mixedLoci) mixedLoci = new Set();
    // j1 = faithful to ONE named configuration on ALL COVERED dates.
    // Exact match preferred; otherwise an "up-to-documented-open-questions" match
    // counts as j1 when (a) every divergent locus belongs to a documented open
    // question, and (b) each divergent chart carries a _note recording that fact.
    let coherentK = null, upToOQ = false;
    // test the declared school first so attribution is meaningful
    const declared = (t.meta && t.meta.school && ALL.includes(t.meta.school)) ? t.meta.school : null;
    const kOrder = declared ? [declared, ...ALL.filter(k => k !== declared)] : ALL;
    for (const k of kOrder) {
      let allMatch = true;
      for (const date of covered) {
        if (!t.charts[date]) { allMatch = false; break; }
        if (diffLoci(t.charts[date], runConfig(date, k)).size !== 0) { allMatch = false; break; }
      }
      if (allMatch) { coherentK = k; break; }
    }
    if (!coherentK && oqLoci.size) {
      for (const k of kOrder) {
        let ok = covered.length > 0;
        for (const date of covered) {
          const dl = diffLoci(t.charts[date], runConfig(date, k));
          const withinOQ = [...dl].every(l => oqLoci.has(l));
          if (!(dl.size === 0 || (withinOQ && t.charts[date]._note))) { ok = false; break; }
        }
        if (ok) { coherentK = k; upToOQ = true; break; }
      }
    }
    if (coherentK) { j1++; annot.push(`  ${t.toolId}: j1 via ${coherentK}${upToOQ ? ' (up to documented open questions)' : ' (exact)'}, coverage ${covered.length}/${S0.length}`); }
    else { j2++; mixedLoci.forEach(l => j3.add(l)); annot.push(`  ${t.toolId}: j2 (matches no single config on covered dates), coverage ${covered.length}/${S0.length}`); }
  }

  // pairwise divergence = actual element-level disagreement across included tools
  const dLoci = new Set();
  const inc = tools.filter(t => t.meetsInclusion);
  for (let i = 0; i < inc.length; i++) for (let k = i + 1; k < inc.length; k++) {
    for (const date of S0) {
      const ca = inc[i].charts[date], cb = inc[k].charts[date];
      if (!ca || !cb) continue;
      pairwiseLoci(ca, cb).forEach(l => dLoci.add(l));
    }
  }
  let ell = 0;
  for (const t of inc) if (t.exposesRule) ell++;
  const d_undoc = undoc.length;

  console.log('==== THIRD-PARTY AUDIT RESULT ====');
  console.log('J  (tools meeting inclusion) :', J);
  console.log('j1 (single named config)     :', j1);
  console.log('j2 (mix loci across lineages):', j2);
  annot.forEach(a => console.log(a));
  if (j2) console.log('j3 (mixing loci)             :', [...j3].join(', ') || '(none)');
  console.log('d  (pairwise divergent loci) :', dLoci.size, '->', [...dLoci].join(', ') || '(none)');
  console.log('d_undoc (undocumented)       :', d_undoc, d_undoc ? ('-> ' + undoc.join(', ')) : '');
  console.log('ell (expose rule/source)     :', ell, 'of', J);
  console.log('==== END ====');
}
main();
