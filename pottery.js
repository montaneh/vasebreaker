// Multi-object Fragile Table & Chain-Reaction Destruction Engine for Breakage.
// Zero auto-shatter on spawn, O(1) cached spawning for rapid spam-clicking,
// object-to-object bowling collisions, and full-table arm-sweep destruction.
import { playPlace, playCrack, playShatter, playTinkle } from './sound.js?v=10'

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
  // 1. Directional studio soft shadow cast slightly right-back (matching overhead-left key light)
  const dir = c.createRadialGradient(x + rx * 0.24, y + 1.5, rx * 0.08, x + rx * 0.24, y + 1.5, rx * 1.42)
  dir.addColorStop(0, 'rgba(18, 20, 19, 0.20)')
  dir.addColorStop(0.45, 'rgba(18, 20, 19, 0.09)')
  dir.addColorStop(1, 'rgba(18, 20, 19, 0)')
  oval(c, x + rx * 0.24, y + 1.5, rx * 1.42, 15, dir)

  // 2. Centered diffuse ambient occlusion pool
  const amb = c.createRadialGradient(x, y + 1, rx * 0.06, x, y + 1, rx * 1.05)
  amb.addColorStop(0, caustic || 'rgba(16, 18, 17, 0.26)')
  amb.addColorStop(0.55, 'rgba(16, 18, 17, 0.10)')
  amb.addColorStop(1, 'rgba(16, 18, 17, 0)')
  oval(c, x, y + 1, rx * 1.05, 11, amb)

  // 3. Razor-sharp dark contact shadow directly under the ceramic/glass foot
  const contact = c.createRadialGradient(x, y, rx * 0.05, x, y, rx * 0.62)
  contact.addColorStop(0, 'rgba(12, 14, 13, 0.46)')
  contact.addColorStop(0.62, 'rgba(12, 14, 13, 0.18)')
  contact.addColorStop(1, 'rgba(12, 14, 13, 0)')
  oval(c, x, y, rx * 0.62, 5.2, contact)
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
  g.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.18})`)
  g.addColorStop(0.24, `rgba(255, 255, 255, ${alpha})`)
  g.addColorStop(0.76, `rgba(255, 255, 255, ${alpha * 0.65})`)
  g.addColorStop(1, 'rgba(255, 255, 255, 0)')
  c.fillStyle = g
  c.fill()
  c.restore()
}

// Curved studio softbox reflection patch (key to photorealistic 3D porcelain & glass)
function drawSoftboxPatch(c, x, y, rx, ry, rot, alpha = 0.72) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  const g = c.createRadialGradient(0, 0, rx * 0.1, 0, 0, Math.max(rx, ry))
  g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`)
  g.addColorStop(0.55, `rgba(255, 255, 254, ${alpha * 0.55})`)
  g.addColorStop(1, 'rgba(255, 255, 254, 0)')
  c.fillStyle = g
  c.beginPath()
  c.roundRect(-rx, -ry, rx * 2, ry * 2, Math.min(rx, ry) * 0.65)
  c.fill()
  c.restore()
}

// Subtle stoneware micro-grain texture for kiln-fired matte ceramics
function drawStoneGrain(c, rand, x0, y0, w, h, count, lightAlpha = 0.045, darkAlpha = 0.055) {
  for (let i = 0; i < count; i++) {
    const gx = x0 + rand() * w
    const gy = y0 + rand() * h
    const r = 0.6 + rand() * 1.15
    c.fillStyle = i % 2 === 0 ? `rgba(255, 255, 252, ${lightAlpha})` : `rgba(8, 10, 10, ${darkAlpha})`
    c.fillRect(gx, gy, r, r)
  }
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
    // Photorealistic 3D Song Celadon Jade Yuhuchun Vase (matching studio photograph lighting)
    const body = new Path2D(
      'M 164 58 C 179 84, 182 108, 175 138 C 164 182, 114 206, 114 264 C 114 312, 138 338, 155 347 L 245 347 C 262 338, 286 312, 286 264 C 286 206, 236 182, 225 138 C 218 108, 221 84, 236 58 Z'
    )
    // Unglazed stoneware foot ring + glaze drip bevel
    oval(c, 200, 350, 44.5, 6.2, '#b9afa2')
    oval(c, 200, 347.5, 46, 6.4, '#799384')

    c.save()
    c.clip(body)
    // Primary 3D cylindrical celadon shading (overhead-left softbox + right wall Fresnel bounce)
    const hg = c.createLinearGradient(112, 0, 288, 0)
    ;[
      [0, '#728a7d'],
      [0.12, '#99b3a4'],
      [0.28, '#c5dbd0'],
      [0.40, '#d7e8df'],
      [0.58, '#a6bfb1'],
      [0.82, '#698074'],
      [0.93, '#7d9689'],
      [1, '#b6cbbd']
    ].forEach(([s, col]) => hg.addColorStop(s, col))
    c.fillStyle = hg
    c.fillRect(100, 52, 200, 304)

    // Vertical 3D form shading (bright top shoulder, subtle neck undercut shadow, grounded base AO)
    const vg = c.createLinearGradient(0, 56, 0, 350)
    vg.addColorStop(0, 'rgba(255, 255, 253, 0.22)')
    vg.addColorStop(0.10, 'rgba(30, 48, 38, 0.14)')
    vg.addColorStop(0.32, 'rgba(255, 255, 253, 0.08)')
    vg.addColorStop(0.76, 'rgba(22, 38, 30, 0.04)')
    vg.addColorStop(1, 'rgba(18, 32, 25, 0.30)')
    c.fillStyle = vg
    c.fillRect(100, 52, 200, 304)

    // Spherical belly volume glow
    const vol = c.createRadialGradient(168, 240, 14, 196, 258, 108)
    vol.addColorStop(0, 'rgba(255, 255, 254, 0.34)')
    vol.addColorStop(0.55, 'rgba(255, 255, 254, 0.06)')
    vol.addColorStop(1, 'rgba(24, 42, 34, 0.24)')
    c.fillStyle = vol
    c.fillRect(100, 52, 200, 304)

    // Curved rectangular studio softbox window reflections on neck & shoulder
    drawSoftboxPatch(c, 166, 232, 16, 36, 0.14, 0.62)
    drawSoftboxPatch(c, 185, 114, 6.5, 22, -0.06, 0.56)
    drawGlossRibbon(c, 142, 206, 126, 260, 146, 322, 11, 0.36)
    // Subtle right Fresnel bounce rim
    drawGlossRibbon(c, 272, 218, 281, 262, 266, 316, 4.5, 0.24)
    c.restore()

    // Sculpted flared celadon lip with bright glaze rim & recessed interior mouth shadow
    const rimG = c.createLinearGradient(162, 0, 238, 0)
    rimG.addColorStop(0, '#8ba395')
    rimG.addColorStop(0.32, '#eaf5ef')
    rimG.addColorStop(0.66, '#b7ccc0')
    rimG.addColorStop(1, '#7a9284')
    oval(c, 200, 58, 36.5, 7.2, rimG)
    const mouthG = c.createLinearGradient(170, 54, 230, 62)
    mouthG.addColorStop(0, '#4d6357')
    mouthG.addColorStop(0.55, '#728a7d')
    mouthG.addColorStop(1, '#9ab2a4')
    oval(c, 200, 57.6, 30.5, 4.4, mouthG)
  } else if (type === 1) {
    // Photorealistic 3D Matte-Charcoal Stoneware Kintsugi Amphora (matching reference center vessel!)
    for (const dir of [-1, 1]) {
      c.save()
      c.translate(200, 0)
      c.scale(dir, 1)
      // Outer handle shadow & sculpted stoneware tube
      c.beginPath()
      c.moveTo(22, 94)
      c.bezierCurveTo(84, 72, 98, 142, 66, 182)
      c.lineWidth = 14
      c.lineCap = 'round'
      c.strokeStyle = '#181a1c'
      c.stroke()

      c.lineWidth = 8.5
      c.strokeStyle = dir === -1 ? '#32353a' : '#25282c'
      c.stroke()

      // Soft studio rim highlight along handle curve
      c.lineWidth = 2.4
      c.strokeStyle = dir === -1 ? 'rgba(255, 255, 255, 0.26)' : 'rgba(220, 224, 228, 0.18)'
      c.stroke()
      c.restore()
    }

    const body = new Path2D(
      'M 164 60 L 173 98 C 173 118, 114 134, 114 188 C 114 248, 142 308, 156 347 L 244 347 C 258 308, 286 248, 286 188 C 286 134, 227 118, 227 98 L 236 60 Z'
    )
    // Sculpted pedestal foot ring
    oval(c, 200, 350, 44, 6.2, '#141517')
    oval(c, 200, 347.5, 45, 6.4, '#2a2d32')

    c.save()
    c.clip(body)
    // Matte-satin charcoal cylindrical shading
    const hg = c.createLinearGradient(112, 0, 288, 0)
    ;[
      [0, '#121315'],
      [0.15, '#26292d'],
      [0.32, '#41454c'],
      [0.45, '#303338'],
      [0.72, '#181a1d'],
      [0.91, '#23262a'],
      [1, '#393d43']
    ].forEach(([s, col]) => hg.addColorStop(s, col))
    c.fillStyle = hg
    c.fillRect(100, 52, 200, 306)

    // Vertical 3D form lighting & shoulder catch-light
    const vg = c.createLinearGradient(0, 58, 0, 350)
    vg.addColorStop(0, 'rgba(255, 255, 255, 0.14)')
    vg.addColorStop(0.16, 'rgba(0, 0, 0, 0.24)')
    vg.addColorStop(0.40, 'rgba(255, 255, 255, 0.08)')
    vg.addColorStop(0.86, 'rgba(0, 0, 0, 0.18)')
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.42)')
    c.fillStyle = vg
    c.fillRect(100, 52, 200, 306)

    // Authentic stoneware micro-grain texture
    drawStoneGrain(c, rand, 110, 60, 180, 290, 950, 0.055, 0.07)

    // Soft satin studio softbox sheen on upper-left shoulder
    drawSoftboxPatch(c, 162, 190, 24, 42, 0.12, 0.18)

    // Authentic organic branching Kintsugi gold lacquer veins (dark recessed seam + metallic gold + glints)
    const veins = [
      [[202, 114], [190, 146], [204, 178], [186, 218], [198, 258], [174, 306], [160, 342]],
      [[190, 146], [156, 172], [126, 206], [116, 224]],
      [[204, 178], [238, 198], [268, 232], [278, 256]],
      [[186, 218], [154, 244], [134, 276]],
      [[198, 258], [236, 274], [258, 304]],
      [[156, 172], [148, 144]],
      [[238, 198], [248, 162], [262, 148]]
    ]
    c.lineCap = 'round'
    c.lineJoin = 'round'
    // Dark recessed crack channel first
    c.strokeStyle = 'rgba(8, 9, 10, 0.85)'
    c.lineWidth = 4.2
    for (const v of veins) {
      c.beginPath()
      v.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
    }
    // Metallic gold lacquer fill
    const goldG = c.createLinearGradient(118, 120, 278, 328)
    goldG.addColorStop(0, '#9e7022')
    goldG.addColorStop(0.28, '#f4d378')
    goldG.addColorStop(0.48, '#fff1b5')
    goldG.addColorStop(0.72, '#d59d3b')
    goldG.addColorStop(1, '#8c6018')
    c.strokeStyle = goldG
    c.lineWidth = 2.3
    for (const v of veins) {
      c.beginPath()
      v.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
    }
    // Specular gold glints along main vein
    c.strokeStyle = 'rgba(255, 250, 224, 0.65)'
    c.lineWidth = 0.8
    for (const v of veins.slice(0, 3)) {
      c.beginPath()
      v.forEach(([x, y], i) => (i ? c.lineTo(x - 0.4, y - 0.4) : c.moveTo(x - 0.4, y - 0.4)))
      c.stroke()
    }
    c.restore()

    // Sculpted matte charcoal rim + subtle interior depth
    const rimG = c.createLinearGradient(162, 0, 238, 0)
    rimG.addColorStop(0, '#181a1d')
    rimG.addColorStop(0.32, '#51565f')
    rimG.addColorStop(0.7, '#25282d')
    rimG.addColorStop(1, '#393d44')
    oval(c, 200, 60, 36.5, 6.8, rimG)
    oval(c, 200, 59.6, 29.5, 4.3, '#0b0c0e')
  } else if (type === 2) {
    // Sculpted 3D Fluted Terracotta Coral Vase
    const body = new Path2D(
      'M 164 68 L 164 102 C 122 114, 118 168, 150 192 C 102 214, 98 298, 144 348 L 256 348 C 302 298, 298 214, 250 192 C 282 168, 278 114, 236 102 L 236 68 Z'
    )
    oval(c, 200, 349.5, 56, 7, '#d9c2b2')

    c.save()
    c.clip(body)
    const hg = c.createLinearGradient(98, 0, 302, 0)
    ;[
      [0, '#7d2312'],
      [0.16, '#c4482e'],
      [0.36, '#f08b6f'],
      [0.48, '#f8b59f'],
      [0.74, '#cf5439'],
      [0.91, '#8c2916'],
      [1, '#b84730']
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
      c.lineWidth = 2.6
      c.strokeStyle = i < 0 ? 'rgba(255, 244, 236, 0.34)' : 'rgba(84, 18, 8, 0.28)'
      c.stroke()
    }

    const waist = c.createLinearGradient(0, 178, 0, 210)
    waist.addColorStop(0, 'rgba(98, 22, 10, 0)')
    waist.addColorStop(0.5, 'rgba(98, 22, 10, 0.32)')
    waist.addColorStop(1, 'rgba(98, 22, 10, 0)')
    c.fillStyle = waist
    c.fillRect(95, 178, 210, 32)

    drawStoneGrain(c, rand, 98, 68, 204, 282, 520, 0.04, 0.05)
    drawSoftboxPatch(c, 152, 258, 18, 36, 0.14, 0.36)
    drawSoftboxPatch(c, 154, 146, 12, 22, 0.08, 0.34)
    c.restore()

    oval(c, 200, 68, 36.5, 6.8, '#f5c2b0')
    oval(c, 200, 68, 30.5, 4.6, '#5c180b')
  } else if (type === 3) {
    // Photorealistic 3D Translucent Studio Crystal Wine Goblet (matching reference right vessel!)
    // Concentric refractive glass foot disc
    const footG = c.createLinearGradient(142, 0, 258, 0)
    footG.addColorStop(0, 'rgba(95, 106, 114, 0.42)')
    footG.addColorStop(0.18, 'rgba(255, 255, 255, 0.92)')
    footG.addColorStop(0.5, 'rgba(205, 212, 216, 0.32)')
    footG.addColorStop(0.82, 'rgba(255, 255, 255, 0.88)')
    footG.addColorStop(1, 'rgba(88, 98, 106, 0.48)')
    oval(c, 200, 347, 54, 8.8, footG)
    c.beginPath()
    c.ellipse(200, 347, 54, 8.8, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(55, 64, 70, 0.32)'
    c.lineWidth = 1.2
    c.stroke()
    c.beginPath()
    c.ellipse(200, 345.5, 48, 6.2, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)'
    c.lineWidth = 1.1
    c.stroke()

    // Crystal stem with refractive dark/bright vertical edges
    const stem = new Path2D(
      'M 193.5 216 C 196.5 246, 196.5 308, 187 343 L 213 343 C 203.5 308, 203.5 246, 206.5 216 Z'
    )
    c.save()
    c.clip(stem)
    const sg = c.createLinearGradient(188, 0, 212, 0)
    sg.addColorStop(0, 'rgba(58, 66, 72, 0.56)')
    sg.addColorStop(0.26, 'rgba(255, 255, 255, 0.96)')
    sg.addColorStop(0.52, 'rgba(175, 184, 190, 0.24)')
    sg.addColorStop(0.76, 'rgba(255, 255, 255, 0.9)')
    sg.addColorStop(1, 'rgba(54, 62, 68, 0.52)')
    c.fillStyle = sg
    c.fillRect(184, 214, 32, 134)
    c.restore()

    // Crystal goblet bowl with realistic Fresnel edge thickness & curved softbox window reflection
    const bowl = new Path2D(
      'M 146 66 C 134 118, 123 158, 144 192 C 162 216, 186 221, 200 221 C 214 221, 238 216, 256 192 C 277 158, 266 118, 254 66 Z'
    )
    c.save()
    c.clip(bowl)
    const bg = c.createLinearGradient(124, 0, 276, 0)
    bg.addColorStop(0, 'rgba(64, 74, 80, 0.44)')
    bg.addColorStop(0.08, 'rgba(255, 255, 255, 0.62)')
    bg.addColorStop(0.24, 'rgba(245, 248, 250, 0.14)')
    bg.addColorStop(0.50, 'rgba(255, 255, 255, 0.06)')
    bg.addColorStop(0.78, 'rgba(220, 228, 234, 0.16)')
    bg.addColorStop(0.92, 'rgba(255, 255, 255, 0.58)')
    bg.addColorStop(1, 'rgba(58, 68, 74, 0.46)')
    c.fillStyle = bg
    c.fillRect(118, 62, 164, 166)

    // Bottom thick-glass concave refraction lens at base of bowl
    const baseLens = c.createRadialGradient(200, 202, 6, 200, 214, 58)
    baseLens.addColorStop(0, 'rgba(255, 255, 255, 0.65)')
    baseLens.addColorStop(0.55, 'rgba(110, 122, 130, 0.28)')
    baseLens.addColorStop(1, 'rgba(42, 50, 56, 0.48)')
    oval(c, 200, 204, 56, 18, baseLens)

    // Curved rectangular studio softbox reflection on left glass wall
    drawSoftboxPatch(c, 154, 126, 11, 38, 0.06, 0.72)
    drawGlossRibbon(c, 146, 74, 135, 138, 158, 202, 9, 0.78)
    drawGlossRibbon(c, 248, 78, 261, 140, 242, 198, 4.5, 0.52)
    c.restore()

    // Crisp outer glass refraction contour
    c.beginPath()
    c.moveTo(146, 66)
    c.bezierCurveTo(134, 118, 123, 158, 144, 192)
    c.quadraticCurveTo(168, 218, 200, 221)
    c.quadraticCurveTo(232, 218, 256, 192)
    c.bezierCurveTo(277, 158, 266, 118, 254, 66)
    c.strokeStyle = 'rgba(54, 62, 68, 0.34)'
    c.lineWidth = 1.4
    c.stroke()

    c.beginPath()
    c.ellipse(200, 66, 54, 5.8, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(255, 255, 255, 0.92)'
    c.lineWidth = 1.6
    c.stroke()
    c.beginPath()
    c.ellipse(200, 66.5, 54, 5.8, 0, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(56, 64, 70, 0.24)'
    c.lineWidth = 0.8
    c.stroke()
  } else if (type === 4) {
    const outer = new Path2D(
      'M 134 148 L 266 148 L 282 164 L 282 334 L 266 348 L 134 348 L 118 334 L 118 164 Z'
    )
    c.save()
    c.clip(outer)
    const cg = c.createLinearGradient(118, 148, 282, 348)
    cg.addColorStop(0, 'rgba(255, 252, 245, 0.88)')
    cg.addColorStop(0.2, 'rgba(225, 236, 245, 0.36)')
    cg.addColorStop(0.5, 'rgba(255, 245, 225, 0.22)')
    cg.addColorStop(0.82, 'rgba(180, 165, 142, 0.46)')
    cg.addColorStop(1, 'rgba(255, 250, 238, 0.84)')
    c.fillStyle = cg
    c.fillRect(116, 146, 168, 206)

    c.fillStyle = 'rgba(255, 255, 255, 0.45)'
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

    c.strokeStyle = 'rgba(255, 255, 255, 0.82)'
    c.lineWidth = 1.4
    c.strokeRect(132, 162, 136, 170)
    drawSoftboxPatch(c, 136, 242, 10, 62, 0, 0.65)
    c.restore()

    c.strokeStyle = 'rgba(65, 72, 76, 0.32)'
    c.lineWidth = 1.4
    c.stroke(outer)

    const neckG = c.createLinearGradient(176, 0, 224, 0)
    neckG.addColorStop(0, '#8d6520')
    neckG.addColorStop(0.35, '#fff0b3')
    neckG.addColorStop(0.7, '#cfa048')
    neckG.addColorStop(1, '#7c5618')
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
    wg.addColorStop(0, '#241811')
    wg.addColorStop(0.28, '#5a3d2c')
    wg.addColorStop(0.46, '#75523d')
    wg.addColorStop(0.8, '#342218')
    wg.addColorStop(1, '#4b3325')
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

    drawSoftboxPatch(c, 142, 136, 16, 38, 0.42, 0.72)
    c.beginPath()
    c.arc(cx, cy, R - 8, 0.25, 1.15)
    c.strokeStyle = 'rgba(255, 255, 255, 0.52)'
    c.lineWidth = 4
    c.lineCap = 'round'
    c.stroke()
    c.restore()

    c.beginPath()
    c.arc(cx, cy, R, 0, Math.PI * 2)
    c.strokeStyle = 'rgba(65, 76, 84, 0.34)'
    c.lineWidth = 1.6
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
    bounce.addColorStop(0, 'rgba(255, 180, 175, 0.42)')
    bounce.addColorStop(1, 'rgba(255, 180, 175, 0)')
    c.fillStyle = bounce
    c.fillRect(110, 170, 180, 118)

    drawSoftboxPatch(c, 148, 128, 16, 36, 0.35, 0.78)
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
  let lastImpactForce = 0
  let impactFlash = 0
  let sweepingClear = false
  let sweepProgress = 0
  let shakeAmp = 0
  let flashAlpha = 0
  let hitStopUntil = 0
  let raf = 0
  let lastFrame = performance.now()
  let destroyed = false

  // Persistent baked rubble layer so every smash permanently adds shards to the chamber floor!
  const rubbleCanvas = document.createElement('canvas')
  const rubbleCtx = rubbleCanvas.getContext('2d')
  let hasBakedRubble = false

  function clearRubbleLayer() {
    hasBakedRubble = false
    rubbleCtx.setTransform(1, 0, 0, 1, 0, 0)
    rubbleCtx.clearRect(0, 0, rubbleCanvas.width, rubbleCanvas.height)
  }

  function drawShardOn(ctx, s, alpha = 1) {
    ctx.save()
    ctx.globalAlpha = alpha
    if (s.settled) {
      ctx.fillStyle = 'rgba(16, 18, 17, 0.22)'
      ctx.beginPath()
      ctx.ellipse(s.x + 2, s.y + 3, 7 * s.scale, 2.6 * s.scale, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.translate(s.x, s.y)
    ctx.rotate(s.rot)
    ctx.scale(s.scale, s.scale)
    ctx.translate(-s.lx, -s.ly)
    ctx.clip(s.path)
    ctx.drawImage(s.potRef, 0, 0, 400, 400)
    ctx.globalCompositeOperation = 'source-atop'
    ctx.strokeStyle = s.material === 'glass' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 244, 226, 0.65)'
    ctx.lineWidth = 2.1
    ctx.stroke(s.path)
    ctx.restore()
  }

  function drawLatexOn(ctx, l, alpha = 1) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(l.x, l.y)
    ctx.rotate(l.rot)
    ctx.beginPath()
    ctx.moveTo(-l.w / 2, 0)
    ctx.quadraticCurveTo(0, l.w * l.curl * 0.45, l.w / 2, 0)
    ctx.strokeStyle = l.color
    ctx.lineWidth = l.h
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.restore()
  }

  function restingYFor(floorOffset = 0) {
    return FLOOR_Y + floorOffset - HALF_H
  }

  function maxEntitiesAllowed() {
    return W < 540 ? 16 : 28
  }

  // Pick the most open 2.5D spot (x + subtle depth row) so placing more objects visibly fills the chamber!
  function pickOpenTableSpot() {
    if (entities.length === 0) return { x: W / 2, floorOffset: 0 }
    const margin = Math.max(46, HALF_W * 0.72)
    const span = Math.max(40, W - margin * 2)
    const depthRows = entities.length < 4 ? [0] : [-18, 0, 12]
    let best = { x: W / 2, floorOffset: 0 }
    let bestScore = -1
    const candidates = 23
    for (const rowOff of depthRows) {
      for (let i = 0; i < candidates; i++) {
        const frac = i === 0 ? 0.5 : (i % 2 === 1 ? 0.5 + Math.ceil(i / 2) / candidates : 0.5 - Math.ceil(i / 2) / candidates)
        const tx = margin + Math.max(0.02, Math.min(0.98, frac)) * span + (Math.random() - 0.5) * 14
        let minD = Infinity
        for (const ent of entities) {
          const dx = ent.cx - tx
          const dy = ((ent.floorOffset || 0) - rowOff) * 2.4
          minD = Math.min(minD, Math.hypot(dx, dy))
        }
        if (minD > bestScore) {
          bestScore = minD
          best = { x: tx, floorOffset: rowOff }
        }
      }
    }
    return best
  }

  function pickOpenTableX() {
    return pickOpenTableSpot().x
  }

  function createEntity(type, xPos, animatePop = true, floorOffset = 0) {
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
      floorOffset,
      cy: restingYFor(floorOffset),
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
    const crowdScale = entities.length > 5 ? Math.max(0.60, 1 - (entities.length - 5) * 0.022) : 1
    const depthScale = 1 + ((ent.floorOffset || 0) / 140)
    const base = SCALE * crowdScale * depthScale * ent.spawnScale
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
    const newW = Math.round(W * dpr)
    const newH = Math.round(H * dpr)
    canvas.width = newW
    canvas.height = newH

    // Preserve accumulated floor rubble across resizes
    if (rubbleCanvas.width !== newW || rubbleCanvas.height !== newH) {
      let snap = null
      if (hasBakedRubble && rubbleCanvas.width > 0 && rubbleCanvas.height > 0) {
        snap = document.createElement('canvas')
        snap.width = rubbleCanvas.width
        snap.height = rubbleCanvas.height
        snap.getContext('2d').drawImage(rubbleCanvas, 0, 0)
      }
      rubbleCanvas.width = newW
      rubbleCanvas.height = newH
      if (snap) {
        rubbleCtx.setTransform(1, 0, 0, 1, 0, 0)
        rubbleCtx.drawImage(snap, 0, 0, newW, newH)
      }
    }

    FLOOR_Y = H - 46
    SCALE = Math.min(0.92, Math.max(0.58, Math.min(W * 0.64, H * 0.78) / 340))
    HALF_H = 148 * SCALE
    HALF_W = 104 * SCALE

    for (const ent of entities) {
      if (prevW > 0) ent.cx = Math.max(HALF_W + 10, Math.min(W - HALF_W - 10, (ent.cx / prevW) * W))
      if (ent !== grabbedEntity && !ent.inAir) {
        ent.cy = restingYFor(ent.floorOffset || 0)
      }
    }
    if (prevFloor !== FLOOR_Y) {
      const dy = FLOOR_Y - prevFloor
      for (const s of activeShards) {
        s.y += dy
        if (s.floorY) s.floorY += dy
      }
      for (const l of latexShreds) {
        l.y += dy
        if (l.floorY) l.floorY += dy
      }
    }
    renderFrame(performance.now())
  }

  const ro = new ResizeObserver(syncSize)
  ro.observe(canvas)

  function bakeSettledDebris() {
    rubbleCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Stamp oldest settled shards onto the persistent floor canvas so rubble grows endlessly at 60fps!
    let i = 0
    while (activeShards.length > 260 && i < activeShards.length) {
      if (activeShards[i].settled) {
        const s = activeShards.splice(i, 1)[0]
        drawShardOn(rubbleCtx, s, 1)
        hasBakedRubble = true
      } else {
        i++
      }
    }
    // If still heavily overflowing mid-explosion, bake the oldest shards cleanly
    while (activeShards.length > 420) {
      const s = activeShards.shift()
      s.y = Math.min(s.floorY || FLOOR_Y - 3, Math.max(FLOOR_Y - 22, s.y))
      s.settled = true
      drawShardOn(rubbleCtx, s, 1)
      hasBakedRubble = true
    }

    let j = 0
    while (latexShreds.length > 80 && j < latexShreds.length) {
      if (latexShreds[j].settled) {
        const l = latexShreds.splice(j, 1)[0]
        drawLatexOn(rubbleCtx, l, 1)
        hasBakedRubble = true
      } else {
        j++
      }
    }
  }

  function trimDebrisCaps() {
    bakeSettledDebris()
    while (chips.length > 180) chips.shift()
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
    // Spread shards naturally across the 3D perspective floor depth + gradual pile-up as you smash more!
    const pileLift = Math.min(18, totalSmashedHere * 0.65) * Math.random()
    const floorSpread = (Math.random() - 0.42) * 34
    const shardFloorY = Math.min(H - 10, Math.max(FLOOR_Y - 26, FLOOR_Y + floorSpread - pileLift))
    return {
      path: s.path,
      lx: s.x,
      ly: s.y,
      potRef: ent.pot,
      material: ent.item.material,
      scale: entityScale(ent) || SCALE,
      x: wx,
      y: Math.min(shardFloorY, wy),
      floorY: shardFloorY,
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
    lastImpactForce = power
    impactFlash = 1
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
      const floorLimit = s.floorY || (FLOOR_Y - 3)
      if (s.y >= floorLimit) {
        s.y = floorLimit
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
      const lFloor = l.floorY || (FLOOR_Y - 2)
      if (l.y >= lFloor) {
        l.y = lFloor
        l.settled = true
      }
    }
    if (activeShards.length > 260 || latexShreds.length > 80) {
      bakeSettledDebris()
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
    if (shakeAmp > 0 || flashAlpha > 0 || grabbedEntity || comboFade > 0 || impactFlash > 0) return true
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

    if (impactFlash > 0) impactFlash = Math.max(0, impactFlash - dt * 0.85)

    c.save()
    if (shakeAmp > 0) {
      c.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2)
    }

    // True 1-Point Perspective 3D Recessed Physical Test Chamber (ceiling, side walls, back wall, floor + AO)
    const perspX = Math.max(38, Math.min(126, W * 0.135))
    const backT = Math.max(26, Math.min(62, H * 0.125))
    const backB = FLOOR_Y - Math.max(22, Math.min(44, H * 0.085))
    const backL = perspX
    const backR = W - perspX
    const backW = backR - backL
    const backH = backB - backT

    // 1. Ceiling Plane (shadowed upper recess)
    const ceilG = c.createLinearGradient(0, 0, 0, backT)
    ceilG.addColorStop(0, '#bdbeba')
    ceilG.addColorStop(0.55, '#caccc8')
    ceilG.addColorStop(1, '#d4d6d1')
    c.fillStyle = ceilG
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(W, 0)
    c.lineTo(backR, backT)
    c.lineTo(backL, backT)
    c.closePath()
    c.fill()

    // 2. Left Side Wall Plane (directional studio shadow gradient)
    const leftG = c.createLinearGradient(0, 0, backL, 0)
    leftG.addColorStop(0, '#cdd0cb')
    leftG.addColorStop(0.45, '#d5d7d2')
    leftG.addColorStop(1, '#bec0bb')
    c.fillStyle = leftG
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(backL, backT)
    c.lineTo(backL, backB)
    c.lineTo(0, H)
    c.closePath()
    c.fill()

    // 3. Right Side Wall Plane (soft studio bounce light)
    const rightG = c.createLinearGradient(W, 0, backR, 0)
    rightG.addColorStop(0, '#e3e5e0')
    rightG.addColorStop(0.55, '#d8dad5')
    rightG.addColorStop(1, '#c4c6c1')
    c.fillStyle = rightG
    c.beginPath()
    c.moveTo(W, 0)
    c.lineTo(W, H)
    c.lineTo(backR, backB)
    c.lineTo(backR, backT)
    c.closePath()
    c.fill()

    // 4. Back Wall Plane (matte architectural stone with overhead softbox glow)
    const backG = c.createLinearGradient(backL, backT, backR, backB)
    backG.addColorStop(0, '#cbcdc8')
    backG.addColorStop(0.48, '#d9dbd6')
    backG.addColorStop(1, '#d1d3ce')
    c.fillStyle = backG
    c.fillRect(backL, backT, backW, backH)

    // Soft overhead studio spotlight pool on back wall
    const wallLight = c.createRadialGradient(W * 0.5, backT + backH * 0.42, 16, W * 0.5, backT + backH * 0.48, backW * 0.62)
    wallLight.addColorStop(0, 'rgba(255, 255, 252, 0.46)')
    wallLight.addColorStop(0.6, 'rgba(255, 255, 252, 0.12)')
    wallLight.addColorStop(1, 'rgba(84, 88, 82, 0.08)')
    c.fillStyle = wallLight
    c.fillRect(backL, backT, backW, backH)

    // Ceiling-to-back-wall & corner ambient occlusion shadows
    const topAO = c.createLinearGradient(0, backT, 0, backT + 36)
    topAO.addColorStop(0, 'rgba(22, 25, 23, 0.16)')
    topAO.addColorStop(1, 'rgba(22, 25, 23, 0)')
    c.fillStyle = topAO
    c.fillRect(backL, backT, backW, 36)

    const leftAO = c.createLinearGradient(backL, 0, backL + 30, 0)
    leftAO.addColorStop(0, 'rgba(22, 25, 23, 0.14)')
    leftAO.addColorStop(1, 'rgba(22, 25, 23, 0)')
    c.fillStyle = leftAO
    c.fillRect(backL, backT, 30, backH)

    const rightAO = c.createLinearGradient(backR, 0, backR - 30, 0)
    rightAO.addColorStop(0, 'rgba(22, 25, 23, 0.11)')
    rightAO.addColorStop(1, 'rgba(22, 25, 23, 0)')
    c.fillStyle = rightAO
    c.fillRect(backR - 30, backT, 30, backH)

    // 5. Floor Plane (luminous matte studio porcelain deck coming forward)
    const floorG = c.createLinearGradient(0, backB, 0, H)
    floorG.addColorStop(0, '#d6d8d3')
    floorG.addColorStop(0.24, '#e6e7e2')
    floorG.addColorStop(0.76, '#eff0ec')
    floorG.addColorStop(1, '#e1e3de')
    c.fillStyle = floorG
    c.beginPath()
    c.moveTo(0, H)
    c.lineTo(backL, backB)
    c.lineTo(backR, backB)
    c.lineTo(W, H)
    c.closePath()
    c.fill()

    // Floor-to-back-wall ambient occlusion crease
    const floorAO = c.createLinearGradient(0, backB, 0, backB + 28)
    floorAO.addColorStop(0, 'rgba(22, 25, 23, 0.18)')
    floorAO.addColorStop(0.45, 'rgba(22, 25, 23, 0.06)')
    floorAO.addColorStop(1, 'rgba(22, 25, 23, 0)')
    c.fillStyle = floorAO
    c.beginPath()
    c.moveTo(backL - 24, backB + 28)
    c.lineTo(backL, backB)
    c.lineTo(backR, backB)
    c.lineTo(backR + 24, backB + 28)
    c.closePath()
    c.fill()

    // Crisp 3D perspective architectural seam lines
    c.strokeStyle = 'rgba(26, 29, 27, 0.17)'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(0, 0); c.lineTo(backL, backT)
    c.moveTo(W, 0); c.lineTo(backR, backT)
    c.moveTo(0, H); c.lineTo(backL, backB)
    c.moveTo(W, H); c.lineTo(backR, backB)
    c.strokeRect(backL + 0.5, backT + 0.5, backW - 1, backH - 1)
    c.stroke()

    // Subtle calibration hairlines, crosshairs & millimeter scales
    if (!disableGuide && W >= 360) {
      const midY = backT + backH * 0.52
      c.strokeStyle = 'rgba(26, 29, 27, 0.075)'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(0, H * 0.52); c.lineTo(backL, midY); c.lineTo(backR, midY); c.lineTo(W, H * 0.52)
      c.moveTo(W * 0.5, 0); c.lineTo(W * 0.5, backT); c.lineTo(W * 0.5, backB)
      c.moveTo(backL * 0.52, backT * 0.52); c.lineTo(backL * 0.52, H - (H - backB) * 0.52)
      c.moveTo(W - backL * 0.52, backT * 0.52); c.lineTo(W - backL * 0.52, H - (H - backB) * 0.52)
      c.stroke()

      c.strokeStyle = 'rgba(26, 29, 27, 0.28)'
      const crossPts = [
        [W * 0.5, midY],
        [backL + backW * 0.25, midY],
        [backL + backW * 0.75, midY],
        [backL * 0.52, (H * 0.52 + midY) * 0.5],
        [W - backL * 0.52, (H * 0.52 + midY) * 0.5],
        [W * 0.5, backT * 0.52]
      ]
      for (const [cx, cy] of crossPts) {
        c.beginPath()
        c.moveTo(cx - 6, cy); c.lineTo(cx + 6, cy)
        c.moveTo(cx, cy - 6); c.lineTo(cx, cy + 6)
        c.stroke()
      }

      const br = 9
      const bx1 = backL + 14
      const bx2 = backR - 14
      const by1 = backT + 14
      const by2 = backB - 14
      c.strokeStyle = 'rgba(26, 29, 27, 0.26)'
      c.beginPath()
      c.moveTo(bx1, by1 + br); c.lineTo(bx1, by1); c.lineTo(bx1 + br, by1)
      c.moveTo(bx2 - br, by1); c.lineTo(bx2, by1); c.lineTo(bx2, by1 + br)
      c.moveTo(bx1, by2 - br); c.lineTo(bx1, by2); c.lineTo(bx1 + br, by2)
      c.moveTo(bx2 - br, by2); c.lineTo(bx2, by2); c.lineTo(bx2, by2 - br)
      c.stroke()

      c.strokeStyle = 'rgba(26, 29, 27, 0.16)'
      c.beginPath()
      const topTickL = backL + backW * 0.26
      const topTickR = backR - backW * 0.26
      for (let x = topTickL; x <= topTickR; x += 6) {
        const idx = Math.round((x - topTickL) / 6)
        const len = idx % 10 === 0 ? 8 : idx % 5 === 0 ? 5.5 : 3
        c.moveTo(x, backT + 2); c.lineTo(x, backT + 2 + len)
      }
      for (let x = backL + 24; x <= backR - 24; x += 6) {
        const idx = Math.round((x - (backL + 24)) / 6)
        const len = idx % 10 === 0 ? 7.5 : idx % 5 === 0 ? 5 : 2.5
        c.moveTo(x, backB - 2); c.lineTo(x, backB - 2 - len)
      }
      const frontL = Math.max(40, backL * 0.72)
      const frontR = W - frontL
      for (let x = frontL; x <= frontR; x += 8) {
        const idx = Math.round((x - frontL) / 8)
        const len = idx % 10 === 0 ? 7 : idx % 5 === 0 ? 4.5 : 2.5
        c.moveTo(x, H - 6); c.lineTo(x, H - 6 - len)
      }
      c.stroke()

      const activeEnt = grabbedEntity || entities[entities.length - 1]
      const matCode = activeEnt
        ? activeEnt.item.material === 'ceramic' ? 'CERAMIC' : activeEnt.item.material === 'glass' ? 'CRYSTAL' : 'LATEX'
        : 'CLEARED'
      const specIdx = activeEnt ? String(activeEnt.type + 1).padStart(2, '0') : '--'
      const sealedTotal = entities.reduce((acc, e) => acc + e.stuffedCount, 0)
      const stressKpa = (sealedTotal * 14.2 + chargeLevel * 98.5).toFixed(1)

      c.font = '500 9.5px "SF Mono", ui-monospace, Menlo, monospace'
      c.textBaseline = 'top'
      c.textAlign = 'left'
      c.fillStyle = 'rgba(26, 29, 27, 0.54)'
      c.fillText(`MATERIAL: ${matCode}`, bx1 + 8, by1 + 6)
      c.fillText(`READY · ${specIdx}/08`, bx1 + 8, by1 + 19)

      c.textAlign = 'right'
      c.fillText('CHAMBER: 01', bx2 - 8, by1 + 6)
      c.fillStyle = chargeLevel > 0.1 || Number(stressKpa) > 20 ? '#e84a27' : 'rgba(26, 29, 27, 0.54)'
      c.fillText(`STRESS: ${stressKpa} kPa`, bx2 - 8, by1 + 19)
      if (lastImpactForce > 0) {
        c.fillStyle = impactFlash > 0.05 ? '#e84a27' : 'rgba(26, 29, 27, 0.45)'
        c.fillText(`IMPACT: ${lastImpactForce} N`, bx2 - 8, by1 + 32)
      }
    }

    // Deep recessed outer bezel shadow cast onto the chamber walls
    const edgeTop = c.createLinearGradient(0, 0, 0, 20)
    edgeTop.addColorStop(0, 'rgba(18, 22, 19, 0.24)')
    edgeTop.addColorStop(1, 'rgba(18, 22, 19, 0)')
    c.fillStyle = edgeTop
    c.fillRect(0, 0, W, 20)

    const edgeLeft = c.createLinearGradient(0, 0, 16, 0)
    edgeLeft.addColorStop(0, 'rgba(18, 22, 19, 0.16)')
    edgeLeft.addColorStop(1, 'rgba(18, 22, 19, 0)')
    c.fillStyle = edgeLeft
    c.fillRect(0, 0, 16, H)

    const rubbleAlpha = sweepingClear ? Math.max(0, 1 - sweepProgress * 1.15) : 1

    // Draw persistent baked rubble + live shattered floor shards behind live objects!
    if (rubbleAlpha > 0.01) {
      if (hasBakedRubble) {
        c.save()
        c.globalAlpha = rubbleAlpha
        const liftY = sweepingClear ? -sweepProgress * 32 : 0
        c.drawImage(rubbleCanvas, 0, liftY, W, H)
        c.restore()
      }
      for (const s of activeShards) {
        drawShardOn(c, s, rubbleAlpha)
      }
      for (const l of latexShreds) {
        drawLatexOn(c, l, rubbleAlpha)
      }
    }

    // Draw all live fragile objects back-to-front by depth row (grabbed one always in front!)
    const byDepth = [...entities].sort((a, b) => (a.floorOffset || 0) - (b.floorOffset || 0))
    const ordered = grabbedEntity
      ? [...byDepth.filter(e => e !== grabbedEntity), grabbedEntity]
      : byDepth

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
      const entFloorY = FLOOR_Y + (ent.floorOffset || 0)
      const lift = Math.max(0, entFloorY - HALF_H - drawCy)
      const shadowScale = Math.max(0.35, 1 - lift / 380) * ent.spawnScale
      const shadowAlpha = Math.max(0.15, 1 - lift / 330)
      drawFloorShadow(c, ent.cx, entFloorY + 3, ent.item.shadowR * SCALE * shadowScale, shadowAlpha, ent.item.caustic)

      const chg = isGrabbed ? chargeLevel : 0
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

      if (ent.hoverAmt > 0.04 && !isGrabbed) {
        c.save()
        c.beginPath()
        c.arc(ent.cx, drawCy + 6, HALF_W * 0.96, 0, Math.PI * 2)
        c.strokeStyle = `rgba(232, 74, 39, ${ent.hoverAmt * 0.42})`
        c.setLineDash([4, 4])
        c.lineWidth = 1.4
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

      // Realistic silver chrome binder-clipped vertical cream specimen card (matching studio instrument reference)
      if (ent.label && ent.spawnScale > 0.7) {
        c.save()
        const tagOffX = ent.item.material === 'balloon' ? 14 : Math.min(26, HALF_W * 0.28)
        const tagOffY = ent.item.material === 'balloon' ? -10 : -HALF_H * 0.04
        c.translate(ent.cx + jx + tagOffX, drawCy + jy + tagOffY)
        c.rotate(ent.angle * 0.65 - 0.13)

        const tw = 56
        const th = 76
        const cardX = -tw / 2
        const cardY = -th / 2 + 6

        // 1. Layered soft cast shadow onto the curved vessel body
        c.fillStyle = 'rgba(14, 18, 16, 0.10)'
        c.beginPath()
        c.roundRect(cardX + 4.5, cardY + 6, tw, th, 2)
        c.fill()
        c.fillStyle = 'rgba(14, 18, 16, 0.22)'
        c.beginPath()
        c.roundRect(cardX + 2.2, cardY + 3.2, tw, th, 1.8)
        c.fill()

        // 2. Vertical cream archival cardstock with subtle directional paper shading
        const paperG = c.createLinearGradient(cardX, cardY, cardX + tw, cardY + th)
        paperG.addColorStop(0, '#f9f8f4')
        paperG.addColorStop(0.55, '#f2f1eb')
        paperG.addColorStop(1, '#e6e4dc')
        c.fillStyle = paperG
        c.beginPath()
        c.roundRect(cardX, cardY, tw, th, 1.5)
        c.fill()
        c.strokeStyle = 'rgba(26, 29, 27, 0.18)'
        c.lineWidth = 0.85
        c.stroke()

        // Subtle contact shadow cast by the chrome clamp onto the top of the card
        const jawShadow = c.createLinearGradient(0, cardY, 0, cardY + 12)
        jawShadow.addColorStop(0, 'rgba(16, 20, 18, 0.20)')
        jawShadow.addColorStop(1, 'rgba(16, 20, 18, 0)')
        c.fillStyle = jawShadow
        c.fillRect(cardX + 1, cardY + 1, tw - 2, 11)

        // 3. Wrapped rant text (up to 3 bold lines, left-aligned like specimen label)
        c.font = '600 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        c.fillStyle = '#181b19'
        c.textAlign = 'left'
        c.textBaseline = 'top'
        const maxLineW = tw - 12
        const lines = []
        let cur = ''
        for (const ch of [...ent.label]) {
          if (c.measureText(cur + ch).width > maxLineW && cur.length > 0) {
            lines.push(cur)
            cur = ch
            if (lines.length === 2) break
          } else {
            cur += ch
          }
        }
        if (cur && lines.length < 3) {
          let last = cur
          while (c.measureText(last).width > maxLineW && last.length > 1) {
            last = last.slice(0, -1)
          }
          lines.push(last)
        }
        const textStartY = cardY + 14
        lines.forEach((ln, idx) => {
          c.fillText(ln, cardX + 6, textStartY + idx * 13)
        })

        // 4. Micro-barcode near bottom of specimen card
        c.fillStyle = 'rgba(24, 27, 25, 0.78)'
        const bcX = cardX + 6
        const bcY = cardY + th - 20
        const bcW = tw - 12
        const seedCode = (ent.uid * 31 + ent.type * 17) >>> 0
        for (let bx = 0; bx < bcW; bx += 2.6) {
          const hBit = ((seedCode + Math.round(bx * 13)) % 5)
          const barW = hBit === 0 ? 1.8 : hBit === 1 ? 1.2 : 0.75
          if (hBit !== 4) c.fillRect(bcX + bx, bcY, barW, 8.5)
        }

        // 5. Specimen catalog footer (REF. 01 / CERAMIC)
        const matTag = ent.item.material === 'ceramic' ? 'CERAMIC' : ent.item.material === 'glass' ? 'CRYSTAL' : 'LATEX'
        const refTag = `REF.${String(ent.type + 1).padStart(2, '0')} / ${matTag}`
        c.font = '500 5.4px "SF Mono", ui-monospace, Menlo, monospace'
        c.fillStyle = 'rgba(24, 27, 25, 0.62)'
        c.textAlign = 'center'
        c.textBaseline = 'bottom'
        c.fillText(refTag, 0, cardY + th - 3.5)

        // 6. Metallic silver chrome binder clip gripping top-center of card
        const clipY = cardY - 2
        // Wire handle loop above clamp
        c.beginPath()
        c.ellipse(0, clipY - 9, 6.2, 7.2, 0, Math.PI * 0.12, Math.PI * 0.88, true)
        c.strokeStyle = 'rgba(20, 24, 22, 0.38)'
        c.lineWidth = 3.2
        c.stroke()
        c.strokeStyle = '#d8dde0'
        c.lineWidth = 1.9
        c.stroke()
        c.strokeStyle = 'rgba(255, 255, 255, 0.85)'
        c.lineWidth = 0.75
        c.stroke()

        // Brushed chrome clamp jaw body
        const jawW = 20
        const jawH = 12
        const jawX = -jawW / 2
        const jawY = clipY - 5
        const chromeG = c.createLinearGradient(jawX, jawY, jawX + jawW, jawY + jawH)
        chromeG.addColorStop(0, '#72787d')
        chromeG.addColorStop(0.24, '#eef1f3')
        chromeG.addColorStop(0.48, '#a4aab0')
        chromeG.addColorStop(0.74, '#f7f9fa')
        chromeG.addColorStop(1, '#585e63')
        c.fillStyle = chromeG
        c.beginPath()
        c.roundRect(jawX, jawY, jawW, jawH, 2.2)
        c.fill()
        c.strokeStyle = 'rgba(24, 28, 30, 0.42)'
        c.lineWidth = 0.75
        c.stroke()

        // Clamp top lip highlight & center rivet pin
        c.fillStyle = 'rgba(255, 255, 255, 0.78)'
        c.fillRect(jawX + 2, jawY + 1.2, jawW - 4, 1.3)
        c.beginPath()
        c.arc(0, jawY + jawH * 0.56, 2.1, 0, Math.PI * 2)
        c.fillStyle = '#5f656a'
        c.fill()
        c.beginPath()
        c.arc(-0.5, jawY + jawH * 0.52, 0.85, 0, Math.PI * 2)
        c.fillStyle = '#f2f5f7'
        c.fill()
        c.restore()
      }

      if (chg > 0.04) {
        c.save()
        c.beginPath()
        const ringR = HALF_W * (1.38 - chg * 0.72)
        c.arc(ent.cx, drawCy, ringR, 0, Math.PI * 2)
        c.strokeStyle = `rgba(232, 74, 39, ${0.32 + chg * 0.62})`
        c.lineWidth = 1.6 + chg * 2.2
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
      c.globalAlpha = comboFade * 0.24
      c.font = '700 54px "SF Mono", ui-monospace, Menlo, monospace'
      c.fillStyle = '#e84a27'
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
        c.strokeStyle = `rgba(232, 74, 39, ${age * frac * 0.78})`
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
        const ent = entities[0]
        const sx = ent.cx
        const sy = ent.cy + 4
        const ex = Math.min(W - 48, ent.cx + 84)
        const ey = FLOOR_Y - 4
        const ctrlX = sx + 64
        const ctrlY = sy - 26

        c.beginPath()
        c.moveTo(sx, sy)
        c.quadraticCurveTo(ctrlX, ctrlY, ex, ey)
        c.setLineDash([4, 4])
        c.strokeStyle = 'rgba(232, 74, 39, 0.48)'
        c.lineWidth = 1.8
        c.stroke()
        c.setLineDash([])

        const cycle = (now % 1600) / 1600
        if (cycle < 0.72) {
          const t = Math.pow(cycle / 0.72, 1.8)
          const gx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * ctrlX + t * t * ex
          const gy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * ctrlY + t * t * ey
          c.beginPath()
          c.arc(gx, gy, 7.5, 0, Math.PI * 2)
          c.fillStyle = 'rgba(232, 74, 39, 0.92)'
          c.fill()
          c.beginPath()
          c.arc(gx, gy, 13.5, 0, Math.PI * 2)
          c.strokeStyle = 'rgba(232, 74, 39, 0.35)'
          c.lineWidth = 1.5
          c.stroke()
        } else {
          const rp = (cycle - 0.72) / 0.28
          c.beginPath()
          c.arc(ex, ey, 6 + rp * 26, 0, Math.PI * 2)
          c.strokeStyle = `rgba(232, 74, 39, ${(1 - rp) * 0.68})`
          c.lineWidth = 2
          c.stroke()
        }

        const label = enLang ? 'DRAG & SLAM' : '拽住摔碎'
        c.font = '500 10.5px "SF Mono", -apple-system, "PingFang SC", monospace'
        c.fillStyle = 'rgba(26, 29, 27, 0.44)'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(label, W * 0.5, FLOOR_Y + 21)
      } else {
        const xs = entities.map(e => e.cx)
        const leftX = Math.max(46, Math.min(...xs) - 56)
        const rightX = Math.min(W - 46, Math.max(...xs) + 56)
        const sweepY = FLOOR_Y - HALF_H * 0.92

        c.beginPath()
        c.moveTo(leftX, sweepY)
        c.lineTo(rightX, sweepY)
        c.setLineDash([5, 5])
        c.strokeStyle = 'rgba(232, 74, 39, 0.34)'
        c.lineWidth = 1.5
        c.stroke()
        c.setLineDash([])

        if (guideSweepX > 0) {
          const tailX = Math.max(leftX, guideSweepX - 95)
          const grad = c.createLinearGradient(tailX, 0, guideSweepX, 0)
          grad.addColorStop(0, 'rgba(232, 74, 39, 0)')
          grad.addColorStop(1, 'rgba(232, 74, 39, 0.88)')
          c.beginPath()
          c.moveTo(tailX, sweepY)
          c.lineTo(guideSweepX, sweepY)
          c.strokeStyle = grad
          c.lineWidth = 4
          c.lineCap = 'round'
          c.stroke()

          c.beginPath()
          c.arc(guideSweepX, sweepY, 6.5, 0, Math.PI * 2)
          c.fillStyle = '#e84a27'
          c.fill()
        }

        const label = enLang ? 'SWIPE ACROSS TO SMASH ALL' : '划过整排全碎'
        c.font = '500 10.5px "SF Mono", -apple-system, "PingFang SC", monospace'
        c.fillStyle = 'rgba(26, 29, 27, 0.44)'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(label, W * 0.5, FLOOR_Y + 21)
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
      const cap = maxEntitiesAllowed()
      if (entities.length >= cap) {
        const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities.find(e => e !== grabbedEntity) || entities[0]
        const idx = entities.indexOf(victim)
        const spot = pickOpenTableSpot()
        const ent = createEntity(nextType, spot.x, true, spot.floorOffset)
        entities.splice(idx, 1)
        entities.push(ent)
        playPlace(ent.item.material)
      } else {
        const spot = entities.length === 0 ? { x: W / 2, floorOffset: 0 } : pickOpenTableSpot()
        const ent = createEntity(nextType, spot.x, true, spot.floorOffset)
        entities.push(ent)
        playPlace(ent.item.material)
      }
      guideShowAfter = performance.now() + (totalSmashedHere === 0 ? 150 : 1100)
      ensureLoop()
    },
    spawnAdditional(nextType) {
      const cap = maxEntitiesAllowed()
      if (entities.length >= cap) {
        const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities.find(e => e !== grabbedEntity) || entities[0]
        const idx = entities.indexOf(victim)
        const spot = pickOpenTableSpot()
        const ent = createEntity(nextType, spot.x, true, spot.floorOffset)
        entities.splice(idx, 1)
        entities.push(ent)
        playPlace(ent.item.material)
      } else {
        const spot = entities.length === 0 ? { x: W / 2, floorOffset: 0 } : pickOpenTableSpot()
        const ent = createEntity(nextType, spot.x, true, spot.floorOffset)
        entities.push(ent)
        playPlace(ent.item.material)
      }
      ensureLoop()
    },
    // Always ADD up to 6 MORE fragile treasures onto the table so clicking ×6 keeps piling them up!
    fillTableFeast(startType = 0, addCount = 6) {
      const cap = maxEntitiesAllowed()
      const targetTotal = Math.min(cap, entities.length + addCount)
      let added = 0
      while (entities.length < targetTotal) {
        const tIdx = (startType + entities.length) % ITEMS.length
        const spot = entities.length === 0 ? { x: W / 2, floorOffset: 0 } : pickOpenTableSpot()
        const ent = createEntity(tIdx, spot.x, true, spot.floorOffset)
        ent.spawnScale = Math.max(0.18, 0.42 - added * 0.04)
        entities.push(ent)
        added++
      }
      // If already at the full 28-piece cap, cycle in 3 fresh pieces at new spots so rapid clicking still responds!
      if (added === 0) {
        for (let k = 0; k < 3; k++) {
          const tIdx = (startType + k + 1) % ITEMS.length
          const victim = entities.find(e => e !== grabbedEntity && e.stuffedCount === 0) || entities[0]
          const idx = entities.indexOf(victim)
          const spot = pickOpenTableSpot()
          const ent = createEntity(tIdx, spot.x, true, spot.floorOffset)
          entities.splice(idx, 1)
          entities.push(ent)
        }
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
      sweepingClear = false
      sweepProgress = 0
      activeShards.length = 0
      latexShreds.length = 0
      clearRubbleLayer()
      entities.length = 0
      const list = Array.isArray(types) ? types : [types]
      const count = Math.min(maxEntitiesAllowed(), list.length)
      if (count === 1) {
        entities.push(createEntity(list[0], W / 2, true, 0))
      } else if (count > 1) {
        const margin = Math.max(48, HALF_W + 10)
        const span = Math.max(40, W - margin * 2)
        for (let i = 0; i < count; i++) {
          const x = margin + (i / (count - 1)) * span
          const ent = createEntity(list[i], x, true, 0)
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
        clearRubbleLayer()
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
