// On-device breakdown analyzer & privacy-safe Word Cloud Poster for Breakage.
// Raw names, numbers, specific events, and raw quotes NEVER enter extracted tags or the share card.

export const DIMENSIONS = [
  { id: 'exhaustion', zh: '疲惫', en: 'Exhaustion' },
  { id: 'anger', zh: '火大', en: 'Fury' },
  { id: 'work', zh: '职场', en: 'Work' },
  { id: 'anxiety', zh: '焦虑', en: 'Anxiety' },
  { id: 'grievance', zh: '委屈', en: 'Hurt' },
  { id: 'selfDoubt', zh: '自责', en: 'Self-Doubt' }
]

const LEXICON = [
  // Exhaustion
  { re: /心累|好累|太累|累死|累崩|筋疲力尽|疲惫|精疲力尽|tired|exhausted|drained/gi, dim: 'exhaustion', zh: '电量耗尽', en: 'Drained', w: 2 },
  { re: /撑不住|扛不住|顶不住|快崩了|崩溃|破防|受不了|breaking down|cant take it|can't take it/gi, dim: 'exhaustion', zh: '深夜破防', en: 'Breaking point', w: 3 },
  { re: /失眠|睡不着|熬夜|凌晨|半夜醒|insomnia|awake|3am|4am/gi, dim: 'exhaustion', zh: '失眠内耗', en: 'Sleepless', w: 2 },
  { re: /麻了|躺平|摆烂|没力气|不想动|耗尽|掏空|numb|burned out|burnt out/gi, dim: 'exhaustion', zh: '只想躺平', en: 'Burned out', w: 2 },
  { re: /装大人|懂事|硬撑|假装没事|强颜欢笑|pretending/gi, dim: 'exhaustion', zh: '不想硬撑', en: 'Done pretending', w: 3 },
  { re: /头疼|窒息|喘不过气|胸闷|脑子炸|suffocating|headache|overwhelmed/gi, dim: 'exhaustion', zh: '精神过载', en: 'Overloaded', w: 2 },

  // Anger
  { re: /烦死|好烦|烦透|心烦|真烦|烦人|annoying|annoyed|so done/gi, dim: 'anger', zh: '烦透了', en: 'Fed up', w: 2 },
  { re: /凭什么|不公平|双标|欺负人|unfair|why me/gi, dim: 'anger', zh: '凭什么', en: 'Unfair', w: 3 },
  { re: /气死|火大|生气|暴躁|怒|窝火|憋屈|气炸|angry|furious|pissed|mad/gi, dim: 'anger', zh: '一肚子火', en: 'Bottled rage', w: 3 },
  { re: /离谱|荒谬|扯淡|搞笑|奇葩|什么鬼|ridiculous|absurd/gi, dim: 'anger', zh: '太离谱了', en: 'Absurd', w: 2 },
  { re: /无语|服了|翻白眼|不想说话|懒得理|speechless|whatever/gi, dim: 'anger', zh: '极度无语', en: 'Speechless', w: 2 },
  { re: /傻[逼比bB×xX]|妈的|他妈|卧槽|滚|恶心|去死|混蛋|蠢|wtf|shit|fuck|damn|bullshit/gi, dim: 'anger', zh: '口吐芬芳', en: 'Raw fury', w: 3 },

  // Work
  { re: /背锅|甩锅|锅又|替罪|blame|scapegoat/gi, dim: 'work', zh: '替人背锅', en: 'Scapegoated', w: 3 },
  { re: /加班|下班|熬夜改|周报|日报|调休|单休|996|007|overtime|late shift/gi, dim: 'work', zh: '无止境加班', en: 'Endless overtime', w: 2 },
  { re: /开会|拉会|对齐|赋能|抓手|画饼|大饼|meeting|corporate/gi, dim: 'work', zh: '无效开会', en: 'Pointless meetings', w: 2 },
  { re: /老板|领导|主管|经理|总监|[A-Za-z\u4e00-\u9fa5]总|甲方|客户|同事|boss|manager|client|coworker/gi, dim: 'work', zh: '职场怨气', en: 'Work friction', w: 2 },
  { re: /辞职|裸辞|罢工|不想上班|不想干了|离职|退群|quit|resign/gi, dim: 'work', zh: '想原地罢工', en: 'Want to quit', w: 3 },
  { re: /绩效|KPI|OKR|考核|工资|降薪|裁员|工作|上班|work|job|deadline|salary/gi, dim: 'work', zh: '打工内耗', en: 'Work strain', w: 2 },

  // Anxiety
  { re: /焦虑|心慌|慌张|坐立不安|紧绷|anxious|anxiety|panic/gi, dim: 'anxiety', zh: '紧绷焦虑', en: 'High anxiety', w: 3 },
  { re: /担心|害怕|恐惧|万一|出事|完蛋|来不及|worried|afraid|scared|running late/gi, dim: 'anxiety', zh: '怕来不及', en: 'Time pressure', w: 2 },
  { re: /迷茫|不知道怎么办|没方向|未来|以后|出路|lost|uncertain|future/gi, dim: 'anxiety', zh: '未来迷茫', en: 'Adrift', w: 2 },
  { re: /压力|压得|喘不过|重担|背负|房租|没钱|穷|账单|pressure|stress|stressed|broke/gi, dim: 'anxiety', zh: '压力拉满', en: 'Max stress', w: 2 },
  { re: /胡思乱想|想太多|反复想|脑子停不下来|内耗|overthinking|spiraling/gi, dim: 'anxiety', zh: '胡思乱想', en: 'Overthinking', w: 3 },

  // Grievance
  { re: /委屈|好苦|憋在心里|鼻子酸|心酸|wronged|unheard/gi, dim: 'grievance', zh: '偷偷委屈', en: 'Quietly hurt', w: 3 },
  { re: /想哭|哭了|眼泪|掉泪|泪崩|cry|crying|tears/gi, dim: 'grievance', zh: '深夜鼻酸', en: 'Tears held back', w: 3 },
  { re: /孤独|孤单|没人懂|一个人|没朋友|不敢说|不能说|lonely|alone|nobody knows/gi, dim: 'grievance', zh: '无人诉说', en: 'Unspoken', w: 3 },
  { re: /失望|心寒|冷漠|被忽视|不在乎|算了吧|disappointed|let down|cold/gi, dim: 'grievance', zh: '心口发闷', en: 'Heavy heart', w: 2 },
  { re: /前任|分手|吵架|冷战|对象|恋爱|喜欢的人|家庭|父母|原生家庭|ex|breakup|argument|family/gi, dim: 'grievance', zh: '关系内耗', en: 'Heartache', w: 2 },

  // Self-Doubt
  { re: /没用|废物|差劲|糟糕|笨|蠢死|垃圾|useless|worthless|stupid/gi, dim: 'selfDoubt', zh: '自我苛责', en: 'Self-blame', w: 3 },
  { re: /搞砸|做错|失误|后悔|不该|自责|愧疚|messed up|regret|guilt/gi, dim: 'selfDoubt', zh: '怕搞砸', en: 'Fear of failing', w: 2 },
  { re: /讨好|敏感|看脸色|小心翼翼|不够好|people pleasing|not enough|insecure/gi, dim: 'selfDoubt', zh: '讨好疲惫', en: 'People-pleasing', w: 3 }
]

const FALLBACK_TAGS = [
  { dim: 'anger', zh: '无名火', en: 'Silent fury', score: 1.8 },
  { dim: 'exhaustion', zh: '闷在心里', en: 'Bottled up', score: 1.6 },
  { dim: 'grievance', zh: '说不出口', en: 'Left unsaid', score: 1.5 }
]

export function analyzeRants(rants, beforeWeight = 4) {
  const joined = (rants || []).join('\n').trim()
  const tagMap = new Map()

  if (joined) {
    for (const item of LEXICON) {
      item.re.lastIndex = 0
      const m = joined.match(item.re)
      if (m && m.length) {
        const score = item.w * Math.min(3, m.length)
        const prev = tagMap.get(item.zh) || { zh: item.zh, en: item.en, dim: item.dim, score: 0 }
        prev.score += score
        tagMap.set(item.zh, prev)
      }
    }
    if ((joined.match(/[!！?？]+/g) || []).length >= 2 && !tagMap.has('一肚子火')) {
      tagMap.set('一肚子火', { zh: '一肚子火', en: 'Bottled rage', dim: 'anger', score: 2 })
    }
    if ((rants || []).length >= 3 && !tagMap.has('连环吐槽')) {
      tagMap.set('连环吐槽', { zh: '连环吐槽', en: 'Rapid venting', dim: 'exhaustion', score: 2 })
    }
  }

  for (const fb of FALLBACK_TAGS) {
    if (tagMap.size >= 2) break
    if (!tagMap.has(fb.zh)) tagMap.set(fb.zh, { ...fb, score: fb.score + (beforeWeight - 3) * 0.2 })
  }

  return [...tagMap.values()].sort((a, b) => b.score - a.score).slice(0, 8)
}

export function inferBeforeWeight(rants, vasesSmashed = 1) {
  const tags = analyzeRants(rants, 4)
  const score = tags.reduce((s, t) => s + t.score, 0)
  if (rants.length >= 3 || vasesSmashed >= 3 || score >= 7) return 5
  if (rants.length >= 1 || vasesSmashed >= 2 || score >= 4) return 4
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
  const wordWeights = new Map()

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

    const tags = Array.isArray(r.tags) ? r.tags : analyzeRants(r.note ? [r.note] : [], b)
    const boost = 0.75 + b * 0.22
    for (const tag of tags) {
      const dim = tag.dim || 'exhaustion'
      const s = (Number(tag.score) || 1.5) * boost
      if (dimTotals[dim] !== undefined) dimTotals[dim] += s
      const cur = wordWeights.get(tag.zh) || { zh: tag.zh, en: tag.en || tag.zh, dim, value: 0 }
      cur.value += s
      wordWeights.set(tag.zh, cur)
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
  const totalDim = Object.values(dimTotals).reduce((a, b) => a + b, 0) || 1
  const spectrum = DIMENSIONS.map(d => ({
    ...d,
    label: en ? d.en : d.zh,
    raw: dimTotals[d.id],
    pctOfMax: Math.round((dimTotals[d.id] / maxDim) * 100),
    sharePct: Math.round((dimTotals[d.id] / totalDim) * 100)
  })).sort((a, b) => b.raw - a.raw)

  const AMBIENT = [
    { zh: '摔个痛快', en: 'Clean smash', dim: 'anger', value: 1.5 },
    { zh: '烟消云散', en: 'All gone', dim: 'exhaustion', value: 1.45 },
    { zh: '拒绝内耗', en: 'No spiraling', dim: 'anxiety', value: 1.4 },
    { zh: '放过自己', en: 'Let go', dim: 'selfDoubt', value: 1.35 },
    { zh: '情绪清零', en: 'Reset', dim: 'work', value: 1.25 },
    { zh: '深呼吸', en: 'Exhale', dim: 'grievance', value: 1.2 }
  ]
  const words = [...wordWeights.values()].sort((a, b) => b.value - a.value)
  for (const amb of AMBIENT) {
    if (words.length >= 15) break
    if (!words.some(w => w.zh === amb.zh)) words.push({ ...amb })
  }

  return {
    count,
    vasesSmashed,
    reliefPct,
    peakWindow,
    spectrum,
    words: words.slice(0, 16)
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

  // Ultra-clean editorial header
  c.fillStyle = accent
  c.font = '600 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
  c.fillText('BREAKAGE', 114, 148)

  c.fillStyle = ink
  c.font = '600 52px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif'
  c.fillText(en ? 'Shattered Negativity' : '被我砸碎的负能量', 114, 218)

  const activeWords = summary.words.filter(w => !hiddenWords.has(w.zh))
  const list = activeWords.length
    ? activeWords
    : [{ zh: '烟消云散', en: 'All clear', dim: 'exhaustion', value: 3 }]

  const maxVal = Math.max(...list.map(w => w.value), 1)
  const minVal = Math.min(...list.map(w => w.value), maxVal)

  const pal = dark
    ? { anger: '#eb8859', exhaustion: '#f2efe8', work: '#91b9de', anxiety: '#c5a9d6', grievance: '#8bc4b4', selfDoubt: '#d6c096' }
    : { anger: '#a84524', exhaustion: '#1e221f', work: '#355675', anxiety: '#654f73', grievance: '#3b695d', selfDoubt: '#786646' }

  const placed = []
  const cx = W / 2
  const cy = 635

  list.forEach((item, idx) => {
    const text = en ? item.en : item.zh
    const norm = maxVal === minVal ? 0.65 : (item.value - minVal) / (maxVal - minVal)
    const size = Math.round((idx === 0 ? 94 : 40 + norm * 46) * (en ? 0.82 : 1))
    const useSerif = idx < 4 || norm > 0.52
    const weight = idx < 3 ? '700' : norm > 0.4 ? '600' : '500'
    c.font = `${weight} ${size}px ${
      useSerif
        ? '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif'
        : '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
    }`

    const bw = c.measureText(text).width + 36
    const bh = size * 1.28

    let bestX = cx
    let bestY = cy
    let found = false
    const startAngle = idx * 1.41
    for (let step = 0; step < 560; step++) {
      const r = step * 1.85
      const theta = startAngle + step * 0.34
      const tx = cx + Math.cos(theta) * r * 1.18
      const ty = cy + Math.sin(theta) * r * 0.92
      if (tx - bw / 2 < 108 || tx + bw / 2 > W - 108 || ty - bh / 2 < 295 || ty + bh / 2 > 1005) continue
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
      c.fillStyle = pal[item.dim] || ink
      c.globalAlpha = idx < 5 ? 0.96 : 0.72 + norm * 0.22
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, bestX, bestY)
      c.restore()
    }
  })

  c.strokeStyle = line
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(114, 1068)
  c.lineTo(W - 114, 1068)
  c.stroke()

  const stats = [
    { k: en ? 'SMASHED' : '碎瓶', v: en ? `${summary.vasesSmashed || 1}` : `${summary.vasesSmashed || 1} 只` },
    { k: en ? 'RELEASED' : '释压', v: `${summary.reliefPct || 60}%` },
    { k: en ? 'PEAK' : '高频时段', v: summary.peakWindow === '—' ? (en ? 'Night' : '夜晚') : summary.peakWindow }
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
