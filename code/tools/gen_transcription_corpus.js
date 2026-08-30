#!/usr/bin/env node
/**
 * gen_transcription_corpus.js
 * ----------------------------------------------------------------------------
 * Writes /supplementary/transcriptions/corpus.json + manifest.csv from the
 * side-effect-free builders in transcription_lib.js.
 *
 * HONESTY NOTE: see transcription_lib.js. In short — the engine (createPan)
 * reads DI_PAN directly, so these entries are CONSISTENCY/REGRESSION checks
 * (engine emission vs. cited classical constant), NOT independent manual
 * transcriptions. The paper's former "328/328 transcribed worked examples"
 * claim is NOT substantiated by this corpus. `manual_transcriptions` stays
 * EMPTY, schema-ready for the author to fill with real source-edition charts.
 * ----------------------------------------------------------------------------
 */

const fs = require('fs')
const path = require('path')
const { buildAll } = require('./transcription_lib')

const classical = buildAll()

const corpus = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  description: 'Qimen-Dunjia chart spectra: classical-canonical consistency checks + (empty) manual-transcription slot.',
  honesty_note:
    'All entries under classical_canonical_checks verify the engine emission against cited classical constants ' +
    '(the canonical 元旦盘 DI_PAN, 旬首/空亡/马星/内外盘 tables, 三元定局歌). Because createPan reads DI_PAN directly, ' +
    'these are CONSISTENCY/REGRESSION checks, not independent manual transcriptions. The paper\'s former "328/328 ' +
    'transcribed worked examples" claim is NOT substantiated by this corpus. Populate manual_transcriptions with ' +
    'real charts transcribed from the source editions to obtain an independent G2 oracle.',
  oracle_types: {
    'classical-canonical': 'engine emission vs. a cited classical constant (consistency/regression check)',
    'manual-transcription': 'EMPTY — reserved for real full-chart transcriptions from printed manuals (independent G2 oracle)'
  },
  classical_canonical_checks: classical,
  manual_transcriptions: [] // schema: { id, lineage, source_edition, instant, inputs, printed_value, engine_value, match }
}

// documented schema for the (currently empty) manual_transcriptions array
corpus.manual_transcriptions_schema = {
  id: 'MT-<lineage>-<n>',
  category: 'full_chart',
  oracle_type: 'manual-transcription',
  lineage: 'one of chaibu|zhirun|zhangshi|yinyang|faqiao|zhigui|maoshan_feipan|mingfa',
  source_edition: 'e.g. 张志春《神奇之门》Pxxx 所印某局盘',
  instant: 'gregorian datetime + derived sexagenary + lineage',
  inputs_example: { isYang: true, juShu: 1, shichenIndex: 0, dayGanzhi: '甲子', school: 'chaibu' },
  printed_value: 'full four-plate chart transcribed from the manual (9 宫 × {men,xing,shen,tianPanGan,digan,neiwai} + zhishiMen)',
  engine_value: 'same structure recomputed by the engine',
  match: 'bool'
}

// ---- write ------------------------------------------------------------------
// Standalone release layout (vendored next to the test) first, workspace layout second.
const outDir = fs.existsSync(path.resolve(__dirname, '../tests/data'))
  ? path.resolve(__dirname, '../tests/data')
  : path.resolve(__dirname, '../../paper-A-JOCCH/supplementary/transcriptions')
fs.mkdirSync(outDir, { recursive: true })
const jsonPath = path.join(outDir, 'corpus.json')
fs.writeFileSync(jsonPath, JSON.stringify(corpus, null, 2), 'utf8')

// ---- manifest CSV -----------------------------------------------------------
const rows = [['id', 'category', 'oracle_type', 'lineage', 'source_edition', 'instant', 'match']]
for (const e of classical) rows.push([e.id, e.category, e.oracle_type, e.lineage, e.source_edition, e.instant, e.match ? 'ok' : 'FAIL'])
const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
fs.writeFileSync(path.join(outDir, 'manifest.csv'), '﻿' + csv, 'utf8')

// ---- summary ----------------------------------------------------------------
const total = classical.length
const matched = classical.filter(e => e.match).length
const byCat = {}
for (const e of classical) byCat[e.category] = (byCat[e.category] || 0) + 1
console.log(`Wrote ${jsonPath}`)
console.log(`classical_canonical_checks: ${matched}/${total} match`)
console.log('by category:', JSON.stringify(byCat))
console.log(`manual_transcriptions: 0 (schema-ready; supply real transcriptions from source editions)`)
console.log(matched === total ? 'ALL CANONICAL CHECKS PASS' : 'SOME CHECKS FAILED — investigate')
process.exit(matched === total ? 0 : 1)
