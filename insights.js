// Real-word segmentation + PII/Name mosaic masking + concise #Emotion tags for Breakage.
// Zero chicken-soup filler words. Your actual words take center stage; names & numbers are masked.

export const DIMENSIONS = [
  { id: 'work', zh: '职场内耗', shortZh: '职场', en: 'Work Burnout', shortEn: 'Work' },
  { id: 'exhaustion', zh: '疲惫过载', shortZh: '疲惫', en: 'Exhaustion', shortEn: 'Drained' },
  { id: 'anger', zh: '烦躁火大', shortZh: '火大', en: 'Frustration', shortEn: 'Fury' },
  { id: 'anxiety', zh: '紧绷焦虑', shortZh: '焦虑', en: 'Anxiety', shortEn: 'Anxious' },
  { id: 'grievance', zh: '委屈心酸', shortZh: '委屈', en: 'Grievance', shortEn: 'Hurt' },
  { id: 'selfDoubt', zh: '自我苛责', shortZh: '自责', en: 'Self-Doubt', shortEn: 'Guilt' }
]

const EMOTION_RULES = [
  // 1. 疲惫过载 (Exhaustion / Burnout / Late-night emo)
  { dim: 'exhaustion', w: 2.6, re: /心累|好累|太累|累死|累麻|疲惫|疲劳|撑不住|扛不住|顶不住|崩溃|破防|失眠|睡不着|熬夜|凌晨|半夜|通宵|麻了|麻木|躺平|摆烂|没力气|没电|耗尽|掏空|倦怠|头疼|头痛|窒息|困死|起不来|不想动|动不了|透支|提不起劲|没精神|生无可恋|emo|tired|exhausted|drained|insomnia|burnout|overwhelmed|numb|burnt out/gi },
  { dim: 'exhaustion', w: 1.4, re: /好倦|没劲|累了|倦了|放空|发呆|浑身疼|颈椎|腰疼|睁不开眼|太困|睡不够|早八|通勤|挤地铁|sleepy|fatigue/gi },

  // 2. 烦躁火大 (Anger / Frustration / Daily Rage)
  { dim: 'anger', w: 2.6, re: /烦死|好烦|烦透|心烦|凭什么|不公平|双标|气死|气炸|火大|生气|暴躁|窝火|憋屈|离谱|扯淡|奇葩|无语|服了|傻[逼比bB×xX]|妈的|卧槽|我靠|滚|恶心|混蛋|有病|神经病|凶死|受够|忍不了|掀桌|想骂人|道德绑架|阴阳怪气|冷暴力|挑刺|针对|敷衍|推诿|耍我|angry|furious|pissed|annoying|unfair|wtf|bullshit|fed up|sick of|toxic/gi },
  { dim: 'anger', w: 1.5, re: /堵车|插队|放鸽子|吵死|噪音|装修|洒了|卡死|闪退|断网|态度差|甩脸色|摆臭脸|已读不回|不回消息|催命|催死|啰嗦|管太多|破事|烂人|糟心|烦人|讨厌|烦死了|气死了/gi },

  // 3. 职场内耗 (Work / Boss / Corporate Burnout)
  { dim: 'work', w: 2.6, re: /背锅|甩锅|加班|周报|日报|月报|调休|996|007|开会|对齐|复盘|赋能|抓手|拉通|画饼|大饼|老板|领导|主管|经理|总监|\*总|\*经理|\*主管|甲方|客户|同事|辞职|裸辞|罢工|上班|绩效|KPI|OKR|考勤|打卡|工资|降薪|裁员|优化|内卷|改方案|改需求|改PPT|方案|需求|PPT|汇报|述职|职场|公司|工位|boss|meeting|overtime|work|deadline|quit|layoff|coworker|client|salary/gi },
  { dim: 'work', w: 1.5, re: /项目|上线|排期|联调|提测|发版|修bug|写代码|写文档|改稿|审稿|返工|催进度|赶进度|下班|年终奖|试用期|转正|实习|兼职|打工|牛马/gi },

  // 4. 紧绷焦虑 (Anxiety / Pressure / Money / Study / Future)
  { dim: 'anxiety', w: 2.6, re: /焦虑|心慌|慌张|紧绷|紧张|担心|担忧|害怕|恐惧|万一|完蛋|来不及|赶不上|迷茫|前途|未来|压力|亚历山大|房租|房贷|车贷|信用卡|花呗|还债|没钱|缺钱|好穷|账单|胡思乱想|内耗|精神内耗|论文|开题|答辩|查重|考试|考研|考公|挂了|挂科|面试|求职|找工作|投简历|秋招|春招|毕设|DDL|体检|催婚|相亲|失控|anxious|worried|panic|stress|broke|overthinking|nervous|scared|debt|rent|exam|interview/gi },
  { dim: 'anxiety', w: 1.5, re: /怎么办|来不及了|赶不完|写不完|改不完|没着落|不确定|拖延|截止|倒计时|存款|花钱|物价|通胀|年龄|年纪|生病|医院|发烧|科目[一二三四1234]|延毕|绩点|GPA/gi },

  // 5. 委屈心酸 (Grievance / Hurt / Loneliness / Relationships / Family)
  { dim: 'grievance', w: 2.6, re: /委屈|心酸|鼻酸|想哭|哭了|大哭|掉泪|流泪|眼泪|孤独|孤单|寂寞|没人懂|没人管|没人疼|没人理解|一个人|失望|心寒|心凉|心碎|难过|伤心|难受|被忽视|被误解|不被理解|算了吧|前任|分手|失恋|吵架|冷战|拉黑|删除|单恋|暗恋|原生家庭|偏心|不被爱|lonely|alone|cry|tears|hurt|disappointed|breakup|heartbroken|sad|ignored|misunderstood/gi },
  { dim: 'grievance', w: 1.5, re: /父母|爸妈|家里|对象|男友|女友|老公|老婆|闺蜜|朋友|室友|白干|白费|不值得|寒心|敷衍我|不在乎|无所谓|忽略|孤立|排挤|想家/gi },

  // 6. 自我苛责 (Self-Doubt / Guilt / Regret / Imposter)
  { dim: 'selfDoubt', w: 2.6, re: /没用|废物|垃圾|差劲|糟糕|太蠢|好蠢|笨死|搞砸|做错|失误|后悔|懊悔|自责|愧疚|内疚|讨好|敏感|玻璃心|不够好|配不上|不配|失败|挫败|自卑|社恐|我好菜|太菜|不争气|恨自己|讨厌自己|对不起|连累|拖后腿|useless|regret|guilt|insecure|messed up|failure|worthless|stupid|hate myself|imposter/gi },
  { dim: 'selfDoubt', w: 1.5, re: /做不到|不行|没出息|没救|太弱|笨手笨脚|记性差|又忘了|又迟到|控制不住|管不住自己|自制力|白活|虚度/gi }
]

// Strict single-character Chinese surnames for title/name mosaic masking (excludes common adjectives like 老/大/小/高/白/黄 where ambiguous unless paired with title)
const SURNAME_CHARS = '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳史唐费薛雷贺倪汤滕殷罗毕郝安常乐于时傅卞齐康伍余顾孟穆萧尹姚邵汪祁毛禹狄贝臧计成戴宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季贾路江童颜郭梅盛林钟徐邱骆高夏蔡田樊胡凌霍万柯卢莫房裘解应丁邓单杭洪包左石崔吉龚程邢裴陆荣翁荀惠甄封储松井段富巫焦巴牧山谷车侯全班秋仲伊宫宁仇甘厉祖武符刘景詹龙叶司黎薄白蒲从索赖卓屠池乔闻党翟谭劳姬申冉郦桑桂牛寿通边燕浦尚农温庄晏柴瞿阎慕连习艾容向古易慎戈廖终居步耿弘匡寇广禄东欧沃蔚越隆师巩聂晁敖冷辛阚那简饶曾沙养鞠须巢关查荆游权盖公'
const TITLE_SUFFIX = '总|经理|总监|主管|主任|老师|导师|教授|老板|医生|大夫|教练|队长|科长|处长|局长|院长|校长|班长|组长|工|导|哥|姐'

const TITLE_FALSE_POSITIVES = new Set([
  '老总', '总经理', '总监', '总工', '总导', '总教练', '主管', '主任', '班主任',
  '大姐', '大哥', '小姐', '小哥', '老哥', '老姐', '男医生', '女医生', '男老师', '女老师', '男教练', '女教练'
])

const PREFIX_NAME_FALSE_POSITIVES = new Set([
  '老板', '老师', '老婆', '老公', '老天', '老娘', '老子', '老家', '老实', '老是', '老年', '老友', '老大', '老二', '老三', '老鼠', '老虎',
  '小时', '小心', '小事', '小丑', '小孩', '小说', '小组', '小区', '小猫', '小狗', '小吃', '小店', '小钱', '小红', '小蓝', '小白', '小黑',
  '阿姨', '阿猫', '阿狗'
])

const COMMON_AFTER_PREP = new Set([
  '老板', '领导', '同事', '客户', '甲方', '朋友', '家人', '父母', '爸妈', '妈妈', '爸爸', '对象', '前任', '室友', '同学', '老师', '导师', '教练', '医生', '自己', '别人', '大家', '他们', '她们', '公司', '世界', '生活'
])

const ZH_STOP_WORDS = new Set([
  '今天', '明天', '昨天', '今晚', '今早', '刚才', '现在', '最近', '每天', '天天', '一天', '半天', '今年', '明年', '去年',
  '自己', '我们', '你们', '他们', '她们', '它们', '别人', '大家', '人家', '个人', '某人',
  '什么', '怎么', '怎样', '为什么', '为啥', '干嘛', '哪里', '哪儿', '哪个', '哪些', '这么', '那么', '多么',
  '这个', '那个', '这些', '那些', '这里', '那里', '这样', '那样', '这种', '那种',
  '一个', '一些', '一下', '一点', '一种', '一起', '一直', '一定', '一样', '一般', '一边', '一会儿',
  '已经', '还是', '就是', '只是', '可是', '但是', '不过', '虽然', '因为', '所以', '如果', '要是', '或者', '而且', '并且', '然后', '接着', '于是', '结果',
  '总是', '老是', '又要', '又是', '还要', '还得', '都在', '也在', '还在', '又在', '让我', '叫我', '给我', '替我', '害我', '把我', '交了',
  '可以', '可能', '应该', '需要', '必须', '能够', '愿意', '打算', '准备', '开始', '继续', '决定',
  '觉得', '感觉', '以为', '认为', '知道', '明白', '发现', '看到', '看见', '听到', '听见', '告诉', '希望',
  '出来', '进去', '进来', '出去', '起来', '下来', '上去', '上来', '下去', '过来', '过去', '回来', '回去',
  '没有', '不是', '不会', '不能', '不要', '不用', '不必', '没法', '无法', '未曾',
  '真的', '真是', '真是的', '特别', '非常', '十分', '相当', '比较', '有点', '稍微', '几乎', '简直', '完全', '根本', '实在', '确实', '居然', '竟然', '到底', '终于', '其实', '反正', '明明', '偏偏', '简直是',
  '东西', '事情', '时候', '时间', '地方', '方面', '情况', '样子', '意思', '问题', '部分', '全部', '所有'
])

const EN_STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'have', 'from', 'they', 'them', 'their', 'what', 'when', 'where', 'which', 'while',
  'just', 'really', 'very', 'much', 'more', 'most', 'some', 'only', 'also', 'even', 'still', 'again', 'today', 'tonight', 'yesterday',
  'feel', 'feeling', 'felt', 'want', 'wanted', 'need', 'know', 'think', 'like', 'make', 'made', 'getting', 'going', 'been', 'were',
  'dont', 'cant', 'wont', 'didnt', 'isnt', 'arent', 'wasnt', 'im', 'ive', 'id', 'you', 'your', 'mine', 'myself', 'into', 'over', 'about', 'after', 'before', 'because'
])

const LEGACY_FAKE_WORDS = new Set([
  '摔个痛快', '烟消云散', '拒绝内耗', '放过自己', '情绪清零', '深呼吸', '破而后立', '不必讨好',
  '无名火', '闷在心里', '说不出口', '闷声叹气', '一团乱麻'
])

const zhSegmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
  : null

/**
 * Redact PII (phone numbers, long IDs, emails, @handles, personal names & Surname+Title) with mosaic `*`.
 * Example:
 *  - "张总13812345678又让我改方案" -> "*总 138**** 又让我改方案" (digits stripped from cloud, "*总" kept!)
 *  - "跟林晓明吵架" -> "跟某**吵架"
 *  - "@alex_99 发邮件 a@b.com" -> "@*** 发邮件 "
 */
export function redactPrivacy(raw) {
  if (!raw) return ''
  let s = String(raw)

  // 1. Strip URLs & Emails
  s = s.replace(/https?:\/\/\S+/gi, ' ')
  s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ')

  // 2. Mask @handles
  s = s.replace(/@[\w\u4e00-\u9fa5.-]{1,20}/g, ' @*** ')

  // 3. Mask mobile numbers (11 digits) & 5+ digit numbers (QQ / WeChat / ID / Room / Money accounts)
  s = s.replace(/1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}/g, match => ` ${match.slice(0, 3)}**** `)
  s = s.replace(/(?:微信号?|wx|WeChat|QQ|qq)[:：\s]*[A-Za-z0-9_-]{5,24}/g, ' *** ')
  s = s.replace(/\d{5,}/g, ' *** ')

  // 4. Mask Surname + Title ("张总" -> "*总", "李老师" -> "*老师", "王经理" -> "*经理", "刘导" -> "*导")
  const titleRe = new RegExp(`([${SURNAME_CHARS}])(${TITLE_SUFFIX})(?![理监管道师练])`, 'g')
  s = s.replace(titleRe, (full, _sur, title) => {
    if (TITLE_FALSE_POSITIVES.has(full)) return full
    return ` *${title} `
  })

  // 5. Mask "老X / 小X / 阿X" ("老张" -> "老*", "小李" -> "小*")
  const prefixNameRe = new RegExp(`(老|小|阿)([${SURNAME_CHARS}])`, 'g')
  s = s.replace(prefixNameRe, (full, pre) => {
    if (PREFIX_NAME_FALSE_POSITIVES.has(full)) return full
    return ` ${pre}* `
  })

  // 6. Mask "姓X的" ("姓张的" -> "姓*的")
  const xingRe = new RegExp(`姓([${SURNAME_CHARS}])(?=的)`, 'g')
  s = s.replace(xingRe, '姓*')

  // 7. Mask explicitly introduced 2–3 char Chinese full names after relational prepositions ("跟林晓明吵架" -> "跟某**吵架")
  const fullNameRe = new RegExp(
    `(和|跟|被|给|替|帮|对|向|找|叫)([${SURNAME_CHARS}][\u4e00-\u9fa5]{1,2})(?=(?:吵|闹|说|讲|聊|发|打|骂|气|甩|背|催|逼|冷|分|谈|在|又|总|老|都|也|还|不|没|的|了|，|。|！|？|\\s|$))`,
    'g'
  )
  s = s.replace(fullNameRe, (full, prep, candidate) => {
    if (COMMON_AFTER_PREP.has(candidate) || ZH_STOP_WORDS.has(candidate)) return full
    // Avoid masking if candidate ends with an obvious verb/particle
    if (/[了着过呢吧啊呀吗的得地]$/.test(candidate)) return full
    return `${prep}${'*'.repeat(candidate.length)}`
  })

  return s
}

function guessWordDim(word) {
  for (const rule of EMOTION_RULES) {
    rule.re.lastIndex = 0
    if (rule.re.test(word)) return rule.dim
  }
  return null
}

/**
 * Extract authentic user words & colloquial phrases + a small number of matched #Emotion summary tags.
 * Returns { words: [{ zh, en, dim, score, kind: 'raw' }], emotions: [{ zh, en, dim, score, kind: 'emotion' }] }
 */
export function analyzeRants(rants, beforeWeight = 4) {
  const cleanList = (rants || []).map(s => String(s || '').trim()).filter(Boolean)
  const wordMap = new Map()
  const dimScores = {}
  DIMENSIONS.forEach(d => { dimScores[d.id] = 0 })

  const addWord = (rawToken, weight = 2) => {
    const token = rawToken.trim()
    if (!token || token === '***' || /^\*+$/.test(token)) return
    // Do not include masked bare phone numbers in the visual word cloud, keep masked people/titles like "*总", "老*", "@***"
    if (/^\d+\*+$/.test(token)) return
    if (ZH_STOP_WORDS.has(token) || EN_STOP_WORDS.has(token.toLowerCase())) return
    if (/^\d{1,2}$/.test(token)) return // Skip bare 1-2 digit numbers like "1", "2"

    const key = /^[A-Za-z]+$/.test(token)
      ? (token.length <= 4 && token === token.toUpperCase() ? token : token.toLowerCase())
      : token

    const prev = wordMap.get(key)
    if (prev) {
      prev.score += weight
    } else {
      wordMap.set(key, {
        zh: key,
        en: key,
        dim: guessWordDim(key),
        score: weight,
        kind: 'raw'
      })
    }
  }

  for (const rawLine of cleanList) {
    // Score emotional dimensions on redacted line
    const masked = redactPrivacy(rawLine)

    let lineMatched = false
    for (const rule of EMOTION_RULES) {
      rule.re.lastIndex = 0
      const m = masked.match(rule.re)
      if (m && m.length) {
        dimScores[rule.dim] += rule.w * Math.min(3, m.length)
        lineMatched = true
      }
    }

    // Punctuation intensity cues: repeated "!!" / "！？" signals acute frustration; "..." / "。。。" signals exhaustion/grievance
    if (/[!！]{2,}|[?？][!！]|[!！][?？]/.test(rawLine)) {
      dimScores.anger += lineMatched ? 1.2 : 1.8
    }
    if (/[…]{1,}|\.{3,}|。{2,}/.test(rawLine) && !dimScores.anger) {
      dimScores.exhaustion += 0.9
      dimScores.grievance += 0.7
    }

    // Preserve masked title/person tokens ("*总", "*经理", "老*", "小*", "姓*")
    const maskedTitles = masked.match(/\*(?:总|经理|总监|主管|主任|老师|导师|教授|老板|医生|大夫|教练|队长|科长|处长|局长|院长|校长|班长|组长|工|导|哥|姐)|(?:老|小|阿)\*|姓\*/g) || []
    for (const mt of maskedTitles) addWord(mt, 2.8)

    // Remove masked placeholders before phrase & word segmentation so `*` doesn't glue to neighbors
    let workStr = masked
      .replace(/@\*\*\*|\d+\*{3,}|\*{2,}/g, ' ')
      .replace(/\*(?:总|经理|总监|主管|主任|老师|导师|教授|老板|医生|大夫|教练|队长|科长|处长|局长|院长|校长|班长|组长|工|导|哥|姐)|(?:老|小|阿)\*|姓\*/g, ' ')

    // Track phrases extracted on this line so we don't redundantly double-add sub-pieces on the same occurrence
    const coveredSpans = []
    const collectPhrases = (regex, weight = 3, keepTrailingLe = false) => {
      regex.lastIndex = 0
      let match
      while ((match = regex.exec(workStr)) !== null) {
        const phrase = keepTrailingLe
          ? match[0]
          : (match[0].replace(/[了啊呀呢吧]+$/, '') || match[0])
        if (phrase.length >= 2 && phrase.length <= 6 && !ZH_STOP_WORDS.has(phrase)) {
          addWord(phrase, weight)
          coveredSpans.push([match.index, match.index + match[0].length])
        }
      }
    }

    // 1. V + 不 + 1-char complement ("写不完", "改不完", "睡不着", "撑不住", "买不起", "受不了", "搞不定", "看不懂")
    collectPhrases(/(?![了的也又都还却就才真好太])[\u4e00-\u9fa5]不[完着住起了定懂动下出上开过通消饱好清明成到及掉走]/g, 3.2, true)
    // 2. "没 + Noun/Adj" ("没钱", "没用", "没救", "没空", "没劲", "没人懂", "没力气", "没希望")
    collectPhrases(/没(?:钱|用|救|空|劲|人懂|力气|希望|出息|意思|胃口|精神|耐心)/g, 3.1)
    // 3. "不想X / 不敢X / 讨厌X / 害怕X" ("不想上班", "不想干", "不想动", "讨厌开会")
    collectPhrases(/(?:不想|不敢|不愿|懒得|讨厌|害怕)[\u4e00-\u9fa5]{1,2}/g, 3.1)
    // 4. "X死了 / X透了 / X疯了 / X爆了 / X崩了" — keep natural trailing "了"! ("烦死了", "凶死了", "累死了", "气死了", "烦透了")
    collectPhrases(/(?![了的也又都还])[\u4e00-\u9fa5]{1,2}(?:死了|透了|疯了|爆了|崩了)/g, 3.0, true)
    // 5. Colloquial 2-char slang & compound verbs that ICU Segmenter sometimes splits ("背锅", "甩锅", "画饼", "破防", "内耗", "躺平", "摆烂", "裸辞", "挂科", "压线", "科目三", "倒车入库")
    collectPhrases(/科目[一二三四1234]|倒车入库|侧方停车|背锅|甩锅|画饼|大饼|破防|内耗|躺平|摆烂|裸辞|挂科|延毕|压线|水逆|甲流|失恋|断崖|PUA|pua/g, 3.2)
    // 6. Verb + Concrete Target ("改方案", "改需求", "改PPT", "写论文", "写周报", "还房贷", "赶进度", "催进度", "背黑锅", "修bug")
    collectPhrases(/(?:改|写|赶|背|甩|催|熬|加|开|做|调|修|查|还|交)(?:方案|需求|论文|毕设|代码|周报|日报|报告|文档|进度|黑锅|房贷|房租|大饼|PPT|ppt|bug|BUG)/g, 3.2)
    // 7. "好X / 太X" short mood cries ("好累", "好烦", "好难", "好焦虑", "好委屈", "太难了", "太累了", "太离谱")
    collectPhrases(/(?:好|太)(?:累|烦|难|苦|惨|气|困|饿|穷|焦虑|委屈|崩溃|痛苦|离谱|无语|窒息|疲惫|迷茫|绝望|心累)了?/g, 2.8, true)

    const isCovered = (start, end) =>
      coveredSpans.some(([a, b]) => start >= a && end <= b)

    // 6. Native Intl.Segmenter real-word segmentation for ANY topic (driving test, thesis, health, rent, games, etc.)
    if (zhSegmenter) {
      for (const seg of zhSegmenter.segment(workStr)) {
        if (!seg.isWordLike) continue
        const tok = seg.segment.trim()
        const start = seg.index
        const end = start + seg.segment.length
        if (isCovered(start, end)) continue

        if (/^[\u4e00-\u9fa5]+$/.test(tok)) {
          if (tok.length >= 2 && tok.length <= 6) {
            addWord(tok, 2.6)
          }
        } else if (/^[A-Za-z0-9_-]+$/.test(tok)) {
          if (tok.length >= 2 && tok.length <= 16) {
            addWord(tok, 2.6)
          }
        }
      }
    } else {
      // Fallback tokenizer if Intl.Segmenter is unavailable
      const fallbackTokens = workStr.match(/[\u4e00-\u9fa5]{2,5}|[A-Za-z0-9]{2,15}/g) || []
      fallbackTokens.forEach(tok => addWord(tok, 2.5))
    }

    // 7. If a short punchy clause (2–5 chars, e.g. "水逆", "又挂科") produced nothing yet, keep the cleaned short clause directly
    const clauses = workStr.split(/[，。！？、；,.!?;:\s]+/).map(c => c.trim()).filter(Boolean)
    for (const cl of clauses) {
      const stripped = cl.replace(/^(?:真的|真是|今天|现在|又|也|还|好|太)+|[了啊呀呢吧嘛]+$/g, '')
      if (/^[\u4e00-\u9fa5]{2,5}$/.test(stripped) && !ZH_STOP_WORDS.has(stripped)) {
        if (![...wordMap.keys()].some(k => k.includes(stripped) || stripped.includes(k))) {
          addWord(stripped, 2.4)
        }
      }
    }
  }

  const words = [...wordMap.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 14)

  // Build at most 2 genuinely matched #Emotion summary tags (ZERO unmatched filler tags!)
  const emotions = DIMENSIONS
    .filter(d => dimScores[d.id] > 0)
    .sort((a, b) => dimScores[b.id] - dimScores[a.id])
    .slice(0, 2)
    .map(d => ({
      zh: `#${d.zh}`,
      shortZh: `#${d.shortZh}`,
      en: `#${d.en}`,
      shortEn: `#${d.shortEn}`,
      dim: d.id,
      score: Math.min(2.2, 0.9 + dimScores[d.id] * 0.2),
      kind: 'emotion'
    }))

  return { words, emotions, dimScores }
}

export function inferBeforeWeight(rants, vasesSmashed = 1) {
  const { words, emotions } = analyzeRants(rants, 4)
  if (rants.length >= 3 || vasesSmashed >= 4 || emotions.length >= 2) return 5
  if (rants.length >= 1 || vasesSmashed >= 2 || words.length >= 2) return 4
  return 3
}

export function summarizeRecords(records, en = false) {
  const cutoff = Date.now() - 14 * 86400000
  const recent = records.filter(r => r.time >= cutoff)
  const source = recent.length ? recent : records

  let vasesSmashed = 0
  let sumBefore = 0
  let sumAfter = 0
  const hours = [0, 0, 0, 0]
  const dimTotals = {}
  DIMENSIONS.forEach(d => { dimTotals[d.id] = 0 })

  const rawWordMap = new Map()
  const emotionTagMap = new Map()

  // Check if user has any modern real-word entries so we can ignore legacy preset fake tags
  const hasModernWords = source.some(r => Array.isArray(r.words) && r.words.length > 0)

  for (const r of source) {
    vasesSmashed += Number(r.vases || 1)
    const b = Number(r.before) || 4
    const a = Number(r.after) || 2
    sumBefore += b
    sumAfter += a

    const hr = new Date(r.time).getHours()
    if (hr < 5 || hr >= 22) hours[0]++
    else if (hr < 12) hours[1]++
    else if (hr < 18) hours[2]++
    else hours[3]++

    const boost = 0.8 + b * 0.18
    const hasExactDimScores = r.dimScores && typeof r.dimScores === 'object'

    if (hasExactDimScores) {
      for (const d of DIMENSIONS) {
        const sc = Number(r.dimScores[d.id]) || 0
        if (sc > 0) dimTotals[d.id] += sc * boost
      }
    }

    if (Array.isArray(r.words) && r.words.length) {
      for (const w of r.words) {
        if (!w || !w.zh || LEGACY_FAKE_WORDS.has(w.zh)) continue
        const dim = w.dim || null
        const val = (Number(w.score) || 2) * boost
        if (!hasExactDimScores && dim && dimTotals[dim] !== undefined) {
          dimTotals[dim] += val
        }
        const cur = rawWordMap.get(w.zh) || { zh: w.zh, en: w.en || w.zh, dim, value: 0, kind: 'raw' }
        cur.value += val
        rawWordMap.set(w.zh, cur)
      }
    } else if (!hasModernWords && Array.isArray(r.tags)) {
      // Graceful migration for legacy entries if no new real-word entries exist yet (still stripping fake ambient tags!)
      for (const tg of r.tags) {
        if (!tg || !tg.zh || LEGACY_FAKE_WORDS.has(tg.zh)) continue
        const dim = tg.dim || null
        const val = (Number(tg.score) || 1.5) * boost
        if (!hasExactDimScores && dim && dimTotals[dim] !== undefined) dimTotals[dim] += val
        const label = `#${tg.zh.replace(/^#/, '')}`
        const cur = emotionTagMap.get(label) || {
          zh: label,
          en: `#${(tg.en || tg.zh).replace(/^#/, '')}`,
          dim,
          value: 0,
          kind: 'emotion'
        }
        cur.value += val
        emotionTagMap.set(label, cur)
      }
    }

    if (Array.isArray(r.emotions)) {
      for (const em of r.emotions) {
        if (!em || !em.zh) continue
        const dim = em.dim || null
        const val = (Number(em.score) || 1) * 0.75
        if (!hasExactDimScores && dim && dimTotals[dim] !== undefined) dimTotals[dim] += val * 1.4
        const cur = emotionTagMap.get(em.zh) || {
          zh: em.zh,
          en: em.en || em.zh,
          dim,
          value: 0,
          kind: 'emotion'
        }
        cur.value += val
        emotionTagMap.set(em.zh, cur)
      }
    }
  }

  const count = source.length
  const reliefPct = sumBefore > 0 ? Math.round(Math.max(0, ((sumBefore - sumAfter) / sumBefore) * 100)) : 0
  const peakIdx = hours.indexOf(Math.max(...hours))
  const peakWindow = count === 0
    ? '—'
    : en
      ? ['Late Night', 'Morning', 'Afternoon', 'Evening'][peakIdx]
      : ['深夜', '上午', '午后', '夜晚'][peakIdx]

  const maxDim = Math.max(1, ...Object.values(dimTotals))
  const totalDim = Object.values(dimTotals).reduce((a, b) => a + b, 0)
  const spectrum = DIMENSIONS.map(d => ({
    ...d,
    label: en ? d.shortEn : d.shortZh,
    raw: dimTotals[d.id],
    pctOfMax: totalDim > 0 ? Math.round((dimTotals[d.id] / maxDim) * 100) : 0,
    sharePct: totalDim > 0 ? Math.round((dimTotals[d.id] / totalDim) * 100) : 0
  })).sort((a, b) => b.raw - a.raw)

  // Real user words first (dominant weight!), followed by at most 3 matched #Emotion summary badges
  const topRawWords = [...rawWordMap.values()].sort((a, b) => b.value - a.value).slice(0, 16)
  const maxRawVal = topRawWords.length ? topRawWords[0].value : 3
  const topEmotions = [...emotionTagMap.values()]
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map(em => ({
      ...em,
      // Keep emotion tags visually subordinate (smaller accent badges beside real words!)
      value: Math.min(em.value, maxRawVal * 0.42)
    }))

  // ZERO fake chicken-soup AMBIENT padding! Only real extracted words + matched #Emotion badges!
  const words = [...topRawWords, ...topEmotions]

  return {
    count,
    vasesSmashed,
    reliefPct,
    peakWindow,
    spectrum,
    words,
    hasRealWords: topRawWords.length > 0
  }
}

export function renderWordCloudPoster(canvas, summary, { theme = 'dark', hiddenWords = new Set(), en = false } = {}) {
  const W = 1080
  const H = 1350
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')

  const dark = theme === 'dark'
  const bg = dark ? '#161817' : '#f4f0e7'
  const cardBg = dark ? '#1e211f' : '#faf8f3'
  const ink = dark ? '#f2efe8' : '#1c201d'
  const muted = dark ? '#8d8980' : '#7b776e'
  const line = dark ? 'rgba(242, 239, 232, 0.10)' : 'rgba(28, 32, 29, 0.10)'
  const accent = dark ? '#de7a49' : '#a84b2b'

  c.fillStyle = bg
  c.fillRect(0, 0, W, H)

  const glow = c.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.48, 520)
  glow.addColorStop(0, dark ? 'rgba(222, 122, 73, 0.14)' : 'rgba(205, 172, 134, 0.22)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  c.fillStyle = glow
  c.fillRect(0, 0, W, H)

  const pad = 56
  c.fillStyle = cardBg
  c.strokeStyle = line
  c.lineWidth = 2
  c.beginPath()
  c.roundRect(pad, pad, W - pad * 2, H - pad * 2, 36)
  c.fill()
  c.stroke()

  // Minimalist geometric ceramic shards
  const shards = [
    [[122, 236], [166, 212], [150, 266]],
    [[918, 254], [958, 286], [906, 304]],
    [[136, 968], [184, 998], [126, 1022]],
    [[896, 944], [950, 922], [936, 984], [888, 970]]
  ]
  shards.forEach((poly, i) => {
    c.beginPath()
    poly.forEach(([px, py], idx) => (idx ? c.lineTo(px, py) : c.moveTo(px, py)))
    c.closePath()
    c.fillStyle = i % 2 === 0
      ? (dark ? 'rgba(222, 122, 73, 0.15)' : 'rgba(168, 75, 43, 0.09)')
      : (dark ? 'rgba(116, 162, 148, 0.13)' : 'rgba(77, 122, 110, 0.10)')
    c.fill()
  })

  // Header
  c.fillStyle = accent
  c.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
  c.fillText('BREAKAGE', 114, 148)

  c.fillStyle = ink
  c.font = '600 52px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif'
  c.fillText(en ? 'Shattered Words' : '被我砸碎的词', 114, 218)

  const activeWords = summary.words.filter(w => !hiddenWords.has(w.zh))

  const pal = dark
    ? { anger: '#eb8859', exhaustion: '#f2efe8', work: '#91b9de', anxiety: '#c5a9d6', grievance: '#8bc4b4', selfDoubt: '#d6c096' }
    : { anger: '#a84524', exhaustion: '#1e221f', work: '#355675', anxiety: '#654f73', grievance: '#3b695d', selfDoubt: '#786646' }

  const cx = W / 2
  const cy = 635

  if (!activeWords.length) {
    // Honest empty state if user smashed silently without typing any words yet (NO fake chicken-soup words!)
    c.save()
    c.fillStyle = muted
    c.font = '500 34px "Songti SC", "STSong", Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(
      en ? 'Silent Smash · Type a rant next time to build your cloud' : '无声碎瓶 · 输入吐槽并砸碎后将在此凝结词云',
      cx,
      cy
    )
    c.restore()
  } else {
    const rawItems = activeWords.filter(w => w.kind !== 'emotion')
    const maxVal = Math.max(...(rawItems.length ? rawItems : activeWords).map(w => w.value), 1)
    const minVal = Math.min(...activeWords.map(w => w.value), maxVal)
    const placed = []

    activeWords.forEach((item, idx) => {
      const text = en ? item.en : item.zh
      const isEmotion = item.kind === 'emotion'
      const norm = maxVal === minVal ? 0.7 : Math.max(0, Math.min(1, (item.value - minVal) / (maxVal - minVal)))

      // Real words are bold & prominent; #Emotion summary tags are compact pill annotations beside them!
      const baseSize = isEmotion
        ? 30
        : activeWords.length <= 4
          ? (idx === 0 ? 104 : 74)
          : (idx === 0 ? 94 : 42 + norm * 44)
      const size = Math.round(baseSize * (en && text.length > 8 ? 0.8 : 1))

      c.font = isEmotion
        ? `500 ${size}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`
        : `${idx < 3 || norm > 0.45 ? '700' : '600'} ${size}px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif`

      const textW = c.measureText(text).width
      const bw = textW + (isEmotion ? 52 : 38)
      const bh = size * (isEmotion ? 1.65 : 1.3)

      let bestX = cx
      let bestY = cy
      let found = false
      const startAngle = idx * 1.62 + (isEmotion ? 0.8 : 0)
      const startStep = isEmotion && rawItems.length > 0 ? 45 : 0

      for (let step = startStep; step < 580; step++) {
        const r = step * 1.82
        const theta = startAngle + step * 0.33
        const tx = cx + Math.cos(theta) * r * 1.16
        const ty = cy + Math.sin(theta) * r * 0.9
        if (tx - bw / 2 < 106 || tx + bw / 2 > W - 106 || ty - bh / 2 < 292 || ty + bh / 2 > 1008) continue
        const hit = placed.some(p => Math.abs(tx - p.x) < (bw + p.w) / 2 && Math.abs(ty - p.y) < (bh + p.h) / 2)
        if (!hit) {
          bestX = tx
          bestY = ty
          found = true
          break
        }
      }

      if (found || idx === 0) {
        placed.push({ x: bestX, y: bestY, w: bw, h: bh })
        c.save()
        const color = pal[item.dim] || ink
        if (isEmotion) {
          // Subtle pill badge frame for #Emotion summary tags
          c.fillStyle = dark ? 'rgba(242, 239, 232, 0.07)' : 'rgba(28, 32, 29, 0.055)'
          c.strokeStyle = dark ? 'rgba(242, 239, 232, 0.16)' : 'rgba(28, 32, 29, 0.14)'
          c.lineWidth = 1.5
          c.beginPath()
          c.roundRect(bestX - (textW + 34) / 2, bestY - size * 0.74, textW + 34, size * 1.48, size * 0.74)
          c.fill()
          c.stroke()
          c.fillStyle = color
          c.globalAlpha = 0.86
        } else {
          c.fillStyle = color
          c.globalAlpha = idx < 5 ? 0.98 : 0.78 + norm * 0.2
        }
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(text, bestX, bestY)
        c.restore()
      }
    })
  }

  c.strokeStyle = line
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(114, 1068)
  c.lineTo(W - 114, 1068)
  c.stroke()

  const stats = [
    { k: en ? 'BROKEN' : '已碎', v: en ? `${summary.vasesSmashed || 0}` : `${summary.vasesSmashed || 0} 件` },
    { k: en ? 'RELEASED' : '释压', v: summary.count ? `${summary.reliefPct}%` : '—' },
    { k: en ? 'PEAK' : '高频时段', v: summary.peakWindow }
  ]

  stats.forEach((st, i) => {
    const sx = 114 + i * 300
    c.fillStyle = muted
    c.font = '500 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
    c.fillText(st.k, sx, 1126)

    c.fillStyle = i === 1 ? accent : ink
    c.font = '600 42px "Songti SC", "STSong", Georgia, serif'
    c.fillText(st.v, sx, 1184)
  })
}
