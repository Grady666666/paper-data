/**
 * ============================================================
 * 飞盘奇门算法综合测试
 * 验证内容：
 *   1. 飞盘2流派差异（茅山飞盘/奇门鸣法）
 *   2. 九星阳顺阴逆飞布（含中5宫）
 *   3. 天盘干独立飞布
 *   4. 八门阳顺阴逆飞布（不入中宫）
 *   5. 九神阳顺阴逆飞布（含中5宫）
 *   6. 18局伏吟验证
 *   7. 阳1局十时辰值使门验证
 * ============================================================
 */

const { test, assertEqual, section, getPalace, reset, summary } = require('./_utils')
const { createFeiPan, FEIPAN_SCHOOLS } = require('../utils/qimen-algo')

console.log('\n' + '='.repeat(60))
console.log('飞盘奇门算法综合测试')
console.log('='.repeat(60))

reset()

// ================ 1. 飞盘2流派差异 ================
section('1. 飞盘2流派差异')

const feipanSchools = ['maoshan_feipan', 'mingfa']
const expectedNineGods = {
  maoshan_feipan: { yangCenter: '勾陈', yinCenter: '太常' },
  mingfa: { yangCenter: '白虎', yinCenter: '太常' }
}

for (const s of feipanSchools) {
  const yang = createFeiPan(true, 1, 0, '甲子', s)
  const yin = createFeiPan(false, 1, 0, '甲子', s)
  const yangCenter = getPalace(yang.palaces, 5)
  const yinCenter = getPalace(yin.palaces, 5)
  assertEqual(yangCenter.shen, expectedNineGods[s].yangCenter, `${FEIPAN_SCHOOLS[s].name}阳遁中5神`)
  assertEqual(yinCenter.shen, expectedNineGods[s].yinCenter, `${FEIPAN_SCHOOLS[s].name}阴遁中5神`)
}

// ================ 2. 九星飞布验证 ================
section('2. 九星飞布（阳顺阴逆，含中5宫）')

const fpYang1Jiazi = createFeiPan(true, 1, 0, '甲子', 'maoshan_feipan')
assertEqual(fpYang1Jiazi.zhifuXing, '天蓬星', '飞盘阳1局甲子时值符星')
test('飞盘阳1局甲子时值符落一宫', fpYang1Jiazi.zhifuGong === '一宫', fpYang1Jiazi.zhifuGong)

const fpYang1Yichou = createFeiPan(true, 1, 1, '甲子', 'maoshan_feipan')
assertEqual(fpYang1Yichou.zhifuXing, '天蓬星', '飞盘阳1局乙丑时值符星')
test('飞盘阳1局乙丑时值符落九宫', fpYang1Yichou.zhifuGong === '九宫', fpYang1Yichou.zhifuGong)

const fpYin1Yichou = createFeiPan(false, 1, 1, '甲子', 'maoshan_feipan')
assertEqual(fpYin1Yichou.zhifuXing, '天蓬星', '飞盘阴1局乙丑时值符星')
test('飞盘阴1局乙丑时值符落四宫', fpYin1Yichou.zhifuGong === '四宫', fpYin1Yichou.zhifuGong)

// 验证九宫都有星
for (let i = 1; i <= 9; i++) {
  const p = getPalace(fpYang1Yichou.palaces, i)
  if (p) {
    test(`飞盘阳1局乙丑时${p.gong}星非空`, p.xing && p.xing.length > 0, p.xing)
  }
}

// ================ 3. 天盘干独立飞布验证 ================
section('3. 天盘干独立飞布')

const LIU_YI_ORDER = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙']
for (let i = 1; i <= 9; i++) {
  const p = getPalace(fpYang1Jiazi.palaces, i)
  if (p) {
    assertEqual(p.tianPanGan, LIU_YI_ORDER[i-1], `飞盘阳1局甲子时宫${i}天盘干`)
  }
}

// ================ 4. 八门飞布验证 ================
section('4. 八门飞布（九宫飞泊，各门轮飞入中）')

// 伏吟局八门本位（中五宫为"中"占位，无门）
const menBenwei = {
  1: '休门', 2: '死门', 3: '伤门', 4: '杜门',
  6: '开门', 7: '惊门', 8: '生门', 9: '景门'
}
for (let g = 1; g <= 9; g++) {
  if (g === 5) continue
  const p = getPalace(fpYang1Jiazi.palaces, g)
  if (p) {
    assertEqual(p.men, menBenwei[g], `飞盘阳1局甲子时宫${g}门本位`)
  }
}
// 伏吟局中五宫无门
const pZhong = getPalace(fpYang1Jiazi.palaces, 5)
assertEqual(!pZhong.men, true, '飞盘阳1局甲子时中五宫无门（伏吟空位在中）')

// ================ 5. 九神飞布验证 ================
section('5. 九神飞布（含中5宫）')

// 值符宫应有值符神
const p1 = getPalace(fpYang1Jiazi.palaces, 1)
assertEqual(p1.shen, '值符', '飞盘阳1局甲子时坎1神=值符')

// ================ 6. 18局伏吟验证 ================
section('6. 飞盘18局伏吟验证')

const xingBenwei = {
  1: '天蓬星', 2: '天芮星', 3: '天冲星', 4: '天辅星',
  5: '天禽星', 6: '天心星', 7: '天柱星', 8: '天任星', 9: '天英星'
}

function testFeiPanFuyin(isYang, ju) {
  const type = isYang ? '阳' : '阴'
  const result = createFeiPan(isYang, ju, 0, '甲子', 'maoshan_feipan')
  
  for (let g = 1; g <= 9; g++) {
    const palace = getPalace(result.palaces, g)
    if (palace) {
      assertEqual(palace.xing, xingBenwei[g], `飞盘${type}${ju}局伏吟宫${g}星本位`)
    }
  }
  
  for (let g = 1; g <= 9; g++) {
    if (g === 5) continue
    const palace = getPalace(result.palaces, g)
    if (palace) {
      assertEqual(palace.men, menBenwei[g], `飞盘${type}${ju}局伏吟宫${g}门本位`)
    }
  }
  // 伏吟局中五宫无门
  const palaceZhong = getPalace(result.palaces, 5)
  assertEqual(!palaceZhong.men, true, `飞盘${type}${ju}局伏吟中五宫无门`)
}

for (let ju = 1; ju <= 9; ju++) {
  testFeiPanFuyin(true, ju)
  testFeiPanFuyin(false, ju)
}

// ================ 7. 阳1局十时辰值使门验证 ================
section('7. 飞盘阳1局十时辰值使门验证（八门轮飞入中）')

const shichenNames = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
// 飞盘八门按洛书九宫飞泊，休门落宫顺序：1→2→3→4→5→6→7→8→9→1（中五宫算一步，门可入中）
const feipanExpectedGong = {
  0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 1
}

for (let hour = 0; hour < 10; hour++) {
  const result = createFeiPan(true, 1, hour, '甲子', 'maoshan_feipan')
  let xiumenGong = -1
  for (const p of result.palaces) {
    if (p.men === '休门') {
      xiumenGong = p.gongNum
      break
    }
  }
  assertEqual(xiumenGong, feipanExpectedGong[hour], `飞盘阳1局${shichenNames[hour]}时休门落宫`)
}

// ================ 结果输出 ================
const success = summary()
process.exit(success ? 0 : 1)
