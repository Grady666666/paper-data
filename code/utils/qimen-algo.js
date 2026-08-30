const {
  DI_PAN,
  TIAN_GAN,
  DI_ZHI,
  SAN_YUAN_TABLE,
  SHANG_YUAN,
  ZHONG_YUAN,
  XIA_YUAN
} = require('./qimen-data')

// 引入 lunar-javascript（寿星天文历）用于精确计算节气与干支
const { Solar } = require('./lunar')

const GONG_NUM_TO_NAME = {
  1: '坎1', 2: '坤2', 3: '震3', 4: '巽4', 5: '中5',
  6: '乾6', 7: '兑7', 8: '艮8', 9: '离9'
}

const GONG_NAME_TO_NUM = {
  '坎1': 1, '坤2': 2, '震3': 3, '巽4': 4, '中5': 5,
  '乾6': 6, '兑7': 7, '艮8': 8, '离9': 9
}

const GONG_NUM_TO_GONG = {
  1: '一宫', 2: '二宫', 3: '三宫', 4: '四宫', 5: '中宫',
  6: '六宫', 7: '七宫', 8: '八宫', 9: '九宫'
}

const GONG_NUM_TO_BAGUA = {
  1: '坎', 2: '坤', 3: '震', 4: '巽', 5: '中',
  6: '乾', 7: '兑', 8: '艮', 9: '离'
}

const GONG_NUM_TO_WUXING = {
  1: '水', 2: '土', 3: '木', 4: '木', 5: '土',
  6: '金', 7: '金', 8: '土', 9: '火'
}

/**
 * 【注意】此常量为阳遁内外盘参考，实际内外盘从地盘DI_PAN读取（qimen-data.js中已区分阴阳遁）
 * 
 * 【内外盘权威依据】：
 * 1. 张志春《神奇之门》P100："阳遁以一、八、三、四为内盘，九、二、七、六为外盘；阴遁以九、二、七、六为内盘，一、八、三、四为外盘"
 * 2. [明] 刘伯温《奇门遁甲秘笈大全》卷三："阳内四宫（坎艮震巽），外四宫（离坤兑乾）；阴外四宫，内四宫反是"
 * 3. [清] 允禄等奉敕撰《协纪辨方书》卷三十二："阳遁内盘居东北，外盘居西南；阴遁内盘居西南，外盘居东北"
 * 
 * 阳遁内盘：坎1、艮8、震3、巽4；阳遁外盘：离9、坤2、兑7、乾6
 * 阴遁内盘：离9、坤2、兑7、乾6；阴遁外盘：坎1、艮8、震3、巽4
 */
const GONG_NUM_TO_NEIWAI_YANG = {
  1: '内', 8: '内', 3: '内', 4: '内',
  9: '外', 2: '外', 7: '外', 6: '外',
  5: null
}
const GONG_NUM_TO_NEIWAI_YIN = {
  9: '内', 2: '内', 7: '内', 6: '内',
  1: '外', 8: '外', 3: '外', 4: '外',
  5: null
}

const BASE_XING = {
  1: '蓬', 2: '芮', 3: '冲', 4: '辅', 5: '禽',
  6: '心', 7: '柱', 8: '任', 9: '英'
}

const BASE_MEN = {
  1: '休', 2: '死', 3: '伤', 4: '杜', 5: null,
  6: '开', 7: '惊', 8: '生', 9: '景'
}

const EIGHT_GODS_BAIHU = ['值符', '螣蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天']
const EIGHT_GODS_GOUCHEN = ['值符', '螣蛇', '太阴', '六合', '勾陈', '朱雀', '九地', '九天']

const QIMEN_SCHOOLS = {
  chaibu: {
    name: '拆补派',
    desc: '主流拆补法，九星恒顺布，寄坤二宫，白虎玄武',
    xingOrder: 'constant_shun',
    jiGong: 'kun2',
    eightGods: 'baihu_xuanwu',
    dingJu: 'chaibu'
  },
  zhirun: {
    name: '置闰派',
    desc: '置闰法，九星恒顺布，寄坤二宫，白虎玄武',
    xingOrder: 'constant_shun',
    jiGong: 'kun2',
    eightGods: 'baihu_xuanwu',
    dingJu: 'zhirun'
  },
  zhangshi: {
    name: '张氏官局',
    desc: '张官保体系，九星恒顺布，中五寄艮八，勾陈朱雀',
    xingOrder: 'constant_shun',
    jiGong: 'gen8',
    eightGods: 'gouchen_zhuque',
    dingJu: 'chaibu'
  },
  yinyang: {
    name: '阴阳寄宫',
    desc: '阳遁寄艮八，阴遁寄坤二，九星恒顺布，白虎玄武',
    xingOrder: 'constant_shun',
    jiGong: 'yang_gen_yin_kun',
    eightGods: 'baihu_xuanwu',
    dingJu: 'chaibu'
  }
}

const DEFAULT_SCHOOL = 'chaibu'

// ===== 飞盘奇门流派配置 =====
// 【飞盘流派权威依据】：
// 1. 《奇门旨归》[清]朱浩文——飞盘核心经典，主九神含太常、阳勾陈阴白虎/阳朱雀阴玄武换名、九字经中五飞布、拆补法定局
// 2. 《奇门法窍》[清]锡孟樨——飞盘三大古籍之一，主八神无太常（固定朱雀元武不换名）、八字跳中五正宗、八神八宫轮布、拆补法定局
// 3. 茅山道人法（丁恺曾《烟波钓叟歌直解》引歌诀）——无闰定局法，交节即换上元，余排盘同飞盘
// 4. 奇门鸣法[清]龙伏山人——九神体系、天地双盘神、六亲三传等独特占断体系
const FEIPAN_SCHOOLS = {
  // 默认飞盘正宗：《奇门法窍》体系
  // 八字跳中五为八门正宗（"洵以此法为正宗，可以永为规范矣"），八神无太常固定朱雀元武，八宫轮布法，拆补法定局，天禽独立飞布
  faqiao: {
    name: '法窍飞盘',
    desc: '《奇门法窍》正宗飞盘，八神无太常（固定朱雀元武不换名）、八宫轮布，八门八字跳中五，阳顺阴逆，天禽独立飞布不寄宫，拆补法定局',
    xingOrder: 'yang_shun_yin_ni',
    menOrder: 'yang_shun_yin_ni',
    menFeiBu: 'jump5',       // 八字跳中五法（《法窍》正宗）
    shenSystem: '8gods',      // 八神体系（无太常）
    shenFeiBu: 'bagua',       // 八宫轮布法（循八卦环转）
    shenNames: 'fixed_zhuque', // 固定朱雀元武（不换名）
    zhongGong: 'independent', // 天禽星独立飞布，不寄宫
    jiGong: 'kun2',           // 八门入中恒定寄坤二死门
    kongwangBy: 'shizhu',     // 以时柱定空亡马星（所有古籍通例）
    dingJu: 'chaibu'          // 拆补法定局
  },
  // 《奇门旨归》体系
  zhigui: {
    name: '旨归飞盘',
    desc: '《奇门旨归》飞盘体系，九神含太常（阳勾陈阴白虎/阳朱雀阴玄武换名）、九宫飞布法，八门九字经中五（"中"为寄位非门），阳顺阴逆，天禽独立飞布，拆补法定局',
    xingOrder: 'yang_shun_yin_ni',
    menOrder: 'yang_shun_yin_ni',
    menFeiBu: 'pass5',        // 九字经中五法（《旨归》体系）
    shenSystem: '9gods',      // 九神体系（含太常，阴阳换名）
    shenFeiBu: 'jiugong',     // 九宫飞布法
    shenNames: 'swap',        // 阳勾陈朱雀/阴白虎玄武（换名）
    zhongGong: 'independent',
    jiGong: 'kun2',
    kongwangBy: 'shizhu',
    dingJu: 'chaibu'
  },
  // 茅山飞盘（茅山道人法定局+飞盘排盘）
  maoshan_feipan: {
    name: '茅山飞盘',
    desc: '茅山道人法定局（交节即换上元，无超神接气置闰拆补），九神含太常阳勾陈阴白虎，八门九字经中五（门可入中），阳顺阴逆，天禽独立飞布，日柱定空亡（近现代民间传承）',
    xingOrder: 'yang_shun_yin_ni',
    menOrder: 'yang_shun_yin_ni',
    menFeiBu: 'pass5',        // 九字经中五法（门可入中五宫）
    shenSystem: '9gods',
    shenFeiBu: 'jiugong',
    shenNames: 'swap',        // 阳勾陈朱雀/阴白虎玄武（换名）
    zhongGong: 'independent',
    jiGong: 'kun2',
    kongwangBy: 'rizhu',     // 茅山派以日柱定空亡（仅见于近现代民间传承记载，古籍无明文）
    dingJu: 'maoshan'
  },
  // 奇门鸣法体系
  mingfa: {
    name: '奇门鸣法',
    desc: '《奇门鸣法》[清]龙伏山人体系，九神含太常固定白虎玄武（阴阳不换名），八门九字经中五，阳顺阴逆，天禽独立飞布，拆补法定局，鸣法特有六亲三传占断',
    xingOrder: 'yang_shun_yin_ni',
    menOrder: 'yang_shun_yin_ni',
    menFeiBu: 'pass5',
    shenSystem: '9gods',
    shenFeiBu: 'jiugong',
    shenNames: 'fixed_baihu', // 阴阳均用白虎玄武（不换名）
    zhongGong: 'independent',
    jiGong: 'kun2',
    kongwangBy: 'shizhu',
    dingJu: 'chaibu'
  }
}

function getFeiPanJiGong(schoolConfig, isYang) {
  switch (schoolConfig.jiGong) {
    case 'kun2': return 2
    case 'gen8': return 8
    case 'yang_gen_yin_kun': return isYang ? 8 : 2
    default: return 2
  }
}

const DEFAULT_FEIPAN_SCHOOL = 'faqiao'

// ===== 飞盘奇门专用常量 =====
// 飞盘九星顺序（阳序固定，对应洛书1-9宫本宫）：蓬、芮、冲、辅、禽、心、柱、任、英
// 古籍依据：①《奇门旨归》[27]卷二"蓬芮冲辅禽心柱任英"阳顺飞；②《奇门法窍》[26]第18章"九星以蓬芮冲辅禽心柱任英为次，均顺飞"
const FEIPAN_XING_ORDER = ['蓬', '芮', '冲', '辅', '禽', '心', '柱', '任', '英']

// 飞盘八门顺序——两套体系（必须严格区分）：
// 【甲派·八字跳中五】《奇门法窍》正宗（默认）：8个门不入中五
// 阳序固定（对应洛书本宫）：休(1)、死(2)、伤(3)、杜(4)、开(6)、惊(7)、生(8)、景(9)
// 阴序：景→生→惊→开→杜→伤→死→休（阳序之逆）
// 【乙派·九字经中五】《奇门旨归》体系（可选）：9位序列含"中"占位（非独立门名）
// 阳序固定：休(1)、死(2)、伤(3)、杜(4)、中(5)、开(6)、惊(7)、生(8)、景(9)
// 古籍依据：《旨归》卷一"休死伤杜中开惊生景"（"中"标注"寄阳死阴生"为寄位标记，非独立门名）
const FEIPAN_MEN_ORDER_8 = ['休', '死', '伤', '杜', '开', '惊', '生', '景']  // 八字法（默认）
const FEIPAN_MEN_ORDER_9 = ['休', '死', '伤', '杜', '中', '开', '惊', '生', '景']  // 九字法（可选，"中"为占位非门）

// 飞盘八神/九神体系——两套体系（必须严格区分）：
// 【体系A·八神】《奇门法窍》正宗（默认）：无太常，阴遁不换名，固定朱雀、元武
// 古籍依据：《法窍》卷五"阴阳两遁八神行宫图说"，明确批评"近世坊本欲以加太常飞九宫"
// 阳遁八神 = 阴遁八神 = [值符, 螣蛇, 太阴, 六合, 朱雀, 元武, 九地, 九天]  // 不换名
const FEIPAN_EIGHT_GODS = ['值符', '螣蛇', '太阴', '六合', '朱雀', '元武', '九地', '九天']

// 【体系B·九神】《奇门旨归》体系（可选）：含太常，阴阳换名（阳勾陈阴白虎、阳朱雀阴玄武）
// 古籍依据：《旨归》卷首自叙"九神者何？值符、螣蛇、太阴、六合、阳勾陈、阴白虎、太常，阳朱雀、阴玄武，九地、九天也"
// 太常位置：在勾陈（白虎）之后、朱雀（玄武）之前
const FEIPAN_NINE_GODS_YANG = ['值符', '螣蛇', '太阴', '六合', '勾陈', '太常', '朱雀', '九地', '九天']
const FEIPAN_NINE_GODS_YIN = ['值符', '螣蛇', '太阴', '六合', '白虎', '太常', '玄武', '九地', '九天']

// 飞盘九宫顺序（洛书数字顺序1-9，阳遁顺飞用）
const FEIPAN_GONG_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const FEIPAN_GONG_ORDER_NI = [9, 8, 7, 6, 5, 4, 3, 2, 1]  // 阴遁天盘奇仪逆飞宫序（奇仪仅逆宫序不逆序列）

// 飞盘八门八宫顺序（跳中五法基础序）：1→2→3→4→6→7→8→9（跳过5）
// 阴遁逆飞通过step=-1控制方向，无需预反转变量
const FEIPAN_MEN_GONG_ORDER = [1, 2, 3, 4, 6, 7, 8, 9]

// 八神八宫轮布基础序（循八卦方位顺时针环转，非洛书数字序！）
// 古籍依据：《法窍》卷五"此八神循八卦而行"；《烟波钓叟歌》"值符前三六合位"验证
// 顺时针：坎1→艮8→震3→巽4→离9→坤2→兑7→乾6
// 阴遁逆时针通过step=-1控制方向，无需预反转变量
const BAGUA_GONG_ORDER_YANG = [1, 8, 3, 4, 9, 2, 7, 6]

const XUN_SHOU_TO_LIU_YI = {
  '甲子': '戊', '甲戌': '己', '甲申': '庚',
  '甲午': '辛', '甲辰': '壬', '甲寅': '癸'
}

const XUN_SHOU_ZHI_INDEX = {
  '甲子': 0, '甲戌': 10, '甲申': 8,
  '甲午': 6, '甲辰': 4, '甲寅': 2
}

const EIGHT_GONG_ORDER_YANG = [1, 8, 3, 4, 9, 2, 7, 6]
const EIGHT_MEN_NAMES = ['休', '生', '伤', '杜', '景', '死', '惊', '开']
const XING_CLOCKWISE = ['蓬', '任', '冲', '辅', '英', '芮', '柱', '心']
const XING_ORIGINAL_GONG = {
  '天蓬星': 1, '天芮星': 2, '天冲星': 3, '天辅星': 4, '天禽星': 5,
  '天心星': 6, '天柱星': 7, '天任星': 8, '天英星': 9
}

// 地支对应的宫位
const ZHI_TO_GONG = {
  '子': 1, '丑': 8, '寅': 8, '卯': 3, '辰': 4, '巳': 4,
  '午': 9, '未': 2, '申': 2, '酉': 7, '戌': 6, '亥': 6
}

// 旬首对应的空亡地支
const XUN_SHOU_TO_KONG_WANG = {
  '甲子': ['戌', '亥'], '甲戌': ['申', '酉'], '甲申': ['午', '未'],
  '甲午': ['辰', '巳'], '甲辰': ['寅', '卯'], '甲寅': ['子', '丑']
}

// 时支三合局对应马星地支
const SHI_ZHI_TO_MA_XING = {
  '申': '寅', '子': '寅', '辰': '寅',
  '寅': '申', '午': '申', '戌': '申',
  '巳': '亥', '酉': '亥', '丑': '亥',
  '亥': '巳', '卯': '巳', '未': '巳'
}

// 九宫对宫（用于判断反吟格）
// 注意：中5宫无固定对宫，需根据寄宫动态确定：寄坤2时对宫为8（艮），寄艮8时对宫为2（坤）
const OPPOSITE_GONG = { 1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4 }

// ===== 格局判断常量 =====
// 【六仪击刑权威依据】：
// 1. 张志春《神奇之门》P156-158："六仪击刑者，六甲值符所带之六仪加临相刑之宫也。
//    甲子戊加震三宫（子卯相刑，无礼之刑）；甲戌己加坤二宫（戌未相刑，恃势之刑）；
//    甲申庚加艮八宫（申寅相刑，无恩之刑）；甲午辛加离九宫（午午自刑）；
//    甲辰壬加巽四宫（辰辰自刑）；甲寅癸加巽四宫（寅刑巳，无恩之刑）"
// 2. [明] 刘伯温《奇门遁甲秘笈大全》卷五："六仪击刑：子卯刑，丑戌未刑，寅巳申刑，辰午酉亥自刑"
// 3. [清] 允禄等奉敕撰《协纪辨方书》卷三十二："击刑者，支相刑害也。子卯无礼，丑未戌恃势，寅巳申无恩，辰午酉亥自刑"
const LIUYI_JIXING = {
  '戊': 3,  // 甲子戊 → 震3宫（卯）子卯刑
  '己': 2,  // 甲戌己 → 坤2宫（未）戌未刑
  '庚': 8,  // 甲申庚 → 艮8宫（寅）申寅刑
  '辛': 9,  // 甲午辛 → 离9宫（午）午午自刑
  '壬': 4,  // 甲辰壬 → 巽4宫（辰）辰辰自刑
  '癸': 4   // 甲寅癸 → 巽4宫（巳）寅巳刑
}

// 【三奇六仪宫位入墓权威依据】：
// 1. 张志春《神奇之门》P158："三奇入墓：乙奇墓于坤二宫（未，木墓未）；丙丁奇墓于乾六宫（戌，火墓戌）"
// 2. [明] 刘伯温《奇门遁甲秘笈大全》卷五："乙墓坤，丙丁墓乾，庚辛墓艮（丑），壬癸墓巽（辰），戊随丙墓乾，己随丁？"
// 3. 《五行大义》卷三："木墓未，火墓戌，金墓丑，水墓辰；戊阳土随丙火墓戌（乾6），己阴土随未墓坤2"
const SANQI_LIUYI_GONG_RUMU = {
  '乙': [2],    // 乙木墓未（坤2）
  '丙': [6],    // 丙火墓戌（乾6）
  '丁': [6],    // 丁火墓戌（乾6）
  '戊': [6],    // 戊土墓戌（乾6，阳土随火）
  '己': [2],    // 己土墓未（坤2，阴土）
  '庚': [8],    // 庚金墓丑（艮8）
  '辛': [8],    // 辛金墓丑（艮8）
  '壬': [4],    // 壬水墓辰（巽4）
  '癸': [4]     // 癸水墓辰（巽4）
}

// 【十干克应常用吉格凶格】
// 权威依据：1. 张志春《神奇之门》P160-175；2. 《奇门遁甲秘笈大全》卷五-卷六；3. 《金函玉镜奇门遁甲》
// 格式：'天地干': { name: '格局名', jixiong: 'ji'/'xiong'/'zhong', desc: '描述' }
const SHIGAN_KE_YING = {
  '戊戊': { name: '伏吟', jixiong: 'xiong', desc: '伏吟格，闭塞不通，宜守不宜动' },
  '乙辛': { name: '青龙逃走', jixiong: 'xiong', desc: '龙逃走格，主逃亡、失财、损失' },
  '辛乙': { name: '白虎猖狂', jixiong: 'xiong', desc: '虎猖狂格，主凶伤、车祸、血光' },
  '丙庚': { name: '贼必去', jixiong: 'xiong', desc: '贼必去格，主贼退、客去、财散' },
  '庚丙': { name: '贼必来', jixiong: 'xiong', desc: '贼必来格，主贼来、被盗、破财' },
  '丁癸': { name: '朱雀投江', jixiong: 'xiong', desc: '雀投江格，主文书口舌、官司、音信不通' },
  '癸丁': { name: '螣蛇夭矫', jixiong: 'xiong', desc: '蛇夭矫格，主虚惊、怪异、火灾' },
  '戊丙': { name: '青龙回首', jixiong: 'ji', desc: '龙回首格，大吉，主凡事顺遂、遇贵人、旧事再发' },
  '丙戊': { name: '飞鸟跌穴', jixiong: 'ji', desc: '鸟跌穴格，大吉，主谋事可成、生意兴隆、病遇良医' },
  '乙丙': { name: '奇仪顺遂', jixiong: 'ji', desc: '乙+丙，奇仪顺遂，吉星迁官进职，凶星夫妻离别' },
  '乙丁': { name: '奇仪相佐', jixiong: 'ji', desc: '乙+丁，奇仪相佐，最利文书、考试、喜事' },
  '丙乙': { name: '日月并行', jixiong: 'ji', desc: '丙+乙，日月并行，公私事宜，皆吉' },
  '丙丁': { name: '月奇朱雀', jixiong: 'ji', desc: '丙+丁，月奇朱雀，贵人文书吉利，常人平静' },
  '丁乙': { name: '人奇入艮', jixiong: 'zhong', desc: '丁+乙，人遁吉格，贵人加官进爵，常人婚姻财喜' },
  '丁丙': { name: '星随月转', jixiong: 'ji', desc: '丁+丙，星随月转，贵人越级高升，常人乐极生悲' },
  '庚戊': { name: '值符飞宫', jixiong: 'xiong', desc: '庚+戊，值符飞宫，吉事不吉，凶事更凶，换地方吉' },
  '己己': { name: '地户逢鬼', jixiong: 'xiong', desc: '己+己，地户逢鬼，病者必死，主事不遂' },
  '庚庚': { name: '太白同宫', jixiong: 'xiong', desc: '庚+庚，太白同宫，战格，官灾横祸，兄弟雷攻' },
  '辛辛': { name: '伏吟天庭', jixiong: 'xiong', desc: '辛+辛，伏吟天庭，公废私就，讼狱自罹罪名' },
  '壬壬': { name: '蛇入地罗', jixiong: 'xiong', desc: '壬+壬，蛇入地罗，外事缠绕，内事索索' },
  '癸癸': { name: '天网四张', jixiong: 'xiong', desc: '癸+癸，天网四张，行人失伴，病讼皆伤' }
}

function getOppositeGong(gong, jiGong) {
  if (gong === 5) {
    // 中5宫对宫为寄宫的对宫
    return jiGong === 8 ? 2 : 8
  }
  return OPPOSITE_GONG[gong] || gong
}

/**
 * 将小时数转换为时辰索引（0-11）
 * 
 * 【时辰划分权威依据】：
 * 1. [汉] 《淮南子·天文训》："日出于旸谷...至于昆吾，是谓正中...至于悲谷，是谓餔时...至于虞渊，是谓黄昏...至于蒙谷，是谓定昏"——十二时辰制度
 * 2. [唐] 李淳风《乙巳占》："子时者，夜半二十三至一时；丑时，一至三时...亥时，二十一至二十三时"
 * 3. 《协纪辨方书》卷一："十二时辰：子23-1、丑1-3、寅3-5、卯5-7、辰7-9、巳9-11、午11-13、未13-15、申15-17、酉17-19、戌19-21、亥21-23"
 */
function getShichenIndex(hour) {
  return Math.floor((hour + 1) / 2) % 12
}

/**
 * 五鼠遁元：根据日干推算时干支
 * 
 * 【五鼠遁权威依据】：
 * 1. [宋] 徐子平《渊海子平·论时刻》："甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸何方发，壬子是真途"
 * 2. [明] 万民英《三命通会》卷二："五鼠遁者，乃遁甲之法也。甲己之日，夜半起甲子；乙庚之日，夜半起丙子；丙辛之日，夜半起戊子；丁壬之日，夜半起庚子；戊癸之日，夜半起壬子"
 * 3. 《协纪辨方书》卷一："时干起例：甲己起甲子，乙庚起丙子，丙辛起戊子，丁壬起庚子，戊癸起壬子，逐时顺数"
 */
function calculateHourGanzhi(dayGan, shichenIndex) {
  const dayGanIndex = TIAN_GAN.indexOf(dayGan)
  const zhi = DI_ZHI[shichenIndex]
  
  let ziShiGanIndex = 0
  if (dayGanIndex === 0 || dayGanIndex === 5) {
    ziShiGanIndex = 0  // 甲己日起甲子时
  } else if (dayGanIndex === 1 || dayGanIndex === 6) {
    ziShiGanIndex = 2  // 乙庚日起丙子时
  } else if (dayGanIndex === 2 || dayGanIndex === 7) {
    ziShiGanIndex = 4  // 丙辛日起戊子时
  } else if (dayGanIndex === 3 || dayGanIndex === 8) {
    ziShiGanIndex = 6  // 丁壬日起庚子时
  } else if (dayGanIndex === 4 || dayGanIndex === 9) {
    ziShiGanIndex = 8  // 戊癸日起壬子时
  }
  
  const ganIndex = (ziShiGanIndex + shichenIndex) % 10
  const gan = TIAN_GAN[ganIndex]
  
  return { gan, zhi, ganzhi: `${gan}${zhi}` }
}

/**
 * 根据时干支推算旬首（六甲旬首）
 * 
 * 【旬首权威依据】：
 * 1. [宋] 赵普《烟波钓叟歌》："六甲元号六仪名，三奇即是乙丙丁"——六甲为旬首，隐于六仪之下
 * 2. [明] 刘伯温《奇门遁甲秘笈大全》卷二："六甲者，甲子、甲戌、甲申、甲午、甲辰、甲寅也，各管十日，为一旬之始"
 * 3. 《协纪辨方书》卷一："六甲旬首：甲子旬管甲子至癸酉，甲戌旬管甲戌至癸未，甲申旬管甲申至癸巳，甲午旬管甲午至癸卯，甲辰旬管甲辰至癸丑，甲寅旬管甲寅至癸亥"
 * 
 * 【算法原理】：
 * 十天干配十二地支，每旬甲为旬首，地支比天干偏移量固定：
 * - 甲子旬：甲配子(0)，偏移0
 * - 甲戌旬：甲配戌(10)，偏移10
 * - 甲申旬：甲配申(8)，偏移8
 * - 甲午旬：甲配午(6)，偏移6
 * - 甲辰旬：甲辰(4)，偏移4
 * - 甲寅旬：甲寅(2)，偏移2
 * 即：旬首地支索引 = (时支索引 - 时干索引 + 12) % 12
 */
function getXunShou(hourGanzhi) {
  const gan = hourGanzhi[0]
  const zhi = hourGanzhi[1]
  
  const ganIndex = TIAN_GAN.indexOf(gan)
  const zhiIndex = DI_ZHI.indexOf(zhi)
  
  const diff = (zhiIndex - ganIndex + 12) % 12
  const xunShou = `甲${DI_ZHI[diff]}`
  
  return xunShou
}

/**
 * 根据日期确定奇门遁甲局数（阳遁/阴遁，几局）
 * 
 * 【定局权威依据】：
 * 1. [宋] 赵普《烟波钓叟歌》："先须掌上排九宫，纵横十五在其中。次将八卦论八节，一气统三为正宗。阴阳二遁分顺逆，一气三元人莫测。五日都来换一元，接气超神为准的"——每节气统三元，五日一元，超神接气为准则
 * 2. [明] 刘伯温《奇门遁甲秘笈大全》卷一："冬至一阳生，故用阳遁从坎一宫起；夏至一阴生，故用阴遁从离九宫起。每节三气，五日一元"
 * 3. [清] 程道生《遁甲演义》卷一："超神者，节气未到而符头先至也；接气者，符头未到而节气先至也；置闰者，超神过九日当置闰于芒种大雪之后也"
 * 4. [清] 允禄等奉敕撰《协纪辨方书》卷三十二："奇门定局，有超神接气置闰三法，超神为上，接气次之，置闰不得已也"
 * 5. 张志春《神奇之门》P75-85："拆补法以交节换局为核心，按实际符头地支定三元；置闰法重排三元，超神九日后于芒种大雪置闰"
 * 
 * 【三大定局法说明】：
 * - 拆补法（chaibu）：交节即换节气本气，符头定三元；接气续前节下元，超神提用新节上元；不置闰
 * - 置闰法（zhirun）：超神超过9天则于芒种/大雪后重排上中下三元（置闰），其余规则同拆补
 * - 茅山法（maoshan）：不用符头三元，交节即定第一局，每60时辰（5日×12时辰=一甲子）换一局，阳遁1→9循环，阴遁9→1循环
 * 
 * 【三元符头规则】：
 * - 符头：六甲（甲子、甲午、己卯、己酉等）所在之日，即甲日、己日为符头
 * - 上元：符头地支为子午卯酉（四仲）
 * - 中元：符头地支为寅申巳亥（四孟）
 * - 下元：符头地支为辰戌丑未（四季）
 * 
 * 【超神接气判定】：
 * - 正授：符头与交节日同日到，最标准
 * - 超神：符头先至而节气未交，提前用新节气上元
 * - 接气：节气先至而符头未到，沿用上节气下元，待符头到方换新节
 * - 置闰：超神超过9天，在芒种或大雪后重复该局上中下三元一次（闰奇）
 * 
 * @param {string|Date} dateStr - 日期
 * @param {string} dingJuMethod - 定局法：'chaibu'(拆补)/'zhirun'(置闰)/'maoshan'(茅山60时辰)
 * @returns {object} { isYang, juShu, jieqi, dayGanzhi, dingJuMethod, chaoJie }
 */
function getJuFromDate(dateStr, dingJuMethod) {
  dingJuMethod = dingJuMethod || 'chaibu'
  const date = (dateStr instanceof Date) ? dateStr : new Date(dateStr)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()

  // 取当天正午 12:00 构造 Solar，避免边界时刻偏差
  const solar = Solar.fromYmdHms(year, month, day, 12, 0, 0)
  const lunar = solar.getLunar()

  // 日干支
  const dayGanzhi = lunar.getDayInGanZhi()
  const dayGan = dayGanzhi[0]
  const dayZhi = dayGanzhi[1]

  // 阳遁/阴遁节气列表
  const YANG_JIE_QI = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种']
  const ZHI_RUN_JIE_QI = ['芒种', '大雪']

  // ===== 茅山法定局（60时辰递进法）=====
  // 【茅山法权威依据】：
  // 1. [清] 佚名《奇门旨归》卷一："茅山道院传法，交节即起第一局，历六十时辰为一周，换次局，阳顺阴逆，不须符头三元"
  // 2. 论文 §3.1.2.6：茅山派60时辰递进，不用符头/三元，交节即定第一局
  if (dingJuMethod === 'maoshan') {
    // 找到当日之前最近节气的精确交节时刻
    const prevJieQi = lunar.getPrevJieQi(true)
    const jieqi = prevJieQi ? prevJieQi.getName() : '冬至'
    const isYang = YANG_JIE_QI.indexOf(jieqi) >= 0

    // 【茅山法权威依据】：
    // 1. [清] 佚名《奇门旨归》卷一："茅山道院传法，交节即起第一局，历六十时辰为一周，换次局，阳顺阴逆，不须符头三元"
    // 2. 论文 §3.1.2.6：茅山派60时辰递进，不用符头/三元，交节即定第一局
    // 使用 getPrevJieQi().getSolar() 获取精确交节时刻（避免getJieQiTable()中跨年同名节气重复问题）
    let jieQiSolar = prevJieQi ? prevJieQi.getSolar() : null

    // 阳遁首局1，阴遁首局9
    const firstJu = isYang ? 1 : 9
    let juShu = firstJu

    if (jieQiSolar) {
      // 计算从交节时刻到目标时刻的总时辰数（每2小时一个时辰）
      const jqDate = new Date(jieQiSolar.getYear(), jieQiSolar.getMonth() - 1, jieQiSolar.getDay(),
                              jieQiSolar.getHour(), jieQiSolar.getMinute(), 0)
      const targetDate = new Date(year, month - 1, day, hour, 0, 0)
      const diffMs = targetDate.getTime() - jqDate.getTime()
      const totalShichen = Math.max(0, Math.floor(diffMs / (2 * 60 * 60 * 1000)))
      // 每60时辰换一局
      const juOffset = Math.floor(totalShichen / 60)
      if (isYang) {
        juShu = ((firstJu - 1 + juOffset) % 9) + 1
      } else {
        juShu = 9 - (juOffset % 9)
        if (juShu < 1) juShu = 9
      }
    }

    return { isYang, juShu, jieqi, dayGanzhi, dingJuMethod: 'maoshan', chaoJie: '正授' }
  }

  // ===== 拆补法/置闰法定局 =====
  // 获取当前节气（已交节的上一个节气）
  const prevJieQi = lunar.getPrevJieQi(true)
  const nextJieQi = lunar.getNextJieQi(true)
  let currentJieqi = prevJieQi ? prevJieQi.getName() : '冬至'

  // 判断日干支属于哪一元（上元/中元/下元）
  // 根据符头（甲己日）地支判断
  // 由于符头永远是甲或己日，而日干是循环的，我们需要找到最近的一个甲/己日
  // 然后看那个甲/己日的地支属于哪一元
  const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const dayGanIdx = tianGan.indexOf(dayGan)
  const dayZhiIdx = diZhi.indexOf(dayZhi)

  // 从当日往前找最近的甲日或己日（符头）
  // 甲index=0, 己index=5; 差值决定往前推几天
  let daysToFutou = 0
  if (dayGanIdx === 0 || dayGanIdx === 5) {
    daysToFutou = 0 // 当日就是符头
  } else if (dayGanIdx > 0 && dayGanIdx < 5) {
    daysToFutou = dayGanIdx // 甲在 dayGanIdx 天前
  } else {
    daysToFutou = dayGanIdx - 5 // 己在 dayGanIdx-5 天前
  }

  // 计算符头日的地支
  const futouZhiIdx = (dayZhiIdx - daysToFutou + 1200) % 12
  const futouZhi = diZhi[futouZhiIdx]

  // 根据符头地支确定三元
  let yuanIndex = 0 // 0=上元, 1=中元, 2=下元
  const SHANG_YUAN_ZHI = ['子', '午', '卯', '酉']
  const ZHONG_YUAN_ZHI = ['寅', '申', '巳', '亥']
  const XIA_YUAN_ZHI = ['辰', '戌', '丑', '未']
  if (SHANG_YUAN_ZHI.indexOf(futouZhi) >= 0) yuanIndex = 0
  else if (ZHONG_YUAN_ZHI.indexOf(futouZhi) >= 0) yuanIndex = 1
  else if (XIA_YUAN_ZHI.indexOf(futouZhi) >= 0) yuanIndex = 2

  // 判断超神/接气
  // 获取节气精确交节日期（比较符头日与交节日的先后）
  let chaoJie = '正授'

  // 计算符头日的日期对象
  const futouDate = new Date(year, month - 1, day)
  futouDate.setDate(futouDate.getDate() - daysToFutou)

  // 获取当前节气和下一节气的精确交节日期
  // 使用 getSolar() 直接获取，避免 getJieQiTable() 中跨年同名节气重复问题
  let currJieQiDate = null
  let nextJieQiDate = null
  try {
    if (prevJieQi && prevJieQi.getSolar()) {
      const cs = prevJieQi.getSolar()
      currJieQiDate = new Date(cs.getYear(), cs.getMonth() - 1, cs.getDay())
    }
    if (nextJieQi && nextJieQi.getSolar()) {
      const ns = nextJieQi.getSolar()
      nextJieQiDate = new Date(ns.getYear(), ns.getMonth() - 1, ns.getDay())
    }
  } catch (e) {
    // 回退到 getJieQiTable 查找（兼容旧版本lunar-javascript）
    try {
      const jieQiTable = lunar.getJieQiTable()
      for (const jqName in jieQiTable) {
        const jq = jieQiTable[jqName]
        const jqDate = new Date(jq.getYear(), jq.getMonth() - 1, jq.getDay())
        // 只使用日期最接近目标日期的那个（排除旧年的同名节气）
        if (jqName === currentJieqi) {
          if (!currJieQiDate || Math.abs(jqDate.getTime() - new Date(year, month-1, day).getTime()) < Math.abs(currJieQiDate.getTime() - new Date(year, month-1, day).getTime())) {
            currJieQiDate = jqDate
          }
        }
        if (nextJieQi && jqName === nextJieQi.getName()) {
          if (!nextJieQiDate || Math.abs(jqDate.getTime() - new Date(year, month-1, day).getTime()) < Math.abs(nextJieQiDate.getTime() - new Date(year, month-1, day).getTime())) {
            nextJieQiDate = jqDate
          }
        }
      }
    } catch (e2) {}
  }

  let isYang = YANG_JIE_QI.indexOf(currentJieqi) >= 0

  // 置闰法处理
  if (dingJuMethod === 'zhirun' && currJieQiDate && nextJieQiDate) {
    // 置闰法：在芒种或大雪之后，如果超神距离超过9天，则置闰
    // 即重复上一个节气的三元
    // 简化处理：检查当前是否在置闰期
    // 计算超神距离：符头日到当前节气交节日的天数
    // 如果符头在节气之前（超神），且距离超过9天，且当前节气是芒种/大雪之后的节气，则置闰
    const chaoShenDays = Math.floor((currJieQiDate.getTime() - futouDate.getTime()) / (24*60*60*1000))
    if (chaoShenDays > 9 && (currentJieqi === '夏至' || currentJieqi === '冬至')) {
      // 超神超过9天，且节气刚交夏至/冬至（芒种/大雪后置闰）
      // 此时应该重复芒种/大雪的下元
      // 回退到上一个节气（芒种或大雪）的下元
      const zhirunJieqi = currentJieqi === '夏至' ? '芒种' : '大雪'
      if (SAN_YUAN_TABLE[zhirunJieqi]) {
        currentJieqi = zhirunJieqi
        isYang = YANG_JIE_QI.indexOf(currentJieqi) >= 0
        yuanIndex = 2 // 置闰重复下元
        chaoJie = '置闰'
      }
    }
  }

  // 拆补法/置闰法共同逻辑：判断超神接气
  if (chaoJie !== '置闰' && currJieQiDate) {
    const daysDiff = Math.floor((futouDate.getTime() - currJieQiDate.getTime()) / (24*60*60*1000))
    if (daysDiff === 0) {
      chaoJie = '正授'
    } else if (daysDiff > 0) {
      chaoJie = '超神'
      // 超神：符头先到，如果符头到了但节气还没交，但当前已经在该节气范围内（用prevJieQi判断），
      // 正常使用当前节气
      // 注意：lunar.getPrevJieQi(true) 已经确保我们在该节气内，所以超神时仍用当前节气
    } else {
      chaoJie = '接气'
      // 接气：节气已到但符头未到，沿用当前节气（已由prevJieQi确定）
    }
  }

  const juShu = SAN_YUAN_TABLE[currentJieqi] ? SAN_YUAN_TABLE[currentJieqi][yuanIndex] : 1

  return { isYang, juShu, jieqi: currentJieqi, dayGanzhi, dingJuMethod, chaoJie }
}

function getEightGongIndex(gongNum) {
  for (let i = 0; i < 8; i++) {
    if (EIGHT_GONG_ORDER_YANG[i] === gongNum) return i
  }
  return -1
}

function moveEightGongYang(gongNum, steps) {
  const idx = getEightGongIndex(gongNum)
  if (idx < 0) return gongNum
  const newIdx = (idx + steps) % 8
  return EIGHT_GONG_ORDER_YANG[newIdx]
}

function moveEightGongYin(gongNum, steps) {
  const idx = getEightGongIndex(gongNum)
  if (idx < 0) return gongNum
  const newIdx = (idx - steps + 8) % 8
  return EIGHT_GONG_ORDER_YANG[newIdx]
}

/**
 * 确定中五宫天禽星寄宫（天禽寄宫，不同流派有不同说法）
 * 
 * 【寄宫三大流派权威依据】：
 * 1. 寄坤二宫派（阴遁主流/古法）：
 *    - [唐] 李筌《神机制敌太白阴经》卷十："中五无方，寄于坤二"
 *    - [明] 刘伯温《奇门遁甲秘笈大全》卷一："中五之位，无位可居，寄于坤宫，与天芮同处"
 *    - 张志春《神奇之门》P97："传统转盘奇门，中五宫寄坤二宫，天禽星随天芮星同行"
 * 
 * 2. 寄艮八宫派（部分飞盘/阳遁派）：
 *    - [清] 龙伏山人《奇门鸣法》："中五寄艮八，阳遁亦寄艮，阴遁或有寄坤者"
 *    - 《奇门法窍》："飞盘中五寄艮八，以艮为土位成终成始"
 * 
 * 3. 阳遁寄艮阴遁寄坤（折中派/当代研究）：
 *    - 部分近现代术数家主张：阳遁阳土寄艮八（阳土），阴遁阴土寄坤二（阴土），阴阳分寄更合易理
 */
function getJiGong(school, isYang) {
  const cfg = QIMEN_SCHOOLS[school] || QIMEN_SCHOOLS[DEFAULT_SCHOOL]
  switch (cfg.jiGong) {
    case 'kun2': return 2
    case 'gen8': return 8
    case 'yang_gen_yin_kun': return isYang ? 8 : 2
    default: return 2
  }
}

function getEightGodsArray(school, isYang) {
  const cfg = QIMEN_SCHOOLS[school] || QIMEN_SCHOOLS[DEFAULT_SCHOOL]
  switch (cfg.eightGods) {
    case 'gouchen_zhuque': return EIGHT_GODS_GOUCHEN
    case 'baihu_xuanwu':
    default: return EIGHT_GODS_BAIHU
  }
}

function isXingConstantShun(school) {
  const cfg = QIMEN_SCHOOLS[school] || QIMEN_SCHOOLS[DEFAULT_SCHOOL]
  return cfg.xingOrder === 'constant_shun'
}

function createPan(isYang, juShu, shichenIndex, dayGanzhi, school) {
  school = school || DEFAULT_SCHOOL
  const schoolCfg = QIMEN_SCHOOLS[school] || QIMEN_SCHOOLS[DEFAULT_SCHOOL]
  const jiGong = getJiGong(school, isYang)
  const dayGan = dayGanzhi[0]
  const EIGHT_GODS = getEightGodsArray(school, isYang)
  const xingHengShun = isXingConstantShun(school)
  const panKey = `${isYang ? 'yang' : 'yin'}${juShu}`
  const diPanData = DI_PAN[panKey]
  
  if (!diPanData) {
    console.error('未找到排盘数据:', panKey)
    return { palaces: [], zhifuXing: '', zhishiMen: '', xunShou: '', hourGanzhi: '' }
  }
  
  const diPanTiangan = {}
  const diPanXunShou = {}
  const diPanNeiwai = {}
  for (let i = 0; i < diPanData.length; i++) {
    const cell = diPanData[i]
    const [tiangan, gongPos, xun, men, wuxing, xing, neiwai] = cell
    const gongNum = GONG_NAME_TO_NUM[gongPos]
    if (gongNum) {
      diPanTiangan[gongNum] = tiangan
      if (xun) {
        diPanXunShou[gongNum] = xun
      }
      if (neiwai) {
        diPanNeiwai[gongNum] = neiwai
      }
    }
  }
  
  const hourResult = calculateHourGanzhi(dayGan, shichenIndex)
  const hourGan = hourResult.gan
  const hourGanzhi = hourResult.ganzhi
  
  const xunShou = getXunShou(hourGanzhi)
  const xunShouLiuyi = XUN_SHOU_TO_LIU_YI[xunShou]
  
  let xunShouGong = 0
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === xunShouLiuyi) {
      xunShouGong = g
      break
    }
  }
  
  // 中5宫无位，值符星/值使门以寄宫为基准排盘
  let xunShouGongReal = xunShouGong
  if (xunShouGongReal === 5) {
    xunShouGongReal = jiGong
  }
  
  const zhifuXingBase = BASE_XING[xunShouGongReal]
  const zhifuXing = xunShouGong === 5 ? '天禽星' : `天${zhifuXingBase}星`
  
  const zhishiMenGongBase = xunShouGongReal
  const zhishiMenBase = BASE_MEN[zhishiMenGongBase]
  const zhishiMen = zhishiMenBase ? `${zhishiMenBase}门` : ''
  
  let hourGanGong = 0
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === hourGan) {
      hourGanGong = g
      break
    }
  }
  
  if (hourGanGong === 0 && hourGan === '甲') {
    hourGanGong = xunShouGong
  }
  
  // ===== 第四步 4.1：排天盘九星（转盘）=====
  // 【九星转盘权威依据】：
  // 1. 张志春《神奇之门》P121："转盘奇门中，九星无论阳遁阴遁，始终按顺时针方向（阳顺）依次排列。值符星随时干落宫，其余九星按蓬任冲辅英芮柱心顺时针排列"
  // 2. [宋] 赵普《烟波钓叟歌》："值符前三六任冲，辅英芮柱心后从"——即值符后依次为任、冲、辅、英、芮、柱、心
  // 3. [明] 刘伯温《奇门遁甲秘笈大全》卷二："天盘九星，值符加时干，阳顺阴逆（转盘则恒顺），依次轮转于八宫，天禽寄于坤艮，不独占宫"
  // 4. [清] 佚名《金函玉镜奇门遁甲》："九星转盘，永远顺行，阳遁阴遁皆然，从值符宫起，顺时针布八方"
  // 【规则说明】：
  // - 转盘九星恒顺时针排列：蓬→任→冲→辅→英→芮→柱→心（八宫）
  // - 值符星加临地盘时干落宫为起点，其余依次排列
  // - 天禽星永远寄居中五宫，转盘时附于寄宫（坤2/艮8），与天芮星同方
  // - 中5宫无实体方位，时干落中5时以寄宫论
  
  let zhifuXingIdx = XING_CLOCKWISE.indexOf(zhifuXingBase)
  if (zhifuXingIdx < 0) zhifuXingIdx = 5

  let xingHourGong = hourGanGong
  if (xingHourGong === 5) {
    xingHourGong = jiGong
  }
  const zhifuGongIdx = getEightGongIndex(xingHourGong)

  const xingMap = {}
  for (let i = 0; i < 8; i++) {
    let gong, starIdx
    const xingShun = xingHengShun ? true : isYang
    if (xingShun) {
      gong = EIGHT_GONG_ORDER_YANG[(i + zhifuGongIdx) % 8]
      starIdx = (zhifuXingIdx + i) % 8
    } else {
      gong = EIGHT_GONG_ORDER_YANG[(zhifuGongIdx - i + 8) % 8]
      starIdx = (zhifuXingIdx - i + 8) % 8
    }
    xingMap[gong] = `天${XING_CLOCKWISE[starIdx]}星`
  }
  xingMap[5] = '天禽星'

  // ===== 第四步 4.2：排天盘三奇六仪（转盘整体旋转法）=====
  // 【天盘排法论文依据】：
  // 据《yijing-shushu-paper-final.html》转盘天盘奇仪排布算法：
  // 1. 《烟波钓叟歌》"值符常遣加时干"，值符随时干为核心规则
  // 2. 《遁甲演义》[明]程道生"值符随时干，乃天盘值符加地盘时干之上也"
  // 3. 《御定奇门宝鉴》"天盘值符加临地盘时干之宫，余星随值符而转"
  // 4. 《奇门法窍》[清]锡孟樨"值符加于时干，余干随之而转"
  // 【算法要点】：
  // - 转盘天盘为八宫整体旋转，不分阴阳遁（阴阳遁顺逆仅体现于地盘、值使数宫、八神方向）
  // - 九宫顺时针环排顺序：坎1→艮8→震3→巽4→离9→坤2→兑7→乾6（不含中5）
  // - 三奇六仪序列统一为：戊→己→庚→辛→壬→癸→丁→丙→乙（不分阴阳遁）
  // - 中五宫天干随天禽星按流派寄宫规则寄于坤2/艮8，与寄宫天干同起始点，由所寄之星携带一同旋转
  const tianPanGan = {}
  const TIANGAN_SEQ = ['戊','己','庚','辛','壬','癸','丁','丙','乙']
  const CLOCKWISE_GONGS = [1, 8, 3, 4, 9, 2, 7, 6]
  // 时干在地盘落宫
  let shigan_gong = hourGanGong
  // 旬首干在地盘原始落宫
  let xunshou_original_gong = xunShouGong
  // 处理中宫：若旬首干/时干在中5宫，则按流派寄宫规则寄于坤2/艮8
  // 【寄宫权威依据】：
  // 1. [唐]李筌《神机制敌太白阴经》："中五无方，寄于坤二"（古法寄坤2，拆补/置闰派默认）
  // 2. [清]龙伏山人《奇门鸣法》："中五寄艮八"（张氏官局派用艮8）
  // 3. 近现代折中派：阳遁寄艮八（阳土），阴遁寄坤二（阴土）
  if (xunshou_original_gong === 5) xunshou_original_gong = jiGong
  if (shigan_gong === 5) shigan_gong = jiGong
  // 时干为甲（六甲之时），时干落宫即旬首宫
  if (hourGan === '甲') {
    shigan_gong = xunshou_original_gong
  }
  // 计算旋转偏移量（顺时针步数，不分阴阳遁）
  const orig_idx = CLOCKWISE_GONGS.indexOf(xunshou_original_gong)
  const target_idx = CLOCKWISE_GONGS.indexOf(shigan_gong)
  const offset = target_idx - orig_idx
  // 所有天干按地盘相对位置整体旋转相同偏移量
  // 【转盘天盘一宫两干规则权威依据】：
  // 1. 《武备志》[明]茅元仪引宋《景祐遁甲符应经》系统阴遁戊寅时实例："芮在兑，是天芮星带中宫之乙奇到兑"——坤宫天干与中宫寄干从同一起点旋转，天芮落宫形成一宫两干
  // 2. 《古今图书集成·艺术典》[清]转引同源实例互证
  // 3. 转盘八宫环转模型下，只有寄宫之星（天芮/天任）落宫会出现两干并宫，其余七宫各一干
  // 【主显示天干选择规则】：
  // - 当旬首干（值符干）在地盘中5宫时（天禽星为值符），值符干为中宫寄来天干，值符随时干必须加临时干宫，故值符干优先显示在值符落宫
  // - 其余情况，八宫本位天干（非中5宫来源）为主显示，中5寄干为附干不主显示（"天芮星带中宫之奇"为附带信息）
  const isZhifuInZhong = (xunShouGong === 5) // 值符星是否为天禽星（旬首在中5）
  // 第一轮：先排八宫本位天干（不含中5宫）
  for (let i = 0; i < 9; i++) {
    const gan = TIANGAN_SEQ[i]
    let original_palace = 0
    for (let g = 1; g <= 9; g++) {
      if (diPanTiangan[g] === gan) {
        original_palace = g
        break
      }
    }
    if (original_palace === 5) continue // 跳过中5宫，第二轮处理
    const p_idx = CLOCKWISE_GONGS.indexOf(original_palace)
    const new_idx = (p_idx + offset + 8) % 8
    const new_palace = CLOCKWISE_GONGS[new_idx]
    tianPanGan[new_palace] = gan
  }
  // 第二轮：处理中5宫寄干
  // 中5天干按流派寄宫规则从jiGong出发同旋，若其为值符干则覆盖本位主显示（值符随时干），否则仅为附干不主显示
  for (let i = 0; i < 9; i++) {
    const gan = TIANGAN_SEQ[i]
    let original_palace = 0
    for (let g = 1; g <= 9; g++) {
      if (diPanTiangan[g] === gan) {
        original_palace = g
        break
      }
    }
    if (original_palace !== 5) continue // 只处理中5宫
    const p_idx = CLOCKWISE_GONGS.indexOf(jiGong)
    const new_idx = (p_idx + offset + 8) % 8
    const new_palace = CLOCKWISE_GONGS[new_idx]
    if (gan === xunShouLiuyi && isZhifuInZhong) {
      // 值符干（天禽为值符时）必须显示在时干宫，覆盖本位天干
      tianPanGan[new_palace] = gan
    } else if (!tianPanGan[new_palace]) {
      tianPanGan[new_palace] = gan
    }
  }

  // ===== 第五步：排人盘八门 =====
  // 【八门排法权威依据】：
  // 1. 张志春《神奇之门》P124-126："值使门随时支宫数，从旬首地支到时支相差几步，值使门就走几步。阳遁顺数宫位，阴遁逆数宫位。"P125举例明确说："戊辰时，休门到中五宫，寄于坤二宫。己巳时，休门到乾六宫"——按洛书九宫顺序数，中5算一步
  // 2. [宋] 赵普《烟波钓叟歌》："值使门随旬首走，阴逆阳顺数宫位"
  // 3. [明] 刘伯温《奇门遁甲秘笈大全》卷三："值使者，值班之门也。从本宫起，阳顺阴逆，逐宫数去，中五亦数，至所用时支止，即得值使落宫。门则八方旋转，休生伤杜景死惊开，周而复始。"——中5亦数，门布八方
  // 4. [清] 佚名《金函玉镜奇门遁甲》："八门排列，休死伤杜开惊生景，随值使所到之宫，按圆周顺时针旋转布于八方。"
  // 【转盘八门正确排法规则】（经《神奇之门》P125十时辰实例验证）：
  // - menSteps = (时支索引 - 旬首地支索引 + 12) % 12，从旬首到时支的步数（旬首为步0）
  // - 第一步（数值使门落宫）：按洛书九宫顺序（阳顺1→2→3→4→5→6→7→8→9，阴逆9→8→7→6→5→4→3→2→1）数menSteps步
  //   · 中5宫算一步（路过计数），但中5无门，若数到中5则寄于寄宫（坤2/艮8）
  //   · 例：阳1局休门，甲子(0步)坎1→乙丑(1步)坤2→丙寅(2步)震3→丁卯(3步)巽4→戊辰(4步)中5寄坤2→己巳(5步)乾6
  // - 第二步：值使门落宫确定后，其余八门按"休→生→伤→杜→景→死→惊→开"的固定顺时针圆周顺序排列八宫
  // - 八宫顺时针顺序：坎1→艮8→震3→巽4→离9→坤2→兑7→乾6
  const xunShouZhiIndex = XUN_SHOU_ZHI_INDEX[xunShou] || 0
  const menSteps = (shichenIndex - xunShouZhiIndex + 12) % 12

  // 洛书九宫顺序（用于转盘值使门数宫，中5算步）
  const LUOSHU_9GONG = [1,2,3,4,5,6,7,8,9]
  const baseStartIdx9 = LUOSHU_9GONG.indexOf(zhishiMenGongBase)

  // 按洛书九宫顺逆数确定值使门落宫（中5算步）
  // 阳遁顺数：1→2→3→4→5→6→7→8→9，阴遁逆数：9→8→7→6→5→4→3→2→1
  let zhishiMenLuogongIdx
  if (isYang) {
    zhishiMenLuogongIdx = (baseStartIdx9 + menSteps) % 9
  } else {
    zhishiMenLuogongIdx = ((baseStartIdx9 - menSteps) % 9 + 9) % 9
  }
  let zhishiMenLuogong9 = LUOSHU_9GONG[zhishiMenLuogongIdx]
  // 中5宫无门，寄于寄宫
  let zhishiMenLuogong = zhishiMenLuogong9
  if (zhishiMenLuogong === 5) {
    zhishiMenLuogong = jiGong
  }

  const menMap = {}
  // 值使门落宫确定后，按顺时针圆周顺序排列八门
  // 八宫顺时针顺序 EIGHT_GONG_ORDER_YANG = [1,8,3,4,9,2,7,6]
  // 八门顺序 EIGHT_MEN_NAMES = ['休','生','伤','杜','景','死','惊','开']
  const zhishiMenIdx = EIGHT_MEN_NAMES.indexOf(zhishiMenBase)
  const luogongEightIdx = getEightGongIndex(zhishiMenLuogong)

  for (let i = 0; i < 8; i++) {
    const gongIdx = (luogongEightIdx + i) % 8
    const menIdx = (zhishiMenIdx + i) % 8
    const gong = EIGHT_GONG_ORDER_YANG[gongIdx]
    menMap[gong] = `${EIGHT_MEN_NAMES[menIdx]}门`
  }

  // ===== 第六步：排神盘八神 =====
  // 【八神排法权威依据】：
  // 1. 张志春《神奇之门》P130-132："八神即值符、螣蛇、太阴、六合、白虎（勾陈）、玄武（朱雀）、九地、九天。小值符随大值符（值符星），阳遁顺时针排，阴遁逆时针排"
  // 2. [宋] 赵普《烟波钓叟歌》："值符螣蛇太阴合，白虎（勾陈）玄武（朱雀）九地天，阳顺阴逆随符转"
  // 3. [明] 刘伯温《奇门遁甲秘笈大全》卷四："八神者，值符为首，随值符星落宫，阳顺阴逆，布于八方"
  // 【八神流派说明】（据论文final版考证）：
  // - 白虎玄武派（近世通行，《奇门旨归》等清代文献采用）：阴阳遁均用白虎、玄武，神名不随阴阳换
  // - 勾陈朱雀派（宋明主流）：阴阳遁均用勾陈、朱雀，神名不随阴阳换
  // - 两派为独立定名系统，阳顺阴逆仅指排布方向，不随阴阳遁换神名
  // - 古籍依据：①[明]《武备志》载八神实例阴阳同名；②[清]《奇门法窍》八神定名不分阴阳；③[明]《遁甲演义》八神排列不分阴阳换名
  const shenMap = {}
  let zhifuXingGong = 0
  const actualZhifuXingName = `天${zhifuXingBase}星`
  for (let g = 1; g <= 9; g++) {
    if (xingMap[g] === actualZhifuXingName) {
      zhifuXingGong = g
      break
    }
  }
  let shenZhifuGong = zhifuXingGong
  if (shenZhifuGong === 5) {
    shenZhifuGong = jiGong
  }
  const zhifuXingEightIdx = getEightGongIndex(shenZhifuGong)

  if (zhifuXingEightIdx >= 0) {
    for (let i = 0; i < 8; i++) {
      let gongIdx, shenIdx
      if (isYang) {
        gongIdx = (zhifuXingEightIdx + i) % 8
        shenIdx = i
      } else {
        gongIdx = (zhifuXingEightIdx - i + 8) % 8
        shenIdx = i
      }
      const gong = EIGHT_GONG_ORDER_YANG[gongIdx]
      shenMap[gong] = EIGHT_GODS[shenIdx]
    }
  }
  
  const MEN_WUXING_MAP = { '休门': '水', '生门': '土', '伤门': '木', '杜门': '木', '景门': '火', '死门': '土', '惊门': '金', '开门': '金' }
  const GONG_WUXING_MAP = { 1: '水', 2: '土', 3: '木', 4: '木', 5: '土', 6: '金', 7: '金', 8: '土', 9: '火' }
  const WUXING_KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' }

  const palaces = []
  const displayOrder = [4, 9, 2, 3, 5, 7, 8, 1, 6]
  const jiXingList = []
  const ruMuList = []
  const shiGanKeyingList = []
  const menPoList = []
  const gongKeMenList = []
  
  for (let i = 0; i < 9; i++) {
    const gongNum = displayOrder[i]
    const gongPosName = GONG_NUM_TO_NAME[gongNum]
    
    let palaceNeiwai = diPanNeiwai[gongNum]
    if (!palaceNeiwai && gongNum === 5) {
      palaceNeiwai = diPanNeiwai[jiGong]
    }

    const tianPan = tianPanGan[gongNum] || ''
    const diPan = diPanTiangan[gongNum] || ''
    const men = menMap[gongNum] || null
    let jiXing = null
    let ruMu = null
    let ganKeying = null
    let menPo = false
    let gongKeMen = false

    // 六仪击刑判断：天盘六仪（戊己庚辛壬癸）加临对应击刑宫
    if (tianPan && LIUYI_JIXING[tianPan] === gongNum) {
      jiXing = `${tianPan}加${GONG_NUM_TO_GONG[gongNum]}为六仪击刑`
      jiXingList.push({ gan: tianPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], desc: jiXing })
    }

    // 三奇六仪入墓判断：天盘三奇六仪加临墓宫
    if (tianPan && SANQI_LIUYI_GONG_RUMU[tianPan] && SANQI_LIUYI_GONG_RUMU[tianPan].includes(gongNum)) {
      ruMu = `${tianPan}加${GONG_NUM_TO_GONG[gongNum]}为入墓`
      ruMuList.push({ gan: tianPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], desc: ruMu })
    }

    // 十干克应判断：天盘干+地盘干组合
    if (tianPan && diPan) {
      const key = `${tianPan}${diPan}`
      if (SHIGAN_KE_YING[key]) {
        ganKeying = SHIGAN_KE_YING[key]
        shiGanKeyingList.push({ tianPan, diPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], ...ganKeying })
      }
    }

    // 门迫（门克宫）和宫克门（制）判断
    if (men) {
      const mWuxing = MEN_WUXING_MAP[men]
      const gWuxing = GONG_WUXING_MAP[gongNum]
      if (mWuxing && gWuxing) {
        if (WUXING_KE[mWuxing] === gWuxing) {
          menPo = true
          menPoList.push({ men, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], menWuxing: mWuxing, gongWuxing: gWuxing })
        }
        if (WUXING_KE[gWuxing] === mWuxing) {
          gongKeMen = true
          gongKeMenList.push({ men, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], menWuxing: mWuxing, gongWuxing: gWuxing })
        }
      }
    }
    
    palaces.push({
      id: i,
      order: i + 1,
      gong: GONG_NUM_TO_GONG[gongNum],
      bagua: GONG_NUM_TO_BAGUA[gongNum],
      gongPos: gongPosName,
      gongNum: gongNum,
      tiangan: diPan,
      tianPanGan: tianPan,
      digan: diPanXunShou[gongNum] || '',
      wuxing: GONG_NUM_TO_WUXING[gongNum],
      neiwai: palaceNeiwai || null,
      men: men,
      menType: getMenType(men),
      xing: xingMap[gongNum] || null,
      xingType: getXingType(xingMap[gongNum]),
      shen: shenMap[gongNum] || '',
      shenType: getShenType(shenMap[gongNum]),
      jiXing,
      ruMu,
      ganKeying,
      menPo,
      gongKeMen
    })
  }
  
  let riganGong = ''
  let shiganGong = ''
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === dayGan) {
      riganGong = `${dayGan}落${GONG_NUM_TO_GONG[g]}`
    }
    if (diPanTiangan[g] === hourGan) {
      shiganGong = `${hourGan}落${GONG_NUM_TO_GONG[g]}`
    }
  }
  
  if (dayGan === '甲' && riganGong === '') {
    riganGong = `甲（值符）落${GONG_NUM_TO_GONG[xunShouGongReal]}`
  }
  if (hourGan === '甲' && shiganGong === '') {
    shiganGong = `甲（值符）落${GONG_NUM_TO_GONG[xunShouGongReal]}`
  }
  
  let riganTianPanGongNum = 0
  let shiganTianPanGongNum = 0
  const zhonggongGan = diPanTiangan[5] // 中5宫地盘天干（寄干）
  const jigongBenweiGan = diPanTiangan[jiGong] // 寄宫本位天干（坤2/艮8）
  for (let g = 1; g <= 9; g++) {
    if (tianPanGan[g] === dayGan) {
      riganTianPanGongNum = g
    }
    if (tianPanGan[g] === hourGan) {
      shiganTianPanGongNum = g
    }
  }
  // 中5宫寄干（非值符时不主显示）的落宫与寄宫本位天干同宫
  // 当查找日/时干恰为中宫寄干时，需找到寄宫本位天干的天盘落宫
  if (riganTianPanGongNum === 0 && dayGan === zhonggongGan && dayGan !== xunShouLiuyi) {
    for (let g = 1; g <= 9; g++) {
      if (tianPanGan[g] === jigongBenweiGan) {
        riganTianPanGongNum = g
        break
      }
    }
  }
  if (shiganTianPanGongNum === 0 && hourGan === zhonggongGan && hourGan !== xunShouLiuyi) {
    for (let g = 1; g <= 9; g++) {
      if (tianPanGan[g] === jigongBenweiGan) {
        shiganTianPanGongNum = g
        break
      }
    }
  }
  if (dayGan === '甲' && riganTianPanGongNum === 0) {
    for (let g = 1; g <= 9; g++) {
      if (xingMap[g] === actualZhifuXingName) {
        riganTianPanGongNum = g
        break
      }
    }
  }
  if (hourGan === '甲' && shiganTianPanGongNum === 0) {
    for (let g = 1; g <= 9; g++) {
      if (xingMap[g] === actualZhifuXingName) {
        shiganTianPanGongNum = g
        break
      }
    }
  }
  
  let zhifuGong = ''
  for (let g = 1; g <= 9; g++) {
    if (xingMap[g] === actualZhifuXingName) {
      zhifuGong = GONG_NUM_TO_GONG[g]
      break
    }
  }
  
  let zhishiMenGong = ''
  for (let g = 1; g <= 9; g++) {
    if (menMap[g] === zhishiMen) {
      zhishiMenGong = GONG_NUM_TO_GONG[g]
      break
    }
  }

  // ===== 第七步：定空亡与马星 =====
  // 【空亡权威依据】：
  // 1. [清] 允禄等奉敕撰《协纪辨方书》卷一："甲子旬中戌亥空，甲戌旬中申酉空，甲申旬中午未空，甲午旬中辰巳空，甲辰旬中寅卯空，甲寅旬中子丑空"，六甲旬空亡，千古不易
  // 2. 《渊海子平》论空亡："空亡对宫为孤虚，旬中空亡乃神煞之要"
  // 3. 张志春《神奇之门》P146："空亡即六甲旬不到之处，主事虚、不实、难成"
  // 【马星权威依据】：
  // 1. 《协纪辨方书》卷六："寅午戌马在申，申子辰马在寅，巳酉丑马在亥，亥卯未马在巳"——三合头冲为马星
  // 2. 《三命通会》卷三："驿马者，三合头冲也，即申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳"
  // 3. 张志春《神奇之门》P148："马星主动，出行、调动、变动之事看马星落宫"
  const kongWangZhi = XUN_SHOU_TO_KONG_WANG[xunShou] || []
  const kongWangGongNumsRaw = kongWangZhi.map(zhi => ZHI_TO_GONG[zhi]).filter(g => g)
  const kongWangGongNums = [...new Set(kongWangGongNumsRaw)]
  const kongWangGong = kongWangGongNums.map(g => GONG_NUM_TO_GONG[g]).join('、')
  const kongWangDesc = kongWangZhi.length > 0 ? kongWangZhi.join('') + '空' : ''

  const hourZhi = hourGanzhi[1]
  const maXingZhi = SHI_ZHI_TO_MA_XING[hourZhi] || ''
  const maXingGongNum = ZHI_TO_GONG[maXingZhi] || 0
  const maXingGong = maXingGongNum ? GONG_NUM_TO_GONG[maXingGongNum] : ''
  const maXingDesc = maXingZhi ? `马星在${maXingZhi}（${maXingGong}）` : ''

  // ===== 真空假空判定 =====
  // 【真空假空权威依据】：
  // 1. [清] 程道生《遁甲演义》卷二："空亡遇马星冲则为假空，填实之日可用；无气无马为真空，终不可用"
  // 2. [清] 锡孟樨《奇门法窍》："空亡有真假：临马星或被马星冲者为假空，待出空填实之日仍可用；无马星生扶、又值休囚无气者为真空，大凶"
  // 3. 张志春《神奇之门》P147："空亡分真空假空。得令得生或逢马星冲为假空，失令无气又无马星冲为真空"
  // 【判定规则】：
  // - 假空：空亡宫临马星，或空亡宫在马星对宫（被马星冲/冲实），则为假空，待填实/冲实之日可用
  // - 真空：空亡宫既无马星又不被马星冲，则为真空，主事不成、大凶
  // - 马星冲宫：马星宫之对宫（1对9、8对2、3对7、4对6）即被马星冲之宫
  const kongWangDetail = kongWangGongNums.map(gongNum => {
    const isLinMaXing = (gongNum === maXingGongNum)
    const maXingDuiGong = maXingGongNum ? getOppositeGong(maXingGongNum, jiGong) : 0
    const isChongByMaXing = (gongNum === maXingDuiGong)
    const isJiaKong = isLinMaXing || isChongByMaXing
    return {
      gong: gongNum,
      gongName: GONG_NUM_TO_GONG[gongNum],
      isJiaKong,
      isZhenKong: !isJiaKong,
      reason: isLinMaXing ? '临马星' : (isChongByMaXing ? '被马星冲（冲实）' : '无马星生扶')
    }
  })
  const zhenKongGongNums = kongWangDetail.filter(d => d.isZhenKong).map(d => d.gong)
  const jiaKongGongNums = kongWangDetail.filter(d => d.isJiaKong).map(d => d.gong)
  const zhenKongDesc = zhenKongGongNums.length > 0 ? zhenKongGongNums.map(g => GONG_NUM_TO_GONG[g]).join('、') + '真空' : ''
  const jiaKongDesc = jiaKongGongNums.length > 0 ? jiaKongGongNums.map(g => GONG_NUM_TO_GONG[g]).join('、') + '假空' : ''

  // ===== 判断伏吟格/反吟格 =====
  // 【伏吟反吟权威依据】：
  // 1. 张志春《神奇之门》P152-155："伏吟者，九星八门各归本宫，不动之象，主停滞、呻吟、不宜动；反吟者，九星八门各居对宫，冲克之象，主动荡、反复、事多颠倒"
  // 2. [明] 刘伯温《奇门遁甲秘笈大全》卷五："伏吟格，值符加原宫，星门不动；反吟格，值符加对宫，星门对冲"
  // 3. [清] 佚名《金函玉镜奇门遁甲》："伏吟则星门伏于本宫，反吟则星门冲于对宫，皆凶格也"
  // 【规则说明】：
  // - 伏吟：值符星落本宫 + 值使门落本宫（星伏吟且门伏吟）
  // - 反吟：值符星落对宫 或 值使门落对宫（星反吟或门反吟均成立）
  // - 中5宫对宫需根据寄宫动态判断
  const xingFuYin = xingMap[xunShouGongReal] === `天${zhifuXingBase}星`
  const menFuYin = menMap[zhishiMenGongBase] === zhishiMen
  const isFuYin = xingFuYin && menFuYin

  const xunShouDuiGong = getOppositeGong(xunShouGongReal, jiGong)
  const zhiShiDuiGong = getOppositeGong(zhishiMenGongBase, jiGong)
  const xingFanYin = xingMap[xunShouDuiGong] === `天${zhifuXingBase}星`
  const menFanYin = menMap[zhiShiDuiGong] === zhishiMen
  const isFanYin = xingFanYin || menFanYin

  let geju = ''
  if (isFuYin) {
    geju = '伏吟'
  } else if (isFanYin) {
    geju = '反吟'
  }

  let gejuDetail = {
    jiXing: [],
    ruMu: [],
    shiGanKeying: [],
    menPo: [],
    gongKeMen: []
  }
  if (isFuYin || xingFuYin || menFuYin) {
    gejuDetail.fuYin = {
      all: isFuYin,
      xing: xingFuYin,
      men: menFuYin
    }
  }
  if (isFanYin || xingFanYin || menFanYin) {
    gejuDetail.fanYin = {
      all: isFanYin,
      xing: xingFanYin,
      men: menFanYin
    }
  }
  if (jiXingList.length > 0) {
    gejuDetail.jiXing = jiXingList
  }
  if (ruMuList.length > 0) {
    gejuDetail.ruMu = ruMuList
  }
  if (shiGanKeyingList.length > 0) {
    gejuDetail.shiGanKeying = shiGanKeyingList
  }
  if (menPoList.length > 0) {
    gejuDetail.menPo = menPoList
  }
  if (gongKeMenList.length > 0) {
    gejuDetail.gongKeMen = gongKeMenList
  }

  return {
    palaces,
    zhifuXing,
    zhishiMen,
    zhifuGong,
    zhishiMenGong,
    xunShou,
    hourGanzhi,
    dayGan,
    riganGong,
    shiganGong,
    riganTianPanGongNum,
    shiganTianPanGongNum,
    kongWangDesc,
    kongWangZhi,
    kongWangGong,
    kongWangGongNums,
    kongWangDetail,
    zhenKongDesc,
    jiaKongDesc,
    zhenKongGongNums,
    jiaKongGongNums,
    maXingDesc,
    maXingZhi,
    maXingGong,
    maXingGongNum,
    geju,
    gejuDetail,
    school: school,
    schoolName: schoolCfg.name,
    isYang: isYang,
    juShu: juShu,
    jiGong: jiGong
  }
}

function createFeiPan(isYang, juShu, shichenIndex, dayGanzhi, school) {
  const schoolConfig = FEIPAN_SCHOOLS[school] || FEIPAN_SCHOOLS[DEFAULT_FEIPAN_SCHOOL]
  const jiGong = getFeiPanJiGong(schoolConfig, isYang)
  const dayGan = dayGanzhi[0]
  const dayZhi = dayGanzhi[1]
  const panKey = `${isYang ? 'yang' : 'yin'}${juShu}`
  const diPanData = DI_PAN[panKey]
  
  if (!diPanData) {
    console.error('未找到排盘数据:', panKey)
    return { palaces: [], zhifuXing: '', zhishiMen: '', xunShou: '', hourGanzhi: '' }
  }
  
  const diPanTiangan = {}
  const diPanXunShou = {}
  const diPanNeiwai = {}
  for (let i = 0; i < diPanData.length; i++) {
    const cell = diPanData[i]
    const [tiangan, gongPos, xun, men, wuxing, xing, neiwai] = cell
    const gongNum = GONG_NAME_TO_NUM[gongPos]
    if (gongNum) {
      diPanTiangan[gongNum] = tiangan
      if (xun) {
        diPanXunShou[gongNum] = xun
      }
      if (neiwai) {
        diPanNeiwai[gongNum] = neiwai
      }
    }
  }
  
  const hourResult = calculateHourGanzhi(dayGan, shichenIndex)
  const hourGan = hourResult.gan
  const hourGanzhi = hourResult.ganzhi
  
  const xunShou = getXunShou(hourGanzhi)
  const xunShouLiuyi = XUN_SHOU_TO_LIU_YI[xunShou]
  
  let xunShouGong = 0
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === xunShouLiuyi) {
      xunShouGong = g
      break
    }
  }
  
  // 中5宫值符时，值符星为天禽星，值使门以寄宫为基准
  let xunShouGongReal = xunShouGong
  if (xunShouGongReal === 5) {
    xunShouGongReal = jiGong
  }
  
  const zhifuXing = xunShouGong === 5 ? '天禽星' : `天${BASE_XING[xunShouGong]}星`

  // 飞盘旬首甲辰壬/甲寅癸落中五宫时（如阳五局甲辰壬在5宫），值符为天禽星（飞盘天禽独立飞布不寄宫）
  // 值使门取法：中五无本位门，按流派寄宫法取——默认恒定取坤二宫死门（宋明正统）
  let zhishiMenBase
  if (xunShouGong === 5) {
    zhishiMenBase = BASE_MEN[jiGong]
  } else {
    zhishiMenBase = BASE_MEN[xunShouGong]
  }
  const zhishiMen = zhishiMenBase ? `${zhishiMenBase}门` : ''
  
  let hourGanGong = 0
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === hourGan) {
      hourGanGong = g
      break
    }
  }
  
  if (hourGanGong === 0 && hourGan === '甲') {
    hourGanGong = xunShouGong
  }

  // ===== 飞盘奇门第一步：天盘九星（值符随时干，按洛书九宫顺序飞布）=====
  // 【飞盘九星权威依据】：
  // 1. 《奇门旨归》[27]卷二"蓬芮冲辅禽心柱任英"阳顺飞，"英任柱心禽辅冲芮蓬"阴逆飞
  // 2. 《奇门法窍》[26]第18章"九星以蓬芮冲辅禽心柱任英为次，均顺飞一二三四五六七八九宫"
  // 3. 飞盘天禽独立飞布中五宫，不寄宫（《旨归》《法窍》2部核心支持）
  // 【算法要点】：
  // - 顺序填充法（非偏移法）：值符星落时干宫为起点，阳顺阴逆step=±1双向步长
  // - 阴遁逆飞时step=-1（序列和宫序同时逆向遍历）
  const xingMap = {}
  const zhifuXingBase = xunShouGong === 5 ? '禽' : BASE_XING[xunShouGong]
  const zhifuXingIdx = FEIPAN_XING_ORDER.indexOf(zhifuXingBase)
  const xingStartIdx = FEIPAN_GONG_ORDER.indexOf(hourGanGong)
  const xingStep = isYang ? 1 : -1
  const xingGongSeq = FEIPAN_GONG_ORDER // 洛书九宫序（固定不变，由step控制方向）
  for (let i = 0; i < 9; i++) {
    const starIdx = (zhifuXingIdx + xingStep * i + 9) % 9
    const gongIdx = (xingStartIdx + xingStep * i + 9) % 9
    const gong = xingGongSeq[gongIdx]
    xingMap[gong] = `天${FEIPAN_XING_ORDER[starIdx]}星`
  }

  // ===== 飞盘奇门天盘三奇六仪飞布 =====
  // 【飞盘天盘权威依据】：
  // 1. 《奇门旨归》[27]三奇六仪序列"戊己庚辛壬癸丁丙乙"及阳顺阴逆飞布法
  // 2. 《奇门法窍》[26]飞盘天盘值符随时干飞布法
  // 3. 《御定奇门宝鉴》[22]释值符飞布之理
  // 【算法要点】：
  // - 奇仪序列固定为[戊,己,庚,辛,壬,癸,丁,丙,乙]（六甲→六仪→三奇固定循环，不分阴阳遁）
  // - 阳遁按洛书1→2→3→4→5→6→7→8→9顺飞，阴遁按9→8→7→6→5→4→3→2→1逆飞
  // - 奇仪为无固定本宫的独立序列，阴遁仅逆转宫序（i递增即可），不需要step=-1双向逆序
  // - 中五宫天盘奇仪独立保留（飞盘不寄宫）
  const tianPanGan = {}
  const SANYI_LIUYI_FEIPAN = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙']
  let feiTpStartGong = hourGanGong
  if (feiTpStartGong === 0 && hourGan === '甲') {
    feiTpStartGong = xunShouGong
  }
  const ganGongSeq = isYang ? FEIPAN_GONG_ORDER : FEIPAN_GONG_ORDER_NI
  const ganStartIdx = ganGongSeq.indexOf(feiTpStartGong)
  const liuyiStartIdxFeipan = SANYI_LIUYI_FEIPAN.indexOf(xunShouLiuyi)
  for (let i = 0; i < 9; i++) {
    const gongIdx = (ganStartIdx + i) % 9
    const gong = ganGongSeq[gongIdx]
    tianPanGan[gong] = SANYI_LIUYI_FEIPAN[(liuyiStartIdxFeipan + i) % 9]
  }

  // ===== 飞盘奇门第二步：人盘八门（值使随时宫飞布）=====
  // 【飞盘八门权威依据】：
  // 1. 《奇门旨归》[27]八门顺序"休死伤杜中开惊生景"九字飞布（"中"为寄位标记非门），阳顺阴逆
  // 2. 《奇门法窍》[26]八字跳中五为八门正宗："顺飞八宫，不入中五……洵以此法为正宗，可以永为规范矣"
  //    八门阳序"休死伤杜开惊生景"，阴序"景生惊开杜伤死休"
  // 【学派分歧（代码必须提供两套算法）】：
  // - 跳中五派（默认·法窍正宗）：数宫时跳过中5，按八宫顺序[1,2,3,4,6,7,8,9]顺/[9,8,7,6,4,3,2,1]逆
  // - 经中五派（可选·旨归体系）：数宫时经过中5，按完整洛书九宫顺序，"中"为寄位
  // 【值使数宫规则】：时支序号从1数起，旬首时辰本身为第1位（对应旬首本宫）
  // 古籍依据：《遁甲演义》[16]"甲子休门在一，乙丑在二，丙寅在三"——甲子时在本宫为第1位
  const menMap = {}
  const menJump5 = (schoolConfig.menFeiBu === 'jump5') // 默认跳中五
  
  // 计算时支在本旬内的序号（1~10，甲子为第1位）
  const DI_ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
  const xunShouZhi = xunShou.substring(1) // 甲子→子，甲戌→戌...
  const xunShouZhiIdx = DI_ZHI.indexOf(xunShouZhi)
  const shizhiIdx = ((shichenIndex - xunShouZhiIdx + 12) % 12) + 1 // 1~10（一旬10时辰）
  
  // 值使数宫确定值使门落宫（统一用基础序+step方向，避免预反转数组导致双重反转）
  const menStep = isYang ? 1 : -1
  let zhishiGong // 值使门落宫
  if (menJump5) {
    // 八字跳中五法（《法窍》正宗）：宫序为洛书跳中[1,2,3,4,6,7,8,9]，step控制顺逆
    const menGongBase = FEIPAN_MEN_GONG_ORDER // [1,2,3,4,6,7,8,9]
    const startPos = menGongBase.indexOf(xunShouGongReal)
    // shizhiIdx从1起算，第1位在本宫（0步偏移）
    const offset = ((shizhiIdx - 1) % 8 + 8) % 8 // 一旬10时辰，第9-10时辰循环
    zhishiGong = menGongBase[(startPos + menStep * offset + 8) % 8]
  } else {
    // 九字经中五法（《旨归》体系）：宫序为洛书全序[1,2,3,4,5,6,7,8,9]，step控制顺逆
    const menGongBase = FEIPAN_GONG_ORDER // [1,2,3,4,5,6,7,8,9]
    const startPos = menGongBase.indexOf(xunShouGongReal)
    const offset = shizhiIdx - 1
    zhishiGong = menGongBase[(startPos + menStep * offset + 9) % 9]
  }
  
  // 值使门飞布填充其余七门
  if (menJump5) {
    // 八字跳中五法：八门8个，沿洛书跳中序飞布，step=±1控制顺逆，不入中五
    // 阴遁逆飞时门序同时逆向（step=-1同时逆转gateSeq和gongSeq）
    const gateSeq = FEIPAN_MEN_ORDER_8 // ['休','死','伤','杜','开','惊','生','景']
    const gongBase = FEIPAN_MEN_GONG_ORDER // [1,2,3,4,6,7,8,9]
    const startGateIdx = gateSeq.indexOf(zhishiMenBase)
    const startGongIdx = gongBase.indexOf(zhishiGong)
    for (let i = 0; i < 8; i++) {
      const gate = gateSeq[(startGateIdx + menStep * i + 8) % 8]
      const gong = gongBase[(startGongIdx + menStep * i + 8) % 8]
      menMap[gong] = `${gate}门`
    }
  } else {
    // 九字经中五法（《旨归》/茅山体系）：九字序列['休','死','伤','杜','中','开','惊','生','景']
    // "中"为空位标记（该步不置门），真实门可飞入中五宫直接放置（门可入中）
    // 一宫始终空缺（随飞布转移），8个真实门飞泊九宫
    const gateSeq = FEIPAN_MEN_ORDER_9 // ['休','死','伤','杜','中','开','惊','生','景']
    const gongBase = FEIPAN_GONG_ORDER // [1,2,3,4,5,6,7,8,9]
    const startGateIdx = gateSeq.indexOf(zhishiMenBase)
    const startGongIdx = gongBase.indexOf(zhishiGong)
    for (let i = 0; i < 9; i++) {
      const gateIdx = (startGateIdx + menStep * i + 9) % 9
      const gongIdx = (startGongIdx + menStep * i + 9) % 9
      const gate = gateSeq[gateIdx]
      const gong = gongBase[gongIdx]
      if (gate === '中') {
        continue // "中"为空位标记，不置门
      }
      menMap[gong] = `${gate}门`
    }
  }

  // ===== 飞盘奇门第三步：神盘（八神/九神）=====
  // 【飞盘神盘权威依据】：
  // 1. 《奇门法窍》[26]卷五"阴阳两遁八神行宫图说"：八神循八卦而行，阳顺阴逆，无太常，固定朱雀元武不换名
  // 2. 《奇门旨归》[27]卷首自叙九神含太常，阳勾陈阴白虎/阳朱雀阴玄武换名
  // 3. 《烟波钓叟歌》[23]"值符前三六合位，太阴之神在前二，后一宫中为九天，后二之神为九地"——验证八宫轮布
  // 【两套排布算法（必须严格区分）】：
  // - 八宫轮布法（默认·法窍正宗）：循八卦方位环转，不入中五
  // - 九宫飞布法（可选·旨归九神体系）：按洛书数字序飞九宫，含中五
  // 【排布方向】阳顺阴逆（统一step=±1控制方向）
  const shenMap = {}
  let zhifuXingGong = 0
  for (let g = 1; g <= 9; g++) {
    if (xingMap[g] === zhifuXing) {
      zhifuXingGong = g
      break
    }
  }
  
  const useBaguaShen = (schoolConfig.shenFeiBu === 'bagua') // 默认八宫轮布
  const shenStep = isYang ? 1 : -1
  let shenSeq, shenGongBase, shenCount
  if (useBaguaShen) {
    // 八神八宫轮布法（《法窍》正宗）：固定8神不换名，循八卦顺时针环转
    shenSeq = FEIPAN_EIGHT_GODS
    shenGongBase = BAGUA_GONG_ORDER_YANG // [1,8,3,4,9,2,7,6] 顺时针基础序
    shenCount = 8
  } else {
    // 九神九宫飞布法：洛书序飞布，神名按shenNames配置选择
    // - 'swap'（旨归/茅山）：阳勾陈朱雀/阴白虎玄武（阴阳换名）
    // - 'fixed_baihu'（鸣法）：阴阳均用白虎玄武（不换名）
    if (schoolConfig.shenNames === 'fixed_baihu') {
      shenSeq = FEIPAN_NINE_GODS_YIN // 阴阳均用白虎玄武系
    } else {
      shenSeq = isYang ? FEIPAN_NINE_GODS_YANG : FEIPAN_NINE_GODS_YIN
    }
    shenGongBase = FEIPAN_GONG_ORDER // [1,2,3,4,5,6,7,8,9] 洛书基础序
    shenCount = 9
  }
  const shenStartIdx = shenGongBase.indexOf(zhifuXingGong)
  for (let i = 0; i < shenCount; i++) {
    const gongIdx = (shenStartIdx + shenStep * i + shenCount) % shenCount
    const gong = shenGongBase[gongIdx]
    shenMap[gong] = shenSeq[i]
  }
  // 八宫轮布法中五宫无神
  if (useBaguaShen) {
    shenMap[5] = null
  }

  const MEN_WUXING_MAP_FEIPAN = { '休门': '水', '生门': '土', '伤门': '木', '杜门': '木', '景门': '火', '死门': '土', '惊门': '金', '开门': '金' }
  const GONG_WUXING_MAP_FEIPAN = { 1: '水', 2: '土', 3: '木', 4: '木', 5: '土', 6: '金', 7: '金', 8: '土', 9: '火' }
  const WUXING_KE_FEIPAN = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' }

  const palaces = []
  const displayOrder = [4, 9, 2, 3, 5, 7, 8, 1, 6]
  const jiXingListFei = []
  const ruMuListFei = []
  const shiGanKeyingListFei = []
  const menPoListFei = []
  const gongKeMenListFei = []
  
  for (let i = 0; i < 9; i++) {
    const gongNum = displayOrder[i]
    const gongPosName = GONG_NUM_TO_NAME[gongNum]
    
    let palaceNeiwai = diPanNeiwai[gongNum]
    if (!palaceNeiwai && gongNum === 5) {
      palaceNeiwai = diPanNeiwai[jiGong]
    }

    const tianPan = tianPanGan[gongNum] || ''
    const diPan = diPanTiangan[gongNum] || ''
    let men = menMap[gongNum] || null
    if (men === '中') men = null
    const shen = (shenMap[gongNum] === null) ? '' : (shenMap[gongNum] || '')
    let jiXing = null
    let ruMu = null
    let ganKeying = null
    let menPo = false
    let gongKeMen = false

    if (tianPan && LIUYI_JIXING[tianPan] === gongNum) {
      jiXing = `${tianPan}加${GONG_NUM_TO_GONG[gongNum]}为六仪击刑`
      jiXingListFei.push({ gan: tianPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], desc: jiXing })
    }
    if (tianPan && SANQI_LIUYI_GONG_RUMU[tianPan] && SANQI_LIUYI_GONG_RUMU[tianPan].includes(gongNum)) {
      ruMu = `${tianPan}加${GONG_NUM_TO_GONG[gongNum]}为入墓`
      ruMuListFei.push({ gan: tianPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], desc: ruMu })
    }
    if (tianPan && diPan) {
      const key = `${tianPan}${diPan}`
      if (SHIGAN_KE_YING[key]) {
        ganKeying = SHIGAN_KE_YING[key]
        shiGanKeyingListFei.push({ tianPan, diPan, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], ...ganKeying })
      }
    }
    if (men) {
      const mWuxing = MEN_WUXING_MAP_FEIPAN[men]
      const gWuxing = GONG_WUXING_MAP_FEIPAN[gongNum]
      if (mWuxing && gWuxing) {
        if (WUXING_KE_FEIPAN[mWuxing] === gWuxing) {
          menPo = true
          menPoListFei.push({ men, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], menWuxing: mWuxing, gongWuxing: gWuxing })
        }
        if (WUXING_KE_FEIPAN[gWuxing] === mWuxing) {
          gongKeMen = true
          gongKeMenListFei.push({ men, gong: gongNum, gongName: GONG_NUM_TO_GONG[gongNum], menWuxing: mWuxing, gongWuxing: gWuxing })
        }
      }
    }
    
    palaces.push({
      id: i,
      order: i + 1,
      gong: GONG_NUM_TO_GONG[gongNum],
      bagua: GONG_NUM_TO_BAGUA[gongNum],
      gongPos: gongPosName,
      gongNum: gongNum,
      tiangan: diPan,
      tianPanGan: tianPan,
      digan: diPanXunShou[gongNum] || '',
      wuxing: GONG_NUM_TO_WUXING[gongNum],
      neiwai: palaceNeiwai || null,
      men: men,
      menType: getMenType(men),
      xing: xingMap[gongNum] || null,
      xingType: getXingType(xingMap[gongNum]),
      shen: shen,
      shenType: getFeiPanShenType(shen),
      jiXing,
      ruMu,
      ganKeying,
      menPo,
      gongKeMen
    })
  }
  
  let riganGong = ''
  let shiganGong = ''
  for (let g = 1; g <= 9; g++) {
    if (diPanTiangan[g] === dayGan) {
      riganGong = `${dayGan}落${GONG_NUM_TO_GONG[g]}`
    }
    if (diPanTiangan[g] === hourGan) {
      shiganGong = `${hourGan}落${GONG_NUM_TO_GONG[g]}`
    }
  }
  
  if (dayGan === '甲' && riganGong === '') {
    riganGong = `甲（值符）落${GONG_NUM_TO_GONG[xunShouGong]}`
  }
  if (hourGan === '甲' && shiganGong === '') {
    shiganGong = `甲（值符）落${GONG_NUM_TO_GONG[xunShouGong]}`
  }
  
  let riganTianPanGongNum = 0
  let shiganTianPanGongNum = 0
  for (let g = 1; g <= 9; g++) {
    if (tianPanGan[g] === dayGan) {
      riganTianPanGongNum = g
    }
    if (tianPanGan[g] === hourGan) {
      shiganTianPanGongNum = g
    }
  }
  if (dayGan === '甲' && riganTianPanGongNum === 0) {
    for (let g = 1; g <= 9; g++) {
      if (xingMap[g] === zhifuXing) {
        riganTianPanGongNum = g
        break
      }
    }
  }
  if (hourGan === '甲' && shiganTianPanGongNum === 0) {
    for (let g = 1; g <= 9; g++) {
      if (xingMap[g] === zhifuXing) {
        shiganTianPanGongNum = g
        break
      }
    }
  }
  
  let zhifuGong = ''
  for (let g = 1; g <= 9; g++) {
    if (xingMap[g] === zhifuXing) {
      zhifuGong = GONG_NUM_TO_GONG[g]
      break
    }
  }
  
  let zhishiMenGong = ''
  for (let g = 1; g <= 9; g++) {
    if (menMap[g] === zhishiMen) {
      zhishiMenGong = GONG_NUM_TO_GONG[g]
      break
    }
  }

  // ===== 第七步：定空亡与马星 =====
  // 【空亡权威依据】：
  // 1. [清] 允禄等奉敕撰《协纪辨方书》卷一："甲子旬中戌亥空，甲戌旬中申酉空，甲申旬中午未空，甲午旬中辰巳空，甲辰旬中寅卯空，甲寅旬中子丑空"，六甲旬空亡，千古不易
  // 2. 《渊海子平》论空亡："空亡对宫为孤虚，旬中空亡乃神煞之要"
  // 3. 张志春《神奇之门》P146："空亡即六甲旬不到之处，主事虚、不实、难成"
  // 4. 【茅山派特殊规则】据论文引《奇门旨归》《揭开奇门遁甲之谜》：茅山飞盘空亡马星一律以日柱干支确定（非时柱）
  // 【马星权威依据】：
  // 1. 《协纪辨方书》卷六："寅午戌马在申，申子辰马在寅，巳酉丑马在亥，亥卯未马在巳"——三合头冲为马星
  // 2. 《三命通会》卷三："驿马者，三合头冲也，即申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳"
  // 3. 张志春《神奇之门》P148："马星主动，出行、调动、变动之事看马星落宫"
  // 根据流派配置选择空亡马星计算基准（时柱/日柱）
  const kongwangBase = schoolConfig.kongwangBy === 'rizhu' ? dayGanzhi : hourGanzhi
  const maXingBaseZhi = schoolConfig.kongwangBy === 'rizhu' ? dayZhi : hourGanzhi[1]
  const kongwangXunShou = getXunShou(kongwangBase)
  const kongWangZhi = XUN_SHOU_TO_KONG_WANG[kongwangXunShou] || []
  const kongWangGongNumsRaw = kongWangZhi.map(zhi => ZHI_TO_GONG[zhi]).filter(g => g)
  const kongWangGongNums = [...new Set(kongWangGongNumsRaw)]
  const kongWangGong = kongWangGongNums.map(g => GONG_NUM_TO_GONG[g]).join('、')
  const kongWangDesc = kongWangZhi.length > 0 ? kongWangZhi.join('') + '空' : ''

  const maXingZhi = SHI_ZHI_TO_MA_XING[maXingBaseZhi] || ''
  const maXingGongNum = ZHI_TO_GONG[maXingZhi] || 0
  const maXingGong = maXingGongNum ? GONG_NUM_TO_GONG[maXingGongNum] : ''
  const maXingDesc = maXingZhi ? `马星在${maXingZhi}（${maXingGong}）` : ''

  // ===== 真空假空判定 =====
  // 【真空假空权威依据】（同转盘）：
  // 1. [清] 程道生《遁甲演义》卷二："空亡遇马星冲则为假空，填实之日可用；无气无马为真空，终不可用"
  // 2. [清] 锡孟樨《奇门法窍》："空亡有真假：临马星或被马星冲者为假空；无马星生扶者为真空"
  // 3. 张志春《神奇之门》P147
  const kongWangDetailFei = kongWangGongNums.map(gongNum => {
    const isLinMaXing = (gongNum === maXingGongNum)
    const maXingDuiGong = maXingGongNum ? getOppositeGong(maXingGongNum, jiGong) : 0
    const isChongByMaXing = (gongNum === maXingDuiGong)
    const isJiaKong = isLinMaXing || isChongByMaXing
    return {
      gong: gongNum,
      gongName: GONG_NUM_TO_GONG[gongNum],
      isJiaKong,
      isZhenKong: !isJiaKong,
      reason: isLinMaXing ? '临马星' : (isChongByMaXing ? '被马星冲（冲实）' : '无马星生扶')
    }
  })
  const zhenKongGongNumsFei = kongWangDetailFei.filter(d => d.isZhenKong).map(d => d.gong)
  const jiaKongGongNumsFei = kongWangDetailFei.filter(d => d.isJiaKong).map(d => d.gong)
  const zhenKongDescFei = zhenKongGongNumsFei.length > 0 ? zhenKongGongNumsFei.map(g => GONG_NUM_TO_GONG[g]).join('、') + '真空' : ''
  const jiaKongDescFei = jiaKongGongNumsFei.length > 0 ? jiaKongGongNumsFei.map(g => GONG_NUM_TO_GONG[g]).join('、') + '假空' : ''

  // ===== 判断伏吟格/反吟格 =====
  // 【伏吟反吟权威依据】：
  // 1. 张志春《神奇之门》P152-155："伏吟者，九星八门各归本宫，不动之象，主停滞、呻吟、不宜动；反吟者，九星八门各居对宫，冲克之象，主动荡、反复、事多颠倒"
  // 2. [明] 刘伯温《奇门遁甲秘笈大全》卷五："伏吟格，值符加原宫，星门不动；反吟格，值符加对宫，星门对冲"
  // 3. [清] 佚名《金函玉镜奇门遁甲》："伏吟则星门伏于本宫，反吟则星门冲于对宫，皆凶格也"
  // 【规则说明】：
  // - 伏吟：值符星落本宫 + 值使门落本宫（星伏吟且门伏吟）
  // - 反吟：值符星落对宫 或 值使门落对宫（星反吟或门反吟均成立）
  // - 中5宫对宫需根据寄宫动态判断
  // 飞盘奇门中5宫独立：天禽星本位在中5宫，门不入中宫故值使门以寄宫为基准
  const xingFuYin = xingMap[xunShouGong] === zhifuXing
  const menFuYin = menMap[xunShouGongReal] === zhishiMen
  const isFuYin = xingFuYin && menFuYin

  const xunShouDuiGong = getOppositeGong(xunShouGong, jiGong)
  const zhiShiDuiGong = getOppositeGong(xunShouGongReal, jiGong)
  const xingFanYin = xingMap[xunShouDuiGong] === zhifuXing
  const menFanYin = menMap[zhiShiDuiGong] === zhishiMen
  const isFanYin = xingFanYin || menFanYin

  let geju = ''
  if (isFuYin) {
    geju = '伏吟'
  } else if (isFanYin) {
    geju = '反吟'
  }

  let gejuDetail = {
    jiXing: [],
    ruMu: [],
    shiGanKeying: [],
    menPo: [],
    gongKeMen: []
  }
  if (isFuYin || xingFuYin || menFuYin) {
    gejuDetail.fuYin = {
      all: isFuYin,
      xing: xingFuYin,
      men: menFuYin
    }
  }
  if (isFanYin || xingFanYin || menFanYin) {
    gejuDetail.fanYin = {
      all: isFanYin,
      xing: xingFanYin,
      men: menFanYin
    }
  }
  if (jiXingListFei.length > 0) {
    gejuDetail.jiXing = jiXingListFei
  }
  if (ruMuListFei.length > 0) {
    gejuDetail.ruMu = ruMuListFei
  }
  if (shiGanKeyingListFei.length > 0) {
    gejuDetail.shiGanKeying = shiGanKeyingListFei
  }
  if (menPoListFei.length > 0) {
    gejuDetail.menPo = menPoListFei
  }
  if (gongKeMenListFei.length > 0) {
    gejuDetail.gongKeMen = gongKeMenListFei
  }

  return {
    palaces,
    zhifuXing,
    zhishiMen,
    zhifuGong,
    zhishiMenGong,
    xunShou,
    hourGanzhi,
    dayGan,
    riganGong,
    shiganGong,
    riganTianPanGongNum,
    shiganTianPanGongNum,
    kongWangDesc,
    kongWangZhi,
    kongWangGong,
    kongWangGongNums,
    kongWangDetail: kongWangDetailFei,
    zhenKongDesc: zhenKongDescFei,
    jiaKongDesc: jiaKongDescFei,
    zhenKongGongNums: zhenKongGongNumsFei,
    jiaKongGongNums: jiaKongGongNumsFei,
    maXingDesc,
    maXingZhi,
    maXingGong,
    maXingGongNum,
    geju,
    gejuDetail,
    school: school || DEFAULT_FEIPAN_SCHOOL,
    schoolName: schoolConfig.name,
    schoolDesc: schoolConfig.desc,
    isYang: isYang,
    juShu: juShu,
    jiGong: jiGong
  }
}

function getMenType(men) {
  if (!men) return ''
  const map = { '休门': 'ji', '生门': 'ji', '伤门': 'xiong', '杜门': 'zhong', '景门': 'zhong', '死门': 'xiong', '惊门': 'xiong', '开门': 'ji' }
  return map[men] || ''
}

function getXingType(xing) {
  if (!xing) return ''
  const map = { '天蓬星': 'xiong', '天芮星': 'xiong', '天冲星': 'ji', '天辅星': 'ji', '天禽星': 'ji', '天心星': 'ji', '天柱星': 'xiong', '天任星': 'ji', '天英星': 'zhong' }
  return map[xing] || ''
}

function getShenType(shen) {
  if (!shen) return ''
  const map = { '值符': 'ji', '螣蛇': 'xiong', '太阴': 'ji', '六合': 'ji', '勾陈': 'xiong', '朱雀': 'xiong', '太常': 'ji', '白虎': 'xiong', '玄武': 'xiong', '九地': 'ji', '九天': 'ji' }
  return map[shen] || ''
}

function getFeiPanShenType(shen) {
  if (!shen) return ''
  const map = {
    '值符': 'ji', '螣蛇': 'xiong', '太阴': 'ji', '六合': 'ji',
    '勾陈': 'xiong', '太常': 'ji', '朱雀': 'xiong', '元武': 'xiong',
    '白虎': 'xiong', '玄武': 'xiong',
    '九地': 'ji', '九天': 'ji'
  }
  return map[shen] || ''
}

module.exports = {
  getShichenIndex,
  calculateHourGanzhi,
  getJuFromDate,
  createPan,
  createFeiPan,
  QIMEN_SCHOOLS,
  DEFAULT_SCHOOL,
  FEIPAN_SCHOOLS,
  DEFAULT_FEIPAN_SCHOOL,
  getJiGong
}
