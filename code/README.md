# 奇门遁甲与梅花易数计算代码整理

## 目录结构

```
奇门遁甲梅花易数代码整理/
├── utils/                          # 核心算法文件
│   ├── qimen-data.js               # 奇门遁甲数据常量
│   ├── qimen-algo.js               # 奇门遁甲核心算法
│   ├── qimen-utils.js              # 奇门遁甲辅助工具
│   ├── meihua-algo.js              # 梅花易数核心算法
│   ├── lunar.js                    # 农历计算库（依赖）
│   └── yi-jing-data.js             # 易经八卦数据（依赖）
├── tests/                          # 测试代码
│   ├── qimen-core.js               # 奇门遁甲核心基础测试
│   ├── qimen-feipan.js             # 飞盘奇门算法测试
│   ├── qimen-zhuanpan.js           # 转盘奇门算法测试
│   ├── test_meihua.js              # 梅花易数基础验证测试
│   ├── meihua.js                   # 梅花易数综合测试
│   ├── transcription_corpus.js     # 古典常量一致性检查（264 项断言）
│   └── data/corpus.json            # 上述检查的内置语料（vendored）
```

## 文件说明

### 一、奇门遁甲核心算法

#### 1. qimen-data.js — 数据常量
奇门遁甲所有基础数据常量，包括：
- `SOLAR_TERMS`：二十四节气名称
- `DUN_JU`：阴阳遁节气分类
- `SAN_YUAN_TABLE`：三元定局表（24节气×3元）
- `TIAN_GAN` / `DI_ZHI`：天干地支
- `XUN_SHOU`：六甲旬首对照表
- `SHANG_YUAN` / `ZHONG_YUAN` / `XIA_YUAN`：三元符头干支
- `DI_PAN`：地盘三奇六仪排列（阳遁9局+阴遁9局）
- `REN_PAN` / `SHEN_PAN`：八门、八神名称
- `EIGHT_GATES` / `NINE_STARS` / `EIGHT_GODS`：八门、九星、八神详细属性
- `SANQI_LIUYI`：三奇六仪详细属性
- `MEN_JIXIONG` / `XING_JIXIONG` / `SHEN_JIXIONG`：吉凶判定表
- 各种映射表：方向、宫位、五行、化解方法等

#### 2. qimen-algo.js — 核心算法
奇门遁甲核心计算逻辑，包括：
- **时干支五鼠遁计算** (`calculateHourGanzhi`)：根据日干推算时干支
- **旬首计算** (`getXunShou`)：根据时干支推算六甲旬首
- **定局算法** (`getJuFromDate`)：根据日期确定局数（支持拆补法、置闰法、茅山法）
- **寄宫判断** (`getJiGong`)：不同流派的中五宫寄宫规则
- **转盘排盘** (`createPan`)：
  - 九星排布（恒顺布）
  - 天盘三奇六仪排布
  - 八门排布（阳顺阴逆）
  - 八神排布（阳顺阴逆）
  - 空亡马星计算
  - 格局判断（伏吟/反吟）
- **飞盘排盘** (`createFeiPan`)：
  - 九星飞布（阳顺阴逆）
  - 三奇六仪飞布
  - 八门飞布（八字跳中五/九字经中五）
  - 九神/八神飞布
- **流派支持**：
  - 转盘4流派：拆补派、置闰派、张氏官局、阴阳寄宫
  - 飞盘4流派：法窍飞盘、旨归飞盘、茅山飞盘、奇门鸣法

#### 3. qimen-utils.js — 辅助工具
奇门遁甲辅助计算功能，包括：
- `getCurrentDateTime`：获取当前日期时间
- `calculateJuInfo`：计算局数信息
- `wuxingKe` / `wuxingSheng`：五行生克判断
- `calculateLuckyDirections`：计算吉方
- `calculateAvoidDirections`：计算凶方
- `calculateLuckyTimes`：计算吉时
- `calculateHuaxie`：计算化解方法
- `generateSancaiTips`：生成三才提示
- `generateGejuTips`：生成格局提示

### 二、梅花易数核心算法

#### meihua-algo.js — 梅花易数算法
梅花易数核心计算逻辑，包括：
- **先天八卦数**：乾1兑2离3震4巽5坎6艮7坤8
- **五行关系** (`wuxingRelation`)：生克比和判断
- **卦气旺衰** (`calculateWangshuai`)：根据月令判断旺相休囚死
- **体党用党计数** (`calculateTiYongDang`)：5经卦独立计数法
- **应期计算** (`calculateYingqi`)：先天/后天卦应期推算
- **起卦方法**：
  - `qiguaByTime`：年月日时起卦
  - `qiguaByNumber`：数字起卦
  - `qiguaByText`：文字起卦（一字/二字/三字/多字）
  - `qiguaByColor`：颜色起卦
  - `qiguaByPosition`：方位起卦
  - `qiguaByLength`：尺寸/丈尺占
  - `qiguaBySound`：声音/物数起卦
- **卦象计算**：
  - `calcHuGua`：互卦计算
  - `calcBianGua`：变卦计算
  - `calcCuoGua`：错卦（旁通卦）计算
  - `calcZongGua`：综卦（反卦）计算
- **体用分析** (`analyzeTiYong`)：体用生克吉凶综合判断

### 三、依赖文件

#### lunar.js — 农历计算库
寿星天文历农历计算库，用于：
- 精确计算节气时刻
- 干支历换算
- 农历日期计算

#### yi-jing-data.js — 易经八卦数据
易经基础数据，包括：
- 八卦属性（EIGHT_TRIGRAMS）
- 八卦数字映射（TRIGRAM_BY_NUMBER）
- 六十四卦完整数据（SIXTY_FOUR_GUA）
- 卦辞、爻辞、象辞
- 互卦、错卦、综卦信息

### 四、测试文件

#### qimen-core.js — 核心基础测试
测试内容：
1. 时干支五鼠遁计算验证
2. 旬首计算验证
3. 三元定局表验证
4. 寄宫流派验证
5. 空亡计算验证
6. 马星计算验证
7. 地盘三奇六仪排布验证
8. 内外盘标记验证

#### qimen-zhuanpan.js — 转盘奇门测试
测试内容：
1. 4流派寄宫差异
2. 九星恒顺排布
3. 值使门阳顺阴逆排布
4. 八神阳顺阴逆排布
5. 天盘三奇六仪排布
6. 18局伏吟验证
7. 格局判断（伏吟/反吟）

#### qimen-feipan.js — 飞盘奇门测试
测试内容：
1. 飞盘2流派差异
2. 九星飞布验证
3. 天盘干独立飞布验证
4. 八门飞布验证
5. 九神飞布验证
6. 18局伏吟验证
7. 十时辰值使门验证

#### test_meihua.js — 梅花易数基础验证
测试内容：
1. 先天八卦数验证
2. 五行生克验证
3. 卦气旺衰验证
4. 两数起卦
5. 时间起卦
6. 字起卦
7. 尺寸起卦
8. 声音起卦
9. 颜色方位起卦
10. 方位人物起卦
11. 体党用党计数
12. 应期计算
13. 体用分析

#### meihua.js — 梅花易数综合测试
测试内容：
1. 先天八卦数验证
2. 数字起卦
3. 时间起卦
4. 文字起卦
5. 颜色/方位起卦
6. 互卦计算
7. 变卦计算
8. 错卦/综卦计算
9. 体用生克分析
10. 夜子时边界验证

## 运行测试

```bash
# 进入项目目录（仓库根目录）
cd .

# 运行奇门遁甲测试
node tests/qimen-core.js
node tests/qimen-zhuanpan.js
node tests/qimen-feipan.js

# 运行梅花易数测试
node tests/test_meihua.js
node tests/meihua.js
```

## 使用说明

### 奇门遁甲基本用法

```javascript
const { createPan, getJuFromDate } = require('./utils/qimen-algo');

// 1. 确定局数
const juInfo = getJuFromDate('2024-01-15', 'chaibu');
// 返回: { isYang, juShu, jieqi, dayGanzhi, dingJuMethod, chaoJie }

// 2. 排盘
const result = createPan(true, 1, 0, '甲子', 'chaibu');
// 参数: (是否阳遁, 局数, 时辰索引, 日干支, 流派)
// 返回: { palaces, zhifuXing, zhishiMen, xunShou, kongWangZhi, ... }
```

### 梅花易数基本用法

```javascript
const { qiguaByNumber, qiguaByTime, qiguaByText } = require('./utils/meihua-algo');

// 数字起卦
const gua1 = qiguaByNumber(3, 5);

// 时间起卦
const gua2 = qiguaByTime(new Date());

// 文字起卦
const gua3 = qiguaByText('梅');
```

## 古籍引用

本代码实现严格依据论文（Scientific Data 数据描述符）所列的八部主要原典：
- [宋] 邵雍《梅花易数》
- [北宋] 赵普（明刊题）《烟波钓叟歌》
- [北宋] 杨维德 等《景祐遁甲符应经》
- [明] 程道生《遁甲演义》
- [明] 茅元仪《武备志·占度载·奇门》
- [清] 康熙朝官修《御定奇门宝鉴》
- [清] 朱浩文《奇门旨归》
- [清] 锡孟樨《奇门法窍》

> 说明：现代整理本（如张志春《神奇之门》，1999 年当代著作）与《奇门遁甲秘笈大全》《奇门鸣法》《协纪辨方书》等亦为参考，但未列入论文“主要原典”表；完整 44 项书目见发布包的 `bibliography.json`。
