/**
 * ============================================================
 * 梅花易数算法综合测试
 * 验证内容：
 *   1. 先天八卦数
 *   2. 数字起卦
 *   3. 时间起卦
 *   4. 文字起卦（单字/多字）
 *   5. 颜色/方位起卦
 *   6. 互卦计算
 *   7. 变卦计算
 *   8. 错卦/综卦计算
 *   9. 体用生克分析
 *   10. 边界情况处理
 * ============================================================
 */

const { test, assertEqual, section, reset, summary } = require('./_utils')
const { 
  qiguaByNumber, 
  qiguaByTime, 
  qiguaByText, 
  qiguaByColor, 
  qiguaByPosition 
} = require('../utils/meihua-algo')
const { TRIGRAM_BY_NUMBER } = require('../utils/yi-jing-data')

console.log('\n' + '='.repeat(60))
console.log('梅花易数算法综合测试')
console.log('='.repeat(60))

reset()

// ================ 1. 先天八卦数验证 ================
section('1. 先天八卦数验证')

assertEqual(TRIGRAM_BY_NUMBER[1], 'qian', '先天卦数1乾')
assertEqual(TRIGRAM_BY_NUMBER[2], 'dui', '先天卦数2兑')
assertEqual(TRIGRAM_BY_NUMBER[3], 'li', '先天卦数3离')
assertEqual(TRIGRAM_BY_NUMBER[4], 'zhen', '先天卦数4震')
assertEqual(TRIGRAM_BY_NUMBER[5], 'xun', '先天卦数5巽')
assertEqual(TRIGRAM_BY_NUMBER[6], 'kan', '先天卦数6坎')
assertEqual(TRIGRAM_BY_NUMBER[7], 'gen', '先天卦数7艮')
assertEqual(TRIGRAM_BY_NUMBER[8], 'kun', '先天卦数8坤')

// ================ 2. 数字起卦 ================
section('2. 数字起卦')

const numGua1 = qiguaByNumber(7, 8)
assertEqual(numGua1.benGua.upperName, '艮', '数字起卦(7,8)上卦=艮')
assertEqual(numGua1.benGua.lowerName, '坤', '数字起卦(7,8)下卦=坤')
assertEqual(numGua1.benGua.name, '山地剥', '数字起卦(7,8)卦名=山地剥')
test('数字起卦动爻有效', numGua1.dongYao >= 1 && numGua1.dongYao <= 6, numGua1.dongYao)

const numGua2 = qiguaByNumber(8, 8)
assertEqual(numGua2.benGua.upperName, '坤', '数字起卦(8,8)上卦=坤')
assertEqual(numGua2.benGua.lowerName, '坤', '数字起卦(8,8)下卦=坤')

const qianGua = qiguaByNumber(1, 1)
assertEqual(qianGua.benGua.upperName, '乾', '数字起卦(1,1)上卦=乾')
assertEqual(qianGua.benGua.lowerName, '乾', '数字起卦(1,1)下卦=乾')

// ================ 3. 时间起卦 ================
section('3. 时间起卦')

const timeGua = qiguaByTime(new Date('2024-01-01T08:00:00'))
test('时间起卦上卦有效', timeGua.benGua && timeGua.benGua.upperName, timeGua.benGua?.upperName)
test('时间起卦下卦有效', timeGua.benGua && timeGua.benGua.lowerName, timeGua.benGua?.lowerName)
test('时间起卦卦名有效', !!timeGua.benGua.name, timeGua.benGua.name)
test('时间起卦动爻有效', timeGua.dongYao >= 1 && timeGua.dongYao <= 6, timeGua.dongYao)

// ================ 4. 文字起卦 ================
section('4. 文字起卦')

const textGua1 = qiguaByText('测试')
test('文字起卦("测试")上卦有效', textGua1.benGua && textGua1.benGua.upperName, textGua1.benGua?.upperName)
test('文字起卦("测试")下卦有效', textGua1.benGua && textGua1.benGua.lowerName, textGua1.benGua?.lowerName)
test('文字起卦动爻有效', textGua1.dongYao >= 1 && textGua1.dongYao <= 6, textGua1.dongYao)

const textGua2 = qiguaByText('测')
test('单字起卦("测")上卦有效', textGua2.benGua && textGua2.benGua.upperName, textGua2.benGua?.upperName)
test('单字起卦("测")下卦有效', textGua2.benGua && textGua2.benGua.lowerName, textGua2.benGua?.lowerName)

// 空输入处理
assertEqual(qiguaByText(''), null, '空文字起卦返回null')
assertEqual(qiguaByText('   '), null, '全空格起卦返回null')

// ================ 5. 颜色/方位起卦 ================
section('5. 颜色/方位起卦')

const colorGua = qiguaByColor('红色')
test('颜色起卦("红色")上卦有效', colorGua.benGua && colorGua.benGua.upperName, colorGua.benGua?.upperName)
test('颜色起卦("红色")下卦有效', colorGua.benGua && colorGua.benGua.lowerName, colorGua.benGua?.lowerName)

const posGua = qiguaByPosition('东方')
test('方位起卦("东方")上卦有效', posGua.benGua && posGua.benGua.upperName, posGua.benGua?.upperName)
test('方位起卦("东方")下卦有效', posGua.benGua && posGua.benGua.lowerName, posGua.benGua?.lowerName)

// ================ 6. 互卦计算 ================
section('6. 互卦计算')

// 水山蹇 (6,7) 互卦验证
const jianGua = qiguaByNumber(6, 7)
test('水山蹇互卦上卦非空', jianGua.huGua && jianGua.huGua.upperName, jianGua.huGua?.upperName)
test('水山蹇互卦下卦非空', jianGua.huGua && jianGua.huGua.lowerName, jianGua.huGua?.lowerName)

// 泽火革 (2,3) 互卦验证 - 应为天风姤
const geGua = qiguaByNumber(2, 3)
test('泽火革互卦上卦=乾', geGua.huGua?.upperName === '乾', geGua.huGua?.upperName)
test('泽火革互卦下卦=巽', geGua.huGua?.lowerName === '巽', geGua.huGua?.lowerName)

// ================ 7. 变卦计算 ================
section('7. 变卦计算')

// 验证变卦存在
test('变卦存在', qianGua.bianGua && qianGua.bianGua.upperName, qianGua.bianGua?.upperName)
test('变卦下卦存在', qianGua.bianGua && qianGua.bianGua.lowerName, qianGua.bianGua?.lowerName)

// ================ 8. 错卦/综卦计算 ================
section('8. 错卦/综卦计算')

// 乾卦错卦应为坤
test('乾卦错卦上卦=坤', qianGua.cuoGua?.upperName === '坤', qianGua.cuoGua?.upperName)
test('乾卦错卦下卦=坤', qianGua.cuoGua?.lowerName === '坤', qianGua.cuoGua?.lowerName)

// 综卦验证
test('综卦存在', qianGua.zongGua !== undefined)

// ================ 9. 体用生克分析 ================
section('9. 体用生克分析')

test('体卦存在', numGua1.tiYong && numGua1.tiYong.ti !== undefined, numGua1.tiYong?.ti?.name)
test('用卦存在', numGua1.tiYong && numGua1.tiYong.yong !== undefined, numGua1.tiYong?.yong?.name)
test('体用关系有效', ['比和','生我','我生','我克','克我'].includes(numGua1.tiYong?.relation), numGua1.tiYong?.relation)

// ================ 10. 夜子时边界验证 ================
section('10. 夜子时（23:00后）边界验证')

// 23:00后属于次日子时
const yeziShi = qiguaByTime(new Date('2024-01-01T23:30:00'))
test('夜子时起卦有效', yeziShi.benGua && yeziShi.benGua.upperName, yeziShi.benGua?.upperName)
test('夜子时动爻有效', yeziShi.dongYao >= 1 && yeziShi.dongYao <= 6, yeziShi.dongYao)

// ================ 结果输出 ================
const success = summary()
process.exit(success ? 0 : 1)
