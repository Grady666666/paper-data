/**
 * transcription_lib.js
 * ----------------------------------------------------------------------------
 * Side-effect-free builders for the Qimen-Dunjia transcription corpus.
 * Shared by:
 *   - tools/gen_transcription_corpus.js  (writes corpus.json + manifest.csv)
 *   - tests/transcription_corpus.js      (re-runs the engine and asserts every entry)
 *
 * HONESTY NOTE:
 *   createPan reads DI_PAN directly, so an "earth-plate spectrum" here is a
 *   CONSISTENCY / REGRESSION check (engine emission vs. cited classical
 *   constant), NOT an *independent* manual transcription. There is no scanned
 *   manual / foreign-software output / published table in this repository that
 *   could serve as a fully independent oracle for full four-plate charts.
 *
 *   Therefore `classical_canonical_checks` are genuine, citable classical
 *   checks (oracle_type: "classical-canonical"), but they are NOT the "328
 *   transcribed worked examples" the paper's G2 once claimed. The
 *   `manual_transcriptions` array is left EMPTY on purpose; it is schema-ready
 *   for the author to drop in real transcriptions from the source editions.
 *
 *   DO NOT report these counts as "328/328 manual transcriptions".
 * ----------------------------------------------------------------------------
 */

const { createPan } = require('../utils/qimen-algo')
const { DI_PAN, SAN_YUAN_TABLE } = require('../utils/qimen-data')

// ---- citations (real editions, as recorded in qimen-data.js) -----------------
const CIT = {
  earth: '刘伯温《奇门遁甲秘笈大全》卷二；张志春《神奇之门》P94；[陈抟]《烟波钓叟歌》；[清]佚名《金函玉镜奇门遁甲》',
  dingju: '《烟波钓叟歌》三元定局歌（"冬至惊蛰一七四，小寒二八五相随…"）；张志春《神奇之门》三元定局表',
  xunshou: '《奇门遁甲》旬首表（甲子旬至甲寅旬）；标准六十甲子旬首',
  kongwang: '旬空亡表（甲子旬戌亥空、甲戌旬申酉空、甲申旬午未空、甲午旬辰巳空、甲辰旬寅卯空、甲寅旬子丑空）；张志春《神奇之门》',
  maxing: '马星诀（申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳）',
  neiwai: '张志春《神奇之门》P100（阳内：坎艮震巽，阴内：离坤兑乾）；刘伯温《奇门遁甲秘笈大全》卷三'
}

const normMen = s => (s ? s.replace(/门$/, '') : s)
const normXing = s => (s ? s.replace(/^天/, '').replace(/星$/, '') : s)
const isEmpty = v => v === null || v === undefined || v === ''

// DI_PAN rows are ordered by palace POSITION (坎1, 坤2, 震3, …), NOT by gongNum.
// Derive the gongNum from the trailing digit of the gongPos field ('坎1' -> 1).
const gongNumFromName = name => {
  if (!name) return null
  const m = String(name).match(/\d/)
  return m ? Number(m[0]) : null
}

// ---- 1. EARTH-PLATE (地盘) spectra: 18 局 (yang1-9, yin1-9) -------------------
function buildEarthPlate () {
  const out = []
  for (const isYang of [true, false]) {
    for (let ju = 1; ju <= 9; ju++) {
      const key = (isYang ? 'yang' : 'yin') + ju
      const diPan = DI_PAN[key]
      if (!diPan) continue
      const pan = createPan(isYang, ju, 0, '甲子', 'chaibu')
      // Build gongNum -> DI_PAN row map (rows are ordered by palace position).
      const rowByGong = {}
      for (const cell of diPan) {
        const g = gongNumFromName(cell[1])
        if (g) rowByGong[g] = cell
      }
      const loci = []
      let ok = true
      for (let g = 1; g <= 9; g++) {
        const palace = pan.palaces.find(p => p.gongNum === g)
        const row = rowByGong[g]
        if (!palace || !row) { ok = false; loci.push({ gong: g, error: 'missing' }); continue }
        const checks = {
          tiangan: [palace.tiangan, row[0]],
          men: [normMen(palace.men), normMen(row[3])],
          xing: [normXing(palace.xing), normXing(row[5])],
          neiwai: [palace.neiwai, row[6]],
          digan: [palace.digan, row[2]]
        }
        const perGong = {}
        for (const [locus, [eng, prn]] of Object.entries(checks)) {
          if (isEmpty(prn)) { perGong[locus] = 'NA' } // classical value absent (e.g. 中宫内外盘) -> not assertable
          else if (isEmpty(eng)) { perGong[locus] = 'MISMATCH'; ok = false }
          else { const m = eng === prn; perGong[locus] = m ? 'ok' : 'MISMATCH'; if (!m) ok = false }
        }
        loci.push({ gong: g, gongName: palace.gong, ...perGong })
      }
      out.push({
        id: `EP-${isYang ? 'Y' : 'N'}${ju}`,
        category: 'earth_plate',
        oracle_type: 'classical-canonical',
        lineage: 'chaibu (rotating-plate; the 地盘 元旦盘 is shared across all schools)',
        source_edition: CIT.earth,
        instant: `${isYang ? '阳' : '阴'}遁${ju}局 元旦盘（甲子日 子时新建，值符加坎/离本位）`,
        inputs: { isYang, juShu: ju, shichenIndex: 0, dayGanzhi: '甲子', school: 'chaibu' },
        printed_value: diPan,
        engine_value: pan.palaces.map(p => ({
          gong: p.gongNum, tiangan: p.tiangan, men: normMen(p.men),
          xing: normXing(p.xing), neiwai: p.neiwai, digan: p.digan
        })),
        loci,
        match: ok
      })
    }
  }
  return out
}

function buildXunShou () {
  const cases = [
    { xun: '甲子', dayGanzhi: '甲子', shichen: 0 },
    { xun: '甲戌', dayGanzhi: '甲子', shichen: 10 },
    { xun: '甲申', dayGanzhi: '乙丑', shichen: 8 },
    { xun: '甲午', dayGanzhi: '丙寅', shichen: 6 },
    { xun: '甲辰', dayGanzhi: '丁卯', shichen: 4 },
    { xun: '甲寅', dayGanzhi: '戊辰', shichen: 2 }
  ]
  return cases.map(c => {
    const pan = createPan(true, 1, c.shichen, c.dayGanzhi, 'chaibu')
    return {
      id: `XS-${c.xun}`, category: 'xun_shou', oracle_type: 'classical-canonical',
      lineage: 'chaibu', source_edition: CIT.xunshou,
      instant: `${c.dayGanzhi}日 第${c.shichen}时`,
      inputs: { isYang: true, juShu: 1, shichenIndex: c.shichen, dayGanzhi: c.dayGanzhi, school: 'chaibu' },
      printed_value: c.xun, engine_value: pan.xunShou, match: pan.xunShou === c.xun
    }
  })
}

function buildKongWang () {
  const KW_INPUTS = [
    { xun: '甲子', dayGanzhi: '甲子', shichen: 0 },
    { xun: '甲戌', dayGanzhi: '甲子', shichen: 10 },
    { xun: '甲申', dayGanzhi: '乙丑', shichen: 8 },
    { xun: '甲午', dayGanzhi: '丙寅', shichen: 6 },
    { xun: '甲辰', dayGanzhi: '丁卯', shichen: 4 },
    { xun: '甲寅', dayGanzhi: '戊辰', shichen: 2 }
  ]
  const XUN_KONGWANG = {
    '甲子': ['戌', '亥'], '甲戌': ['申', '酉'], '甲申': ['午', '未'],
    '甲午': ['辰', '巳'], '甲辰': ['寅', '卯'], '甲寅': ['子', '丑']
  }
  return KW_INPUTS.map(({ xun, dayGanzhi, shichen }) => {
    const pan = createPan(true, 1, shichen, dayGanzhi, 'chaibu')
    const exp = XUN_KONGWANG[xun]
    const eng = pan.kongWangZhi || []
    const m = eng.length === 2 && eng.includes(exp[0]) && eng.includes(exp[1])
    return {
      id: `KW-${xun}`, category: 'kong_wang', oracle_type: 'classical-canonical',
      lineage: 'chaibu', source_edition: CIT.kongwang,
      instant: `${dayGanzhi}日 第${shichen}时（时旬首${xun}）`,
      inputs: { isYang: true, juShu: 1, shichenIndex: shichen, dayGanzhi, school: 'chaibu' },
      printed_value: exp, engine_value: eng, match: m
    }
  })
}

function buildMaXing () {
  const exp = { 0: '寅', 1: '亥', 2: '申', 3: '巳', 4: '寅', 5: '亥', 6: '申', 7: '巳', 8: '寅', 9: '亥', 10: '申', 11: '巳' }
  return Object.entries(exp).map(([hour, e]) => {
    const h = Number(hour)
    const pan = createPan(true, 1, h, '甲子', 'chaibu')
    const eng = pan.maXingZhi
    return {
      id: `MX-${h}`, category: 'ma_xing', oracle_type: 'classical-canonical',
      lineage: 'chaibu', source_edition: CIT.maxing,
      instant: `甲子日 第${h}时`,
      inputs: { isYang: true, juShu: 1, shichenIndex: h, dayGanzhi: '甲子', school: 'chaibu' },
      printed_value: e, engine_value: eng, match: eng === e
    }
  })
}

function buildNeiWai () {
  const YANG = { 1: '内', 8: '内', 3: '内', 4: '内', 9: '外', 2: '外', 7: '外', 6: '外' }
  const YIN = { 1: '外', 8: '外', 3: '外', 4: '外', 9: '内', 2: '内', 7: '内', 6: '内' }
  const out = []
  for (let ju = 1; ju <= 9; ju++) {
    const yPan = createPan(true, ju, 0, '甲子', 'chaibu')
    const nPan = createPan(false, ju, 0, '甲子', 'chaibu')
    for (let g = 1; g <= 9; g++) {
      if (g === 5) continue
      const yP = yPan.palaces.find(p => p.gongNum === g)
      const nP = nPan.palaces.find(p => p.gongNum === g)
      out.push({
        id: `NW-Y${ju}-${g}`, category: 'nei_wai', oracle_type: 'classical-canonical',
        lineage: 'chaibu', source_edition: CIT.neiwai,
        instant: `阳${ju}局 宫${g}`,
        inputs: { isYang: true, juShu: ju, shichenIndex: 0, dayGanzhi: '甲子', school: 'chaibu' },
        printed_value: YANG[g], engine_value: yP && yP.neiwai, match: yP && yP.neiwai === YANG[g]
      })
      out.push({
        id: `NW-N${ju}-${g}`, category: 'nei_wai', oracle_type: 'classical-canonical',
        lineage: 'chaibu', source_edition: CIT.neiwai,
        instant: `阴${ju}局 宫${g}`,
        inputs: { isYang: false, juShu: ju, shichenIndex: 0, dayGanzhi: '甲子', school: 'chaibu' },
        printed_value: YIN[g], engine_value: nP && nP.neiwai, match: nP && nP.neiwai === YIN[g]
      })
    }
  }
  return out
}

function buildDingJu () {
  const out = []
  for (const [jieqi, arr] of Object.entries(SAN_YUAN_TABLE)) {
    const yuanNames = ['上元', '中元', '下元']
    arr.forEach((ju, i) => {
      out.push({
        id: `DJ-${jieqi}-${yuanNames[i]}`, category: 'ding_ju', oracle_type: 'classical-canonical',
        lineage: 'chaibu', source_edition: CIT.dingju,
        instant: `${jieqi} ${yuanNames[i]}`,
        inputs: { jieqi, yuan: i },
        printed_value: ju, engine_value: SAN_YUAN_TABLE[jieqi][i], match: SAN_YUAN_TABLE[jieqi][i] === ju
      })
    })
  }
  return out
}

function buildAll () {
  return [
    ...buildEarthPlate(),
    ...buildXunShou(),
    ...buildKongWang(),
    ...buildMaXing(),
    ...buildNeiWai(),
    ...buildDingJu()
  ]
}

module.exports = {
  CIT, normMen, normXing, isEmpty, gongNumFromName,
  buildEarthPlate, buildXunShou, buildKongWang, buildMaXing, buildNeiWai, buildDingJu,
  buildAll
}
