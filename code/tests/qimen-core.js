/**
 * ============================================================
 * 奇门遁甲核心基础测试
 * 验证内容：
 *   1. 时干支五鼠遁计算
 *   2. 旬首计算
 *   3. 三元定局表验证
 *   4. 寄宫流派验证
 *   5. 空亡马星计算
 *   6. 地盘三奇六仪排布
 * ============================================================
 */

const { test, assertEqual, section, getPalace, reset, summary } = require('./_utils')
const { 
  calculateHourGanzhi, 
  createPan, 
  getJuFromDate,
  getJiGong,
  QIMEN_SCHOOLS 
} = require('../utils/qimen-algo')
const { SAN_YUAN_TABLE } = require('../utils/qimen-data')

const shichenNames = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']

console.log('\n' + '='.repeat(60))
console.log('奇门遁甲核心基础测试')
console.log('='.repeat(60))

reset()

// ================ 1. 时干支五鼠遁验证 ================
section('1. 时干支五鼠遁计算')

const WUSHU_DUN_TEST = [
  { dayGan: '甲', ziShi: '甲', check: [['甲子',0],['乙丑',1],['丙寅',2]] },
  { dayGan: '己', ziShi: '甲', check: [['甲子',0],['乙丑',1]] },
  { dayGan: '乙', ziShi: '丙', check: [['丙子',0],['丁丑',1]] },
  { dayGan: '庚', ziShi: '丙', check: [['丙子',0]] },
  { dayGan: '丙', ziShi: '戊', check: [['戊子',0]] },
  { dayGan: '辛', ziShi: '戊', check: [['戊子',0]] },
  { dayGan: '丁', ziShi: '庚', check: [['庚子',0]] },
  { dayGan: '壬', ziShi: '庚', check: [['庚子',0]] },
  { dayGan: '戊', ziShi: '壬', check: [['壬子',0]] },
  { dayGan: '癸', ziShi: '壬', check: [['壬子',0]] }
]

for (const t of WUSHU_DUN_TEST) {
  for (const [expected, idx] of t.check) {
    const result = calculateHourGanzhi(t.dayGan, idx)
    assertEqual(result.ganzhi, expected, `${t.dayGan}日${shichenNames[idx]}时`)
  }
}

// ================ 2. 旬首计算验证 ================
section('2. 旬首计算验证')

const XUNSHOU_TEST_CASES = [
  { xun: '甲子', dayGanzhi: '甲子', shichen: 0 },
  { xun: '甲戌', dayGanzhi: '甲子', shichen: 10 },
  { xun: '甲申', dayGanzhi: '乙丑', shichen: 8 },
  { xun: '甲午', dayGanzhi: '丙寅', shichen: 6 },
  { xun: '甲辰', dayGanzhi: '丁卯', shichen: 4 },
  { xun: '甲寅', dayGanzhi: '戊辰', shichen: 2 }
]

for (const tc of XUNSHOU_TEST_CASES) {
  const result = createPan(true, 1, tc.shichen, tc.dayGanzhi, 'chaibu')
  assertEqual(result.xunShou, tc.xun, `${tc.xun}旬首（${tc.dayGanzhi}日${shichenNames[tc.shichen]}时）`)
}

// ================ 3. 三元定局表验证 ================
section('3. 三元定局表验证')

const SAN_YUAN_EXPECTED = {
  '冬至': [1, 7, 4], '小寒': [2, 8, 5], '大寒': [3, 9, 6],
  '立春': [8, 5, 2], '雨水': [9, 6, 3], '惊蛰': [1, 7, 4],
  '春分': [3, 9, 6], '清明': [4, 1, 7], '谷雨': [5, 2, 8],
  '立夏': [4, 1, 7], '小满': [5, 2, 8], '芒种': [6, 3, 9],
  '夏至': [9, 3, 6], '小暑': [8, 2, 5], '大暑': [7, 1, 4],
  '立秋': [2, 5, 8], '处暑': [1, 4, 7], '白露': [9, 3, 6],
  '秋分': [7, 1, 4], '寒露': [6, 9, 3], '霜降': [5, 8, 2],
  '立冬': [6, 9, 3], '小雪': [5, 8, 2], '大雪': [4, 7, 1]
}

for (const [jieqi, expected] of Object.entries(SAN_YUAN_EXPECTED)) {
  const actual = SAN_YUAN_TABLE[jieqi]
  test(`节气${jieqi}有定局数据`, actual !== undefined)
  if (actual) {
    assertEqual(actual[0], expected[0], `${jieqi}上元局数`)
    assertEqual(actual[1], expected[1], `${jieqi}中元局数`)
    assertEqual(actual[2], expected[2], `${jieqi}下元局数`)
  }
}

// ================ 4. 寄宫流派验证 ================
section('4. 寄宫流派验证')

assertEqual(getJiGong('chaibu', true), 2, '拆补派阳遁寄坤2')
assertEqual(getJiGong('chaibu', false), 2, '拆补派阴遁寄坤2')
assertEqual(getJiGong('zhirun', true), 2, '置闰派阳遁寄坤2')
assertEqual(getJiGong('zhirun', false), 2, '置闰派阴遁寄坤2')
assertEqual(getJiGong('zhangshi', true), 8, '张氏官局寄艮8')
assertEqual(getJiGong('zhangshi', false), 8, '张氏官局寄艮8')
assertEqual(getJiGong('yinyang', true), 8, '阴阳派阳遁寄艮8')
assertEqual(getJiGong('yinyang', false), 2, '阴阳派阴遁寄坤2')

// ================ 5. 空亡计算验证 ================
section('5. 空亡计算验证')

const XUN_KONGWANG = {
  '甲子': ['戌', '亥'],
  '甲戌': ['申', '酉'],
  '甲申': ['午', '未'],
  '甲午': ['辰', '巳'],
  '甲辰': ['寅', '卯'],
  '甲寅': ['子', '丑']
}

for (const tc of XUNSHOU_TEST_CASES) {
  const expectedZhi = XUN_KONGWANG[tc.xun]
  const result = createPan(true, 1, tc.shichen, tc.dayGanzhi, 'chaibu')
  assertEqual(result.xunShou, tc.xun, `${tc.xun}旬首`)
  assertEqual(result.kongWangZhi.length, 2, `${tc.xun}旬空亡数量`)
  test(`${tc.xun}旬空${expectedZhi[0]}`, result.kongWangZhi.includes(expectedZhi[0]))
  test(`${tc.xun}旬空${expectedZhi[1]}`, result.kongWangZhi.includes(expectedZhi[1]))
  test(`${tc.xun}旬空亡宫位数组存在`, Array.isArray(result.kongWangGongNums), typeof result.kongWangGongNums)
}

// ================ 6. 马星计算验证 ================
section('6. 马星计算验证')

const MAXING_EXPECTED = {
  0: '寅', 1: '亥', 2: '申', 3: '巳', 4: '寅', 5: '亥',
  6: '申', 7: '巳', 8: '寅', 9: '亥', 10: '申', 11: '巳'
}

for (let hour = 0; hour < 12; hour++) {
  const result = createPan(true, 1, hour, '甲子', 'chaibu')
  assertEqual(result.maXingZhi, MAXING_EXPECTED[hour], `${shichenNames[hour]}时马星`)
}

// ================ 7. 地盘三奇六仪验证 ================
section('7. 地盘三奇六仪排布验证')

const YANG1_DI = { 1:'戊', 2:'己', 3:'庚', 4:'辛', 5:'壬', 6:'癸', 7:'丁', 8:'丙', 9:'乙' }
const YIN9_DI = { 1:'丁', 2:'丙', 3:'乙', 4:'癸', 5:'壬', 6:'辛', 7:'庚', 8:'己', 9:'戊' }

function testDiPan(isYang, ju, expectedMap) {
  const type = isYang ? '阳' : '阴'
  const result = createPan(isYang, ju, 0, '甲子', 'chaibu')
  for (let g = 1; g <= 9; g++) {
    const palace = getPalace(result.palaces, g)
    if (palace) {
      assertEqual(palace.tiangan, expectedMap[g], `${type}遁${ju}局宫${g}地盘`)
    }
  }
}

testDiPan(true, 1, YANG1_DI)
testDiPan(false, 9, YIN9_DI)

// ================ 8. 内外盘标记验证 ================
section('8. 内外盘标记验证')

const NEI_WAI_YANG = { 1: '内', 8: '内', 3: '内', 4: '内', 9: '外', 2: '外', 7: '外', 6: '外' }
const NEI_WAI_YIN = { 1: '外', 8: '外', 3: '外', 4: '外', 9: '内', 2: '内', 7: '内', 6: '内' }

for (let ju = 1; ju <= 9; ju++) {
  const yangResult = createPan(true, ju, 0, '甲子', 'chaibu')
  const yinResult = createPan(false, ju, 0, '甲子', 'chaibu')
  for (let g = 1; g <= 9; g++) {
    if (g === 5) continue
    const yangPalace = getPalace(yangResult.palaces, g)
    const yinPalace = getPalace(yinResult.palaces, g)
    if (yangPalace) assertEqual(yangPalace.neiwai, NEI_WAI_YANG[g], `阳${ju}局宫${g}内外盘`)
    if (yinPalace) assertEqual(yinPalace.neiwai, NEI_WAI_YIN[g], `阴${ju}局宫${g}内外盘`)
  }
}

// ================ 结果输出 ================
const success = summary()
process.exit(success ? 0 : 1)
