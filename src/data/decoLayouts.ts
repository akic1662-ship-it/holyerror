/**
 * Per-page floating decorative sticker layouts.
 * Kept in data so positions, sizes, rotations, z-indices and animations can
 * be tuned independently of page templates — and easily animated by later acts.
 */
import type { DecoAnim } from '../components/deco/Deco.vue'

export interface DecoSpec {
  id: string
  a: string
  x?: string | number
  y?: string | number
  r?: string | number
  b?: string | number
  w: number | string
  rot?: number
  s?: number
  z?: number
  anim?: DecoAnim
  dur?: number
  delay?: number
  flip?: boolean
  hideMobile?: boolean
  flat?: boolean
}

export const HOME_DECO: DecoSpec[] = [
  // top corners & header edge overlaps
  { id: 'bow-tl', a: 'ornament.ribbon-bow', x: -12, y: -10, w: 74, rot: -18, z: 25, anim: 'sway', dur: 5.5, hideMobile: true },
  { id: 'bow-tr', a: 'ornament.ribbon-bow-lilac', r: -10, y: -6, w: 68, rot: 16, z: 25, anim: 'sway', dur: 6, delay: 0.8, hideMobile: true },
  { id: 'wing-top', a: 'ornament.winged-heart', x: '22%', y: -18, w: 86, rot: -8, z: 26, anim: 'float', dur: 4.2, hideMobile: true },
  { id: 'spark-top-r', a: 'glitter.sparkle-silver', r: '23%', y: 8, w: 40, rot: 12, z: 24, anim: 'twinkle', dur: 2.3 },
  { id: 'bf-top-r', a: 'glitter.butterfly-lilac', r: '14%', y: 26, w: 54, rot: 18, z: 24, anim: 'flutter', dur: 3.4, hideMobile: true },

  // mid-page overlapping edges between columns
  { id: 'heart-chrome-l', a: 'glossy.heart-chrome', x: '20.5%', y: 265, w: 54, rot: -14, z: 28, anim: 'float', dur: 4.8, delay: 0.4, hideMobile: true },
  { id: 'pix-bf-l', a: 'pixel.butterfly', x: 2, y: 468, w: 34, rot: -10, z: 24, anim: 'flutter', dur: 2.8, hideMobile: true },
  { id: 'star-holo-m', a: 'ornament.holo-star', r: '24%', y: 315, w: 58, rot: 15, z: 27, anim: 'float', dur: 5.2, delay: 1.1, hideMobile: true },
  { id: 'charm-clear-r', a: 'glossy.charm-clear', r: 4, y: 210, w: 46, rot: 6, z: 28, anim: 'pendulum', dur: 3.8, hideMobile: true },
  { id: 'flower-gloss-l', a: 'glossy.flower-glossy', x: -8, y: 600, w: 52, rot: -12, z: 24, anim: 'bob', dur: 3.4, hideMobile: true },
  { id: 'pix-heart-m', a: 'pixel.heart-beat', x: '22%', y: 540, w: 30, z: 26, hideMobile: true },
  { id: 'star-chrome-r', a: 'glossy.star-chrome', r: '22%', y: 580, w: 48, rot: -16, z: 25, anim: 'float', dur: 4.6, delay: 0.7, hideMobile: true },

  // lower collage & footer accents
  { id: 'key-l', a: 'ornament.charm-key', x: '21%', y: 785, w: 32, rot: 22, z: 26, anim: 'pendulum', dur: 4.1, hideMobile: true },
  { id: 'bf-pink-b', a: 'glitter.butterfly-pink', r: '3%', y: 730, w: 52, rot: -16, z: 24, anim: 'flutter', dur: 3.6, delay: 0.6, hideMobile: true },
  { id: 'pearl-b1', a: 'glossy.pearl', x: '48%', b: 92, w: 22, z: 24, anim: 'bob', dur: 2.9, hideMobile: true },
  { id: 'pearl-b2', a: 'glossy.pearl-pink', x: '50%', b: 78, w: 18, z: 24, anim: 'bob', dur: 3.3, delay: 0.5, hideMobile: true },
  { id: 'spark-b-l', a: 'glitter.sparkle-pink', x: '3%', b: 48, w: 34, z: 24, anim: 'twinkle', dur: 2.1, hideMobile: true },
]

export const ABOUT_DECO: DecoSpec[] = [
  { id: 'bow-tl', a: 'ornament.ribbon-bow', x: -6, y: -8, w: 72, rot: -14, z: 25, anim: 'sway', dur: 5.2, hideMobile: true },
  { id: 'wing-tr', a: 'ornament.winged-heart', r: 16, y: -12, w: 88, rot: 10, z: 25, anim: 'float', dur: 4.4, hideMobile: true },
  { id: 'lock-l', a: 'ornament.charm-lock', x: 6, y: 310, w: 42, rot: -12, z: 25, anim: 'pendulum', dur: 4, hideMobile: true },
  { id: 'holo-h', a: 'ornament.holo-heart', r: 8, y: 270, w: 56, rot: 16, z: 25, anim: 'float', dur: 5, hideMobile: true },
  { id: 'bf-m', a: 'glitter.butterfly-pink', r: '30%', y: 490, w: 52, rot: -12, z: 26, anim: 'flutter', dur: 3.5, hideMobile: true },
  { id: 'star-b', a: 'glitter.star-blue', x: 18, b: 36, w: 46, rot: 14, z: 24, anim: 'twinkle', dur: 2.6, hideMobile: true },
]

export const PHOTOS_DECO: DecoSpec[] = [
  { id: 'bow-tr', a: 'ornament.ribbon-bow-lilac', r: 4, y: -10, w: 74, rot: 14, z: 26, anim: 'sway', dur: 5.4, hideMobile: true },
  { id: 'spark-l', a: 'glitter.sparkle-pink', x: 8, y: 12, w: 38, z: 25, anim: 'twinkle', dur: 2.2 },
  { id: 'bf-m', a: 'glitter.butterfly-lilac', x: '46%', y: 320, w: 52, rot: -14, z: 26, anim: 'flutter', dur: 3.4, hideMobile: true },
  { id: 'heart-j', a: 'glossy.heart-jelly', r: 10, y: 420, w: 48, rot: 12, z: 25, anim: 'float', dur: 4.8, hideMobile: true },
  { id: 'flower-b', a: 'glitter.flower-pink', x: 10, b: 48, w: 50, rot: -18, z: 25, anim: 'bob', dur: 3.6, hideMobile: true },
]

export const PLAYLIST_DECO: DecoSpec[] = [
  { id: 'star-tl', a: 'ornament.holo-star', x: -6, y: -6, w: 62, rot: -14, z: 25, anim: 'float', dur: 4.8, hideMobile: true },
  { id: 'bf-tr', a: 'glitter.butterfly-pink', r: 8, y: 12, w: 54, rot: 14, z: 25, anim: 'flutter', dur: 3.3, hideMobile: true },
  { id: 'heart-c', a: 'glossy.heart-chrome', r: 12, y: 340, w: 52, rot: 10, z: 26, anim: 'float', dur: 5, hideMobile: true },
  { id: 'charm-l', a: 'glossy.charm-clear', x: 4, y: 360, w: 46, rot: -8, z: 25, anim: 'pendulum', dur: 3.9, hideMobile: true },
]

export const FAVORITES_DECO: DecoSpec[] = [
  { id: 'wing-tl', a: 'ornament.winged-heart', x: 8, y: -14, w: 86, rot: -10, z: 26, anim: 'float', dur: 4.5, hideMobile: true },
  { id: 'bow-tr', a: 'ornament.ribbon-bow', r: 4, y: -8, w: 72, rot: 18, z: 26, anim: 'sway', dur: 5.2, hideMobile: true },
  { id: 'holo-c', a: 'ornament.holo-circle', x: '52%', y: 260, w: 52, rot: 12, z: 25, anim: 'spin', dur: 22, hideMobile: true },
  { id: 'flower-r', a: 'glossy.flower-glossy', r: 6, y: 460, w: 52, rot: -10, z: 25, anim: 'bob', dur: 3.4, hideMobile: true },
]

export const GUESTBOOK_DECO: DecoSpec[] = [
  { id: 'bow-tl', a: 'ornament.ribbon-bow-lilac', x: -6, y: -8, w: 70, rot: -16, z: 26, anim: 'sway', dur: 5.5, hideMobile: true },
  { id: 'bf-tr', a: 'glitter.butterfly-lilac', r: 12, y: 10, w: 54, rot: 14, z: 26, anim: 'flutter', dur: 3.5, hideMobile: true },
  { id: 'heart-r', a: 'glitter.heart-pink', r: 8, y: 340, w: 50, rot: 12, z: 25, anim: 'float', dur: 4.6, hideMobile: true },
]
