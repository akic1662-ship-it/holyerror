/**
 * RITUAL LAYOUT — deterministic composition data for the 7-stage Digital
 * Possession Ritual.
 * ------------------------------------------------------------------
 * Visual-only replicas (aria-hidden, no ids, no listeners). Tight layer
 * budget (~25 windows desktop / ~14 mobile) guarantees silky 60fps.
 */
import { IMG, deco } from '../../core/assets'

export type CloneKind = 'browser' | 'holycard' | 'player' | 'guestbook' | 'error' | 'url' | 'litany'
export type CloneTint = 'pink' | 'lilac' | 'xp' | 'duo' | 'holo' | 'void'

export interface CloneSpec {
  key: string
  group: 'trail-a' | 'trail-b' | 'edge' | 'flood'
  kind: CloneKind
  tint: CloneTint
  left: number
  top: number
  w: number
  rot: number
  img: string
  seal: string
  fromX: number
  fromY: number
  z: number
}

export type FragKind = 'win' | 'holycard' | 'text' | 'gif' | 'pearl' | 'chain' | 'bow' | 'metal' | 'cd' | 'barbed' | 'charm'

export interface FragSpec {
  key: string
  kind: FragKind
  src?: string
  label?: string
  bx: number
  by: number
  rot: number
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

const SEALS = [
  'RELIC_01 // DESK',
  'SAINT MOCHI ♡',
  'WORSHIP MODE',
  'DO NOT INTERRUPT',
  'RELIC RESTORED',
  'THIS PAGE NEVER CLOSED',
  'ERROR IS MY RELIGION',
  'SESSION_0x03',
]

const FLOOD_KINDS: CloneKind[] = ['holycard', 'player', 'guestbook', 'error', 'browser', 'url', 'holycard', 'litany', 'error', 'holycard']
const TINTS: CloneTint[] = ['pink', 'xp', 'duo', 'lilac', 'holo', 'void', 'pink', 'duo', 'holo', 'xp']

export function buildCloneLayout(opts: { mobile: boolean; calm: boolean }): CloneSpec[] {
  const rnd = mulberry32(0x0e440203)
  const out: CloneSpec[] = []
  const trailN = opts.mobile ? 4 : opts.calm ? 5 : 6
  for (let i = 0; i < trailN; i++) {
    const k = i / Math.max(1, trailN - 1)
    out.push({
      key: `ta${i}`,
      group: 'trail-a',
      kind: i % 2 === 0 ? 'browser' : 'holycard',
      tint: i % 3 === 2 ? 'xp' : 'pink',
      left: -4 + k * 34,
      top: 56 - k * 42,
      w: 480,
      rot: 0,
      img: PHOTO_POOL[i % 4],
      seal: SEALS[i % SEALS.length],
      fromX: 0,
      fromY: 0,
      z: 10 + i,
    })
  }
  const trailB = opts.mobile ? 3 : opts.calm ? 4 : 5
  for (let i = 0; i < trailB; i++) {
    const k = i / Math.max(1, trailB - 1)
    out.push({
      key: `tb${i}`,
      group: 'trail-b',
      kind: i % 3 === 2 ? 'error' : 'holycard',
      tint: i % 2 ? 'lilac' : 'holo',
      left: 70 - k * 28,
      top: -2 + k * 36,
      w: 380,
      rot: 0,
      img: PHOTO_POOL[(i + 3) % PHOTO_POOL.length],
      seal: SEALS[(i + 2) % SEALS.length],
      fromX: 0,
      fromY: 0,
      z: 30 + i,
    })
  }
  const edgeN = opts.mobile ? 3 : opts.calm ? 3 : 4
  for (let i = 0; i < edgeN; i++) {
    const side = i % 4
    out.push({
      key: `e${i}`,
      group: 'edge',
      kind: (['holycard', 'player', 'guestbook', 'litany'] as CloneKind[])[i % 4],
      tint: TINTS[(i * 3) % TINTS.length],
      left: 8 + rnd() * 68,
      top: 8 + rnd() * 62,
      w: 240 + Math.round(rnd() * 170),
      rot: Math.round((rnd() - 0.5) * 22),
      img: PHOTO_POOL[(i * 5) % PHOTO_POOL.length],
      seal: SEALS[(i + 4) % SEALS.length],
      fromX: side === 0 ? -110 : side === 1 ? 110 : (rnd() - 0.5) * 30,
      fromY: side === 2 ? -100 : side === 3 ? 100 : (rnd() - 0.5) * 25,
      z: 50 + i,
    })
  }
  const floodN = opts.mobile ? 5 : opts.calm ? 6 : 10
  for (let i = 0; i < floodN; i++) {
    const side = Math.floor(rnd() * 4)
    const big = rnd() > 0.72
    out.push({
      key: `f${i}`,
      group: 'flood',
      kind: FLOOD_KINDS[i % FLOOD_KINDS.length],
      tint: TINTS[(i * 7 + 1) % TINTS.length],
      left: -6 + rnd() * 84,
      top: -6 + rnd() * 82,
      w: big ? 440 + Math.round(rnd() * 120) : 220 + Math.round(rnd() * 200),
      rot: Math.round((rnd() - 0.5) * 30),
      img: PHOTO_POOL[(i * 7 + 2) % PHOTO_POOL.length],
      seal: SEALS[(i * 3) % SEALS.length],
      fromX: side === 0 ? -90 : side === 1 ? 90 : (rnd() - 0.5) * 25,
      fromY: side === 2 ? -90 : side === 3 ? 90 : (rnd() - 0.5) * 25,
      z: 70 + i,
    })
  }
  return out
}

const FRAG_TEXT = [
  'INVOCATION STARTED',
  'WORSHIP MODE',
  'DO NOT INTERRUPT',
  'RELIC RESTORED',
  'ERROR IS MY RELIGION',
  'THIS PAGE NEVER CLOSED',
  '0x03',
  '~*mimi*~',
]

export function buildFragments(opts: { mobile: boolean; calm: boolean }): FragSpec[] {
  const rnd = mulberry32(0x5401e)
  const n = opts.mobile ? 14 : opts.calm ? 16 : 24
  const kinds: FragKind[] = [
    'metal',
    'holycard',
    'cd',
    'gif',
    'pearl',
    'text',
    'chain',
    'bow',
    'win',
    'charm',
    'gif',
    'barbed',
  ]
  const gifs = ['pixel.butterfly', 'pixel.heart-beat', 'pixel.bunny', 'pixel.star', 'pixel.cherry', 'pixel.cursor']
  const charms = ['ornament.winged-heart', 'ornament.charm-key', 'ornament.charm-lock', 'ornament.holo-star', 'glossy.heart-chrome']
  const out: FragSpec[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length]
    const ang = i * golden
    const rad = 32 + rnd() * 34
    let src: string | undefined
    let label: string | undefined
    let w = 96
    switch (kind) {
      case 'win': w = 180 + rnd() * 80; label = i % 2 ? 'RELIC RESTORED' : 'GUESTBOOK.HTM'; src = PHOTO_POOL[i % PHOTO_POOL.length]; break
      case 'holycard': w = 120 + rnd() * 60; label = SEALS[i % SEALS.length]; src = PHOTO_POOL[(i * 3) % PHOTO_POOL.length]; break
      case 'text': w = 0; label = FRAG_TEXT[i % FRAG_TEXT.length]; break
      case 'gif': w = 52 + rnd() * 24; src = deco(gifs[i % gifs.length]).src; break
      case 'pearl': w = 220 + rnd() * 100; src = deco('ornament.pearl-strand').src; break
      case 'chain': w = 240 + rnd() * 100; src = deco('altar.chrome-chain').src; break
      case 'bow': w = 84 + rnd() * 28; src = deco(i % 2 ? 'ornament.ribbon-bow' : 'ornament.ribbon-bow-lilac').src; break
      case 'metal': w = 104 + rnd() * 26; src = deco('altar.sacred-metal-heart').src; break
      case 'cd': w = 108 + rnd() * 28; src = deco('intrusion.shattered-cd').src; break
      case 'barbed': w = 210; src = deco('assemblage.barbed-chrome').src; break
      case 'charm': w = 68 + rnd() * 24; src = deco(charms[i % charms.length]).src; break
    }
    out.push({
      key: `fr${i}`,
      kind,
      src,
      label,
      bx: Math.cos(ang) * rad,
      by: Math.sin(ang) * rad * 0.72,
      rot: Math.round((rnd() - 0.5) * 420),
      scale: 0.78 + rnd() * 0.75,
      w: Math.round(w),
    })
  }
  return out
}

export const SYS_LINES = [
  'INVOCATION STARTED ▒ WORSHIP MODE ▒ DO NOT INTERRUPT ▒ SESSION_0x03 ▒ ',
  'ERROR IS MY RELIGION ░ THIS PAGE NEVER CLOSED ░ RELIC RESTORED ░ ',
  'EVERYTHING SHE LOVED BECAME A RELIC ▓ DIGITAL POSSESSION RITUAL ▓ ',
  'PINKSCAPE NAVIGATOR 6.0 [POSSESSED] ♡ sign my guestbook ♡ sign my guestbook ♡ ',
]
