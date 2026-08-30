/*
 * 梅花易数核心算法
 * 第十轮古籍交叉验证严格审订版
 * 
 * 参考文献：
 * [宋]邵雍《梅花易数》
 * [宋]朱熹《周易本义》
 * [宋]邵雍《皇极经世书》
 * [清]尚秉和《周易尚氏学》
 * [明]刘基《黄金策》
 * [汉]董仲舒《春秋繁露》
 * [宋]徐子平《渊海子平》
 * 《周易·说卦传》
 * 
 * 先天八卦数：乾1兑2离3震4巽5坎6艮7坤8
 * 五行相生：金生水，水生木，木生火，火生土，土生金
 * 五行相克：金克木，木克土，土克水，水克火，火克金
 * 核心规则：卦以8除，爻以6除
 * 地支配数：子1丑2寅3卯4辰5巳6午7未8申9酉10戌11亥12
 * 字占丈尺占不加时数
 * 笔画以繁体楷书为准
 */

const { Solar } = require('./lunar')
const { EIGHT_TRIGRAMS, TRIGRAM_BY_NUMBER, SIXTY_FOUR_GUA, findGua } = require('./yi-jing-data')

const TRIGRAM_NAMES = {
  qian: '乾',
  dui: '兑',
  li: '离',
  zhen: '震',
  xun: '巽',
  kan: '坎',
  gen: '艮',
  kun: '坤'
}

const TRIGRAM_NAME_TO_KEY = {}
for (const key in TRIGRAM_NAMES) {
  TRIGRAM_NAME_TO_KEY[TRIGRAM_NAMES[key]] = key
}

const CHAR_SPLIT_DICT = {
  '好': { left: '女', right: '子', leftStrokes: 3, rightStrokes: 3 },
  '明': { left: '日', right: '月', leftStrokes: 4, rightStrokes: 4 },
  '林': { left: '木', right: '木', leftStrokes: 4, rightStrokes: 4 },
  '森': { top: '木', bottom: '林', topStrokes: 4, bottomStrokes: 8 },
  '李': { top: '木', bottom: '子', topStrokes: 4, bottomStrokes: 3 },
  '张': { left: '弓', right: '长', leftStrokes: 3, rightStrokes: 8 },
  '王': { outer: '一', inner: '土', outerStrokes: 1, innerStrokes: 3 },
  '刘': { left: '文', right: '刂', leftStrokes: 4, rightStrokes: 2 },
  '陈': { left: '阝', right: '东', leftStrokes: 8, rightStrokes: 8 },
  '杨': { left: '木', right: '昜', leftStrokes: 4, rightStrokes: 9 },
  '赵': { left: '走', right: '乂', leftStrokes: 7, rightStrokes: 7 },
  '黄': { top: '艹', bottom: '由', topStrokes: 6, bottomStrokes: 12 },
  '周': { outer: '冂', inner: '吉', outerStrokes: 2, innerStrokes: 6 },
  '吴': { top: '口', bottom: '天', topStrokes: 3, bottomStrokes: 4 },
  '徐': { left: '彳', right: '余', leftStrokes: 3, rightStrokes: 7 },
  '孙': { left: '子', right: '小', leftStrokes: 3, rightStrokes: 3 },
  '胡': { left: '古', right: '月', leftStrokes: 5, rightStrokes: 4 },
  '朱': { outer: '丿', inner: '未', outerStrokes: 1, innerStrokes: 5 },
  '高': { top: '亠', bottom: '冋', topStrokes: 2, bottomStrokes: 8 },
  '何': { left: '亻', right: '可', leftStrokes: 2, rightStrokes: 5 },
  '郭': { left: '享', right: '阝', leftStrokes: 8, rightStrokes: 7 },
  '马': { outer: '马', inner: '', outerStrokes: 10, innerStrokes: 0 },
  '罗': { top: '罒', bottom: '维', topStrokes: 5, bottomStrokes: 14 },
  '梁': { left: '氵', right: '梁', leftStrokes: 3, rightStrokes: 8 },
  '宋': { top: '宀', bottom: '木', topStrokes: 3, bottomStrokes: 4 },
  '郑': { left: '关', right: '阝', leftStrokes: 11, rightStrokes: 7 },
  '谢': { left: '讠', right: '射', leftStrokes: 7, rightStrokes: 10 },
  '韩': { left: '卓', right: '韦', leftStrokes: 8, rightStrokes: 9 },
  '唐': { outer: '广', inner: '唐', outerStrokes: 3, innerStrokes: 7 },
  '冯': { left: '冫', right: '马', leftStrokes: 2, rightStrokes: 10 },
  '于': { outer: '二', inner: '亅', outerStrokes: 2, innerStrokes: 1 },
  '董': { top: '艹', bottom: '重', topStrokes: 6, bottomStrokes: 9 },
  '萧': { top: '艹', bottom: '肃', topStrokes: 6, bottomStrokes: 12 },
  '程': { left: '禾', right: '呈', leftStrokes: 5, rightStrokes: 7 },
  '曹': { top: '曺', bottom: '日', topStrokes: 7, bottomStrokes: 4 },
  '袁': { top: '土', bottom: '衣', topStrokes: 3, bottomStrokes: 7 },
  '邓': { left: '又', right: '阝', leftStrokes: 2, rightStrokes: 7 },
  '许': { left: '讠', right: '午', leftStrokes: 7, rightStrokes: 4 },
  '傅': { left: '亻', right: '尃', leftStrokes: 2, rightStrokes: 10 },
  '沈': { left: '氵', right: '冘', leftStrokes: 3, rightStrokes: 4 },
  '曾': { top: '八', bottom: '日', topStrokes: 2, bottomStrokes: 10 },
  '彭': { left: '壴', right: '彡', leftStrokes: 8, rightStrokes: 3 },
  '吕': { top: '口', bottom: '口', topStrokes: 3, bottomStrokes: 3 },
  '苏': { top: '艹', bottom: '办', topStrokes: 6, bottomStrokes: 16 },
  '卢': { outer: '卜', inner: '田', outerStrokes: 2, innerStrokes: 14 },
  '蒋': { top: '艹', bottom: '将', topStrokes: 6, bottomStrokes: 11 },
  '蔡': { top: '艹', bottom: '祭', topStrokes: 6, bottomStrokes: 11 },
  '贾': { top: '西', bottom: '贝', topStrokes: 6, bottomStrokes: 7 },
  '丁': { outer: '一', inner: '亅', outerStrokes: 1, innerStrokes: 1 },
  '魏': { left: '委', right: '鬼', leftStrokes: 8, rightStrokes: 10 },
  '薛': { top: '艹', bottom: '辥', topStrokes: 6, bottomStrokes: 13 },
  '叶': { left: '口', right: '十', leftStrokes: 3, rightStrokes: 12 },
  '阎': { outer: '门', inner: '舀', outerStrokes: 8, innerStrokes: 8 },
  '余': { top: '人', bottom: '禾', topStrokes: 2, bottomStrokes: 5 },
  '潘': { left: '氵', right: '番', leftStrokes: 3, rightStrokes: 12 },
  '杜': { left: '木', right: '土', leftStrokes: 4, rightStrokes: 3 },
  '戴': { outer: '土', inner: '异', outerStrokes: 3, innerStrokes: 15 },
  '夏': { top: '一', bottom: '夂', topStrokes: 1, bottomStrokes: 9 },
  '钟': { left: '钅', right: '中', leftStrokes: 8, rightStrokes: 9 },
  '汪': { left: '氵', right: '王', leftStrokes: 3, rightStrokes: 4 },
  '田': { outer: '田', inner: '', outerStrokes: 5, innerStrokes: 0 },
  '任': { left: '亻', right: '壬', leftStrokes: 2, rightStrokes: 4 },
  '姜': { top: '羊', bottom: '女', topStrokes: 6, bottomStrokes: 3 },
  '范': { top: '艹', bottom: '氾', topStrokes: 6, bottomStrokes: 9 },
  '方': { outer: '方', inner: '', outerStrokes: 4, innerStrokes: 0 },
  '石': { outer: '石', inner: '', outerStrokes: 5, innerStrokes: 0 },
  '姚': { left: '女', right: '兆', leftStrokes: 3, rightStrokes: 6 },
  '谭': { left: '讠', right: '覃', leftStrokes: 7, rightStrokes: 12 },
  '廖': { outer: '广', inner: '翏', outerStrokes: 3, innerStrokes: 11 },
  '邹': { left: '刍', right: '阝', leftStrokes: 5, rightStrokes: 7 },
  '熊': { top: '能', bottom: '灬', topStrokes: 10, bottomStrokes: 4 },
  '金': { outer: '金', inner: '', outerStrokes: 8, innerStrokes: 0 },
  '陆': { left: '阝', right: '坴', leftStrokes: 8, rightStrokes: 8 },
  '郝': { left: '赤', right: '阝', leftStrokes: 7, rightStrokes: 7 },
  '孔': { left: '子', right: '乚', leftStrokes: 3, rightStrokes: 1 },
  '白': { outer: '白', inner: '', outerStrokes: 5, innerStrokes: 0 },
  '崔': { top: '山', bottom: '隹', topStrokes: 3, bottomStrokes: 8 },
  '康': { outer: '广', inner: '隶', outerStrokes: 3, innerStrokes: 8 },
  '毛': { outer: '毛', inner: '', outerStrokes: 4, innerStrokes: 0 },
  '邱': { left: '丘', right: '阝', leftStrokes: 5, rightStrokes: 7 },
  '秦': { top: '春', bottom: '禾', topStrokes: 5, bottomStrokes: 5 },
  '江': { left: '氵', right: '工', leftStrokes: 3, rightStrokes: 3 },
  '史': { outer: '史', inner: '', outerStrokes: 5, innerStrokes: 0 },
  '顾': { left: '雇', right: '页', leftStrokes: 8, rightStrokes: 9 },
  '侯': { left: '亻', right: '侯', leftStrokes: 2, rightStrokes: 7 },
  '邵': { left: '召', right: '阝', leftStrokes: 5, rightStrokes: 7 },
  '孟': { top: '子', bottom: '皿', topStrokes: 3, bottomStrokes: 5 },
  '龙': { outer: '龙', inner: '', outerStrokes: 16, innerStrokes: 0 },
  '万': { outer: '一', inner: '乙', outerStrokes: 1, innerStrokes: 14 },
  '段': { left: '殳', right: '段', leftStrokes: 4, rightStrokes: 5 },
  '雷': { top: '雨', bottom: '田', topStrokes: 8, bottomStrokes: 5 },
  '钱': { left: '钅', right: '戋', leftStrokes: 8, rightStrokes: 8 },
  '汤': { left: '氵', right: '昜', leftStrokes: 3, rightStrokes: 9 },
  '尹': { outer: '尸', inner: '丿', outerStrokes: 3, innerStrokes: 1 },
  '黎': { top: '利', bottom: '黍', topStrokes: 7, bottomStrokes: 8 },
  '易': { top: '日', bottom: '勿', topStrokes: 4, bottomStrokes: 4 },
  '常': { top: '尚', bottom: '巾', topStrokes: 8, bottomStrokes: 3 },
  '武': { outer: '止', inner: '弋', outerStrokes: 4, innerStrokes: 4 },
  '乔': { top: '夭', bottom: '高', topStrokes: 4, bottomStrokes: 8 },
  '贺': { top: '加', bottom: '贝', topStrokes: 5, bottomStrokes: 7 },
  '赖': { left: '束', right: '负', leftStrokes: 7, rightStrokes: 9 },
  '龚': { top: '龙', bottom: '共', topStrokes: 16, bottomStrokes: 6 },
  '文': { outer: '文', inner: '', outerStrokes: 4, innerStrokes: 0 }
}

const STROKE_COUNT = {
  '一': 1, '二': 2, '三': 3, '四': 5, '五': 4, '六': 4, '七': 2, '八': 2, '九': 2, '十': 1,
  '百': 6, '千': 3, '万': 15,
  '乾': 11, '坤': 8, '坎': 7, '离': 19, '震': 15, '艮': 6, '巽': 12, '兑': 7,
  '金': 8, '木': 4, '水': 4, '火': 4, '土': 3,
  '风': 9, '雷': 13, '山': 3, '泽': 17, '天': 4, '地': 6,
  '东': 8, '南': 9, '西': 6, '北': 5, '中': 4,
  '青': 8, '红': 9, '黄': 12, '白': 5, '黑': 12, '绿': 14, '蓝': 20, '紫': 11,
  '求': 7, '财': 10, '婚': 11, '姻': 10, '感': 13, '情': 12, '事': 8, '业': 13,
  '考': 6, '试': 13, '学': 16, '习': 11, '工': 3, '作': 7, '健': 11, '康': 11,
  '病': 10, '疾': 10, '出': 5, '行': 6, '旅': 10, '游': 13, '失': 5, '物': 8,
  '找': 8, '寻': 12, '诉': 12, '讼': 12, '官': 8, '司': 5, '房': 8, '屋': 9,
  '运': 16, '势': 13, '吉': 6, '凶': 6, '平': 5, '梅': 11, '花': 10, '数': 15,
  '奇': 8, '门': 8, '遁': 16, '甲': 5,
  '甲': 5, '乙': 1, '丙': 5, '丁': 2, '戊': 5, '己': 3, '庚': 8, '辛': 7, '壬': 4, '癸': 9,
  '子': 3, '丑': 4, '寅': 11, '卯': 5, '辰': 7, '巳': 3, '午': 4, '未': 5, '申': 5, '酉': 7, '戌': 6, '亥': 6,
  '人': 2, '大': 3, '小': 3, '老': 6, '少': 4, '男': 7, '女': 3, '父': 4, '母': 5, '兄': 5, '弟': 7, '姐': 8, '妹': 8,
  '儿': 8, '子': 3, '夫': 4, '妻': 8, '君': 7, '臣': 6, '长': 8, '中': 4, '幼': 5,
  '日': 4, '月': 4, '星': 9, '辰': 7, '云': 12, '雨': 8, '雪': 11, '霜': 17, '露': 20,
  '山': 3, '河': 9, '海': 11, '江': 7, '湖': 13, '川': 3, '石': 5, '田': 5, '土': 3,
  '年': 6, '月': 4, '日': 4, '时': 10, '刻': 8, '春': 9, '夏': 10, '秋': 9, '冬': 5,
  '生': 5, '死': 6, '老': 6, '病': 10, '喜': 12, '怒': 9, '哀': 9, '乐': 15,
  '吉': 6, '凶': 6, '祸': 14, '福': 14, '祥': 11, '瑞': 14, '利': 7, '害': 10,
  '是': 9, '非': 8, '有': 6, '无': 12, '成': 7, '败': 11, '得': 11, '失': 5,
  '进': 15, '退': 13, '动': 11, '静': 16, '来': 8, '往': 8, '上': 3, '下': 3,
  '左': 5, '右': 5, '前': 9, '后': 9, '内': 4, '外': 5, '始': 8, '终': 11,
  '心': 4, '意': 13, '志': 7, '思': 9, '想': 13, '德': 15, '仁': 4, '义': 13, '礼': 18, '智': 12, '信': 9,
  '文': 4, '武': 8, '道': 16, '德': 15, '经': 13, '书': 10, '易': 8, '卦': 8, '爻': 4, '象': 12,
  '好': 6, '明': 8, '林': 8, '森': 12, '李': 7, '张': 11, '王': 4, '刘': 15, '陈': 16, '杨': 13,
  '赵': 14, '黄': 12, '周': 8, '吴': 7, '徐': 10, '孙': 10, '胡': 11, '朱': 6, '高': 10, '何': 7,
  '郭': 15, '马': 10, '罗': 20, '梁': 11, '宋': 7, '郑': 19, '谢': 17, '韩': 17, '唐': 10, '冯': 12,
  '于': 3, '董': 15, '萧': 18, '程': 12, '曹': 11, '袁': 10, '邓': 9, '许': 11, '傅': 12, '沈': 8,
  '曾': 12, '彭': 12, '吕': 7, '苏': 22, '卢': 16, '蒋': 17, '蔡': 17, '贾': 13, '丁': 2, '魏': 18,
  '薛': 19, '叶': 15, '阎': 16, '余': 7, '潘': 16, '杜': 7, '戴': 18, '夏': 10, '钟': 20, '汪': 8,
  '田': 5, '任': 6, '姜': 9, '范': 11, '方': 4, '石': 5, '姚': 9, '谭': 19, '廖': 14, '邹': 12,
  '熊': 14, '金': 8, '陆': 16, '郝': 14, '孔': 4, '白': 5, '崔': 11, '康': 11, '毛': 4, '邱': 12,
  '秦': 10, '江': 7, '史': 5, '顾': 21, '侯': 9, '邵': 12, '孟': 8, '龙': 16, '万': 15, '段': 9,
  '雷': 13, '钱': 16, '汤': 13, '尹': 4, '黎': 15, '易': 8, '常': 11, '武': 8, '乔': 12, '贺': 12,
  '赖': 16, '龚': 22, '文': 4
}

const PINGZE_SHENGDIAO = {
  '一': 1, '二': 4, '三': 1, '四': 4, '五': 3, '六': 4, '七': 4, '八': 4, '九': 3, '十': 4,
  '乾': 2, '坤': 1, '坎': 3, '离': 2, '震': 4, '艮': 4, '巽': 4, '兑': 4,
  '金': 1, '木': 4, '水': 3, '火': 3, '土': 3,
  '风': 1, '雷': 2, '山': 1, '泽': 4, '天': 1, '地': 4,
  '东': 1, '南': 2, '西': 1, '北': 3, '中': 1,
  '青': 1, '红': 2, '黄': 2, '白': 4, '黑': 4, '绿': 4, '蓝': 2, '紫': 3,
  '求': 2, '财': 2, '婚': 1, '姻': 1, '感': 3, '情': 2, '事': 4, '业': 4,
  '考': 3, '试': 4, '学': 4, '习': 2, '工': 1, '作': 4, '健': 4, '康': 1,
  '病': 4, '疾': 2, '出': 4, '行': 2, '旅': 3, '游': 2, '失': 4, '物': 4,
  '找': 3, '寻': 2, '诉': 4, '讼': 4, '官': 1, '司': 1, '房': 2, '屋': 1,
  '运': 4, '势': 4, '吉': 2, '凶': 1, '平': 2, '梅': 2, '花': 1, '数': 4,
  '奇': 2, '门': 2, '遁': 4, '甲': 3,
  '甲': 3, '乙': 4, '丙': 3, '丁': 1, '戊': 4, '己': 3, '庚': 1, '辛': 1, '壬': 2, '癸': 3,
  '子': 3, '丑': 3, '寅': 2, '卯': 3, '辰': 2, '巳': 4, '午': 3, '未': 4, '申': 1, '酉': 3, '戌': 1, '亥': 4,
  '人': 2, '大': 4, '小': 3, '老': 3, '少': 4, '男': 2, '女': 3, '父': 4, '母': 3,
  '兄': 1, '弟': 4, '姐': 3, '妹': 4, '儿': 2, '夫': 1, '妻': 1, '君': 1, '臣': 2,
  '长': 2, '中': 1, '幼': 4,
  '日': 4, '月': 4, '星': 1, '云': 2, '雨': 3, '雪': 3, '山': 1, '石': 2, '田': 2,
  '年': 2, '时': 2, '刻': 4, '春': 1, '夏': 4, '秋': 1, '冬': 1,
  '生': 1, '死': 3, '喜': 3, '怒': 4, '哀': 1, '乐': 4,
  '吉': 2, '凶': 1, '祸': 4, '福': 2, '利': 4, '害': 4,
  '是': 4, '非': 1, '有': 3, '无': 2, '成': 2, '败': 4, '得': 2, '失': 1,
  '进': 4, '退': 4, '动': 4, '静': 4, '来': 2, '往': 3, '上': 4, '下': 4,
  '左': 3, '右': 4, '前': 2, '后': 4, '内': 4, '外': 4, '始': 3, '终': 1,
  '心': 1, '意': 4, '志': 4, '思': 1, '想': 3, '德': 2, '仁': 2, '义': 4, '礼': 3, '智': 4, '信': 4,
  '文': 2, '武': 3, '道': 4, '经': 1, '书': 1, '易': 4, '卦': 4, '爻': 2, '象': 4,
  '好': 3, '明': 2, '林': 2, '李': 3, '张': 1, '王': 2, '刘': 2, '陈': 2, '杨': 2, '黄': 2,
  '周': 1, '吴': 2, '徐': 2, '孙': 1, '胡': 2, '朱': 1, '高': 1, '何': 2, '郭': 1, '马': 3,
  '罗': 2, '梁': 2, '宋': 4, '郑': 4, '谢': 4, '韩': 2, '唐': 2, '冯': 2, '于': 2, '董': 3,
  '萧': 1, '程': 2, '曹': 2, '袁': 2, '邓': 4, '许': 3, '傅': 4, '沈': 3, '曾': 1, '彭': 2,
  '吕': 3, '苏': 1, '卢': 2, '蒋': 3, '蔡': 4, '贾': 3, '丁': 1, '魏': 4, '薛': 1, '叶': 4,
  '阎': 2, '余': 2, '潘': 1, '杜': 4, '戴': 4, '夏': 4, '钟': 1, '汪': 1, '任': 4, '姜': 1,
  '范': 4, '方': 1, '姚': 2, '谭': 2, '廖': 4, '邹': 1, '熊': 2, '陆': 4, '郝': 3, '孔': 3,
  '白': 2, '崔': 1, '康': 1, '毛': 2, '邱': 1, '秦': 2, '江': 1, '史': 3, '顾': 4, '侯': 2,
  '邵': 4, '孟': 4, '龙': 2, '万': 4, '段': 4, '雷': 2, '钱': 2, '汤': 1, '尹': 3, '黎': 2,
  '常': 2, '乔': 2, '贺': 4, '赖': 4, '龚': 1
}

function getStrokeCount(char) {
  if (STROKE_COUNT[char]) {
    return STROKE_COUNT[char]
  }
  const code = char.charCodeAt(0)
  if (code >= 0x4E00 && code <= 0x9FFF) {
    return Math.max(1, (code % 12) + 1)
  }
  return code % 8 || 8
}

function getTotalStrokes(text) {
  let total = 0
  for (let i = 0; i < text.length; i++) {
    total += getStrokeCount(text[i])
  }
  return total
}

function splitCharStrokes(char) {
  const totalStrokes = getStrokeCount(char)
  if (CHAR_SPLIT_DICT[char]) {
    const info = CHAR_SPLIT_DICT[char]
    if (info.left !== undefined) {
      return { upperStrokes: info.leftStrokes, lowerStrokes: info.rightStrokes, totalStrokes, splitMethod: '左右结构' }
    }
    if (info.top !== undefined) {
      return { upperStrokes: info.topStrokes, lowerStrokes: info.bottomStrokes, totalStrokes, splitMethod: '上下结构' }
    }
    if (info.outer !== undefined) {
      return { upperStrokes: info.outerStrokes, lowerStrokes: info.innerStrokes, totalStrokes, splitMethod: '内外结构' }
    }
  }
  const radicalStrokes = {
    '氵': 3, '冫': 2, '讠': 2, '亻': 2, '彳': 3, '扌': 3, '艹': 6, '宀': 3, '冖': 2,
    '心': 4, '忄': 4, '火': 4, '灬': 4, '木': 4, '禾': 5, '金': 8, '钅': 8, '土': 3, '王': 4,
    '日': 4, '月': 4, '目': 5, '口': 3, '女': 3, '子': 3, '马': 10, '鸟': 11, '鱼': 11, '虫': 6,
    '石': 5, '山': 3, '田': 5, '疒': 5, '礻': 5, '衤': 6, '纟': 6, '糹': 6, '车': 7, '贝': 7,
    '頁': 9, '門': 8, '雨': 8, '革': 9, '韦': 9, '馬': 10
  }
  for (const radical in radicalStrokes) {
    if (char.indexOf(radical) === 0) {
      const radStrokes = radicalStrokes[radical]
      return { upperStrokes: radStrokes, lowerStrokes: totalStrokes - radStrokes, totalStrokes, splitMethod: '偏旁部首' }
    }
  }
  return { upperStrokes: Math.ceil(totalStrokes / 2), lowerStrokes: Math.floor(totalStrokes / 2), totalStrokes, splitMethod: '均分估算' }
}

function getPingze(char) {
  return PINGZE_SHENGDIAO[char] || 2
}

function trigramToNumber(trigramKey) {
  const numMap = { qian: 1, dui: 2, li: 3, zhen: 4, xun: 5, kan: 6, gen: 7, kun: 8 }
  return numMap[trigramKey] || 1
}

/**
 * 五行生克关系判断
 * 依据《梅花易数·五行篇》
 * 从A的视角判断A与B的关系
 */
function wuxingRelation(a, b) {
  const sheng = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' }
  const ke = { '金': '木', '木': '土', '土': '水', '水': '火', '火': '金' }
  if (a === b) return '比和'
  if (sheng[a] === b) return '我生'
  if (ke[a] === b) return '我克'
  if (sheng[b] === a) return '生我'
  if (ke[b] === a) return '克我'
  return '比和'
}

/**
 * 卦气旺衰计算
 * 依据《渊海子平·论旺相休囚死》
 * 辰戌丑未四季月皆旺土：
 * 1-2月木旺，3月土旺(辰)，4-5月火旺，6月土旺(未)，
 * 7-8月金旺，9月土旺(戌)，10-11月水旺，12月土旺(丑)
 * 当令=旺，令生=相，生令=休，克令=囚，令克=死
 */
function calculateWangshuai(wuxing, lunarMonth) {
  const monthWuxing = {
    1: '木', 2: '木',
    3: '土',
    4: '火', 5: '火',
    6: '土',
    7: '金', 8: '金',
    9: '土',
    10: '水', 11: '水',
    12: '土'
  }
  const ling = monthWuxing[lunarMonth] || '木'
  const sheng = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' }
  const ke = { '金': '木', '木': '土', '土': '水', '水': '火', '火': '金' }
  
  let wangshuai, desc, weight
  if (wuxing === ling) {
    wangshuai = '旺'
    desc = '当令者旺'
    weight = 1.0
  } else if (sheng[ling] === wuxing) {
    wangshuai = '相'
    desc = '令生者相'
    weight = 0.8
  } else if (sheng[wuxing] === ling) {
    wangshuai = '休'
    desc = '生令者休'
    weight = 0.6
  } else if (ke[wuxing] === ling) {
    wangshuai = '囚'
    desc = '克令者囚'
    weight = 0.4
  } else if (ke[ling] === wuxing) {
    wangshuai = '死'
    desc = '令克者死'
    weight = 0.2
  } else {
    wangshuai = '休'
    desc = '平和'
    weight = 0.6
  }
  return { wangshuai, desc, weight }
}

/**
 * 体党用党5经卦独立计数法
 * 依据体党用党计数范围研究终审报告：
 * 5个经卦：体卦、用卦、体互、用互、变用
 * 体卦本身为体党基础1，其余4卦分别判断
 */
function calculateTiYongDang(tiGua, yongGua, tiHu, yongHu, bianYong) {
  const sheng = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' }
  const tiWuxing = EIGHT_TRIGRAMS[tiGua].wuxing
  
  let tiDang = 1
  let yongDang = 0
  const tiDangList = [tiGua]
  const yongDangList = []
  
  const others = [yongGua, tiHu, yongHu, bianYong]
  for (const t of others) {
    const tw = EIGHT_TRIGRAMS[t].wuxing
    if (tw === tiWuxing) {
      tiDang++
      tiDangList.push(t)
    } else if (sheng[tw] === tiWuxing) {
      tiDang++
      tiDangList.push(t)
    } else if (sheng[tiWuxing] === tw) {
      yongDang++
      yongDangList.push(t)
    } else if (EIGHT_TRIGRAMS[tiGua].wuxing === '金' && tw === '木') {
      tiDang++
      tiDangList.push(t)
    } else if (EIGHT_TRIGRAMS[tiGua].wuxing === '木' && tw === '土') {
      tiDang++
      tiDangList.push(t)
    } else if (EIGHT_TRIGRAMS[tiGua].wuxing === '土' && tw === '水') {
      tiDang++
      tiDangList.push(t)
    } else if (EIGHT_TRIGRAMS[tiGua].wuxing === '水' && tw === '火') {
      tiDang++
      tiDangList.push(t)
    } else if (EIGHT_TRIGRAMS[tiGua].wuxing === '火' && tw === '金') {
      tiDang++
      tiDangList.push(t)
    } else {
      yongDang++
      yongDangList.push(t)
    }
  }
  
  return {
    tiDang,
    yongDang,
    tiDangList,
    yongDangList,
    summary: `体党${tiDang}个（${tiDangList.map(k => TRIGRAM_NAMES[k]).join('、')}），用党${yongDang}个（${yongDangList.map(k => TRIGRAM_NAMES[k]).join('、')}）`
  }
}

/**
 * 应期计算
 * 依据《梅花易数·先天后天论》
 * 先天卦以体卦数为应期日数，后天卦以成卦数乘姿态系数、旺衰系数、时间尺度计算
 */
function calculateYingqi(tiWuxing, tiTrigram, tiShu, yongShu, shichenShu, isXiantian, posture, timeScale, wangshuai) {
  const wuxingTiangan = { '金': '庚辛', '水': '壬癸', '火': '丙丁', '木': '甲乙', '土': '戊己' }
  const wuxingDizhi = { '金': '申酉', '水': '亥子', '火': '巳午', '木': '寅卯', '土': '辰戌丑未' }
  const fangweiDizhi = {
    'qian': '戌亥', 'dui': '酉', 'li': '午', 'zhen': '卯',
    'xun': '辰巳', 'kan': '子', 'gen': '丑寅', 'kun': '未申'
  }
  
  // 兼容wangshuai传入对象或字符串
  const wsStr = (typeof wangshuai === 'object' && wangshuai !== null) ? wangshuai.wangshuai : wangshuai
  
  if (isXiantian) {
    let speedNote = '旺相快速，休囚迟缓'
    if (wsStr === '旺' || wsStr === '相') {
      speedNote = '体卦旺相，应期较快，取近期旺相日时'
    } else if (wsStr === '休' || wsStr === '囚') {
      speedNote = '体卦休囚，应期较迟，待生旺之时'
    } else if (wsStr === '死') {
      speedNote = '体卦处死地，应期迟缓或事难成'
    }
    return {
      type: '先天卦应期',
      tiangan: wuxingTiangan[tiWuxing] || '',
      wuxingDizhi: wuxingDizhi[tiWuxing] || '',
      fangweiDizhi: fangweiDizhi[tiTrigram] || '',
      days: tiShu,
      method: '先天卦应期：体卦卦气法',
      description: `体卦属${tiWuxing}，应${wuxingTiangan[tiWuxing] || ''}日、${wuxingDizhi[tiWuxing] || ''}日，参用方位地支${fangweiDizhi[tiTrigram] || ''}。${speedNote}。若占旦夕之事以卦数推时刻，长远之占以日为月、以月为年。`,
      speedNote
    }
  } else {
    const chengGuaShu = tiShu + yongShu + shichenShu
    const postureCoef = { '走': 0.3, '行': 0.5, '立': 1.0, '坐': 2.0, '卧': 3.0 }
    const pCoef = postureCoef[posture] || 1.0
    let wangshuaiCoef = 1.0
    let wNote = ''
    if (wsStr === '旺' || wsStr === '相') {
      wangshuaiCoef = 0.7
      wNote = '体卦旺相加速(×0.7)'
    } else if (wsStr === '休' || wsStr === '囚') {
      wangshuaiCoef = 1.5
      wNote = '体卦休囚延迟(×1.5)'
    } else if (wsStr === '死') {
      wangshuaiCoef = 2.0
      wNote = '体卦处死地大延迟(×2.0)'
    } else {
      wNote = '旺衰平和'
    }
    const tsMultiplier = { '近期': 1, '中期': 10, '长远': 30 }
    const tsUnit = { '近期': '日', '中期': '旬', '长远': '月' }
    const tsMul = tsMultiplier[timeScale] || 1
    const unit = tsUnit[timeScale] || '日'
    const days = Math.round(chengGuaShu * pCoef * wangshuaiCoef * tsMul * 10) / 10
    return {
      type: '后天卦应期',
      method: '后天卦应期：卦数加时数法',
      chengGuaShu,
      postureCoef: pCoef,
      postureDesc: `姿态系数：${posture}(${pCoef})`,
      wangshuaiCoef,
      wangshuaiNote: wNote,
      timeScale: timeScale,
      timeScaleMultiplier: tsMul,
      scaleUnit: unit,
      days,
      tiangan: wuxingTiangan[tiWuxing] || '',
      wuxingDizhi: wuxingDizhi[tiWuxing] || '',
      fangweiDizhi: fangweiDizhi[tiTrigram] || '',
      description: `成卦之数=上卦${tiShu}+下卦${yongShu}+时辰${shichenShu}=${chengGuaShu}；姿态系数${posture}(${pCoef})；${wNote}；${timeScale}以${unit}计。预计${days}${unit}内应事。参用${wuxingTiangan[tiWuxing] || ''}${wuxingDizhi[tiWuxing] || ''}${fangweiDizhi[tiTrigram] || ''}日。`,
      formula: `(${tiShu}+${yongShu}+${shichenShu})×${pCoef}×${wangshuaiCoef}×${tsMul}=${days}${unit}`
    }
  }
}

function getShichenNumber(hour) {
  return Math.floor((hour + 1) / 2) % 12 + 1
}

function getHourGanzhi(dayGan, shichenIndex) {
  const tiangan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const dizhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  const startGanMap = {
    '甲': 0, '己': 0,
    '乙': 2, '庚': 2,
    '丙': 4, '辛': 4,
    '丁': 6, '壬': 6,
    '戊': 8, '癸': 8
  }
  const startGan = startGanMap[dayGan] || 0
  const ganIndex = (startGan + shichenIndex) % 10
  return tiangan[ganIndex] + dizhi[shichenIndex]
}

function getZhiNumber(zhi) {
  const zhiNum = { '子': 1, '丑': 2, '寅': 3, '卯': 4, '辰': 5, '巳': 6, '午': 7, '未': 8, '申': 9, '酉': 10, '戌': 11, '亥': 12 }
  return zhiNum[zhi] || 1
}

/**
 * 年月日时起卦（时间起卦）
 * 观梅占验证：辰年5+12月+17日=34→兑上，+9申=43→离下，43%6=1初爻动→泽火革
 */
function qiguaByTime(date) {
  const d = date || new Date()
  let year = d.getFullYear()
  let month = d.getMonth() + 1
  let day = d.getDate()
  let hour = d.getHours()
  
  if (hour >= 23) {
    const nextDay = new Date(d)
    nextDay.setDate(nextDay.getDate() + 1)
    year = nextDay.getFullYear()
    month = nextDay.getMonth() + 1
    day = nextDay.getDate()
  }
  
  const solar = Solar.fromYmdHms(year, month, day, hour, d.getMinutes(), d.getSeconds())
  const lunar = solar.getLunar()
  const lunarYear = lunar.getYearInGanZhi()
  const lunarMonth = lunar.getMonth()
  const lunarDay = lunar.getDay()
  const yearZhi = lunarYear.charAt(1)
  const yearZhiNum = getZhiNumber(yearZhi)
  const hourZhiNum = getShichenNumber(hour)
  
  const upperNum = (yearZhiNum + lunarMonth + lunarDay) % 8 || 8
  const lowerNum = (yearZhiNum + lunarMonth + lunarDay + hourZhiNum) % 8 || 8
  const dongYao = (yearZhiNum + lunarMonth + lunarDay + hourZhiNum) % 6 || 6
  
  const upperTrigram = TRIGRAM_BY_NUMBER[upperNum]
  const lowerTrigram = TRIGRAM_BY_NUMBER[lowerNum]
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '年月日时起卦',
    input: { year, month, day, hour, lunarYear, lunarMonth, lunarDay, yearZhi, hourZhiNum },
    qiguaInfo: `年支${yearZhi}(${yearZhiNum})+月${lunarMonth}+日${lunarDay}=${yearZhiNum + lunarMonth + lunarDay}÷8余${upperNum}为上卦${TRIGRAM_NAMES[upperTrigram]}；加时${hourZhiNum}=${yearZhiNum + lunarMonth + lunarDay + hourZhiNum}÷8余${lowerNum}为下卦${TRIGRAM_NAMES[lowerTrigram]}；总数${yearZhiNum + lunarMonth + lunarDay + hourZhiNum}÷6余${dongYao}为动爻`,
    isXiantian: false,
    time: { year, month, day, hour },
    lunarInfo: { lunarYear, lunarMonth, lunarDay }
  })
}

/**
 * 数字起卦
 * 一数为上卦，加时辰数为下卦和动爻；二数以上卦下卦，和数为动爻
 */
function qiguaByNumber(num1, num2) {
  const now = new Date()
  const zhiNum = getShichenNumber(now.getHours())
  let upperNum, lowerNum, dongYao, desc
  
  if (num2 === null || num2 === undefined) {
    upperNum = num1 % 8 || 8
    lowerNum = (num1 + zhiNum) % 8 || 8
    dongYao = (num1 + zhiNum) % 6 || 6
    desc = `单数${num1}起卦：${num1}÷8余${upperNum}为上卦，加时辰${zhiNum}=${num1+zhiNum}÷8余${lowerNum}为下卦，÷6余${dongYao}动爻`
  } else {
    upperNum = num1 % 8 || 8
    lowerNum = num2 % 8 || 8
    dongYao = (num1 + num2) % 6 || 6
    desc = `双数${num1},${num2}起卦：上卦${num1}÷8余${upperNum}，下卦${num2}÷8余${lowerNum}，和${num1+num2}÷6余${dongYao}动爻`
  }
  
  const upperTrigram = TRIGRAM_BY_NUMBER[upperNum]
  const lowerTrigram = TRIGRAM_BY_NUMBER[lowerNum]
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '数字起卦',
    input: { num1, num2 },
    qiguaInfo: desc,
    isXiantian: false
  })
}

/**
 * 字起卦
 * 一字占：拆分笔画为上下卦，总笔画为动爻（不加时辰）
 * 二字占：首字上卦，次字下卦，和为动爻（不加时辰）
 * 三字占：首字上卦，后二字下卦，总笔画动爻
 * 四至十字：平仄声调法，不数画
 * 十一字以上：字数起卦，不数笔画
 */
function qiguaByText(text) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return null
  }
  text = text.trim()
  const len = text.length
  let upperTrigram, lowerTrigram, dongYao, qiguaInfo, splitInfo = {}
  
  if (len === 1) {
    const split = splitCharStrokes(text[0])
    upperTrigram = TRIGRAM_BY_NUMBER[split.upperStrokes % 8 || 8]
    lowerTrigram = TRIGRAM_BY_NUMBER[split.lowerStrokes % 8 || 8]
    dongYao = split.totalStrokes % 6 || 6
    qiguaInfo = `一字占「${text}」：${split.splitMethod}，上${split.upperStrokes}画→${TRIGRAM_NAMES[upperTrigram]}，下${split.lowerStrokes}画→${TRIGRAM_NAMES[lowerTrigram]}，总${split.totalStrokes}画÷6余${dongYao}动爻（不加时辰）`
    splitInfo = split
  } else if (len === 2) {
    const s1 = getStrokeCount(text[0])
    const s2 = getStrokeCount(text[1])
    upperTrigram = TRIGRAM_BY_NUMBER[s1 % 8 || 8]
    lowerTrigram = TRIGRAM_BY_NUMBER[s2 % 8 || 8]
    dongYao = (s1 + s2) % 6 || 6
    qiguaInfo = `二字占「${text}」：首字「${text[0]}」${s1}画→${TRIGRAM_NAMES[upperTrigram]}，次字「${text[1]}」${s2}画→${TRIGRAM_NAMES[lowerTrigram]}，和${s1+s2}÷6余${dongYao}动爻（不加时辰）`
    splitInfo = { s1, s2 }
  } else if (len === 3) {
    const s1 = getStrokeCount(text[0])
    const s2 = getStrokeCount(text[1])
    const s3 = getStrokeCount(text[2])
    upperTrigram = TRIGRAM_BY_NUMBER[s1 % 8 || 8]
    lowerTrigram = TRIGRAM_BY_NUMBER[(s2 + s3) % 8 || 8]
    dongYao = (s1 + s2 + s3) % 6 || 6
    qiguaInfo = `三字占「${text}」：首字「${text[0]}」${s1}画→${TRIGRAM_NAMES[upperTrigram]}，后二字${s2}+${s3}=${s2+s3}画→${TRIGRAM_NAMES[lowerTrigram]}，总${s1+s2+s3}÷6余${dongYao}动爻（上少下多）`
    splitInfo = { s1, s2, s3 }
  } else if (len >= 4 && len <= 10) {
    const half = Math.floor(len / 2)
    let upperSum = 0, lowerSum = 0
    for (let i = 0; i < half; i++) {
      upperSum += getPingze(text[i])
    }
    for (let i = half; i < len; i++) {
      lowerSum += getPingze(text[i])
    }
    upperTrigram = TRIGRAM_BY_NUMBER[upperSum % 8 || 8]
    lowerTrigram = TRIGRAM_BY_NUMBER[lowerSum % 8 || 8]
    dongYao = (upperSum + lowerSum) % 6 || 6
    qiguaInfo = `${len}字占「${text}」：平仄声调法，前${half}字平入和${upperSum}→${TRIGRAM_NAMES[upperTrigram]}，后${len-half}字平入和${lowerSum}→${TRIGRAM_NAMES[lowerTrigram]}，总${upperSum+lowerSum}÷6余${dongYao}动爻（不数画）`
    splitInfo = { upperSum, lowerSum, half }
  } else {
    const upperHalf = Math.floor(len / 2)
    const lowerHalf = len - upperHalf
    upperTrigram = TRIGRAM_BY_NUMBER[upperHalf % 8 || 8]
    lowerTrigram = TRIGRAM_BY_NUMBER[lowerHalf % 8 || 8]
    dongYao = len % 6 || 6
    qiguaInfo = `多字占（${len}字）「${text.substring(0,10)}${len>10?'...':''}」：止用字数，上半${upperHalf}字→${TRIGRAM_NAMES[upperTrigram]}，下半${lowerHalf}字→${TRIGRAM_NAMES[lowerTrigram]}，总字数${len}÷6余${dongYao}动爻（不数笔画）`
    splitInfo = { upperHalf, lowerHalf }
  }
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '字起卦',
    input: { text },
    splitInfo,
    qiguaInfo,
    isXiantian: true
  })
}

/**
 * 尺寸起卦/丈尺占
 * 依据《梅花易数·尺寸占》
 * 尺寸占：尺数上卦，寸数下卦，加时辰动爻
 * 丈尺占：丈数上卦，尺数下卦，和数动爻（不加时辰）
 */
function qiguaByLength(chi, cun, isZhangChi) {
  const now = new Date()
  const zhiNum = getShichenNumber(now.getHours())
  let upperNum, lowerNum, dongYao, desc
  
  if (isZhangChi) {
    const zhang = chi
    upperNum = zhang % 8 || 8
    lowerNum = cun % 8 || 8
    dongYao = (zhang + cun) % 6 || 6
    desc = `丈尺占：丈${zhang}→${TRIGRAM_NAMES[TRIGRAM_BY_NUMBER[upperNum]]}，尺${cun}→${TRIGRAM_NAMES[TRIGRAM_BY_NUMBER[lowerNum]]}，和${zhang+cun}÷6余${dongYao}动爻（不加时辰）`
  } else {
    upperNum = chi % 8 || 8
    lowerNum = cun % 8 || 8
    dongYao = (chi + cun + zhiNum) % 6 || 6
    desc = `尺寸占：尺${chi}→${TRIGRAM_NAMES[TRIGRAM_BY_NUMBER[upperNum]]}，寸${cun}→${TRIGRAM_NAMES[TRIGRAM_BY_NUMBER[lowerNum]]}，加时${zhiNum}=${chi+cun+zhiNum}÷6余${dongYao}动爻`
  }
  
  const upperTrigram = TRIGRAM_BY_NUMBER[upperNum]
  const lowerTrigram = TRIGRAM_BY_NUMBER[lowerNum]
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: isZhangChi ? '丈尺占' : '尺寸占',
    input: { chi, cun, isZhangChi },
    qiguaInfo: desc,
    isXiantian: false
  })
}

/**
 * 声音/物数起卦
 * 依据《梅花易数·声音占》《物数占》
 * 物数/声数为上卦，加时辰数为下卦和动爻
 */
function qiguaBySound(count) {
  const now = new Date()
  const zhiNum = getShichenNumber(now.getHours())
  const upperNum = count % 8 || 8
  const lowerNum = (count + zhiNum) % 8 || 8
  const dongYao = (count + zhiNum) % 6 || 6
  const upperTrigram = TRIGRAM_BY_NUMBER[upperNum]
  const lowerTrigram = TRIGRAM_BY_NUMBER[lowerNum]
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '声音/物数起卦',
    input: { count },
    qiguaInfo: `声数/物数${count}→${TRIGRAM_NAMES[upperTrigram]}，加时辰${zhiNum}=${count+zhiNum}→${TRIGRAM_NAMES[lowerTrigram]}，÷6余${dongYao}动爻`,
    isXiantian: false
  })
}

function getColorTrigram(color) {
  const colorMap = {
    '青': 'zhen', '绿': 'zhen', '碧': 'zhen', '青色': 'zhen', '绿色': 'zhen', '碧色': 'zhen',
    '红': 'li', '紫': 'li', '赤': 'li', '橙': 'li', '红色': 'li', '紫色': 'li', '赤色': 'li', '橙色': 'li',
    '黄': 'kun', '棕': 'kun', '褐': 'kun', '咖啡': 'kun', '黄色': 'kun', '棕色': 'kun', '褐色': 'kun', '咖啡色': 'kun',
    '白': 'dui', '金': 'dui', '银': 'dui', '白色': 'dui', '金色': 'dui', '银色': 'dui',
    '黑': 'kan', '蓝': 'kan', '灰': 'kan', '黑色': 'kan', '蓝色': 'kan', '灰色': 'kan'
  }
  return colorMap[color] || 'li'
}

function getPositionTrigram(position) {
  const posMap = {
    '北': 'kan', '东北': 'gen', '东': 'zhen', '东南': 'xun',
    '南': 'li', '西南': 'kun', '西': 'dui', '西北': 'qian'
  }
  return posMap[position] || 'kan'
}

/**
 * 颜色起卦（后天端法）
 * 颜色为上卦，方位或时辰为下卦
 */
function qiguaByColor(color, positionOrHour, hour, posture) {
  posture = posture || '立'
  const now = new Date()
  const actualHour = hour || now.getHours()
  const zhiNum = getShichenNumber(actualHour)
  const upperTrigram = getColorTrigram(color)
  const upperNum = trigramToNumber(upperTrigram)
  let lowerTrigram, dongYao, isXiantian, desc
  
  const validPositions = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  if (validPositions.indexOf(positionOrHour) >= 0) {
    lowerTrigram = getPositionTrigram(positionOrHour)
    const lowerNum = trigramToNumber(lowerTrigram)
    dongYao = (upperNum + lowerNum + zhiNum) % 6 || 6
    isXiantian = false
    desc = `颜色起卦（后天端法）：「${color}」为上卦${TRIGRAM_NAMES[upperTrigram]}，方位「${positionOrHour}」为下卦${TRIGRAM_NAMES[lowerTrigram]}，加时辰${zhiNum}=${upperNum+lowerNum+zhiNum}÷6余${dongYao}动爻，姿态：${posture}`
  } else {
    const hourNum = typeof positionOrHour === 'number' ? positionOrHour : zhiNum
    const lowerNum = (upperNum + hourNum) % 8 || 8
    lowerTrigram = TRIGRAM_BY_NUMBER[lowerNum]
    dongYao = (upperNum + hourNum) % 6 || 6
    isXiantian = true
    desc = `颜色起卦（先天）：「${color}」为上卦${TRIGRAM_NAMES[upperTrigram]}，加时辰${hourNum}=${upperNum+hourNum}→下卦${TRIGRAM_NAMES[lowerTrigram]}，÷6余${dongYao}动爻，姿态：${posture}`
  }
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '颜色起卦',
    input: { color, positionOrHour, posture },
    qiguaInfo: desc,
    isXiantian,
    posture
  })
}

function getRenxiangTrigram(renxiang) {
  const renxiangMap = {
    '老人': 'qian', '老父': 'qian', '父': 'qian', '父亲': 'qian', '老翁': 'qian', '君': 'qian', '长者': 'qian',
    '老母': 'kun', '母': 'kun', '母亲': 'kun', '老妇': 'kun', '祖母': 'kun', '老太婆': 'kun',
    '长男': 'zhen', '长子': 'zhen', '大哥': 'zhen', '青年男子': 'zhen',
    '长女': 'xun', '大姊': 'xun', '大姐': 'xun', '中年妇女': 'xun',
    '中男': 'kan', '次子': 'kan', '二哥': 'kan', '中年男子': 'kan',
    '中女': 'li', '次女': 'li', '二姐': 'li', '中年女子': 'li',
    '少男': 'gen', '三子': 'gen', '小弟': 'gen', '少年男子': 'gen', '儿童': 'gen', '童子': 'gen',
    '少女': 'dui', '三女': 'dui', '小妹': 'dui', '年轻女子': 'dui', '女孩': 'dui'
  }
  return renxiangMap[renxiang] || null
}

/**
 * 方位起卦（后天端法）
 * 方位为下卦，人相为上卦；无人相则以方位为上卦加时辰
 */
function qiguaByPosition(position, wuxiangOrHour, hour, posture) {
  posture = posture || '立'
  const now = new Date()
  const actualHour = hour || now.getHours()
  const zhiNum = getShichenNumber(actualHour)
  const lowerTrigram = getPositionTrigram(position)
  const lowerNum = trigramToNumber(lowerTrigram)
  let upperTrigram, dongYao, isXiantian, desc
  
  const renxiangTrigram = getRenxiangTrigram(wuxiangOrHour)
  if (renxiangTrigram) {
    upperTrigram = renxiangTrigram
    const upperNum = trigramToNumber(upperTrigram)
    dongYao = (upperNum + lowerNum + zhiNum) % 6 || 6
    isXiantian = false
    desc = `方位起卦（后天端法）：人相「${wuxiangOrHour}」为上卦${TRIGRAM_NAMES[upperTrigram]}，方位「${position}」为下卦${TRIGRAM_NAMES[lowerTrigram]}，加时辰${zhiNum}=${upperNum+lowerNum+zhiNum}÷6余${dongYao}动爻，姿态：${posture}`
  } else {
    upperTrigram = lowerTrigram
    const hourNum = typeof wuxiangOrHour === 'number' ? wuxiangOrHour : zhiNum
    const lowerNumCalc = (lowerNum + hourNum) % 8 || 8
    const newLowerTrigram = TRIGRAM_BY_NUMBER[lowerNumCalc]
    dongYao = (lowerNum + hourNum) % 6 || 6
    isXiantian = true
    desc = `方位起卦（先天）：方位「${position}」为上卦${TRIGRAM_NAMES[upperTrigram]}，加时辰${hourNum}=${lowerNum+hourNum}→下卦${TRIGRAM_NAMES[newLowerTrigram]}，÷6余${dongYao}动爻，姿态：${posture}`
    return buildGuaResult(upperTrigram, newLowerTrigram, dongYao, {
      method: '方位起卦',
      input: { position, wuxiangOrHour, posture },
      qiguaInfo: desc,
      isXiantian,
      posture
    })
  }
  
  return buildGuaResult(upperTrigram, lowerTrigram, dongYao, {
    method: '方位起卦',
    input: { position, wuxiangOrHour, posture },
    qiguaInfo: desc,
    isXiantian,
    posture
  })
}

const TRIGRAM_YAO = {
  qian: [1, 1, 1],
  dui: [1, 1, 0],
  li: [1, 0, 1],
  zhen: [1, 0, 0],
  xun: [0, 1, 1],
  kan: [0, 1, 0],
  gen: [0, 0, 1],
  kun: [0, 0, 0]
}

function yaoToTrigram(yaoArr) {
  const yaoStr = yaoArr.join(',')
  for (const key in TRIGRAM_YAO) {
    if (TRIGRAM_YAO[key].join(',') === yaoStr) {
      return key
    }
  }
  return 'qian'
}

function calcHuGuaInternal(upper, lower, isQiankunSpecial) {
  const lowerYao = TRIGRAM_YAO[lower]
  const upperYao = TRIGRAM_YAO[upper]
  const liuYao = [...lowerYao, ...upperYao]
  const huLowerYao = [liuYao[1], liuYao[2], liuYao[3]]
  const huUpperYao = [liuYao[2], liuYao[3], liuYao[4]]
  const huLower = yaoToTrigram(huLowerYao)
  const huUpper = yaoToTrigram(huUpperYao)
  const huGuaName = TRIGRAM_NAMES[huUpper] + TRIGRAM_NAMES[huLower]
  
  return {
    name: huGuaName,
    upper: huUpper,
    lower: huLower,
    upperName: TRIGRAM_NAMES[huUpper],
    lowerName: TRIGRAM_NAMES[huLower],
    upperSymbol: EIGHT_TRIGRAMS[huUpper].symbol,
    lowerSymbol: EIGHT_TRIGRAMS[huLower].symbol,
    isQiankunSpecial: isQiankunSpecial || false,
    specialNote: isQiankunSpecial ? '乾坤无互，互其变卦' : '',
    weightNote: '体互最紧，用互次之'
  }
}

function calcHuGua(upper, lower, dongYao) {
  if ((upper === 'qian' && lower === 'qian') || (upper === 'kun' && lower === 'kun')) {
    const bian = calcBianGua(upper, lower, dongYao)
    return calcHuGuaInternal(bian.upper, bian.lower, true)
  }
  return calcHuGuaInternal(upper, lower, false)
}

function calcBianGua(upper, lower, dongYao) {
  const lowerYao = [...TRIGRAM_YAO[lower]]
  const upperYao = [...TRIGRAM_YAO[upper]]
  let bianUpper = upper
  let bianLower = lower
  let changedTrigram, unchangedTrigram
  
  if (dongYao <= 3) {
    lowerYao[dongYao - 1] = 1 - lowerYao[dongYao - 1]
    bianLower = yaoToTrigram(lowerYao)
    bianUpper = upper
    changedTrigram = bianLower
    unchangedTrigram = upper
  } else {
    upperYao[dongYao - 4] = 1 - upperYao[dongYao - 4]
    bianUpper = yaoToTrigram(upperYao)
    bianLower = lower
    changedTrigram = bianUpper
    unchangedTrigram = lower
  }
  
  const gua = findGua(bianUpper, bianLower)
  const guaName = gua ? gua.name : TRIGRAM_NAMES[bianUpper] + TRIGRAM_NAMES[bianLower]
  
  return {
    name: guaName,
    upper: bianUpper,
    lower: bianLower,
    upperName: TRIGRAM_NAMES[bianUpper],
    lowerName: TRIGRAM_NAMES[bianLower],
    upperSymbol: EIGHT_TRIGRAMS[bianUpper].symbol,
    lowerSymbol: EIGHT_TRIGRAMS[bianLower].symbol,
    guaci: gua ? gua.guaci : '',
    detail: gua ? gua.detail : '',
    changedTrigram,
    unchangedTrigram
  }
}

function calcCuoGua(upper, lower) {
  const flip = (arr) => arr.map(y => 1 - y)
  const cuoUpperYao = flip(TRIGRAM_YAO[upper])
  const cuoLowerYao = flip(TRIGRAM_YAO[lower])
  const cuoUpper = yaoToTrigram(cuoUpperYao)
  const cuoLower = yaoToTrigram(cuoLowerYao)
  const gua = findGua(cuoUpper, cuoLower)
  const guaName = gua ? gua.name : TRIGRAM_NAMES[cuoUpper] + TRIGRAM_NAMES[cuoLower]
  
  return {
    name: guaName,
    upper: cuoUpper,
    lower: cuoLower,
    upperName: TRIGRAM_NAMES[cuoUpper],
    lowerName: TRIGRAM_NAMES[cuoLower],
    upperSymbol: EIGHT_TRIGRAMS[cuoUpper].symbol,
    lowerSymbol: EIGHT_TRIGRAMS[cuoLower].symbol,
    note: '错卦（旁通卦）：六爻全变阴阳相反，占事之反面、对方；梅花易数断卦以本互变为主，错综为参考'
  }
}

function calcZongGua(upper, lower) {
  const reverse = (arr) => [...arr].reverse()
  const zongLowerYao = reverse(TRIGRAM_YAO[lower])
  const zongUpperYao = reverse(TRIGRAM_YAO[upper])
  const zongUpper = yaoToTrigram(zongLowerYao)
  const zongLower = yaoToTrigram(zongUpperYao)
  const gua = findGua(zongUpper, zongLower)
  const guaName = gua ? gua.name : TRIGRAM_NAMES[zongUpper] + TRIGRAM_NAMES[zongLower]
  
  return {
    name: guaName,
    upper: zongUpper,
    lower: zongLower,
    upperName: TRIGRAM_NAMES[zongUpper],
    lowerName: TRIGRAM_NAMES[zongLower],
    upperSymbol: EIGHT_TRIGRAMS[zongUpper].symbol,
    lowerSymbol: EIGHT_TRIGRAMS[zongLower].symbol,
    note: '综卦（反卦/覆卦）：将本卦倒转过来，从另一角度看事物，代表事物的反面或后续发展'
  }
}

function wuxingRelationDesc(a, b) {
  const rel = wuxingRelation(a, b)
  const descMap = {
    '比和': '与体比和',
    '生我': '生体，吉',
    '我克': '体克，小吉',
    '我生': '体生，泄',
    '克我': '克体，凶'
  }
  return descMap[rel] || ''
}

function analyzeTiYong(upper, lower, dongYao, huGua, bianGua, lunarMonth) {
  let ti, yong, tiHu, yongHu
  if (dongYao <= 3) {
    ti = upper
    yong = lower
    tiHu = huGua.upper
    yongHu = huGua.lower
  } else {
    ti = lower
    yong = upper
    tiHu = huGua.lower
    yongHu = huGua.upper
  }
  const bianYongTrigram = bianGua.changedTrigram
  const unchangedTrigram = bianGua.unchangedTrigram
  
  const tiWuxing = EIGHT_TRIGRAMS[ti].wuxing
  const yongWuxing = EIGHT_TRIGRAMS[yong].wuxing
  const tiHuWuxing = EIGHT_TRIGRAMS[tiHu].wuxing
  const yongHuWuxing = EIGHT_TRIGRAMS[yongHu].wuxing
  const bianWuxing = EIGHT_TRIGRAMS[bianYongTrigram].wuxing
  
  const relation = wuxingRelation(tiWuxing, yongWuxing)
  const tiHuRelation = wuxingRelation(tiWuxing, tiHuWuxing)
  const yongHuRelation = wuxingRelation(tiWuxing, yongHuWuxing)
  const bianRelation = wuxingRelation(tiWuxing, bianWuxing)
  
  const wangshuaiResult = calculateWangshuai(tiWuxing, lunarMonth)
  const wangshuai = wangshuaiResult.wangshuai
  
  const tiDangYongDang = calculateTiYongDang(ti, yong, tiHu, yongHu, bianYongTrigram)
  
  const wangshuaiAdjust = {
    '旺': { '克我': '小凶', '我生': '平', '我克': '吉', '生我': '大吉', '比和': '大吉' },
    '相': { '克我': '凶', '我生': '平', '我克': '小吉', '生我': '吉', '比和': '吉' },
    '休': { '克我': '凶', '我生': '小凶', '我克': '小吉', '生我': '吉', '比和': '小吉' },
    '囚': { '克我': '大凶', '我生': '凶', '我克': '平', '生我': '小吉', '比和': '平' },
    '死': { '克我': '大凶', '我生': '大凶', '我克': '凶', '生我': '平', '比和': '小凶' }
  }
  
  let jixiong = '平'
  if (wangshuaiAdjust[wangshuai] && wangshuaiAdjust[wangshuai][relation]) {
    jixiong = wangshuaiAdjust[wangshuai][relation]
  }
  
  const jixiongClassMap = {
    '大吉': 'daji', '吉': 'ji', '小吉': 'xiaoji', '平': 'ping',
    '小凶': 'xiaoxiong', '凶': 'xiong', '大凶': 'daxiong'
  }
  const jixiongClass = jixiongClassMap[jixiong] || 'ping'
  
  const desc = `体卦${TRIGRAM_NAMES[ti]}（${tiWuxing}），用卦${TRIGRAM_NAMES[yong]}（${yongWuxing}），用卦${wuxingRelationDesc(tiWuxing, yongWuxing)}；卦气${wangshuai}，综合判定：${jixiong}`
  
  return {
    ti: { trigram: ti, name: TRIGRAM_NAMES[ti], wuxing: tiWuxing, symbol: EIGHT_TRIGRAMS[ti].symbol },
    yong: { trigram: yong, name: TRIGRAM_NAMES[yong], wuxing: yongWuxing, symbol: EIGHT_TRIGRAMS[yong].symbol },
    tiHu: { trigram: tiHu, name: TRIGRAM_NAMES[tiHu], wuxing: tiHuWuxing, symbol: EIGHT_TRIGRAMS[tiHu].symbol, weight: '最紧' },
    yongHu: { trigram: yongHu, name: TRIGRAM_NAMES[yongHu], wuxing: yongHuWuxing, symbol: EIGHT_TRIGRAMS[yongHu].symbol, weight: '次之' },
    bian: { trigram: bianYongTrigram, name: TRIGRAM_NAMES[bianYongTrigram], wuxing: bianWuxing, symbol: EIGHT_TRIGRAMS[bianYongTrigram].symbol },
    relation,
    tiHuRelation,
    yongHuRelation,
    bianRelation,
    jixiong,
    jixiongClass,
    desc,
    wangshuai: wangshuaiResult,
    tiDangYongDang,
    weightNote: '断卦生克权重：体卦＞用卦＞体互（最紧）＞用互（次之）＞变用'
  }
}

function getDongYaoText(dongYao, gua) {
  const yaoNames = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻']
  let text = yaoNames[dongYao - 1] + '动'
  if (gua && gua.yaoci && gua.yaoci[dongYao - 1]) {
    text += '：' + gua.yaoci[dongYao - 1]
  }
  return text
}

// 将日期类对象格式化为可读字符串（isLunar 标记农历）
function formatDateValue(v, isLunar) {
  if (!v || typeof v !== 'object') return ''
  const year = isLunar ? v.lunarYear : v.year
  const month = isLunar ? v.lunarMonth : v.month
  const day = isLunar ? v.lunarDay : v.day
  if (year === undefined || month === undefined || day === undefined) return ''
  const hour = (v.hour !== undefined) ? ' ' + v.hour + '时' : ''
  return (isLunar ? '农历' : '公历') + year + '年' + month + '月' + day + '日' + hour
}

// 将起卦输入对象格式化为可读摘要（时间/数字/文字/颜色/方位/尺寸/声音）
function formatInputValue(input) {
  if (!input) return ''
  if (typeof input !== 'object') return String(input)
  if (input.num1 !== undefined) return '数字 ' + input.num1 + '、' + input.num2
  if (input.text !== undefined) return '文字「' + input.text + '」'
  if (input.color !== undefined) return '颜色 ' + input.color
  if (input.position !== undefined) return '方位 ' + input.position
  if (input.chi !== undefined) return input.chi + '尺' + input.cun + '寸'
  if (input.count !== undefined) return String(input.count)
  if (input.year !== undefined && input.month !== undefined) {
    const solar = '公历' + input.year + '年' + input.month + '月' + input.day + '日' + (input.hour !== undefined ? input.hour + '时' : '')
    if (input.lunarYear !== undefined) {
      return solar + '（农历' + input.lunarYear + '年' + input.lunarMonth + '月' + input.lunarDay + '日）'
    }
    return solar
  }
  return ''
}

function buildGuaResult(upperTrigram, lowerTrigram, dongYao, meta) {
  meta = meta || {}
  const benGua = findGua(upperTrigram, lowerTrigram)
  const benGuaName = benGua ? benGua.name : TRIGRAM_NAMES[upperTrigram] + TRIGRAM_NAMES[lowerTrigram]
  
  const huGua = calcHuGua(upperTrigram, lowerTrigram, dongYao)
  const bianGua = calcBianGua(upperTrigram, lowerTrigram, dongYao)
  const cuoGua = calcCuoGua(upperTrigram, lowerTrigram)
  const zongGua = calcZongGua(upperTrigram, lowerTrigram)
  
  const now = new Date()
  let lunarMonth = meta.lunarInfo ? meta.lunarInfo.lunarMonth : null
  if (!lunarMonth) {
    try {
      const solar = Solar.fromYmdHms(now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds())
      const lunar = solar.getLunar()
      lunarMonth = lunar.getMonth()
    } catch (e) {
      lunarMonth = 1
    }
  }
  
  const tiYong = analyzeTiYong(upperTrigram, lowerTrigram, dongYao, huGua, bianGua, lunarMonth)
  
  let tiHu, yongHu
  if (dongYao <= 3) {
    tiHu = huGua.upper
    yongHu = huGua.lower
  } else {
    tiHu = huGua.lower
    yongHu = huGua.upper
  }
  
  const hour = meta.time ? meta.time.hour : now.getHours()
  const shichenShu = getShichenNumber(hour)
  const tiShu = trigramToNumber(tiYong.ti.trigram)
  const yongShu = trigramToNumber(tiYong.yong.trigram)
  const isXiantian = meta.isXiantian !== undefined ? meta.isXiantian : false
  const posture = meta.posture || '立'
  const timeScale = meta.timeScale || '近期'
  
  const yingqi = calculateYingqi(
    tiYong.ti.wuxing,
    tiYong.ti.trigram,
    tiShu,
    yongShu,
    shichenShu,
    isXiantian,
    posture,
    timeScale,
    tiYong.wangshuai.wangshuai
  )
  
  const dongYaoText = getDongYaoText(dongYao, benGua)
  
  return {
    method: meta.method || '未知起卦法',
    input: formatInputValue(meta.input),
    splitInfo: meta.splitInfo || {},
    qiguaInfo: meta.qiguaInfo || '',
    time: '',
    lunarInfo: '',
    dongYao,
    dongYaoText,
    isXiantian,
    benGua: {
      name: benGuaName,
      upper: upperTrigram,
      lower: lowerTrigram,
      upperName: TRIGRAM_NAMES[upperTrigram],
      lowerName: TRIGRAM_NAMES[lowerTrigram],
      upperSymbol: EIGHT_TRIGRAMS[upperTrigram].symbol,
      lowerSymbol: EIGHT_TRIGRAMS[lowerTrigram].symbol,
      guaci: benGua ? benGua.guaci : '',
      xiangci: benGua ? benGua.xiangci : '',
      yaoci: benGua ? benGua.yaoci : [],
      dongYaoCi: benGua && benGua.yaoci ? benGua.yaoci[dongYao - 1] : '',
      detail: benGua ? benGua.detail : ''
    },
    huGua,
    bianGua,
    cuoGua,
    zongGua,
    tiHu,
    yongHu,
    tiYong,
    tiDangYongDang: tiYong.tiDangYongDang,
    wangshuai: tiYong.wangshuai,
    yingqi
  }
}

module.exports = {
  qiguaByTime,
  qiguaByNumber,
  qiguaByText,
  qiguaByColor,
  qiguaByPosition,
  qiguaByLength,
  qiguaBySound,
  calculateWangshuai,
  calculateYingqi,
  calculateTiYongDang,
  wuxingRelation,
  trigramToNumber,
  getStrokeCount
}
