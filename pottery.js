// Multi-object Fragile Table & Chain-Reaction Destruction Engine for Breakage.
// Zero auto-shatter on spawn, O(1) cached spawning for rapid spam-clicking,
// object-to-object bowling collisions, and full-table arm-sweep destruction.
import { playPlace, playCrack, playShatter, playTinkle } from './sound.js?v=3'

const paintCache = new Map()
const templateCache = new Map()

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export const ITEMS = [
  {
    id: 'jade-vase',
    zh: '青玉壶春瓶',
    en: 'Jade Yuhuchun Vase',
    material: 'ceramic',
    rimY: 56,
    footY: 350,
    shadowR: 72,
    biscuit: '#d8d2c5',
    chip: '#9fd0c1',
    caustic: null,
    icon: '<path d="M10 3.5h4c-.8 2.4-.8 4.4.8 6.5 2 2.6 2.8 5.2 2.2 7.8-.5 2-1.9 3.2-3.4 3.2h-3.2c-1.5 0-2.9-1.2-3.4-3.2-.6-2.6.2-5.2 2.2-7.8 1.6-2.1 1.6-4.1.8-6.5Z"/>'
  },
  {
    id: 'obsidian-amphora',
    zh: '黑金双耳尊',
    en: 'Kintsugi Amphora',
    material: 'ceramic',
    rimY: 58,
    footY: 350,
    shadowR: 68,
    biscuit: '#c99e4c',
    chip: '#2a2d33',
    caustic: null,
    icon: '<path d="M9.5 3.5h5l-.6 3c2.4 1.5 3.6 3.8 3.3 6.8-.3 3.2-2 6.2-3.6 7.7h-3.2c-1.6-1.5-3.3-4.5-3.6-7.7-.3-3 .9-5.3 3.3-6.8l-.6-3Z"/><path d="M9.1 6.8C6 7 5.2 10.5 7.4 12.2M14.9 6.8c3.1.2 3.9 3.7 1.7 5.4"/>'
  },
  {
    id: 'coral-fluted',
    zh: '珊瑚竖纹花器',
    en: 'Fluted Coral Vase',
    material: 'ceramic',
    rimY: 66,
    footY: 350,
    shadowR: 78,
    biscuit: '#ebd5c7',
    chip: '#e56f53',
    caustic: null,
    icon: '<path d="M9.5 4h5v2.6c2.3 1 3.5 3 2.3 5.2 2 1.7 2.2 5.2 0 7.4-.8.9-1.8 1.8-3 1.8h-3.6c-1.2 0-2.2-.9-3-1.8-2.2-2.2-2-5.7 0-7.4-1.2-2.2 0-4.2 2.3-5.2V4Z"/>'
  },
  {
    id: 'wine-goblet',
    zh: '红酒水晶杯',
    en: 'Crystal Wine Goblet',
    material: 'glass',
    rimY: 62,
    footY: 350,
    shadowR: 66,
    biscuit: '#ffffff',
    chip: '#e8f1f8',
    splash: '#a81833',
    caustic: 'rgba(172, 24, 52, 0.24)',
    icon: '<path d="M7.5 3.5h9l.8 5.2c.4 3.2-2 5.6-5.3 5.6s-5.7-2.4-5.3-5.6l.8-5.2ZM12 14.3v6.2M8.5 20.5h7"/><path d="M7.2 9.5h9.6"/>'
  },
  {
    id: 'murano-perfume',
    zh: '琉璃香水瓶',
    en: 'Murano Perfume Flacon',
    material: 'glass',
    rimY: 56,
    footY: 350,
    shadowR: 76,
    biscuit: '#ffffff',
    chip: '#f7d488',
    splash: '#e59a2e',
    caustic: 'rgba(224, 150, 40, 0.24)',
    icon: '<path d="M9.5 3.5h5l1.2 2.4-1.7 2.3h-4L8.3 5.9 9.5 3.5ZM10.5 8.2h3v2h-3z"/><rect x="6.5" y="10.2" width="11" height="10.3" rx="2"/>'
  },
  {
    id: 'snowglobe',
    zh: '微缩水晶球',
    en: 'Glass Snowglobe',
    material: 'glass',
    rimY: 74,
    footY: 350,
    shadowR: 84,
    biscuit: '#ffffff',
    chip: '#dfeef8',
    splash: '#ffffff',
    caustic: 'rgba(130, 182, 218, 0.22)',
    icon: '<circle cx="12" cy="10.5" r="6.8"/><path d="M7.5 16.5h9l1.2 4H6.3l1.2-4Z"/>'
  },
  {
    id: 'crystal-diamond',
    zh: '巴卡拉水晶钻',
    en: 'Faceted Crystal Gem',
    material: 'glass',
    rimY: 94,
    footY: 346,
    shadowR: 74,
    biscuit: '#ffffff',
    chip: '#d9ecff',
    caustic: 'rgba(136, 184, 242, 0.25)',
    icon: '<path d="M7.5 5.5h9l3.5 4.8L12 20.5 4 10.3l3.5-4.8Z"/><path d="M4 10.3h16M7.5 5.5l2 4.8L12 20.5l2.5-10.2 2-4.8"/>'
  },
  {
    id: 'crimson-balloon',
    zh: '绯红气球',
    en: 'Glossy Red Balloon',
    material: 'balloon',
    rimY: 54,
    footY: 356,
    shadowR: 58,
    biscuit: '#ff707d',
    chip: '#ef2b3d',
    caustic: 'rgba(235, 48, 66, 0.14)',
    icon: '<path d="M12 3.2c3.7 0 6.4 2.8 6.4 6.6 0 4.1-3.1 7.2-6.4 7.7-3.3-.5-6.4-3.6-6.4-7.7 0-3.8 2.7-6.6 6.4-6.6Z"/><path d="M11 17.5h2l-.6 1.4h-.8L11 17.5ZM12 18.9c.8 1.1-.8 2 0 3.1"/>'
  }
]

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}

function drawFloorShadow(c, x, y, rx, alpha = 1, caustic = null) {
  if (alpha <= 0 || rx <= 0) return
  c.save()
  c.globalAlpha = alpha
  const g = c.createRadialGradient(x, y, rx * 0.08, x, y, rx)
  g.addColorStop(0, caustic || 'rgba(34, 26, 20, 0.22)')
  g.addColorStop(0.45, 'rgba(34, 26, 20, 0.11)')
  g.addColorStop(1, 'rgba(34, 26, 20, 0)')
  oval(c, x, y, rx, 13, g)
  c.restore()
}

function drawGlossRibbon(c, x1, y1, cx1, cy1, x2, y2, width, alpha) {
  c.save()
  c.beginPath()
  c.moveTo(x1, y1)
  c.quadraticCurveTo(cx1, cy1, x2, y2)
  c.quadraticCurveTo(cx1 + width, cy1 + 2, x1 + width * 0.45, y1 + 3)
  c.closePath()
  const g = c.createLinearGradient(0, y1, 0, y2)
  g.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.25})`)
  g.addColorStop(0.22, `rgba(255, 255, 255, ${alpha})`)
  g.addColorStop(0.78, `rgba(255, 255, 255, ${alpha * 0.7})`)
  g.addColorStop(1, 'rgba(255, 255, 255, 0)')
  c.fillStyle = g
  c.fill()
  c.restore()
}

export function paintItem(type) {
  if (paintCache.has(type)) return paintCache.get(type)
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 800
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  const rand = seeded(307 + type * 613)

  if (type === 0) {
    const body = new Path2D(
      'M 168 58 C 182 84, 185 106, 178 134 C 166 178, 110 206, 110 264 C 110 314, 136 340, 154 348 L 246 348 C 264 340, 290 314, 290 264 C 290 206, 234 178, 222 134 C 215 106, 218 84, 232 58 Z'
    )
    oval(c, 200, 349.5, 46, 6.5, '#d7d0c2')
    oval(c, 200, 347.5, 47, 6.5, '#4c8073')

    c.save()
    c.clip(body)
    const hg = c.createLinearGradient(108, 0, 292, 0)
    ;[
      [0, '#2a5248'],
      [0.14, '#5a9183'],
      [0.34, '#b8dfd4'],
      [0.46, '#e6f6f0'],
      [0.72, '#78ad9f'],
      [0.9, '#356358'],
      [1, '#5d9486']
    ].forEach(([s, col]) => hg.addColorStop(s, col))
    c.fillStyle = hg
    c.fillRect(95, 50, 210, 310)

    const rg = c.createRadialGradient(174, 246, 12, 200, 255, 112)
    rg.addColorStop(0, 'rgba(255, 255, 255, 0.28)')
    rg.addColorStop(0.65, 'rgba(255, 255, 255, 0)')
    rg.addColorStop(1, 'rgba(18, 42, 36, 0.28)')
    c.fillStyle = rg
    c.fillRect(95, 50, 210, 310)

    c.strokeStyle = 'rgba(255, 255, 255, 0.22)'
    c.lineWidth = 1.2
    for (let i = -3; i <= 3; i++) {
      const px = 200 + i * 22
      c.beginPath()
      c.moveTo(px - 11, 346)
      c.quadraticCurveTo(px, 286, px + 11, 346)
      c.stroke()
    }

    drawGlossRibbon(c, 177, 74, 178, 122, 140, 204, 9, 0.62)
    drawGlossRibbon(c, 138, 212, 122, 266, 148, 330, 14, 0.56)
    c.restore()

    const gold = c.createLinearGradient(166, 0, 234, 0)
    gold.addColorStop(0, '#9c732b')
    gold.addColorStop(0.35, '#fbe29d')
    gold.addColorStop(0.65, '#d4a249')
    gold.addColorStop(1, '#8f6722')
    oval(c, 200, 58, 33.5, 7.2, gold)
    oval(c, 200, 57.2, 28.5, 5, '#2b4f46')
  } else if (type === 1) {
    for (const dir of [-1, 1]) {
      c.save()
      c.translate(200, 0)
      c.scale(dir, 1)
      c.beginPath()
      c.moveTo(22, 92)
      c.bezierCurveTo(84, 72, 102, 138, 66, 176)
      c.lineWidth = 13
      c.lineCap = 'round'
      c.strokeStyle = '#181a1e'
      c.stroke()

      c.lineWidth = 4
      c.strokeStyle = dir === -1 ? 'rgba(255, 255, 255, 0.28)' : 'rgba(235, 194, 112, 0.32)'
      c.stroke()
      c.restore()
    }

    const body = new Path2D(
      'M 168 60 L 176 96 C 176 116, 116 132, 116 184 C 116 244, 144 308, 158 348 L 242 348 C 256 308, 284 244, 284 184 C 284 132, 224 116, 224 96 L 232 60 Z'
    )
    oval(c, 200, 349.5, 42, 6, '#c79a44')
    oval(c, 200, 347.5, 43, 6, '#181a1e')

    c.save()
    c.clip(body)
    const hg = c.createLinearGradient(114, 0, 286, 0)
    ;[
      [0, '#0f1013'],
      [0.16, '#2a2d34'],
      [0.34, '#4c515c'],
      [0.45, '#363a42'],
      [0.78, '#15171b'],
      [0.93, '#25282f'],
      [1, '#3e424c']
    ].forEach(([s, col]) => hg.addColorStop(s, col))
    c.fillStyle = hg
    c.fillRect(100, 52, 200, 306)

    const goldVein = c.createLinearGradient(120, 130, 275, 295)
    goldVein.addColorStop(0, '#c89338')
    goldVein.addColorStop(0.45, '#fff0b8')
    goldVein.addColorStop(0.75, '#e0ac4c')
    goldVein.addColorStop(1, '#9e6f20')
    c.strokeStyle = goldVein
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.lineWidth = 2.6
    c.beginPath()
    c.moveTo(234, 118)
    c.lineTo(206, 166)
    c.lineTo(218, 204)
    c.lineTo(174, 258)
    c.lineTo(154, 316)
    c.stroke()

    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(206, 166)
    c.lineTo(162, 192)
    c.lineTo(134, 224)
    c.moveTo(218, 204)
    c.lineTo(258, 236)
    c.stroke()

    drawGlossRibbon(c, 138, 146, 126, 202, 158, 318, 12, 0.34)
    c.restore()

    oval(c, 200, 60, 33.5, 6.8, '#2c3038')
    oval(c, 200, 59.3, 32, 5.6, '#e6bd6a')
    oval(c, 200, 59.3, 26.5, 4.2, '#0c0d10')
  } else if (type === 2) {
    const body = new Path2D(
      'M 164 68 L 164 102 C 122 114, 118 168, 150 192 C 102 214, 98 298, 144 348 L 256 348 C 302 298, 298 214, 250 192 C 282 168, 278 114, 236 102 L 236 68 Z'
    )
    oval(c, 200, 349, 56, 7, '#ebd4c5')

    c.save()
    c.clip(body)
    const hg = c.createLinearGradient(98, 0, 302, 0)
    ;[
      [0, '#852513'],
      [0.16, '#cc4b30'],
      [0.36, '#f79579'],
      [0.48, '#ffc2ad'],
      [0.74, '#db5c3f'],
      [0.92, '#992d18'],
      [1, '#c44a31']
    ].forEach(([s, col]) => hg.addColorStop(s, col))
    c.fillStyle = hg
    c.fillRect(90, 60, 220, 296)

    for (let i = -7; i <= 7; i++) {
      const topX = 200 + i * 5.2
      const midX = 200 + i * 10.5
      const botX = 200 + i * 13.5
      c.beginPath()
      c.moveTo(topX, 68)
      c.bezierCurveTo(midX, 145, botX, 240, topX + i * 3, 350)
      c.lineWidth = 2.2
      c.strokeStyle = i < 0 ? 'rgba(255, 244, 236, 0.30)' : 'rgba(92, 20, 8, 0.22)'
      c.stroke()
    }

    const waist = c.createLinearGradient(0, 178, 0, 208)
    waist.addColorStop(0, 'rgba(110, 24, 10, 0)')
    waist.addColorStop(0.5, 'rgba(110, 24, 10, 0.26)')
    waist.addColorStop(1, 'rgba(110, 24, 10, 0)')
    c.fillStyle = waist
    c.fillRect(95, 178, 210, 30)

    drawGlossRibbon(c, 140, 120, 132, 152, 154, 184, 10, 0.44)
    drawGlossRibbon(c, 130, 214, 114, 268, 144, 332, 13, 0.46)
    c.restore()

    oval(c, 200, 68, 36.5, 6.8, '#ffd4c4')
    oval(c, 200, 68, 31, 4.8, '#6e1c0d')
  } else if (type === 3) {
    const footG = c.createLinearGradient(144, 0, 256, 0)
    footG.addColorStop(0, 'rgba(185, 206, 226, 0.72)')
    footG.addColorStop(0.3, 'rgba(255, 255, 255, 0.92)')
    footG.addColorStop(0.7, 'rgba(195, 214, 232, 0.45)')
    footG.addColorStop(1, 'rgba(240, 248, 255, 0.85)')
    oval(c, 200, 346, 54, 8.5, footG)
    c.beginPath()
    c.ellipse(200, 346, 54, 8.5, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    c.lineWidth = 1.4
    c.stroke()

    const stem = new Path2D(
      'M 193 216 C 196 248, 196 306, 188 342 L 212 342 C 204 306, 204 248, 207 216 Z'
    )
    c.save()
    c.clip(stem)
    const sg = c.createLinearGradient(188, 0, 212, 0)
    sg.addColorStop(0, 'rgba(145, 168, 192, 0.68)')
    sg.addColorStop(0.35, 'rgba(255, 255, 255, 0.95)')
    sg.addColorStop(0.7, 'rgba(175, 196, 216, 0.42)')
    sg.addColorStop(1, 'rgba(245, 250, 255, 0.88)')
    c.fillStyle = sg
    c.fillRect(184, 214, 32, 134)
    c.restore()

    const bowl = new Path2D(
      'M 146 64 C 134 118, 122 158, 144 192 C 162 216, 186 220, 200 220 C 214 220, 238 216, 256 192 C 278 158, 266 118, 254 64 Z'
    )
    c.save()
    c.clip(bowl)
    const bg = c.createLinearGradient(124, 0, 276, 0)
    bg.addColorStop(0, 'rgba(168, 192, 216, 0.58)')
    bg.addColorStop(0.14, 'rgba(240, 248, 255, 0.22)')
    bg.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)')
    bg.addColorStop(0.86, 'rgba(190, 210, 230, 0.26)')
    bg.addColorStop(1, 'rgba(235, 246, 255, 0.68)')
    c.fillStyle = bg
    c.fillRect(118, 60, 164, 166)

    const wine = new Path2D('M 126 142 Q 200 150, 274 136 L 274 224 L 126 224 Z')
    c.save()
    c.clip(wine)
    const wg = c.createRadialGradient(178, 168, 8, 200, 182, 74)
    wg.addColorStop(0, '#eb2f52')
    wg.addColorStop(0.48, '#9e112c')
    wg.addColorStop(0.88, '#4a0411')
    wg.addColorStop(1, '#780b20')
    c.fillStyle = wg
    c.fillRect(120, 130, 160, 96)
    c.restore()

    oval(c, 200, 141, 69, 8.5, 'rgba(196, 28, 60, 0.88)', -0.04)
    c.beginPath()
    c.ellipse(200, 141, 68, 8.2, -0.04, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 196, 208, 0.65)'
    c.lineWidth = 1.2
    c.stroke()

    drawGlossRibbon(c, 152, 74, 136, 138, 160, 204, 13, 0.82)
    drawGlossRibbon(c, 246, 78, 260, 140, 242, 198, 5, 0.45)
    c.restore()

    c.beginPath()
    c.moveTo(146, 64)
    c.bezierCurveTo(134, 118, 122, 158, 144, 192)
    c.moveTo(254, 64)
    c.bezierCurveTo(266, 118, 278, 158, 256, 192)
    c.strokeStyle = 'rgba(255, 255, 255, 0.82)'
    c.lineWidth = 1.5
    c.stroke()

    c.beginPath()
    c.ellipse(200, 64, 54, 6.2, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 255, 255, 0.92)'
    c.lineWidth = 1.6
    c.stroke()
  } else if (type === 4) {
    const outer = new Path2D(
      'M 134 148 L 266 148 L 282 164 L 282 334 L 266 348 L 134 348 L 118 334 L 118 164 Z'
    )
    c.save()
    c.clip(outer)
    const cg = c.createLinearGradient(118, 148, 282, 348)
    cg.addColorStop(0, 'rgba(255, 252, 245, 0.85)')
    cg.addColorStop(0.2, 'rgba(225, 236, 245, 0.36)')
    cg.addColorStop(0.5, 'rgba(255, 245, 225, 0.22)')
    cg.addColorStop(0.82, 'rgba(210, 190, 160, 0.44)')
    cg.addColorStop(1, 'rgba(255, 250, 238, 0.82)')
    c.fillStyle = cg
    c.fillRect(116, 146, 168, 206)

    c.fillStyle = 'rgba(255, 255, 255, 0.42)'
    c.fillRect(118, 322, 164, 28)

    const inner = new Path2D(
      'M 144 170 L 256 170 Q 264 170, 264 178 L 264 308 Q 264 320, 252 320 L 148 320 Q 136 320, 136 308 L 136 178 Q 136 170, 144 170 Z'
    )
    c.save()
    c.clip(inner)
    const pg = c.createRadialGradient(184, 230, 10, 200, 248, 86)
    pg.addColorStop(0, '#ffe89e')
    pg.addColorStop(0.45, '#eba034')
    pg.addColorStop(0.85, '#a8550c')
    pg.addColorStop(1, '#cf761c')
    c.fillStyle = pg
    c.fillRect(134, 168, 134, 156)

    c.beginPath()
    c.moveTo(200, 170)
    c.quadraticCurveTo(202, 245, 218, 316)
    c.strokeStyle = 'rgba(255, 252, 235, 0.55)'
    c.lineWidth = 1.8
    c.stroke()
    c.restore()

    c.strokeStyle = 'rgba(255, 255, 255, 0.78)'
    c.lineWidth = 1.4
    c.strokeRect(132, 162, 136, 170)
    drawGlossRibbon(c, 126, 158, 126, 240, 128, 336, 14, 0.76)
    c.restore()

    c.strokeStyle = 'rgba(255, 255, 255, 0.88)'
    c.lineWidth = 1.6
    c.stroke(outer)

    const neckG = c.createLinearGradient(176, 0, 224, 0)
    neckG.addColorStop(0, '#966d25')
    neckG.addColorStop(0.35, '#fff0b3')
    neckG.addColorStop(0.7, '#cfa048')
    neckG.addColorStop(1, '#875f1c')
    c.fillStyle = neckG
    c.fillRect(177, 124, 46, 24)

    const facets = [
      { pts: [[166, 56], [234, 56], [252, 78], [232, 124], [168, 124], [148, 78]], fill: 'rgba(240, 248, 255, 0.52)' },
      { pts: [[166, 56], [200, 56], [186, 78], [148, 78]], fill: 'rgba(255, 255, 255, 0.88)' },
      { pts: [[200, 56], [234, 56], [252, 78], [214, 78]], fill: 'rgba(205, 226, 245, 0.62)' },
      { pts: [[148, 78], [186, 78], [182, 124], [168, 124]], fill: 'rgba(255, 242, 214, 0.66)' },
      { pts: [[186, 78], [214, 78], [218, 124], [182, 124]], fill: 'rgba(255, 255, 255, 0.45)' },
      { pts: [[214, 78], [252, 78], [232, 124], [218, 124]], fill: 'rgba(175, 202, 228, 0.58)' }
    ]
    for (const f of facets) {
      c.beginPath()
      f.pts.forEach(([px, py], idx) => (idx ? c.lineTo(px, py) : c.moveTo(px, py)))
      c.closePath()
      c.fillStyle = f.fill
      c.fill()
      c.strokeStyle = 'rgba(255, 255, 255, 0.86)'
      c.lineWidth = 1.2
      c.stroke()
    }
  } else if (type === 5) {
    const base = new Path2D('M 126 276 L 274 276 L 288 338 Q 288 348, 276 348 L 124 348 Q 112 348, 112 338 Z')
    c.save()
    c.clip(base)
    const wg = c.createLinearGradient(112, 0, 288, 0)
    wg.addColorStop(0, '#291c14')
    wg.addColorStop(0.28, '#5c3f2e')
    wg.addColorStop(0.46, '#78543f')
    wg.addColorStop(0.8, '#38251b')
    wg.addColorStop(1, '#4f3628')
    c.fillStyle = wg
    c.fillRect(108, 274, 184, 78)

    const bg = c.createLinearGradient(120, 0, 280, 0)
    bg.addColorStop(0, '#8f6924')
    bg.addColorStop(0.38, '#fae39c')
    bg.addColorStop(0.7, '#c79740')
    bg.addColorStop(1, '#7d5a1c')
    c.fillStyle = bg
    c.fillRect(110, 276, 180, 9)
    c.restore()

    const cx = 200
    const cy = 182
    const R = 108
    c.save()
    c.beginPath()
    c.arc(cx, cy, R, 0, Math.PI * 2)
    c.clip()

    const sky = c.createRadialGradient(176, 148, 12, cx, cy, R)
    sky.addColorStop(0, 'rgba(235, 246, 255, 0.42)')
    sky.addColorStop(0.6, 'rgba(170, 206, 232, 0.34)')
    sky.addColorStop(0.88, 'rgba(105, 152, 188, 0.48)')
    sky.addColorStop(1, 'rgba(235, 248, 255, 0.85)')
    c.fillStyle = sky
    c.fillRect(cx - R, cy - R, R * 2, R * 2)

    oval(c, 200, 278, 92, 26, 'rgba(248, 252, 255, 0.92)')

    c.fillStyle = 'rgba(245, 205, 112, 0.94)'
    c.beginPath()
    c.arc(176, 146, 18, 0.7, 4.3)
    c.quadraticCurveTo(166, 146, 188, 133)
    c.fill()

    c.fillStyle = '#2d4b5a'
    for (const [ty, tw, th] of [[176, 18, 28], [196, 26, 30], [218, 34, 34]]) {
      c.beginPath()
      c.moveTo(216, ty)
      c.lineTo(216 - tw, ty + th)
      c.lineTo(216 + tw, ty + th)
      c.closePath()
      c.fill()
    }
    c.fillRect(213, 250, 6, 14)

    for (let i = 0; i < 40; i++) {
      const a = rand() * Math.PI * 2
      const rr = Math.sqrt(rand()) * (R - 14)
      oval(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.2 + rand() * 2, 1.2 + rand() * 2, `rgba(255, 255, 255, ${0.45 + rand() * 0.5})`)
    }

    drawGlossRibbon(c, 136, 108, 106, 162, 128, 232, 18, 0.84)
    c.beginPath()
    c.arc(cx, cy, R - 8, 0.25, 1.15)
    c.strokeStyle = 'rgba(255, 255, 255, 0.52)'
    c.lineWidth = 4
    c.lineCap = 'round'
    c.stroke()
    c.restore()

    c.beginPath()
    c.arc(cx, cy, R, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    c.lineWidth = 1.8
    c.stroke()
  } else if (type === 6) {
    const T_Y = 96
    const G_Y = 166
    const B_Y = 344
    const tL = [142, T_Y], tML = [178, T_Y], tMR = [222, T_Y], tR = [258, T_Y]
    const g0 = [90, G_Y], g1 = [134, G_Y], g2 = [200, G_Y], g3 = [266, G_Y], g4 = [310, G_Y]
    const culet = [200, B_Y]

    const facets = [
      { pts: [tL, tR, g3, g1], fill: 'rgba(245, 252, 255, 0.72)' },
      { pts: [tL, g1, g0], fill: 'rgba(255, 255, 255, 0.95)' },
      { pts: [tL, tML, g2, g1], fill: 'rgba(210, 236, 255, 0.66)' },
      { pts: [tML, tMR, g2], fill: 'rgba(255, 255, 255, 0.88)' },
      { pts: [tMR, tR, g3, g2], fill: 'rgba(228, 212, 255, 0.56)' },
      { pts: [tR, g4, g3], fill: 'rgba(170, 208, 242, 0.68)' },
      { pts: [g0, g1, culet], fill: 'rgba(255, 255, 255, 0.84)' },
      { pts: [g1, [166, G_Y], culet], fill: 'rgba(182, 224, 255, 0.70)' },
      { pts: [[166, G_Y], g2, culet], fill: 'rgba(255, 236, 214, 0.62)' },
      { pts: [g2, [234, G_Y], culet], fill: 'rgba(220, 204, 252, 0.58)' },
      { pts: [[234, G_Y], g3, culet], fill: 'rgba(150, 194, 235, 0.66)' },
      { pts: [g3, g4, culet], fill: 'rgba(124, 168, 212, 0.74)' }
    ]

    for (const f of facets) {
      c.beginPath()
      f.pts.forEach(([px, py], idx) => (idx ? c.lineTo(px, py) : c.moveTo(px, py)))
      c.closePath()
      c.fillStyle = f.fill
      c.fill()
      c.strokeStyle = 'rgba(255, 255, 255, 0.92)'
      c.lineJoin = 'round'
      c.lineWidth = 1.4
      c.stroke()
    }

    c.save()
    c.translate(142, 98)
    c.fillStyle = '#ffffff'
    for (const rot of [0, Math.PI / 2]) {
      c.save()
      c.rotate(rot)
      c.beginPath()
      c.moveTo(0, -16)
      c.quadraticCurveTo(2, -2, 16, 0)
      c.quadraticCurveTo(2, 2, 0, 16)
      c.quadraticCurveTo(-2, 2, -16, 0)
      c.quadraticCurveTo(-2, -2, 0, -16)
      c.fill()
      c.restore()
    }
    c.restore()
  } else {
    c.beginPath()
    c.moveTo(200, 294)
    c.bezierCurveTo(188, 316, 214, 334, 198, 358)
    c.strokeStyle = 'rgba(110, 104, 96, 0.72)'
    c.lineWidth = 1.5
    c.lineCap = 'round'
    c.stroke()

    c.beginPath()
    c.moveTo(196, 282)
    c.lineTo(204, 282)
    c.lineTo(208, 294)
    c.quadraticCurveTo(200, 297, 192, 294)
    c.closePath()
    c.fillStyle = '#b80f24'
    c.fill()

    const balloon = new Path2D(
      'M 200 54 C 262 54, 300 100, 300 162 C 300 226, 242 276, 204 285 L 196 285 C 158 276, 100 226, 100 162 C 100 100, 138 54, 200 54 Z'
    )
    c.save()
    c.clip(balloon)
    const rg = c.createRadialGradient(164, 126, 12, 200, 168, 124)
    rg.addColorStop(0, '#ff9aa4')
    rg.addColorStop(0.24, '#f73648')
    rg.addColorStop(0.68, '#c70e24')
    rg.addColorStop(0.9, '#8c0616')
    rg.addColorStop(1, '#e0283c')
    c.fillStyle = rg
    c.fillRect(96, 50, 208, 240)

    const bounce = c.createRadialGradient(216, 248, 6, 210, 240, 65)
    bounce.addColorStop(0, 'rgba(255, 150, 140, 0.42)')
    bounce.addColorStop(1, 'rgba(255, 150, 140, 0)')
    c.fillStyle = bounce
    c.fillRect(110, 170, 180, 118)

    drawGlossRibbon(c, 148, 86, 116, 132, 132, 198, 20, 0.86)
    oval(c, 137, 214, 5.5, 8.5, 'rgba(255, 255, 255, 0.72)', 0.25)
    c.restore()
  }

  paintCache.set(type, canvas)
  return canvas
}

// Pre-classify & cache Voronoi shard templates per item type so spam-spawning is O(1) instant!
export function getShardTemplate(type) {
  if (templateCache.has(type)) return templateCache.get(type)
  const item = ITEMS[type]
  const pot = paintItem(type)
  const pixels = pot.getContext('2d').getImageData(0, 0, 800, 800).data
  const isOpaque = (px, py) => {
    const ix = Math.max(0, Math.min(799, Math.round(px * 2)))
    const iy = Math.max(0, Math.min(799, Math.round(py * 2)))
    return pixels[(iy * 800 + ix) * 4 + 3] > 16
  }

  const [cols, rows] = item.material === 'glass' ? [9, 11] : [8, 10]
  const rand = seeded(911 + type * 337)
  const seeds = Array.from({ length: cols * rows }, (_, i) => [
    70 + ((i % cols) + 0.12 + rand() * 0.76) * (260 / cols),
    42 + (Math.floor(i / cols) + 0.12 + rand() * 0.76) * (318 / rows)
  ])

  const cells = seeds.map(([x, y]) => {
    let points = [[0, 0], [400, 0], [400, 400], [0, 400]]
    for (const [u, v] of seeds) {
      if (u === x && v === y) continue
      const side = ([a, b]) => (a - (x + u) / 2) * (u - x) + (b - (y + v) / 2) * (v - y)
      const next = []
      points.forEach((p, i) => {
        const q = points[(i + 1) % points.length]
        const s = side(p)
        const t = side(q)
        if (s <= 0) next.push(p)
        if ((s > 0) !== (t > 0)) {
          next.push(p.map((a, j) => a + ((q[j] - a) * s) / (s - t)))
        }
      })
      points = next
    }
    const path = new Path2D()
    points.forEach((p, idx) => (idx ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])))
    path.closePath()
    const solid = isOpaque(x, y) || points.some(([px, py]) => isOpaque(px, py))
    return { path, x, y, solid }
  })

  templateCache.set(type, cells)
  return cells
}

export function createBreakageStage(canvas, { type: initialType = 0, disableGuide = false, onFirstTouch, onWillImpact, onShatter }) {
  const c = canvas.getContext('2d')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  let W = 800
  let H = 480
  let dpr = Math.min(2, window.devicePixelRatio || 1)
  let FLOOR_Y = H - 44
  let SCALE = 0.76
  let HALF_H = 148 * SCALE
  let HALF_W = 104 * SCALE

  // Live fragile objects standing on the table!
  let entities = []
  let uidCounter = 1
  let grabbedEntity = null
  let touchedOnce = false

  // Hold-to-charge state on grabbedEntity
  let holdingStill = false
  let holdStart = 0
  let chargeLevel = 0

  // Debris & effects
  const activeShards = []
  const latexShreds = []
  const chips = []
  const shockwaves = []
  const ashMotes = []
  const wordShards = [] // Exploding character fragments from inscribed rants!
  const slashTrail = [] // Real-time kinetic whip/swipe ribbon following pointer
  let hoveredEntity = null
  let totalSmashedHere = 0
  let guideShowAfter = performance.now() + 250
  let comboStreak = 0
  let comboFade = 0
  let sweepingClear = false
  let sweepProgress = 0
  let shakeAmp = 0
  let flashAlpha = 0
  let hitStopUntil = 0
  let raf = 0
  let lastFrame = performance.now()
  let destroyed = false

  function restingYFor() {
    return FLOOR_Y - HALF_H
  }

  function maxEntitiesAllowed() {
    return W < 540 ? 6 : 10
  }

  // Pick the most open horizontal spot on the studio table so spam-clicking lines up treasures neatly!
  function pickOpenTableX() {
    if (entities.length === 0) return W / 2
    const margin = Math.max(54, HALF_W + 14)
    const span = Math.max(40, W - margin * 2)
    let bestX = W / 2
    let bestMinDist = -1
    const candidates = 19
    for (let i = 0; i < candidates; i++) {
      // Alternate outward from center
      const frac = i === 0 ? 0.5 : ((i % 2 === 1 ? 0.5 + Math.ceil(i / 2) / candidates : 0.5 - Math.ceil(i / 2) / candidates))
      const tx = margin + Math.max(0.03, Math.min(0.97, frac)) * span + (Math.random() - 0.5) * 14
      let minD = Infinity
      for (const ent of entities) {
        minD = Math.min(minD, Math.abs(ent.cx - tx))
      }
      if (minD > bestMinDist) {
        bestMinDist = minD
        bestX = tx
      }
    }
    return bestX
  }

  function createEntity(type, xPos, animatePop = true) {
    const item = ITEMS[type]
    const pot = paintItem(type)
    const tpl = getShardTemplate(type)
    return {
      uid: uidCounter++,
      type,
      item,
      pot,
      shards: tpl.map(s => ({ path: s.path, x: s.x, y: s.y, solid: s.solid, cracked: false, detached: false })),
      layer: null, // Lazily created only if chipped/cracked!
      cx: xPos,
      cy: restingYFor(item.material),
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      inAir: false, // NEVER auto-falls to its own death on spawn!
      spawnScale: animatePop && !reduce ? 0.35 : 1,
      hoverAmt: 0,
      stuffedCount: 0,
      rants: [],
      label: '',
      gulpSquash: 0,
      damage: 0,
      combo: 0,
      lastHitAt: 0,
      bobSeed: Math.random() * 6.28
    }
  }

  function repaintEntityLayer(ent) {
    if (!ent.layer) {
      ent.layer = document.createElement('canvas')
      ent.layer.width = 800
      ent.layer.height = 800
    }
    const vc = ent.layer.getContext('2d')
    vc.setTransform(1, 0, 0, 1, 0, 0)
    vc.clearRect(0, 0, 800, 800)
    vc.scale(2, 2)
    vc.globalCompositeOperation = 'source-over'
    vc.drawImage(ent.pot, 0, 0, 400, 400)

    const isBalloon = ent.item.material === 'balloon'
    const anyDetached = !isBalloon && ent.shards.some(s => s.detached)
    if (anyDetached) {
      vc.save()
      vc.globalCompositeOperation = 'destination-out'
      vc.fillStyle = '#000'
      for (const s of ent.shards) {
        if (s.detached) vc.fill(s.path)
      }
      vc.restore()
    }

    const rage = Math.min(1, ent.stuffedCount * 0.18 + ent.damage / 110)
    if (rage > 0) {
      vc.save()
      vc.globalCompositeOperation = 'source-atop'
      const g = vc.createRadialGradient(200, isBalloon ? 168 : 224, 8, 200, isBalloon ? 168 : 224, 126)
      g.addColorStop(0, isBalloon ? `rgba(255, 220, 210, ${0.12 + rage * 0.28})` : `rgba(232, 92, 38, ${0.08 + rage * 0.24})`)
      g.addColorStop(1, 'rgba(232, 92, 38, 0)')
      vc.fillStyle = g
      vc.fillRect(60, 40, 280, 330)
      vc.restore()
    }

    if (!isBalloon && (ent.damage > 0 || ent.stuffedCount >= 3 || anyDetached)) {
      vc.save()
      vc.globalCompositeOperation = 'source-atop'
      vc.lineJoin = 'round'
      const isGlass = ent.item.material === 'glass'

      if (anyDetached) {
        vc.strokeStyle = isGlass ? 'rgba(255, 255, 255, 0.92)' : ent.item.biscuit
        vc.lineWidth = isGlass ? 2.4 : 3.1
        for (const s of ent.shards) {
          if (s.detached) vc.stroke(s.path)
        }
      }

      vc.save()
      vc.translate(0.7, 0.7)
      vc.strokeStyle = isGlass ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 240, 218, 0.55)'
      vc.lineWidth = isGlass ? 1.9 : 1.6
      for (const s of ent.shards) {
        if (s.cracked && !s.detached) vc.stroke(s.path)
      }
      vc.restore()

      vc.strokeStyle = isGlass ? 'rgba(65, 96, 128, 0.68)' : 'rgba(26, 14, 8, 0.88)'
      vc.lineWidth = 1.1 + (ent.damage / 100) * 0.9
      for (const s of ent.shards) {
        if (s.cracked && !s.detached) vc.stroke(s.path)
      }
      vc.restore()
    }
  }

  function entityScale(ent) {
    const crowdScale = entities.length > 4 ? Math.max(0.78, 1 - (entities.length - 4) * 0.035) : 1
    const base = SCALE * crowdScale * ent.spawnScale
    if (ent.item.material === 'balloon') {
      const chg = grabbedEntity === ent ? chargeLevel * 0.09 : 0
      return base * (1 + Math.min(0.32, ent.stuffedCount * 0.06) + chg)
    }
    return base
  }

  function worldToLocal(ent, wx, wy) {
    const sc = entityScale(ent) || SCALE
    const dx = (wx - ent.cx) / sc
    const dy = (wy - ent.cy) / sc
    const cos = Math.cos(-ent.angle)
    const sin = Math.sin(-ent.angle)
    return [200 + dx * cos - dy * sin, 202 + dx * sin + dy * cos]
  }

  function localToWorld(ent, lx, ly) {
    const sc = entityScale(ent) || SCALE
    const ox = (lx - 200) * sc
    const oy = (ly - 202) * sc
    const cos = Math.cos(ent.angle)
    const sin = Math.sin(ent.angle)
    return [ent.cx + ox * cos - oy * sin, ent.cy + ox * sin + oy * cos]
  }

  function syncSize() {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const prevFloor = FLOOR_Y
    const prevW = W
    W = rect.width
    H = rect.height
    dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    FLOOR_Y = H - 42
    SCALE = Math.min(0.82, Math.max(0.54, Math.min(W * 0.6, H * 0.72) / 356))
    HALF_H = 148 * SCALE
    HALF_W = 104 * SCALE

    for (const ent of entities) {
      if (prevW > 0) ent.cx = Math.max(HALF_W + 10, Math.min(W - HALF_W - 10, (ent.cx / prevW) * W))
      if (ent !== grabbedEntity && !ent.inAir) {
        ent.cy = restingYFor(ent.item.material)
      }
    }
    if (prevFloor !== FLOOR_Y) {
      const dy = FLOOR_Y - prevFloor
      for (const s of activeShards) s.y += dy
      for (const l of latexShreds) l.y += dy
    }
    renderFrame(performance.now())
  }

  const ro = new ResizeObserver(syncSize)
  ro.observe(canvas)

  function trimDebrisCaps() {
    while (activeShards.length > 220) activeShards.shift()
    while (latexShreds.length > 60) latexShreds.shift()
    while (chips.length > 120) chips.shift()
  }

  function spawnChips(ent, wx, wy, count, speedScale = 1, boostVx = 0, boostVy = 0, customColor = null) {
    for (let i = 0; i < count; i++) {
      chips.push({
        x: wx + (Math.random() - 0.5) * 26,
        y: wy + (Math.random() - 0.5) * 26,
        vx: boostVx * 0.25 + (Math.random() - 0.5) * 400 * speedScale,
        vy: boostVy * 0.2 + (-95 - Math.random() * 290) * speedScale,
        r: 1.5 + Math.random() * 3.1,
        rot: Math.random() * 6,
        color: customColor || (i % 3 === 0 ? ent.item.biscuit : ent.item.chip),
        life: 1
      })
    }
    trimDebrisCaps()
  }

  function detachShardObject(ent, s, impulseVx, impulseVy, power = 120) {
    const [wx, wy] = localToWorld(ent, s.x, s.y)
    const radX = wx - ent.cx
    const radY = wy - ent.cy
    const dist = Math.hypot(radX, radY) || 1
    const burst = 165 + Math.random() * 310 + (power - 100) * 1.65
    return {
      path: s.path,
      lx: s.x,
      ly: s.y,
      potRef: ent.pot,
      material: ent.item.material,
      scale: entityScale(ent) || SCALE,
      x: wx,
      y: Math.min(FLOOR_Y - 4, wy),
      vx: impulseVx * 0.46 + (radX / dist) * burst + (Math.random() - 0.5) * 170,
      vy: impulseVy * 0.28 + (radY / dist) * burst - 125 - Math.random() * 210,
      rot: ent.angle,
      vrot: (Math.random() - 0.5) * 21,
      bounces: 0,
      settled: false
    }
  }

  function destroyEntity(ent, impactVx, impactVy, overkillScore) {
    const idx = entities.indexOf(ent)
    if (idx === -1) return
    if (onWillImpact) onWillImpact()

    entities.splice(idx, 1)
    if (grabbedEntity === ent) {
      grabbedEntity = null
      holdingStill = false
      chargeLevel = 0
      canvas.classList.remove('grabbing')
    }

    const power = Math.max(108, Math.round(overkillScore))
    const mat = ent.item.material

    if (!reduce) {
      hitStopUntil = Math.max(hitStopUntil, performance.now() + (mat === 'balloon' ? 22 : 34))
      shakeAmp = Math.min(24, Math.max(shakeAmp, (mat === 'balloon' ? 12 : 9) + (power - 100) * 0.085))
      flashAlpha = Math.min(0.5, Math.max(flashAlpha, mat === 'balloon' ? 0.42 : 0.34))
    }

    shockwaves.push({
      x: ent.cx,
      y: ent.cy,
      r: 16,
      maxR: mat === 'balloon' ? 220 : 165,
      alpha: 0.82,
      color: mat === 'balloon' ? '239, 43, 61' : mat === 'glass' ? '160, 205, 245' : '168, 75, 43'
    })

    playShatter(power / 115, mat)
    if (navigator.vibrate) navigator.vibrate([32, 16, 48])

    for (const s of ent.shards) {
      if (!s.solid || s.detached) continue
      // Balloon tears into fewer, larger glossy rubber scraps + flying curls
      if (mat === 'balloon' && Math.random() < 0.45) continue
      s.detached = true
      activeShards.push(detachShardObject(ent, s, impactVx, impactVy, power))
    }

    if (mat === 'balloon') {
      const colors = ['#ef2b3d', '#c70e24', '#ff6372', '#a1081a']
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.3
        const spd = 260 + Math.random() * 420
        latexShreds.push({
          x: ent.cx + Math.cos(a) * 18,
          y: ent.cy + Math.sin(a) * 20,
          vx: Math.cos(a) * spd + impactVx * 0.35,
          vy: Math.sin(a) * spd + impactVy * 0.2 - 110,
          w: 11 + Math.random() * 15,
          h: 4 + Math.random() * 4.5,
          curl: (Math.random() - 0.5) * 1.4,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 18,
          phase: Math.random() * 6,
          color: colors[i % colors.length],
          settled: false
        })
      }
      spawnChips(ent, ent.cx, ent.cy, 24, 1.8, impactVx, impactVy, '#ff5c6c')
    } else {
      spawnChips(ent, ent.cx, ent.cy, 28, 1.65, impactVx, impactVy)
      if (ent.item.splash) {
        spawnChips(ent, ent.cx, ent.cy - 10, 20, 1.5, impactVx, impactVy - 80, ent.item.splash)
      }
    }

    const moteCount = Math.min(22, 6 + ent.stuffedCount * 5)
    for (let i = 0; i < moteCount; i++) {
      ashMotes.push({
        x: ent.cx + (Math.random() - 0.5) * 80,
        y: ent.cy + (Math.random() - 0.5) * 65,
        vx: (Math.random() - 0.5) * 75,
        vy: -60 - Math.random() * 95,
        r: 1.5 + Math.random() * 2.6,
        alpha: 0.78 + Math.random() * 0.22
      })
    }

    // Explode the exact rant trapped inside this vessel into scattering character fragments!
    if (ent.rants && ent.rants.length) {
      const joined = ent.rants.join(' ').slice(0, 26)
      const chars = [...joined].filter(ch => ch.trim())
      chars.forEach((ch, idx) => {
        const spread = ((idx - (chars.length - 1) / 2) / Math.max(1, chars.length)) * 2.4 + (Math.random() - 0.5) * 0.7
        const spd = 190 + Math.random() * 260
        wordShards.push({
          ch,
          x: ent.cx + (idx - (chars.length - 1) / 2) * 11,
          y: ent.cy - 8 + (Math.random() - 0.5) * 18,
          vx: impactVx * 0.28 + Math.sin(spread) * spd,
          vy: -160 - Math.random() * 210 + Math.min(0, impactVy * 0.18),
          rot: (Math.random() - 0.5) * 0.5,
          vrot: (Math.random() - 0.5) * 9,
          scale: 1.15 + Math.random() * 0.3,
          alpha: 1
        })
      })
    }

    comboStreak++
    comboFade = 1
    totalSmashedHere++
    guideShowAfter = performance.now() + 4500

    trimDebrisCaps()
    if (onShatter) onShatter(power, entities.length, comboStreak, ent.rants)
    ensureLoop()
  }

  function inflictImpact(ent, wx, wy, amountPct, impulseVx = 0, impulseVy = 0) {
    if (!entities.includes(ent)) return
    if (onWillImpact) onWillImpact()

    const isBalloon = ent.item.material === 'balloon'
    const mult = ent.item.material === 'glass' ? 1.15 : 1.05
    ent.damage = Math.min(100, ent.damage + amountPct * mult)
    if (ent.damage >= 95) {
      destroyEntity(ent, impulseVx, impulseVy, 128 + Math.hypot(impulseVx, impulseVy) * 0.065)
      return
    }

    if (isBalloon) {
      // Elastic taut stretch-slap feedback before bursting on next hit/slam, matching multi-hit rhythm!
      ent.gulpSquash = 1.35
      repaintEntityLayer(ent)
      shockwaves.push({ x: wx, y: wy, r: 8, maxR: 72, alpha: 0.55, color: '239, 43, 61' })
      if (!reduce) {
        hitStopUntil = Math.max(hitStopUntil, performance.now() + 22)
        shakeAmp = Math.max(shakeAmp, 5.5)
      }
      playCrack(0.85, 'balloon')
      if (navigator.vibrate) navigator.vibrate(16)
      return
    }

    const [lx, ly] = worldToLocal(ent, wx, wy)
    const remaining = ent.shards
      .filter(s => s.solid && !s.detached)
      .sort((a, b) => Math.hypot(a.x - lx, a.y - ly) - Math.hypot(b.x - lx, b.y - ly))

    const detachCount = Math.min(remaining.length - 6, Math.max(3, Math.round(amountPct * 0.15)))
    for (let i = 0; i < detachCount; i++) {
      const s = remaining[i]
      if (!s) break
      s.detached = true
      s.cracked = true
      activeShards.push(detachShardObject(ent, s, impulseVx * 0.6, impulseVy * 0.5 - 120, 112))
    }

    const crackCount = Math.min(remaining.length, detachCount + Math.round(amountPct * 0.38))
    for (let i = detachCount; i < crackCount; i++) {
      if (remaining[i]) remaining[i].cracked = true
    }

    repaintEntityLayer(ent)
    spawnChips(ent, wx, wy, 10, 1.2, impulseVx, impulseVy)
    shockwaves.push({
      x: wx,
      y: wy,
      r: 8,
      maxR: 70,
      alpha: 0.55,
      color: ent.item.material === 'glass' ? '200, 226, 252' : '168, 75, 43'
    })
    if (!reduce) {
      hitStopUntil = Math.max(hitStopUntil, performance.now() + 25)
      shakeAmp = Math.max(shakeAmp, 6.5)
    }
    playCrack(0.75 + amountPct / 80, ent.item.material)
    if (navigator.vibrate) navigator.vibrate(16)
  }

  let pointerTarget = [W / 2, FLOOR_Y - HALF_H]
  let pointerSamples = []

  function getPeakVelocity(now) {
    let bestVx = 0
    let bestVy = 0
    let bestMag = 0
    const recent = pointerSamples.filter(p => now - p.t <= 145)
    for (let i = 0; i < recent.length - 1; i++) {
      for (let j = i + 1; j < recent.length; j++) {
        const dt = (recent[j].t - recent[i].t) / 1000
        if (dt < 0.012) continue
        const svx = (recent[j].x - recent[i].x) / dt
        const svy = (recent[j].y - recent[i].y) / dt
        const mag = Math.hypot(svx, svy)
        if (mag > bestMag) {
          bestMag = mag
          bestVx = svx
          bestVy = svy
        }
      }
    }
    return [bestVx, bestVy, bestMag]
  }

  function stepPhysics(dt, now) {
    if (now < hitStopUntil) return

    if (shakeAmp > 0.2) shakeAmp *= Math.pow(0.0012, dt)
    else shakeAmp = 0

    if (flashAlpha > 0.01) flashAlpha *= Math.pow(0.008, dt)
    else flashAlpha = 0

    // Hold-to-charge heavy detonation on grabbedEntity (consistent timing across all items)
    if (grabbedEntity && holdingStill) {
      const held = (now - holdStart) / 1000
      if (held > 0.12) {
        chargeLevel = Math.min(1, (held - 0.12) / 0.45)
        if (chargeLevel >= 1) {
          destroyEntity(grabbedEntity, 0, -180, 198)
        }
      }
    } else {
      chargeLevel = 0
    }

    // Update each intact fragile entity with unified throw, drop, & slam physics!
    for (const ent of [...entities]) {
      if (!entities.includes(ent)) continue

      if (ent.spawnScale < 1) {
        ent.spawnScale = Math.min(1, ent.spawnScale + dt * 5.2)
      }
      const wantHover = ent === hoveredEntity && !grabbedEntity && !swiping ? 1 : 0
      ent.hoverAmt += (wantHover - ent.hoverAmt) * Math.min(1, dt * 16)

      if (ent.gulpSquash > 0.005) ent.gulpSquash *= Math.pow(0.0006, dt)
      else ent.gulpSquash = 0

      const minX = HALF_W + 8
      const maxX = W - HALF_W - 8
      const minY = 58
      const maxY = FLOOR_Y - HALF_H

      if (ent === grabbedEntity) {
        const dx = pointerTarget[0] - ent.cx
        const dy = pointerTarget[1] - ent.cy
        ent.vx = ent.vx * Math.pow(0.0008, dt) + dx * 35 * (dt * 60) * 0.42
        ent.vy = ent.vy * Math.pow(0.0008, dt) + dy * 35 * (dt * 60) * 0.42
        ent.cx += ent.vx * dt
        ent.cy += ent.vy * dt
        const targetAngle = Math.max(-0.55, Math.min(0.55, ent.vx * 0.00032))
        ent.angle += (targetAngle - ent.angle) * Math.min(1, dt * 18)

        const slamThresh = ent.item.material === 'glass' ? 390 : 440

        if ((ent.cx <= minX && ent.vx < -360) || (ent.cx >= maxX && ent.vx > 360)) {
          const speed = Math.hypot(ent.vx, ent.vy)
          ent.cx = ent.cx <= minX ? minX : maxX
          if (speed >= slamThresh || ent.damage >= 35) {
            destroyEntity(ent, -ent.vx * 0.6, ent.vy, 128 + speed * 0.085)
            continue
          } else {
            inflictImpact(ent, ent.cx < W / 2 ? 10 : W - 10, ent.cy, 58, -ent.vx * 0.5, ent.vy)
            ent.vx = -ent.vx * 0.4
          }
        } else {
          ent.cx = Math.max(minX, Math.min(maxX, ent.cx))
        }

        if (ent.cy >= maxY && ent.vy > 350) {
          const speed = Math.hypot(ent.vx, ent.vy)
          ent.cy = maxY
          if (speed >= slamThresh || ent.damage >= 35) {
            destroyEntity(ent, ent.vx, -Math.abs(ent.vy) * 0.45, 132 + speed * 0.085)
            continue
          } else {
            inflictImpact(ent, ent.cx, FLOOR_Y - 4, 60, ent.vx, -Math.abs(ent.vy) * 0.4)
            ent.vy = -Math.abs(ent.vy) * 0.35
          }
        } else {
          ent.cy = Math.max(52, Math.min(maxY + 4, ent.cy))
        }
      } else if (ent.inAir) {
        ent.vy += 2650 * dt
        ent.cx += ent.vx * dt
        ent.cy += ent.vy * dt
        ent.angle += ent.omega * dt

        const breakSpeed = ent.item.material === 'glass' ? 390 : 450

        if (ent.cx < minX || ent.cx > maxX) {
          const hitSpeed = Math.abs(ent.vx) + Math.abs(ent.vy) * 0.35
          const wallX = ent.cx < minX ? 8 : W - 8
          ent.cx = ent.cx < minX ? minX : maxX
          if (hitSpeed >= breakSpeed || ent.damage + hitSpeed * 0.095 >= 96) {
            destroyEntity(ent, -ent.vx * 0.58, ent.vy, 120 + hitSpeed * 0.08)
            continue
          } else if (hitSpeed > 200) {
            inflictImpact(ent, wallX, ent.cy, hitSpeed * 0.085, -ent.vx * 0.45, ent.vy)
            ent.vx = -ent.vx * 0.45
            ent.omega = -ent.omega * 0.55
          } else {
            ent.vx = -ent.vx * 0.38
          }
        }

        if (entities.includes(ent) && ent.cy < minY) {
          const hitSpeed = Math.abs(ent.vy) + Math.abs(ent.vx) * 0.3
          ent.cy = minY
          if (hitSpeed >= breakSpeed + 90) {
            destroyEntity(ent, ent.vx, Math.abs(ent.vy) * 0.45, 124 + hitSpeed * 0.08)
            continue
          } else {
            ent.vy = Math.abs(ent.vy) * 0.42
          }
        }

        if (entities.includes(ent) && ent.cy >= maxY) {
          const hitSpeed = Math.abs(ent.vy) + Math.abs(ent.vx) * 0.4
          ent.cy = maxY
          if (hitSpeed >= breakSpeed || (ent.damage >= 52 && hitSpeed >= 270) || ent.damage + hitSpeed * 0.095 >= 96) {
            destroyEntity(ent, ent.vx, -Math.abs(ent.vy) * 0.38, 120 + hitSpeed * 0.085)
            continue
          } else if (hitSpeed > 210) {
            inflictImpact(ent, ent.cx, FLOOR_Y - 4, hitSpeed * 0.085, ent.vx, -Math.abs(ent.vy) * 0.35)
            ent.vy = -Math.abs(ent.vy) * 0.34
            ent.vx *= 0.62
            ent.omega *= 0.5
          } else {
            ent.vy = 0
            ent.vx *= 0.68
            ent.angle *= 0.55
            ent.omega = 0
            if (Math.abs(ent.vx) < 16 && Math.abs(ent.angle) < 0.025) {
              ent.vx = 0
              ent.angle = 0
              ent.inAir = false
            }
          }
        }
      } else {
        if (Math.abs(ent.angle) > 0.004) ent.angle *= Math.pow(0.001, dt)
        else ent.angle = 0
      }
    }

    // Object-to-Object Chain-Reaction Bowling Collisions!!
    if (entities.length > 1) {
      const collideDist = HALF_W * 1.25
      for (let i = 0; i < entities.length; i++) {
        const a = entities[i]
        if (!a) continue
        for (let j = i + 1; j < entities.length; j++) {
          const b = entities[j]
          if (!b) continue
          const dx = b.cx - a.cx
          const dy = b.cy - a.cy
          const dist = Math.hypot(dx, dy)
          if (dist >= collideDist || dist === 0) continue

          const aActive = a === grabbedEntity || a.inAir
          const bActive = b === grabbedEntity || b.inAir
          if (!aActive && !bActive) continue

          const rvx = a.vx - b.vx
          const rvy = a.vy - b.vy
          const relSpeed = Math.hypot(rvx, rvy)
          const nx = dx / dist
          const ny = dy / dist

          if (relSpeed >= 260) {
            // High-speed ram! Shatter every struck target in a glorious chain reaction (no early break!)
            const score = 128 + relSpeed * 0.09
            if (a === grabbedEntity) {
              destroyEntity(b, a.vx * 0.75 + nx * 240, a.vy * 0.5 - 140, score)
              if (relSpeed >= 780 && entities.length <= 1) destroyEntity(a, -nx * 180, -140, score)
            } else if (b === grabbedEntity) {
              destroyEntity(a, b.vx * 0.75 - nx * 240, b.vy * 0.5 - 140, score)
              if (relSpeed >= 780 && entities.length <= 1) destroyEntity(b, nx * 180, -140, score)
            } else {
              destroyEntity(b, a.vx * 0.7 + nx * 220, -160, score)
              destroyEntity(a, b.vx * 0.5 - nx * 180, -140, score)
              break
            }
          } else if (relSpeed > 120) {
            // Medium clack: transfer momentum & knock neighbor flying!
            const overlap = (collideDist - dist) * 0.55
            if (a !== grabbedEntity) {
              a.cx -= nx * overlap
              a.vx -= nx * relSpeed * 0.55
              a.vy = Math.min(a.vy, -130)
              a.omega = -nx * 3
              a.inAir = true
            }
            if (b !== grabbedEntity) {
              b.cx += nx * overlap
              b.vx += nx * relSpeed * 0.55
              b.vy = Math.min(b.vy, -130)
              b.omega = nx * 3
              b.inAir = true
            }
            playTinkle(Math.min(0.85, relSpeed / 450), b.item.material)
          }
        }
      }
    }

    // Active shards
    for (const s of activeShards) {
      if (s.settled) continue
      s.vy += 2450 * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.rot += s.vrot * dt

      if (s.x < 14 || s.x > W - 14) {
        s.x = Math.max(14, Math.min(W - 14, s.x))
        s.vx = -s.vx * 0.48
      }
      if (s.y >= FLOOR_Y - 3) {
        s.y = FLOOR_Y - 3
        s.bounces++
        if (Math.abs(s.vy) > 125 && s.bounces < 4) {
          if (Math.abs(s.vy) > 250 && Math.random() < 0.34) playTinkle(0.28, s.material)
          s.vy = -Math.abs(s.vy) * (0.26 + Math.random() * 0.14)
          s.vx *= 0.72
          s.vrot *= 0.62
        } else {
          s.vy = 0
          s.vx *= 0.58
          s.vrot = 0
          if (Math.abs(s.vx) < 12) s.settled = true
        }
      }
    }

    for (const l of latexShreds) {
      if (l.settled) continue
      l.vx *= Math.pow(0.08, dt)
      l.vy = Math.min(210, l.vy + 460 * dt)
      l.x += (l.vx + Math.sin(now * 0.008 + l.phase) * 65) * dt
      l.y += l.vy * dt
      l.rot += l.vrot * dt
      l.vrot *= Math.pow(0.3, dt)
      if (l.y >= FLOOR_Y - 2) {
        l.y = FLOOR_Y - 2
        l.settled = true
      }
    }

    for (let i = chips.length - 1; i >= 0; i--) {
      const ch = chips[i]
      ch.vy += 1950 * dt
      ch.x += ch.vx * dt
      ch.y += ch.vy * dt
      ch.life -= dt * 1.4
      if (ch.y > FLOOR_Y) {
        ch.y = FLOOR_Y
        ch.vy = -Math.abs(ch.vy) * 0.25
        ch.vx *= 0.6
      }
      if (ch.life <= 0) chips.splice(i, 1)
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i]
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 15)
      sw.alpha -= dt * 2.1
      if (sw.alpha <= 0) shockwaves.splice(i, 1)
    }

    for (let i = ashMotes.length - 1; i >= 0; i--) {
      const m = ashMotes[i]
      m.x += m.vx * dt + Math.sin(now * 0.006 + i) * 18 * dt
      m.y += m.vy * dt
      m.vy *= Math.pow(0.55, dt)
      m.alpha -= dt * 0.62
      if (m.alpha <= 0) ashMotes.splice(i, 1)
    }

    // Exploding rant characters tumbling & vaporizing into ash
    for (let i = wordShards.length - 1; i >= 0; i--) {
      const ws = wordShards[i]
      ws.vy += 680 * dt
      ws.vx *= Math.pow(0.35, dt)
      ws.x += ws.vx * dt
      ws.y += ws.vy * dt
      ws.rot += ws.vrot * dt
      ws.scale *= Math.pow(0.82, dt)
      ws.alpha -= dt * 1.15
      if (ws.alpha <= 0) wordShards.splice(i, 1)
    }

    if (comboFade > 0) {
      comboFade = Math.max(0, comboFade - dt * 0.55)
    }

    for (let i = slashTrail.length - 1; i >= 0; i--) {
      if (now - slashTrail[i].t > 150) slashTrail.splice(i, 1)
    }

    // Exhale resolution sweep: lift & dissolve all floor rubble cleanly
    if (sweepingClear) {
      sweepProgress = Math.min(1, sweepProgress + dt * 2.4)
      for (const s of activeShards) {
        s.y -= (35 + Math.random() * 45) * dt
      }
      for (const l of latexShreds) {
        l.y -= 45 * dt
      }
    }
  }

  function isGuideActive(now) {
    // Only show tutorial gesture guide before the user's first smash (never nag once they know how to smash!)
    if (disableGuide || reduce || sweepingClear || grabbedEntity || swiping || entities.length === 0) return false
    if (totalSmashedHere > 0) return false
    return now >= guideShowAfter
  }

  function hasMotion(now) {
    if (now < hitStopUntil) return true
    if (sweepingClear && sweepProgress < 1) return true
    if (isGuideActive(now)) return true
    if (!disableGuide && !reduce && !sweepingClear && entities.length > 0 && now < guideShowAfter) return true
    if (shakeAmp > 0 || flashAlpha > 0 || grabbedEntity || comboFade > 0) return true
    if (chips.length || shockwaves.length || ashMotes.length || wordShards.length || slashTrail.length) return true
    for (const ent of entities) {
      if (ent.spawnScale < 1 || ent.gulpSquash > 0 || ent.inAir || Math.abs(ent.angle) > 0.004) return true
      if (ent === hoveredEntity && ent.hoverAmt < 0.99) return true
      if (ent !== hoveredEntity && ent.hoverAmt > 0.01) return true
      if (ent.stuffedCount > 0 && !reduce) return true
    }
    if (activeShards.some(s => !s.settled)) return true
    if (latexShreds.some(l => !l.settled)) return true
    return false
  }

  function renderFrame(now) {
    raf = 0
    if (destroyed) return
    const dt = Math.min(0.034, Math.max(0.001, (now - lastFrame) / 1000))
    lastFrame = now

    stepPhysics(dt, now)

    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, W, H)

    c.save()
    if (shakeAmp > 0) {
      c.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2)
    }

    // Horizon line
    const floorGrad = c.createLinearGradient(24, 0, W - 24, 0)
    floorGrad.addColorStop(0, 'rgba(30, 34, 31, 0)')
    floorGrad.addColorStop(0.18, 'rgba(30, 34, 31, 0.11)')
    floorGrad.addColorStop(0.82, 'rgba(30, 34, 31, 0.11)')
    floorGrad.addColorStop(1, 'rgba(30, 34, 31, 0)')
    c.strokeStyle = floorGrad
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(24, FLOOR_Y + 3)
    c.lineTo(W - 24, FLOOR_Y + 3)
    c.stroke()

    const rubbleAlpha = sweepingClear ? Math.max(0, 1 - sweepProgress * 1.15) : 1

    // Draw shattered floor shards behind live objects so new vases stand cleanly on top of rubble!
    if (rubbleAlpha > 0.01) {
      for (const s of activeShards) {
        c.save()
        c.globalAlpha = rubbleAlpha
        c.translate(s.x, s.y)
        c.rotate(s.rot)
        c.scale(s.scale, s.scale)
        c.translate(-s.lx, -s.ly)
        c.clip(s.path)
        c.drawImage(s.potRef, 0, 0, 400, 400)
        c.globalCompositeOperation = 'source-atop'
        c.strokeStyle = s.material === 'glass' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 244, 226, 0.65)'
        c.lineWidth = 2.1
        c.stroke(s.path)
        c.restore()
      }

      for (const l of latexShreds) {
        c.save()
        c.globalAlpha = rubbleAlpha
        c.translate(l.x, l.y)
        c.rotate(l.rot)
        c.beginPath()
        c.moveTo(-l.w / 2, 0)
        c.quadraticCurveTo(0, l.w * l.curl * 0.45, l.w / 2, 0)
        c.strokeStyle = l.color
        c.lineWidth = l.h
        c.lineCap = 'round'
        c.stroke()
        c.restore()
      }
    }

    // Draw all live fragile objects on the table (grabbed one last so it renders in front!)
    const ordered = grabbedEntity
      ? [...entities.filter(e => e !== grabbedEntity), grabbedEntity]
      : entities

    // Compute active visual gesture demonstration so the user instinctively sees how to smash!
    const showGuide = isGuideActive(now)
    let guideSweepX = -999
    if (showGuide && entities.length >= 2) {
      const xs = entities.map(e => e.cx)
      const leftX = Math.max(46, Math.min(...xs) - 56)
      const rightX = Math.min(W - 46, Math.max(...xs) + 56)
      const cycle = (now % 1750) / 1750
      if (cycle < 0.72) {
        const p = cycle / 0.72
        const ease = 1 - Math.pow(1 - p, 2.2)
        guideSweepX = leftX + (rightX - leftX) * ease
      }
    }

    for (const ent of ordered) {
      const isGrabbed = ent === grabbedEntity
      const hLift = ent.hoverAmt * 4
      const drawCy = ent.cy - hLift
      const lift = Math.max(0, FLOOR_Y - HALF_H - drawCy)
      const shadowScale = Math.max(0.35, 1 - lift / 380) * ent.spawnScale
      const shadowAlpha = Math.max(0.15, 1 - lift / 330)
      drawFloorShadow(c, ent.cx, FLOOR_Y + 3, ent.item.shadowR * SCALE * shadowScale, shadowAlpha, ent.item.caustic)

      const chg = isGrabbed ? chargeLevel : 0
      // Nervous pent-up simmer when stuffed with a rant, plus anticipation flinch as sweep guide passes!
      const simmer = !reduce && !isGrabbed && ent.stuffedCount > 0
        ? Math.sin(now * 0.028 + ent.bobSeed) * (Math.sin(now * 0.0035 + ent.bobSeed) > 0.55 ? 1.6 : 0.35)
        : 0
      const sweepFlinch = showGuide && Math.abs(ent.cx - guideSweepX) < 38
        ? (1 - Math.abs(ent.cx - guideSweepX) / 38) * 3.2
        : 0
      const rageJitter = (!reduce && (chg > 0 || ent.stuffedCount >= 3))
        ? (chg * 4.8 + (ent.stuffedCount >= 3 ? 0.6 : 0))
        : 0
      const jx = (rageJitter ? (Math.random() - 0.5) * rageJitter * 2 : 0) + simmer + sweepFlinch
      const jy = rageJitter ? (Math.random() - 0.5) * rageJitter * 2 : 0

      // Magnetic hover target ring inviting grab / strike!
      if (ent.hoverAmt > 0.04 && !isGrabbed) {
        c.save()
        c.beginPath()
        c.arc(ent.cx, drawCy + 6, HALF_W * 0.96, 0, Math.PI * 2)
        c.strokeStyle = `rgba(168, 75, 43, ${ent.hoverAmt * 0.34})`
        c.setLineDash([5, 5])
        c.lineWidth = 1.5
        c.stroke()
        c.restore()
      }

      const vScale = entityScale(ent) * (1 + ent.hoverAmt * 0.035)
      const sx = 1 + ent.gulpSquash * 0.08 + chg * 0.04
      const sy = 1 - ent.gulpSquash * 0.07 - chg * 0.03

      c.save()
      c.translate(ent.cx + jx, drawCy + jy)
      c.rotate(ent.angle + sweepFlinch * 0.014)
      c.scale(vScale * sx, vScale * sy)
      c.drawImage(ent.layer || ent.pot, -200, -202, 400, 400)
      c.restore()

      // Visibly seal the user's rant slip onto/inside the vessel so they smash THEIR OWN WORDS!
      if (ent.label && ent.spawnScale > 0.7) {
        c.save()
        c.translate(ent.cx + jx, drawCy + jy + (ent.item.material === 'balloon' ? -22 : 12))
        c.rotate(ent.angle * 0.7)
        c.font = '600 12px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        const tw = Math.min(132, c.measureText(ent.label).width + 18)
        c.fillStyle = 'rgba(24, 26, 24, 0.74)'
        c.beginPath()
        c.roundRect(-tw / 2, -11, tw, 22, 11)
        c.fill()
        c.fillStyle = '#faf8f3'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(ent.label, 0, 0)
        c.restore()
      }

      if (chg > 0.04) {
        c.save()
        c.beginPath()
        const ringR = HALF_W * (1.38 - chg * 0.72)
        c.arc(ent.cx, drawCy, ringR, 0, Math.PI * 2)
        c.strokeStyle = `rgba(196, 62, 36, ${0.25 + chg * 0.55})`
        c.lineWidth = 1.6 + chg * 2
        c.stroke()
        c.restore()
      }
    }

    for (const ch of chips) {
      c.save()
      c.globalAlpha = Math.max(0, ch.life)
      oval(c, ch.x, ch.y, ch.r, ch.r * 0.68, ch.color, ch.rot)
      c.restore()
    }

    for (const m of ashMotes) {
      c.save()
      c.globalAlpha = Math.max(0, m.alpha)
      oval(c, m.x, m.y, m.r, m.r, '#3d3934')
      c.restore()
    }

    for (const sw of shockwaves) {
      c.save()
      c.beginPath()
      c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2)
      c.strokeStyle = `rgba(${sw.color || '168, 75, 43'}, ${Math.max(0, sw.alpha)})`
      c.lineWidth = 1.9
      c.stroke()
      c.restore()
    }

    // Exploding character fragments from shattered rants!
    for (const ws of wordShards) {
      c.save()
      c.globalAlpha = Math.max(0, ws.alpha)
      c.translate(ws.x, ws.y)
      c.rotate(ws.rot)
      c.scale(ws.scale, ws.scale)
      c.font = '700 17px "Songti SC", "STSong", Georgia, serif'
      c.fillStyle = '#1c201d'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(ws.ch, 0, 0)
      c.restore()
    }

    // Subtle background combo streak counter when chaining smashes
    if (comboStreak >= 2 && comboFade > 0.02) {
      c.save()
      c.globalAlpha = comboFade * 0.22
      c.font = '700 54px "Songti SC", Georgia, serif'
      c.fillStyle = '#a84b2b'
      c.textAlign = 'center'
      c.fillText(`×${comboStreak}`, W / 2, Math.max(105, FLOOR_Y - HALF_H * 2.15))
      c.restore()
    }

    // Live tapered whip / slash ribbon following user's swipe across the stage
    if (slashTrail.length >= 2) {
      c.save()
      c.lineCap = 'round'
      for (let i = 1; i < slashTrail.length; i++) {
        const p0 = slashTrail[i - 1]
        const p1 = slashTrail[i]
        const age = 1 - Math.min(1, (now - p1.t) / 150)
        const frac = i / slashTrail.length
        c.beginPath()
        c.moveTo(p0.x, p0.y)
        c.lineTo(p1.x, p1.y)
        c.strokeStyle = `rgba(168, 75, 43, ${age * frac * 0.72})`
        c.lineWidth = 1.2 + frac * 5.2
        c.stroke()
      }
      c.restore()
    }

    // Animated Self-Evident Smash Gesture Guide (vanishes immediately once user grabs/swipes!)
    if (showGuide && !sweepingClear) {
      const enLang = document.documentElement.lang.startsWith('en')
      c.save()
      if (entities.length === 1) {
        // Single vessel: animated grab-and-slam arc down onto the floor!
        const ent = entities[0]
        const sx = ent.cx
        const sy = ent.cy + 4
        const ex = Math.min(W - 48, ent.cx + 84)
        const ey = FLOOR_Y - 4
        const ctrlX = sx + 64
        const ctrlY = sy - 26

        // Dashed trajectory arc
        c.beginPath()
        c.moveTo(sx, sy)
        c.quadraticCurveTo(ctrlX, ctrlY, ex, ey)
        c.setLineDash([5, 5])
        c.strokeStyle = 'rgba(168, 75, 43, 0.42)'
        c.lineWidth = 1.8
        c.stroke()
        c.setLineDash([])

        // Animated ghost puck traveling from vessel to floor impact!
        const cycle = (now % 1600) / 1600
        if (cycle < 0.72) {
          const t = Math.pow(cycle / 0.72, 1.8)
          const gx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * ctrlX + t * t * ex
          const gy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * ctrlY + t * t * ey
          c.beginPath()
          c.arc(gx, gy, 8, 0, Math.PI * 2)
          c.fillStyle = 'rgba(168, 75, 43, 0.88)'
          c.fill()
          c.beginPath()
          c.arc(gx, gy, 14, 0, Math.PI * 2)
          c.strokeStyle = 'rgba(168, 75, 43, 0.35)'
          c.lineWidth = 1.5
          c.stroke()
        } else {
          // Floor impact ripple!
          const rp = (cycle - 0.72) / 0.28
          c.beginPath()
          c.arc(ex, ey, 6 + rp * 26, 0, Math.PI * 2)
          c.strokeStyle = `rgba(168, 75, 43, ${(1 - rp) * 0.65})`
          c.lineWidth = 2
          c.stroke()
        }

        // Crisp floating callout pill right above/beside the vessel
        const label = enLang ? 'Grab & slam it down ↘' : '拽住它，狠狠摔向地面 ↘'
        c.font = '600 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        const pw = c.measureText(label).width + 24
        const px = Math.min(W - pw / 2 - 16, Math.max(pw / 2 + 16, ent.cx))
        const py = Math.max(76, ent.cy - HALF_H - 22)
        c.fillStyle = 'rgba(28, 32, 29, 0.88)'
        c.beginPath()
        c.roundRect(px - pw / 2, py - 14, pw, 28, 14)
        c.fill()
        c.fillStyle = '#faf8f3'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(label, px, py)
      } else {
        // 2+ objects placed on table: animated horizontal sweep comet cutting across the whole row!
        const xs = entities.map(e => e.cx)
        const leftX = Math.max(46, Math.min(...xs) - 56)
        const rightX = Math.min(W - 46, Math.max(...xs) + 56)
        const sweepY = FLOOR_Y - HALF_H * 0.92

        // Subtle horizontal guide rail
        c.beginPath()
        c.moveTo(leftX, sweepY)
        c.lineTo(rightX, sweepY)
        c.setLineDash([6, 6])
        c.strokeStyle = 'rgba(168, 75, 43, 0.30)'
        c.lineWidth = 1.6
        c.stroke()
        c.setLineDash([])

        if (guideSweepX > 0) {
          const tailX = Math.max(leftX, guideSweepX - 95)
          const grad = c.createLinearGradient(tailX, 0, guideSweepX, 0)
          grad.addColorStop(0, 'rgba(168, 75, 43, 0)')
          grad.addColorStop(1, 'rgba(168, 75, 43, 0.85)')
          c.beginPath()
          c.moveTo(tailX, sweepY)
          c.lineTo(guideSweepX, sweepY)
          c.strokeStyle = grad
          c.lineWidth = 4.5
          c.lineCap = 'round'
          c.stroke()

          c.beginPath()
          c.arc(guideSweepX, sweepY, 7.5, 0, Math.PI * 2)
          c.fillStyle = '#a84b2b'
          c.fill()
        }

        const label = enLang ? 'Press & swipe across to smash all ➔' : '按住划过整排，一把全砸碎 ➔'
        c.font = '600 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        const pw = c.measureText(label).width + 26
        const midX = (leftX + rightX) / 2
        const py = Math.max(76, FLOOR_Y - HALF_H * 2 - 14)
        c.fillStyle = 'rgba(28, 32, 29, 0.88)'
        c.beginPath()
        c.roundRect(midX - pw / 2, py - 14, pw, 28, 14)
        c.fill()
        c.fillStyle = '#faf8f3'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(label, midX, py)
      }
      c.restore()
    }

    if (flashAlpha > 0) {
      c.fillStyle = `rgba(255, 244, 230, ${flashAlpha})`
      c.fillRect(0, 0, W, H)
    }

    c.restore()

    if (hasMotion(now)) {
      raf = requestAnimationFrame(renderFrame)
    }
  }

  function ensureLoop() {
    if (!raf && !destroyed) {
      lastFrame = performance.now()
      raf = requestAnimationFrame(renderFrame)
    }
  }

  // Continuous swept-segment vs AABB check so fast mouse/finger swipes NEVER tunnel over vases!
  function segmentHitsBox(x0, y0, x1, y1, cx, cy, rx, ry) {
    let tMin = 0
    let tMax = 1
    const dx = x1 - x0
    const dy = y1 - y0
    for (const [p, q] of [
      [-dx, x0 - (cx - rx)],
      [dx, (cx + rx) - x0],
      [-dy, y0 - (cy - ry)],
      [dy, (cy + ry) - y0]
    ]) {
      if (p === 0) {
        if (q < 0) return false
      } else {
        const t = q / p
        if (p < 0) {
          if (t > tMax) return false
          if (t > tMin) tMin = t
        } else {
          if (t < tMin) return false
          if (t < tMax) tMax = t
        }
      }
    }
    return tMin <= tMax
  }

  // Pointer & Arm-Sweep Interaction
  let activePointer = null
  let swiping = false
  let lastPointerPos = null
  let rammedCount = 0
  let swipedUIDs = new Set()
  let downPos = null
  let downAt = 0
  let grabOffset = [0, 0]
  let lastHoverPos = null
  let lastHoverAt = 0

  function getCoords(e) {
    const rect = canvas.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }

  function findNearestHitEntity(px, py) {
    let best = null
    let bestD = Infinity
    for (const ent of entities) {
      const dx = Math.abs(px - ent.cx)
      const dy = Math.abs(py - ent.cy)
      if (dx < HALF_W + 8 && dy < HALF_H + 12) {
        const d = Math.hypot(dx, dy)
        if (d < bestD) {
          bestD = d
          best = ent
        }
      }
    }
    return best
  }

  function kickFloorDebris(px, py, pvx, pvy) {
    const speed = Math.hypot(pvx, pvy)
    if (speed < 170) return
    let kickedMat = null
    for (const s of activeShards) {
      if (Math.hypot(s.x - px, s.y - py) < 56) {
        s.settled = false
        s.bounces = 1
        s.vx += pvx * 0.34 + (Math.random() - 0.5) * 90
        s.vy = -110 - Math.min(270, speed * 0.16)
        s.vrot = (Math.random() - 0.5) * 14
        kickedMat = s.material
      }
    }
    for (const l of latexShreds) {
      if (Math.hypot(l.x - px, l.y - py) < 56) {
        l.settled = false
        l.vx += pvx * 0.45
        l.vy = -120 - Math.min(220, speed * 0.15)
        l.vrot = (Math.random() - 0.5) * 12
        kickedMat = 'balloon'
      }
    }
    if (kickedMat) {
      playTinkle(Math.min(0.8, speed / 850), kickedMat)
      ensureLoop()
    }
  }

  canvas.addEventListener('pointerdown', e => {
    const [px, py] = getCoords(e)
    const now = performance.now()

    if (!touchedOnce) {
      touchedOnce = true
      if (onFirstTouch) onFirstTouch()
    }

    e.preventDefault()
    try { canvas.setPointerCapture(e.pointerId) } catch {}
    activePointer = e.pointerId
    hoveredEntity = null
    guideShowAfter = now + 3500
    downPos = [px, py]
    downAt = now
    pointerSamples = [{ x: px, y: py, t: now }]
    slashTrail.length = 0
    slashTrail.push({ x: px, y: py, t: now })

    const hitEnt = findNearestHitEntity(px, py)
    lastPointerPos = [px, py]
    rammedCount = 0
    swipedUIDs = new Set()
    if (hitEnt) {
      grabbedEntity = hitEnt
      swiping = false
      holdingStill = true
      holdStart = now
      hitEnt.inAir = false
      hitEnt.vx = 0
      hitEnt.vy = 0
      hitEnt.omega = 0
      grabOffset = [hitEnt.cx - px, hitEnt.cy - py]
      pointerTarget = [hitEnt.cx, hitEnt.cy]
      canvas.classList.add('grabbing')
    } else {
      // Started in open air: full-table arm-sweep mode! Smacks EVERY object you slash across!
      grabbedEntity = null
      swiping = true
    }
    ensureLoop()
  })

  canvas.addEventListener('pointermove', e => {
    const [px, py] = getCoords(e)
    const now = performance.now()

    if (activePointer === null) {
      const prevHover = hoveredEntity
      hoveredEntity = findNearestHitEntity(px, py)
      if (hoveredEntity !== prevHover) {
        canvas.classList.toggle('hovering', Boolean(hoveredEntity))
        ensureLoop()
      }

      if ((activeShards.length || latexShreds.length) && lastHoverPos && now - lastHoverAt < 90) {
        const dt = Math.max(8, now - lastHoverAt) / 1000
        kickFloorDebris(px, py, (px - lastHoverPos[0]) / dt, (py - lastHoverPos[1]) / dt)
      }
      lastHoverPos = [px, py]
      lastHoverAt = now
      return
    }

    if (e.pointerId !== activePointer) return

    slashTrail.push({ x: px, y: py, t: now })
    while (slashTrail.length > 18) slashTrail.shift()

    pointerSamples.push({ x: px, y: py, t: now })
    while (pointerSamples.length > 14 && now - pointerSamples[0].t > 160) {
      pointerSamples.shift()
    }

    const [pvx, pvy, speed] = getPeakVelocity(now)
    const [sx0, sy0] = lastPointerPos || [px, py]
    lastPointerPos = [px, py]
    const segLen = Math.hypot(px - sx0, py - sy0)

    if (grabbedEntity) {
      if (Math.hypot(px - downPos[0], py - downPos[1]) > 14) {
        holdingStill = false
      }
      pointerTarget = [px + grabOffset[0], py + grabOffset[1]]

      // If user sweeps a grabbed vase fast across neighboring objects on the table, plow & shatter every crossed object!
      if (speed > 180 || segLen > 16) {
        for (const ent of [...entities]) {
          if (ent === grabbedEntity || swipedUIDs.has(ent.uid)) continue
          if (segmentHitsBox(sx0, sy0, px, py, ent.cx, ent.cy, HALF_W + 26, HALF_H + 34)) {
            swipedUIDs.add(ent.uid)
            rammedCount++
            const score = 128 + Math.min(120, speed * 0.08)
            destroyEntity(ent, pvx * 0.45, Math.min(-120, pvy * 0.3 - 140), score)
          }
        }
      }
      ensureLoop()
      return
    }

    if (swiping) {
      kickFloorDebris(px, py, pvx, pvy)
      if (speed > 120 || segLen > 10) {
        // Continuous segment raycast: shatters EVERY object crossed between last pointer frame and current frame!
        for (const ent of [...entities]) {
          if (swipedUIDs.has(ent.uid)) continue
          if (segmentHitsBox(sx0, sy0, px, py, ent.cx, ent.cy, HALF_W + 30, HALF_H + 36)) {
            swipedUIDs.add(ent.uid)
            const score = 125 + Math.min(120, speed * 0.08)
            destroyEntity(ent, pvx * 0.45, Math.min(-120, pvy * 0.3 - 140), score)
          }
        }
        ensureLoop()
      }
    }
  })

  function endPointer(e) {
    if (e.pointerId !== activePointer) return
    const [px, py] = getCoords(e)
    const now = performance.now()
    pointerSamples.push({ x: px, y: py, t: now })

    const ent = grabbedEntity
    const wasCharged = chargeLevel
    grabbedEntity = null
    swiping = false
    holdingStill = false
    chargeLevel = 0
    activePointer = null
    canvas.classList.remove('grabbing')

    if (!ent || !entities.includes(ent)) return

    // If user used this grabbed vase to sweep-ram through neighboring vases, shatter it at the end of the sweep too!
    if (rammedCount > 0) {
      const [pvx, pvy, peakMag] = getPeakVelocity(now)
      destroyEntity(ent, pvx * 0.45, Math.min(-130, pvy * 0.3 - 140), 135 + Math.min(110, peakMag * 0.08))
      ensureLoop()
      return
    }

    const travel = Math.hypot(px - downPos[0], py - downPos[1])
    const heldMs = now - downAt

    if (travel < 16 && (heldMs < 280 || wasCharged > 0.15)) {
      ent.combo = now - ent.lastHitAt < 850 ? Math.min(5, ent.combo + 1) : 1
      ent.lastHitAt = now
      const dmg = wasCharged > 0.18 ? 100 : 52 + ent.combo * 12
      const kickX = (ent.cx - px) * 4.2 + (Math.random() - 0.5) * 110
      const kickY = -230 - ent.combo * 30
      inflictImpact(ent, px, py, dmg, kickX, kickY)
      if (entities.includes(ent)) {
        ent.vx = kickX
        ent.vy = kickY
        ent.omega = ((ent.cx - px) / 55) * 3.5
        ent.inAir = true
      }
      ensureLoop()
      return
    }

    const [pvx, pvy, peakMag] = getPeakVelocity(now)
    const useVx = peakMag > Math.hypot(ent.vx, ent.vy) ? pvx * 1.4 : ent.vx * 1.25
    const useVy = peakMag > Math.hypot(ent.vx, ent.vy) ? pvy * 1.4 : ent.vy * 1.25
    ent.vx = Math.max(-3400, Math.min(3400, useVx))
    ent.vy = Math.max(-3400, Math.min(3400, useVy))
    ent.omega = Math.max(-16, Math.min(16, ent.vx * 0.0045))
    ent.inAir = true
    ensureLoop()
  }

  canvas.addEventListener('pointerleave', () => {
    if (hoveredEntity) {
      hoveredEntity = null
      canvas.classList.remove('hovering')
      ensureLoop()
    }
  })

  canvas.addEventListener('pointerup', endPointer)
  canvas.addEventListener('pointercancel', endPointer)

  syncSize()
  entities.push(createEntity(initialType, W / 2, false))
  ensureLoop()

  return {
    getIntactCount: () => entities.length,
    getPrimaryMaterial: () => (entities.length ? entities[entities.length - 1].item.material : ITEMS[initialType].material),
    // Prepare & return screen target for a newly typed rant:
    // If all current vessels already hold a rant, AUTOMATICALLY materialize a new vessel for this rant!
    prepareRantVessel(text, nextTypeFallback) {
      let target = entities.find(e => e.stuffedCount === 0)
      let spawnedType = null
      if (!target) {
        if (entities.length < maxEntitiesAllowed()) {
          const tIdx = nextTypeFallback
          const x = entities.length === 0 ? W / 2 : pickOpenTableX()
          target = createEntity(tIdx, x, true)
          entities.push(target)
          spawnedType = tIdx
          playPlace(target.item.material)
        } else {
          target = entities[entities.length - 1]
        }
      }
      const rect = canvas.getBoundingClientRect()
      const targetY = target.item.material === 'balloon' ? 168 : target.item.rimY
      const [wx, wy] = localToWorld(target, 200, targetY)
      ensureLoop()
      return {
        target,
        spawnedType,
        point: [rect.left + wx, rect.top + wy]
      }
    },
    commitRantToVessel(target, text) {
      if (!target || !entities.includes(target)) return
      target.stuffedCount++
      target.rants.push(text)
      const snippet = text.length > 9 ? text.slice(0, 9) + '…' : text
      target.label = target.rants.length > 1 ? `${snippet} +${target.rants.length - 1}` : snippet
      target.gulpSquash = 1.15
      // Immediately cue the smash guide right after bottling a rant so user sees what to do next!
      guideShowAfter = performance.now() + (totalSmashedHere === 0 ? 120 : 900)
      repaintEntityLayer(target)
      ensureLoop()
    },
    selectShelfType(nextType) {
      if (entities.length === 0) {
        const ent = createEntity(nextType, W / 2, true)
        entities.push(ent)
        playPlace(ent.item.material)
      } else if (entities.length === 1 && entities[0].damage === 0 && entities[0].stuffedCount === 0 && !entities[0].inAir) {
        const ent = createEntity(nextType, W / 2, true)
        entities[0] = ent
        playPlace(ent.item.material)
      } else {
        if (entities.length >= maxEntitiesAllowed()) {
          const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities.find(e => e !== grabbedEntity) || entities[0]
          const idx = entities.indexOf(victim)
          const ent = createEntity(nextType, victim.cx, true)
          entities[idx] = ent
          playPlace(ent.item.material)
        } else {
          const ent = createEntity(nextType, pickOpenTableX(), true)
          entities.push(ent)
          playPlace(ent.item.material)
        }
      }
      guideShowAfter = performance.now() + (totalSmashedHere === 0 ? 150 : 1100)
      ensureLoop()
    },
    spawnAdditional(nextType) {
      const cap = maxEntitiesAllowed()
      if (entities.length >= cap) {
        const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities.find(e => e !== grabbedEntity) || entities[0]
        const idx = entities.indexOf(victim)
        const ent = createEntity(nextType, victim.cx, true)
        entities.splice(idx, 1)
        entities.push(ent)
        playPlace(ent.item.material)
      } else {
        const x = entities.length === 0 ? W / 2 : pickOpenTableX()
        const ent = createEntity(nextType, x, true)
        entities.push(ent)
        playPlace(ent.item.material)
      }
      ensureLoop()
    },
    // Cascade a full row of fragile treasures onto the table at once ("摆满一桌 / 还堵着再来一排")!
    fillTableFeast(startType = 0, targetCount = 6) {
      const cap = Math.min(maxEntitiesAllowed(), targetCount)
      let added = 0
      while (entities.length < cap) {
        const tIdx = (startType + entities.length) % ITEMS.length
        const x = entities.length === 0 ? W / 2 : pickOpenTableX()
        const ent = createEntity(tIdx, x, true)
        ent.spawnScale = Math.max(0.18, 0.42 - added * 0.04)
        entities.push(ent)
        added++
      }
      // If table was already full, add 1 more fresh cycled piece so rapid clicking always responds!
      if (added === 0) {
        const tIdx = (startType + 1) % ITEMS.length
        const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities[0]
        const idx = entities.indexOf(victim)
        const ent = createEntity(tIdx, victim.cx, true)
        entities.splice(idx, 1)
        entities.push(ent)
      }
      // Immediately cue the animated horizontal sweep comet across the freshly placed row!
      guideShowAfter = performance.now() + 260
      playPlace(ITEMS[startType % ITEMS.length].material)
      ensureLoop()
    },
    // Cleanly set exact target lineup on the table (used by the interactive Gameplay Guide sandbox)
    resetTable(types = [0]) {
      grabbedEntity = null
      holdingStill = false
      chargeLevel = 0
      activeShards.length = 0
      latexShreds.length = 0
      entities.length = 0
      const list = Array.isArray(types) ? types : [types]
      const count = Math.min(maxEntitiesAllowed(), list.length)
      if (count === 1) {
        entities.push(createEntity(list[0], W / 2, true))
      } else if (count > 1) {
        const margin = Math.max(48, HALF_W + 10)
        const span = Math.max(40, W - margin * 2)
        for (let i = 0; i < count; i++) {
          const x = margin + (i / (count - 1)) * span
          const ent = createEntity(list[i], x, true)
          ent.spawnScale = Math.max(0.24, 0.48 - i * 0.04)
          entities.push(ent)
        }
      }
      if (count > 0) playPlace(ITEMS[list[0] % ITEMS.length].material)
      ensureLoop()
    },
    // Gentle exhale sweep before navigating to Trace
    sweepRubbleClear(onDone) {
      sweepingClear = true
      sweepProgress = 0
      ensureLoop()
      setTimeout(() => {
        if (!destroyed && onDone) onDone()
      }, reduce ? 120 : 420)
    },
    slamOne() {
      const target = entities[entities.length - 1]
      if (!target) return
      target.cy = Math.min(target.cy, FLOOR_Y - HALF_H - 135)
      target.vx = (Math.random() - 0.5) * 320
      target.vy = 1980
      target.omega = (Math.random() - 0.5) * 11
      target.inAir = true
      ensureLoop()
    },
    destroy() {
      destroyed = true
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }
}
