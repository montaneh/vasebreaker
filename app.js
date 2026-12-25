import { ITEMS, createBreakageStage } from './pottery.js'
import { isMuted, toggleMute, playGulp, playExhale } from './sound.js'
import {
  analyzeRants,
  inferBeforeWeight,
  summarizeRecords,
  renderWordCloudPoster
} from './insights.js'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const main = $('#app')
const STORAGE_KEY = 'breakage.logs.v1'
const LEGACY_KEY = 'vasebreaker.logs.v1'

let en = (new URLSearchParams(location.search).get('lang') || navigator.language || '').startsWith('en')
const t = (zh, eng) => (en ? eng : zh)

let view = 'studio'
let type = 0
let rants = []
let smashedInSession = 0
let stillMadEscalations = 0
let peakPower = 0
let posterTheme = 'dark'
let stageCtrl = null
let clearCardTimer = 0
let finishing = false
let records = []

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || '[]'
    records = JSON.parse(raw)
    if (!Array.isArray(records)) records = []
  } catch {
    records = []
  }
}
load()

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {}
}

function clearPendingTimers() {
  if (clearCardTimer) {
    clearTimeout(clearCardTimer)
    clearCardTimer = 0
  }
}

function destroyStage() {
  clearPendingTimers()
  finishing = false
  if (stageCtrl) {
    stageCtrl.destroy()
    stageCtrl = null
  }
}

function updateMuteUI() {
  const btn = $('#mute')
  const m = isMuted()
  btn.ariaLabel = m ? t('开启声音', 'Unmute') : t('静音', 'Mute')
  btn.innerHTML = m
    ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
    : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>'
}

function updateHeader() {
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  $('#lang').textContent = t('EN', '中')
  $('#lang').ariaLabel = t('English', '中文')
  updateMuteUI()

  const logsBtn = $('#logs')
  logsBtn.setAttribute('aria-current', view === 'trace' ? 'page' : 'false')
  logsBtn.replaceChildren(document.createTextNode(t('轨迹', 'Trace')))
  if (records.length) {
    const dot = document.createElement('span')
    dot.className = 'nav-dot'
    logsBtn.append(dot)
  }
}

function flyWispToPoint(text, sourceEl, [mx, my], onArrive) {
  if (!sourceEl || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (onArrive) onArrive()
    return
  }
  const sRect = sourceEl.getBoundingClientRect()
  const sx = sRect.left + sRect.width * 0.45
  const sy = sRect.top + sRect.height * 0.5

  const wisp = document.createElement('div')
  wisp.className = 'flying-wisp'
  wisp.textContent = text.length > 16 ? text.slice(0, 16) + '…' : text
  document.body.append(wisp)

  const midX = (sx + mx) * 0.5 + (Math.random() - 0.5) * 32
  const midY = Math.min(sy, my) - 34

  const anim = wisp.animate(
    [
      { transform: `translate(${sx - 36}px, ${sy - 12}px) scale(0.96)`, opacity: 0.96 },
      { transform: `translate(${midX - 36}px, ${midY}px) scale(0.76)`, opacity: 0.92, offset: 0.55 },
      { transform: `translate(${mx - 24}px, ${my - 6}px) scale(0.22)`, opacity: 0.1 }
    ],
    { duration: 280, easing: 'cubic-bezier(0.22, 0.85, 0.25, 1)' }
  )
  anim.onfinish = () => {
    wisp.remove()
    if (onArrive) onArrive()
  }
}

function render(nextView) {
  destroyStage()
  view = nextView
  updateHeader()
  window.scrollTo(0, 0)
  if (view === 'trace') return renderTrace()
  return renderStudio()
}

function renderStudio() {
  main.innerHTML = `
    <div class="studio">
      <div class="stage-wrap">
        <div id="shelf" class="object-shelf" role="group" aria-label="${t('选择易碎品', 'Choose fragile object')}">
          ${ITEMS.map(
            (it, i) => `
            <button
              class="obj-btn"
              type="button"
              title="${en ? it.en : it.zh}"
              aria-label="${en ? it.en : it.zh}"
              aria-pressed="${i === type}"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">${it.icon}</svg>
            </button>`
          ).join('')}
        </div>

        <canvas id="stage" class="stage-canvas"></canvas>
      </div>

      <div class="dock">
        <div id="dock-vent" class="dock-layer">
          <div id="vent-pill" class="vent-pill">
            <input
              id="vent-input"
              class="vent-input"
              type="text"
              maxlength="200"
              autocomplete="off"
              spellcheck="false"
              placeholder="${t('输入烦心事，回车装瓶…', 'Type a rant, Enter to bottle…')}"
            >
            <span id="rant-count" class="count-tag" hidden></span>
            <button id="send-rant" class="enter-btn" type="button" aria-label="${t('装瓶', 'Bottle it')}">↵</button>
          </div>
          <button id="more-btn" class="more-btn" type="button">＋ ${t('摆一排', 'Add row')}</button>
        </div>

        <div id="dock-exhale" class="dock-layer is-hidden">
          <div class="exhale-pill">
            <span id="exhale-tally" class="exhale-tally"></span>
            <span class="dock-sep" aria-hidden="true"></span>
            <button class="exhale-btn primary" type="button" data-finish="1">${t('爽多了', 'Lighter')}</button>
            <button class="exhale-btn" type="button" data-finish="3">${t('缓了点', 'Calmer')}</button>
            <button id="rage-more" class="exhale-btn more" type="button">${t('再来一排', 'More')}</button>
          </div>
        </div>
      </div>
    </div>`

  const canvas = $('#stage', main)
  const objBtns = $$('.obj-btn', main)
  const dockVent = $('#dock-vent', main)
  const dockExhale = $('#dock-exhale', main)
  const exhaleTally = $('#exhale-tally', main)
  const ventPill = $('#vent-pill', main)
  const ventInput = $('#vent-input', main)
  const rantCount = $('#rant-count', main)
  const moreBtn = $('#more-btn', main)

  function showVentDock() {
    clearPendingTimers()
    dockExhale.classList.add('is-hidden')
    dockVent.classList.remove('is-hidden')
  }

  function showExhaleDock() {
    exhaleTally.textContent = t(`已碎 ${smashedInSession}`, `${smashedInSession} broken`)
    dockVent.classList.add('is-hidden')
    dockExhale.classList.remove('is-hidden')
  }

  function syncCountBadge() {
    if (rants.length > 0) {
      rantCount.hidden = false
      rantCount.textContent = `×${rants.length}`
    } else {
      rantCount.hidden = true
    }
  }

  function syncShelfHighlight() {
    objBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === type)))
  }

  function absorbPendingInput(animate = true) {
    const val = ventInput.value.trim()
    if (!val || !stageCtrl) return false
    showVentDock()
    rants.push(val)
    ventInput.value = ''
    syncCountBadge()

    const nextType = (type + 1) % ITEMS.length
    const { target, spawnedType, point } = stageCtrl.prepareRantVessel(val, nextType)
    if (spawnedType !== null) {
      type = spawnedType
      syncShelfHighlight()
    }

    if (animate) {
      flyWispToPoint(val, ventPill, point, () => {
        playGulp(target.item.material)
        if (stageCtrl) stageCtrl.commitRantToVessel(target, val)
      })
    } else {
      playGulp(target.item.material)
      stageCtrl.commitRantToVessel(target, val)
    }
    return true
  }

  function finishAndSave(afterVal) {
    if (finishing || !stageCtrl) return
    finishing = true
    clearPendingTimers()
    dockExhale.classList.add('is-hidden')
    playExhale()

    const count = Math.max(1, smashedInSession)
    const beforeVal = Math.min(5, inferBeforeWeight(rants, count) + (stillMadEscalations > 0 ? 1 : 0))
    const tags = analyzeRants(rants, beforeVal)

    load()
    records.unshift({
      time: Date.now(),
      type,
      vases: count,
      power: peakPower || 135,
      before: beforeVal,
      after: afterVal,
      tags
    })
    save()

    rants = []
    smashedInSession = 0
    stillMadEscalations = 0
    peakPower = 0

    stageCtrl.sweepRubbleClear(() => {
      render('trace')
    })
  }

  stageCtrl = createBreakageStage(canvas, {
    type,
    onWillImpact() {
      absorbPendingInput(false)
    },
    onShatter(power, remainingIntact) {
      smashedInSession++
      peakPower = Math.max(peakPower, power)

      clearPendingTimers()
      if (remainingIntact === 0 && !finishing) {
        clearCardTimer = window.setTimeout(() => {
          clearCardTimer = 0
          if (!stageCtrl || finishing || stageCtrl.getIntactCount() > 0) return
          showExhaleDock()
        }, 360)
      }
    }
  })

  syncCountBadge()

  objBtns.forEach((btn, i) => {
    btn.onclick = e => {
      if (e.detail) btn.blur()
      showVentDock()
      type = i
      syncShelfHighlight()
      stageCtrl.selectShelfType(type)
    }
  })

  moreBtn.onclick = e => {
    if (e.detail) moreBtn.blur()
    showVentDock()
    type = (type + 1) % ITEMS.length
    syncShelfHighlight()
    stageCtrl.fillTableFeast(type, 6)
  }

  $('#rage-more', main).onclick = e => {
    if (e.detail) e.currentTarget.blur()
    showVentDock()
    stillMadEscalations++
    type = (type + 1) % ITEMS.length
    syncShelfHighlight()
    stageCtrl.fillTableFeast(type, 6)
  }

  $$('[data-finish]', main).forEach(btn => {
    btn.onclick = () => finishAndSave(Number(btn.dataset.finish))
  })

  ventInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      absorbPendingInput(true)
    }
  })

  $('#send-rant', main).onclick = () => {
    if (absorbPendingInput(true)) ventInput.focus()
  }
}

function renderTrace() {
  const summary = summarizeRecords(records, en)
  const hiddenWords = new Set()

  main.innerHTML = `
    <div class="trace-view">
      <div class="stats-strip">
        <div class="stat-box">
          <div class="stat-k">${t('已碎', 'Broken')}</div>
          <div class="stat-v">${summary.vasesSmashed}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">${t('释压', 'Released')}</div>
          <div class="stat-v sage">${records.length ? `${summary.reliefPct}%` : '—'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">${t('高频时段', 'Peak')}</div>
          <div class="stat-v">${summary.peakWindow}</div>
        </div>
      </div>

      <section class="cloud-section">
        <div class="cloud-bar">
          <div class="theme-pills" role="group">
            <button type="button" data-theme="dark" aria-pressed="${posterTheme === 'dark'}">${t('窑火', 'Dark')}</button>
            <button type="button" data-theme="light" aria-pressed="${posterTheme === 'light'}">${t('宣纸', 'Light')}</button>
          </div>
          <button id="export-png" class="save-img-btn" type="button">${t('保存分享图', 'Save PNG')}</button>
        </div>

        <div class="poster-frame">
          <canvas id="poster"></canvas>
        </div>

        <div id="word-chips" class="word-chips"></div>
        <p class="micro-note">${t('点击词条可隐藏 · 原话已随碎片彻底销毁', 'Tap words to hide · Raw text destroyed forever')}</p>
      </section>

      <section class="spectrum-card">
        <div class="spec-rows">
          ${summary.spectrum
            .map(
              (d, idx) => `
            <div class="spec-row">
              <span class="spec-label">${d.label}</span>
              <svg class="spec-svg" viewBox="0 0 200 6" preserveAspectRatio="none" aria-hidden="true">
                <rect class="spec-track" x="0" y="0" width="200" height="6" rx="3"/>
                <rect class="spec-fill ${idx === 0 ? 'spec-fill-0' : ''}" x="0" y="0" width="${
                records.length ? Math.max(4, d.pctOfMax * 2) : 0
              }" height="6" rx="3"/>
              </svg>
              <span class="spec-pct">${records.length ? `${d.sharePct}%` : '0%'}</span>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <div id="log-stream" class="log-stream"></div>
    </div>`

  const poster = $('#poster', main)
  const chipsBox = $('#word-chips', main)

  function paintPoster() {
    renderWordCloudPoster(poster, summary, {
      theme: posterTheme,
      hiddenWords,
      en
    })
  }

  summary.words.forEach(w => {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.className = 'word-chip'
    chip.setAttribute('aria-pressed', 'true')
    chip.textContent = en ? w.en : w.zh
    chip.onclick = () => {
      if (hiddenWords.has(w.zh)) hiddenWords.delete(w.zh)
      else hiddenWords.add(w.zh)
      chip.setAttribute('aria-pressed', String(!hiddenWords.has(w.zh)))
      paintPoster()
    }
    chipsBox.append(chip)
  })

  $$('[data-theme]', main).forEach(btn => {
    btn.onclick = () => {
      posterTheme = btn.dataset.theme
      $$('[data-theme]', main).forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      paintPoster()
    }
  })

  $('#export-png', main).onclick = () => {
    poster.toBlob(async blob => {
      if (!blob) return
      const file = new File([blob], 'breakage-cloud.png', { type: 'image/png' })
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Breakage' })
          return
        } catch {}
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'breakage-cloud.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1500)
    }, 'image/png')
  }

  const stream = $('#log-stream', main)
  const moodMap = a =>
    a <= 2 ? t('爽多了', 'Lighter') : a === 3 ? t('缓了点', 'Calmer') : t('还堵着', 'Heavy')

  records.slice(0, 24).forEach(r => {
    const row = document.createElement('div')
    row.className = 'log-row'

    const dt = new Date(r.time)
    const timeEl = document.createElement('span')
    timeEl.className = 'log-time'
    timeEl.textContent = `${dt.getMonth() + 1}/${dt.getDate()} ${dt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })} · ×${Number(r.vases || 1)}`

    const tags = Array.isArray(r.tags) ? r.tags : analyzeRants(r.note ? [r.note] : [], Number(r.before) || 4)
    const tagsEl = document.createElement('span')
    tagsEl.className = 'log-tags'
    tagsEl.textContent = tags
      .slice(0, 3)
      .map(tg => `#${en ? tg.en : tg.zh}`)
      .join(' ')

    const moodEl = document.createElement('span')
    moodEl.className = 'log-mood'
    moodEl.textContent = moodMap(Number(r.after) || 2)

    const del = document.createElement('button')
    del.type = 'button'
    del.className = 'log-del'
    del.textContent = '×'
    del.ariaLabel = t('删除', 'Delete')
    let armed = false
    let timer = 0
    del.onclick = () => {
      if (!armed) {
        armed = true
        del.classList.add('arm')
        del.textContent = t('删?', 'Del?')
        timer = window.setTimeout(() => {
          armed = false
          del.classList.remove('arm')
          del.textContent = '×'
        }, 2500)
        return
      }
      clearTimeout(timer)
      records = records.filter(item => item !== r)
      save()
      renderTrace()
    }

    row.append(timeEl, tagsEl, moodEl, del)
    stream.append(row)
  })

  paintPoster()
}

window.addEventListener('keydown', e => {
  if (view === 'studio' && stageCtrl) {
    const tag = document.activeElement?.tagName
    if (tag === 'INPUT' || tag === 'BUTTON') return
    if (e.code === 'Space') {
      e.preventDefault()
      stageCtrl.slamOne()
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault()
      const btns = $$('.obj-btn', main)
      const next = (type + (e.code === 'ArrowRight' ? 1 : -1) + ITEMS.length) % ITEMS.length
      if (btns[next]) btns[next].click()
    }
  }
})

$('#mute').onclick = () => {
  toggleMute()
  updateMuteUI()
}

$('#lang').onclick = () => {
  en = !en
  const url = new URL(location.href)
  url.searchParams.set('lang', en ? 'en' : 'zh')
  history.replaceState(null, '', url)
  render(view)
}

$('#home').onclick = () => {
  if (view !== 'studio') render('studio')
}

$('#logs').onclick = () => {
  render(view === 'trace' ? 'studio' : 'trace')
}

window.addEventListener('storage', e => {
  if (!e.key || e.key === STORAGE_KEY || e.key === LEGACY_KEY) {
    load()
    updateHeader()
    if (view === 'trace') renderTrace()
  }
})

render('studio')
