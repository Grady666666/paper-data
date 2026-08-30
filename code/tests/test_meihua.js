// 梅花易数核心算法验证测试
const algo = require('../utils/meihua-algo.js')

let passed = 0
let failed = 0

function assert(name, actual, expected) {
  if (actual === expected) {
    console.log(`✅ ${name}: ${actual}`)
    passed++
  } else {
    console.log(`❌ ${name}: 期望 ${expected}, 实际 ${actual}`)
    failed++
  }
}

console.log('=== 梅花易数算法验证测试 ===\n')

// 测试1：先天八卦数
console.log('--- 1. 先天八卦数验证 ---')
assert('乾1', algo.trigramToNumber('qian'), 1)
assert('兑2', algo.trigramToNumber('dui'), 2)
assert('离3', algo.trigramToNumber('li'), 3)
assert('震4', algo.trigramToNumber('zhen'), 4)
assert('巽5', algo.trigramToNumber('xun'), 5)
assert('坎6', algo.trigramToNumber('kan'), 6)
assert('艮7', algo.trigramToNumber('gen'), 7)
assert('坤8', algo.trigramToNumber('kun'), 8)

// 测试2：五行生克关系
console.log('\n--- 2. 五行生克验证 ---')
assert('金克木', algo.wuxingRelation('金', '木'), '我克')
assert('金生水', algo.wuxingRelation('金', '水'), '我生')
assert('木生火', algo.wuxingRelation('木', '火'), '我生')
assert('水生木', algo.wuxingRelation('水', '木'), '我生')
assert('火生土', algo.wuxingRelation('火', '土'), '我生')
assert('土生金', algo.wuxingRelation('土', '金'), '我生')
assert('水克火', algo.wuxingRelation('水', '火'), '我克')
assert('火克金', algo.wuxingRelation('火', '金'), '我克')
assert('木克土', algo.wuxingRelation('木', '土'), '我克')
assert('土克水', algo.wuxingRelation('土', '水'), '我克')
assert('金比和', algo.wuxingRelation('金', '金'), '比和')
assert('金被火克', algo.wuxingRelation('金', '火'), '克我')
assert('金被土生', algo.wuxingRelation('金', '土'), '生我')

// 测试3：卦气旺衰（四季月土旺）
console.log('\n--- 3. 卦气旺衰验证（辰戌丑未四季月皆旺土）---')
let ws = algo.calculateWangshuai('木', 1)
assert('寅月(1月)木旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('火', 1)
assert('寅月火相', ws.wangshuai, '相')
ws = algo.calculateWangshuai('金', 1)
assert('寅月金囚', ws.wangshuai, '囚')
ws = algo.calculateWangshuai('土', 1)
assert('寅月土死', ws.wangshuai, '死')
ws = algo.calculateWangshuai('火', 4)
assert('巳月(4月)火旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('金', 7)
assert('申月(7月)金旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('木', 7)
assert('申月木死', ws.wangshuai, '死')
ws = algo.calculateWangshuai('水', 10)
assert('亥月(10月)水旺', ws.wangshuai, '旺')
// 四季月土旺
ws = algo.calculateWangshuai('土', 3)
assert('辰月(3月·四季月)土旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('土', 6)
assert('未月(6月·四季月)土旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('土', 9)
assert('戌月(9月·四季月)土旺', ws.wangshuai, '旺')
ws = algo.calculateWangshuai('土', 12)
assert('丑月(12月·四季月)土旺', ws.wangshuai, '旺')
// 辰月金相（土生金）
ws = algo.calculateWangshuai('金', 3)
assert('辰月金相', ws.wangshuai, '相')

// 测试4：两数起卦
console.log('\n--- 4. 两数起卦 ---')
const r4 = algo.qiguaByNumber(3, 5)
assert('3上离', r4.benGua.upper, 'li')
assert('5下巽', r4.benGua.lower, 'xun')
assert('动爻=(3+5)%6=2', r4.dongYao, 2)

// 测试5：时间起卦
console.log('\n--- 5. 时间起卦基本运行 ---')
try {
  const r5 = algo.qiguaByTime(new Date())
  console.log(`✅ 时间起卦成功: ${r5.benGua.name}, ${r5.dongYaoText}`)
  assert('时间起卦成功', true, true)
} catch(e) {
  console.log(`❌ 时间起卦失败: ${e.message}`)
  console.log(e.stack)
  assert('时间起卦成功', false, true)
}

// 测试6：字起卦
console.log('\n--- 6. 字起卦 ---')
try {
  const r6 = algo.qiguaByText('梅')
  console.log(`✅ 一字起卦成功: ${r6.benGua.name}, ${r6.dongYaoText}`)
  const r6b = algo.qiguaByText('梅花')
  console.log(`✅ 二字起卦成功: ${r6b.benGua.name}`)
  const r6c = algo.qiguaByText('梅花易')
  console.log(`✅ 三字起卦成功: ${r6c.benGua.name}`)
} catch(e) {
  console.log(`❌ 字起卦失败: ${e.message}`)
  console.log(e.stack)
}

// 测试7：尺寸起卦
console.log('\n--- 7. 尺寸起卦 ---')
try {
  const r7 = algo.qiguaByLength(3, 5, false)
  console.log(`✅ 尺寸起卦成功: ${r7.benGua.name}, ${r7.dongYaoText}`)
  const r7b = algo.qiguaByLength(1, 2, true)
  console.log(`✅ 丈尺占成功: ${r7b.benGua.name}`)
} catch(e) {
  console.log(`❌ 尺寸起卦失败: ${e.message}`)
  console.log(e.stack)
}

// 测试8：声音起卦
console.log('\n--- 8. 声音起卦 ---')
try {
  const r8 = algo.qiguaBySound(7)
  console.log(`✅ 声音起卦成功: ${r8.benGua.name}, ${r8.dongYaoText}`)
} catch(e) {
  console.log(`❌ 声音起卦失败: ${e.message}`)
  console.log(e.stack)
}

// 测试9：颜色方位起卦
console.log('\n--- 9. 颜色方位起卦（后天端法） ---')
try {
  const r9 = algo.qiguaByColor('红色', '南')
  console.log(`✅ 颜色方位起卦成功: ${r9.benGua.name}, ${r9.dongYaoText}, isHoutian=${r9.isXiantian === false}`)
} catch(e) {
  console.log(`❌ 颜色方位起卦失败: ${e.message}`)
  console.log(e.stack)
}

// 测试10：方位人物起卦
console.log('\n--- 10. 方位人物起卦（后天端法） ---')
try {
  const r10 = algo.qiguaByPosition('北', '老人')
  console.log(`✅ 方位人物起卦成功: ${r10.benGua.name}`)
} catch(e) {
  console.log(`❌ 方位人物起卦失败: ${e.message}`)
  console.log(e.stack)
}

// 测试11：体党用党计数
console.log('\n--- 11. 体党用党计数 ---')
const dang = algo.calculateTiYongDang('dui', 'li', 'qian', 'xun', 'gen')
console.log(`体党: ${dang.tiDang}个 [${dang.tiDangList.join(', ')}]`)
console.log(`用党: ${dang.yongDang}个 [${dang.yongDangList.join(', ')}]`)
console.log(`说明: ${dang.summary}`)
assert('体党至少2个（含本体）', dang.tiDang >= 2, true)

// 测试12：应期计算
console.log('\n--- 12. 应期计算 ---')
const ws12 = algo.calculateWangshuai('金', 7)
const yingqiX = algo.calculateYingqi('金', 'qian', 1, 3, 9, true, '立', '近期', ws12)
console.log(`先天应期(${yingqiX.type}): ${yingqiX.method}`)
console.log(`  ${yingqiX.description}`)
const yingqiH = algo.calculateYingqi('火', 'li', 3, 5, 7, false, '坐', '近期', ws12)
console.log(`后天应期(${yingqiH.type}): ${yingqiH.method}`)
console.log(`  ${yingqiH.description}`)
assert('后天应期有数', yingqiH.days > 0, true)

// 测试13：互卦乾坤无互规则
console.log('\n--- 13. 体用分析 ---')
try {
  // 直接通过qiguaByNumber验证体用分析
  const r13 = algo.qiguaByNumber(2, 3)  // 上兑下离=泽火革
  console.log(`本卦: ${r13.benGua.name}`)
  console.log(`体卦: ${r13.tiYong.ti.name}(${r13.tiYong.ti.wuxing})`)
  console.log(`用卦: ${r13.tiYong.yong.name}(${r13.tiYong.yong.wuxing})`)
  console.log(`体用关系: ${r13.tiYong.relation} → ${r13.tiYong.jixiong}`)
  console.log(`互卦: ${r13.huGua.name} (体互${r13.tiYong.tiHu.name}, 用互${r13.tiYong.yongHu.name})`)
  console.log(`变卦: ${r13.bianGua.name}`)
  console.log(`旺衰: ${r13.wangshuai.desc}`)
  assert('体用关系存在', ['比和','生我','我克','我生','克我'].includes(r13.tiYong.relation), true)
} catch(e) {
  console.log(`❌ 体用分析失败: ${e.message}`)
  console.log(e.stack)
}

console.log(`\n=== 测试结果: 通过 ${passed}, 失败 ${failed} ===`)
process.exit(failed > 0 ? 1 : 0)
