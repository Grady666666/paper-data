/**
 * ============================================================
 * 转录语料一致性测试 (transcription corpus verification)
 * ------------------------------------------------------------
 * 加载 transcription_lib 重新运行引擎，对每条语料逐一比对：
 *   engine_value 是否 == printed_value   => match === true
 * 并加载已提交的 corpus.json，校验"提交产物"与"即时重算"完全一致
 * （防止提交了一份 stale / 被人手改过的语料）。
 *
 * 诚实性说明：classical_canonical_checks 为"经典常量一致性 / 回归检查"
 * （引擎读 DI_PAN 故非独立手算谱），并非论文 G2 曾宣称的 328 条独立转录。
 * manual_transcriptions 当前为空，待作者补入真实手算谱。
 * ============================================================
 */

const fs = require('fs')
const path = require('path')
const { test, assertEqual, section, reset, summary } = require('./_utils')
const { buildAll } = require('../tools/transcription_lib')

// Vendored in-repo copy first (standalone release layout), workspace layout second.
const CORPUS_JSON = [
  path.resolve(__dirname, 'data/corpus.json'),
  path.resolve(__dirname, '../../paper-A-JOCCH/supplementary/transcriptions/corpus.json'),
].find(p => fs.existsSync(p))

console.log('\n' + '='.repeat(60))
console.log('转录语料一致性测试 — classical_canonical_checks')
console.log('='.repeat(60))

reset()

const live = buildAll()

section('1. 每条 classical_canonical_check 逐一比对 (引擎 vs 原典印刷值)')
let livePass = 0
let liveFail = 0
for (const e of live) {
  if (e.match) livePass++
  else {
    liveFail++
    console.log(`  [FAIL] ${e.id} (${e.category}): engine=${JSON.stringify(e.engine_value)} printed=${JSON.stringify(e.printed_value)}`)
  }
  test(`${e.id} match`, e.match === true, { id: e.id, category: e.category })
}

section('2. 分类计数')
const byCat = {}
for (const e of live) byCat[e.category] = (byCat[e.category] || 0) + 1
console.log('  by category:', JSON.stringify(byCat))
console.log(`  live match: ${livePass}/${live.length}  (fail=${liveFail})`)
test('all live checks pass', liveFail === 0, { liveFail })

section('3. 提交产物可复现性守卫 (corpus.json == 即时重算)')
let repoOk = fs.existsSync(CORPUS_JSON)
test('corpus.json exists', repoOk)
if (repoOk) {
  const committed = JSON.parse(fs.readFileSync(CORPUS_JSON, 'utf8'))
  const cChecks = committed.classical_canonical_checks || []
  assertEqual(cChecks.length, live.length, 'committed vs live count')
  // compare id-by-id
  const liveById = new Map(live.map(e => [e.id, e]))
  let mismatches = 0
  for (const c of cChecks) {
    const l = liveById.get(c.id)
    if (!l) { mismatches++; console.log(`  [FAIL] committed id not found in live: ${c.id}`); continue }
    if (l.match !== c.match) {
      mismatches++
      console.log(`  [FAIL] match drift for ${c.id}: committed=${c.match} live=${l.match}`)
    }
  }
  test('no id/match drift between committed and live', mismatches === 0, { mismatches })
  // honest-state guard: manual_transcriptions must be an array (empty by policy)
  test('manual_transcriptions is array', Array.isArray(committed.manual_transcriptions))
  console.log(`  committed classical_canonical_checks: ${cChecks.length}, manual_transcriptions: ${committed.manual_transcriptions.length}`)
}

section('4. 诚实性声明 (非 328 独立转录)')
test('manual_transcriptions empty (honest N/N)', repoOk && (JSON.parse(fs.readFileSync(CORPUS_JSON, 'utf8')).manual_transcriptions.length === 0))

summary()
