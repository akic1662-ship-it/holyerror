/**
 * OUTBREAK FX — canvas renderer for CHROMATIC MELTDOWN & PIXEL APOCALYPSE
 * ------------------------------------------------------------------
 * Driven entirely by the unified GSAP timeline through a plain `FxState`
 * proxy object (no internal clock), so pause / seek / skip / replay stay
 * perfectly in sync with the DOM choreography.
 *
 *  mode 1 CHROMA : large datamosh colour blocks + pixelated photo crops +
 *                  vertical smears (stepped, jumpy palette changes).
 *  mode 2 PIXEL  : the window clones' silhouettes + photos re-drawn at an
 *                  ever coarser resolution, swallowed by a flowing
 *                  magenta / acid-green / electric-blue dither field, with
 *                  horizontal tears & scanlines.
 *
 * Never reads pixels back (no getImageData) -> safe with any image origin.
 */

export interface FxState {
  mode: 0 | 1 | 2
  /** phase-local progress 0..1 */
  t: number
  /** chroma palette step counter (integer steps = jumpy colour cuts) */
  step: number
  /** pixel block size in CSS px */
  block: number
  /** 0..1 how much of the page has been swallowed by dither pixels */
  eat: number
  /** 0..1 horizontal tearing amount */
  tear: number
  /** 0..1 coverage of chroma blocks */
  cover: number
  frozen: boolean
  calm: boolean
}

export const createFxState = (): FxState => ({
  mode: 0,
  t: 0,
  step: 0,
  block: 3,
  eat: 0,
  tear: 0,
  cover: 0,
  frozen: false,
  calm: false,
})

interface WinRect {
  x: number
  y: number
  w: number
  h: number
  bar: string
  body: string
  img: HTMLImageElement | null
}

const PAL_CHROMA = ['#ff1787', '#c084ff', '#a6ff2e', '#1e7bff', '#000000', '#ffffff', '#ff5fd2', '#5ef0ff', '#e8ff3a', '#d0103a']
const DITHER = [
  [255, 23, 196],
  [166, 255, 46],
  [30, 160, 255],
]
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16)

const hash = (x: number, y: number, s: number) => {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

export class OutbreakFx {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private low = document.createElement('canvas')
  private lctx: CanvasRenderingContext2D
  private dith = document.createElement('canvas')
  private dctx: CanvasRenderingContext2D
  private imgs: HTMLImageElement[] = []
  private byKey = new Map<string, HTMLImageElement>()
  private wins: WinRect[] = []
  private w = 0
  private h = 0
  private dpr = 1

  constructor(canvas: HTMLCanvasElement, photoSrcs: string[]) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.lctx = this.low.getContext('2d')!
    this.dctx = this.dith.getContext('2d')!
    this.imgs = photoSrcs.map((src) => {
      const im = new Image()
      im.decoding = 'async'
      im.src = src
      this.byKey.set(src, im)
      return im
    })
    this.resize()
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
  }

  /** Capture the on-screen window clones so PIXEL mode can disintegrate *their* silhouettes. */
  snapshotWindows(els: Element[]) {
    const byUrl = new Map(this.byKey)
    this.imgs.forEach((im) => byUrl.set(im.src, im))
    this.wins = els
      .map((el) => {
        const r = el.getBoundingClientRect()
        const he = el as HTMLElement
        let src = he.dataset.img || ''
        try {
          src = src ? new URL(src, location.href).href : ''
        } catch {
          /* opaque base (sandboxed srcdoc) — keep the raw value */
        }
        return {
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          bar: he.dataset.bar || '#ff1787',
          body: he.dataset.body || '#ffe6f4',
          img: byUrl.get(src) || byUrl.get(he.dataset.img || '') || null,
        }
      })
      .filter((r) => r.w > 4 && r.h > 4 && r.x < this.w && r.y < this.h && r.x + r.w > 0 && r.y + r.h > 0)
  }

  clear() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  render(s: FxState) {
    if (s.frozen) return // FREEZE beat: hold the last frame exactly
    if (s.mode === 0) return this.clear()
    if (s.mode === 1) return this.renderChroma(s)
    return this.renderPixel(s)
  }

  private sizeLow(block: number) {
    const b = Math.max(block, this.w / 420)
    const lw = Math.max(8, Math.ceil(this.w / b))
    const lh = Math.max(6, Math.ceil(this.h / b))
    if (this.low.width !== lw || this.low.height !== lh) {
      this.low.width = lw
      this.low.height = lh
    }
    return { lw, lh }
  }

  private blit() {
    const c = this.ctx
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = false
    c.clearRect(0, 0, this.canvas.width, this.canvas.height)
    c.drawImage(this.low, 0, 0, this.canvas.width, this.canvas.height)
  }

  // ---------------------------------------------------------------- CHROMA
  private renderChroma(s: FxState) {
    const block = s.calm ? 26 : 14
    const { lw, lh } = this.sizeLow(block)
    const l = this.lctx
    const step = Math.floor(s.step)
    l.imageSmoothingEnabled = false
    l.clearRect(0, 0, lw, lh)

    // irregular column bands (datamosh grid like ref #5)
    let x = 0
    let col = 0
    while (x < lw) {
      const cw = 2 + Math.floor(hash(col, 7, 11) * 9)
      let y = 0
      let row = 0
      while (y < lh) {
        const rh = 1 + Math.floor(hash(col, row, 3 + (step % 4)) * 7)
        const r = hash(col, row, step)
        if (r < s.cover) {
          const kind = hash(row, col, step + 91)
          if (kind < 0.26 && this.imgs.length) {
            // pixelated photo crop, hue-scrambled through composite op
            const im = this.imgs[(col * 3 + row + step) % this.imgs.length]
            if (im.complete && im.naturalWidth) {
              const sx = hash(col, row, 5) * im.naturalWidth * 0.7
              const sy = hash(row, col, 6) * im.naturalHeight * 0.7
              l.globalAlpha = 1
              l.drawImage(im, sx, sy, im.naturalWidth * 0.3, im.naturalHeight * 0.3, x, y, cw, rh)
              l.globalCompositeOperation = 'hard-light'
              l.fillStyle = PAL_CHROMA[(col + row + step) % PAL_CHROMA.length]
              l.fillRect(x, y, cw, rh)
              l.globalCompositeOperation = 'source-over'
            }
          } else {
            l.globalAlpha = s.calm ? 0.55 : kind > 0.9 ? 0.6 : 0.95
            l.fillStyle = PAL_CHROMA[Math.floor(hash(col, row, step * 13) * PAL_CHROMA.length)]
            l.fillRect(x, y, cw, rh)
          }
        }
        y += rh
        row++
      }
      x += cw
      col++
    }
    l.globalAlpha = 1
    // vertical smears
    if (!s.calm) {
      for (let i = 0; i < 18; i++) {
        const sx = Math.floor(hash(i, step, 21) * lw)
        const sy = Math.floor(hash(step, i, 22) * lh * 0.6)
        if (hash(i, step, 23) > s.cover) continue
        l.drawImage(this.low, sx, sy, 1, 2, sx, sy, 1 + (i % 3), lh - sy)
      }
    }
    this.blit()
  }

  // ---------------------------------------------------------------- PIXEL
  private renderPixel(s: FxState) {
    const { lw, lh } = this.sizeLow(s.block)
    const l = this.lctx
    const kx = lw / this.w
    const ky = lh / this.h
    l.imageSmoothingEnabled = false
    l.globalCompositeOperation = 'source-over'
    l.fillStyle = '#05030a'
    l.fillRect(0, 0, lw, lh)

    // 1. window silhouettes re-drawn at low res (=> real pixelation of photos)
    for (const r of this.wins) {
      const x = r.x * kx
      const y = r.y * ky
      const w = r.w * kx
      const h = r.h * ky
      l.fillStyle = r.body
      l.fillRect(x, y, w, h)
      const barH = Math.max(1, 22 * ky)
      if (r.img && r.img.complete && r.img.naturalWidth) {
        l.drawImage(r.img, x + w * 0.03, y + barH * 1.6, w * 0.94, Math.max(1, h - barH * 2))
      }
      l.fillStyle = r.bar
      l.fillRect(x, y, w, barH)
      l.fillStyle = '#ffffff'
      l.fillRect(x, y + h - 1, w, Math.max(1, ky))
    }

    // 2. dither field swallowing the page (ref #2)
    if (this.dith.width !== lw || this.dith.height !== lh) {
      this.dith.width = lw
      this.dith.height = lh
    }
    const img = this.dctx.createImageData(lw, lh)
    const d = img.data
    const T = s.t * (s.calm ? 2 : 6)
    const eat = s.eat
    const cell = 6
    for (let y = 0; y < lh; y++) {
      for (let x = 0; x < lw; x++) {
        // blocky eat mask (coarse cells, dissolving edges)
        const m = hash(Math.floor(x / cell), Math.floor(y / cell), 404) * 0.75 + hash(x, y, 405) * 0.25
        if (m > eat) continue
        const v =
          Math.sin(x * 0.11 + Math.sin(y * 0.07 + T) * 2.4) +
          Math.sin(y * 0.09 - T * 0.7 + Math.cos(x * 0.05) * 1.8) * 0.8
        const th = BAYER4[(y & 3) * 4 + (x & 3)]
        const n = (v + 1.8) / 3.6 // 0..1
        if (n < th * 0.9) continue // keep black pixel (transparent -> shows silhouettes / void)
        const c = DITHER[n > 0.72 ? 2 : (x + y + Math.floor(n * 6)) % 2]
        const i = (y * lw + x) * 4
        d[i] = c[0]
        d[i + 1] = c[1]
        d[i + 2] = c[2]
        d[i + 3] = 255
      }
    }
    this.dctx.putImageData(img, 0, 0)
    // eaten areas first go black, then get dither pixels
    l.globalAlpha = Math.min(1, eat * 1.4)
    l.drawImage(this.dith, 0, 0)
    l.globalAlpha = 1

    this.blit()

    // 3. horizontal tears + scanlines on the full-res canvas
    const c = this.ctx
    const H = this.canvas.height
    const W = this.canvas.width
    if (s.tear > 0 && !s.calm) {
      const bands = 7
      for (let i = 0; i < bands; i++) {
        if (hash(i, Math.floor(s.t * 40), 77) > s.tear) continue
        const y = Math.floor(hash(i, Math.floor(s.t * 25), 78) * H)
        const bh = Math.floor((6 + hash(i, 3, 79) * 40) * this.dpr)
        const dx = Math.floor((hash(i, Math.floor(s.t * 30), 80) - 0.5) * 220 * this.dpr * s.tear)
        c.drawImage(this.canvas, 0, y, W, bh, dx, y, W, bh)
      }
    }
    c.fillStyle = 'rgba(0,0,0,0.28)'
    const gap = Math.round(3 * this.dpr)
    for (let y = 0; y < H; y += gap) c.fillRect(0, y, W, Math.max(1, Math.round(this.dpr)))
  }
}
