/**
 * RITUAL CANVAS ENGINE — 60fps pre-cached sprite renderer for the
 * 7-stage DIGITAL POSSESSION RITUAL / HERETIC REVELATION.
 * ------------------------------------------------------------------
 * Zero DOM thrashing, zero per-frame putImageData, zero CSS filter/blend
 * stalls. All Holy Cards, browser clones, icons, rosary strands, and
 * dither/scanline patterns are pre-rendered once onto offscreen canvases
 * before frame 0, so every animation frame is pure GPU-backed drawImage().
 */
import { IMG, deco } from '../../core/assets'

export type RitualStage =
  | 'LITURGY_BOOT'
  | 'RECURSIVE_DEVOTION'
  | 'SACRED_COLOR_CORRUPTION'
  | 'ICON_WORSHIP'
  | 'TOTAL_POSSESSION'
  | 'BLACKOUT_MASS'
  | 'HOLY_REVELATION'

interface Sprite {
  c: HTMLCanvasElement
  w: number
  h: number
}

interface CardItem {
  sprite: Sprite
  x: number
  y: number
  fromX: number
  fromY: number
  rot: number
  scale: number
  t0: number
}

interface FragItem {
  sprite: Sprite
  ang: number
  dist: number
  rot: number
  scale: number
}

const PHOTO_URLS = [
  IMG.hero.src,
  IMG.photos.desk.thumb,
  IMG.photos.kitten.thumb,
  IMG.photos.phone.thumb,
  IMG.photos.cake.thumb,
  IMG.photos.sakura.thumb,
  IMG.photos.vanity.thumb,
  IMG.covers.butterfly.thumb,
]

const ICON_KEYS = [
  'altar.sacred-metal-heart',
  'intrusion.butterfly-specimen',
  'intrusion.shattered-cd',
  'ornament.winged-heart',
  'pixel.heart-beat',
  'pixel.butterfly',
  'ornament.ribbon-bow',
]

const SEALS = [
  'RELIC_01 // DESK',
  'SAINT MOCHI ♡',
  'WORSHIP MODE',
  'DO NOT INTERRUPT',
  'RELIC RESTORED',
  'THIS PAGE NEVER CLOSED',
  'ERROR IS MY RELIGION',
]

const SACRED_PAL = ['#ff1787', '#a6ff2e', '#1e7bff', '#c9c7d4', '#07050b']

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeInQuart = (t: number) => t * t * t * t

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => resolve(im)
    im.src = src
  })
}

function makeSprite(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Sprite {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')!
  draw(ctx)
  return { c: cv, w, h }
}

function makeBrowserSprite(im: HTMLImageElement, title: string, barColor: string, seal: string): Sprite {
  return makeSprite(420, 290, (c) => {
    c.fillStyle = '#ffe3f1'
    c.fillRect(0, 0, 420, 290)
    c.strokeStyle = '#ffffff'
    c.lineWidth = 4
    c.strokeRect(2, 2, 416, 286)
    c.strokeStyle = '#1b0d16'
    c.lineWidth = 2
    c.strokeRect(0, 0, 420, 290)
    // Title bar
    c.fillStyle = barColor
    c.fillRect(2, 2, 416, 24)
    c.fillStyle = '#ffffff'
    c.font = 'bold 11px monospace'
    c.fillText(title, 8, 18)
    // Address bar
    c.fillStyle = '#ffffff'
    c.fillRect(2, 26, 416, 20)
    c.fillStyle = '#222222'
    c.font = '10px monospace'
    c.fillText('http://www.mimi-pearl.y2k.net/ritual/0x03', 8, 40)
    // Image
    if (im.naturalWidth) c.drawImage(im, 4, 48, 412, 238)
    // Seal tag
    c.fillStyle = '#07050b'
    c.fillRect(12, 252, 190, 24)
    c.strokeStyle = '#a6ff2e'
    c.lineWidth = 1.5
    c.strokeRect(12, 252, 190, 24)
    c.fillStyle = '#a6ff2e'
    c.font = 'bold 11px monospace'
    c.fillText(seal, 20, 268)
  })
}

function makeHolyCardSprite(im: HTMLImageElement, seal: string, accent: string): Sprite {
  return makeSprite(260, 220, (c) => {
    c.fillStyle = '#07050b'
    c.fillRect(0, 0, 260, 220)
    c.fillStyle = accent
    c.fillRect(2, 2, 256, 22)
    c.fillStyle = '#ffffff'
    c.font = 'bold 10px monospace'
    c.fillText(`✝ ${seal}`, 8, 17)
    if (im.naturalWidth) c.drawImage(im, 6, 28, 248, 162)
    c.fillStyle = '#07050b'
    c.fillRect(6, 194, 248, 20)
    c.fillStyle = '#a6ff2e'
    c.font = 'bold 10px monospace'
    c.fillText('WORSHIP MODE // 0x03', 10, 208)
    c.strokeStyle = '#ffffff'
    c.lineWidth = 2
    c.strokeRect(1, 1, 258, 218)
  })
}

function makeTextBannerSprite(text: string, bg: string, fg: string): Sprite {
  const w = Math.max(220, text.length * 14 + 32)
  return makeSprite(w, 42, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, 42)
    c.strokeStyle = '#ffffff'
    c.lineWidth = 2
    c.strokeRect(1, 1, w - 2, 40)
    c.fillStyle = fg
    c.font = 'bold 18px monospace'
    c.textBaseline = 'middle'
    c.fillText(text, 16, 22)
  })
}

export class RitualCanvasEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private scene = document.createElement('canvas')
  private sctx: CanvasRenderingContext2D
  private tiny = document.createElement('canvas')
  private tctx: CanvasRenderingContext2D
  private scanPat: CanvasPattern | null = null
  private ditherPat: CanvasPattern | null = null
  private deskPat: CanvasPattern | null = null

  private w = 1280
  private h = 800
  private heroSprite!: Sprite
  private cards: CardItem[] = []
  private icons: Sprite[] = []
  private pearlStrand!: Sprite
  private chainStrand!: Sprite
  private frags: FragItem[] = []

  private raf = 0
  private startMs = 0
  private lastStage: RitualStage | '' = ''
  private onStage: (s: RitualStage) => void
  private onDone: () => void
  private calm: boolean
  private stopped = false

  constructor(
    canvas: HTMLCanvasElement,
    opts: { calm: boolean; onStage: (s: RitualStage) => void; onDone: () => void },
  ) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: true })!
    this.sctx = this.scene.getContext('2d')!
    this.tctx = this.tiny.getContext('2d')!
    this.calm = opts.calm
    this.onStage = opts.onStage
    this.onDone = opts.onDone
    this.resize()
  }

  resize() {
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = this.w
    this.canvas.height = this.h
    this.scene.width = this.w
    this.scene.height = this.h
  }

  async start() {
    this.stopped = false
    const [photos, iconImgs, pearlImg, chainImg] = await Promise.all([
      Promise.all(PHOTO_URLS.map(loadImg)),
      Promise.all(ICON_KEYS.map((k) => loadImg(deco(k).src))),
      loadImg(deco('ornament.pearl-strand').src),
      loadImg(deco('altar.chrome-chain').src),
    ])
    if (this.stopped) return

    this.buildPatterns()
    this.buildSprites(photos, iconImgs, pearlImg, chainImg)

    this.startMs = performance.now()
    const tick = (now: number) => {
      if (this.stopped) return
      const t = (now - this.startMs) / 1000
      this.renderFrame(t)
      if (t < 12.1) {
        this.raf = requestAnimationFrame(tick)
      } else {
        this.onDone()
      }
    }
    this.raf = requestAnimationFrame(tick)
  }

  stop() {
    this.stopped = true
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private buildPatterns() {
    // 1. Pink checker desktop pattern
    const dk = document.createElement('canvas')
    dk.width = 40
    dk.height = 40
    const dkc = dk.getContext('2d')!
    dkc.fillStyle = '#ffc6e4'
    dkc.fillRect(0, 0, 40, 40)
    dkc.fillStyle = 'rgba(255,79,168,0.22)'
    dkc.fillRect(0, 0, 20, 20)
    dkc.fillRect(20, 20, 20, 20)
    this.deskPat = this.ctx.createPattern(dk, 'repeat')

    // 2. Scanline pattern
    const sc = document.createElement('canvas')
    sc.width = 2
    sc.height = 4
    const scc = sc.getContext('2d')!
    scc.fillStyle = 'rgba(0,0,0,0.26)'
    scc.fillRect(0, 0, 2, 1)
    this.scanPat = this.ctx.createPattern(sc, 'repeat')

    // 3. Pre-baked Bayer dither pattern (64x64)
    const dt = document.createElement('canvas')
    dt.width = 64
    dt.height = 64
    const dtc = dt.getContext('2d')!
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const v = (Math.sin(x * 0.25) + Math.cos(y * 0.25) + 2) / 4
        if (v < B[(y & 3) * 4 + (x & 3)] / 16) continue
        dtc.fillStyle = v > 0.72 ? '#1e7bff' : (x + y) % 2 ? '#ff1787' : '#a6ff2e'
        dtc.fillRect(x, y, 1, 1)
      }
    }
    this.ditherPat = this.ctx.createPattern(dt, 'repeat')
  }

  private buildSprites(
    photos: HTMLImageElement[],
    iconImgs: HTMLImageElement[],
    pearlImg: HTMLImageElement,
    chainImg: HTMLImageElement,
  ) {
    this.heroSprite = makeBrowserSprite(
      photos[0],
      '✝ Pinkscape Navigator 6.0 — INVOCATION STARTED [WORSHIP MODE]',
      '#ff1787',
      'THIS PAGE NEVER CLOSED',
    )

    // Pre-build 16 deterministic Holy Cards & Window clones for RECURSIVE_DEVOTION + TOTAL_POSSESSION
    this.cards = []
    const positions = [
      [0.14, 0.72, -0.05, 0.95],
      [0.24, 0.58, -0.02, 0.96],
      [0.34, 0.44, 0.01, 0.98],
      [0.44, 0.30, 0.03, 1.0],
      [0.78, 0.24, 0.06, 0.9],
      [0.68, 0.36, -0.04, 0.92],
      [0.58, 0.50, 0.02, 0.95],
      [0.22, 0.24, -0.08, 0.85],
      [0.80, 0.70, 0.1, 0.88],
      [0.18, 0.80, -0.1, 0.86],
      [0.50, 0.76, 0.05, 0.94],
      [0.82, 0.48, -0.07, 0.9],
      [0.32, 0.20, 0.08, 0.82],
      [0.64, 0.78, -0.09, 0.88],
      [0.46, 0.56, 0.04, 1.05],
      [0.52, 0.42, -0.03, 1.08],
    ]
    for (let i = 0; i < positions.length; i++) {
      const [px, py, rot, sc] = positions[i]
      const im = photos[i % photos.length]
      const accent = SACRED_PAL[i % 3]
      const sp =
        i % 3 === 0
          ? makeBrowserSprite(im, '✝ Pinkscape 6.0 — WORSHIP MODE', accent, SEALS[i % SEALS.length])
          : makeHolyCardSprite(im, SEALS[i % SEALS.length], accent)
      const side = i % 4
      this.cards.push({
        sprite: sp,
        x: px,
        y: py,
        fromX: side === 0 ? -0.35 : side === 1 ? 1.35 : px,
        fromY: side === 2 ? -0.35 : side === 3 ? 1.35 : py,
        rot,
        scale: sc,
        t0: i * 0.11,
      })
    }

    this.icons = iconImgs.map((im) =>
      makeSprite(130, 130, (c) => {
        if (im.naturalWidth) c.drawImage(im, 10, 10, 110, 110)
      }),
    )

    this.pearlStrand = makeSprite(900, 28, (c) => {
      if (pearlImg.naturalWidth) {
        for (let x = 0; x < 900; x += 64) c.drawImage(pearlImg, x, 2, 64, 24)
      }
    })
    this.chainStrand = makeSprite(900, 34, (c) => {
      if (chainImg.naturalWidth) {
        for (let x = 0; x < 900; x += 90) c.drawImage(chainImg, x, 2, 90, 30)
      }
    })

    // Pre-build 20 fragments for TOTAL_POSSESSION vortex
    const texts = ['INVOCATION STARTED', 'WORSHIP MODE', 'DO NOT INTERRUPT', 'RELIC RESTORED', 'ERROR IS MY RELIGION', 'THIS PAGE NEVER CLOSED']
    this.frags = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < 20; i++) {
      let sp: Sprite
      if (i % 3 === 0) sp = this.icons[i % this.icons.length]
      else if (i % 3 === 1) sp = makeTextBannerSprite(texts[i % texts.length], i % 2 ? '#ff1787' : '#a6ff2e', i % 2 ? '#ffffff' : '#07050b')
      else sp = this.cards[i % this.cards.length].sprite
      this.frags.push({
        sprite: sp,
        ang: i * golden,
        dist: 0.24 + (i % 5) * 0.07,
        rot: ((i % 2 ? 1 : -1) * (1.2 + (i % 4) * 0.5)),
        scale: 0.55 + (i % 3) * 0.18,
      })
    }
  }

  private setStage(s: RitualStage) {
    if (this.lastStage !== s) {
      this.lastStage = s
      this.onStage(s)
    }
  }

  private renderFrame(t: number) {
    const W = this.w
    const H = this.h
    const s = this.sctx
    const out = this.ctx

    // Determine current stage across the 13.6s ritual
    let stage: RitualStage = 'LITURGY_BOOT'
    if (t >= 11.4) stage = 'HOLY_REVELATION'
    else if (t >= 10.1) stage = 'BLACKOUT_MASS'
    else if (t >= 8.1) stage = 'TOTAL_POSSESSION'
    else if (t >= 5.9) stage = 'ICON_WORSHIP'
    else if (t >= 3.8) stage = 'SACRED_COLOR_CORRUPTION'
    else if (t >= 1.7) stage = 'RECURSIVE_DEVOTION'
    this.setStage(stage)

    // Clear offscreen scene
    s.setTransform(1, 0, 0, 1, 0, 0)
    s.clearRect(0, 0, W, H)

    // ============================================================ 01..02..03..04 SCENE DRAW
    if (t < 8.1) {
      // Desktop background
      if (t < 4.5 && this.deskPat) {
        s.fillStyle = this.deskPat
        s.fillRect(0, 0, W, H)
      } else {
        s.fillStyle = '#07050b'
        s.fillRect(0, 0, W, H)
      }

      // 01. LITURGY_BOOT: Sacred electronic backlight + breathing frozen browser
      const bootP = clamp01(t / 1.7)
      const pulse = 1 + Math.sin(t * Math.PI * 2.2) * 0.016 * (1 - clamp01((t - 1.7) / 0.5))
      const glow = s.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.55)
      glow.addColorStop(0, `rgba(255, 23, 135, ${0.65 * bootP})`)
      glow.addColorStop(0.5, `rgba(192, 132, 255, ${0.35 * bootP})`)
      glow.addColorStop(1, 'rgba(7, 5, 11, 0)')
      s.fillStyle = glow
      s.fillRect(0, 0, W, H)

      const bw = Math.min(W * 0.78, 860) * pulse * (t > 1.7 ? lerp(1, 0.86, clamp01((t - 1.7) / 1.5)) : 1)
      const bh = bw * (290 / 420)
      s.drawImage(this.heroSprite.c, W / 2 - bw / 2, H / 2 - bh / 2, bw, bh)

      if (t > 0.45 && t < 2.6) {
        const a = clamp01((t - 0.45) / 0.25) * (1 - clamp01((t - 2.1) / 0.5))
        s.globalAlpha = a
        this.drawTag(s, 'INVOCATION STARTED', W / 2, H / 2 - 26, '#07050b', '#a6ff2e')
        if (t > 0.9) this.drawTag(s, 'WORSHIP MODE // DO NOT INTERRUPT', W / 2, H / 2 + 16, '#ff1787', '#ffffff')
        s.globalAlpha = 1
      }

      // 02. RECURSIVE_DEVOTION: Holy Cards & Windows multiply smoothly
      if (t >= 1.7) {
        const rdT = t - 1.7
        for (const card of this.cards) {
          const p = clamp01((rdT - card.t0) / 0.45)
          if (p <= 0) continue
          const ep = easeOutExpo(p)
          const cx = lerp(card.fromX * W, card.x * W, ep)
          const cy = lerp(card.fromY * H, card.y * H, ep)
          const sc = lerp(0.55, card.scale, ep) * (W < 768 ? 0.62 : 0.95)
          s.save()
          s.translate(cx, cy)
          s.rotate(card.rot * ep)
          s.scale(sc, sc)
          s.globalAlpha = clamp01(p * 2)
          s.drawImage(card.sprite.c, -card.sprite.w / 2, -card.sprite.h / 2)
          s.restore()
        }
      }

      // 03. SACRED_COLOR_CORRUPTION: stepped sacred palette blocks + RGB offset
      if (t >= 3.8 && t < 6.4) {
        const scT = clamp01((t - 3.8) / 2.1)
        const palIdx = Math.floor(scT * (this.calm ? 3 : 10)) % SACRED_PAL.length
        s.save()
        s.globalAlpha = this.calm ? 0.22 : 0.42
        s.fillStyle = SACRED_PAL[palIdx]
        s.fillRect(0, 0, W, H)
        if (!this.calm) {
          // Large datamosh color blocks
          for (let b = 0; b < 8; b++) {
            const bx = ((b * 193 + palIdx * 97) % 100) * 0.01 * W
            const by = ((b * 131 + palIdx * 53) % 100) * 0.01 * H
            const bw2 = 120 + ((b * 71) % 240)
            const bh2 = 70 + ((b * 47) % 180)
            s.fillStyle = SACRED_PAL[(b + palIdx) % SACRED_PAL.length]
            s.globalAlpha = 0.72
            s.fillRect(bx, by, bw2, bh2)
          }
        }
        s.restore()
      }

      // 04. ICON_WORSHIP / PIXEL EXORCISM: Digital Rosary + Deified Icons
      if (t >= 5.9) {
        const iwT = clamp01((t - 5.9) / 2.2)
        // Digital Rosary strands
        s.save()
        s.globalAlpha = clamp01(iwT * 2.5)
        for (let r = 0; r < 3; r++) {
          s.save()
          s.translate(W / 2, H * (0.24 + r * 0.26))
          s.rotate((r % 2 ? 0.12 : -0.11) + Math.sin(t * 2 + r) * 0.02)
          const st = r === 1 ? this.chainStrand : this.pearlStrand
          s.drawImage(st.c, -st.w / 2 + Math.sin(t * 3 + r) * 40, -st.h / 2)
          s.restore()
        }
        // Deified Icons orbiting
        for (let i = 0; i < this.icons.length; i++) {
          const ic = this.icons[i]
          const ang = (i / this.icons.length) * Math.PI * 2 + iwT * 1.4
          const rad = lerp(Math.min(W, H) * 0.42, Math.min(W, H) * 0.25, easeOutExpo(clamp01(iwT * 1.6)))
          s.save()
          s.translate(W / 2 + Math.cos(ang) * rad, H / 2 + Math.sin(ang) * rad * 0.72)
          s.scale(1.1, 1.1)
          s.drawImage(ic.c, -ic.w / 2, -ic.h / 2)
          s.restore()
        }
        s.restore()
      }

      // Blit scene -> output (with real pixelation & tear during ICON_WORSHIP)
      out.setTransform(1, 0, 0, 1, 0, 0)
      out.clearRect(0, 0, W, H)

      if (t >= 5.9) {
        const iwT = clamp01((t - 5.9) / 2.2)
        // Deliberate exorcism freeze beat (7.1s .. 7.5s)
        const frozen = t >= 7.1 && t <= 7.5
        const pixT = frozen ? 0.55 : iwT
        const block = Math.round(lerp(4, 38, pixT * pixT))
        const tw = Math.max(16, Math.ceil(W / block))
        const th = Math.max(10, Math.ceil(H / block))
        this.tiny.width = tw
        this.tiny.height = th
        this.tctx.imageSmoothingEnabled = false
        this.tctx.drawImage(this.scene, 0, 0, tw, th)
        out.imageSmoothingEnabled = false
        out.drawImage(this.tiny, 0, 0, W, H)
        if (this.ditherPat) {
          out.globalAlpha = clamp01(pixT * 0.55)
          out.fillStyle = this.ditherPat
          out.fillRect(0, 0, W, H)
          out.globalAlpha = 1
        }
        if (frozen) {
          this.drawTag(out, '✝ DO NOT INTERRUPT — WORSHIP MODE · PIXEL EXORCISM', W / 2, H / 2, '#07050b', '#a6ff2e')
        }
      } else {
        out.drawImage(this.scene, 0, 0)
        // Crisp RGB split offset in SACRED_COLOR_CORRUPTION (0.4ms!)
        if (t >= 3.8 && !this.calm) {
          const shift = Math.sin(t * 24) * 14
          out.globalAlpha = 0.25
          out.drawImage(this.scene, shift, 0)
          out.drawImage(this.scene, -shift, 3)
          out.globalAlpha = 1
        }
      }
    }

    // ============================================================ 05. TOTAL_POSSESSION (vortex -> reverse rewind -> center collapse)
    else if (t < 10.1) {
      const tp = clamp01((t - 8.1) / 2.0)
      out.fillStyle = '#05030a'
      out.fillRect(0, 0, W, H)

      // Outward burst (0..0.48), brief reverse rewind (0.48..0.62), violent center suck (0.62..1.0)
      let radK = 0
      if (tp < 0.48) radK = easeOutExpo(tp / 0.48)
      else if (tp < 0.62) radK = lerp(1, 0.72, easeInOutCubic((tp - 0.48) / 0.14))
      else radK = lerp(0.72, 0.02, easeInQuart((tp - 0.62) / 0.38))

      const spin = tp * (this.calm ? 0.6 : 2.8)
      for (const f of this.frags) {
        const ang = f.ang + spin * 0.35
        const r = f.dist * Math.min(W, H) * radK * 1.15
        const sc = f.scale * (tp > 0.62 ? lerp(1, 0.08, (tp - 0.62) / 0.38) : 1)
        out.save()
        out.translate(W / 2 + Math.cos(ang) * r, H / 2 + Math.sin(ang) * r * 0.75)
        out.rotate(f.rot * tp)
        out.scale(sc, sc)
        out.drawImage(f.sprite.c, -f.sprite.w / 2, -f.sprite.h / 2)
        out.restore()
      }
    }

    // ============================================================ 06. BLACKOUT_MASS
    else if (t < 11.4) {
      const bm = clamp01((t - 10.1) / 1.3)
      out.fillStyle = '#05030a'
      out.fillRect(0, 0, W, H)
      const alpha = bm < 0.75 ? clamp01(bm / 0.25) : 1 - clamp01((bm - 0.75) / 0.25)
      out.save()
      out.globalAlpha = alpha
      out.textAlign = 'center'
      out.fillStyle = '#a6ff2e'
      out.font = 'bold 13px monospace'
      out.fillText('THIS PAGE NEVER CLOSED', W / 2, H / 2 - 18)
      out.fillStyle = '#ff1787'
      out.font = `bold ${Math.min(40, Math.round(W * 0.036))}px Impact, Anton, sans-serif`
      out.fillText('EVERYTHING SHE LOVED BECAME A RELIC.', W / 2, H / 2 + 22)
      out.restore()
    }

    // ============================================================ 07. HOLY_REVELATION (black veil lifts to reveal DOM shrine)
    else {
      const hr = clamp01((t - 11.4) / 0.6)
      out.clearRect(0, 0, W, H)
      out.fillStyle = `rgba(5, 3, 10, ${1 - hr})`
      out.fillRect(0, 0, W, H)
    }

    if (this.scanPat && t < 11.4) {
      out.fillStyle = this.scanPat
      out.fillRect(0, 0, W, H)
    }
  }

  private drawTag(c: CanvasRenderingContext2D, text: string, cx: number, cy: number, bg: string, fg: string) {
    c.save()
    c.font = 'bold 13px monospace'
    const tw = c.measureText(text).width + 28
    c.fillStyle = bg
    c.fillRect(cx - tw / 2, cy - 16, tw, 32)
    c.strokeStyle = fg
    c.lineWidth = 2
    c.strokeRect(cx - tw / 2, cy - 16, tw, 32)
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, cx, cy)
    c.restore()
  }
}
