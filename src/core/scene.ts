/**
 * Unified Scene & Integrity State Manager for HOLY ERROR
 * ------------------------------------------------------------------
 * Independent from page components: pages never hardcode story progression.
 *
 * States:
 *   ACT_01_NORMAL    — 100% normal, sweet 2000s girly browser (initial)
 *   ACT_02_SUBTLE    — entered via ARCHIVE; subtle structural unease begins
 *   ACT_02_CORRUPTED — active corruption across chrome, text, images & decos
 *   ACT_03_COLLAPSE  — browser chrome disintegrates
 *   ACT_03_ALTAR     — digital altar / shrine state
 */
import { reactive, watch } from 'vue'
import { load, save } from './persist'

export type SceneState =
  | 'ACT_01_NORMAL'
  | 'ACT_02_SUBTLE'
  | 'ACT_02_CORRUPTED'
  | 'ACT_03_COLLAPSE'
  | 'ACT_03_ALTAR'

export const SCENE_ORDER: SceneState[] = [
  'ACT_01_NORMAL',
  'ACT_02_SUBTLE',
  'ACT_02_CORRUPTED',
  'ACT_03_COLLAPSE',
  'ACT_03_ALTAR',
]

export const DEFAULT_INTEGRITY: Record<SceneState, number> = {
  ACT_01_NORMAL: 100,
  ACT_02_SUBTLE: 92,
  ACT_02_CORRUPTED: 55,
  ACT_03_COLLAPSE: 20,
  ACT_03_ALTAR: 0,
}

export interface SceneTransition {
  from: SceneState
  to: SceneState
  trigger: string
  integrity: number
  at: number
}

const VERSION = 1
const defaults = () => ({
  state: 'ACT_01_NORMAL' as SceneState,
  integrity: 100,
  archiveEnteredAt: null as number | null,
  transitionCount: 0,
  history: [] as SceneTransition[],
})

export const scene = reactive(load('scene', VERSION, defaults()))

watch(scene, () => save('scene', VERSION, scene, 100), { deep: true })

type Listener = (ev: SceneTransition) => void
const listeners = new Set<Listener>()

export function onSceneChange(fn: Listener) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function clampIntegrity(v: number) {
  return Math.max(0, Math.min(100, Math.round(v)))
}

export function setIntegrity(value: number) {
  scene.integrity = clampIntegrity(value)
}

export function damageIntegrity(delta: number) {
  setIntegrity(scene.integrity - Math.abs(delta))
}

export function setScene(
  next: SceneState,
  trigger = 'manual',
  opts: { integrity?: number; force?: boolean } = {},
) {
  const from = scene.state
  if (from === next && !opts.force) {
    if (opts.integrity !== undefined) setIntegrity(opts.integrity)
    return false
  }
  scene.state = next
  scene.integrity = clampIntegrity(opts.integrity ?? DEFAULT_INTEGRITY[next])
  scene.transitionCount += 1
  const record: SceneTransition = {
    from,
    to: next,
    trigger,
    integrity: scene.integrity,
    at: Date.now(),
  }
  scene.history.push(record)
  if (scene.history.length > 30) scene.history.shift()

  listeners.forEach((fn) => {
    try {
      fn(record)
    } catch {
      /* isolate subscriber errors */
    }
  })
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('holyerror:scene-change', { detail: record }))
  }
  return true
}

/**
 * Triggered when the visitor enters ARCHIVE from ACT 01.
 * Keeps browser shell & browsing state intact, and shifts ACT_01_NORMAL -> ACT_02_SUBTLE.
 */
export function enterArchiveSequence(trigger = 'bookmark:archive') {
  if (!scene.archiveEnteredAt) scene.archiveEnteredAt = Date.now()
  if (scene.state === 'ACT_01_NORMAL') {
    return setScene('ACT_02_SUBTLE', trigger, { integrity: DEFAULT_INTEGRITY.ACT_02_SUBTLE })
  }
  return false
}

export function resetScene() {
  const fresh = defaults()
  scene.state = fresh.state
  scene.integrity = fresh.integrity
  scene.archiveEnteredAt = fresh.archiveEnteredAt
  scene.transitionCount = fresh.transitionCount
  scene.history = fresh.history
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('holyerror:scene-change', {
        detail: { from: scene.state, to: 'ACT_01_NORMAL', trigger: 'reset', integrity: 100, at: Date.now() },
      }),
    )
  }
}

export const isAct01 = () => scene.state === 'ACT_01_NORMAL'
export const isAct02 = () => scene.state === 'ACT_02_SUBTLE' || scene.state === 'ACT_02_CORRUPTED'
export const isAct03 = () => scene.state === 'ACT_03_COLLAPSE' || scene.state === 'ACT_03_ALTAR'
