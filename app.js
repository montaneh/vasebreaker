import { ITEMS, createBreakageStage } from './pottery.js?v=11'
import { isMuted, toggleMute, playGulp, playExhale } from './sound.js?v=11'
import {
  analyzeRants,
  inferBeforeWeight,
  summarizeRecords,
  renderWordCloudPoster
} from './insights.js?v=11'
import { mountGuide } from './guide.js?v=11'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const main = $('#app')
const vaultModal = $('#vault-modal')

const AUTH_KEY = 'breakage.auth.v1'
const VAULT_PREFIX = 'breakage.vault.'
const LEGACY_KEYS = ['breakage.logs.v1', 'vasebreaker.logs.v1']

const initialParams = new URLSearchParams(location.search)
let en = (initialParams.get('lang') || navigator.language || '').startsWith('en')
const t = (zh, eng) => (en ? eng : zh)

let view = initialParams.get('view') === 'guide' ? 'guide' : 'studio'
let type = 0
let rants = []
let smashedRants = []
let smashedInSession = 0
let peakPower = 0
let liveSessionId = 0
let posterTheme = 'dark'
let traceScope = 'single'
let selectedTraceSid = 0
let stageCtrl = null
let guideCleanup = null
let clearCardTimer = 0
let finishing = false

// Auth & Storage Model:
// - Guest (currentUser === null): NEVER persists to localStorage. Holds ONLY the single latest session in memory.
// - Signed-in (currentUser = { id, name }): Persists every release session locally under its isolated vault key.
let currentUser = null
let records = []

const PROMPTS_ZH = [
  '写下不想说出口的烦心事、气话或秘密，回车装瓶…',
  '把委屈、压力或深夜 emo 塞进瓶里，再亲手砸碎…',
  '未登录不留历史 · 写完回车装瓶，直接摔碎…'
]
const PROMPTS_EN = [
  'Drop unspoken rants, rage, or secrets — Enter to seal…',
  'Seal stress or 3am thoughts inside, then smash it…',
  'Zero history for guests · Enter to seal, drag to smash…'
]

function slugifyUserId(name) {
  const clean = name.trim().toLowerCase()
  let hash = 2166136261
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `u${(hash >>> 0).toString(36)}`
}

function vaultKeyFor(user) {
  return `${VAULT_PREFIX}${user.id}.v1`
}

function loadAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) {
      currentUser = null
      return
    }
    const parsed = JSON.parse(raw)
    if (parsed && parsed.id && parsed.name) {
      currentUser = { id: String(parsed.id), name: String(parsed.name) }
    } else {
      currentUser = null
    }
  } catch {
    currentUser = null
  }
}

function loadRecords() {
  if (!currentUser) {
    records = records.slice(0, 1)
    return
  }
  try {
    const raw = localStorage.getItem(vaultKeyFor(currentUser)) || '[]'
    const parsed = JSON.parse(raw)
    records = Array.isArray(parsed) ? parsed : []
  } catch {
    records = []
  }
}

function saveRecords() {
  if (!currentUser) {
    records = records.slice(0, 1)
    return
  }
  try {
    localStorage.setItem(vaultKeyFor(currentUser), JSON.stringify(records))
  } catch {}
}

function signInLocalVault(rawName) {
  const name = rawName.trim().slice(0, 24)
  if (!name) return false
  const guestSnapshot = !currentUser && records.length ? { ...records[0] } : null
  currentUser = { id: slugifyUserId(name), name }
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser))
  } catch {}

  loadRecords()
  if (guestSnapshot && !records.some(r => r.sid && r.sid === guestSnapshot.sid)) {
    records.unshift(guestSnapshot)
    saveRecords()
  }
  updateHeader()
  return true
}

function signOutLocalVault() {
  currentUser = null
  try {
    localStorage.removeItem(AUTH_KEY)
  } catch {}
  records = []
  resetLiveSessionState()
  updateHeader()
}

function shredAllRecords() {
  if (currentUser) {
    try {
      localStorage.removeItem(vaultKeyFor(currentUser))
    } catch {}
  }
  for (const k of LEGACY_KEYS) {
    try {
      localStorage.removeItem(k)
    } catch {}
  }
  records = []
  resetLiveSessionState()
  playExhale()
  updateHeader()
}

loadAuth()
loadRecords()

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
  if (guideCleanup) {
    guideCleanup()
    guideCleanup = null
  }
}

function syncLiveSessionRecord(afterOverride = null) {
  if (smashedInSession <= 0 && !smashedRants.length && afterOverride === null) return
  if (currentUser) loadRecords()

  const sourceRants = smashedRants.length ? smashedRants : rants
  const count = Math.max(1, smashedInSession)
  const beforeVal = Math.min(5, inferBeforeWeight(sourceRants, count))
  const { words, emotions, dimScores } = analyzeRants(sourceRants, beforeVal)

  if (!liveSessionId) liveSessionId = Date.now()

  const existingIdx = records.findIndex(r => r.sid === liveSessionId)
  const prevAfter = existingIdx >= 0 ? records[existingIdx].after : 2
  const entry = {
    sid: liveSessionId,
    time: existingIdx >= 0 ? records[existingIdx].time : liveSessionId,
    type,
    vases: count,
    power: peakPower || 135,
    before: beforeVal,
    after: afterOverride !== null ? afterOverride : prevAfter,
    words,
    emotions,
    dimScores
  }

  if (!currentUser) {
    records = [entry]
  } else if (existingIdx >= 0) {
    records[existingIdx] = entry
  } else {
    records.unshift(entry)
  }
  saveRecords()
  updateHeader()
}

function resetLiveSessionState() {
  rants = []
  smashedRants = []
  smashedInSession = 0
  peakPower = 0
  liveSessionId = 0
}

function updateMuteUI() {
  const btn = $('#mute')
  const m = isMuted()
  btn.ariaLabel = m ? t('开启声音', 'Unmute') : t('静音', 'Mute')
  btn.innerHTML = m
    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>'
}

function updateHeader() {
  document.documentElement.lang = en ? 'en' : 'zh-CN'

  const authLed = $('#auth-led')
  const privacyText = $('#privacy-text')
  const authBtn = $('#auth-btn')
  if (currentUser) {
    if (authLed) authLed.classList.add('is-logged-in')
    if (privacyText) privacyText.textContent = currentUser.name
    if (authBtn) authBtn.title = t('已登录本地档案 · 点击管理或销毁', 'Local vault active · click to manage')
  } else {
    if (authLed) authLed.classList.remove('is-logged-in')
    if (privacyText) privacyText.textContent = t('访客 · 登录', 'Guest')
    if (authBtn) authBtn.title = t('未登录仅留本次 · 点击登录追踪情绪轨迹', 'Guest keeps 1 session · click to sign in')
  }

  $('#lang').textContent = t('EN', '中')
  $('#lang').ariaLabel = t('English', '中文')
  updateMuteUI()

  const guideBtn = $('#guide')
  guideBtn.textContent = t('玩法', 'Guide')
  guideBtn.setAttribute('aria-current', view === 'guide' ? 'page' : 'false')

  const logsBtn = $('#logs')
  logsBtn.setAttribute('aria-current', view === 'trace' ? 'page' : 'false')
  logsBtn.replaceChildren(document.createTextNode(t('轨迹', 'Trace')))
  if (records.length) {
    const dot = document.createElement('span')
    dot.className = 'nav-dot'
    logsBtn.append(dot)
  }
}

function closeVaultModal() {
  vaultModal.hidden = true
  vaultModal.innerHTML = ''
}

function openVaultModal() {
  const hasGuestRecord = !currentUser && records.length > 0
  vaultModal.hidden = false
  vaultModal.innerHTML = `
    <div class="vault-backdrop" data-close-modal="1"></div>
    <div class="vault-card">
      <div class="vault-head">
        <div>
          <p class="panel-kicker">${currentUser ? 'LOCAL VAULT' : 'PRIVATE TREEHOLE'}</p>
          <h2 id="vault-title">${currentUser ? currentUser.name : t('登录本地档案，追踪情绪轨迹', 'Sign in to track your trajectory')}</h2>
        </div>
        <button class="vault-close" type="button" data-close-modal="1" aria-label="${t('关闭', 'Close')}">×</button>
      </div>

      ${
        currentUser
          ? `
        <div class="vault-status-box">
          <div class="vault-stat-line">
            <span>${t('已保存释放记录', 'Saved sessions')}</span>
            <strong>${records.length} ${t('次', 'sessions')}</strong>
          </div>
          <p class="vault-desc">${t('原话砸碎即焚，仅在本机浏览器保留脱敏关键词与情绪轨迹，不上传任何服务器。', 'Raw words vanish on shatter. Only masked trends stay in this browser.')}</p>
        </div>
        <div class="vault-actions">
          <button id="vault-logout" class="mech-key key-neutral" type="button">${t('退出访客模式', 'Sign Out')}</button>
          <button id="vault-shred" class="mech-key key-outline" type="button">${t('销毁全部记录', 'Shred All')}</button>
        </div>`
          : `
        <div class="vault-compare">
          <div class="vault-mode">
            <strong>${t('访客（当前）', 'Guest')}</strong>
            <span>${t('不存历史，仅保留本次，刷新即消失。', 'Zero history · single session only.')}</span>
          </div>
          <div class="vault-mode is-accent">
            <strong>${t('本地登录', 'Local Vault')}</strong>
            <span>${t('保存每次释放，追踪词云与情绪曲线。', 'Save every session & track trends.')}</span>
          </div>
        </div>
        <form id="vault-form" class="vault-form">
          <div class="vent-slot">
            <input
              id="vault-name"
              class="vent-input"
              type="text"
              maxlength="24"
              autocomplete="off"
              placeholder="${t('输入专属代号（无需邮箱密码）…', 'Enter any private handle…')}"
            >
          </div>
          <button class="mech-key key-vermilion" type="submit">${t('登录 ↵', 'Enter ↵')}</button>
        </form>
        <p class="vault-note">${
          hasGuestRecord
            ? t('本次刚完成的释放将自动同步到你的档案。', 'Your current guest release will carry over.')
            : t('100% 仅保存在本机浏览器，随时可一键销毁。', '100% local in this browser · shreddable anytime.')
        }</p>`
      }
    </div>`

  $$('[data-close-modal]', vaultModal).forEach(el => {
    el.onclick = closeVaultModal
  })

  if (currentUser) {
    $('#vault-logout', vaultModal).onclick = () => {
      signOutLocalVault()
      closeVaultModal()
      if (view === 'trace') render('trace')
    }

    const shredBtn = $('#vault-shred', vaultModal)
    let armed = false
    let armTimer = 0
    shredBtn.onclick = () => {
      if (!armed) {
        armed = true
        shredBtn.textContent = t('再点一次确认销毁', 'Click again to shred')
        shredBtn.classList.add('is-armed')
        armTimer = window.setTimeout(() => {
          armed = false
          shredBtn.textContent = t('销毁全部记录', 'Shred All')
          shredBtn.classList.remove('is-armed')
        }, 3000)
        return
      }
      clearTimeout(armTimer)
      shredAllRecords()
      closeVaultModal()
      if (view === 'trace') render('trace')
    }
  } else {
    const input = $('#vault-name', vaultModal)
    input.focus()
    $('#vault-form', vaultModal).onsubmit = e => {
      e.preventDefault()
      if (signInLocalVault(input.value)) {
        closeVaultModal()
        if (view === 'trace') render('trace')
      } else {
        input.focus()
      }
    }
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

  const midX = (sx + mx) * 0.5 + (Math.random() - 0.5) * 24
  const midY = Math.min(sy, my) - 30

  const anim = wisp.animate(
    [
      { transform: `translate(${sx - 36}px, ${sy - 12}px) scale(0.96)`, opacity: 0.96 },
      { transform: `translate(${midX - 36}px, ${midY}px) scale(0.76)`, opacity: 0.92, offset: 0.55 },
      { transform: `translate(${mx - 24}px, ${my - 6}px) scale(0.22)`, opacity: 0.1 }
    ],
    { duration: 260, easing: 'cubic-bezier(0.22, 0.85, 0.25, 1)' }
  )
  anim.onfinish = () => {
    wisp.remove()
    if (onArrive) onArrive()
  }
}

function render(nextView) {
  destroyStage()
  view = nextView
  const url = new URL(location.href)
  if (view === 'guide') url.searchParams.set('view', 'guide')
  else url.searchParams.delete('view')
  history.replaceState(null, '', url)

  updateHeader()
  window.scrollTo(0, 0)
  if (view === 'trace') return renderTrace()
  if (view === 'guide') {
    guideCleanup = mountGuide(main, {
      en,
      onStartStudio: () => render('studio')
    })
    return
  }
  return renderStudio()
}

function renderStudio() {
  const promptText = (en ? PROMPTS_EN : PROMPTS_ZH)[0]

  main.innerHTML = `
    <div class="studio">
      <section class="instrument-shell" aria-label="${t('情绪释放实验舱', 'Emotional release chamber')}">
        <div class="chassis-head" aria-hidden="true">
          <div class="chassis-head-left">
            <span class="speaker-grille"></span>
            <span class="chassis-led"></span>
          </div>
          <span class="chassis-model">BRK-01 // IMPACT CHAMBER</span>
        </div>

        <div class="chamber-frame">
          <canvas id="stage" class="stage-canvas"></canvas>
        </div>

        <div class="control-deck">
          <div id="dock-vent" class="dock-layer">
            <div class="deck-input-group">
              <div id="vent-pill" class="vent-slot">
                <input
                  id="vent-input"
                  class="vent-input"
                  type="text"
                  maxlength="200"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="${promptText}"
                >
                <span id="rant-count" class="count-tag" hidden></span>
              </div>
              <button id="send-rant" class="mech-key key-vermilion key-trigger" type="button" title="${t('装瓶封存 (回车)', 'Seal in vessel (Enter)')}" aria-label="${t('装瓶封存', 'Seal in vessel')}">
                <span>↵</span>
              </button>
            </div>

            <div class="deck-sep" aria-hidden="true"></div>

            <div class="deck-bank-group">
              <div id="shelf" class="specimen-bank" role="group" aria-label="${t('选择易碎品', 'Choose fragile object')}">
                ${ITEMS.map(
                  (it, i) => `
                  <button
                    class="obj-btn mat-${it.material}"
                    type="button"
                    title="${en ? it.en : it.zh}"
                    aria-label="${en ? it.en : it.zh}"
                    aria-pressed="${i === type}"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">${it.icon}</svg>
                    <span class="key-led" aria-hidden="true"></span>
                  </button>`
                ).join('')}
              </div>
              <button id="more-btn" class="mech-key key-neutral key-row" type="button" title="${t('摆满一排一起砸', 'Line up a row')}">
                <span>×6</span>
              </button>
            </div>
          </div>

          <div id="dock-exhale" class="dock-layer is-hidden">
            <div class="exhale-console">
              <div class="exhale-status">
                <span class="exhale-led" aria-hidden="true"></span>
                <span id="exhale-tally" class="exhale-tally"></span>
              </div>
              <div class="exhale-actions" role="group" aria-label="${t('打碎后情绪反馈', 'Post-smash mood feedback')}">
                <button id="feel-relieved" class="mech-key key-vermilion" type="button">${t('痛快了', 'Relieved')}</button>
                <button id="feel-lighter" class="mech-key key-neutral" type="button">${t('松了点', 'A Bit Lighter')}</button>
                <button id="rage-more" class="mech-key key-outline" type="button">${t('还想再摔', 'Still Mad · More')}</button>
                <button id="burn-now" class="mech-key key-ghost" type="button">${t('销毁本次', 'Shred')}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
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
  let promptIdx = 0

  function showVentDock() {
    clearPendingTimers()
    dockExhale.classList.add('is-hidden')
    dockVent.classList.remove('is-hidden')
  }

  function showExhaleDock() {
    exhaleTally.textContent = t(
      `已粉碎 ${smashedInSession} 件 · 现在好点了吗？`,
      `${smashedInSession} SHATTERED · FEELING BETTER?`
    )
    dockVent.classList.add('is-hidden')
    dockExhale.classList.remove('is-hidden')
  }

  function syncCountBadge() {
    const total = rants.length + smashedRants.length
    if (total > 0) {
      rantCount.hidden = false
      rantCount.textContent = `×${total}`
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
    promptIdx = (promptIdx + 1) % PROMPTS_ZH.length
    ventInput.placeholder = (en ? PROMPTS_EN : PROMPTS_ZH)[promptIdx]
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

  function finishAndOpenTrace(afterScore = 1) {
    if (finishing || !stageCtrl) return
    finishing = true
    clearPendingTimers()
    dockExhale.classList.add('is-hidden')
    playExhale()

    if (rants.length) {
      smashedRants.push(...rants)
      rants = []
    }
    syncLiveSessionRecord(afterScore)
    traceScope = 'single'
    selectedTraceSid = liveSessionId
    resetLiveSessionState()

    stageCtrl.sweepRubbleClear(() => {
      render('trace')
    })
  }

  function burnSessionWithoutTrace() {
    if (finishing || !stageCtrl) return
    finishing = true
    clearPendingTimers()
    dockExhale.classList.add('is-hidden')
    playExhale()

    if (liveSessionId) {
      records = records.filter(r => r.sid !== liveSessionId)
      saveRecords()
    }
    resetLiveSessionState()
    syncCountBadge()
    updateHeader()

    stageCtrl.sweepRubbleClear(() => {
      finishing = false
      stageCtrl.resetTable([type])
      showVentDock()
    })
  }

  stageCtrl = createBreakageStage(canvas, {
    type,
    onWillImpact() {
      absorbPendingInput(false)
    },
    onShatter(power, remainingIntact, _streak, entityRants) {
      smashedInSession++
      peakPower = Math.max(peakPower, power)
      if (Array.isArray(entityRants) && entityRants.length) {
        smashedRants.push(...entityRants)
        for (const er of entityRants) {
          const idx = rants.indexOf(er)
          if (idx >= 0) rants.splice(idx, 1)
        }
      }
      syncLiveSessionRecord()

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

  $('#feel-relieved', main).onclick = () => finishAndOpenTrace(1)
  $('#feel-lighter', main).onclick = () => finishAndOpenTrace(2)

  $('#rage-more', main).onclick = e => {
    if (e.detail) e.currentTarget.blur()
    syncLiveSessionRecord(4)
    showVentDock()
    type = (type + 1) % ITEMS.length
    syncShelfHighlight()
    stageCtrl.fillTableFeast(type, 6)
  }

  $('#burn-now', main).onclick = () => burnSessionWithoutTrace()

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
  if (currentUser) loadRecords()
  if (!currentUser || records.length <= 1) {
    traceScope = 'single'
  }
  const activeRecord =
    records.find(r => (r.sid || r.time) === selectedTraceSid) || records[0] || null
  if (activeRecord) selectedTraceSid = activeRecord.sid || activeRecord.time
  const isLatestSelected = !activeRecord || activeRecord === records[0]
  const scopedRecords = traceScope === 'all' ? records : activeRecord ? [activeRecord] : []
  const summary = summarizeRecords(scopedRecords, en)
  const hiddenWords = new Set()

  main.innerHTML = `
    <div class="trace-view">
      <header class="panel-header">
        <div>
          <p class="panel-kicker">${
            currentUser ? `VAULT // ${currentUser.name}` : `GUEST // ${t('仅留本次', 'SINGLE SESSION')}`
          }</p>
          <h1>${
            !currentUser
              ? t('本次释放记录（刷新即焚）', 'Current release (vanishes on reload)')
              : traceScope === 'all'
                ? t('全部情绪释放轨迹', 'Full emotional trajectory')
                : isLatestSelected
                  ? t('本次情绪释放分析', 'This release analysis')
                  : t('历史单次释放分析', 'Past release analysis')
          }</h1>
        </div>
        <div class="panel-header-actions">
          ${
            !currentUser
              ? `<button id="trace-login" class="mech-key key-vermilion key-sm" type="button">${t('登录追踪轨迹', 'Sign In')}</button>`
              : `<button id="trace-vault" class="mech-key key-neutral key-sm" type="button">${t('管理档案', 'Vault')}</button>`
          }
          ${
            records.length
              ? `<button id="shred-all" class="mech-key key-outline key-sm" type="button">${
                  currentUser ? t('销毁全部', 'Shred All') : t('销毁本次', 'Shred')
                }</button>`
              : ''
          }
        </div>
      </header>

      ${
        !currentUser
          ? `
        <div class="guest-banner">
          <span>${t('当前为未登录访客模式，不会保存历史，仅展示这一次释放。登录本地代号后即可保存每一次记录并长期追踪情绪轨迹。', 'Guest mode saves zero history — only this single release is shown. Sign in locally to save every session and track your mood.')}</span>
        </div>`
          : records.length > 1
            ? `
        <div class="trace-scope-bar">
          <div class="theme-pills" role="group" aria-label="${t('分析范围', 'Analysis scope')}">
            <button type="button" data-scope="single" aria-pressed="${traceScope === 'single'}">${
              isLatestSelected ? t('本次释放', 'This Release') : t('当前选中', 'Selected')
            }</button>
            <button type="button" data-scope="all" aria-pressed="${traceScope === 'all'}">${t(`全部轨迹 (${records.length})`, `All (${records.length})`)}</button>
          </div>
          <span class="scope-hint">${
            traceScope === 'single'
              ? t('仅统计本次输入与粉碎结果', 'Analyzing this release only')
              : t('汇总近 14 天全部释放记录', 'Aggregated across recent history')
          }</span>
        </div>`
            : ''
      }

      <div class="stats-strip">
        <div class="stat-box">
          <div class="stat-k">${traceScope === 'all' ? t('累计粉碎', 'TOTAL SHATTERED') : t('本次粉碎', 'SHATTERED')}</div>
          <div class="stat-v">${summary.vasesSmashed}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">${t('释压指数', 'RELIEF')}</div>
          <div class="stat-v sage">${scopedRecords.length ? `${summary.reliefPct}%` : '—'}</div>
        </div>
        <div class="stat-box">
          <div class="stat-k">${traceScope === 'all' ? t('累计记录', 'SESSIONS') : t('记录时段', 'TIME WINDOW')}</div>
          <div class="stat-v">${traceScope === 'all' ? records.length : summary.peakWindow}</div>
        </div>
      </div>

      <section class="cloud-section">
        <div class="cloud-bar">
          <div class="theme-pills" role="group">
            <button type="button" data-theme="dark" aria-pressed="${posterTheme === 'dark'}">${t('窑火暗色', 'Dark')}</button>
            <button type="button" data-theme="light" aria-pressed="${posterTheme === 'light'}">${t('宣纸浅色', 'Light')}</button>
          </div>
          <button id="export-png" class="mech-key key-vermilion key-sm" type="button">${t('保存图片', 'Save PNG')}</button>
        </div>

        <div class="poster-frame">
          <canvas id="poster"></canvas>
        </div>

        <div id="word-chips" class="word-chips"></div>
        <p class="micro-note">${t('原话随瓶销毁 · 人名与号码自动打码 · 点击词条可隐藏', 'Raw text vanishes on shatter · Names auto-masked · Tap chip to hide')}</p>
      </section>

      <section class="spectrum-card">
        <div class="section-mono-title">${t('EMOTION SPECTRUM // 情绪分布', 'EMOTION SPECTRUM')}</div>
        <div class="spec-rows">
          ${summary.spectrum
            .map(
              (d, idx) => `
            <div class="spec-row">
              <span class="spec-label">${d.label}</span>
              <svg class="spec-svg" viewBox="0 0 200 6" preserveAspectRatio="none" aria-hidden="true">
                <rect class="spec-track" x="0" y="0" width="200" height="6" rx="1.5"/>
                <rect class="spec-fill ${idx === 0 ? 'spec-fill-0' : ''}" x="0" y="0" width="${
                records.length && d.pctOfMax > 0 ? Math.max(4, d.pctOfMax * 2) : 0
              }" height="6" rx="1.5"/>
              </svg>
              <span class="spec-pct">${records.length ? `${d.sharePct}%` : '0%'}</span>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <div id="log-stream" class="log-stream"></div>
    </div>`

  const loginBtn = $('#trace-login', main)
  if (loginBtn) loginBtn.onclick = openVaultModal
  const vaultBtn = $('#trace-vault', main)
  if (vaultBtn) vaultBtn.onclick = openVaultModal

  $$('[data-scope]', main).forEach(btn => {
    btn.onclick = () => {
      traceScope = btn.dataset.scope
      if (traceScope === 'single' && records[0]) {
        selectedTraceSid = records[0].sid || records[0].time
      }
      renderTrace()
    }
  })

  const shredBtn = $('#shred-all', main)
  if (shredBtn) {
    let armed = false
    let armTimer = 0
    const origText = shredBtn.textContent
    shredBtn.onclick = () => {
      if (!armed) {
        armed = true
        shredBtn.textContent = t('确认销毁？', 'Confirm?')
        shredBtn.classList.add('is-armed')
        armTimer = window.setTimeout(() => {
          armed = false
          shredBtn.textContent = origText
          shredBtn.classList.remove('is-armed')
        }, 3000)
        return
      }
      clearTimeout(armTimer)
      shredAllRecords()
      renderTrace()
    }
  }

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
    chip.className = `word-chip ${w.kind === 'emotion' ? 'emotion' : ''}`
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
  records.slice(0, 32).forEach(r => {
    const row = document.createElement('div')
    const rowId = r.sid || r.time
    const isRowActive = traceScope === 'single' && activeRecord && rowId === (activeRecord.sid || activeRecord.time)
    row.className = `log-row${isRowActive ? ' is-active' : ''}${currentUser && records.length > 1 ? ' is-clickable' : ''}`
    if (currentUser && records.length > 1) {
      row.onclick = e => {
        if (e.target.closest('.log-del')) return
        traceScope = 'single'
        selectedTraceSid = rowId
        renderTrace()
      }
    }

    const dt = new Date(r.time)
    const timeEl = document.createElement('span')
    timeEl.className = 'log-time'
    timeEl.textContent = `${dt.getMonth() + 1}/${dt.getDate()} ${dt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })} · ×${Number(r.vases || 1)}`
    row.append(timeEl)

    const wordList = Array.isArray(r.words) ? r.words : []
    if (wordList.length) {
      const wordsEl = document.createElement('span')
      wordsEl.className = 'log-words'
      wordsEl.textContent = wordList
        .slice(0, 5)
        .map(w => (en ? w.en : w.zh))
        .join(' · ')
      row.append(wordsEl)
    }

    const emoList = Array.isArray(r.emotions)
      ? r.emotions
      : Array.isArray(r.tags)
        ? r.tags.slice(0, 2).map(tg => ({ zh: `#${tg.zh.replace(/^#/, '')}`, en: `#${(tg.en || tg.zh).replace(/^#/, '')}` }))
        : []
    if (emoList.length) {
      const emoWrap = document.createElement('span')
      emoWrap.className = 'log-emotions'
      emoList.slice(0, 2).forEach(em => {
        const badge = document.createElement('span')
        badge.className = 'log-emo-badge'
        badge.textContent = en ? (em.shortEn || em.en) : (em.shortZh || em.zh)
        emoWrap.append(badge)
      })
      row.append(emoWrap)
    }

    const del = document.createElement('button')
    del.type = 'button'
    del.className = 'log-del'
    del.textContent = '×'
    del.ariaLabel = t('删除', 'Delete')
    let armed = false
    let timer = 0
    del.onclick = e => {
      e.stopPropagation()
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
      if (r.sid && r.sid === liveSessionId) resetLiveSessionState()
      records = records.filter(item => item !== r)
      saveRecords()
      renderTrace()
    }

    row.append(del)
    stream.append(row)
  })

  paintPoster()
}

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !vaultModal.hidden) {
    closeVaultModal()
    return
  }
  if (view === 'studio' && stageCtrl && vaultModal.hidden) {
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

$('#auth-btn').onclick = openVaultModal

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

$('#guide').onclick = () => {
  render(view === 'guide' ? 'studio' : 'guide')
}

$('#logs').onclick = () => {
  if (view === 'studio' && rants.length > 0 && smashedInSession === 0) {
    smashedRants.push(...rants)
    rants = []
    syncLiveSessionRecord()
  }
  render(view === 'trace' ? 'studio' : 'trace')
}

window.addEventListener('storage', e => {
  if (!e.key || e.key === AUTH_KEY || (currentUser && e.key === vaultKeyFor(currentUser))) {
    loadAuth()
    loadRecords()
    updateHeader()
    if (view === 'trace') renderTrace()
  }
})

render(view)
