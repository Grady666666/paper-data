// Minimal test harness reconstructed from usage in the qimen/meihua test files.
// Provides: test, assertEqual, section, getPalace, reset, summary
let pass = 0
let fail = 0

function reset () { pass = 0; fail = 0 }

function section (name) {
  console.log('\n' + '='.repeat(60) + '\n' + name + '\n' + '='.repeat(60))
}

function fmt (v) {
  if (typeof v === 'string') return v
  try { return JSON.stringify(v) } catch (e) { return String(v) }
}

function assertEqual (actual, expected, msg) {
  const a = fmt(actual)
  const e = fmt(expected)
  if (a === e) { pass++ } else {
    fail++
    console.log('  [FAIL] ' + (msg || 'assertEqual') + '  expected=' + e + '  actual=' + a)
  }
}

// test(name, condition, detail)
function test (name, cond, detail) {
  if (cond) { pass++ } else {
    fail++
    console.log('  [FAIL] ' + name + '  detail=' + fmt(detail))
  }
}

// getPalace(palaces, g): palaces is a 0..8 array ordered by displayOrder;
// return the palace whose gongNum === g (g is 1..9). Fallback to index g-1.
function getPalace (palaces, g) {
  if (!palaces) return null
  if (Array.isArray(palaces)) {
    const p = palaces.find(x => x && x.gongNum === g)
    if (p) return p
    return palaces[g - 1] || null
  }
  return palaces[g] || palaces[String(g)] || null
}

function summary () {
  console.log('\n==== SUMMARY: pass=' + pass + ' fail=' + fail + ' total=' + (pass + fail) + ' ====')
  if (fail > 0) process.exitCode = 1
  return fail === 0
}

module.exports = { test, assertEqual, section, getPalace, reset, summary }
