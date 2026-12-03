/**
 * CorruptionController — Unified ACT 02 Progression & Anomaly State Manager
 * ------------------------------------------------------------------
 * Drives ACT 02_SUBTLE -> ACT 02_CORRUPTED -> READY_FOR_COLLAPSE purely from
 * deliberate user exploration of key archives & corrupted pages.
 *
 * Hard guarantees:
 *  - Deterministic: zero randomness decides story progression.
 *  - No timer-driven stage progression: dwell time only triggers subtle ambient cues.
 *  - No duplicate key anomaly firing: each key anomaly fires at most once.
 *  - No regression: once CORRUPTED, never reverts to SUBTLE (except explicit reset).
 *  - Persisted via core/persist.ts so page reloads preserve full anomaly state.
 */
import { reactive, watch } from 'vue'
import { load, save } from './persist'
import { scene, setScene, setIntegrity, resetScene } from './scene'
import {
  setWindowOffset,
  duplicateTab,
  setImageDistortion,
  setBackgroundShift,
  detachDeco,
  setChromeCollapse,
  resetAllEffects,
} from './director'
import { requestAct } from './stage'

export type ActPhase = 'ACT_01' | 'ACT_02' | 'ACT_03'
export type CorruptionStage = 'NORMAL' | 'SUBTLE' | 'CORRUPTED' | 'READY_FOR_COLLAPSE'
export type ArchiveId = 'photos_backup' | 'favorites_2004' | 'old_homepage' | 'untitled'

export type AnomalyId =
  | 'subtle_photos_flash'
  | 'subtle_favorites_mismatch'
  | 'corrupted_interface_shift'
  | 'corrupted_content_intrusion'
  | 'corrupted_structure_loss'
  | 'corrupted_untitled_unlock'
  | 'collapse_handoff_triggered'

export interface AnomalyDefinition {
  id: AnomalyId
  trigger: string
  stage: Exclude<CorruptionStage, 'NORMAL'>
  repeatable: boolean
  visualTargets: string[]
  description: string
}

export const ANOMALIES: Record<AnomalyId, AnomalyDefinition> = {
  subtle_photos_flash: {
    id: 'subtle_photos_flash',
    trigger: 'openArchive("photos_backup")',
    stage: 'SUBTLE',
    repeatable: false,
    visualTargets: ['archive.photos_backup.thumb.1'],
    description: 'Sequential thumbnail load with a brief 480ms anomaly image flash that recovers to normal.',
  },
  subtle_favorites_mismatch: {
    id: 'subtle_favorites_mismatch',
    trigger: 'openArchive("favorites_2004")',
    stage: 'SUBTLE',
    repeatable: false,
    visualTargets: ['archive.favorites_2004.count', 'archive.favorites_2004.item.2', 'anomaly.toast'],
    description: 'Count mismatch (12 vs 6), mismatched title/image, brief FILE STILL IN USE & RESTORING PREVIOUS SESSION toast.',
  },
  corrupted_interface_shift: {
    id: 'corrupted_interface_shift',
    trigger: 'openArchive("old_homepage")',
    stage: 'CORRUPTED',
    repeatable: false,
    visualTargets: ['browser.tabs', 'browser.bookmarks', 'browser.navbar', 'browser.shell', 'home.bow-tl', 'home.heart-chrome-l'],
    description: 'Persistent Tier 1 interface alienation: duplicated tab, shifted bookmark labels, address suffix, window & deco offset.',
  },
  corrupted_content_intrusion: {
    id: 'corrupted_content_intrusion',
    trigger: 'Explore 1+ page or open "untitled" while in CORRUPTED',
    stage: 'CORRUPTED',
    repeatable: false,
    visualTargets: ['anomaly.intrusion.layer'],
    description: 'Tier 2 local intrusion fragments: silver metal heart shard, butterfly specimen, shattered CD, holo metal tag, torn photo fragment.',
  },
  corrupted_structure_loss: {
    id: 'corrupted_structure_loss',
    trigger: 'Explore 2+ pages while in CORRUPTED',
    stage: 'CORRUPTED',
    repeatable: false,
    visualTargets: ['browser.tabs', 'browser.titlebar', 'anomaly.popups'],
    description: 'Tier 3 structural loss: overlapping tabs, dismissible retro popups, subtle chrome tilt, local RGB-split/scanline accents.',
  },
  corrupted_untitled_unlock: {
    id: 'corrupted_untitled_unlock',
    trigger: 'openArchive("untitled")',
    stage: 'CORRUPTED',
    repeatable: false,
    visualTargets: ['archive.untitled.content', 'anomaly.restore-btn'],
    description: 'Unlocks hidden archive fragments and satisfies the unlock requirement for RESTORE LAST SESSION.',
  },
  collapse_handoff_triggered: {
    id: 'collapse_handoff_triggered',
    trigger: 'Click RESTORE LAST SESSION when canEnterCollapse === true',
    stage: 'READY_FOR_COLLAPSE',
    repeatable: false,
    visualTargets: ['browser.shell', 'anomaly.restore-btn'],
    description: 'Transitions to READY_FOR_COLLAPSE / ACT_03_COLLAPSE and dispatches ACT 03 handoff with full snapshot.',
  },
}

export interface AnomalyPopup {
  id: string
  title: string
  body: string
  x: number
  y: number
  dismissed: boolean
}

const VERSION = 1
const defaults = () => ({
  currentAct: 'ACT_01' as ActPhase,
  currentStage: 'NORMAL' as CorruptionStage,
  integrity: 100,
  openedArchives: [] as ArchiveId[],
  triggeredAnomalies: [] as AnomalyId[],
  exploredCorruptedPages: [] as string[],
  corruptionTier: 0 as 0 | 1 | 2 | 3,
  sessionRestorable: false,
  canEnterCollapse: false,
  tabsDuplicatedApplied: false,
  dismissedPopups: [] as string[],
})

export const corruption = reactive(load('act02-corruption', VERSION, defaults()))

watch(corruption, () => save('act02-corruption', VERSION, corruption, 80), { deep: true })

// Transient (non-persisted) visual timers & brief cues
export const transient = reactive({
  flashTarget: null as string | null,
  fileInUseActive: false,
  toast: null as null | { id: string; lines: string[] },
  ambientShimmer: false,
  restoreClicked: false,
})

const activeTimers = new Set<number>()
function schedule(fn: () => void, ms: number) {
  const id = window.setTimeout(() => {
    activeTimers.delete(id)
    fn()
  }, ms)
  activeTimers.add(id)
  return id
}
export function clearAllAnomalyTimers() {
  activeTimers.forEach((id) => clearTimeout(id))
  activeTimers.clear()
}

function recordAnomaly(id: AnomalyId): boolean {
  if (corruption.triggeredAnomalies.includes(id)) return false
  corruption.triggeredAnomalies.push(id)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('holyerror:anomaly', { detail: { id, def: ANOMALIES[id], stage: corruption.currentStage } }))
  }
  return true
}

function syncIntegrity(next: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(next)))
  corruption.integrity = Math.min(corruption.integrity, clamped)
  setIntegrity(corruption.integrity)
}

function showBriefToast(id: string, lines: string[], durationMs = 3800) {
  transient.toast = { id, lines }
  schedule(() => {
    if (transient.toast?.id === id) transient.toast = null
  }, durationMs)
}

function evaluateUnlock() {
  const unlocked =
    (corruption.currentStage === 'CORRUPTED' || corruption.currentStage === 'READY_FOR_COLLAPSE') &&
    corruption.openedArchives.includes('old_homepage') &&
    corruption.triggeredAnomalies.includes('corrupted_interface_shift') &&
    corruption.triggeredAnomalies.length >= 2 &&
    corruption.openedArchives.includes('untitled')

  if (unlocked) {
    corruption.sessionRestorable = true
    corruption.canEnterCollapse = true
  }
}

/**
 * Apply persistent Director visual state matching current corruptionTier.
 * Safe to call on reload: idempotent and never duplicates tabs twice.
 */
export function applyCorruptionVisuals() {
  if (corruption.currentStage === 'NORMAL' || corruption.currentStage === 'SUBTLE') return

  // Tier 1: 界面异化 (persistent, never reverts to normal)
  if (corruption.corruptionTier >= 1) {
    setWindowOffset('browser.shell', { x: 4, y: -2, rot: 0.25 })
    setWindowOffset('home.profile', { x: -3, y: 4, rot: -0.6 })
    detachDeco('home.bow-tl', { dx: 18, dy: 14, rot: 14 })
    detachDeco('home.heart-chrome-l', { dx: -14, dy: 22, rot: -18 })
    detachDeco('home.star-holo-m', { dx: 16, dy: -12, rot: 22 })
    setImageDistortion('home.hero.visual', { contrast: 1.06, saturate: 0.92 })

    if (!corruption.tabsDuplicatedApplied) {
      duplicateTab(undefined, { titleOverride: 'ARCHIVE (1)', count: 1 })
      corruption.tabsDuplicatedApplied = true
    }
  }

  // Tier 2: 内容侵入 (handled reactively by AnomalyEffects.vue + subtle bg shift)
  if (corruption.corruptionTier >= 2) {
    setBackgroundShift({ tint: 'rgba(155, 118, 210, 0.08)', opacity: 0.14 })
    detachDeco('home.bf-top-r', { dx: -24, dy: 30, rot: -26 })
  }

  // Tier 3: 浏览器结构失控 (chrome part micro-tilts + popups, keeping everything operable)
  if (corruption.corruptionTier >= 3) {
    setChromeCollapse(0.28, {
      titlebar: { x: 2, y: 1, rot: -0.25 },
      tabs: { x: -4, y: 2, rot: 0.2 },
      bookmarks: { x: 3, y: 1, rot: -0.18 },
      statusbar: { x: -2, y: 0, rot: 0.15 },
    })
  }
}

// ---------- Public Progression API ----------

/** Called when user clicks ARCHIVE in ACT 01. Never regresses from CORRUPTED. */
export function enterArchiveAct02(trigger = 'bookmark:archive') {
  if (corruption.currentStage === 'NORMAL') {
    corruption.currentAct = 'ACT_02'
    corruption.currentStage = 'SUBTLE'
    syncIntegrity(92)
    setScene('ACT_02_SUBTLE', trigger, { integrity: corruption.integrity })
  }
}

/**
 * Open one of the 4 key archives inside ArchiveExplorer.
 * Key anomalies fire at most once; revisiting the folder stays smooth and explorable.
 */
export function openArchive(id: ArchiveId) {
  if (!corruption.openedArchives.includes(id)) {
    corruption.openedArchives.push(id)
  }

  // Ensure at least SUBTLE if accessed directly via URL
  if (corruption.currentStage === 'NORMAL') {
    enterArchiveAct02(`archive:${id}`)
  }

  if (id === 'photos_backup') {
    const fired = recordAnomaly('subtle_photos_flash')
    if (fired) {
      syncIntegrity(86)
      // Brief 480ms flash on thumbnail #2 after staggered load, then recover cleanly
      schedule(() => {
        transient.flashTarget = 'photos_backup.1'
        schedule(() => {
          transient.flashTarget = null
        }, 480)
      }, 520)
    }
  } else if (id === 'favorites_2004') {
    const fired = recordAnomaly('subtle_favorites_mismatch')
    if (fired) {
      syncIntegrity(80)
      transient.fileInUseActive = true
      showBriefToast('fav-in-use', ['FILE STILL IN USE.', 'RESTORING PREVIOUS SESSION...'], 3800)
      schedule(() => {
        transient.fileInUseActive = false
      }, 3600)
    }
  } else if (id === 'old_homepage') {
    const fired = recordAnomaly('corrupted_interface_shift')
    if (corruption.currentStage !== 'READY_FOR_COLLAPSE') {
      corruption.currentAct = 'ACT_02'
      corruption.currentStage = 'CORRUPTED'
      setScene('ACT_02_CORRUPTED', 'archive:old_homepage', { integrity: Math.min(corruption.integrity, 62) })
    }
    if (fired) {
      syncIntegrity(62)
    }
    if (corruption.corruptionTier < 1) corruption.corruptionTier = 1
    // If untitled was already opened earlier, escalate immediately to tier 2
    if (corruption.openedArchives.includes('untitled') && corruption.corruptionTier < 2) {
      corruption.corruptionTier = 2
      recordAnomaly('corrupted_content_intrusion')
      syncIntegrity(46)
    }
    applyCorruptionVisuals()
  } else if (id === 'untitled') {
    recordAnomaly('corrupted_untitled_unlock')
    if (corruption.currentStage === 'CORRUPTED') {
      if (corruption.corruptionTier < 2) {
        corruption.corruptionTier = 2
        recordAnomaly('corrupted_content_intrusion')
        syncIntegrity(46)
      }
      applyCorruptionVisuals()
    }
  }

  evaluateUnlock()
}

/**
 * Called when the user explores another page while already in CORRUPTED.
 * Ordinary clicks in NORMAL or SUBTLE do NOT trigger anomalies or change stage.
 */
export function onPageExplored(route: string) {
  if (corruption.currentStage !== 'CORRUPTED') return
  if (route === 'archive' || route === 'notfound') return

  if (!corruption.exploredCorruptedPages.includes(route)) {
    corruption.exploredCorruptedPages.push(route)
  }

  if (corruption.exploredCorruptedPages.length >= 1 && corruption.corruptionTier < 2) {
    corruption.corruptionTier = 2
    recordAnomaly('corrupted_content_intrusion')
    syncIntegrity(46)
    applyCorruptionVisuals()
  }
  if (corruption.exploredCorruptedPages.length >= 2 && corruption.corruptionTier < 3) {
    corruption.corruptionTier = 3
    recordAnomaly('corrupted_structure_loss')
    syncIntegrity(32)
    applyCorruptionVisuals()
  }
  evaluateUnlock()
}

export function dismissPopup(id: string) {
  if (!corruption.dismissedPopups.includes(id)) {
    corruption.dismissedPopups.push(id)
  }
}

/** Final ACT 02 -> ACT 03 trigger: RESTORE LAST SESSION. */
export async function triggerRestoreLastSession(): Promise<boolean> {
  if (!corruption.canEnterCollapse) return false
  transient.restoreClicked = true
  corruption.currentAct = 'ACT_03'
  corruption.currentStage = 'READY_FOR_COLLAPSE'
  syncIntegrity(20)
  recordAnomaly('collapse_handoff_triggered')
  setScene('ACT_03_COLLAPSE', 'button:restore-last-session', { integrity: corruption.integrity })

  await requestAct('ACT_03', 'button:restore-last-session', {
    currentAct: corruption.currentAct,
    currentStage: corruption.currentStage,
    integrity: corruption.integrity,
    openedArchives: [...corruption.openedArchives],
    triggeredAnomalies: [...corruption.triggeredAnomalies],
    corruptionTier: corruption.corruptionTier,
  })
  return true
}

/** Restore persistent visual anomalies after a full page reload. */
export function hydrateCorruptionOnBoot() {
  // Keep scene & corruption aligned on reload
  if (corruption.currentStage === 'SUBTLE' && scene.state === 'ACT_01_NORMAL') {
    setScene('ACT_02_SUBTLE', 'hydrate', { integrity: corruption.integrity })
  } else if (corruption.currentStage === 'CORRUPTED' && scene.state !== 'ACT_02_CORRUPTED') {
    setScene('ACT_02_CORRUPTED', 'hydrate', { integrity: corruption.integrity })
  } else if (corruption.currentStage === 'READY_FOR_COLLAPSE' && scene.state !== 'ACT_03_COLLAPSE') {
    setScene('ACT_03_COLLAPSE', 'hydrate', { integrity: corruption.integrity })
  }
  evaluateUnlock()
  applyCorruptionVisuals()
}

/**
 * Ambient dwell atmosphere ONLY.
 * Never changes currentStage, integrity, or triggeredAnomalies.
 */
let dwellTimer: number | null = null
export function startAmbientDwell() {
  stopAmbientDwell()
  dwellTimer = window.setInterval(() => {
    if (corruption.currentStage === 'NORMAL') return
    transient.ambientShimmer = true
    schedule(() => {
      transient.ambientShimmer = false
    }, 900)
  }, 16000)
}
export function stopAmbientDwell() {
  if (dwellTimer !== null) {
    clearInterval(dwellTimer)
    dwellTimer = null
  }
  transient.ambientShimmer = false
}

export function resetCorruption() {
  clearAllAnomalyTimers()
  const fresh = defaults()
  Object.assign(corruption, fresh)
  transient.flashTarget = null
  transient.fileInUseActive = false
  transient.toast = null
  transient.ambientShimmer = false
  transient.restoreClicked = false
  resetAllEffects()
  resetScene()
}

/** Subtle bookmark label drift in CORRUPTED stage (remains readable & clickable). */
export function bookmarkLabelFor(route: string, baseLabel: string): string {
  if (corruption.currentStage === 'NORMAL' || corruption.currentStage === 'SUBTLE') return baseLabel
  if (route === 'favorites') return 'FAVORITES (12)'
  if (route === 'guestbook' && corruption.corruptionTier >= 2) return 'GUESTBOOK.LOG'
  if (route === 'archive') return 'ARCHIVE*'
  return baseLabel
}

/** Subtle address bar suffix in CORRUPTED stage. */
export function addressDisplayFor(url: string): string {
  if (corruption.currentStage === 'NORMAL' || corruption.currentStage === 'SUBTLE') return url
  if (corruption.corruptionTier >= 3) return `${url}?session=0x02_cached`
  return `${url}?cached=2004`
}
