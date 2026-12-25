// Material-aware procedural Web Audio acoustics for Breakage: Ceramic, Crystal Glass, & Latex Balloon.
const MUTE_KEY = 'breakage.mute.v1'
let ctx = null
let muted = false
let lastTinkle = 0

try {
  muted = localStorage.getItem(MUTE_KEY) === '1'
} catch {}

function ensureCtx() {
  if (muted) return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!ctx) ctx = new AudioCtx()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

export function isMuted() {
  return muted
}

export function toggleMute() {
  muted = !muted
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {}
  if (!muted) playTinkle(0.5, 'glass')
  return muted
}

export function playExhale() {
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  // Warm open-fifth harmonic chime when releasing & clearing rubble
  ;[523.25, 783.99, 1174.66].forEach((f, i) => {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(f, now + i * 0.045)
    g.gain.setValueAtTime(0.001, now + i * 0.045)
    g.gain.exponentialRampToValueAtTime(0.085 / (i * 0.6 + 1), now + i * 0.045 + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.55 + i * 0.06)
    osc.connect(g).connect(ac.destination)
    osc.start(now + i * 0.045)
    osc.stop(now + 0.65 + i * 0.06)
  })
}

export function playPlace(material = 'ceramic') {
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = material === 'glass' ? 'sine' : 'triangle'
  const f = material === 'balloon' ? 280 : material === 'glass' ? 1320 : 420
  osc.frequency.setValueAtTime(f * (0.94 + Math.random() * 0.12), now)
  osc.frequency.exponentialRampToValueAtTime(f * (material === 'balloon' ? 1.25 : 0.55), now + 0.055)
  g.gain.setValueAtTime(0.09, now)
  g.gain.exponentialRampToValueAtTime(0.0008, now + 0.06)
  osc.connect(g).connect(ac.destination)
  osc.start(now)
  osc.stop(now + 0.065)
}

export function playGulp(material = 'ceramic') {
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()

  if (material === 'balloon') {
    // Stretchy rubber inflation squeak-swell
    osc.type = 'sine'
    osc.frequency.setValueAtTime(160, now)
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(0.13, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
    osc.connect(gain).connect(ac.destination)
    osc.start(now)
    osc.stop(now + 0.17)
    return
  }

  osc.type = 'sine'
  const base = material === 'glass' ? 380 : 220
  osc.frequency.setValueAtTime(base, now)
  osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.065)
  osc.frequency.exponentialRampToValueAtTime(base * 0.8, now + 0.15)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.exponentialRampToValueAtTime(0.14, now + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
  osc.connect(gain).connect(ac.destination)
  osc.start(now)
  osc.stop(now + 0.17)
}

export function playTinkle(vol = 0.4, material = 'ceramic') {
  if (material === 'balloon') return
  const perfNow = performance.now()
  if (perfNow - lastTinkle < 48) return
  lastTinkle = perfNow
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  const v = Math.min(1, Math.max(0.1, vol))
  const osc = ac.createOscillator()
  const g = ac.createGain()
  const f = material === 'glass'
    ? 3400 + Math.random() * 3800
    : 2100 + Math.random() * 2700
  osc.type = 'sine'
  osc.frequency.setValueAtTime(f, now)
  osc.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.085)
  g.gain.setValueAtTime(0.075 * v, now)
  g.gain.exponentialRampToValueAtTime(0.0005, now + 0.09)
  osc.connect(g).connect(ac.destination)
  osc.start(now)
  osc.stop(now + 0.095)
}

export function playCrack(intensity = 0.8, material = 'ceramic') {
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  const vol = Math.min(1.15, Math.max(0.3, intensity))

  if (material === 'balloon') {
    // Taut rubber slap / bounce
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(240, now)
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.11)
    g.gain.setValueAtTime(0.22 * vol, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    osc.connect(g).connect(ac.destination)
    osc.start(now)
    osc.stop(now + 0.13)
    return
  }

  const freqs = material === 'glass'
    ? [620, 2150, 3680, 5420]
    : [310, 980, 1680, 2740]

  freqs.forEach((f, idx) => {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = idx === 0 ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(f * (0.96 + Math.random() * 0.08), now)
    if (idx === 0) osc.frequency.exponentialRampToValueAtTime(120, now + 0.08)
    const decay = material === 'glass' ? 0.15 + idx * 0.03 : 0.1 + idx * 0.025
    g.gain.setValueAtTime((0.16 * vol) / (idx * 0.75 + 1), now)
    g.gain.exponentialRampToValueAtTime(0.0006, now + decay)
    osc.connect(g).connect(ac.destination)
    osc.start(now)
    osc.stop(now + decay + 0.01)
  })

  const len = Math.floor(ac.sampleRate * 0.05)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2))
  }
  const noise = ac.createBufferSource()
  noise.buffer = buf
  const filter = ac.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = material === 'glass' ? 4600 : 3000
  filter.Q.value = 1.6
  const ng = ac.createGain()
  ng.gain.value = 0.25 * vol
  noise.connect(filter).connect(ng).connect(ac.destination)
  noise.start(now)
}

export function playShatter(power = 1.1, material = 'ceramic') {
  const ac = ensureCtx()
  if (!ac) return
  const now = ac.currentTime
  const boost = Math.min(1.5, Math.max(0.85, power))

  if (material === 'balloon') {
    // Explosive air-pressure POP / BANG!
    const boom = ac.createOscillator()
    const bg = ac.createGain()
    boom.type = 'sine'
    boom.frequency.setValueAtTime(230, now)
    boom.frequency.exponentialRampToValueAtTime(30, now + 0.14)
    bg.gain.setValueAtTime(0.55 * boost, now)
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
    boom.connect(bg).connect(ac.destination)
    boom.start(now)
    boom.stop(now + 0.16)

    // Supersonic latex snap transient
    const len = Math.floor(ac.sampleRate * 0.09)
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.12))
    }
    const snap = ac.createBufferSource()
    snap.buffer = buf
    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1650
    bp.Q.value = 0.9
    const sg = ac.createGain()
    sg.gain.setValueAtTime(0.62 * boost, now)
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    snap.connect(bp).connect(sg).connect(ac.destination)
    snap.start(now)
    return
  }

  const isGlass = material === 'glass'

  // Impact thud
  const thud = ac.createOscillator()
  const tg = ac.createGain()
  thud.type = 'sine'
  thud.frequency.setValueAtTime(isGlass ? 220 : 165, now)
  thud.frequency.exponentialRampToValueAtTime(isGlass ? 58 : 38, now + 0.16)
  tg.gain.setValueAtTime((isGlass ? 0.24 : 0.36) * boost, now)
  tg.gain.exponentialRampToValueAtTime(0.001, now + 0.17)
  thud.connect(tg).connect(ac.destination)
  thud.start(now)
  thud.stop(now + 0.18)

  // Broadband shatter burst
  const len = Math.floor(ac.sampleRate * (isGlass ? 0.32 : 0.26))
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25))
  }
  const burst = ac.createBufferSource()
  burst.buffer = buf
  const hp = ac.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = isGlass ? 2100 : 880
  const bg = ac.createGain()
  bg.gain.setValueAtTime(0.36 * boost, now)
  bg.gain.exponentialRampToValueAtTime(0.001, now + (isGlass ? 0.32 : 0.26))
  burst.connect(hp).connect(bg).connect(ac.destination)
  burst.start(now)

  // Cascading shard chimes
  const count = isGlass ? 20 : 14
  for (let i = 0; i < count; i++) {
    const delay = 0.01 + i * 0.024 + Math.random() * 0.05
    const osc = ac.createOscillator()
    const g = ac.createGain()
    const baseF = isGlass
      ? 2900 + Math.random() * 4800
      : 1750 + Math.random() * 3600
    osc.type = isGlass ? 'sine' : (i % 3 === 0 ? 'triangle' : 'sine')
    osc.frequency.setValueAtTime(baseF, now + delay)
    osc.frequency.exponentialRampToValueAtTime(baseF * 0.94, now + delay + 0.11)
    const amp = (isGlass ? 0.09 : 0.1) * boost * Math.pow(0.89, i)
    g.gain.setValueAtTime(amp, now + delay)
    g.gain.exponentialRampToValueAtTime(0.0004, now + delay + 0.12)
    osc.connect(g).connect(ac.destination)
    osc.start(now + delay)
    osc.stop(now + delay + 0.13)
  }
}
