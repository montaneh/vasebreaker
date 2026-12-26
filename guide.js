// Interactive "Play-to-Learn" Gameplay Introduction Page for Breakage.
// Every card is a live, touchable mini-toy using the real physics, acoustics, and NLP engines.
import { ITEMS, paintItem, getShardTemplate, createBreakageStage } from './pottery.js?v=10'
import { playGulp, playShatter, playPlace } from './sound.js?v=10'
import { redactPrivacy, analyzeRants } from './insights.js?v=10'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]

export function mountGuide(container, { en = false, onStartStudio }) {
  const t = (zh, eng) => (en ? eng : zh)
  const cleanups = []
  let disposed = false

  const sampleSparks = () =>
    t(
      ['方案又双叒改了', '失眠到凌晨三点', '不想再硬撑装大人了'],
      ['Endless revisions again', 'Wide awake at 3am', 'Tired of pretending I’m fine']
    )

  const privacySamples = () =>
    t(
      [
        '张总13800138000半夜又让我改PPT方案，论文也写不完',
        '科目三又挂了，驾校王教练凶死了，倒车入库压线',
        '跟林晓明吵架失眠到凌晨，房租没钱交好焦虑'
      ],
      [
        'Manager @alex 13800138000 pinged at midnight — slides & thesis unfinished',
        'Failed the road test again, instructor yelled all morning, totally fed up',
        'Argued all night, sleepless till 4am and stressed about rent'
      ]
    )

  container.innerHTML = `
    <div class="guide-view">
      <header class="guide-hero">
        <p class="guide-kicker">BREAKAGE · ${t('互动玩法指南', 'INTERACTIVE GUIDE')}</p>
        <h1>${t('把说不出口的坏心情，亲手砸个粉碎。', 'Turn unspoken bad moods into shattered pieces.')}</h1>
        <p class="guide-lead">${t('不用看长篇说明，直接动手试试下面 4 个小机关：', 'Skip the manual — touch and try all 4 mechanics right below:')}</p>
      </header>

      <!-- Card 01: Bottle It -->
      <section class="guide-card">
        <div class="g-head">
          <span class="g-num">01</span>
          <div>
            <h2>${t('说出来，化作易碎品', 'Say it, bottle it')}</h2>
            <p>${t('每输入一句吐槽按回车，都会凝结进一只专属器物——点下方词条试试：', 'Every rant seals inside its own fragile object — tap a phrase below:')}</p>
          </div>
        </div>

        <div class="demo-bottle-box">
          <canvas id="demo-bottle-canvas" class="demo-bottle-canvas" width="520" height="280"></canvas>
          <div class="demo-sparks">
            ${sampleSparks()
              .map((sp, i) => `<button class="demo-spark-btn" type="button" data-spark="${i}">＋ “${sp}”</button>`)
              .join('')}
          </div>
        </div>
      </section>

      <!-- Card 02: 3 Ways to Smash -->
      <section class="guide-card">
        <div class="g-head">
          <span class="g-num">02</span>
          <div>
            <h2>${t('三种手法，怎么解气怎么砸', 'Three ways to wreck it')}</h2>
            <p>${t('在下方试验场亲手试一遍，点亮全部三项手势：', 'Try each gesture in the live sandbox below to light up all 3 badges:')}</p>
          </div>
        </div>

        <div class="gesture-badges">
          <button class="g-mode-btn" type="button" data-gmode="slam" aria-pressed="true">
            <span class="g-check" id="chk-slam">○</span> ${t('拽住猛摔', 'Grab & Slam')}
          </button>
          <button class="g-mode-btn" type="button" data-gmode="sweep" aria-pressed="false">
            <span class="g-check" id="chk-sweep">○</span> ${t('一划横扫整排', 'Swipe Full Row')}
          </button>
          <button class="g-mode-btn" type="button" data-gmode="hold" aria-pressed="false">
            <span class="g-check" id="chk-hold">○</span> ${t('按住蓄力自爆', 'Hold to Detonate')}
          </button>
        </div>

        <div class="demo-arena-wrap">
          <canvas id="demo-arena" class="stage-canvas"></canvas>
          <span id="demo-arena-tip" class="demo-arena-tip">${t('按住器物往地上或墙上狠摔 ↘', 'Grab the goblet and slam it into the floor or wall ↘')}</span>
        </div>
      </section>

      <!-- Card 03: 8 Fragile Objects & 3 Materials -->
      <section class="guide-card">
        <div class="g-head">
          <span class="g-num">03</span>
          <div>
            <h2>${t('8 款易碎珍玩 · 3 种真实声学材质', '8 fragile curios · 3 acoustic materials')}</h2>
            <p>${t('直接点击任意器物，体验陶瓷闷响、水晶高频迸裂与气球充气爆破：', 'Tap any piece below to shatter or pop it on the spot:')}</p>
          </div>
        </div>

        <div id="treasure-grid" class="treasure-grid"></div>
      </section>

      <!-- Card 04: Live Privacy X-Ray & Real Word Cloud -->
      <section class="guide-card">
        <div class="g-head">
          <span class="g-num">04</span>
          <div>
            <h2>${t('真实分词词云 · 隐私自动打码', 'Real-word cloud · Auto privacy shield')}</h2>
            <p>${t('原话随瓶销毁不落盘；人名与号码自动打码，不塞任何假鸡汤词：', 'Raw text vanishes on shatter; names & numbers are masked automatically:')}</p>
          </div>
        </div>

        <div class="xray-box">
          <div class="xray-samples">
            ${[0, 1, 2]
              .map(
                i =>
                  `<button class="xray-sample-btn" type="button" data-sample="${i}" aria-pressed="${i === 0}">${
                    t(['例 1 · 职场与论文', '例 2 · 驾考破防', '例 3 · 吵架与房租'], ['Ex 1 · Work & Thesis', 'Ex 2 · Road Test', 'Ex 3 · Rent & Fight'])[i]
                  }</button>`
              )
              .join('')}
          </div>

          <input
            id="xray-input"
            class="xray-input"
            type="text"
            maxlength="120"
            spellcheck="false"
            aria-label="${t('测试任意吐槽分词与打码', 'Test live segmentation & privacy masking')}"
          >

          <div class="xray-arrow" aria-hidden="true">↓ ${t('砸碎后仅提炼以下内容进入词云（点击词条可隐藏）', 'Only these masked tokens enter your cloud (tap to hide)')}</div>

          <div id="xray-output" class="xray-output"></div>
        </div>
      </section>

      <div class="guide-cta-wrap">
        <button id="guide-go" class="guide-go-btn" type="button">${t('去砸第一只瓶子', 'Enter Studio & Smash')} →</button>
      </div>
    </div>`

  // =========================================================================
  // Toy 01: Live Bottle Inscription Mini-Canvas
  // =========================================================================
  const bottleCanvas = $('#demo-bottle-canvas', container)
  const bc = bottleCanvas.getContext('2d')
  let bSealed = t('点下方词条装瓶', 'Tap a phrase below')
  let bHasRant = false
  let bSquash = 0
  let bType = 4 // Murano Perfume Flacon -> cycles playfully!
  let bRaf = 0

  function drawBottleDemo() {
    bRaf = 0
    if (disposed) return
    bc.setTransform(2, 0, 0, 2, 0, 0)
    bc.clearRect(0, 0, 260, 140)

    if (bSquash > 0.005) bSquash *= 0.84
    else bSquash = 0

    // Subtle floor line & shadow
    bc.strokeStyle = 'rgba(28, 32, 29, 0.10)'
    bc.beginPath()
    bc.moveTo(40, 124)
    bc.lineTo(220, 124)
    bc.stroke()

    const pot = paintItem(bType)
    const sx = 0.34 * (1 + bSquash * 0.12)
    const sy = 0.34 * (1 - bSquash * 0.1)
    bc.save()
    bc.translate(130, 69)
    bc.scale(sx, sy)
    bc.drawImage(pot, -200, -202, 400, 400)
    bc.restore()

    // Thermal paper specimen tag on vessel belly
    if (bSealed) {
      bc.save()
      bc.translate(130, 74)
      bc.rotate(-0.04)
      bc.font = '600 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
      const label = bSealed.length > 10 ? bSealed.slice(0, 10) + '…' : bSealed
      const tw = Math.max(72, bc.measureText(label).width + 20)
      const th = 28
      bc.fillStyle = 'rgba(20, 24, 21, 0.14)'
      bc.beginPath()
      bc.roundRect(-tw / 2 + 1, -th / 2 + 2, tw, th, 2.5)
      bc.fill()
      bc.fillStyle = bHasRant ? '#fafaf6' : 'rgba(250, 250, 246, 0.78)'
      bc.strokeStyle = 'rgba(26, 29, 27, 0.24)'
      bc.lineWidth = 1
      bc.beginPath()
      bc.roundRect(-tw / 2, -th / 2, tw, th, 2.5)
      bc.fill()
      bc.stroke()
      if (bHasRant) {
        bc.fillStyle = '#e84a27'
        bc.fillRect(-tw / 2 + 3.5, -th / 2 + 3.5, 2.5, 2.5)
      }
      bc.fillStyle = bHasRant ? '#1a1d1b' : '#555b56'
      bc.textAlign = 'center'
      bc.textBaseline = 'middle'
      bc.fillText(label, 0, -1)
      bc.restore()
    }

    if (bSquash > 0.005) {
      bRaf = requestAnimationFrame(drawBottleDemo)
    }
  }
  drawBottleDemo()
  cleanups.push(() => cancelAnimationFrame(bRaf))

  $$('.demo-spark-btn', container).forEach((btn, idx) => {
    btn.onclick = () => {
      const phrase = sampleSparks()[idx]
      const sRect = btn.getBoundingClientRect()
      const cRect = bottleCanvas.getBoundingClientRect()
      const wisp = document.createElement('div')
      wisp.className = 'flying-wisp'
      wisp.textContent = phrase
      document.body.append(wisp)

      const sx = sRect.left + sRect.width / 2
      const sy = sRect.top + sRect.height / 2
      const tx = cRect.left + cRect.width / 2
      const ty = cRect.top + cRect.height * 0.24

      const anim = wisp.animate(
        [
          { transform: `translate(${sx - 40}px, ${sy - 12}px) scale(0.95)`, opacity: 0.95 },
          { transform: `translate(${tx - 30}px, ${ty}px) scale(0.2)`, opacity: 0.1 }
        ],
        { duration: 260, easing: 'cubic-bezier(0.22, 0.85, 0.25, 1)' }
      )
      anim.onfinish = () => {
        wisp.remove()
        if (disposed) return
        bType = [4, 0, 5][idx % 3]
        bSealed = phrase
        bHasRant = true
        bSquash = 1
        playGulp(ITEMS[bType].material)
        drawBottleDemo()
      }
    }
  })

  // =========================================================================
  // Toy 02: Live 3-Gesture Mini Physics Sandbox
  // =========================================================================
  const arenaCanvas = $('#demo-arena', container)
  const arenaTip = $('#demo-arena-tip', container)
  const modeBtns = $$('.g-mode-btn', container)
  let currentMode = 'slam'
  let respawnTimer = 0
  let pointerDownAt = 0
  let pointerDownPos = [0, 0]
  let maxDragDist = 0
  let shatteredInGesture = 0

  const unlocked = { slam: false, sweep: false, hold: false }
  const markUnlocked = key => {
    if (unlocked[key]) return
    unlocked[key] = true
    const el = $(`#chk-${key}`, container)
    if (el) {
      el.textContent = '✓'
      el.parentElement.classList.add('done')
    }
  }

  const miniStage = createBreakageStage(arenaCanvas, {
    type: 3, // Crystal Wine Goblet
    disableGuide: true,
    onShatter(power, remaining) {
      shatteredInGesture++
      const heldDuration = performance.now() - pointerDownAt

      if (shatteredInGesture >= 2 || (currentMode === 'sweep' && remaining <= 1)) {
        markUnlocked('sweep')
      } else if ((maxDragDist < 26 && heldDuration >= 420) || power === 198) {
        markUnlocked('hold')
      } else {
        markUnlocked('slam')
      }

      clearTimeout(respawnTimer)
      if (remaining === 0 && !disposed) {
        respawnTimer = window.setTimeout(() => {
          if (disposed) return
          setupModeObjects(currentMode)
        }, 720)
      }
    }
  })

  arenaCanvas.addEventListener('pointerdown', e => {
    pointerDownAt = performance.now()
    pointerDownPos = [e.clientX, e.clientY]
    maxDragDist = 0
    shatteredInGesture = 0
  })

  arenaCanvas.addEventListener('pointermove', e => {
    if (!pointerDownAt) return
    const d = Math.hypot(e.clientX - pointerDownPos[0], e.clientY - pointerDownPos[1])
    if (d > maxDragDist) maxDragDist = d
  })

  function setupModeObjects(mode) {
    currentMode = mode
    clearTimeout(respawnTimer)
    modeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gmode === mode)))
    if (mode === 'slam') {
      arenaTip.textContent = t('按住红酒杯，往地上或墙上狠摔 ↘', 'Grab the wine goblet and slam it into the floor or wall ↘')
      miniStage.resetTable([3])
    } else if (mode === 'sweep') {
      arenaTip.textContent = t('从左到右按住一划到底，一次扫碎整排 ➔', 'Press & swipe horizontally across all items in one stroke ➔')
      miniStage.resetTable([0, 3, 1, 4, 2])
    } else {
      arenaTip.textContent = t('按住气球不动 0.5 秒，蓄满红环原地自爆', 'Press & hold still on the balloon for 0.5s until it detonates')
      miniStage.resetTable([7])
    }
  }

  modeBtns.forEach(btn => {
    btn.onclick = () => setupModeObjects(btn.dataset.gmode)
  })

  cleanups.push(() => {
    clearTimeout(respawnTimer)
    miniStage.destroy()
  })

  // =========================================================================
  // Toy 03: 8-Object Tap-to-Shatter Material Showcase Grid
  // =========================================================================
  const grid = $('#treasure-grid', container)
  const matLabel = m =>
    m === 'ceramic'
      ? t('陶瓷 · 浑厚碎瓷', 'Ceramic · Heavy')
      : m === 'glass'
        ? t('水晶 · 清脆高频', 'Crystal · Chime')
        : t('乳胶 · 充气爆破', 'Latex · Air Pop')

  ITEMS.forEach((it, idx) => {
    const tile = document.createElement('button')
    tile.type = 'button'
    tile.className = 'treasure-tile'
    tile.innerHTML = `
      <canvas width="220" height="220" class="tile-canvas"></canvas>
      <span class="tile-name">${en ? it.en : it.zh}</span>
      <span class="tile-mat">${matLabel(it.material)}</span>`
    grid.append(tile)

    const tc = $('canvas', tile).getContext('2d')
    const pot = paintItem(idx)
    let tileRaf = 0
    let pieces = null
    let reformTimer = 0
    let popAt = 0

    function renderTile(now) {
      tileRaf = 0
      if (disposed) return
      tc.setTransform(2, 0, 0, 2, 0, 0)
      tc.clearRect(0, 0, 110, 110)

      if (!pieces) {
        tc.save()
        tc.translate(55, 56)
        tc.scale(0.25, 0.25)
        tc.drawImage(pot, -200, -202, 400, 400)
        tc.restore()
        return
      }

      const tSec = (now - popAt) / 1000
      if (tSec < 0.72) {
        for (const p of pieces) {
          const alpha = Math.max(0, 1 - tSec / 0.68)
          tc.save()
          tc.globalAlpha = alpha
          const x = 55 + p.ox + p.vx * tSec
          const y = 56 + p.oy + p.vy * tSec + 360 * tSec * tSec
          tc.translate(x, y)
          tc.rotate(p.vrot * tSec)
          tc.scale(0.25, 0.25)
          tc.translate(-p.lx, -p.ly)
          tc.clip(p.path)
          tc.drawImage(pot, 0, 0, 400, 400)
          tc.restore()
        }
        tileRaf = requestAnimationFrame(renderTile)
      }
    }

    renderTile(performance.now())

    tile.onclick = () => {
      if (pieces) return
      playShatter(1.05, it.material)
      const tpl = getShardTemplate(idx).filter(s => s.solid)
      popAt = performance.now()
      pieces = tpl
        .filter((_, i) => (it.material === 'balloon' ? i % 2 === 0 : true))
        .map(s => {
          const ox = (s.x - 200) * 0.25
          const oy = (s.y - 202) * 0.25
          const d = Math.hypot(ox, oy) || 1
          const spd = 48 + Math.random() * 75
          return {
            path: s.path,
            lx: s.x,
            ly: s.y,
            ox,
            oy,
            vx: (ox / d) * spd + (Math.random() - 0.5) * 35,
            vy: (oy / d) * spd - 35 - Math.random() * 40,
            vrot: (Math.random() - 0.5) * 14
          }
        })
      renderTile(popAt)

      clearTimeout(reformTimer)
      reformTimer = window.setTimeout(() => {
        if (disposed) return
        pieces = null
        playPlace(it.material)
        renderTile(performance.now())
      }, 920)
    }

    cleanups.push(() => {
      cancelAnimationFrame(tileRaf)
      clearTimeout(reformTimer)
    })
  })

  // =========================================================================
  // Toy 04: Live Privacy X-Ray & Real Word Cloud Preview
  // =========================================================================
  const xrayInput = $('#xray-input', container)
  const xrayOut = $('#xray-output', container)
  const sampleBtns = $$('.xray-sample-btn', container)

  function updateXray(text) {
    const { words, emotions } = analyzeRants([text], 4)
    const redacted = redactPrivacy(text).trim()
    xrayOut.replaceChildren()

    if (!words.length && !emotions.length) {
      const empty = document.createElement('span')
      empty.className = 'xray-empty'
      empty.textContent = t('输入任意吐槽试试实时脱敏分词…', 'Type any sentence above to test live masking…')
      xrayOut.append(empty)
      return
    }

    // Brief redacted preview line if PII was masked
    if (redacted && redacted !== text.trim()) {
      const maskLine = document.createElement('div')
      maskLine.className = 'xray-mask-note'
      maskLine.textContent = `${t('隐私打码后：', 'Masked: ')}${redacted.replace(/\s+/g, ' ')}`
      xrayOut.append(maskLine)
    }

    const chipRow = document.createElement('div')
    chipRow.className = 'word-chips'

    ;[...words, ...emotions].forEach(item => {
      const chip = document.createElement('button')
      chip.type = 'button'
      chip.className = `word-chip ${item.kind === 'emotion' ? 'emotion' : ''}`
      chip.setAttribute('aria-pressed', 'true')
      chip.textContent = en ? item.en : item.zh
      chip.onclick = () => {
        const cur = chip.getAttribute('aria-pressed') === 'true'
        chip.setAttribute('aria-pressed', String(!cur))
      }
      chipRow.append(chip)
    })

    xrayOut.append(chipRow)
  }

  sampleBtns.forEach((btn, i) => {
    btn.onclick = () => {
      sampleBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      xrayInput.value = privacySamples()[i]
      updateXray(xrayInput.value)
    }
  })

  xrayInput.value = privacySamples()[0]
  updateXray(xrayInput.value)
  xrayInput.oninput = () => {
    sampleBtns.forEach(b => b.setAttribute('aria-pressed', 'false'))
    updateXray(xrayInput.value)
  }

  $('#guide-go', container).onclick = () => {
    if (onStartStudio) onStartStudio()
  }

  return function destroyGuide() {
    disposed = true
    cleanups.forEach(fn => fn())
  }
}
