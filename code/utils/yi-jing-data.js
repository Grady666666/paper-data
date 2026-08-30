// 易经八卦基础数据
const EIGHT_TRIGRAMS = {
  qian: { name: '乾', symbol: '☰', wuxing: '金', nature: '天', renxiang: '父', position: '西北', number: 1 },
  dui: { name: '兑', symbol: '☱', wuxing: '金', nature: '泽', renxiang: '少女', position: '西', number: 2 },
  li: { name: '离', symbol: '☲', wuxing: '火', nature: '火', renxiang: '中女', position: '南', number: 3 },
  zhen: { name: '震', symbol: '☳', wuxing: '木', nature: '雷', renxiang: '长男', position: '东', number: 4 },
  xun: { name: '巽', symbol: '☴', wuxing: '木', nature: '风', renxiang: '长女', position: '东南', number: 5 },
  kan: { name: '坎', symbol: '☵', wuxing: '水', nature: '水', renxiang: '中男', position: '北', number: 6 },
  gen: { name: '艮', symbol: '☶', wuxing: '土', nature: '山', renxiang: '少男', position: '东北', number: 7 },
  kun: { name: '坤', symbol: '☷', wuxing: '土', nature: '地', renxiang: '母', position: '西南', number: 8 }
}

// 八卦数字对应（先天八卦数：乾1兑2离3震4巽5坎6艮7坤8）
const TRIGRAM_BY_NUMBER = {
  1: 'qian', 2: 'dui', 3: 'li', 4: 'zhen',
  5: 'xun', 6: 'kan', 7: 'gen', 8: 'kun'
}

// 五行生克
const WUXING_SHENG = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' }
const WUXING_KE = { '金': '木', '木': '土', '土': '水', '水': '火', '火': '金' }

// 六十四卦（按周易卦序）
const SIXTY_FOUR_GUA = [
  {
    id: 1, name: '乾为天', upper: 'qian', lower: 'qian',
    guaci: '元亨利贞。',
    xiangci: '天行健，君子以自强不息。',
    yaoci: [
      '初九：潜龙勿用。',
      '九二：见龙在田，利见大人。',
      '九三：君子终日乾乾，夕惕若厉，无咎。',
      '九四：或跃在渊，无咎。',
      '九五：飞龙在天，利见大人。',
      '上九：亢龙有悔。'
    ],
    yongjiu: '用九：见群龙无首，吉。',
    hugua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    cuogua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    zonggua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    detail: '乾卦为六十四卦之首，纯阳刚健，象征天道运行，生生不息。君子应效法天道，自强不息，奋发进取。卦辞元亨利贞，为四德之宗，代表元始、亨通、和利、贞正。'
  },
  {
    id: 2, name: '坤为地', upper: 'kun', lower: 'kun',
    guaci: '元亨，利牝马之贞。君子有攸往，先迷后得主，利西南得朋，东北丧朋。安贞吉。',
    xiangci: '地势坤，君子以厚德载物。',
    yaoci: [
      '初六：履霜，坚冰至。',
      '六二：直，方，大，不习无不利。',
      '六三：含章可贞。或从王事，无成有终。',
      '六四：括囊；无咎，无誉。',
      '六五：黄裳，元吉。',
      '上六：龙战于野，其血玄黄。'
    ],
    yongliu: '用六：利永贞。',
    hugua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    cuogua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    zonggua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    detail: '坤卦为纯阴之卦，象征大地柔顺包容。君子应效法地道，厚德载物，以宽容柔顺的态度处世。坤道从乾，故利牝马之贞，先迷后得，以顺从为德。'
  },
  {
    id: 3, name: '水雷屯', upper: 'kan', lower: 'zhen',
    guaci: '元亨利贞，勿用有攸往，利建侯。',
    xiangci: '云雷屯，君子以经纶。',
    yaoci: [
      '初九：磐桓；利居贞，利建侯。',
      '六二：屯如邅如，乘马班如。匪寇婚媾，女子贞不字，十年乃字。',
      '六三：即鹿无虞，惟入于林中，君子几不如舍，往吝。',
      '六四：乘马班如，求婚媾，无不利。',
      '九五：屯其膏，小贞吉，大贞凶。',
      '上六：乘马班如，泣血涟如。'
    ],
    hugua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    cuogua: { upper: 'li', lower: 'xun', name: '火风鼎' },
    zonggua: { upper: 'gen', lower: 'kan', name: '山水蒙' },
    detail: '屯卦象征万物初生的艰难时期，如同草木破土而出，充满生机但处境艰难。此时应坚守正道，积累力量，不宜急于进取。适合建立基础，积蓄力量。'
  },
  {
    id: 4, name: '山水蒙', upper: 'gen', lower: 'kan',
    guaci: '亨。匪我求童蒙，童蒙求我。初噬告，再三渎，渎则不告。利贞。',
    xiangci: '山下出泉，蒙；君子以果行育德。',
    yaoci: [
      '初六：发蒙，利用刑人，用说桎梏，以往吝。',
      '九二：包蒙吉；纳妇吉；子克家。',
      '六三：勿用取女；见金夫，不有躬，无攸利。',
      '六四：困蒙，吝。',
      '六五：童蒙，吉。',
      '上九：击蒙；不利为寇，利御寇。'
    ],
    hugua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    cuogua: { upper: 'dui', lower: 'li', name: '泽火革' },
    zonggua: { upper: 'kan', lower: 'zhen', name: '水雷屯' },
    detail: '蒙卦象征蒙昧启蒙的阶段，如同山下有泉，泉水始出，清澈而未通达。教育之道重在启发，而非灌输。学者应主动求学，教者应因材施教。'
  },
  {
    id: 5, name: '水天需', upper: 'kan', lower: 'qian',
    guaci: '有孚，光亨，贞吉。利涉大川。',
    xiangci: '云上于天，需；君子以饮食宴乐。',
    yaoci: [
      '初九：需于郊。利用恒，无咎。',
      '九二：需于沙。小有言，终吉。',
      '九三：需于泥，致寇至。',
      '六四：需于血，出自穴。',
      '九五：需于酒食，贞吉。',
      '上六：入于穴，有不速之客三人来，敬之终吉。'
    ],
    hugua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    cuogua: { upper: 'li', lower: 'kun', name: '火地晋' },
    zonggua: { upper: 'qian', lower: 'kan', name: '天水讼' },
    detail: '需卦象征等待，如同云在天上，等待时机降雨。君子在此时应安于等待，修身养性，享受饮食宴乐，不急于行动。时机成熟时，自然有所成就。'
  },
  {
    id: 6, name: '天水讼', upper: 'qian', lower: 'kan',
    guaci: '有孚，窒。惕中吉。终凶。利见大人，不利涉大川。',
    xiangci: '天与水违行，讼；君子以作事谋始。',
    yaoci: [
      '初六：不永所事，小有言，终吉。',
      '九二：不克讼，归而逋，其邑人三百户，无眚。',
      '六三：食旧德，贞厉，终吉，或从王事，无成。',
      '九四：不克讼，复自命，渝安贞，吉。',
      '九五：讼元吉。',
      '上九：或锡之鞶带，终朝三褫之。'
    ],
    hugua: { upper: 'xun', lower: 'li', name: '风火家人' },
    cuogua: { upper: 'kun', lower: 'li', name: '地火明夷' },
    zonggua: { upper: 'kan', lower: 'qian', name: '水天需' },
    detail: '讼卦象征争讼，天在上而水在下，两者相背而行，象征意见不合而生争讼。君子应在事情开始时就深思熟虑，避免争端。争讼非美事，应适可而止。'
  },
  {
    id: 7, name: '地水师', upper: 'kun', lower: 'kan',
    guaci: '贞，丈人，吉无咎。',
    xiangci: '地中有水，师；君子以容民畜众。',
    yaoci: [
      '初六：师出以律，否臧凶。',
      '九二：在师中，吉无咎，王三锡命。',
      '六三：师或舆尸，凶。',
      '六四：师左次，无咎。',
      '六五：田有禽，利执言，无咎。长子帅师，弟子舆尸，贞凶。',
      '上六：大君有命，开国承家，小人勿用。'
    ],
    hugua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    cuogua: { upper: 'qian', lower: 'li', name: '天火同人' },
    zonggua: { upper: 'kan', lower: 'kun', name: '水地比' },
    detail: '师卦象征兵众、军旅，地中有水，水藏于地，如同兵众藏于民间。用兵之道在于得人，必须有贤明的统帅，以正道出兵，方能吉而无咎。'
  },
  {
    id: 8, name: '水地比', upper: 'kan', lower: 'kun',
    guaci: '吉。原筮元永贞，无咎。不宁方来，后夫凶。',
    xiangci: '地上有水，比；先王以建万国，亲诸侯。',
    yaoci: [
      '初六：有孚比之，无咎。有孚盈缶，终来有它，吉。',
      '六二：比之自内，贞吉。',
      '六三：比之匪人。',
      '六四：外比之，贞吉。',
      '九五：显比，王用三驱，失前禽，邑人不诫，吉。',
      '上六：比之无首，凶。'
    ],
    hugua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    cuogua: { upper: 'li', lower: 'qian', name: '火天大有' },
    zonggua: { upper: 'kun', lower: 'kan', name: '地水师' },
    detail: '比卦象征亲比、团结，地上有水，水依附于地，地承载着水，相互依存。人与人之间应相亲相助，团结一心。追随贤明的领袖，共同成就事业。'
  },
  {
    id: 9, name: '风天小畜', upper: 'xun', lower: 'qian',
    guaci: '亨。密云不雨，自我西郊。',
    xiangci: '风行天上，小畜；君子以懿文德。',
    yaoci: [
      '初九：复自道，何其咎，吉。',
      '九二：牵复，吉。',
      '九三：舆说辐，夫妻反目。',
      '六四：有孚，血去惕出，无咎。',
      '九五：有孚挛如，富以其邻。',
      '上九：既雨既处，尚德载，妇贞厉。月几望，君子征凶。'
    ],
    hugua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    cuogua: { upper: 'zhen', lower: 'kun', name: '雷地豫' },
    zonggua: { upper: 'qian', lower: 'dui', name: '天泽履' },
    detail: '小畜卦象征小小的积蓄，风行天上，云气聚集但尚未降雨。此时力量尚小，应积蓄力量，修养文德，不宜大举行动。待时机成熟，自然有成。'
  },
  {
    id: 10, name: '天泽履', upper: 'qian', lower: 'dui',
    guaci: '履虎尾，不咥人，亨。',
    xiangci: '上天下泽，履；君子以辨上下，定民志。',
    yaoci: [
      '初九：素履，往无咎。',
      '九二：履道坦坦，幽人贞吉。',
      '六三：眇能视，跛能履，履虎尾，咥人，凶。武人为于大君。',
      '九四：履虎尾，愬愬终吉。',
      '九五：夬履，贞厉。',
      '上九：视履考祥，其旋元吉。'
    ],
    hugua: { upper: 'xun', lower: 'li', name: '风火家人' },
    cuogua: { upper: 'kun', lower: 'gen', name: '地山谦' },
    zonggua: { upper: 'xun', lower: 'qian', name: '风天小畜' },
    detail: '履卦象征行动与实践，如同踩在老虎尾巴上，必须小心谨慎。君子应明辨上下尊卑，安定民心，以礼行事。只要谨慎小心，即使身处险境也能平安。'
  },
  {
    id: 11, name: '地天泰', upper: 'kun', lower: 'qian',
    guaci: '小往大来，吉亨。',
    xiangci: '天地交，泰；后以财成天地之道，辅相天地之宜，以左右民。',
    yaoci: [
      '初九：拔茅茹，以其汇，征吉。',
      '九二：包荒，用冯河，不遐遗，朋亡，得尚于中行。',
      '九三：无平不陂，无往不复；艰贞无咎。勿恤其孚，于食有福。',
      '六四：翩翩不富，以其邻，不戒以孚。',
      '六五：帝乙归妹，以祉元吉。',
      '上六：城复于隍，勿用师。自邑告命，贞吝。'
    ],
    hugua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    cuogua: { upper: 'qian', lower: 'kun', name: '天地否' },
    zonggua: { upper: 'qian', lower: 'kun', name: '天地否' },
    detail: '泰卦象征通泰、吉祥，天地相交，阴阳和合，万物生长。这是最好的卦象之一，小往大来，吉祥亨通。但要注意物极必反，泰极则否来，应居安思危。'
  },
  {
    id: 12, name: '天地否', upper: 'qian', lower: 'kun',
    guaci: '否之匪人，不利君子贞，大往小来。',
    xiangci: '天地不交，否；君子以俭德辟难，不可荣以禄。',
    yaoci: [
      '初六：拔茅茹，以其汇，贞吉亨。',
      '六二：包承。小人吉，大人否亨。',
      '六三：包羞。',
      '九四：有命无咎，畴离祉。',
      '九五：休否，大人吉。其亡其亡，系于苞桑。',
      '上九：倾否，先否后喜。'
    ],
    hugua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    cuogua: { upper: 'kun', lower: 'qian', name: '地天泰' },
    zonggua: { upper: 'kun', lower: 'qian', name: '地天泰' },
    detail: '否卦象征闭塞、不通，天地不交，阴阳阻隔。此时世道不通，君子应收敛锋芒，节俭自守，不可追求功名利禄。但否极泰来，只要坚守正道，终会好转。'
  },
  {
    id: 13, name: '天火同人', upper: 'qian', lower: 'li',
    guaci: '同人于野，亨。利涉大川，利君子贞。',
    xiangci: '天与火，同人；君子以类族辨物。',
    yaoci: [
      '初九：同人于门，无咎。',
      '六二：同人于宗，吝。',
      '九三：伏戎于莽，升其高陵，三岁不兴。',
      '九四：乘其墉，弗克攻，吉。',
      '九五：同人，先号咷而后笑。大师克相遇。',
      '上九：同人于郊，无悔。'
    ],
    hugua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    cuogua: { upper: 'kun', lower: 'kan', name: '地水师' },
    zonggua: { upper: 'li', lower: 'qian', name: '火天大有' },
    detail: '同人卦象征志同道合、与人和谐相处。天在上，火在下，火性向上，与天相同，象征同心同德。君子应团结同道，分辨事物，与人和睦相处。'
  },
  {
    id: 14, name: '火天大有', upper: 'li', lower: 'qian',
    guaci: '元亨。',
    xiangci: '火在天上，大有；君子以遏恶扬善，顺天休命。',
    yaoci: [
      '初九：无交害，匪咎，艰则无咎。',
      '九二：大车以载，有攸往，无咎。',
      '九三：公用亨于天子，小人弗克。',
      '九四：匪其彭，无咎。',
      '六五：厥孚交如，威如；吉。',
      '上九：自天祐之，吉无不利。'
    ],
    hugua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    cuogua: { upper: 'kan', lower: 'kun', name: '水地比' },
    zonggua: { upper: 'qian', lower: 'li', name: '天火同人' },
    detail: '大有卦象征大有所获、丰盛富足。火在天上，光明普照，象征大有收获。君子应遏恶扬善，顺应天道，珍惜所拥有的一切，保持谦虚谨慎。'
  },
  {
    id: 15, name: '地山谦', upper: 'kun', lower: 'gen',
    guaci: '亨，君子有终。',
    xiangci: '地中有山，谦；君子以裒多益寡，称物平施。',
    yaoci: [
      '初六：谦谦君子，用涉大川，吉。',
      '六二：鸣谦，贞吉。',
      '九三：劳谦君子，有终吉。',
      '六四：无不利，撝谦。',
      '六五：不富，以其邻，利用侵伐，无不利。',
      '上六：鸣谦，利用行师，征邑国。'
    ],
    hugua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    cuogua: { upper: 'qian', lower: 'dui', name: '天泽履' },
    zonggua: { upper: 'zhen', lower: 'kun', name: '雷地豫' },
    detail: '谦卦象征谦虚、谦逊，地中有山，山本高而在地下，象征谦虚退让。谦虚是一种美德，君子谦虚谨慎，才能善始善终，获得最终的成功。'
  },
  {
    id: 16, name: '雷地豫', upper: 'zhen', lower: 'kun',
    guaci: '利建侯行师。',
    xiangci: '雷出地奋，豫。先王以作乐崇德，殷荐之上帝，以配祖考。',
    yaoci: [
      '初六：鸣豫，凶。',
      '六二：介于石，不终日，贞吉。',
      '六三：盱豫，悔。迟有悔。',
      '九四：由豫，大有得。勿疑。朋盍簪。',
      '六五：贞疾，恒不死。',
      '上六：冥豫，成有渝，无咎。'
    ],
    hugua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    cuogua: { upper: 'xun', lower: 'qian', name: '风天小畜' },
    zonggua: { upper: 'kun', lower: 'gen', name: '地山谦' },
    detail: '豫卦象征愉悦、安乐，雷出地上，万物振奋，象征和乐喜悦。古代圣王制作音乐来推崇德行，祭祀上帝和祖先。但不可沉迷享乐，应保持警惕。'
  },
  {
    id: 17, name: '泽雷随', upper: 'dui', lower: 'zhen',
    guaci: '元亨利贞，无咎。',
    xiangci: '泽中有雷，随；君子以向晦入宴息。',
    yaoci: [
      '初九：官有渝，贞吉。出门交有功。',
      '六二：系小子，失丈夫。',
      '六三：系丈夫，失小子。随有求得，利居贞。',
      '九四：随有获，贞凶。有孚在道，以明，何咎。',
      '九五：孚于嘉，吉。',
      '上六：拘系之，乃从维之。王用亨于西山。'
    ],
    hugua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    cuogua: { upper: 'gen', lower: 'xun', name: '山风蛊' },
    zonggua: { upper: 'gen', lower: 'xun', name: '山风蛊' },
    detail: '随卦象征随从、顺应，泽中有雷，雷动泽随，象征相互随从。君子应顺应天时，日出而作，日落而息。随从之道在于以正相随，不盲从。'
  },
  {
    id: 18, name: '山风蛊', upper: 'gen', lower: 'xun',
    guaci: '元亨，利涉大川。先甲三日，后甲三日。',
    xiangci: '山下有风，蛊；君子以振民育德。',
    yaoci: [
      '初六：干父之蛊，有子，考无咎，厉终吉。',
      '九二：干母之蛊，不可贞。',
      '九三：干父之蛊，小有悔，无大咎。',
      '六四：裕父之蛊，往见吝。',
      '六五：干父之蛊，用誉。',
      '上九：不事王侯，高尚其事。'
    ],
    hugua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    cuogua: { upper: 'dui', lower: 'zhen', name: '泽雷随' },
    zonggua: { upper: 'dui', lower: 'zhen', name: '泽雷随' },
    detail: '蛊卦象征蛊害、败坏，山下有风，风被山止，积久成蛊。此时应整治败坏，拨乱反正。君子应振奋民心，培育道德，积极解决问题。'
  },
  {
    id: 19, name: '地泽临', upper: 'kun', lower: 'dui',
    guaci: '元亨利贞，至于八月有凶。',
    xiangci: '泽上有地，临；君子以教思无穷，容保民无疆。',
    yaoci: [
      '初九：咸临，贞吉。',
      '九二：咸临，吉无不利。',
      '六三：甘临，无攸利。既忧之，无咎。',
      '六四：至临，无咎。',
      '六五：知临，大君之宜，吉。',
      '上六：敦临，吉无咎。'
    ],
    hugua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    cuogua: { upper: 'qian', lower: 'gen', name: '天山遁' },
    zonggua: { upper: 'xun', lower: 'kun', name: '风地观' },
    detail: '临卦象征临视、监察，泽上有地，地居高临下，象征监督治理。君子应以无尽的教化思想，包容保护民众。但盛极必衰，应保持警惕。'
  },
  {
    id: 20, name: '风地观', upper: 'xun', lower: 'kun',
    guaci: '盥而不荐，有孚颙若。',
    xiangci: '风行地上，观；先王以省方，观民设教。',
    yaoci: [
      '初六：童观，小人无咎，君子吝。',
      '六二：窥观，利女贞。',
      '六三：观我生，进退。',
      '六四：观国之光，利用宾于王。',
      '九五：观我生，君子无咎。',
      '上九：观其生，君子无咎。'
    ],
    hugua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    cuogua: { upper: 'zhen', lower: 'qian', name: '雷天大壮' },
    zonggua: { upper: 'kun', lower: 'dui', name: '地泽临' },
    detail: '观卦象征观察、瞻仰，风行地上，遍及万物，象征观察民情。古代圣王巡视四方，观察民情，设立教化。观察之道在于诚信恭敬，深入体察。'
  },
  {
    id: 21, name: '火雷噬嗑', upper: 'li', lower: 'zhen',
    guaci: '亨，利用狱。',
    xiangci: '雷电噬嗑；先王以明罚敕法。',
    yaoci: [
      '初九：屦校灭趾，无咎。',
      '六二：噬肤灭鼻，无咎。',
      '六三：噬腊肉，遇毒；小吝，无咎。',
      '九四：噬乾胏，得金矢，利艰贞，吉。',
      '六五：噬乾肉，得黄金，贞厉，无咎。',
      '上九：何校灭耳，凶。'
    ],
    hugua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    cuogua: { upper: 'kan', lower: 'xun', name: '水风井' },
    zonggua: { upper: 'gen', lower: 'li', name: '山火贲' },
    detail: '噬嗑卦象征咬合、刑罚，雷电交加，象征明察刑罚。古代圣王以严明的刑罚整饬法令。治理国家必须有法可依，执法必严，违法必究。'
  },
  {
    id: 22, name: '山火贲', upper: 'gen', lower: 'li',
    guaci: '亨。小利有攸往。',
    xiangci: '山下有火，贲；君子以明庶政，无敢折狱。',
    yaoci: [
      '初九：贲其趾，舍车而徒。',
      '六二：贲其须。',
      '九三：贲如濡如，永贞吉。',
      '六四：贲如皤如，白马翰如，匪寇婚媾。',
      '六五：贲于丘园，束帛戋戋；吝，终吉。',
      '上九：白贲，无咎。'
    ],
    hugua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    cuogua: { upper: 'dui', lower: 'kan', name: '泽水困' },
    zonggua: { upper: 'li', lower: 'zhen', name: '火雷噬嗑' },
    detail: '贲卦象征文饰、装饰，山下有火，火光映照山色，象征文饰美化。君子应修明各项政务，但不可因为文饰而断案。文饰应适度，返璞归真最佳。'
  },
  {
    id: 23, name: '山地剥', upper: 'gen', lower: 'kun',
    guaci: '不利有攸往。',
    xiangci: '山附于地，剥；上以厚下，安宅。',
    yaoci: [
      '初六：剥床以足，蔑贞凶。',
      '六二：剥床以辨，蔑贞凶。',
      '六三：剥之，无咎。',
      '六四：剥床以肤，凶。',
      '六五：贯鱼，以宫人宠，无不利。',
      '上九：硕果不食，君子得舆，小人剥庐。'
    ],
    hugua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    cuogua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    zonggua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    detail: '剥卦象征剥落、衰败，山依附于地，山高地基不稳而剥落。此时阴盛阳衰，君子不宜进取。统治者应厚待下民，才能安居。物极必反，剥极必复。'
  },
  {
    id: 24, name: '地雷复', upper: 'kun', lower: 'zhen',
    guaci: '亨。出入无疾，朋来无咎。反复其道，七日来复，利有攸往。',
    xiangci: '雷在地中，复；先王以至日闭关，商旅不行，后不省方。',
    yaoci: [
      '初九：不复远，无只悔，元吉。',
      '六二：休复，吉。',
      '六三：频复，厉无咎。',
      '六四：中行独复。',
      '六五：敦复，无悔。',
      '上六：迷复，凶，有灾眚。用行师，终有大败，以其国君，凶；至于十年，不克征。'
    ],
    hugua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    cuogua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    zonggua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    detail: '复卦象征回复、复兴，雷在地中，一阳来复，象征阳气复苏。这是万物复苏的开始，君子应顺应时机，休养身心。复卦代表希望和新生。'
  },
  {
    id: 25, name: '天雷无妄', upper: 'qian', lower: 'zhen',
    guaci: '元亨利贞。其匪正有眚，不利有攸往。',
    xiangci: '天下雷行，物与无妄；先王以茂对时，育万物。',
    yaoci: [
      '初九：无妄，往吉。',
      '六二：不耕获，不菑畲，则利有攸往。',
      '六三：无妄之灾，或系之牛，行人之得，邑人之灾。',
      '九四：可贞，无咎。',
      '九五：无妄之疾，勿药有喜。',
      '上九：无妄，行有眚，无攸利。'
    ],
    hugua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    cuogua: { upper: 'kun', lower: 'xun', name: '地风升' },
    zonggua: { upper: 'gen', lower: 'qian', name: '山天大畜' },
    detail: '无妄卦象征不妄为、真实无伪，天下雷行，万物振奋，都不敢妄为。君子应顺应天时，养育万物。做事要实事求是，不妄为，才能获得成功。'
  },
  {
    id: 26, name: '山天大畜', upper: 'gen', lower: 'qian',
    guaci: '利贞，不家食吉，利涉大川。',
    xiangci: '天在山中，大畜；君子以多识前言往行，以畜其德。',
    yaoci: [
      '初九：有厉，利已。',
      '九二：舆说辐。',
      '九三：良马逐，利艰贞。曰闲舆卫，利有攸往。',
      '六四：童牛之牿，元吉。',
      '六五：豮豕之牙，吉。',
      '上九：何天之衢，亨。'
    ],
    hugua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    cuogua: { upper: 'dui', lower: 'kun', name: '泽地萃' },
    zonggua: { upper: 'qian', lower: 'zhen', name: '天雷无妄' },
    detail: '大畜卦象征大有积蓄，天在山中，山能包含天，象征大有积蓄。君子应多学习前人的言行，积蓄自己的品德。积蓄力量，待时而动。'
  },
  {
    id: 27, name: '山雷颐', upper: 'gen', lower: 'zhen',
    guaci: '贞吉。观颐，自求口实。',
    xiangci: '山下有雷，颐；君子以慎言语，节饮食。',
    yaoci: [
      '初九：舍尔灵龟，观我朵颐，凶。',
      '六二：颠颐，拂经，于丘颐，征凶。',
      '六三：拂颐，贞凶，十年勿用，无攸利。',
      '六四：颠颐，吉。虎视眈眈，其欲逐逐，无咎。',
      '六五：拂经，居贞吉，不可涉大川。',
      '上九：由颐，厉吉，利涉大川。'
    ],
    hugua: { upper: 'kun', lower: 'kun', name: '坤为地' },
    cuogua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    zonggua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    detail: '颐卦象征颐养、保养，山下有雷，雷动于下，山止于上，如同口腔咀嚼食物。君子应谨慎言语，节制饮食。颐养之道在于自食其力，修养身心。'
  },
  {
    id: 28, name: '泽风大过', upper: 'dui', lower: 'xun',
    guaci: '栋桡，利有攸往，亨。',
    xiangci: '泽灭木，大过；君子以独立不惧，遁世无闷。',
    yaoci: [
      '初六：藉用白茅，无咎。',
      '九二：枯杨生稊，老夫得其女妻，无不利。',
      '九三：栋桡，凶。',
      '九四：栋隆，吉；有它吝。',
      '九五：枯杨生华，老妇得其士夫，无咎无誉。',
      '上六：过涉灭顶，凶，无咎。'
    ],
    hugua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    cuogua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    zonggua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    detail: '大过卦象征大为过甚、非常行动，泽水淹没树木，象征大过。此时形势非常，君子应特立独行，无所畏惧，隐居也不感到苦闷。非常时期需要非常行动。'
  },
  {
    id: 29, name: '坎为水', upper: 'kan', lower: 'kan',
    guaci: '习坎，有孚，维心亨，行有尚。',
    xiangci: '水洊至，习坎；君子以常德行，习教事。',
    yaoci: [
      '初六：习坎，入于坎窞，凶。',
      '九二：坎有险，求小得。',
      '六三：来之坎坎，险且枕，入于坎窞，勿用。',
      '六四：樽酒簋贰，用缶，纳约自牖，终无咎。',
      '九五：坎不盈，只既平，无咎。',
      '上六：系用徽纆，寘于丛棘，三岁不得，凶。'
    ],
    hugua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    cuogua: { upper: 'li', lower: 'li', name: '离为火' },
    zonggua: { upper: 'kan', lower: 'kan', name: '坎为水' },
    detail: '坎卦象征险阻、艰难，水连续不断地流来，象征重重险阻。君子应保持恒久的德行，熟习政教事务。身处险境，应保持诚信，内心通达。'
  },
  {
    id: 30, name: '离为火', upper: 'li', lower: 'li',
    guaci: '利贞，亨。畜牝牛，吉。',
    xiangci: '明两作，离；大人以继明照于四方。',
    yaoci: [
      '初九：履错然，敬之无咎。',
      '六二：黄离，元吉。',
      '九三：日昃之离，不鼓缶而歌，则大耋之嗟，凶。',
      '九四：突如其来如，焚如，死如，弃如。',
      '六五：出涕沱若，戚嗟若，吉。',
      '上九：王用出征，有嘉折首，获匪其丑，无咎。'
    ],
    hugua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    cuogua: { upper: 'kan', lower: 'kan', name: '坎为水' },
    zonggua: { upper: 'li', lower: 'li', name: '离为火' },
    detail: '离卦象征光明、附丽，太阳两次升起，光明连续不断。伟大的人应以连续不断的光明照耀四方。离卦代表火，代表光明，也代表依附。'
  },
  {
    id: 31, name: '泽山咸', upper: 'dui', lower: 'gen',
    guaci: '亨，利贞，取女吉。',
    xiangci: '山上有泽，咸；君子以虚受人。',
    yaoci: [
      '初六：咸其拇。',
      '六二：咸其腓，凶，居吉。',
      '九三：咸其股，执其随，往吝。',
      '九四：贞吉悔亡，憧憧往来，朋从尔思。',
      '九五：咸其脢，无悔。',
      '上六：咸其辅，颊，舌。'
    ],
    hugua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    cuogua: { upper: 'gen', lower: 'dui', name: '山泽损' },
    zonggua: { upper: 'zhen', lower: 'xun', name: '雷风恒' },
    detail: '咸卦象征感应、交感，山上有泽，泽气上升，山气下降，相互感应。君子应以谦虚的态度接受他人。咸卦讲的是男女感应，也泛指人与人之间的相互感应。'
  },
  {
    id: 32, name: '雷风恒', upper: 'zhen', lower: 'xun',
    guaci: '亨，无咎，利贞，利有攸往。',
    xiangci: '雷风，恒；君子以立不易方。',
    yaoci: [
      '初六：浚恒，贞凶，无攸利。',
      '九二：悔亡。',
      '九三：不恒其德，或承之羞，贞吝。',
      '九四：田无禽。',
      '六五：恒其德，贞，妇人吉，夫子凶。',
      '上六：振恒，凶。'
    ],
    hugua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    cuogua: { upper: 'xun', lower: 'zhen', name: '风雷益' },
    zonggua: { upper: 'dui', lower: 'gen', name: '泽山咸' },
    detail: '恒卦象征恒久、持久，雷在上风在下，雷动风随，是恒常的现象。君子应确立恒久不变的原则。做任何事情都要有恒心，持之以恒才能成功。'
  },
  {
    id: 33, name: '天山遁', upper: 'qian', lower: 'gen',
    guaci: '亨，小利贞。',
    xiangci: '天下有山，遁；君子以远小人，不恶而严。',
    yaoci: [
      '初六：遁尾，厉，勿用有攸往。',
      '六二：执之用黄牛之革，莫之胜说。',
      '九三：系遁，有疾厉，畜臣妾吉。',
      '九四：好遁君子吉，小人否。',
      '九五：嘉遁，贞吉。',
      '上九：肥遁，无不利。'
    ],
    hugua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    cuogua: { upper: 'kun', lower: 'dui', name: '地泽临' },
    zonggua: { upper: 'zhen', lower: 'qian', name: '雷天大壮' },
    detail: '遁卦象征退避、隐遁，天下有山，山高而退，象征退避。君子应远离小人，不表现出憎恶，但态度要威严。在不利的时机，懂得退避是明智的。'
  },
  {
    id: 34, name: '雷天大壮', upper: 'zhen', lower: 'qian',
    guaci: '利贞。',
    xiangci: '雷在天上，大壮；君子以非礼弗履。',
    yaoci: [
      '初九：壮于趾，征凶，有孚。',
      '九二：贞吉。',
      '九三：小人用壮，君子用罔，贞厉。羝羊触藩，羸其角。',
      '九四：贞吉悔亡，藩决不羸，壮于大舆之輹。',
      '六五：丧羊于易，无悔。',
      '上六：羝羊触藩，不能退，不能遂，无攸利，艰则吉。'
    ],
    hugua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    cuogua: { upper: 'xun', lower: 'kun', name: '风地观' },
    zonggua: { upper: 'qian', lower: 'gen', name: '天山遁' },
    detail: '大壮卦象征强盛、壮大，雷在天上，声势浩大，象征壮大。君子不做不符合礼的事情。虽然力量强大，但应坚守正道，不可恃强凌弱。'
  },
  {
    id: 35, name: '火地晋', upper: 'li', lower: 'kun',
    guaci: '康侯用锡马蕃庶，昼日三接。',
    xiangci: '明出地上，晋；君子以自昭明德。',
    yaoci: [
      '初六：晋如，摧如，贞吉。罔孚，裕无咎。',
      '六二：晋如，愁如，贞吉。受兹介福，于其王母。',
      '六三：众允，悔亡。',
      '九四：晋如硕鼠，贞厉。',
      '六五：悔亡，失得勿恤，往吉无不利。',
      '上九：晋其角，维用伐邑，厉吉无咎，贞吝。'
    ],
    hugua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    cuogua: { upper: 'kan', lower: 'qian', name: '水天需' },
    zonggua: { upper: 'kun', lower: 'li', name: '地火明夷' },
    detail: '晋卦象征前进、上升，太阳从地上升起，光明上升，象征上进。君子应彰显自己光明的品德。晋卦代表晋升、进步，但应保持谦虚谨慎。'
  },
  {
    id: 36, name: '地火明夷', upper: 'kun', lower: 'li',
    guaci: '利艰贞。',
    xiangci: '明入地中，明夷；君子以莅众，用晦而明。',
    yaoci: [
      '初九：明夷于飞，垂其翼。君子于行，三日不食，有攸往，主人有言。',
      '六二：明夷，夷于左股，用拯马壮，吉。',
      '九三：明夷于南狩，得其大首，不可疾贞。',
      '六四：入于左腹，获明夷之心，于出门庭。',
      '六五：箕子之明夷，利贞。',
      '上六：不明晦，初登于天，后入于地。'
    ],
    hugua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    cuogua: { upper: 'qian', lower: 'kan', name: '天水讼' },
    zonggua: { upper: 'li', lower: 'kun', name: '火地晋' },
    detail: '明夷卦象征光明受损，太阳落入地中，光明被遮蔽，象征艰难。君子治理众人，应隐藏自己的才智，内明外晦。在黑暗时期，应坚守正道，等待光明。'
  },
  {
    id: 37, name: '风火家人', upper: 'xun', lower: 'li',
    guaci: '利女贞。',
    xiangci: '风自火出，家人；君子以言有物，而行有恒。',
    yaoci: [
      '初九：闲有家，悔亡。',
      '六二：无攸遂，在中馈，贞吉。',
      '九三：家人嗃嗃，悔厉吉；妇子嘻嘻，终吝。',
      '六四：富家，大吉。',
      '九五：王假有家，勿恤吉。',
      '上九：有孚威如，终吉。'
    ],
    hugua: { upper: 'li', lower: 'kan', name: '火水未济' },
    cuogua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    zonggua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    detail: '家人卦象征家庭、家人，风从火中生出，火助风势，象征家庭有序。君子应言之有物，行之有恒。家庭治理讲究各守其位，各尽其责。'
  },
  {
    id: 38, name: '火泽睽', upper: 'li', lower: 'dui',
    guaci: '小事吉。',
    xiangci: '上火下泽，睽；君子以同而异。',
    yaoci: [
      '初九：悔亡，丧马勿逐，自复；见恶人，无咎。',
      '九二：遇主于巷，无咎。',
      '六三：见舆曳，其牛掣，其人天且劓，无初有终。',
      '九四：睽孤，遇元夫，交孚，厉无咎。',
      '六五：悔亡，厥宗噬肤，往何咎。',
      '上九：睽孤，见豕负涂，载鬼一车，先张之弧，后说之弧，匪寇婚媾，往遇雨则吉。'
    ],
    hugua: { upper: 'kan', lower: 'li', name: '水火既济' },
    cuogua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    zonggua: { upper: 'xun', lower: 'li', name: '风火家人' },
    detail: '睽卦象征乖离、不合，火在上泽在下，火性向上泽性向下，两者相背。君子应求同存异，在大同中保持小异。虽然意见不合，但小事还是吉祥的。'
  },
  {
    id: 39, name: '水山蹇', upper: 'kan', lower: 'gen',
    guaci: '利西南，不利东北；利见大人，贞吉。',
    xiangci: '山上有水，蹇；君子以反身修德。',
    yaoci: [
      '初六：往蹇，来誉。',
      '六二：王臣蹇蹇，匪躬之故。',
      '九三：往蹇来反。',
      '六四：往蹇来连。',
      '九五：大蹇朋来。',
      '上六：往蹇来硕，吉；利见大人。'
    ],
    hugua: { upper: 'li', lower: 'kan', name: '火水未济' },
    cuogua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    zonggua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    detail: '蹇卦象征艰难、困顿，山上有水，水流不畅，象征行路艰难。君子在遇到困难时，应反躬自省，修养品德。身处逆境，应寻求贤人的帮助。'
  },
  {
    id: 40, name: '雷水解', upper: 'zhen', lower: 'kan',
    guaci: '利西南，无所往，其来复吉。有攸往，夙吉。',
    xiangci: '雷雨作，解；君子以赦过宥罪。',
    yaoci: [
      '初六：无咎。',
      '九二：田获三狐，得黄矢，贞吉。',
      '六三：负且乘，致寇至，贞吝。',
      '九四：解而拇，朋至斯孚。',
      '六五：君子维有解，吉；有孚于小人。',
      '上六：公用射隼，于高墉之上，获之，无不利。'
    ],
    hugua: { upper: 'kan', lower: 'li', name: '水火既济' },
    cuogua: { upper: 'xun', lower: 'li', name: '风火家人' },
    zonggua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    detail: '解卦象征解除、缓解，雷雨交作，万物舒展，象征困难解除。君子应赦免过错，宽恕罪行。困境已经缓解，应及时解决问题，恢复正常。'
  },
  {
    id: 41, name: '山泽损', upper: 'gen', lower: 'dui',
    guaci: '有孚，元吉，无咎，可贞，利有攸往？曷之用，二簋可用享。',
    xiangci: '山下有泽，损；君子以惩忿窒欲。',
    yaoci: [
      '初九：已事遄往，无咎，酌损之。',
      '九二：利贞，征凶，弗损益之。',
      '六三：三人行，则损一人；一人行，则得其友。',
      '六四：损其疾，使遄有喜，无咎。',
      '六五：或益之，十朋之龟弗克违，元吉。',
      '上九：弗损益之，无咎，贞吉，利有攸往，得臣无家。'
    ],
    hugua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    cuogua: { upper: 'dui', lower: 'gen', name: '泽山咸' },
    zonggua: { upper: 'xun', lower: 'zhen', name: '风雷益' },
    detail: '损卦象征减损、损失，山下有泽，泽越深山越高，象征损下益上。君子应抑制愤怒，遏制欲望。适当的减损是必要的，但要适度，有诚信。'
  },
  {
    id: 42, name: '风雷益', upper: 'xun', lower: 'zhen',
    guaci: '利有攸往，利涉大川。',
    xiangci: '风雷，益；君子以见善则迁，有过则改。',
    yaoci: [
      '初九：利用为大作，元吉，无咎。',
      '六二：或益之，十朋之龟弗克违，永贞吉。王用享于帝，吉。',
      '六三：益之用凶事，无咎。有孚中行，告公用圭。',
      '六四：中行，告公从。利用为依迁国。',
      '九五：有孚惠心，勿问元吉。有孚惠我德。',
      '上九：莫益之，或击之，立心勿恒，凶。'
    ],
    hugua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    cuogua: { upper: 'zhen', lower: 'xun', name: '雷风恒' },
    zonggua: { upper: 'gen', lower: 'dui', name: '山泽损' },
    detail: '益卦象征增益、好处，风在上雷在下，风助雷势，象征增益。君子见到善行就学习，有了过错就改正。益卦代表利益和好处，但要正确使用。'
  },
  {
    id: 43, name: '泽天夬', upper: 'dui', lower: 'qian',
    guaci: '扬于王庭，孚号，有厉，告自邑，不利即戎，利有攸往。',
    xiangci: '泽上于天，夬；君子以施禄及下，居德则忌。',
    yaoci: [
      '初九：壮于前趾，往不胜为咎。',
      '九二：惕号，莫夜有戎，勿恤。',
      '九三：壮于頄，有凶。君子夬夬，独行遇雨，若濡有愠，无咎。',
      '九四：臀无肤，其行次且。牵羊悔亡，闻言不信。',
      '九五：苋陆夬夬，中行无咎。',
      '上六：无号，终有凶。'
    ],
    hugua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    cuogua: { upper: 'gen', lower: 'kun', name: '山地剥' },
    zonggua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    detail: '夬卦象征决断、果决，泽水升到天上，象征决断。君子应将恩泽施予下民，但不要以有德自居。在关键时刻要果断决策，但不可鲁莽。'
  },
  {
    id: 44, name: '天风姤', upper: 'qian', lower: 'xun',
    guaci: '女壮，勿用取女。',
    xiangci: '天下有风，姤；后以施命诰四方。',
    yaoci: [
      '初六：系于金柅，贞吉，有攸往，见凶，羸豕孚蹢躅。',
      '九二：包有鱼，无咎，不利宾。',
      '九三：臀无肤，其行次且，厉，无大咎。',
      '九四：包无鱼，起凶。',
      '九五：以杞包瓜，含章，有陨自天。',
      '上九：姤其角，吝，无咎。'
    ],
    hugua: { upper: 'qian', lower: 'qian', name: '乾为天' },
    cuogua: { upper: 'kun', lower: 'zhen', name: '地雷复' },
    zonggua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    detail: '姤卦象征相遇、邂逅，天下有风，风吹遍天下，象征相遇。君主发布命令，昭告四方。姤卦一阴遇五阳，要警惕小人的渗透，保持正道。'
  },
  {
    id: 45, name: '泽地萃', upper: 'dui', lower: 'kun',
    guaci: '亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。',
    xiangci: '泽上于地，萃；君子以除戎器，戒不虞。',
    yaoci: [
      '初六：有孚不终，乃乱乃萃，若号一握为笑，勿恤，往无咎。',
      '六二：引吉，无咎，孚乃利用禴。',
      '六三：萃如，嗟如，无攸利，往无咎，小吝。',
      '九四：大吉，无咎。',
      '九五：萃有位，无咎。匪孚，元永贞，悔亡。',
      '上六：赍咨涕洟，无咎。'
    ],
    hugua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    cuogua: { upper: 'gen', lower: 'qian', name: '山天大畜' },
    zonggua: { upper: 'kun', lower: 'xun', name: '地风升' },
    detail: '萃卦象征聚集、汇聚，泽水聚于地上，象征聚集。君子应整治兵器，防备意外。聚集的时候，要有贤明的领袖，大家才能团结一心，成就事业。'
  },
  {
    id: 46, name: '地风升', upper: 'kun', lower: 'xun',
    guaci: '元亨，用见大人，勿恤，南征吉。',
    xiangci: '地中生木，升；君子以顺德，积小以高大。',
    yaoci: [
      '初六：允升，大吉。',
      '九二：孚乃利用禴，无咎。',
      '九三：升虚邑。',
      '六四：王用亨于岐山，吉无咎。',
      '六五：贞吉，升阶。',
      '上六：冥升，利于不息之贞。'
    ],
    hugua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    cuogua: { upper: 'qian', lower: 'zhen', name: '天雷无妄' },
    zonggua: { upper: 'dui', lower: 'kun', name: '泽地萃' },
    detail: '升卦象征上升、发展，树木从地中生长出来，象征上升发展。君子应顺应自然规律，积累小善以成就高大的品德。升卦代表进步和成长。'
  },
  {
    id: 47, name: '泽水困', upper: 'dui', lower: 'kan',
    guaci: '亨，贞，大人吉，无咎，有言不信。',
    xiangci: '泽无水，困；君子以致命遂志。',
    yaoci: [
      '初六：臀困于株木，入于幽谷，三岁不觌。',
      '九二：困于酒食，朱绂方来，利用享祀，征凶无咎。',
      '六三：困于石，据于蒺藜，入于其宫，不见其妻，凶。',
      '九四：来徐徐，困于金车，吝，有终。',
      '九五：劓刖，困于赤绂，乃徐有说，利用祭祀。',
      '上六：困于葛藟，于臲卼，曰动悔。有悔，征吉。'
    ],
    hugua: { upper: 'xun', lower: 'li', name: '风火家人' },
    cuogua: { upper: 'gen', lower: 'li', name: '山火贲' },
    zonggua: { upper: 'kan', lower: 'xun', name: '水风井' },
    detail: '困卦象征困境、穷困，泽中无水，象征穷困。君子在困境中应舍生取义，实现自己的志向。身处困境，要坚守正道，相信终会脱困。'
  },
  {
    id: 48, name: '水风井', upper: 'kan', lower: 'xun',
    guaci: '改邑不改井，无丧无得，往来井井。汔至，亦未繘井，羸其瓶，凶。',
    xiangci: '木上有水，井；君子以劳民劝相。',
    yaoci: [
      '初六：井泥不食，旧井无禽。',
      '九二：井谷射鲋，瓮敝漏。',
      '九三：井渫不食，为我心恻，可用汲，王明，并受其福。',
      '六四：井甃，无咎。',
      '九五：井冽，寒泉食。',
      '上六：井收勿幕，有孚元吉。'
    ],
    hugua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    cuogua: { upper: 'li', lower: 'zhen', name: '火雷噬嗑' },
    zonggua: { upper: 'dui', lower: 'kan', name: '泽水困' },
    detail: '井卦象征水井、养育，水在木上，如同木桶打水，象征井。君子应鼓励民众劳动，相互帮助。井水养人，源源不断，象征修养德行，惠及他人。'
  },
  {
    id: 49, name: '泽火革', upper: 'dui', lower: 'li',
    guaci: '己日乃孚，元亨利贞，悔亡。',
    xiangci: '泽中有火，革；君子以治历明时。',
    yaoci: [
      '初九：巩用黄牛之革。',
      '六二：己日乃革之，征吉，无咎。',
      '九三：征凶，贞厉，革言三就，有孚。',
      '九四：悔亡，有孚改命，吉。',
      '九五：大人虎变，未占有孚。',
      '上六：君子豹变，小人革面，征凶，居贞吉。'
    ],
    hugua: { upper: 'qian', lower: 'xun', name: '天风姤' },
    cuogua: { upper: 'gen', lower: 'kan', name: '山水蒙' },
    zonggua: { upper: 'li', lower: 'xun', name: '火风鼎' },
    detail: '革卦象征变革、革命，泽中有火，泽火相克，象征变革。君子应制定历法，明确时令。变革是必要的，但要把握时机，有诚信，才能成功。'
  },
  {
    id: 50, name: '火风鼎', upper: 'li', lower: 'xun',
    guaci: '元吉，亨。',
    xiangci: '木上有火，鼎；君子以正位凝命。',
    yaoci: [
      '初六：鼎颠趾，利出否，得妾以其子，无咎。',
      '九二：鼎有实，我仇有疾，不我能即，吉。',
      '九三：鼎耳革，其行塞，雉膏不食，方雨亏悔，终吉。',
      '九四：鼎折足，覆公餗，其形渥，凶。',
      '六五：鼎黄耳金铉，利贞。',
      '上九：鼎玉铉，大吉，无不利。'
    ],
    hugua: { upper: 'dui', lower: 'qian', name: '泽天夬' },
    cuogua: { upper: 'kan', lower: 'zhen', name: '水雷屯' },
    zonggua: { upper: 'dui', lower: 'li', name: '泽火革' },
    detail: '鼎卦象征鼎器、革新，木上有火，火烧鼎器烹煮食物，象征鼎新。君子应端正自己的位置，凝聚天命。鼎卦代表革故鼎新，建立新秩序。'
  },
  {
    id: 51, name: '震为雷', upper: 'zhen', lower: 'zhen',
    guaci: '亨。震来虩虩，笑言哑哑。震惊百里，不丧匕鬯。',
    xiangci: '洊雷，震；君子以恐惧修省。',
    yaoci: [
      '初九：震来虩虩，后笑言哑哑，吉。',
      '六二：震来厉，亿丧贝，跻于九陵，勿逐，七日得。',
      '六三：震苏苏，震行无眚。',
      '九四：震遂泥。',
      '六五：震往来厉，亿无丧，有事。',
      '上六：震索索，视矍矍，征凶。震不于其躬，于其邻，无咎。婚媾有言。'
    ],
    hugua: { upper: 'kan', lower: 'gen', name: '水山蹇' },
    cuogua: { upper: 'xun', lower: 'xun', name: '巽为风' },
    zonggua: { upper: 'gen', lower: 'gen', name: '艮为山' },
    detail: '震卦象征震动、惊雷，雷声接连不断，象征震动。君子在震动中应心怀恐惧，修身省过。震卦代表突发事件，要保持镇定，从容应对。'
  },
  {
    id: 52, name: '艮为山', upper: 'gen', lower: 'gen',
    guaci: '艮其背，不获其身，行其庭，不见其人，无咎。',
    xiangci: '兼山，艮；君子以思不出其位。',
    yaoci: [
      '初六：艮其趾，无咎，利永贞。',
      '六二：艮其腓，不拯其随，其心不快。',
      '九三：艮其限，列其夤，厉薰心。',
      '六四：艮其身，无咎。',
      '六五：艮其辅，言有序，悔亡。',
      '上九：敦艮，吉。'
    ],
    hugua: { upper: 'zhen', lower: 'kan', name: '雷水解' },
    cuogua: { upper: 'dui', lower: 'dui', name: '兑为泽' },
    zonggua: { upper: 'zhen', lower: 'zhen', name: '震为雷' },
    detail: '艮卦象征静止、停止，两山并立，静止不动，象征停止。君子思考问题不超出自己的职位范围。艮卦代表适时而止，知止不殆，止于当止。'
  },
  {
    id: 53, name: '风山渐', upper: 'xun', lower: 'gen',
    guaci: '女归吉，利贞。',
    xiangci: '山上有木，渐；君子以居贤德善俗。',
    yaoci: [
      '初六：鸿渐于干，小子厉，有言，无咎。',
      '六二：鸿渐于磐，饮食衎衎，吉。',
      '九三：鸿渐于陆，夫征不复，妇孕不育，凶；利御寇。',
      '六四：鸿渐于木，或得其桷，无咎。',
      '九五：鸿渐于陵，妇三岁不孕，终莫之胜，吉。',
      '上九：鸿渐于逵，其羽可用为仪，吉。'
    ],
    hugua: { upper: 'li', lower: 'kan', name: '火水未济' },
    cuogua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    zonggua: { upper: 'zhen', lower: 'dui', name: '雷泽归妹' },
    detail: '渐卦象征渐进、逐步发展，山上有树木，逐渐生长，象征渐进。君子应居于贤德，改善风俗。凡事循序渐进，不可急于求成，才能稳步发展。'
  },
  {
    id: 54, name: '雷泽归妹', upper: 'zhen', lower: 'dui',
    guaci: '征凶，无攸利。',
    xiangci: '泽上有雷，归妹；君子以永终知敝。',
    yaoci: [
      '初九：归妹以娣，跛能履，征吉。',
      '九二：眇能视，利幽人之贞。',
      '六三：归妹以须，反归以娣。',
      '九四：归妹愆期，迟归有时。',
      '六五：帝乙归妹，其君之袂，不如其娣之袂良，月几望，吉。',
      '上六：女承筐无实，士刲羊无血，无攸利。'
    ],
    hugua: { upper: 'kan', lower: 'li', name: '水火既济' },
    cuogua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    zonggua: { upper: 'xun', lower: 'gen', name: '风山渐' },
    detail: '归妹卦象征少女出嫁、归宿，泽上有雷，雷动泽随，象征男女相从。君子应始终如一，知道弊端所在。归妹卦提醒人们做事要考虑后果。'
  },
  {
    id: 55, name: '雷火丰', upper: 'zhen', lower: 'li',
    guaci: '亨，王假之，勿忧，宜日中。',
    xiangci: '雷电皆至，丰；君子以折狱致刑。',
    yaoci: [
      '初九：遇其配主，虽旬无咎，往有尚。',
      '六二：丰其蔀，日中见斗，往得疑疾，有孚发若，吉。',
      '九三：丰其沛，日中见沫，折其右肱，无咎。',
      '九四：丰其蔀，日中见斗，遇其夷主，吉。',
      '六五：来章，有庆誉，吉。',
      '上六：丰其屋，蔀其家，窥其户，阒其无人，三岁不觌，凶。'
    ],
    hugua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    cuogua: { upper: 'xun', lower: 'kan', name: '风水涣' },
    zonggua: { upper: 'li', lower: 'gen', name: '火山旅' },
    detail: '丰卦象征丰盛、盛大，雷电都到来，声势盛大，象征丰大。君子处理案件，执行刑罚。丰卦代表事业鼎盛，但盛极必衰，应保持警惕。'
  },
  {
    id: 56, name: '火山旅', upper: 'li', lower: 'gen',
    guaci: '小亨，旅贞吉。',
    xiangci: '山上有火，旅；君子以明慎用刑，而不留狱。',
    yaoci: [
      '初六：旅琐琐，斯其所取灾。',
      '六二：旅即次，怀其资，得童仆贞。',
      '九三：旅焚其次，丧其童仆，贞厉。',
      '九四：旅于处，得其资斧，我心不快。',
      '六五：射雉一矢亡，终以誉命。',
      '上九：鸟焚其巢，旅人先笑后号咷。丧牛于易，凶。'
    ],
    hugua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    cuogua: { upper: 'kan', lower: 'dui', name: '水泽节' },
    zonggua: { upper: 'zhen', lower: 'li', name: '雷火丰' },
    detail: '旅卦象征行旅、漂泊，山上有火，火在山上移动，象征行旅。君子应明察谨慎地用刑，不拖延案件。漂泊在外，应谨慎行事，坚守正道。'
  },
  {
    id: 57, name: '巽为风', upper: 'xun', lower: 'xun',
    guaci: '小亨，利有攸往，利见大人。',
    xiangci: '随风，巽；君子以申命行事。',
    yaoci: [
      '初六：进退，利武人之贞。',
      '九二：巽在床下，用史巫纷若，吉无咎。',
      '九三：频巽，吝。',
      '六四：悔亡，田获三品。',
      '九五：贞吉悔亡，无不利。无初有终，先庚三日，后庚三日，吉。',
      '上九：巽在床下，丧其资斧，贞凶。'
    ],
    hugua: { upper: 'li', lower: 'dui', name: '火泽睽' },
    cuogua: { upper: 'zhen', lower: 'zhen', name: '震为雷' },
    zonggua: { upper: 'dui', lower: 'dui', name: '兑为泽' },
    detail: '巽卦象征顺从、谦逊，风连续不断地吹，象征顺从。君子应重申命令，推行事务。巽卦代表谦逊顺从，以柔克刚，但要避免过度顺从。'
  },
  {
    id: 58, name: '兑为泽', upper: 'dui', lower: 'dui',
    guaci: '亨，利贞。',
    xiangci: '丽泽，兑；君子以朋友讲习。',
    yaoci: [
      '初九：和兑，吉。',
      '九二：孚兑，吉，悔亡。',
      '六三：来兑，凶。',
      '九四：商兑，未宁，介疾有喜。',
      '九五：孚于剥，有厉。',
      '上六：引兑。'
    ],
    hugua: { upper: 'xun', lower: 'li', name: '风火家人' },
    cuogua: { upper: 'gen', lower: 'gen', name: '艮为山' },
    zonggua: { upper: 'xun', lower: 'xun', name: '巽为风' },
    detail: '兑卦象征喜悦、泽水，两泽相连，相互滋润，象征喜悦。君子应与朋友讲习学问。兑卦代表喜悦和谐，但要以正道为基础，不可盲目迎合。'
  },
  {
    id: 59, name: '风水涣', upper: 'xun', lower: 'kan',
    guaci: '亨。王假有庙，利涉大川，利贞。',
    xiangci: '风行水上，涣；先王以享于帝立庙。',
    yaoci: [
      '初六：用拯马壮，吉。',
      '九二：涣奔其机，悔亡。',
      '六三：涣其躬，无悔。',
      '六四：涣其群，元吉。涣有丘，匪夷所思。',
      '九五：涣汗其大号，涣王居，无咎。',
      '上九：涣其血，去逖出，无咎。'
    ],
    hugua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    cuogua: { upper: 'zhen', lower: 'li', name: '雷火丰' },
    zonggua: { upper: 'kan', lower: 'dui', name: '水泽节' },
    detail: '涣卦象征涣散、离散，风吹在水上，水波涣散，象征涣散。古代先王祭祀上帝，建立宗庙，凝聚人心。涣卦提醒人们在涣散时要团结一心。'
  },
  {
    id: 60, name: '水泽节', upper: 'kan', lower: 'dui',
    guaci: '亨。苦节不可贞。',
    xiangci: '泽上有水，节；君子以制数度，议德行。',
    yaoci: [
      '初九：不出户庭，无咎。',
      '九二：不出门庭，凶。',
      '六三：不节若，则嗟若，无咎。',
      '六四：安节，亨。',
      '九五：甘节，吉，往有尚。',
      '上六：苦节，贞凶，悔亡。'
    ],
    hugua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    cuogua: { upper: 'li', lower: 'gen', name: '火山旅' },
    zonggua: { upper: 'xun', lower: 'kan', name: '风水涣' },
    detail: '节卦象征节制、适度，泽上有水，水有一定限度，象征节制。君子应制定制度规范，评议德行。节制是好事，但过度节制则苦，要适度。'
  },
  {
    id: 61, name: '风泽中孚', upper: 'xun', lower: 'dui',
    guaci: '豚鱼吉，利涉大川，利贞。',
    xiangci: '泽上有风，中孚；君子以议狱缓死。',
    yaoci: [
      '初九：虞吉，有他不燕。',
      '九二：鸣鹤在阴，其子和之，我有好爵，吾与尔靡之。',
      '六三：得敌，或鼓或罢，或泣或歌。',
      '六四：月几望，马匹亡，无咎。',
      '九五：有孚挛如，无咎。',
      '上九：翰音登于天，贞凶。'
    ],
    hugua: { upper: 'gen', lower: 'zhen', name: '山雷颐' },
    cuogua: { upper: 'zhen', lower: 'gen', name: '雷山小过' },
    zonggua: { upper: 'xun', lower: 'dui', name: '风泽中孚' },
    detail: '中孚卦象征诚信、忠信，泽上有风，风动泽应，象征中心诚信。君子应审议案件，宽缓死刑。中孚卦强调诚信的重要性，诚信能感动万物。'
  },
  {
    id: 62, name: '雷山小过', upper: 'zhen', lower: 'gen',
    guaci: '亨，利贞，可小事，不可大事。飞鸟遗之音，不宜上宜下，大吉。',
    xiangci: '山上有雷，小过；君子以行过乎恭，丧过乎哀，用过乎俭。',
    yaoci: [
      '初六：飞鸟以凶。',
      '六二：过其祖，遇其妣；不及其君，遇其臣；无咎。',
      '九三：弗过防之，从或戕之，凶。',
      '九四：无咎，弗过遇之。往厉必戒，勿用永贞。',
      '六五：密云不雨，自我西郊，公弋取彼在穴。',
      '上六：弗遇过之，飞鸟离之，凶，是谓灾眚。'
    ],
    hugua: { upper: 'dui', lower: 'xun', name: '泽风大过' },
    cuogua: { upper: 'xun', lower: 'dui', name: '风泽中孚' },
    zonggua: { upper: 'zhen', lower: 'gen', name: '雷山小过' },
    detail: '小过卦象征小有过越、小的过度，山上有雷，雷声越过山上，象征小过。君子行为稍过恭敬，丧事稍过悲哀，用度稍过节俭。小事可以过度，大事则不可。'
  },
  {
    id: 63, name: '水火既济', upper: 'kan', lower: 'li',
    guaci: '亨小，利贞，初吉终乱。',
    xiangci: '水在火上，既济；君子以思患而豫防之。',
    yaoci: [
      '初九：曳其轮，濡其尾，无咎。',
      '六二：妇丧其髴，勿逐，七日得。',
      '九三：高宗伐鬼方，三年克之，小人勿用。',
      '六四：繻有衣袽，终日戒。',
      '九五：东邻杀牛，不如西邻之禴祭，实受其福。',
      '上六：濡其首，厉。'
    ],
    hugua: { upper: 'li', lower: 'kan', name: '火水未济' },
    cuogua: { upper: 'li', lower: 'kan', name: '火水未济' },
    zonggua: { upper: 'li', lower: 'kan', name: '火水未济' },
    detail: '既济卦象征已经完成、成功，水在火上，水火相交，各得其用，象征既济。君子应考虑到祸患，预先防备。成功之后更要警惕，防止盛极而衰。'
  },
  {
    id: 64, name: '火水未济', upper: 'li', lower: 'kan',
    guaci: '亨，小狐汔济，濡其尾，无攸利。',
    xiangci: '火在水上，未济；君子以慎辨物居方。',
    yaoci: [
      '初六：濡其尾，吝。',
      '九二：曳其轮，贞吉。',
      '六三：未济，征凶，利涉大川。',
      '九四：贞吉，悔亡，震用伐鬼方，三年有赏于大国。',
      '六五：贞吉，无悔，君子之光，有孚，吉。',
      '上九：有孚于饮酒，无咎。濡其首，有孚失是。'
    ],
    hugua: { upper: 'kan', lower: 'li', name: '水火既济' },
    cuogua: { upper: 'kan', lower: 'li', name: '水火既济' },
    zonggua: { upper: 'kan', lower: 'li', name: '水火既济' },
    detail: '未济卦象征尚未完成、未成功，火在水上，水火不交，象征未济。君子应谨慎辨别事物，使它们各居其位。事情尚未完成，要继续努力，善始善终。'
  }
]

// 64卦快速索引（按卦名）
const GUA_BY_NAME = {}
for (const gua of SIXTY_FOUR_GUA) {
  GUA_BY_NAME[gua.name] = gua
}

// 八卦爻象（从上到下：上爻、中爻、下爻，1=阳，0=阴）
const TRIGRAM_YAO = {
  qian: [1,1,1],
  dui:  [0,1,1],
  li:   [1,0,1],
  zhen: [0,0,1],
  xun:  [1,1,0],
  kan:  [0,1,0],
  gen:  [1,0,0],
  kun:  [0,0,0]
}

for (const gua of SIXTY_FOUR_GUA) {
  const u = TRIGRAM_YAO[gua.upper]
  const l = TRIGRAM_YAO[gua.lower]
  gua.yao = [u[0], u[1], u[2], l[0], l[1], l[2]]
}

// 根据上下卦找卦
function findGua(upperTrigram, lowerTrigram) {
  return SIXTY_FOUR_GUA.find(g => g.upper === upperTrigram && g.lower === lowerTrigram)
}

// 颜色对应八卦（梅花易数用）
const COLOR_TO_TRIGRAM = {
  '青色': 'zhen', '绿色': 'zhen', '碧色': 'zhen',
  '红色': 'li', '紫色': 'li', '赤色': 'li', '橙色': 'li',
  '黄色': 'kun', '棕色': 'kun', '褐色': 'kun', '咖啡色': 'kun',
  '白色': 'dui', '金色': 'dui', '银色': 'dui',
  '黑色': 'kan', '蓝色': 'kan', '灰色': 'kan',
  '赤色': 'li'
}

// 方位对应八卦（后天八卦方位）
const POSITION_TO_TRIGRAM = {
  '北': 'kan', '北方': 'kan',
  '东北': 'gen', '东北方': 'gen',
  '东': 'zhen', '东方': 'zhen',
  '东南': 'xun', '东南方': 'xun',
  '南': 'li', '南方': 'li',
  '西南': 'kun', '西南方': 'kun',
  '西': 'dui', '西方': 'dui',
  '西北': 'qian', '西北方': 'qian'
}

module.exports = {
  EIGHT_TRIGRAMS,
  TRIGRAM_BY_NUMBER,
  WUXING_SHENG,
  WUXING_KE,
  SIXTY_FOUR_GUA,
  GUA_BY_NAME,
  findGua,
  COLOR_TO_TRIGRAM,
  POSITION_TO_TRIGRAM
}
