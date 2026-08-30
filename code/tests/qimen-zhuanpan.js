/**
 * ============================================================
 * 转盘奇门算法综合测试
 * 验证内容：
 *   1. 4流派寄宫差异
 *   2. 九星恒顺排布
 *   3. 值使门阳顺阴逆排布
 *   4. 八神阳顺阴逆排布
 *   5. 天盘三奇六仪排布
 *   6. 18局伏吟验证
 *   7. 格局判断（伏吟/反吟）
 * ============================================================
 */

const { test, assertEqual, section, getPalace, reset, summary } = require('./_utils')
const { createPan, QIMEN_SCHOOLS } = require('../utils/qimen-algo')

console.log('\n' + '='.repeat(60))
console.log('转盘奇门算法综合测试')
console.log('='.repeat(60))

reset()

// ================ 1. 转盘4流派寄宫差异 ================
section('1. 转盘4流派寄宫差异')

const schools = ['chaibu', 'zhirun', 'zhangshi', 'yinyang']
const expectedJiGong = {
  chaibu: { yang: 2, yin: 2 },
  zhirun: { yang: 2, yin: 2 },
  zhangshi: { yang: 8, yin: 8 },
  yinyang: { yang: 8, yin: 2 }
}

for (const s of schools) {
  const yang = createPan(true, 1, 0, '甲子', s)
  const yin = createPan(false, 1, 0, '甲子', s)
  assertEqual(yang.jiGong, expectedJiGong[s].yang, `${QIMEN_SCHOOLS[s].name}阳遁寄宫`)
  assertEqual(yin.jiGong, expectedJiGong[s].yin, `${QIMEN_SCHOOLS[s].name}阴遁寄宫`)
}

// ================ 2. 九星恒顺排布验证 ================
section('2. 值符星排布（恒顺布）')

const yang1Jiazi = createPan(true, 1, 0, '甲子', 'chaibu')
assertEqual(yang1Jiazi.zhifuXing, '天蓬星', '阳1局甲子时值符星')
test('阳1局甲子时值符落一宫', yang1Jiazi.zhifuGong === '一宫', yang1Jiazi.zhifuGong)

const yang1Yichou = createPan(true, 1, 1, '甲子', 'chaibu')
assertEqual(yang1Yichou.zhifuXing, '天蓬星', '阳1局乙丑时值符星')
test('阳1局乙丑时值符落九宫', yang1Yichou.zhifuGong === '九宫', yang1Yichou.zhifuGong)

// ================ 3. 值使门排布验证 ================
section('3. 值使门排布（阳顺阴逆）')

assertEqual(yang1Jiazi.zhishiMen, '休门', '阳1局甲子时值使门')
const jiaziMen1 = getPalace(yang1Jiazi.palaces, 1)
assertEqual(jiaziMen1.men, '休门', '阳1局甲子时坎1门')

// 《神奇之门》P125 阳1局十时辰值使门验证
section('3.1 阳1局十时辰值使门（《神奇之门》P125）')

const shichenNames = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
const expectedMenGong = {
  0: 1, 1: 2, 2: 3, 3: 4, 4: 2, 5: 6, 6: 7, 7: 8, 8: 9, 9: 1
}

for (let hour = 0; hour < 10; hour++) {
  const result = createPan(true, 1, hour, '甲子', 'chaibu')
  let xiumenGong = -1
  for (const p of result.palaces) {
    if (p.men === '休门') {
      xiumenGong = p.gongNum
      break
    }
  }
  const actualGong = xiumenGong === 5 ? 2 : xiumenGong
  assertEqual(actualGong, expectedMenGong[hour], `阳1局${shichenNames[hour]}时休门落宫`)
}

// 阴遁验证
const yin1Jiazi = createPan(false, 1, 0, '甲子', 'chaibu')
assertEqual(yin1Jiazi.zhishiMen, '休门', '阴1局甲子时值使门')

// ================ 4. 八神排布验证 ================
section('4. 八神排布（阳顺阴逆）')

const jiaziShen1 = getPalace(yang1Jiazi.palaces, 1)
assertEqual(jiaziShen1.shen, '值符', '阳1局甲子时坎1神')

const yichouShen9 = getPalace(yang1Yichou.palaces, 9)
assertEqual(yichouShen9.shen, '值符', '阳1局乙丑时离9神')

// ================ 5. 天盘干计算 ================
section('5. 天盘干排布验证')

// 伏吟局天盘与地盘相同
for (const p of yang1Jiazi.palaces) {
  if (p.gongNum !== 5) {
    assertEqual(p.tianPanGan, p.tiangan, `阳1局甲子时${p.gong}天盘与地盘相同`)
  }
}

// 阳1局乙丑时各宫天盘干非空
const yang1YichouPalaces = yang1Yichou.palaces.filter(p => p.gongNum !== 5)
for (const p of yang1YichouPalaces) {
  test(`阳1局乙丑时${p.gong}天盘干非空`, p.tianPanGan && p.tianPanGan.length > 0, p.tianPanGan)
}

// ================ 6. 18局伏吟验证 ================
section('6. 18局伏吟验证（六甲之时）')

const xingBenwei = {
  1: '天蓬星', 2: '天芮星', 3: '天冲星', 4: '天辅星',
  5: '天禽星', 6: '天心星', 7: '天柱星', 8: '天任星', 9: '天英星'
}
const menBenwei = {
  1: '休门', 2: '死门', 3: '伤门', 4: '杜门',
  6: '开门', 7: '惊门', 8: '生门', 9: '景门'
}

function testZhuanPanFuyin(isYang, ju, expectedZhifuXing, expectedZhishiMen) {
  const type = isYang ? '阳' : '阴'
  const result = createPan(isYang, ju, 0, '甲子', 'chaibu')
  test(`${type}遁${ju}局甲子时伏吟`, result.geju === '伏吟' || result.gejuDetail.fuYin?.all === true, result.geju)
  assertEqual(result.zhifuXing, expectedZhifuXing, `${type}${ju}局值符星`)
  assertEqual(result.zhishiMen, expectedZhishiMen, `${type}${ju}局值使门`)
  
  for (let g = 1; g <= 9; g++) {
    if (g === 5) continue
    const palace = getPalace(result.palaces, g)
    if (palace) {
      if (!(g === 2 && ju === 5 && isYang)) {
        assertEqual(palace.xing, xingBenwei[g], `${type}${ju}局伏吟宫${g}星本位`)
      }
      assertEqual(palace.men, menBenwei[g], `${type}${ju}局伏吟宫${g}门本位`)
    }
  }
}

testZhuanPanFuyin(true, 1, '天蓬星', '休门')
testZhuanPanFuyin(true, 2, '天芮星', '死门')
testZhuanPanFuyin(true, 3, '天冲星', '伤门')
testZhuanPanFuyin(true, 4, '天辅星', '杜门')
testZhuanPanFuyin(true, 5, '天禽星', '死门')
testZhuanPanFuyin(true, 6, '天心星', '开门')
testZhuanPanFuyin(true, 7, '天柱星', '惊门')
testZhuanPanFuyin(true, 8, '天任星', '生门')
testZhuanPanFuyin(true, 9, '天英星', '景门')

testZhuanPanFuyin(false, 9, '天英星', '景门')
testZhuanPanFuyin(false, 8, '天任星', '生门')
testZhuanPanFuyin(false, 7, '天柱星', '惊门')
testZhuanPanFuyin(false, 6, '天心星', '开门')
testZhuanPanFuyin(false, 5, '天禽星', '死门')
testZhuanPanFuyin(false, 4, '天辅星', '杜门')
testZhuanPanFuyin(false, 3, '天冲星', '伤门')
testZhuanPanFuyin(false, 2, '天芮星', '死门')
testZhuanPanFuyin(false, 1, '天蓬星', '休门')

// ================ 7. 格局判断验证 ================
section('7. 格局判断验证')

// 伏吟局不是反吟
test('阳1局甲子时伏吟', yang1Jiazi.geju === '伏吟' || yang1Jiazi.gejuDetail.fuYin?.all === true, yang1Jiazi.geju)
test('阳1局甲子时非反吟', yang1Jiazi.geju !== '反吟' && yang1Jiazi.gejuDetail.fanYin?.all !== true, yang1Jiazi.geju)

// 甲时干落宫验证
const result = createPan(true, 1, 0, '甲子', 'chaibu')
test('甲日/甲时落值符宫', result.riganGong.includes('一宫') || result.riganGong.includes('值符'))

// ================ 结果输出 ================
const success = summary()
process.exit(success ? 0 : 1)
