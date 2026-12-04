<script setup lang="ts">
/**
 * ACT 03 — OUTBREAK → DIGITAL SHRINE ASSEMBLAGE
 * ------------------------------------------------------------------
 * MAXIMALIST CYBERFEMININE × Y2K BOOTLEG INTERNET × EXPERIMENTAL ZINE COLLAGE
 * × DREAMCORE × CYBER GRUNGE
 *
 * ONE unified GSAP timeline (~13s) drives the whole outbreak:
 *   01 RECURSIVE_COPY      0.0s  frozen window → recursive trails + edge copies
 *   02 WINDOW_OVERLOAD     2.2s  accelerating flood, squeeze, crop-zoom, system text
 *   03 CHROMATIC_MELTDOWN  4.4s  stepped colour cuts, datamosh blocks, RGB split, inversion
 *   04 PIXEL_APOCALYPSE    6.5s  window silhouettes pixelate, dither swallows page, freeze beat
 *   05 TOTAL_COLLAPSE      8.7s  real fragments burst out, get sucked back, blackout
 *   06 HOLY_REBIRTH       10.6s  every shrine layer flies out of the collapse point into place
 *
 * Interruptible (pause / skip / Esc), replayable, calm mode (reduced motion,
 * no high-frequency full-screen flashing) and mobile layer throttling.
 * After the timeline completes the context is reverted, so the final shrine
 * is pure CSS — fully interactive, parallax + hover restored.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { IMG, deco, tex } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import {
  altar,
  ALTAR_RELICS,
  COLLAPSE_PHASES,
  FIRST_PHASE,
  type CollapsePhase,
  setCollapsePhase,
  enterAltarExplore,
  selectRelic,
  replayCollapse,
  resetAltar,
  isReducedMotion,
  setReducedMotion,
  togglePauseOutbreak,
  skipOutbreak,
} from '../../core/altar'
import { allGuestbook, browser, resetAct01 } from '../../state/browser'
import { resetCorruption } from '../../core/corruption'
import { player, track, toggle as toggleAudio, pause as pauseAudio } from '../../state/player'
import OutbreakLayer from './OutbreakLayer.vue'
import { buildCloneLayout, buildFragments, OUTBREAK_PHOTOS } from './outbreakLayout'
import { OutbreakFx, createFxState } from './outbreakFx'
import { ritualAudio } from './ritualAudio'

const rootEl = ref<HTMLElement | null>(null)
let gsapCtx: gsap.Context | null = null
let tl: gsap.core.Timeline | null = null
let fxR: OutbreakFx | null = null
const fx = createFxState()

const mobile = ref(typeof window !== 'undefined' && window.innerWidth <= 900)
const calm = computed(() => isReducedMotion())
const playing = computed(() => COLLAPSE_PHASES.includes(altar.phase))
const showOutbreak = ref(false)
const isRevealed = computed(() => altar.phase === 'REVEALED' || altar.phase === 'EXPLORING')
const showShrine = computed(
  () => !showOutbreak.value || altar.phase === 'BLACKOUT_MASS' || altar.phase === 'HOLY_REVELATION' || isRevealed.value,
)
const phaseIndex = computed(() => COLLAPSE_PHASES.indexOf(altar.phase))
const activeRelic = computed(() => (altar.selectedRelic ? ALTAR_RELICS[altar.selectedRelic] : null))
const prayers = computed(() => allGuestbook.value.slice(0, 4))
const hitDigits = computed(() => String(browser.hits).padStart(6, '0'))

const clones = computed(() => buildCloneLayout({ mobile: mobile.value, calm: calm.value }))
const frags = computed(() => buildFragments({ mobile: mobile.value, calm: calm.value }))

const chainBg = `url("${deco('altar.chrome-chain').src}")`
const pearlBg = `url("${deco('ornament.pearl-strand').src}")`
const grainBg = `url("${deco('assemblage.xerox-grain').src}")`

const TITLE_CHARS = 'HOLY ERROR'.split('')
const TAG_CHARS = 'ERROR IS MY RELIGION.'.split('')
const PHASE_LABEL: Record<string, string> = {
  LITURGY_BOOT: '01 LITURGY BOOT',
  RECURSIVE_DEVOTION: '02 RECURSIVE DEVOTION',
  SACRED_COLOR_CORRUPTION: '03 SACRED COLOR CORRUPTION',
  ICON_WORSHIP: '04 ICON WORSHIP / PIXEL EXORCISM',
  TOTAL_POSSESSION: '05 TOTAL POSSESSION',
  BLACKOUT_MASS: '06 BLACKOUT MASS',
  HOLY_REVELATION: '07 HOLY REVELATION',
}

// ------------------------------------------------------------------ dither tile (ref: magenta / acid / blue dither)
const ditherTile = ref('')
function makeDitherTile() {
  try {
    const c = document.createElement('canvas')
    const S = 96
    c.width = S
    c.height = S
    const x2 = c.getContext('2d')!
    x2.fillStyle = '#05030a'
    x2.fillRect(0, 0, S, S)
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const v = (Math.sin((x / S) * Math.PI * 4 + Math.sin((y / S) * Math.PI * 2) * 2) + Math.sin((y / S) * Math.PI * 6 + Math.cos((x / S) * Math.PI * 2))) / 2
        const n = (v + 1) / 2
        if (n < B[(y & 3) * 4 + (x & 3)] / 16) continue
        x2.fillStyle = n > 0.78 ? '#1ea0ff' : (x + y) % 2 ? '#ff17c4' : '#a6ff2e'
        x2.fillRect(x, y, 1, 1)
      }
    ditherTile.value = `url("${c.toDataURL()}")`
  } catch {
    ditherTile.value = tex('checker-pink')
  }
}

// ------------------------------------------------------------------ collage strips (ref: vertical strip collage)
const STRIPS = [
  { w: 5.5, src: IMG.photos.sakura.thumb, f: 'hue-rotate(-40deg) saturate(2.4) contrast(1.3)', off: 0, pos: '30% 50%' },
  { w: 3, tex: 'dither', off: -5 },
  { w: 7, src: IMG.photos.ferris.thumb, f: 'hue-rotate(150deg) saturate(2.2) contrast(1.4)', off: 7, pos: '60% 50%' },
  { w: 2.2, tex: 'checker-pink', off: 2 },
  { w: 6, src: IMG.photos.plush.thumb, f: 'invert(1) hue-rotate(180deg) saturate(2.2) contrast(1.2)', off: -8, pos: '50% 30%' },
  { w: 4, tex: 'holo-foil', off: 4 },
  { w: 8, src: IMG.covers.butterfly.thumb, f: 'saturate(2.6) contrast(1.5) hue-rotate(20deg)', off: 3, pos: '50% 50%' },
  { w: 1.8, tex: 'halftone', off: -2 },
  { w: 6.5, src: IMG.photos.cake.thumb, f: 'grayscale(1) contrast(2) sepia(1) saturate(8) hue-rotate(290deg)', off: -3, pos: '50% 60%' },
  { w: 3.4, tex: 'stripes-candy', off: 6 },
  { w: 5.6, src: IMG.covers.cherry.thumb, f: 'hue-rotate(-90deg) saturate(3) contrast(1.2)', off: 5, pos: '40% 50%' },
]
const stripBg = (t?: string) => (t === 'dither' ? ditherTile.value : t ? tex(t) : undefined)

const TRAIL = [7, 6, 5, 4, 3, 2, 1]
const HOLO_STACK = [4, 3, 2, 1, 0]
const wave = (amp: number, len: number, n: number) => {
  let d = `M0 ${amp}`
  for (let i = 0; i < n; i++) d += ` q ${len / 4} ${-amp} ${len / 2} 0 t ${len / 2} 0`
  return d
}
const WAVES = [0, 1, 2, 3, 4].map((i) => ({ d: wave(7, 46, 14), y: i * 16 }))
const SPARKLES = [
  { l: 37, t: 5, s: 26 },
  { l: 63, t: 26, s: 18 },
  { l: 21, t: 66, s: 22 },
  { l: 89, t: 47, s: 30 },
  { l: 47, t: 86, s: 16 },
  { l: 7, t: 38, s: 14 },
]

// ------------------------------------------------------------------ parallax (applied to depth containers only)
const px = ref(0)
const py = ref(0)
function onPointerMove(e: PointerEvent) {
  if (!isRevealed.value || calm.value) return
  px.value = (e.clientX / window.innerWidth - 0.5) * 2
  py.value = (e.clientY / window.innerHeight - 0.5) * 2
}

// ------------------------------------------------------------------ timeline
function killTimeline() {
  tl?.kill()
  tl = null
  if (gsapCtx) {
    gsapCtx.revert()
    gsapCtx = null
  }
}

const numData = (el: Element, key: string) => ((el as HTMLElement).dataset[key] || '').split(',').map(Number)

function snapshotForPixels() {
  if (!rootEl.value || !fxR) return
  const q = gsap.utils.selector(rootEl.value)
  // windows keep their layout while hidden, so geometry is valid even after a seek
  fxR.snapshotWindows([...q('.ob-src'), ...q('.oc-win')])
}

function buildOutbreak(): gsap.core.Timeline {
  gsap.ticker.lagSmoothing(0)
  const root = rootEl.value!
  const q = gsap.utils.selector(root)
  const C = calm.value
  const M = mobile.value
  Object.assign(fx, createFxState(), { calm: C })
  const draw = () => fxR?.render(fx)
  const vw = window.innerWidth / 100
  const vh = window.innerHeight / 100
  const cx = window.innerWidth / 2
  const cy = window.innerHeight / 2

  const src = q('.ob-src')
  const trailA = q('.oc-win.trail-a')
  const trailB = q('.oc-win.trail-b')
  const edge = q('.oc-win.edge')
  const flood = q('.oc-win.flood')
  const allWins = q('.oc-win')
  const icons = q('.sacred-icon')
  const fr = q('.ob-frag')

  // ---- base pose
  gsap.set(q('.ob'), { autoAlpha: 1 })
  gsap.set(q('.ob-void, .ob-desk, .ob-wins, .ob-frags'), { autoAlpha: 1 })
  gsap.set(q('.ob-backlight'), { opacity: 0 })
  gsap.set(allWins, { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: (_i: number, el: Element) => numData(el, 'fx')[2] || 0 })
  gsap.set(q('.ob-sys, .ob-canvas, .ob-wash, .ob-rosary, .ob-icons, .ob-freeze-tag, .ob-black'), { autoAlpha: 0 })
  gsap.set(q('.sl-top, .sl-mid, .ml-1, .ml-2'), { opacity: 0 })
  gsap.set(icons, {
    xPercent: -50,
    yPercent: -50,
    x: (_i: number, el: Element) => numData(el, 'ic')[0] * vw * 1.4,
    y: (_i: number, el: Element) => numData(el, 'ic')[1] * vh * 1.4,
    scale: 0.4,
  })
  gsap.set(fr, { autoAlpha: 0, x: 0, y: 0, xPercent: -50, yPercent: -50, scale: 0.3 })
  gsap.set(q('.rv-lockup'), { autoAlpha: 0 })

  const t = gsap.timeline({
    paused: true,
    defaults: { ease: 'power2.out' },
    onComplete: () => setTimeout(finishOutbreak, 0),
  })
  const P = { LB: 0, RD: 1.8, SC: 4.0, IW: 6.1, TP: 8.5, BM: 10.6, HR: 11.9 }
  const starts: Record<string, number> = {
    LITURGY_BOOT: P.LB,
    RECURSIVE_DEVOTION: P.RD,
    SACRED_COLOR_CORRUPTION: P.SC,
    ICON_WORSHIP: P.IW,
    TOTAL_POSSESSION: P.TP,
    BLACKOUT_MASS: P.BM,
    HOLY_REVELATION: P.HR,
  }
  for (const [name, at] of Object.entries(starts)) {
    t.addLabel(name, at)
    t.call(
      (p: CollapsePhase) => {
        setCollapsePhase(p)
        ritualAudio.onPhase(p)
      },
      [name as CollapsePhase],
      at,
    )
  }

  // ================================================================ 01 LITURGY BOOT (order -> low pulse -> liturgy rewrite)
  t.to(q('.ob-backlight'), { opacity: 0.85, duration: 1.5, ease: 'sine.inOut' }, P.LB)
  t.fromTo(src, { scale: 1 }, { scale: 1.018, duration: 0.65, yoyo: true, repeat: 1, ease: 'sine.inOut' }, P.LB + 0.15)
  t.to(q('.sl-top'), { opacity: 1, duration: 0.3, ease: 'power2.out' }, P.LB + 0.55)
  t.to(q('.sl-mid'), { opacity: 1, duration: 0.3, ease: 'power2.out' }, P.LB + 1.05)

  // ================================================================ 02 RECURSIVE DEVOTION (ritual repetition / holy cards)
  t.from(q('.nest'), { scale: 0.18, autoAlpha: 0, duration: 0.36, stagger: 0.14, ease: 'back.out(1.5)' }, P.RD)
  t.to(src, { scale: 0.84, x: 4 * vw, y: -3 * vh, rotation: -1.5, duration: 1.6, ease: 'power2.inOut' }, P.RD)
  t.fromTo(
    trailA,
    { autoAlpha: 0, scale: 0.86, x: -24, y: 18 },
    { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.25, ease: 'power2.out', stagger: C ? 0.14 : 0.085, immediateRender: false },
    P.RD + 0.15,
  )
  t.fromTo(
    trailB,
    { autoAlpha: 0, scale: 0.88, x: 24, y: -18 },
    { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.25, ease: 'power2.out', stagger: C ? 0.14 : 0.08, immediateRender: false },
    P.RD + 0.75,
  )
  t.fromTo(
    edge,
    {
      autoAlpha: 0,
      x: (_i: number, el: Element) => numData(el, 'fx')[0] * vw,
      y: (_i: number, el: Element) => numData(el, 'fx')[1] * vh,
      rotation: (_i: number, el: Element) => numData(el, 'fx')[2] * 2.5,
    },
    {
      autoAlpha: 1,
      x: 0,
      y: 0,
      rotation: (_i: number, el: Element) => numData(el, 'fx')[2],
      duration: 0.52,
      ease: 'expo.out',
      stagger: 0.12,
      immediateRender: false,
    },
    P.RD + 1.1,
  )

  // ================================================================ 03 SACRED COLOR CORRUPTION
  t.to(q('.ob-canvas'), { autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, P.SC)
  t.set(fx, { mode: 1 }, P.SC)
  t.to(fx, { t: 1, step: C ? 3 : 18, cover: C ? 0.3 : 0.58, duration: 2.0, ease: 'power1.inOut', onUpdate: draw }, P.SC)
  if (C) {
    t.to(q('.ob-wash'), { autoAlpha: 0.28, backgroundColor: '#c084ff', duration: 0.8 }, P.SC)
    t.to(q('.ob-wash'), { backgroundColor: '#ff1787', duration: 0.9 }, P.SC + 1.0)
  } else {
    // Controlled frequency sacred palette (hot pink, acid green, electric blue, dirty silver, black)
    const PAL = ['#ff1787', '#a6ff2e', '#1e7bff', '#c9c7d4', '#07050b', '#ff1787', '#1e7bff']
    gsap.set(q('.ob-wash'), { mixBlendMode: 'hard-light' })
    for (let k = 0; k < PAL.length; k++) {
      t.to(
        q('.ob-wash'),
        { autoAlpha: k === 4 ? 0.22 : 0.62, backgroundColor: PAL[k], duration: 0.22, ease: 'power2.inOut' },
        P.SC + k * 0.28,
      )
    }
    t.to(q('.ob-wins'), { x: 10, y: -6, duration: 0.1, repeat: 7, yoyo: true, ease: 'sine.inOut' }, P.SC + 0.25)
  }
  t.to(q('.ob-wash'), { autoAlpha: 0, duration: 0.22 }, P.IW - 0.15)
  t.to(src, { autoAlpha: 0, duration: 0.28 }, P.IW - 0.1)
  t.to(q('.ob-desk'), { autoAlpha: 0, duration: 0.2 }, P.IW - 0.1)

  // ================================================================ 04 ICON WORSHIP / PIXEL EXORCISM
  t.call(snapshotForPixels, [], P.IW - 0.02)
  t.set(fx, { mode: 2, t: 0, block: 4, eat: 0, tear: 0 }, P.IW)
  t.to(q('.ob-wins'), { autoAlpha: 0, duration: 0.3, ease: 'power2.inOut' }, P.IW + 0.05)
  t.to(fx, { block: M ? 32 : 40, eat: 1, t: 0.55, duration: 1.2, ease: 'power2.in', onUpdate: draw }, P.IW)
  if (!C) t.to(fx, { tear: 0.9, duration: 0.5, ease: 'power1.in', onUpdate: draw }, P.IW + 0.55)
  // Digital Rosary & Deified Sacred Icons procession
  t.to(q('.ob-rosary, .ob-icons'), { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, P.IW + 0.15)
  t.to(
    icons,
    {
      x: (_i: number, el: Element) => numData(el, 'ic')[0] * vw * 0.72,
      y: (_i: number, el: Element) => numData(el, 'ic')[1] * vh * 0.72,
      scale: 1.15,
      rotation: (i: number) => (i % 2 ? 12 : -12),
      duration: 0.9,
      ease: 'expo.out',
      stagger: 0.07,
    },
    P.IW + 0.2,
  )
  // Freeze exorcism beat ("DO NOT INTERRUPT")
  t.set(fx, { frozen: true }, P.IW + 1.25)
  t.to(q('.ob-freeze-tag'), { autoAlpha: 1, duration: 0.12 }, P.IW + 1.25)
  t.to(q('.ob-freeze-tag'), { autoAlpha: 0, duration: 0.12 }, P.IW + 1.62)
  t.set(fx, { frozen: false }, P.IW + 1.68)
  t.to(fx, { block: 84, t: 1, tear: C ? 0 : 0.4, duration: 0.65, ease: 'power3.in', onUpdate: draw }, P.IW + 1.68)

  // ================================================================ 05 TOTAL POSSESSION (fervor -> reverse rewind -> collapse)
  t.to(q('.ob-canvas'), { autoAlpha: 0, duration: 0.3, ease: 'power2.out' }, P.TP)
  t.to(q('.ob-wins'), { autoAlpha: 1, duration: 0.2 }, P.TP)
  t.fromTo(
    flood,
    {
      autoAlpha: 0,
      scale: 0.55,
      x: (_i: number, el: Element) => numData(el, 'fx')[0] * vw,
      y: (_i: number, el: Element) => numData(el, 'fx')[1] * vh,
    },
    {
      autoAlpha: 0.92,
      scale: 1.05,
      x: 0,
      y: 0,
      rotation: (_i: number, el: Element) => numData(el, 'fx')[2],
      duration: 0.45,
      ease: 'expo.out',
      stagger: 0.04,
      immediateRender: false,
    },
    P.TP,
  )
  t.to(q('.ob-wins'), { autoAlpha: 0, scale: 0.85, duration: 0.35, ease: 'power3.in' }, P.TP + 1.0)
  t.to(q('.ob-rosary, .ob-icons'), { autoAlpha: 0, scale: 1.25, duration: 0.45, ease: 'power2.in' }, P.TP + 0.25)
  t.to(q('.ob-sys'), { autoAlpha: 1, duration: 0.25 }, P.TP)
  t.fromTo(q('.sys-row'), { xPercent: (i: number) => (i % 2 ? -45 : 0) }, { xPercent: (i: number) => (i % 2 ? 0 : -45), duration: 2.1, ease: 'none' }, P.TP)
  t.to(
    fr,
    {
      autoAlpha: 1,
      x: (_i: number, el: Element) => numData(el, 'b')[0] * vw,
      y: (_i: number, el: Element) => numData(el, 'b')[1] * vh,
      rotation: (_i: number, el: Element) => numData(el, 'b')[2],
      scale: (_i: number, el: Element) => numData(el, 'b')[3],
      duration: 0.8,
      ease: 'expo.out',
      stagger: { each: C ? 0.02 : 0.014, from: 'center' },
    },
    P.TP + 0.05,
  )
  // Brief reverse flashback snap + vortex suction into altar center
  t.to(fr, { x: (i: number) => (i % 2 ? 18 : -18), y: (i: number) => (i % 3 ? -12 : 12), scale: 0.45, duration: 0.22, ease: 'power2.inOut' }, P.TP + 0.95)
  t.to(fr, { x: 0, y: 0, scale: 0.04, rotation: '+=240', duration: 0.68, ease: 'power4.in', stagger: { each: 0.008, from: 'edges' } }, P.TP + 1.2)
  t.to(q('.ob-sys'), { autoAlpha: 0, duration: 0.25 }, P.BM - 0.1)

  // ================================================================ 06 BLACKOUT MASS
  t.to(q('.ob-black'), { autoAlpha: 1, duration: C ? 0.35 : 0.2, ease: 'power2.in' }, P.BM - 0.12)
  t.set(fr, { autoAlpha: 0 }, P.BM + 0.08)
  t.to(q('.ml-1'), { opacity: 1, duration: 0.28, ease: 'power2.out' }, P.BM + 0.2)
  t.to(q('.ml-2'), { opacity: 1, duration: 0.35, ease: 'power2.out' }, P.BM + 0.52)
  t.to(q('.ml-1, .ml-2'), { opacity: 0, duration: 0.25, ease: 'power2.in' }, P.HR - 0.2)

  // ================================================================ 07 HOLY REVELATION
  t.call(
    () => {
      const shrineEl = rootEl.value?.querySelector('.shrine')
      if (!shrineEl) return
      const sxNodes = q('.sx')
      const offsets = sxNodes.map((el) => {
        const r = el.getBoundingClientRect()
        return { dx: cx - (r.left + r.width / 2), dy: cy - (r.top + r.height / 2) }
      })
      gsap.set(shrineEl, { autoAlpha: 1 })
      gsap.from(sxNodes, {
        x: (i: number) => offsets[i]?.dx ?? 0,
        y: (i: number) => offsets[i]?.dy ?? 0,
        scale: 0.1,
        rotation: (i: number) => `+=${(i % 2 ? 1 : -1) * (C ? 18 : 80 + ((i * 31) % 120))}`,
        autoAlpha: 0,
        duration: C ? 0.85 : 0.72,
        ease: 'expo.out',
        stagger: { each: C ? 0.024 : 0.02 },
      })
    },
    [],
    P.HR + 0.02,
  )
  t.set(q('.ob-void, .ob-frags'), { autoAlpha: 0 }, P.HR + 0.02)
  t.to(q('.ob-black'), { autoAlpha: 0, duration: C ? 0.5 : 0.35, ease: 'power1.out' }, P.HR + 0.05)
  t.set(q('.ob'), { autoAlpha: 0 }, P.HR + 0.55)
  t.set(q('.rv-lockup'), { autoAlpha: 1 }, P.HR + 0.85)
  t.from(
    q('.rv-ch'),
    {
      autoAlpha: 0,
      y: (i: number) => (C ? 20 : (i % 2 ? -1 : 1) * 120),
      rotation: (i: number) => (C ? 0 : i % 2 ? 30 : -24),
      scale: C ? 1 : 2.1,
      duration: 0.5,
      ease: C ? 'power2.out' : 'back.out(1.6)',
      stagger: 0.045,
    },
    P.HR + 0.85,
  )
  t.from(q('.rv-tag i'), { autoAlpha: 0, duration: 0.01, stagger: 0.03 }, P.HR + 1.4)
  t.from(q('.rv-meta'), { autoAlpha: 0, y: 10, duration: 0.3 }, P.HR + 1.85)
  t.to({}, { duration: 0.35 }, P.HR + 2.0)
  return t
}

async function startOutbreak(fromPhase: CollapsePhase = FIRST_PHASE) {
  killTimeline()
  if (!rootEl.value) return
  pauseAudio()
  mobile.value = window.innerWidth <= 900
  showOutbreak.value = true
  await nextTick()
  const canvas = rootEl.value.querySelector<HTMLCanvasElement>('.ob-canvas')
  fxR = canvas ? new OutbreakFx(canvas, OUTBREAK_PHOTOS) : null
  gsapCtx = gsap.context(() => {
    tl = buildOutbreak()
  }, rootEl.value)
  if (!tl) return
  if (fromPhase !== FIRST_PHASE && COLLAPSE_PHASES.includes(fromPhase)) {
    tl.seek(fromPhase, true)
    if (COLLAPSE_PHASES.indexOf(fromPhase) >= COLLAPSE_PHASES.indexOf('ICON_WORSHIP')) snapshotForPixels()
    setCollapsePhase(fromPhase)
  } else {
    setCollapsePhase(FIRST_PHASE)
  }
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
  if (!tl) return
  ritualAudio.start(calm.value)
  if (!altar.paused) tl.play()
}

function finishOutbreak() {
  setCollapsePhase('REVEALED')
  ritualAudio.stop()
  fxR?.clear()
  killTimeline()
  showOutbreak.value = false
  fxR = null
}

function returnToAct01() {
  ritualAudio.stop()
  killTimeline()
  pauseAudio()
  resetAct01()
  resetCorruption()
  resetAltar()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (altar.selectedRelic) selectRelic(null)
    else if (playing.value) skipOutbreak()
  }
}
function onResize() {
  fxR?.resize()
  if (!playing.value) mobile.value = window.innerWidth <= 900
}

onMounted(async () => {
  makeDitherTile()
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
  await nextTick()
  if (!isRevealed.value) startOutbreak(FIRST_PHASE)
})

watch(
  () => altar.replayNonce,
  async () => {
    await nextTick()
    startOutbreak(FIRST_PHASE)
  },
)
watch(
  () => altar.skipNonce,
  () => {
    ritualAudio.stop()
    if (tl) tl.progress(1)
  },
)
watch(
  () => altar.paused,
  (p) => {
    if (!tl) return
    if (p) {
      tl.pause()
      ritualAudio.stop()
    } else {
      ritualAudio.start(calm.value)
      tl.play()
    }
  },
)
watch(calm, () => {
  if (playing.value && tl) startOutbreak(altar.phase)
})

onBeforeUnmount(() => {
  ritualAudio.stop()
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  killTimeline()
})
</script>

<template>
  <div
    ref="rootEl"
    class="zine-scene"
    :class="{ calm, mobile, playing }"
    data-act="ACT_03"
    :data-collapse-phase="altar.phase"
    :data-calm="calm ? '1' : '0'"
    v-bind="layerAttrs('chrome', 'altar.root')"
    @pointermove="onPointerMove"
  >
    <!-- =============================================================
         DIGITAL SHRINE ASSEMBLAGE (mounted at BLACKOUT_MASS behind veil)
         ============================================================= -->
    <div v-if="showShrine" class="shrine">
      <!-- ---------- DEPTH 0: GROUND (hard colour blocks, strips, dither, grid) ---------- -->
      <div class="dp dp0" aria-hidden="true">
        <div class="g-void" />
        <div class="sx g-grid" />
        <div class="g-strips">
          <div
            v-for="(s, i) in STRIPS"
            :key="i"
            class="sx g-strip"
            :style="{ width: s.w + 'vw', top: s.off + 'vh', backgroundImage: stripBg(s.tex) }"
          >
            <img v-if="s.src" :src="s.src" alt="" :style="{ filter: s.f, objectPosition: s.pos }" />
          </div>
        </div>
        <div class="sx g-slab-pink" />
        <div class="sx g-paper" />
        <div class="sx g-dither" :style="{ backgroundImage: ditherTile }" />
        <div class="sx g-blue" />
        <div class="sx g-acid-bar" />
        <svg class="sx g-wave" viewBox="0 0 640 90" preserveAspectRatio="none">
          <path v-for="(w, i) in WAVES" :key="i" :d="w.d" :transform="`translate(0 ${w.y + 4})`" />
        </svg>
        <div class="g-grain" :style="{ backgroundImage: grainBg }" />
        <div class="g-scan" />
      </div>

      <!-- ---------- DEPTH 1: TYPE + BROWSER STRUCTURE ---------- -->
      <div class="dp dp1">
        <div class="sx mega-word mw-holy" aria-hidden="true">HOLY</div>
        <div class="sx mega-word mw-error" aria-hidden="true">ERROR</div>

        <!-- recursive window trail (browser shell → shrine structure) -->
        <button class="sx s-trail" aria-label="Inspect fractured browser chrome" @click="selectRelic('browser_shards')" v-bind="layerAttrs('window', 'altar.trail')">
          <span v-for="k in TRAIL" :key="k" class="tr-frame" :style="{ '--k': k }">
            <i class="tr-bar"><b>• • •</b><b>×</b></i>
          </span>
        </button>

        <div class="sx vert-left hide-m" aria-hidden="true">DIGITAL SHRINE ASSEMBLAGE // ARCHIVE-2004 // SESSION_0x03 // DO NOT LOG OFF</div>
        <div class="sx vert-right hide-m" aria-hidden="true">[01-06] SE04-HOLY-ERR-001 // INTEGRITY:00% // CONDITION:CONSECRATED</div>

        <!-- ERROR IS MY RELIGION. tape -->
        <div class="sx s-religion" aria-hidden="true">
          <div class="rel-track">
            <span v-for="n in 6" :key="n">ERROR IS MY RELIGION. <b>✕</b></span>
          </div>
        </div>
      </div>

      <!-- ---------- DEPTH 2: RELICS ---------- -->
      <div class="dp dp2">
        <!-- core focal relic: pink CRT reliquary -->
        <button
          class="sx relic-crt"
          data-testid="relic-sacred_heart"
          aria-label="Inspect Core Relic — Pink CRT Reliquary"
          @click="selectRelic('offering_desk')"
          v-bind="layerAttrs('image', 'altar.core.crt')"
        >
          <div class="crt-chrome-strip">
            <span>MY LITTLE PAGE — PINKSCAPE 6.0</span>
            <span>_ □ ×</span>
          </div>
          <div class="crt-img-wrap">
            <img :src="IMG.photos.desk.src" alt="Pink translucent CRT computer desk" />
            <div class="crt-scan" aria-hidden="true" />
            <div class="crt-rgb" aria-hidden="true" />
          </div>
          <span class="acid-stamp">CORE RELIC // 001</span>
          <span class="mono-cap">DESK_2004.JPG · 1200×896 · PINNED</span>
        </button>

        <!-- holographic error stack -->
        <button class="sx s-holo" aria-label="Inspect holographic error dialogs" @click="selectRelic('browser_shards')" v-bind="layerAttrs('window', 'altar.holo-errors')">
          <span v-for="k in HOLO_STACK" :key="k" class="ho-dlg" :style="{ '--k': k }">
            <i class="ho-bar"><b /><b /><b /></i>
            <span class="ho-x">✕</span><strong>ERROR</strong>
          </span>
        </button>

        <button
          class="sx z-photo relic-bedroom"
          data-testid="relic-offering_bedroom"
          @click="selectRelic('offering_bedroom')"
          v-bind="layerAttrs('image', 'altar.offering.bedroom')"
        >
          <img :src="IMG.hero.src" alt="Pink canopy bedroom illustration" />
          <span class="raw-tag pink-tag">MY_LITTLE_ROOM.HTM</span>
        </button>

        <button
          class="sx z-photo relic-phone"
          data-testid="relic-offering_phone"
          @click="selectRelic('offering_phone')"
          v-bind="layerAttrs('image', 'altar.offering.phone')"
        >
          <img :src="IMG.photos.phone.src" alt="Rhinestone pink flip phone" />
          <span class="raw-tag blue-tag">200_RHINESTONES // UNREAD</span>
        </button>

        <button
          class="sx z-photo relic-mochi"
          data-testid="relic-offering_mochi"
          @click="selectRelic('offering_mochi')"
          v-bind="layerAttrs('image', 'altar.offering.mochi')"
        >
          <img class="mochi-ghost" :src="IMG.photos.kitten.thumb" alt="" aria-hidden="true" />
          <img class="mochi-main" :src="IMG.photos.kitten.thumb" alt="Mochi white kitten" />
          <span class="tape-strip">MOCHI.JPG ♡</span>
        </button>

        <button class="sx z-photo relic-avatar hide-m" @click="selectRelic('sacred_heart')" v-bind="layerAttrs('image', 'altar.offering.avatar')">
          <img :src="IMG.avatar.thumb" alt="mimi avatar xerox scan" />
          <span class="raw-tag dark-tag">~*PINKPEARL_MIMI*~</span>
        </button>

        <!-- duotone photo windows with stacked outline trails -->
        <button class="sx duo-win dw-1" data-testid="relic-offering_sakura" @click="selectRelic('offering_sakura')" v-bind="layerAttrs('image', 'altar.offering.sakura')">
          <i class="dw-bar"><b>• • •</b><b>×</b></i>
          <img :src="IMG.photos.sakura.thumb" alt="sakura photo, duotone" />
        </button>
        <button class="sx duo-win dw-2 hide-m" data-testid="relic-offering_cake" @click="selectRelic('offering_cake')" v-bind="layerAttrs('image', 'altar.offering.cake')">
          <i class="dw-bar"><b>• • •</b><b>×</b></i>
          <img :src="IMG.photos.cake.thumb" alt="birthday cake photo, duotone" />
        </button>
        <button class="sx duo-win dw-3 hide-m" @click="selectRelic('offering_phone')" v-bind="layerAttrs('image', 'altar.offering.vanity')">
          <i class="dw-bar"><b>• • •</b><b>×</b></i>
          <img :src="IMG.photos.vanity.thumb" alt="vanity mirror photo, duotone" />
        </button>

        <button class="sx z-debris debris-url" @click="selectRelic('browser_shards')" v-bind="layerAttrs('window', 'altar.debris.url')">
          <span class="du-lbl">ADDRESS</span>
          <span class="du-val">http://www.mimi-pearl.y2k.net/index.html?session=0x03</span>
          <span class="du-go">GO</span>
        </button>

        <button class="sx z-debris debris-tabs hide-m" @click="selectRelic('browser_shards')" v-bind="layerAttrs('window', 'altar.debris.tabs')">
          <span class="dt-tab on">MY LITTLE PAGE ×</span>
          <span class="dt-tab">ARCHIVE (1) ×</span>
          <span class="dt-tab">ARCHIVE (2) ×</span>
          <span class="dt-tab">FAVORITES (12) ×</span>
        </button>

        <button class="sx z-debris debris-hardware" @click="selectRelic('floating_cd')" v-bind="layerAttrs('widget', 'altar.debris.hardware')">
          <div class="hw-counter">
            <small>VISITOR_LOG</small>
            <strong>{{ hitDigits }}</strong>
          </div>
          <div class="hw-lcd">
            <span>♪ {{ track.title }} — {{ track.artist }}</span>
            <em>{{ player.playing ? 'PLAYING ECHO' : 'CLICK TO PLAY' }}</em>
          </div>
        </button>

        <button
          class="sx z-photo relic-cd"
          data-testid="relic-floating_cd"
          aria-label="Inspect Floating CD Offering"
          @click="selectRelic('floating_cd')"
          v-bind="layerAttrs('widget', 'altar.offering.cd', { asset: 'intrusion.shattered-cd' })"
        >
          <div class="cd-wrap" :class="{ spin: player.playing }">
            <img class="cd-disc" :src="deco('intrusion.shattered-cd').src" alt="" />
            <img class="cd-art" :src="track.cover.thumb" alt="" />
          </div>
          <span class="raw-tag pink-tag">CD-R // 2004</span>
        </button>

        <button class="sx relic-prayer-1" data-testid="relic-private_prayers" @click="selectRelic('private_prayers')" v-bind="layerAttrs('text', 'altar.prayer.1')">
          <div class="rp-code">[PRAYER_01 // {{ prayers[0]?.name }}]</div>
          <p>“{{ prayers[0]?.message }}”</p>
        </button>
        <button class="sx relic-prayer-2 hide-m" @click="selectRelic('private_prayers')" v-bind="layerAttrs('text', 'altar.prayer.2')">
          <div class="rp-code">[PRAYER_02 // {{ prayers[1]?.name }}]</div>
          <p>“{{ prayers[1]?.message }}”</p>
        </button>
      </div>

      <!-- ---------- DEPTH 3: MATERIAL DECO WEAVING OVER EVERYTHING ---------- -->
      <div class="dp dp3">
        <div class="sx chain-diag-1" :style="{ backgroundImage: chainBg }" aria-hidden="true" />
        <div class="sx chain-diag-2 hide-m" :style="{ backgroundImage: chainBg }" aria-hidden="true" />
        <div class="sx pearl-slash hide-m" :style="{ backgroundImage: pearlBg }" aria-hidden="true" />

        <button
          class="sx relic-heart-shard"
          aria-label="Inspect Metal Heart Shard"
          @click="selectRelic('sacred_heart')"
          v-bind="layerAttrs('deco', 'altar.heart-shard', { asset: 'intrusion.metal-heart-shard' })"
        >
          <img :src="deco('intrusion.metal-heart-shard').src" alt="" />
        </button>
        <button
          class="sx relic-specimen"
          data-testid="relic-butterfly_specimen"
          aria-label="Inspect Butterfly Specimen"
          @click="selectRelic('butterfly_specimen')"
          v-bind="layerAttrs('deco', 'altar.specimen', { asset: 'intrusion.butterfly-specimen' })"
        >
          <img :src="deco('intrusion.butterfly-specimen').src" alt="" />
        </button>

        <img class="sx deco gif-ghost-1" :src="deco('pixel.butterfly').src" alt="" aria-hidden="true" />
        <img class="sx deco gif-ghost-2" :src="deco('pixel.heart-beat').src" alt="" aria-hidden="true" />
        <img class="sx deco gif-ghost-3 hide-m" :src="deco('pixel.cursor').src" alt="" aria-hidden="true" />
        <img class="sx deco bow-cutout" :src="deco('ornament.ribbon-bow').src" alt="" aria-hidden="true" />
        <img class="sx deco zine-globe hide-m" :src="deco('assemblage.wireframe-globe').src" alt="" aria-hidden="true" />
        <img class="sx deco zine-barcode" :src="deco('assemblage.barcode-relic').src" alt="" aria-hidden="true" />
        <img class="sx deco zine-barbed hide-m" :src="deco('assemblage.barbed-chrome').src" alt="" aria-hidden="true" />
        <img class="sx deco zine-sigil" :src="deco('assemblage.cyber-sigil').src" alt="" aria-hidden="true" />
        <img class="sx deco charm-key hide-m" :src="deco('ornament.charm-key').src" alt="" aria-hidden="true" />
        <svg
          v-for="(s, i) in SPARKLES"
          :key="'sp' + i"
          class="sx deco sparkle"
          :class="{ 'hide-m': i > 2 }"
          viewBox="0 0 20 20"
          :style="{ left: s.l + '%', top: s.t + '%', width: s.s + 'px' }"
          aria-hidden="true"
        >
          <path d="M10 0 L11.6 8.4 L20 10 L11.6 11.6 L10 20 L8.4 11.6 L0 10 L8.4 8.4 Z" />
        </svg>

        <div class="sx sys-block hide-m" aria-hidden="true">
          <div>[01-06] E [3V3R51NC3]</div>
          <div>SE04-ARCHIVE-2004</div>
          <div>INTEGRITY // 00%</div>
          <div class="sys-green">CONDITION: CONSECRATED</div>
          <div class="sys-pink">HTML_RELICS: MOUNTED</div>
        </div>
        <div class="sx front-slash" aria-hidden="true">NO. 001 // BOOTLEG RELIC</div>
      </div>
    </div>

    <!-- =============================================================
         FINAL REVEAL LOCKUP: HOLY ERROR / ERROR IS MY RELIGION.
         ============================================================= -->
    <div v-show="altar.phase === 'HOLY_REVELATION' || altar.phase === 'REVEALED'" class="rv-lockup" data-testid="altar-reveal-overlay">
      <div class="rv-meta rv-top"><span>RELIC RESTORED // THIS PAGE NEVER CLOSED · 2004</span><span class="rv-code">0x03</span></div>
      <h1 class="rv-title" aria-label="HOLY ERROR">
        <span v-for="(ch, i) in TITLE_CHARS" :key="i" class="rv-ch" :class="{ sp: ch === ' ' }">{{ ch === ' ' ? '\u00a0' : ch }}</span>
      </h1>
      <p class="rv-tag" aria-label="ERROR IS MY RELIGION.">
        <i v-for="(ch, i) in TAG_CHARS" :key="i">{{ ch === ' ' ? '\u00a0' : ch }}</i>
      </p>
      <div v-if="altar.phase === 'REVEALED'" class="rv-actions">
        <button class="z-btn hot" data-testid="enter-the-altar" @click="enterAltarExplore">ENTER THE ALTAR →</button>
        <button class="z-btn ghost" data-testid="replay-collapse" @click="replayCollapse">↻ REPLAY RITUAL</button>
        <button class="z-btn ghost" data-testid="calm-toggle" :aria-pressed="calm" @click="setReducedMotion(!calm)">
          {{ calm ? '◐ CALM MODE: ON' : '◑ CALM MODE: OFF' }}
        </button>
        <button class="z-btn ghost" data-testid="return-act01-reveal" @click="returnToAct01">← ACT 01</button>
      </div>
    </div>

    <!-- =============================================================
         RITUAL STAGE (visual-only replicas) + HUD
         ============================================================= -->
    <OutbreakLayer v-if="showOutbreak" :clones="clones" :frags="frags" :calm="calm" />

    <div v-if="playing" class="ob-hud" data-testid="collapse-phase-indicator">
      <div class="hud-phase">
        <span class="hud-dot" />
        <span class="hud-label">RITUAL // {{ PHASE_LABEL[altar.phase] || altar.phase }}</span>
      </div>
      <div class="hud-segs" aria-hidden="true">
        <i v-for="(p, i) in COLLAPSE_PHASES" :key="p" :class="{ done: i < phaseIndex, on: i === phaseIndex }" />
      </div>
      <div class="hud-btns">
        <button class="z-btn ghost sm" data-testid="outbreak-pause" @click="togglePauseOutbreak">{{ altar.paused ? '► RESUME' : '❚❚ PAUSE' }}</button>
        <button class="z-btn ghost sm" data-testid="outbreak-skip" @click="skipOutbreak">SKIP ⇥</button>
        <button class="z-btn ghost sm" data-testid="calm-toggle-hud" :aria-pressed="calm" @click="setReducedMotion(!calm)">
          {{ calm ? 'CALM: ON' : 'CALM: OFF' }}
        </button>
      </div>
    </div>

    <!-- explore bar -->
    <header v-if="altar.phase === 'EXPLORING'" class="explore-bar" data-testid="altar-explore-bar">
      <div class="eb-left">
        <strong>HOLY ERROR</strong>
        <span class="hide-m">ERROR IS MY RELIGION. // NO. 001 DIGITAL SHRINE ASSEMBLAGE</span>
      </div>
      <div class="eb-hint hide-m">[CLICK ANY RELIC / PHOTO / DEBRIS TO INSPECT]</div>
      <div class="eb-btns">
        <button class="z-btn ghost sm" data-testid="calm-toggle-bar" :aria-pressed="calm" @click="setReducedMotion(!calm)">{{ calm ? 'CALM ✓' : 'CALM' }}</button>
        <button class="z-btn ghost sm" data-testid="replay-collapse-bar" @click="replayCollapse">↻ REPLAY</button>
        <button class="z-btn hot sm" data-testid="return-act01" @click="returnToAct01">← ACT 01</button>
      </div>
    </header>

    <!-- relic dossier -->
    <div v-if="activeRelic" class="relic-modal-bg" data-testid="relic-inspector" @click.self="selectRelic(null)">
      <section class="relic-modal">
        <header class="rm-bar">
          <span>RELIC_DOSSIER // {{ activeRelic.name }}</span>
          <button aria-label="close relic" @click="selectRelic(null)">✕</button>
        </header>
        <div class="rm-body">
          <div class="rm-inherit">
            <div><small>ACT 01/02 ORIGIN</small><strong>{{ activeRelic.originLabel }}</strong></div>
            <span class="rm-arrow">→</span>
            <div><small>ASSEMBLAGE FORM</small><strong>{{ activeRelic.relicLabel }}</strong></div>
          </div>
          <p class="rm-quote">“{{ activeRelic.inscription }}”</p>
          <div v-if="activeRelic.id === 'private_prayers'" class="rm-prayers">
            <div v-for="g in prayers" :key="g.id" class="rm-p-item">
              <strong>{{ g.name }}</strong>
              <span>{{ g.message }}</span>
            </div>
          </div>
          <div v-if="activeRelic.canPlayAudio" class="rm-audio">
            <button class="z-btn hot sm" @click="toggleAudio">
              {{ player.playing ? '❚❚ PAUSE MUSIC-BOX ECHO' : '► PLAY MUSIC-BOX ECHO ♪' }}
            </button>
            <small>{{ track.title }} — {{ track.artist }}</small>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.zine-scene {
  --void: #07050b;
  --silver: #c9c7d4;
  --hotpink: #ff1787;
  --lilac: #c084ff;
  --paper: #f2ede4;
  --eblue: #1e7bff;
  --agreen: #a6ff2e;
  --dred: #8a0d32;
  --f-cond: 'Anton', Impact, sans-serif;
  --f-mono: 'IBM Plex Mono', monospace;
  position: relative;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
  background: var(--void);
  color: var(--paper);
  user-select: none;
}
button { font: inherit; color: inherit; cursor: pointer; }
.shrine { position: absolute; inset: 0; }
.zine-scene.playing .shrine * { animation-play-state: paused !important; }

/* depth containers (parallax lives here so GSAP never fights CSS transforms) */
.dp { position: absolute; inset: 0; pointer-events: none; transition: transform 0.3s ease-out; }
.dp > * { pointer-events: auto; }
.dp0 > *, .dp0 .g-strips > * { pointer-events: none; }
.dp1 { transform: translate(calc(var(--px, 0) * -8px), calc(var(--py, 0) * -6px)); }
.dp2 { transform: translate(calc(var(--px, 0) * 5px), calc(var(--py, 0) * 4px)); }
.dp3 { transform: translate(calc(var(--px, 0) * 13px), calc(var(--py, 0) * 9px)); }
.zine-scene { --px: v-bind(px); --py: v-bind(py); }

/* ============================ GROUND ============================ */
.g-void { position: absolute; inset: 0; background: var(--void); }
.g-grid {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -2%;
  height: 46vh;
  background-image:
    repeating-linear-gradient(90deg, rgba(192, 132, 255, 0.55) 0 1px, transparent 1px 64px),
    repeating-linear-gradient(0deg, rgba(192, 132, 255, 0.55) 0 1px, transparent 1px 44px);
  transform: perspective(520px) rotateX(64deg);
  transform-origin: 50% 100%;
}
.g-strips { position: absolute; left: 47vw; top: 0; bottom: 0; right: 0; display: flex; overflow: hidden; }
.g-strip {
  position: relative;
  flex: none;
  height: 112vh;
  overflow: hidden;
  background-size: 64px 64px;
  border-right: 2px solid var(--void);
  clip-path: polygon(0 2%, 30% 0, 70% 3%, 100% 1%, 100% 97%, 64% 100%, 22% 96%, 0 99%);
}
.g-strip img { width: 100%; height: 100%; object-fit: cover; }
.g-strips::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(7, 5, 11, 0.42);
}
.g-slab-pink {
  position: absolute;
  left: 0;
  top: 0;
  width: 47vw;
  height: 34vh;
  background: var(--hotpink);
  clip-path: polygon(0 0, 100% 0, 97% 62%, 100% 100%, 0 94%);
}
.g-paper {
  position: absolute;
  left: -2%;
  top: 30%;
  width: 30vw;
  height: 46vh;
  background: var(--paper);
  clip-path: polygon(0 4%, 92% 0, 96% 24%, 88% 49%, 98% 78%, 82% 100%, 0 96%);
  rotate: -3deg;
}
.g-dither {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 46vw;
  height: 21vh;
  background-size: 192px 192px;
  image-rendering: pixelated;
  clip-path: polygon(0 18%, 22% 10%, 23% 0, 61% 4%, 62% 14%, 100% 22%, 100% 100%, 0 100%);
}
.g-blue { position: absolute; left: 60%; top: 74%; width: 11vw; height: 8vh; background: var(--eblue); }
.g-acid-bar { position: absolute; left: 36%; top: 15.5%; width: 34vw; height: 9px; background: var(--agreen); rotate: -2deg; }
.g-wave { position: absolute; left: 33%; top: 1.5%; width: 44vw; height: 11vh; overflow: visible; }
.g-wave path { fill: none; stroke: #fff; stroke-width: 1.6; opacity: 0.85; }
.g-grain { position: absolute; inset: 0; background-size: 180px 180px; opacity: 0.6; mix-blend-mode: screen; }
.g-scan { position: absolute; inset: 0; background: repeating-linear-gradient(180deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 4px); }

/* ============================ TYPE + STRUCTURE ============================ */
.mega-word {
  position: absolute;
  font-family: var(--f-cond);
  font-size: clamp(120px, 22vw, 320px);
  line-height: 0.82;
  letter-spacing: -0.02em;
  white-space: nowrap;
  pointer-events: none !important;
}
.mw-holy { left: -1%; top: -2.5%; color: var(--void); text-shadow: 5px 5px 0 #fff, 9px 9px 0 var(--eblue); }
.mw-error { right: -2%; bottom: 3%; color: transparent; -webkit-text-stroke: 3px var(--silver); opacity: 0.8; }

.s-trail {
  position: absolute;
  left: 24%;
  top: 19%;
  width: min(460px, 40vw);
  aspect-ratio: 460 / 400;
  padding: 0;
  border: none;
  background: none;
}
.tr-frame {
  position: absolute;
  inset: 0;
  translate: calc(var(--k) * -22px) calc(var(--k) * 27px);
  border: 2px solid var(--hotpink);
  background: var(--void);
  box-shadow: 0 0 0 1px #fff;
}
.tr-bar {
  display: flex;
  justify-content: space-between;
  padding: 2px 6px;
  border-bottom: 2px solid var(--hotpink);
  background: #fff;
  color: var(--hotpink);
  font: 700 10px var(--f-mono);
  font-style: normal;
}
.s-trail:hover .tr-frame { border-color: var(--agreen); }

.vert-left,
.vert-right {
  position: absolute;
  font: 700 9.5px var(--f-mono);
  letter-spacing: 0.16em;
  writing-mode: vertical-rl;
  pointer-events: none !important;
}
.vert-left { left: 8px; top: 36%; color: var(--void); background: var(--agreen); padding: 10px 3px; }
.vert-right { right: 8px; bottom: 10%; color: var(--silver); opacity: 0.85; }

.s-religion {
  position: absolute;
  left: 28%;
  right: -6%;
  top: 74.5%;
  height: 40px;
  overflow: hidden;
  background: var(--agreen);
  border-top: 2px solid var(--void);
  border-bottom: 2px solid var(--void);
  rotate: -6deg;
  pointer-events: none !important;
}
.rel-track { display: flex; width: max-content; animation: marquee 16s linear infinite; }
.rel-track span { font: 400 26px/40px var(--f-cond); color: var(--void); letter-spacing: 0.05em; padding-right: 18px; white-space: nowrap; }
.rel-track b { color: var(--hotpink); }
.calm .rel-track { animation: none; }
@keyframes marquee { to { transform: translateX(-50%); } }

/* ============================ RELICS ============================ */
.relic-crt {
  position: absolute;
  left: 24%;
  top: 19%;
  width: min(460px, 40vw);
  padding: 0;
  background: var(--void);
  border: 2.5px solid var(--paper);
  box-shadow: 12px 12px 0 var(--hotpink), -6px -6px 0 rgba(192, 132, 255, 0.65);
  rotate: -2.4deg;
  text-align: left;
  transition: box-shadow 0.2s;
}
.relic-crt:hover { box-shadow: 16px 16px 0 var(--agreen), -6px -6px 0 var(--hotpink); }
.crt-chrome-strip {
  display: flex;
  justify-content: space-between;
  padding: 5px 9px;
  background: linear-gradient(90deg, var(--hotpink), #b8296f 65%, var(--void));
  color: #fff;
  font: 700 9.5px var(--f-mono);
  letter-spacing: 0.06em;
}
.crt-img-wrap { position: relative; overflow: hidden; aspect-ratio: 4 / 3; }
.crt-img-wrap img { width: 100%; height: 100%; object-fit: cover; filter: contrast(1.18) saturate(1.15); }
.crt-scan { position: absolute; inset: 0; background: repeating-linear-gradient(180deg, rgba(255, 23, 135, 0.08) 0 2px, transparent 2px 6px); }
.crt-rgb {
  position: absolute;
  left: 0;
  right: 0;
  top: 58%;
  height: 7%;
  background: linear-gradient(90deg, rgba(255, 23, 135, 0.55), rgba(30, 123, 255, 0.5) 40%, rgba(166, 255, 46, 0.5));
  mix-blend-mode: hard-light;
  animation: tearline 4.5s steps(1) infinite;
}
.calm .crt-rgb { animation: none; opacity: 0.5; }
@keyframes tearline {
  0%, 100% { top: 58%; transform: translateX(0); }
  30% { top: 22%; transform: translateX(-6%); }
  31% { top: 70%; transform: translateX(4%); }
  64% { top: 40%; transform: translateX(0); }
}
.acid-stamp {
  position: absolute;
  left: -14px;
  top: 32px;
  padding: 3px 10px;
  background: var(--agreen);
  color: var(--void);
  font: 700 10px var(--f-mono);
  letter-spacing: 0.08em;
  transform: rotate(-6deg);
  border: 1.5px solid var(--void);
}
.mono-cap { display: block; padding: 5px 8px; background: var(--void); color: var(--silver); font: 700 9px var(--f-mono); letter-spacing: 0.08em; }

/* holographic error stack */
.s-holo {
  position: absolute;
  left: 58.5%;
  top: 50%;
  width: min(270px, 22vw);
  aspect-ratio: 270 / 120;
  padding: 0;
  border: none;
  background: none;
  rotate: 5deg;
}
.ho-dlg {
  position: absolute;
  inset: 0;
  translate: calc(var(--k) * -16px) calc(var(--k) * -14px);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 26px 14px 10px;
  background: linear-gradient(115deg, #ffd1f0, #d4f3ff 22%, #fff6c8 40%, #e6d0ff 58%, #c7fbe9 78%, #ffc9e9);
  border: 2px solid #fff;
  box-shadow: 0 0 0 1.5px #6d4aa8, 6px 8px 0 rgba(0, 0, 0, 0.45);
}
.ho-bar { position: absolute; left: 0; right: 0; top: 0; height: 18px; display: flex; justify-content: flex-end; gap: 3px; padding: 3px 4px; background: linear-gradient(90deg, #e9c8ff, #b8e9ff, #ffd8f1); }
.ho-bar b { width: 12px; height: 12px; background: #fff; border: 1px solid #b48cff; }
.ho-x {
  width: 40px;
  height: 40px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #e9a6ff 60%, #b06cf0);
  color: #fff;
  font: 900 22px var(--f-mono);
}
.ho-dlg strong { font: 400 34px/1 var(--f-cond); color: #f7d76a; letter-spacing: 0.06em; text-shadow: 2px 2px 0 #a8730f; }
.s-holo:hover .ho-dlg { box-shadow: 0 0 0 1.5px var(--agreen), 6px 8px 0 rgba(0, 0, 0, 0.45); }

.z-photo { position: absolute; padding: 0; border: none; background: transparent; text-align: left; transition: filter 0.2s; }
.z-photo:hover { z-index: 40 !important; filter: contrast(1.12) brightness(1.08) drop-shadow(0 0 0 var(--agreen)); }
.raw-tag { position: absolute; padding: 2px 7px; font: 700 9px var(--f-mono); letter-spacing: 0.07em; white-space: nowrap; }
.pink-tag { background: var(--hotpink); color: #fff; bottom: -8px; left: -6px; }
.blue-tag { background: var(--eblue); color: #fff; top: 10px; left: -14px; transform: rotate(4deg); }
.dark-tag { background: var(--void); color: var(--agreen); bottom: 4px; right: -8px; border: 1px solid var(--agreen); }

.relic-bedroom { right: 6%; top: 6%; width: min(300px, 23vw); z-index: 4; rotate: 3.2deg; }
.relic-bedroom img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  clip-path: polygon(2% 0, 100% 3%, 97% 95%, 82% 100%, 0 97%, 3% 48%);
  filter: contrast(1.12) saturate(1.2);
}
.relic-phone { right: 4%; bottom: 8%; width: min(220px, 17vw); z-index: 9; rotate: -9.5deg; }
.relic-phone img { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; clip-path: polygon(0 4%, 94% 0, 100% 88%, 86% 100%, 4% 94%); border: 2px solid var(--paper); filter: contrast(1.22); }
.relic-mochi { left: 5%; top: 16%; width: min(170px, 13vw); z-index: 7; rotate: -6.5deg; }
.mochi-ghost { position: absolute; inset: 0; width: 100%; aspect-ratio: 1; object-fit: cover; transform: translate(9px, 9px); filter: grayscale(1) contrast(2.2) opacity(0.55); pointer-events: none; }
.mochi-main { position: relative; width: 100%; aspect-ratio: 1; object-fit: cover; border: 2px solid var(--void); filter: contrast(1.15); }
.tape-strip { position: absolute; top: -10px; left: 16%; padding: 2px 10px; background: rgba(255, 23, 135, 0.9); color: #fff; font: 700 8.5px var(--f-mono); transform: rotate(3deg); }
.relic-avatar { left: 8.5%; top: 47%; width: 150px; z-index: 8; rotate: 5.5deg; }
.relic-avatar img { width: 100%; aspect-ratio: 1; object-fit: cover; clip-path: polygon(5% 0, 100% 2%, 95% 100%, 0 94%); filter: contrast(1.35) saturate(1.45) hue-rotate(-8deg); border: 2px solid var(--hotpink); }

/* duotone windows with stacked outline trails (box-shadow stack) */
.duo-win {
  position: absolute;
  width: 150px;
  padding: 0;
  background: var(--hotpink);
  border: 2px solid #fff;
  text-align: left;
  box-shadow:
    -7px 7px 0 -2px var(--hotpink), -7px 7px 0 0 #fff,
    -14px 14px 0 -2px var(--hotpink), -14px 14px 0 0 #fff,
    -21px 21px 0 -2px var(--hotpink), -21px 21px 0 0 #fff,
    -28px 28px 0 -2px var(--hotpink), -28px 28px 0 0 #fff;
  transition: filter 0.2s;
}
.duo-win:hover { filter: brightness(1.1); z-index: 40; }
.dw-bar { display: flex; justify-content: space-between; padding: 2px 6px; background: #fff; color: var(--hotpink); font: 700 10px var(--f-mono); font-style: normal; }
.duo-win img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; filter: grayscale(1) contrast(1.5) brightness(1.1); mix-blend-mode: screen; }
.dw-1 { left: 31%; top: 66%; z-index: 6; rotate: -2deg; }
.dw-2 { left: 42.5%; top: 71%; z-index: 7; width: 136px; rotate: 1.5deg; }
.dw-3 { left: 21%; top: 75%; z-index: 5; width: 128px; rotate: -4deg; }

/* shattered CD */
.relic-cd { left: 53%; top: 55%; width: 128px; z-index: 12; }
.cd-wrap { position: relative; width: 120px; height: 120px; filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.8)); }
.cd-wrap.spin { animation: spin 5s linear infinite; }
.cd-disc { width: 100%; height: 100%; }
.cd-art { position: absolute; inset: 33px; width: 54px; height: 54px; border-radius: 50%; object-fit: cover; border: 2px solid var(--paper); }
@keyframes spin { to { transform: rotate(360deg); } }

/* browser debris */
.z-debris { position: absolute; z-index: 11; text-align: left; }
.debris-url {
  left: 15%;
  top: 7.5%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: var(--paper);
  color: var(--void);
  border: 2px solid var(--void);
  box-shadow: 5px 5px 0 var(--eblue);
  font: 700 10px var(--f-mono);
  rotate: -4.2deg;
  max-width: 82vw;
}
.du-lbl { color: var(--hotpink); }
.du-val { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.du-go { padding: 1px 6px; background: var(--hotpink); color: #fff; }
.debris-tabs { right: 2.5%; top: 37%; display: flex; flex-direction: column; gap: 4px; background: none; border: none; padding: 0; rotate: 7deg; }
.dt-tab { padding: 4px 10px; background: var(--void); color: var(--silver); border: 1.5px solid var(--silver); font: 700 9px var(--f-mono); box-shadow: 4px 4px 0 var(--hotpink); }
.dt-tab.on { background: var(--hotpink); color: #fff; border-color: var(--paper); }
.debris-hardware {
  left: 2.5%;
  bottom: 5%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
  background: var(--void);
  border: 2px solid var(--silver);
  box-shadow: 6px 6px 0 var(--lilac);
  rotate: -3deg;
  width: 236px;
}
.hw-counter { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px dashed var(--silver); padding-bottom: 4px; }
.hw-counter small { font: 700 8.5px var(--f-mono); color: var(--silver); }
.hw-counter strong { font: 400 24px/1 var(--f-term); color: var(--hotpink); letter-spacing: 0.14em; }
.hw-lcd { display: flex; flex-direction: column; gap: 2px; font: 700 9.5px var(--f-mono); color: var(--agreen); }
.hw-lcd em { font-style: normal; font-size: 8.5px; color: var(--lilac); }

.relic-prayer-1,
.relic-prayer-2 { position: absolute; z-index: 13; width: 240px; padding: 8px 10px; border: 1.5px solid var(--void); text-align: left; }
.relic-prayer-1 { left: 57%; top: 27%; background: var(--paper); color: var(--void); box-shadow: 6px 6px 0 var(--void); rotate: -2.8deg; }
.relic-prayer-2 { left: 13%; top: 64%; background: var(--void); color: var(--paper); border-color: var(--hotpink); box-shadow: -5px 5px 0 var(--dred); rotate: 3.4deg; }
.rp-code { font: 700 8.5px var(--f-mono); color: var(--hotpink); margin-bottom: 3px; }
.relic-prayer-1 p,
.relic-prayer-2 p { margin: 0; font: 600 11px/1.35 var(--f-mono); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

/* ============================ DECO ============================ */
.deco,
.chain-diag-1,
.chain-diag-2,
.pearl-slash,
.sys-block,
.front-slash { position: absolute; pointer-events: none !important; }
.chain-diag-1 {
  left: -6%;
  top: 40%;
  width: 66vw;
  height: 26px;
  background-repeat: repeat-x;
  rotate: -18deg;
  filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.85)) contrast(1.25);
}
.chain-diag-2 { right: -8%; bottom: 30%; width: 50vw; height: 26px; background-repeat: repeat-x; rotate: 22deg; filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.85)); }
.pearl-slash { left: 20%; top: 14%; width: 33vw; height: 18px; background-repeat: repeat-x; rotate: 11deg; }
.relic-heart-shard {
  position: absolute;
  background: none;
  border: none;
  padding: 0;
  left: 50%;
  top: 11%;
  width: 92px;
  rotate: 14deg;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.85));
  animation: float 6s ease-in-out infinite;
}
.relic-specimen {
  position: absolute;
  background: none;
  border: none;
  padding: 0;
  left: 70%;
  top: 33%;
  width: 112px;
  rotate: -12deg;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.7));
}
.relic-heart-shard:hover,
.relic-specimen:hover { filter: drop-shadow(0 0 10px var(--agreen)); }
.calm .relic-heart-shard { animation: none; }
@keyframes float { 50% { translate: 0 -8px; } }
.gif-ghost-1 { left: 20%; top: 59%; width: 38px; image-rendering: pixelated; filter: drop-shadow(3px 0 0 var(--eblue)) drop-shadow(-3px 0 0 var(--hotpink)); }
.gif-ghost-2 { right: 28%; top: 21%; width: 34px; image-rendering: pixelated; filter: drop-shadow(2px 0 0 var(--agreen)); }
.gif-ghost-3 { left: 57%; top: 46%; width: 28px; image-rendering: pixelated; }
.bow-cutout { left: 36%; top: 13%; width: 70px; rotate: -19deg; filter: contrast(1.2) drop-shadow(4px 6px 0 var(--void)); }
.zine-globe { right: 21%; top: 56%; width: 120px; opacity: 0.9; }
.zine-barcode { left: 46%; top: 88%; width: 150px; rotate: -4deg; }
.zine-barbed { left: 52%; top: 66%; width: 250px; rotate: -7deg; }
.zine-sigil { left: 1%; top: 60%; width: 210px; rotate: -6deg; filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.8)); }
.charm-key { left: 46%; top: 47%; width: 46px; rotate: 24deg; }
.sparkle { fill: #fff; filter: drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px var(--lilac)); }
.sys-block {
  left: 3.5%;
  top: 4%;
  font: 700 9.5px/1.45 var(--f-mono);
  color: var(--silver);
  background: rgba(7, 5, 11, 0.9);
  padding: 6px 8px;
  border-left: 3px solid var(--agreen);
}
.sys-green { color: var(--agreen); }
.sys-pink { color: var(--hotpink); }
.front-slash {
  right: 3%;
  top: 3%;
  padding: 3px 10px;
  background: var(--void);
  color: var(--paper);
  border: 1.5px solid var(--hotpink);
  font: 700 10px var(--f-mono);
  letter-spacing: 0.14em;
}

/* ============================ REVEAL LOCKUP ============================ */
.rv-lockup {
  position: absolute;
  left: 3vw;
  bottom: 5vh;
  z-index: 75;
  max-width: min(640px, 94vw);
  padding: 14px 18px 16px;
  background: rgba(7, 5, 11, 0.9);
  border: 2px solid var(--paper);
  box-shadow: 10px 10px 0 var(--hotpink), 10px 10px 0 2px var(--void);
  rotate: -1.5deg;
}
.rv-top { display: flex; justify-content: space-between; gap: 12px; font: 700 9.5px var(--f-mono); color: var(--agreen); letter-spacing: 0.1em; }
.rv-code { color: var(--hotpink); }
.rv-title {
  margin: 4px 0 6px;
  display: flex;
  font: 400 clamp(54px, 8.4vw, 124px) / 0.9 var(--f-cond);
  letter-spacing: 0.02em;
  color: var(--paper);
  text-shadow: 4px 0 0 var(--hotpink), -4px 0 0 var(--eblue), 0 5px 0 var(--void);
}
.rv-ch { display: inline-block; }
.rv-tag {
  display: inline-flex;
  margin: 0 0 14px;
  padding: 4px 10px;
  background: var(--agreen);
  color: var(--void);
  font: 400 clamp(18px, 2.2vw, 30px) / 1 var(--f-cond);
  letter-spacing: 0.08em;
}
.rv-tag i { font-style: normal; display: inline-block; }
.rv-actions { display: flex; gap: 10px; flex-wrap: wrap; }

.z-btn { padding: 8px 14px; font: 700 10.5px var(--f-mono); letter-spacing: 0.08em; border: 2px solid var(--paper); transition: transform 0.12s, background 0.15s; }
.z-btn:hover { transform: translate(-2px, -2px); }
.z-btn.hot { background: var(--hotpink); color: #fff; box-shadow: 4px 4px 0 var(--agreen); }
.z-btn.ghost { background: var(--void); color: var(--paper); box-shadow: 4px 4px 0 var(--silver); }
.z-btn.sm { padding: 5px 10px; font-size: 9.5px; box-shadow: 2px 2px 0 var(--silver); }
.z-btn.hot.sm { box-shadow: 2px 2px 0 var(--agreen); }

/* ============================ HUD ============================ */
.ob-hud {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 6px 10px;
  background: rgba(0, 0, 0, 0.82);
  border: 1.5px solid var(--agreen);
  font: 700 10px var(--f-mono);
  color: var(--agreen);
  letter-spacing: 0.1em;
}
.hud-phase { display: flex; align-items: center; gap: 8px; }
.hud-dot { width: 8px; height: 8px; background: var(--hotpink); animation: blink 0.6s steps(1) infinite; }
.calm .hud-dot { animation: none; }
@keyframes blink { 50% { opacity: 0; } }
.hud-segs { display: flex; gap: 4px; flex: 1; max-width: 360px; }
.hud-segs i { flex: 1; height: 6px; border: 1px solid var(--agreen); }
.hud-segs i.done { background: var(--agreen); }
.hud-segs i.on { background: var(--hotpink); border-color: var(--hotpink); }
.hud-btns { display: flex; gap: 6px; }

.explore-bar {
  position: absolute;
  top: 10px;
  left: 14px;
  right: 14px;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px;
  background: rgba(7, 5, 11, 0.9);
  border: 1.5px solid var(--paper);
  box-shadow: 4px 4px 0 var(--hotpink);
}
.eb-left { display: flex; align-items: baseline; gap: 10px; }
.eb-left strong { font: 400 22px/1 var(--f-cond); color: var(--hotpink); letter-spacing: 0.04em; }
.eb-left span { font: 700 9.5px var(--f-mono); color: var(--silver); }
.eb-hint { font: 700 9.5px var(--f-mono); color: var(--agreen); }
.eb-btns { display: flex; gap: 8px; }

/* dossier */
.relic-modal-bg { position: absolute; inset: 0; z-index: 95; background: rgba(7, 5, 11, 0.72); backdrop-filter: blur(4px); display: grid; place-items: center; padding: 18px; }
.relic-modal { width: min(490px, 100%); background: var(--void); border: 2px solid var(--paper); box-shadow: 10px 10px 0 var(--hotpink); }
.rm-bar { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; background: var(--hotpink); color: #fff; font: 700 10px var(--f-mono); }
.rm-bar button { background: var(--void); color: #fff; border: 1px solid #fff; width: 20px; height: 20px; padding: 0; }
.rm-body { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.rm-inherit { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; background: #171122; border: 1px dashed var(--silver); }
.rm-inherit small { display: block; font: 700 8px var(--f-mono); color: var(--agreen); }
.rm-inherit strong { font-size: 11.5px; color: var(--paper); }
.rm-arrow { font: 700 18px var(--f-mono); color: var(--hotpink); }
.rm-quote { margin: 0; font: 600 12.5px/1.5 var(--f-mono); color: var(--paper); }
.rm-prayers { display: flex; flex-direction: column; gap: 6px; max-height: 150px; overflow-y: auto; }
.rm-p-item { padding: 6px 8px; background: #171122; border-left: 3px solid var(--hotpink); font: 400 11px var(--f-mono); }
.rm-p-item strong { display: block; color: var(--lilac); font-size: 10px; }
.rm-audio { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 6px; border-top: 1px dashed var(--silver); }
.rm-audio small { font: 400 10px var(--f-mono); color: var(--silver); }

/* ============================ MOBILE ============================ */
@media (max-width: 900px) {
  .hide-m { display: none !important; }
  .g-strips { left: 40vw; }
  .g-slab-pink { width: 70vw; height: 17vh; }
  .g-paper { width: 60vw; height: 36vh; top: 40%; }
  .g-dither { width: 100vw; height: 16vh; }
  .g-wave { left: 20%; width: 80vw; top: 17%; }
  .mega-word { font-size: 30vw; }
  .debris-url { left: 3%; top: 19%; font-size: 8.5px; }
  .relic-crt,
  .s-trail { left: 7%; top: 25%; width: 70vw; }
  .tr-frame { translate: calc(var(--k) * -6px) calc(var(--k) * 10px); }
  .relic-bedroom { right: 3%; top: 4%; width: 40vw; }
  .relic-mochi { left: 4%; top: 55%; width: 28vw; }
  .relic-phone { right: 4%; bottom: 22%; width: 32vw; }
  .relic-cd { left: 40%; top: 55%; width: 92px; }
  .cd-wrap { width: 88px; height: 88px; }
  .cd-art { inset: 24px; width: 40px; height: 40px; }
  .s-holo { left: auto; right: 6%; top: 47%; width: 44vw; }
  .ho-dlg strong { font-size: 22px; }
  .ho-x { width: 28px; height: 28px; font-size: 15px; }
  .relic-prayer-1 { left: 4%; top: auto; bottom: 25%; width: 52vw; }
  .dw-1 { left: 36%; top: auto; bottom: 30%; width: 26vw; }
  .debris-hardware { left: 3%; bottom: 3%; width: 54vw; }
  .zine-barcode { left: auto; right: 4%; top: auto; bottom: 4%; width: 110px; }
  .zine-sigil { width: 130px; top: 48%; }
  .relic-heart-shard { left: 70%; top: 22%; width: 60px; }
  .relic-specimen { left: 4%; top: 13%; width: 70px; }
  .s-religion { left: -5%; right: -5%; top: 69%; height: 30px; }
  .rel-track span { font-size: 19px; line-height: 30px; }
  .rv-lockup { left: 3vw; right: 3vw; bottom: 3vh; padding: 10px 12px 12px; }
  .ob-hud { left: 6px; right: 6px; bottom: 6px; }
  .hud-segs { order: 3; max-width: none; flex-basis: 100%; }
}
</style>
