/**
 * Stage — the act/scene manager for HOLY ERROR
 * ------------------------------------------------------------------
 * ACT 01 is mounted by App.vue. Later acts register themselves with
 * `registerAct()` and receive a full snapshot of ACT 01 (browser state +
 * every tagged DOM layer with its geometry) when the visitor triggers the
 * transition (currently: the ARCHIVE bookmark).
 *
 *   import { registerAct } from '@/core/stage'
 *   registerAct({
 *     id: 'ACT_02',
 *     async enter(ctx) { ...ctx.snapshot.layers... },
 *   })
 *
 * If the requested act is not registered (the case in this build),
 * `requestAct` resolves to false and ACT 01 simply carries on normally.
 */
import { reactive, markRaw } from 'vue'
import { collectLayers, type LayerRecord } from './layers'
import { save } from './persist'

export type ActId = 'ACT_01' | 'ACT_02' | 'ACT_03'

export interface StageSnapshot {
  act: ActId
  takenAt: number
  viewport: { w: number; h: number }
  /** serialisable app state provided by the active act */
  state: Record<string, unknown>
  /** every [data-layer] node with geometry */
  layers: LayerRecord[]
}

export interface ActContext {
  from: ActId
  to: ActId
  trigger: string
  snapshot: StageSnapshot
  /** DOM root of the previous act (still mounted while enter() runs) */
  root: HTMLElement | null
  /** payload passed by the trigger (e.g. which bookmark, page, element) */
  payload?: Record<string, unknown>
}

export interface ActModule {
  id: ActId
  /** optional Vue component rendered by App.vue once the act is active */
  component?: unknown
  enter(ctx: ActContext): void | Promise<void>
  leave?(ctx: ActContext): void | Promise<void>
}

type StateProvider = () => Record<string, unknown>

const registry = new Map<ActId, ActModule>()
let stateProvider: StateProvider = () => ({})
let actRoot: HTMLElement | null = null

export const stage = reactive({
  current: 'ACT_01' as ActId,
  transitioning: false,
  lastRequest: null as null | { to: ActId; trigger: string; handled: boolean; at: number },
  activeComponent: null as unknown,
})

export function registerAct(mod: ActModule) {
  registry.set(mod.id, mod)
  if (mod.component) mod.component = markRaw(mod.component as object)
}
export const isActAvailable = (id: ActId) => registry.has(id)

/** The active act tells the stage how to serialise itself. */
export function bindActState(root: HTMLElement | null, provider: StateProvider) {
  actRoot = root
  stateProvider = provider
}

export function captureSnapshot(): StageSnapshot {
  return {
    act: stage.current,
    takenAt: Date.now(),
    viewport: { w: window.innerWidth, h: window.innerHeight },
    state: JSON.parse(JSON.stringify(stateProvider())),
    layers: actRoot ? collectLayers(actRoot) : [],
  }
}

/**
 * Ask the stage to move to another act.
 * Always emits `holyerror:act-request` on window (useful for analytics /
 * external choreography), and resolves true only if the act took over.
 */
export async function requestAct(to: ActId, trigger: string, payload?: Record<string, unknown>): Promise<boolean> {
  if (stage.transitioning) return false
  const snapshot = captureSnapshot()
  const mod = registry.get(to)
  const handled = !!mod
  stage.lastRequest = { to, trigger, handled, at: Date.now() }
  save('stage-snapshot', 1, snapshot, 0)
  window.dispatchEvent(new CustomEvent('holyerror:act-request', { detail: { to, trigger, payload, handled, snapshot } }))
  if (!mod) return false

  const ctx: ActContext = { from: stage.current, to, trigger, snapshot, root: actRoot, payload }
  stage.transitioning = true
  try {
    await registry.get(stage.current)?.leave?.(ctx)
    await mod.enter(ctx)
    stage.current = to
    stage.activeComponent = mod.component ?? null
  } finally {
    stage.transitioning = false
  }
  return true
}
