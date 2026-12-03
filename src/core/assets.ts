/**
 * HOLY ERROR — unified asset registry
 * ------------------------------------------------------------------
 * Every image / sticker / texture used anywhere in the piece is resolved
 * through this file. Components never hard-code a path.
 *
 * Each decorative asset also declares a `future` morph-target: the object it
 * is meant to become in ACT 02 / ACT 03 (see docs/ASSETS.md). ACT 01 only
 * stores this as metadata (data-future on the DOM node) — nothing is shown.
 */
const BASE = `${import.meta.env.BASE_URL}assets/`
export const assetUrl = (p: string) =>
  (globalThis as unknown as { __INLINE_ASSETS__?: Record<string, string> }).__INLINE_ASSETS__?.[p] ?? BASE + p

export type DecoCategory = 'glitter' | 'glossy' | 'pixel' | 'ornament' | 'texture' | 'intrusion' | 'altar' | 'assemblage'
export type Material =
  | 'glitter' | 'glossy-plastic' | 'liquid-chrome' | 'pearlescent' | 'holographic'
  | 'pixel' | 'printed-paper' | 'transparent-glass' | 'satin' | 'metal'

export interface DecoAsset {
  key: string
  src: string
  category: DecoCategory
  material: Material
  /** what this object turns into in later acts (metadata only in ACT 01) */
  future?: string
  /** render with image-rendering: pixelated */
  pixel?: boolean
}

type Def = [file: string, material: Material, future?: string]
const defs: Record<DecoCategory, Record<string, Def>> = {
  glitter: {
    'heart-pink': ['heart-pink', 'glitter', 'bleeding-heart'],
    'heart-lilac': ['heart-lilac', 'glitter', 'bleeding-heart'],
    'star-pink': ['star-pink', 'glitter', 'halo-star'],
    'star-blue': ['star-blue', 'glitter', 'halo-star'],
    'butterfly-lilac': ['butterfly-lilac', 'glitter', 'butterfly-specimen'],
    'butterfly-pink': ['butterfly-pink', 'glitter', 'butterfly-specimen'],
    'flower-pink': ['flower-pink', 'glitter', 'pressed-flower'],
    'flower-lilac': ['flower-lilac', 'glitter', 'pressed-flower'],
    'sparkle-silver': ['sparkle-silver', 'glitter', 'candle-flare'],
    'sparkle-pink': ['sparkle-pink', 'glitter', 'candle-flare'],
    'bow-pink': ['bow-pink', 'glitter', 'reliquary-ribbon'],
  },
  glossy: {
    'heart-chrome': ['heart-chrome', 'liquid-chrome', 'metal-heart'],
    'heart-jelly': ['heart-jelly', 'glossy-plastic', 'anatomical-heart'],
    pearl: ['pearl', 'pearlescent', 'rosary-bead'],
    'pearl-pink': ['pearl-pink', 'pearlescent', 'rosary-bead'],
    'button-mirror': ['button-mirror', 'liquid-chrome', 'altar-eye'],
    'flower-glossy': ['flower-glossy', 'glossy-plastic', 'wax-flower'],
    'charm-clear': ['charm-clear', 'transparent-glass', 'votive-pendant'],
    'star-chrome': ['star-chrome', 'liquid-chrome', 'halo-star'],
    'cd-holo': ['cd-holo', 'holographic', 'floating-offering'],
  },
  pixel: {
    heart: ['heart', 'pixel', 'pixel-relic'],
    'heart-beat': ['heart-beat', 'pixel', 'pixel-relic'],
    butterfly: ['butterfly', 'pixel', 'butterfly-specimen'],
    sparkle: ['sparkle', 'pixel', 'candle-flare'],
    star: ['star', 'pixel', 'halo-star'],
    'star-pink': ['star-pink', 'pixel', 'halo-star'],
    arrow: ['arrow', 'pixel'],
    envelope: ['envelope', 'pixel', 'private-prayer'],
    bunny: ['bunny', 'pixel', 'guardian'],
    cloud: ['cloud', 'pixel'],
    cherry: ['cherry', 'pixel'],
    cursor: ['cursor', 'pixel'],
    flower: ['flower', 'pixel', 'pressed-flower'],
    loading: ['loading', 'pixel'],
  },
  ornament: {
    'pearl-garland': ['pearl-garland', 'pearlescent', 'rosary-chain'],
    'pearl-strand': ['pearl-strand', 'pearlescent', 'rosary-chain'],
    'pearl-strand-v': ['pearl-strand-v', 'pearlescent', 'rosary-chain'],
    'ribbon-bow': ['ribbon-bow', 'satin', 'reliquary-ribbon'],
    'ribbon-bow-lilac': ['ribbon-bow-lilac', 'satin', 'reliquary-ribbon'],
    'holo-star': ['holo-star', 'holographic', 'stained-glass'],
    'holo-heart': ['holo-heart', 'holographic', 'stained-glass'],
    'holo-circle': ['holo-circle', 'holographic', 'stained-glass'],
    'charm-key': ['charm-key', 'metal', 'reliquary-key'],
    'charm-lock': ['charm-lock', 'metal', 'reliquary-lock'],
    'tape-pink-dots': ['tape-pink-dots', 'printed-paper'],
    'tape-lilac-stripe': ['tape-lilac-stripe', 'printed-paper'],
    'tape-check': ['tape-check', 'printed-paper'],
    'tape-hearts-blue': ['tape-hearts-blue', 'printed-paper'],
    'ribbon-banner': ['ribbon-banner', 'satin', 'altar-banner'],
    'lace-edge': ['lace-edge', 'printed-paper', 'altar-cloth'],
    'scallop-edge-pink': ['scallop-edge-pink', 'printed-paper'],
    'winged-heart': ['winged-heart', 'glossy-plastic', 'sacred-heart'],
  },
  texture: {
    'glitter-tile': ['glitter-tile', 'glitter'],
    'hearts-tile': ['hearts-tile', 'printed-paper'],
    'stars-tile': ['stars-tile', 'printed-paper'],
    'checker-pink': ['checker-pink', 'printed-paper', 'altar-floor'],
    'checker-lilac': ['checker-lilac', 'printed-paper'],
    halftone: ['halftone', 'printed-paper'],
    gingham: ['gingham', 'printed-paper'],
    'stripes-candy': ['stripes-candy', 'printed-paper'],
    'paper-grain': ['paper-grain', 'printed-paper'],
    'lined-paper': ['lined-paper', 'printed-paper'],
    'holo-foil': ['holo-foil', 'holographic', 'stained-glass'],
  },
  intrusion: {
    'folder-pink': ['folder-pink', 'glossy-plastic'],
    'metal-heart-shard': ['metal-heart-shard', 'liquid-chrome', 'metal-heart'],
    'butterfly-specimen': ['butterfly-specimen', 'transparent-glass', 'butterfly-specimen'],
    'shattered-cd': ['shattered-cd', 'holographic', 'floating-offering'],
    'holo-metal-tag': ['holo-metal-tag', 'holographic', 'altar-banner'],
    'photo-fragment': ['photo-fragment', 'printed-paper', 'photo-relic'],
  },
  altar: {
    'sacred-metal-heart': ['sacred-metal-heart', 'liquid-chrome'],
    'cyber-halo': ['cyber-halo', 'liquid-chrome'],
    'chrome-pedestal': ['chrome-pedestal', 'liquid-chrome'],
    'chrome-chain': ['chrome-chain', 'metal'],
    'chrome-filigree': ['chrome-filigree', 'liquid-chrome'],
  },
  assemblage: {
    'barcode-relic': ['barcode-relic', 'printed-paper'],
    'wireframe-globe': ['wireframe-globe', 'holographic'],
    'barbed-chrome': ['barbed-chrome', 'liquid-chrome'],
    'cyber-sigil': ['cyber-sigil', 'liquid-chrome'],
    'xerox-grain': ['xerox-grain', 'printed-paper'],
  },
}

export const DECO: Record<string, DecoAsset> = {}
for (const [cat, items] of Object.entries(defs) as [DecoCategory, Record<string, Def>][]) {
  for (const [name, [file, material, future]] of Object.entries(items)) {
    const key = `${cat}.${name}`
    DECO[key] = { key, src: assetUrl(`deco/${cat}/${file}.svg`), category: cat, material, future, pixel: cat === 'pixel' }
  }
}
export type DecoKey = keyof typeof DECO
export const deco = (key: string): DecoAsset => {
  const a = DECO[key]
  if (!a) throw new Error(`[assets] unknown deco "${key}"`)
  return a
}
/** CSS url() for textures, used in inline style bindings */
export const tex = (name: string) => `url("${assetUrl(`deco/texture/${name}.svg`)}")`

// ---------- raster images ----------
export interface ImageAsset { src: string; thumb: string; w: number; h: number }
const img = (p: string, w: number, h: number): ImageAsset => ({
  src: assetUrl(`img/${p}.webp`),
  thumb: assetUrl(`img/${p}.thumb.webp`),
  w,
  h,
})
export const IMG = {
  avatar: img('profile/avatar', 640, 640),
  hero: img('hero/hero-bedroom', 1376, 768),
  photos: {
    desk: img('photos/desk', 1200, 896),
    cake: img('photos/cake', 747, 1000),
    kitten: img('photos/kitten', 1000, 1000),
    phone: img('photos/phone', 747, 1000),
    ferris: img('photos/ferris', 1200, 896),
    sakura: img('photos/sakura', 747, 1000),
    plush: img('photos/plush', 1000, 1000),
    vanity: img('photos/vanity', 1200, 896),
  },
  covers: {
    starlight: img('covers/starlight', 571, 600),
    butterfly: img('covers/butterfly', 600, 600),
    cherry: img('covers/cherry', 600, 600),
  },
} as const
