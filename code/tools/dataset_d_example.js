#!/usr/bin/env node
/*
 * dataset_d_example.js — reproduces the Dataset-D worked example (paper §5, L823).
 * Real engine output only. Run:  node tools/dataset_d_example.js
 * Emits: instant, b_A, b_B, n (record count) for the chaibu vs maoshan_feipan pair.
 */
const algo = require('../utils/qimen-algo.js');

const SCHOOL_A = 'chaibu';          // 拆补派 (rotating)
const SCHOOL_B = 'maoshan_feipan';  // 茅山飞盘 (flying, 茅山定局)
const DATE = '2024-01-01';
const HOUR = 12;                    // -> shichenIndex 6 (午)
const SHICHEN = 6;

function run(schoolKey) {
  const cfg = algo.QIMEN_SCHOOLS[schoolKey] || algo.FEIPAN_SCHOOLS[schoolKey];
  const j = algo.getJuFromDate(DATE, cfg.dingJu);
  const chart = algo.QIMEN_SCHOOLS[schoolKey]
    ? algo.createPan(j.isYang, j.juShu, SHICHEN, j.dayGanzhi, cfg)
    : algo.createFeiPan(j.isYang, j.juShu, SHICHEN, j.dayGanzhi, cfg);
  return { cfg, j, chart };
}

function getPalace(chart, g) { return chart.palaces.find(p => p.gongNum === g); }

const A = run(SCHOOL_A), B = run(SCHOOL_B);
const fields = ['men', 'xing', 'shen', 'tianPanGan', 'digan', 'neiwai', 'kongWangZhi', 'xunShou'];
const causes = [];
for (const f of fields) {
  for (const g of [1,2,3,4,5,6,7,8,9]) {
    const pa = getPalace(A.chart, g), pb = getPalace(B.chart, g);
    if (pa && pb && pa[f] !== pb[f]) { causes.push(`${f}@g${g}: "${pa[f]}" vs "${pb[f]}"`); }
  }
}
if (A.j.juShu !== B.j.juShu) causes.push(`bureau: A=${A.j.juShu} vs B=${B.j.juShu}`);

console.log('==== DATASET-D EXAMPLE (real engine output) ====');
console.log('instant :', DATE, `(hour=${HOUR}, shichenIndex=${SHICHEN}, dayGanzhi=${A.j.dayGanzhi})`);
console.log('A (拆补派)  :', SCHOOL_A, ' ju =', A.j.juShu, ' (isYang=' + A.j.isYang + ')');
console.log('B (茅山飞盘):', SCHOOL_B, ' ju =', B.j.juShu, ' (isYang=' + B.j.isYang + ')');
console.log('n (records):', causes.length, 'contested points diverge');
console.log('causes     :', causes.slice(0, 8).join(' | '));
console.log('==== END ====');

require('fs').writeFileSync(__dirname + '/dataset_d_result.json', JSON.stringify({
  instant: `${DATE} ${HOUR}:00 (${A.j.dayGanzhi} day, shichenIndex=${SHICHEN})`,
  b_A: A.j.juShu, b_B: B.j.juShu, n: causes.length, causes
}, null, 2));
