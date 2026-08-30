# Human-Readable Rule Corpus

**Source:** `rules_corpus.json` (schema `rules_corpus.schema.json`, version 1.0.0)
**Count:** 23 rule branches across 8 school configurations.

---

## R-001 — dingJu = "chaibu"

- **Locus:** Bureau-determination (定局) method
- **Schools (6):** chaibu, zhangshi, yinyang, faqiao, zhigui, mingfa
- **Status:** verified
- **Sources:** `S09` (景祐遁甲符应经三卷), `S18` (遁甲演义二卷), `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴), `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S28` (奇门遁甲统宗十二卷)
- **Folio:** 见《景祐遁甲符应经》卷上·定局、《遁甲演义》卷一·定局法、《御定奇门宝鉴》卷一·定局等（版本级，待细化至卷叶）
- **Divergence refs:** DV-1, DV-2, DV-3, DV-9

  **DV-1** (qimen): Year pillar turns at lichun (立春) vs. first lunar month
  - Default side: `S09` (景祐遁甲符应经三卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《景祐遁甲符应经》卷上·定局; 《奇门遁甲统宗》卷一·定局
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Type: inter-school
  - Verification: unverified-mainstream (default: 2, variant: 2)

  **DV-2** (qimen): Under chaoshen (超神) jieqi, 'head' means upper-yuan head only vs. any jia-ji (甲己) head
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Variant side: `S16` (烟波钓叟歌), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《烟波钓叟歌句解》卷一·三元歌; 《奇门遁甲统宗》卷二·定局
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 2)

  **DV-3** (qimen): Chaibu folds surplus into current term vs. zhi-run borrows next term
  - Default side: `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
    - Loci: 《古今图书集成·奇门部》卷首; 《奇门法窍》卷十八·九字经中五; 《奇门旨归》卷二·九星
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·置闰; 《御定奇门宝鉴》卷二·定局; 《奇门遁甲统宗》卷三·定局
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

  **DV-9** (qimen): Zhi-run monitoring and execution intervals distinguished vs. conflated
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·监阅; 《御定奇门宝鉴》卷三·监阅; 《奇门遁甲统宗》卷二·监阅
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷二·执行; 《御定奇门宝鉴》卷三·执行
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 2)

---

## R-002 — dingJu = "maoshan"

- **Locus:** Bureau-determination (定局) method
- **Schools (1):** maoshan_feipan
- **Status:** singular
- **Sources:** `S26` (烟波钓叟歌直解)
- **Folio:** 《烟波钓叟歌直解》卷二
- **Divergence refs:** DV-1, DV-2, DV-3, DV-9

  **DV-1** (qimen): Year pillar turns at lichun (立春) vs. first lunar month
  - Default side: `S09` (景祐遁甲符应经三卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《景祐遁甲符应经》卷上·定局; 《奇门遁甲统宗》卷一·定局
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Type: inter-school
  - Verification: unverified-mainstream (default: 2, variant: 2)

  **DV-2** (qimen): Under chaoshen (超神) jieqi, 'head' means upper-yuan head only vs. any jia-ji (甲己) head
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Variant side: `S16` (烟波钓叟歌), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《烟波钓叟歌句解》卷一·三元歌; 《奇门遁甲统宗》卷二·定局
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 2)

  **DV-3** (qimen): Chaibu folds surplus into current term vs. zhi-run borrows next term
  - Default side: `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
    - Loci: 《古今图书集成·奇门部》卷首; 《奇门法窍》卷十八·九字经中五; 《奇门旨归》卷二·九星
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·置闰; 《御定奇门宝鉴》卷二·定局; 《奇门遁甲统宗》卷三·定局
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

  **DV-9** (qimen): Zhi-run monitoring and execution intervals distinguished vs. conflated
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·监阅; 《御定奇门宝鉴》卷三·监阅; 《奇门遁甲统宗》卷二·监阅
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷二·执行; 《御定奇门宝鉴》卷三·执行
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 2)

---

## R-003 — dingJu = "zhirun"

- **Locus:** Bureau-determination (定局) method
- **Schools (1):** zhirun
- **Status:** verified
- **Sources:** `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
- **Folio:** 见《遁甲演义》卷二·置闰、《御定奇门宝鉴》卷二·定局、《奇门遁甲统宗》卷三·定局（版本级，待细化）
- **Divergence refs:** DV-1, DV-2, DV-3, DV-9

  **DV-1** (qimen): Year pillar turns at lichun (立春) vs. first lunar month
  - Default side: `S09` (景祐遁甲符应经三卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《景祐遁甲符应经》卷上·定局; 《奇门遁甲统宗》卷一·定局
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Type: inter-school
  - Verification: unverified-mainstream (default: 2, variant: 2)

  **DV-2** (qimen): Under chaoshen (超神) jieqi, 'head' means upper-yuan head only vs. any jia-ji (甲己) head
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷一·定局法; 《御定奇门宝鉴》卷一·定局
  - Variant side: `S16` (烟波钓叟歌), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《烟波钓叟歌句解》卷一·三元歌; 《奇门遁甲统宗》卷二·定局
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 2)

  **DV-3** (qimen): Chaibu folds surplus into current term vs. zhi-run borrows next term
  - Default side: `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
    - Loci: 《古今图书集成·奇门部》卷首; 《奇门法窍》卷十八·九字经中五; 《奇门旨归》卷二·九星
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·置闰; 《御定奇门宝鉴》卷二·定局; 《奇门遁甲统宗》卷三·定局
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

  **DV-9** (qimen): Zhi-run monitoring and execution intervals distinguished vs. conflated
  - Default side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·监阅; 《御定奇门宝鉴》卷三·监阅; 《奇门遁甲统宗》卷二·监阅
  - Variant side: `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
    - Loci: 《遁甲演义》卷二·执行; 《御定奇门宝鉴》卷三·执行
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 2)

---

## R-004 — eightGods = "baihu_xuanwu"

- **Locus:** Eight-spirits (八神) set — Baihu–Xuanwu vs. Gouchen–Zhuque
- **Schools (3):** chaibu, zhirun, yinyang
- **Status:** verified
- **Sources:** `S09` (景祐遁甲符应经三卷), `S21` (奇门遁甲秘笈大全三十卷), `S28` (奇门遁甲统宗十二卷)
- **Folio:** 见《景祐遁甲符应经》卷二·八神、《秘笈大全》卷三·九神、《御定奇门宝鉴》卷四·九神（版本级，待细化）
- **Divergence refs:** DV-15

  **DV-15** (qimen): Court 勾陳/朱雀 set vs. 白虎/玄武 set vs. ninefold with 太常
  - Default side: `S09` (景祐遁甲符应经三卷), `S19` (武备志卷一百十四"占度载·奇门"), `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S31` (奇门法窍八卷)
    - Loci: 《景祐遁甲符应经》卷二·八神; 《武备志·奇门》卷一百十四; 《古今图书集成·奇门部》卷首·八神; 《奇门法窍》卷十八·八神
  - Variant side: `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴), `S36` (奇门旨归三十八卷)
    - Loci: 《秘笈大全》卷三·九神; 《御定奇门宝鉴》卷四·九神; 《奇门旨归》卷二·九神含太常
  - Type: inter-school
  - Verification: verified≥3 / single (default: 4, variant: 3)

---

## R-005 — eightGods = "gouchen_zhuque"

- **Locus:** Eight-spirits (八神) set — Baihu–Xuanwu vs. Gouchen–Zhuque
- **Schools (1):** zhangshi
- **Status:** corroborated
- **Sources:** `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门鸣法》卷二、《奇门旨归》卷二（版本级，待细化）
- **Divergence refs:** DV-15

  **DV-15** (qimen): Court 勾陳/朱雀 set vs. 白虎/玄武 set vs. ninefold with 太常
  - Default side: `S09` (景祐遁甲符应经三卷), `S19` (武备志卷一百十四"占度载·奇门"), `S25` (古今图书集成·博物汇编·艺术典·奇门部), `S31` (奇门法窍八卷)
    - Loci: 《景祐遁甲符应经》卷二·八神; 《武备志·奇门》卷一百十四; 《古今图书集成·奇门部》卷首·八神; 《奇门法窍》卷十八·八神
  - Variant side: `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴), `S36` (奇门旨归三十八卷)
    - Loci: 《秘笈大全》卷三·九神; 《御定奇门宝鉴》卷四·九神; 《奇门旨归》卷二·九神含太常
  - Type: inter-school
  - Verification: verified≥3 / single (default: 4, variant: 3)

---

## R-006 — jiGong = "gen8"

- **Locus:** Centre-palace (中五宫) residency rule
- **Schools (1):** zhangshi
- **Status:** singular
- **Sources:** `S31` (奇门法窍八卷)
- **Folio:** 《奇门法窍》卷十八
- **Divergence refs:** DV-4

  **DV-4** (qimen): Centre stem kept on earth plate vs. appended to palace 2 at earth-plate stage
  - Default side: `S09` (景祐遁甲符应经三卷), `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴)
    - Loci: 《景祐遁甲符应经》卷二·地盘; 《秘笈大全》卷二·地盘; 《御定奇门宝鉴·诠》卷二·地盘
  - Variant side: `S18` (遁甲演义二卷), `S21` (奇门遁甲秘笈大全三十卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·地盘; 《秘笈大全》卷二·地盘; 《奇门遁甲统宗》卷三·地盘
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

---

## R-007 — jiGong = "kun2"

- **Locus:** Centre-palace (中五宫) residency rule
- **Schools (6):** chaibu, zhirun, faqiao, zhigui, maoshan_feipan, mingfa
- **Status:** verified
- **Sources:** `S09` (景祐遁甲符应经三卷), `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷)
- **Folio:** 见《景祐遁甲符应经》卷二·地盘、《秘笈大全》卷二·地盘、《御定奇门宝鉴》卷二·地盘（版本级，待细化）
- **Divergence refs:** DV-4

  **DV-4** (qimen): Centre stem kept on earth plate vs. appended to palace 2 at earth-plate stage
  - Default side: `S09` (景祐遁甲符应经三卷), `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴)
    - Loci: 《景祐遁甲符应经》卷二·地盘; 《秘笈大全》卷二·地盘; 《御定奇门宝鉴·诠》卷二·地盘
  - Variant side: `S18` (遁甲演义二卷), `S21` (奇门遁甲秘笈大全三十卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·地盘; 《秘笈大全》卷二·地盘; 《奇门遁甲统宗》卷三·地盘
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

---

## R-008 — jiGong = "yang_gen_yin_kun"

- **Locus:** Centre-palace (中五宫) residency rule
- **Schools (1):** yinyang
- **Status:** corroborated
- **Sources:** `S09` (景祐遁甲符应经三卷), `S20` (造命宗镜集十二卷)
- **Folio:** 见《景祐遁甲符应经》相关卷、《造命宗镜集》（版本级，待细化）
- **Divergence refs:** DV-4

  **DV-4** (qimen): Centre stem kept on earth plate vs. appended to palace 2 at earth-plate stage
  - Default side: `S09` (景祐遁甲符应经三卷), `S21` (奇门遁甲秘笈大全三十卷), `S24` (御定奇门宝鉴)
    - Loci: 《景祐遁甲符应经》卷二·地盘; 《秘笈大全》卷二·地盘; 《御定奇门宝鉴·诠》卷二·地盘
  - Variant side: `S18` (遁甲演义二卷), `S21` (奇门遁甲秘笈大全三十卷), `S28` (奇门遁甲统宗十二卷)
    - Loci: 《遁甲演义》卷二·地盘; 《秘笈大全》卷二·地盘; 《奇门遁甲统宗》卷三·地盘
  - Type: inter-school
  - Verification: verified≥3 (default: 3, variant: 3)

---

## R-009 — kongwangBy = "rizhu"

- **Locus:** Void (空亡) determination basis — hour pillar vs. day pillar
- **Schools (1):** maoshan_feipan
- **Status:** singular
- **Sources:** `S26` (烟波钓叟歌直解)
- **Folio:** 《烟波钓叟歌直解》卷二
- **Divergence refs:** DV-17

  **DV-17** (qimen): Void read from hour pillar (six sources, incl. four Qing manuals) vs. day pillar (Mao-shan)
  - Default side: `S09` (景祐遁甲符应经三卷), `S16` (烟波钓叟歌), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
    - Loci: 《景祐遁甲符应经》卷二·空亡; 《烟波钓叟歌句解》卷一·空亡; 《御定奇门宝鉴》卷五·空亡; 《奇门遁甲统宗》卷五·空亡; 《奇门法窍》卷十八·空亡; 《奇门旨归》卷五·空亡
  - Variant side: `S26` (烟波钓叟歌直解)
    - Loci: 《烟波钓叟歌直解》卷二·茅山注
  - Type: inter-school
  - Verification: verified≥3 (default: 6, variant: 1)

---

## R-010 — kongwangBy = "shizhu"

- **Locus:** Void (空亡) determination basis — hour pillar vs. day pillar
- **Schools (3):** faqiao, zhigui, mingfa
- **Status:** verified
- **Sources:** `S09` (景祐遁甲符应经三卷), `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《景祐遁甲符应经》卷二·空亡、《遁甲演义》、《御定奇门宝鉴》卷五·空亡等（版本级，待细化）
- **Divergence refs:** DV-17

  **DV-17** (qimen): Void read from hour pillar (six sources, incl. four Qing manuals) vs. day pillar (Mao-shan)
  - Default side: `S09` (景祐遁甲符应经三卷), `S16` (烟波钓叟歌), `S24` (御定奇门宝鉴), `S28` (奇门遁甲统宗十二卷), `S31` (奇门法窍八卷), `S36` (奇门旨归三十八卷)
    - Loci: 《景祐遁甲符应经》卷二·空亡; 《烟波钓叟歌句解》卷一·空亡; 《御定奇门宝鉴》卷五·空亡; 《奇门遁甲统宗》卷五·空亡; 《奇门法窍》卷十八·空亡; 《奇门旨归》卷五·空亡
  - Variant side: `S26` (烟波钓叟歌直解)
    - Loci: 《烟波钓叟歌直解》卷二·茅山注
  - Type: inter-school
  - Verification: verified≥3 (default: 6, variant: 1)

---

## R-011 — menFeiBu = "jump5"

- **Locus:** Eight-gate flying-into-centre (入中) method — jump-5 vs. pass-5
- **Schools (1):** faqiao
- **Status:** singular
- **Sources:** `S31` (奇门法窍八卷)
- **Folio:** 《奇门法窍》卷十八
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-012 — menFeiBu = "pass5"

- **Locus:** Eight-gate flying-into-centre (入中) method — jump-5 vs. pass-5
- **Schools (3):** zhigui, maoshan_feipan, mingfa
- **Status:** corroborated
- **Sources:** `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门旨归》卷二、《奇门鸣法》卷二、《烟波钓叟歌直解》（版本级，待细化）
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-013 — menOrder = "yang_shun_yin_ni"

- **Locus:** Eight-gate rotation order (flying plate)
- **Schools (4):** faqiao, zhigui, maoshan_feipan, mingfa
- **Status:** verified
- **Sources:** `S31` (奇门法窍八卷), `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门法窍》卷十八、《奇门旨归》卷二、《烟波钓叟歌直解》（版本级，待细化）

---

## R-014 — shenFeiBu = "bagua"

- **Locus:** Spirit flying-placement (神飞布) method — Eight-trigram vs. Nine-palace layout
- **Schools (1):** faqiao
- **Status:** singular
- **Sources:** `S31` (奇门法窍八卷)
- **Folio:** 《奇门法窍》卷十八

---

## R-015 — shenFeiBu = "jiugong"

- **Locus:** Spirit flying-placement (神飞布) method — Eight-trigram vs. Nine-palace layout
- **Schools (3):** zhigui, maoshan_feipan, mingfa
- **Status:** verified
- **Sources:** `S36` (奇门旨归三十八卷), `S26` (烟波钓叟歌直解), `S32` (奇门鸣法二卷)
- **Folio:** 见《奇门旨归》卷二、《烟波钓叟歌直解》、《奇门鸣法》卷二（版本级，待细化）

---

## R-016 — shenNames = "fixed_baihu"

- **Locus:** Spirit naming convention — fixed vs. swapped by yin/yang
- **Schools (1):** mingfa
- **Status:** singular
- **Sources:** `S32` (奇门鸣法二卷)
- **Folio:** 《奇门鸣法》卷二
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-017 — shenNames = "fixed_zhuque"

- **Locus:** Spirit naming convention — fixed vs. swapped by yin/yang
- **Schools (1):** faqiao
- **Status:** singular
- **Sources:** `S31` (奇门法窍八卷)
- **Folio:** 《奇门法窍》卷十八
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-018 — shenNames = "swap"

- **Locus:** Spirit naming convention — fixed vs. swapped by yin/yang
- **Schools (2):** zhigui, maoshan_feipan
- **Status:** singular
- **Sources:** `S36` (奇门旨归三十八卷)
- **Folio:** 《奇门旨归》卷二
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-019 — shenSystem = "8gods"

- **Locus:** Spirit system — 8-spirit vs. 9-spirit (incl. Taiyang)
- **Schools (1):** faqiao
- **Status:** singular
- **Sources:** `S31` (奇门法窍八卷)
- **Folio:** 《奇门法窍》卷十八
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-020 — shenSystem = "9gods"

- **Locus:** Spirit system — 8-spirit vs. 9-spirit (incl. Taiyang)
- **Schools (3):** zhigui, maoshan_feipan, mingfa
- **Status:** corroborated
- **Sources:** `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门鸣法》卷二、《奇门旨归》卷二（版本级，待细化）
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---

## R-021 — xingOrder = "constant_shun"

- **Locus:** Nine-star rotation order (constant forward vs. forward-on-yang/reverse-on-yin)
- **Schools (4):** chaibu, zhirun, zhangshi, yinyang
- **Status:** verified
- **Sources:** `S16` (烟波钓叟歌), `S18` (遁甲演义二卷), `S24` (御定奇门宝鉴)
- **Folio:** 见《秘笈大全》相关卷、《遁甲演义》、《御定奇门宝鉴》（版本级，待细化）

---

## R-022 — xingOrder = "yang_shun_yin_ni"

- **Locus:** Nine-star rotation order (constant forward vs. forward-on-yang/reverse-on-yin)
- **Schools (4):** faqiao, zhigui, maoshan_feipan, mingfa
- **Status:** verified
- **Sources:** `S31` (奇门法窍八卷), `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门法窍》卷十八、《奇门旨归》卷二、《烟波钓叟歌直解》（版本级，待细化）

---

## R-023 — zhongGong = "independent"

- **Locus:** Centre-palace (天禽) handling — independent vs. resident
- **Schools (4):** faqiao, zhigui, maoshan_feipan, mingfa
- **Status:** verified
- **Sources:** `S31` (奇门法窍八卷), `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
- **Folio:** 见《奇门法窍》卷十八、《奇门旨归》卷二、《烟波钓叟歌直解》（版本级，待细化）
- **Divergence refs:** DV-8

  **DV-8** (qimen): Flying-plate 'no residence' vs. 奇門法竅 opposing only fixed residence
  - Default side: `S32` (奇门鸣法二卷), `S36` (奇门旨归三十八卷)
    - Loci: 《奇门鸣法》卷二·天盘; 《奇门旨归》卷二·天盘居官
  - Variant side: `S31` (奇门法窍八卷)
    - Loci: 《奇门法窍》卷十八·天盘居官
  - Type: inter-school
  - Verification: corroborated (default: 2, variant: 1)

---
