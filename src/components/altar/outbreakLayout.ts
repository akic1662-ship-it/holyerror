/**
 * OUTBREAK LAYOUT — deterministic composition data for the 6-stage outbreak
 * ------------------------------------------------------------------
 * All window clones / fragments are *visual-only* replicas (aria-hidden, no
 * ids, no store listeners). Positions come from a seeded PRNG so the
 * choreography is composed and identical on every replay — never random
 * noise. Mobile / calm mode simply receive fewer simultaneous layers.
 */
import { IMG, deco } from '../../core/assets'

export type CloneKind = 'browser' | 'photo' | 'player' | 'guestbook' | 'error' | 'url' | 'sys'
export type CloneTint = 'pink' | 'lilac' | 'xp' | 'duo' | 'holo' | 'void'

export interface CloneSpec {
  key: string
  group: 'trail-a' | 'trail-b' | 'edge' | 'flood'
  kind: CloneKind
  tint: CloneTint
  /** percent of viewport */
  left: number
  top: number
  /** px width (clamped by CSS max-width) */
  w: number
  rot: number
  img: string
  /** edge the clone enters from: offsets in vw/vh units */
  fromX: number
  fromY: number
  z: number
}

export type FragKind = 'win' | 'photo' | 'text' | 'gif' | 'pearl' | 'chain' | 'bow' | 'metal' | 'cd' | 'barbed' | 'charm'

export interface FragSpec {
  key: string
  kind: FragKind
  src?: string
  label?: string
  /** burst destination (vw / vh offsets from viewport centre) */
  bx: number
  by: number
  rot: number
  flipX: number
  flipY: number
  scale: number
  w: number
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PHOTO_POOL = [
  IMG.hero.thumb,
  IMG.photos.desk.thumb,
  IMG.photos.kitten.thumb,
  IMG.photos.phone.thumb,
  IMG.photos.cake.thumb,
  IMG.photos.sakura.thumb,
  IMG.photos.vanity.thumb,
  IMG.photos.plush.thumb,
  IMG.photos.ferris.thumb,
  IMG.avatar.thumb,
  IMG.covers.starlight.thumb,
  IMG.covers.butterfly.thumb,
  IMG.covers.cherry.thumb,
]

export const OUTBREAK_PHOTOS = PHOTO_POOL

const FLOOD_KINDS: CloneKind[] = ['photo', 'player', 'guestbook', 'error', 'browser', 'url', 'photo', 'sys', 'error', 'photo', 'guestbook', 'player']
const TINTS: CloneTint[] = ['pink', 'xp', 'duo', 'lilac', 'holo', 'pink', 'void', 'xp', 'duo', 'holo']

export function buildCloneLayout(opts: { mobile: boolean; calm: boolean }): CloneSpec[] {
  const rnd = mulberry32(0x0e440203)
  const out: CloneSpec[] = []
  const trailN = opts.mobile ? 5 : opts.calm ? 6 : 8
  // TRAIL A — the frozen browser being "dragged" diagonally from bottom-left (ref: recursive window trails)
  for (let i = 0; i < trailN; i++) {
    const k = i / Math.max(1, trailN - 1)
    out.push({
      key: `ta${i}`,
      group: 'trail-a',
      kind: 'browser',
      tint: i % 4 === 3 ? 'xp' : 'pink',
      left: -6 + k * 34,
      top: 58 - k * 44,
      w: 520,
      rot: 0,
      img: PHOTO_POOL[i % 3],
      fromX: 0,
      fromY: 0,
      z: 10 + i,
    })
  }
  // TRAIL B — a second recursive run sweeping in from the top-right edge
  const trailB = opts.mobile ? 4 : opts.calm ? 4 : 6
  for (let i = 0; i < trailB; i++) {
    const k = i / Math.max(1, trailB - 1)
    out.push({
      key: `tb${i}`,
      group: 'trail-b',
      kind: i % 3 === 2 ? 'error' : 'browser',
      tint: i % 2 ? 'lilac' : 'holo',
      left: 74 - k * 30,
      top: -4 + k * 38,
      w: 420,
      rot: 0,
      img: PHOTO_POOL[(i + 3) % PHOTO_POOL.length],
      fromX: 0,
      fromY: 0,
      z: 30 + i,
    })
  }
  // EDGE ENTRIES — varied-size, rotated copies flying in from all four edges
  const edgeN = opts.mobile ? 4 : opts.calm ? 4 : 6
  for (let i = 0; i < edgeN; i++) {
    const side = i % 4
    out.push({
      key: `e${i}`,
      group: 'edge',
      kind: (['photo', 'player', 'guestbook', 'browser'] as CloneKind[])[i % 4],
      tint: TINTS[(i * 3) % TINTS.length],
      left: 6 + rnd() * 70,
      top: 6 + rnd() * 64,
      w: 220 + Math.round(rnd() * 200),
      rot: Math.round((rnd() - 0.5) * 26),
      img: PHOTO_POOL[(i * 5) % PHOTO_POOL.length],
      fromX: side === 0 ? -120 : side === 1 ? 120 : (rnd() - 0.5) * 40,
      fromY: side === 2 ? -110 : side === 3 ? 110 : (rnd() - 0.5) * 30,
      z: 50 + i,
    })
  }
  // FLOOD — WINDOW OVERLOAD: accelerating flood covering the viewport
  const floodN = opts.mobile ? 8 : opts.calm ? 8 : 16
  for (let i = 0; i < floodN; i++) {
    const side = Math.floor(rnd() * 4)
    const big = rnd() > 0.78
    out.push({
      key: `f${i}`,
      group: 'flood',
      kind: FLOOD_KINDS[i % FLOOD_KINDS.length],
      tint: TINTS[(i * 7 + 1) % TINTS.length],
      left: -8 + rnd() * 92,
      top: -8 + rnd() * 88,
      w: big ? 480 + Math.round(rnd() * 160) : 180 + Math.round(rnd() * 240),
      rot: Math.round((rnd() - 0.5) * 34),
      img: PHOTO_POOL[(i * 7 + 2) % PHOTO_POOL.length],
      fromX: side === 0 ? -90 : side === 1 ? 90 : (rnd() - 0.5) * 30,
      fromY: side === 2 ? -90 : side === 3 ? 90 : (rnd() - 0.5) * 30,
      z: 70 + i,
    })
  }
  return out
}

const FRAG_TEXT = ['ERROR', '♡ sign my guestbook', '0x03', 'MY LITTLE PAGE', 'NOT RESPONDING', 'RESTORE?', '~*mimi*~', 'HOLY']

export function buildFragments(opts: { mobile: boolean; calm: boolean }): FragSpec[] {
  const rnd = mulberry32(0x5401e)
  const n = opts.mobile ? 16 : opts.calm ? 18 : 34
  const kinds: FragKind[] = ['win', 'photo', 'text', 'gif', 'pearl', 'photo', 'chain', 'bow', 'win', 'metal', 'text', 'cd', 'gif', 'barbed', 'photo', 'charm']
  const gifs = ['pixel.butterfly', 'pixel.heart-beat', 'pixel.bunny', 'pixel.star', 'pixel.cherry', 'pixel.envelope', 'pixel.cursor']
  const charms = ['ornament.charm-key', 'ornament.charm-lock', 'ornament.holo-star', 'ornament.winged-heart', 'glossy.heart-chrome']
  const out: FragSpec[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length]
    const ang = i * golden
    const rad = 46 + rnd() * 34
    let src: string | undefined
    let label: string | undefined
    let w = 90
    switch (kind) {
      case 'win': w = 180 + rnd() * 110; label = i % 2 ? 'Pinkscape Navigator 6.0' : 'GUESTBOOK.HTM'; src = PHOTO_POOL[i % PHOTO_POOL.length]; break
      case 'photo': w = 110 + rnd() * 90; src = PHOTO_POOL[(i * 3) % PHOTO_POOL.length]; break
      case 'text': w = 0; label = FRAG_TEXT[i % FRAG_TEXT.length]; break
      case 'gif': w = 44 + rnd() * 26; src = deco(gifs[i % gifs.length]).src; break
      case 'pearl': w = 220 + rnd() * 120; src = deco('ornament.pearl-strand').src; break
      case 'chain': w = 260 + rnd() * 120; src = deco('altar.chrome-chain').src; break
      case 'bow': w = 80 + rnd() * 30; src = deco(i % 2 ? 'ornament.ribbon-bow' : 'ornament.ribbon-bow-lilac').src; break
      case 'metal': w = 90 + rnd() * 30; src = deco('intrusion.metal-heart-shard').src; break
      case 'cd': w = 100 + rnd() * 30; src = deco('intrusion.shattered-cd').src; break
      case 'barbed': w = 220; src = deco('assemblage.barbed-chrome').src; break
      case 'charm': w = 60 + rnd() * 20; src = deco(charms[i % charms.length]).src; break
    }
    out.push({
      key: `fr${i}`,
      kind,
      src,
      label,
      bx: Math.cos(ang) * rad,
      by: Math.sin(ang) * rad * 0.72,
      rot: Math.round((rnd() - 0.5) * 540),
      flipX: rnd() > 0.5 ? 180 : 0,
      flipY: rnd() > 0.6 ? 180 : 0,
      scale: 0.7 + rnd() * 0.9,
      w: Math.round(w),
    })
  }
  return out
}

export const SYS_LINES = [
  'http://www.mimi-pearl.y2k.net/index.html?session=0x03 ▒ RESTORE LAST SESSION ▒ ',
  'PINKSCAPE NAVIGATOR 6.0 [NOT RESPONDING] ░ COPYING WINDOW 0x03… 0x04… 0x05… ',
  'C:\\MY DOCUMENTS\\ARCHIVE_2004\\untitled\\.cache ▓ ERROR ERROR ERROR ERROR ',
  'GUESTBOOK.HTM ♡ sign my guestbook ♡ sign my guestbook ♡ sign my guestbook ',
  'starlight diary — Pearl Cassette ►►  00:03 / ∞  ■ STOP ■ STOP ■ STOP ',
]
