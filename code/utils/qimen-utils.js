const { SHICHEN_LIST, SHICHEN_TIMES, DIRECTION_MAP, MEN_WUXING, GONG_WUXING, HUAXIE_METHODS } = require('./qimen-data')
const { getShichenIndex, getJuFromDate } = require('./qimen-algo')

function getCurrentDateTime() {
  const now = new Date()
  const hour = now.getHours()
  let targetDate = new Date(now)
  if (hour >= 23) {
    targetDate.setDate(targetDate.getDate() + 1)
  }
  const year = targetDate.getFullYear()
  const month = String(targetDate.getMonth() + 1).padStart(2, '0')
  const day = String(targetDate.getDate()).padStart(2, '0')
  const shichenIndex = getShichenIndex(hour)
  return {
    date: `${year}-${month}-${day}`,
    shichenIndex
  }
}

function calculateJuInfo(date) {
  if (!date) return { jieqi: '', ganzhi: '' }
  const result = getJuFromDate(date, 'chaibu')
  return {
    jieqi: result.jieqi,
    ganzhi: result.dayGanzhi
  }
}

function wuxingKe(a, b) {
  const ke = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' }
  return ke[a] === b
}

function wuxingSheng(a, b) {
  const sheng = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' }
  return sheng[a] === b
}

function getXingType(xing) {
  if (!xing) return ''
  const map = {
    '天蓬星': 'xiong', '天芮星': 'xiong', '天冲星': 'ji',
    '天辅星': 'ji', '天禽星': 'ji', '天心星': 'ji',
    '天柱星': 'xiong', '天任星': 'ji', '天英星': 'zhong'
  }
  return map[xing] || ''
}

function getMenType(men) {
  if (!men) return ''
  const map = {
    '休门': 'ji', '生门': 'ji', '伤门': 'xiong', '杜门': 'zhong',
    '景门': 'zhong', '死门': 'xiong', '惊门': 'xiong', '开门': 'ji'
  }
  return map[men] || ''
}

function calculateLuckyDirections(palaces) {
  const lucky = []
  for (const p of palaces) {
    if (p.men === '生门' || p.men === '开门' || p.men === '休门') {
      const dir = DIRECTION_MAP[p.gongNum]
      if (dir) {
        lucky.push({
          direction: dir.name,
          detail: dir.detail,
          reason: `${p.men}所在，${p.men === '生门' ? '利于求财' : p.men === '开门' ? '利于事业' : '利于休息'}`,
          men: p.men,
          xing: p.xing,
          shen: p.shen
        })
      }
    }
  }
  return lucky
}

function calculateAvoidDirections(palaces) {
  const avoid = []
  for (const p of palaces) {
    if (p.men === '死门' || p.men === '伤门' || p.men === '惊门') {
      const dir = DIRECTION_MAP[p.gongNum]
      if (dir) {
        avoid.push({
          direction: dir.name,
          detail: dir.detail,
          reason: `${p.men}所在，${p.men === '死门' ? '主停滞' : p.men === '伤门' ? '主损伤' : '主惊恐'}，宜避开`,
          men: p.men,
          shen: p.shen
        })
      }
    }
  }
  return avoid
}

function calculateLuckyTimes(currentShichenIndex) {
  const times = []
  const jiTimes = ['巳时', '午时', '申时', '辰时']
  const xiongTimes = ['子时', '亥时']
  for (let i = 0; i < SHICHEN_LIST.length; i++) {
    const name = SHICHEN_LIST[i]
    let level = 'zhong'
    let detail = ''
    if (currentShichenIndex !== undefined && i === currentShichenIndex) {
      level = 'current'
      detail = '当前时辰'
    } else if (jiTimes.includes(name)) {
      level = 'ji'
      detail = '吉时，适合开展重要活动'
    } else if (xiongTimes.includes(name)) {
      level = 'xiong'
      detail = '凶时，建议谨慎行事'
    } else {
      detail = '中平时，可酌情安排'
    }
    times.push({
      name: `${name} (${SHICHEN_TIMES[i]})`,
      level,
      detail
    })
  }
  times.sort((a, b) => {
    const order = { ji: 0, current: 1, zhong: 2, xiong: 3 }
    return order[a.level] - order[b.level]
  })
  return times
}

function calculateHuaxie(palaces) {
  const huaxieList = []
  const processed = new Set()
  for (const p of palaces) {
    if (p.shen && HUAXIE_METHODS[p.shen] && !processed.has(p.shen)) {
      huaxieList.push({
        name: p.shen,
        level: p.shenType,
        methods: HUAXIE_METHODS[p.shen]
      })
      processed.add(p.shen)
    }
    if (p.men && HUAXIE_METHODS[p.men] && !processed.has(p.men)) {
      huaxieList.push({
        name: p.men,
        level: p.menType,
        methods: HUAXIE_METHODS[p.men]
      })
      processed.add(p.men)
    }
  }
  return huaxieList
}

function generateSancaiTips(panResult) {
  const tips = []
  const palaces = panResult.palaces
  const zhifuXing = panResult.zhifuXing
  const zhifuType = getXingType(zhifuXing)
  if (zhifuType === 'ji') {
    tips.push(`天时：值符${zhifuXing}为吉星，天时有利，宜进取`)
  } else if (zhifuType === 'xiong') {
    tips.push(`天时：值符${zhifuXing}为凶星，天时不利，宜守不宜动`)
  } else {
    tips.push(`天时：值符${zhifuXing}为中平，天时一般，量力而行`)
  }

  const zhishiMen = panResult.zhishiMen
  const menType = getMenType(zhishiMen)
  if (menType === 'ji') {
    tips.push(`人和：值使${zhishiMen}为吉门，人事顺遂，易得助力`)
  } else if (menType === 'xiong') {
    tips.push(`人和：值使${zhishiMen}为凶门，人事多阻，需防口舌`)
  } else {
    tips.push(`人和：值使${zhishiMen}为中平，人事平稳，需主动争取`)
  }

  let zhifuShenGong = ''
  for (const p of palaces) {
    if (p.shen === '值符') {
      zhifuShenGong = p.gong
      break
    }
  }
  tips.push(`神助：值符神落${zhifuShenGong}，吉神护佑方位在此`)

  let jiGong = ''
  let xiongGong = ''
  for (const p of palaces) {
    if (p.men === '生门' || p.men === '开门') {
      jiGong += p.gong + ' '
    }
    if (p.men === '死门' || p.men === '惊门') {
      xiongGong += p.gong + ' '
    }
  }
  if (jiGong) tips.push(`地利：吉门所在方位${jiGong.trim()}，利于行事；凶门方位${xiongGong.trim() || '无明显凶方'}，宜避开`)

  return tips
}

function generateGejuTips(panResult, isYang) {
  const tips = []
  const palaces = panResult.palaces
  const gejuDetail = panResult.gejuDetail || {}

  if (panResult.geju === '伏吟') {
    tips.push(`凶格「伏吟」：值符星未移动，仍落原宫${panResult.zhifuGong}，九星八门各归本位。主停滞、闭塞、呻吟之象，宜守不宜动`)
  } else if (panResult.geju === '反吟') {
    tips.push(`凶格「反吟」：值符星落对宫${panResult.zhifuGong}，九星八门冲克反复。主动荡、反复、不安之象，事多颠倒`)
  }

  if (gejuDetail.jiXing && gejuDetail.jiXing.length > 0) {
    for (const jx of gejuDetail.jiXing) {
      tips.push(`凶格「六仪击刑」：天盘${jx.gan}加临${jx.gongName}，六仪击刑，主损伤、刑灾、不顺，宜谨慎`)
    }
  }

  if (gejuDetail.ruMu && gejuDetail.ruMu.length > 0) {
    for (const rm of gejuDetail.ruMu) {
      tips.push(`凶格「入墓」：天盘${rm.gan}加临${rm.gongName}入墓，主蒙蔽、暗昧、才华难展、事多阻滞`)
    }
  }

  if (gejuDetail.shiGanKeying && gejuDetail.shiGanKeying.length > 0) {
    for (const ky of gejuDetail.shiGanKeying) {
      const jxText = ky.jixiong === 'ji' ? '吉格' : ky.jixiong === 'xiong' ? '凶格' : '格局'
      tips.push(`${jxText}「${ky.name}」：天盘${ky.tianPan}加地盘${ky.diPan}于${ky.gongName}，${ky.desc}`)
    }
  }

  for (const p of palaces) {
    if (p.tianPanGan === '乙' || p.tianPanGan === '丙' || p.tianPanGan === '丁') {
      if (p.men === '开门' || p.men === '休门' || p.men === '生门') {
        tips.push(`吉格「三奇吉门」：天盘${p.tianPanGan}奇落${p.gong}临${p.men}，吉象，谋为可就`)
      }
    }
  }

  if (gejuDetail.menPo && gejuDetail.menPo.length > 0) {
    for (const mp of gejuDetail.menPo) {
      tips.push(`凶格「门迫」：${mp.men}（${mp.menWuxing}）落${mp.gongName}（${mp.gongWuxing}），门克宫为迫，事多阻逆、吉门不吉、凶门更凶`)
    }
  }

  if (gejuDetail.gongKeMen && gejuDetail.gongKeMen.length > 0) {
    for (const gkm of gejuDetail.gongKeMen) {
      tips.push(`格局「宫克门（制）」：${gkm.men}（${gkm.menWuxing}）落${gkm.gongName}（${gkm.gongWuxing}），宫克门为制，门受宫制，吉门威力减弱，凶门受制稍缓`)
    }
  }

  for (const p of palaces) {
    if (p.men && p.gongNum) {
      const mW = MEN_WUXING[p.men]
      const gW = GONG_WUXING[p.gongNum]
      if (mW && gW && wuxingSheng(gW, mW)) {
        tips.push(`吉格「门生宫」：${p.men}（${mW}）落${p.gong}（${gW}），宫生门为和，吉门更吉，凶门得生亦凶`)
      } else if (mW && gW && wuxingSheng(mW, gW)) {
        tips.push(`格局「门宫相生」：${p.men}（${mW}）落${p.gong}（${gW}），门生宫为义，门宫相生，诸事顺遂`)
      }
    }
  }

  if (tips.length === 0) {
    tips.push('当前无明显特殊格局，以值符值使吉凶为主进行判断')
  }

  return tips
}

module.exports = {
  getCurrentDateTime,
  calculateJuInfo,
  wuxingKe,
  wuxingSheng,
  getXingType,
  getMenType,
  calculateLuckyDirections,
  calculateAvoidDirections,
  calculateLuckyTimes,
  calculateHuaxie,
  generateSancaiTips,
  generateGejuTips
}
