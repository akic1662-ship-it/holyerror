/**
 * Layer registry
 * ------------------------------------------------------------------
 * Any DOM node that a later act may want to grab, move, transform or
 * corrupt is tagged with data attributes:
 *
 *   data-layer      deco | image | text | window | widget | chrome
 *   data-layer-id   stable id, unique within its page (e.g. "home.hero.title")
 *   data-asset      registry key when the node renders a registry asset
 *   data-future     morph target in ACT 02/03 (e.g. "metal-heart")
 *
 * `collectLayers()` turns the live DOM into a serialisable description
 * (position, rotation, scale, z-index…) that is handed to the next act.
 */
export type LayerKind = 'deco' | 'image' | 'text' | 'window' | 'widget' | 'chrome'

export interface LayerTransform {
  x: number | string
  y: number | string
  w?: number | string
  rot?: number
  scale?: number
  z?: number
}

export interface LayerRecord {
  id: string
  kind: LayerKind
  asset?: string
  future?: string
  page?: string
  rect: { x: number; y: number; w: number; h: number }
  rotation: number
  scale: number
  z: number
  visible: boolean
}

export const layerAttrs = (kind: LayerKind, id: string, extra: { asset?: string; future?: string } = {}) => ({
  'data-layer': kind,
  'data-layer-id': id,
  ...(extra.asset ? { 'data-asset': extra.asset } : {}),
  ...(extra.future ? { 'data-future': extra.future } : {}),
})

function readTransform(el: HTMLElement) {
  const t = getComputedStyle(el).transform
  if (!t || t === 'none') return { rotation: 0, scale: 1 }
  const m = new DOMMatrixReadOnly(t)
  return {
    rotation: Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI * 100) / 100,
    scale: Math.round(Math.hypot(m.a, m.b) * 1000) / 1000,
  }
}

export function collectLayers(root: ParentNode = document): LayerRecord[] {
  const nodes = root.querySelectorAll<HTMLElement>('[data-layer]')
  const out: LayerRecord[] = []
  nodes.forEach((el) => {
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    const page = el.closest<HTMLElement>('[data-page]')?.dataset.page
    out.push({
      id: el.dataset.layerId || '',
      kind: el.dataset.layer as LayerKind,
      asset: el.dataset.asset,
      future: el.dataset.future,
      page,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      ...readTransform(el),
      z: Number.parseInt(cs.zIndex) || 0,
      visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden',
    })
  })
  return out
}

/** Find a live layer node (for later acts to animate directly). */
export const getLayer = (id: string) => document.querySelector<HTMLElement>(`[data-layer-id="${CSS.escape(id)}"]`)
