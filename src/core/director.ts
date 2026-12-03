/**
 * Director — ACT 02 / ACT 03 Anomaly & Manipulation Interface
 * ------------------------------------------------------------------
 * Provides 7 independent, composable control channels so later acts can
 * orchestrate corruption without coupling story logic into page components:
 *
 *   1. windowOffset      — 窗口错位 (browser shell or any panel window)
 *   2. tabDuplication    — 标签页复制 (clone tabs with optional title override)
 *   3. imageDistortion   — 图片失真 (per-image or global filter distortion)
 *   4. textReplacement   — 文字替换 (replace & restore any [data-layer="text"])
 *   5. backgroundShift   — 背景变化 (desktop/viewport tint, filter, texture)
 *   6. decoDetachment    — 装饰元素脱离原位置 (detach/offset/drift any <Deco>)
 *   7. chromeCollapse    — 浏览器结构崩坏 (level + per-bar displacement/tilt)
 *
 * None of these fire heavy glitch animations automatically in ACT 01.
 */
import { reactive } from 'vue'

export interface Offset2D {
  x?: number
  y?: number
  rot?: number
  scale?: number
}

export interface ImageDistortionSpec {
  blur?: number
  hue?: number
  contrast?: number
  saturate?: number
  invert?: number
  scale?: number
}

export interface BackgroundShiftSpec {
  filter?: string
  tint?: string
  opacity?: number
  image?: string
}

export interface DecoDetachSpec {
  dx?: number
  dy?: number
  rot?: number
  scale?: number
  drift?: boolean
}

export type ChromePart = 'titlebar' | 'tabs' | 'navbar' | 'bookmarks' | 'statusbar'
export interface ChromePartSpec {
  x?: number
  y?: number
  rot?: number
  opacity?: number
}

export const director = reactive({
  /** 1. Window offsets keyed by data-layer-id (e.g. 'browser.shell', 'home.profile') */
  windowOffsets: {} as Record<string, Offset2D>,
  /** 3. Image distortions keyed by data-layer-id or '*' */
  imageDistortions: {} as Record<string, ImageDistortionSpec>,
  /** 4. Text replacements keyed by data-layer-id */
  textReplacements: {} as Record<string, string>,
  /** 5. Background shift override */
  backgroundShift: null as BackgroundShiftSpec | null,
  /** 6. Detached decorations keyed by data-layer-id */
  decoDetached: {} as Record<string, DecoDetachSpec>,
  /** 7. Browser chrome collapse level (0 = intact, 1 = full collapse) + per-part overrides */
  chromeCollapse: {
    level: 0,
    parts: {} as Partial<Record<ChromePart, ChromePartSpec>>,
  },
})

// Hooks injected by browser store to avoid circular imports
let tabDupHooks: {
  duplicate: (tabId?: number, opts?: { titleOverride?: string; count?: number }) => number[]
  clear: () => void
} | null = null

export function bindTabDuplication(hooks: NonNullable<typeof tabDupHooks>) {
  tabDupHooks = hooks
}

// Original text cache for clean restoration
const originalText = new Map<string, string>()
let rootEl: HTMLElement | null = null
let mo: MutationObserver | null = null

function buildFilter(s: ImageDistortionSpec) {
  const parts: string[] = []
  if (s.blur) parts.push(`blur(${s.blur}px)`)
  if (s.hue) parts.push(`hue-rotate(${s.hue}deg)`)
  if (s.contrast !== undefined) parts.push(`contrast(${s.contrast})`)
  if (s.saturate !== undefined) parts.push(`saturate(${s.saturate})`)
  if (s.invert) parts.push(`invert(${s.invert})`)
  return parts.join(' ')
}

/** Sync imperative DOM channels (window offsets on internal panels, image distortions, text replacements). */
export function applyDomEffects(scope: ParentNode | null = rootEl) {
  if (!scope) return

  // 1. Internal panel window offsets (browser.shell is bound reactively in BrowserShell.vue)
  scope.querySelectorAll<HTMLElement>('[data-layer="window"]').forEach((el) => {
    const id = el.dataset.layerId || ''
    const off = director.windowOffsets[id]
    if (off) {
      el.style.translate = `${off.x ?? 0}px ${off.y ?? 0}px`
      el.style.rotate = `${off.rot ?? 0}deg`
      if (off.scale !== undefined) el.style.scale = String(off.scale)
    } else if (el.style.translate || el.style.rotate) {
      el.style.translate = ''
      el.style.rotate = ''
      el.style.scale = ''
    }
  })

  // 3. Image distortions
  const globalImg = director.imageDistortions['*']
  scope.querySelectorAll<HTMLElement>('[data-layer="image"]').forEach((el) => {
    const id = el.dataset.layerId || ''
    const spec = director.imageDistortions[id] ?? globalImg
    if (spec) {
      el.style.filter = buildFilter(spec)
      if (spec.scale !== undefined) el.style.scale = String(spec.scale)
    } else if (el.style.filter) {
      el.style.filter = ''
      el.style.scale = ''
    }
  })

  // 4. Text replacements
  scope.querySelectorAll<HTMLElement>('[data-layer="text"]').forEach((el) => {
    const id = el.dataset.layerId || ''
    const rep = director.textReplacements[id]
    if (rep !== undefined) {
      if (!originalText.has(id)) originalText.set(id, el.textContent ?? '')
      if (el.textContent !== rep) el.textContent = rep
    } else if (originalText.has(id)) {
      el.textContent = originalText.get(id) ?? ''
      originalText.delete(id)
    }
  })
}

export function mountDirector(el: HTMLElement | null) {
  mo?.disconnect()
  rootEl = el
  if (!el) return
  applyDomEffects(el)
  mo = new MutationObserver(() => applyDomEffects(el))
  mo.observe(el, { childList: true, subtree: true })
}

// ---------- Public Control API (all 7 channels) ----------

/** 1. 窗口错位 */
export function setWindowOffset(targetId: string, offset: Offset2D | null) {
  if (!offset) delete director.windowOffsets[targetId]
  else director.windowOffsets[targetId] = { ...offset }
  applyDomEffects()
}

/** 2. 标签页复制 */
export function duplicateTab(tabId?: number, opts?: { titleOverride?: string; count?: number }) {
  return tabDupHooks ? tabDupHooks.duplicate(tabId, opts) : []
}
export function clearDuplicatedTabs() {
  tabDupHooks?.clear()
}

/** 3. 图片失真 */
export function setImageDistortion(layerId: string, spec: ImageDistortionSpec | null) {
  if (!spec) delete director.imageDistortions[layerId]
  else director.imageDistortions[layerId] = { ...spec }
  applyDomEffects()
}

/** 4. 文字替换 */
export function replaceText(layerId: string, text: string) {
  director.textReplacements[layerId] = text
  applyDomEffects()
}
export function restoreText(layerId?: string) {
  if (layerId) delete director.textReplacements[layerId]
  else Object.keys(director.textReplacements).forEach((k) => delete director.textReplacements[k])
  applyDomEffects()
}

/** 5. 背景变化 */
export function setBackgroundShift(spec: BackgroundShiftSpec | null) {
  director.backgroundShift = spec ? { ...spec } : null
}

/** 6. 装饰元素脱离原位置 */
export function detachDeco(layerId: string, spec: DecoDetachSpec | null) {
  if (!spec) delete director.decoDetached[layerId]
  else director.decoDetached[layerId] = { ...spec }
}
export function reattachAllDecos() {
  Object.keys(director.decoDetached).forEach((k) => delete director.decoDetached[k])
}

/** 7. 浏览器结构崩坏 */
export function setChromeCollapse(level: number, parts?: Partial<Record<ChromePart, ChromePartSpec>>) {
  director.chromeCollapse.level = Math.max(0, Math.min(1, level))
  director.chromeCollapse.parts = parts ? { ...parts } : {}
}

/** Reset all 7 anomaly channels back to clean ACT 01 state. */
export function resetAllEffects() {
  Object.keys(director.windowOffsets).forEach((k) => delete director.windowOffsets[k])
  clearDuplicatedTabs()
  Object.keys(director.imageDistortions).forEach((k) => delete director.imageDistortions[k])
  restoreText()
  director.backgroundShift = null
  reattachAllDecos()
  setChromeCollapse(0)
  applyDomEffects()
}

export function chromePartStyle(part: ChromePart) {
  const spec = director.chromeCollapse.parts[part]
  if (!spec) return undefined
  return {
    transform: `translate(${spec.x ?? 0}px, ${spec.y ?? 0}px) rotate(${spec.rot ?? 0}deg)`,
    opacity: spec.opacity,
  }
}
