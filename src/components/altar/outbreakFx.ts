/**
 * OUTBREAK FX — fast canvas renderer for CHROMATIC MELTDOWN & PIXEL APOCALYPSE
 * ------------------------------------------------------------------
 * Driven purely by the unified GSAP timeline via `FxState` (no own clock).
 * Optimized for steady 60fps:
 *  - Pre-baked scanline pattern (1 fillRect instead of 400/frame)
 *  - Reusable ImageData buffer for Bayer dither
 *  - Fast integer hash instead of per-pixel sin/cos
 */

export interface FxState {
  mode: 0 | 1 | 2
  t: number
  step: number
  block: number
  eat: number
  tear: number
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
  private dithImg: ImageData | null = null
  private scanPat: CanvasPattern | null = null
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
    this.buildScanPattern()
    this.resize()
  }

  private buildScanPattern() {
    const p = document.createElement('canvas')
    p.width = 2
    p.height = 4
    const pc = p.getContext('2d')!
    pc.fillStyle = 'rgba(0,0,0,0.28)'
    pc.fillRect(0, 0, 2, 1)
    this.scanPat = this.ctx.createPattern(p, 'repeat')
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
  }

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
          /* opaque base */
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
    if (s.frozen) return
    if (s.mode === 0) return this.clear()
    if (s.mode === 1) return this.renderChroma(s)
    return this.renderPixel(s)
  }

  private sizeLow(block: number) {
    // Cap low-res buffer to max 220px wide so pixelation stays crisp & fast
    const b = Math.max(block, this.w / 220)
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
    const block = s.calm ? 28 : 16
    const { lw, lh } = this.sizeLow(block)
    const l = this.lctx
    const step = Math.floor(s.step)
    l.imageSmoothingEnabled = false
    l.clearRect(0, 0, lw, lh)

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
          if (kind < 0.24 && this.imgs.length) {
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
            l.globalAlpha = s.calm ? 0.5 : kind > 0.9 ? 0.55 : 0.92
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
    if (!s.calm) {
      for (let i = 0; i < 14; i++) {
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

    // 1. window silhouettes re-drawn at low res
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

    // 2. fast Bayer dither field (reused ImageData buffer, no sin/cos per pixel)
    if (this.dith.width !== lw || this.dith.height !== lh || !this.dithImg) {
      this.dith.width = lw
      this.dith.height = lh
      this.dithImg = this.dctx.createImageData(lw, lh)
    }
    const img = this.dithImg
    const d = img.data
    const tick = Math.floor(s.t * (s.calm ? 4 : 18))
    const eat = s.eat
    const cell = 5
    for (let y = 0; y < lh; y++) {
      const by = (y & 3) * 4
      const cy = Math.floor(y / cell)
      for (let x = 0; x < lw; x++) {
        const i = (y * lw + x) * 4
        const m = hash(Math.floor(x / cell), cy, 404) * 0.78 + hash(x, y, 405) * 0.22
        if (m > eat) {
          d[i + 3] = 0
          continue
        }
        const wave = hash(Math.floor((x + tick) / 4), Math.floor((y - tick) / 4), 19) * 0.65 + hash(x + tick, y, 23) * 0.35
        if (wave < BAYER4[by + (x & 3)] * 0.9) {
          d[i + 3] = 0
          continue
        }
        const c = DITHER[wave > 0.74 ? 2 : (x + y + tick) & 1]
        d[i] = c[0]
        d[i + 1] = c[1]
        d[i + 2] = c[2]
        d[i + 3] = 255
      }
    }
    this.dctx.putImageData(img, 0, 0)
    l.globalAlpha = Math.min(1, eat * 1.4)
    l.drawImage(this.dith, 0, 0)
    l.globalAlpha = 1

    this.blit()

    // 3. horizontal tears + 1-call scanline pattern
    const c = this.ctx
    const H = this.canvas.height
    const W = this.canvas.width
    if (s.tear > 0 && !s.calm) {
      const f = Math.floor(s.t * 30)
      for (let i = 0; i < 6; i++) {
        if (hash(i, f, 77) > s.tear) continue
        const y = Math.floor(hash(i, f, 78) * H)
        const bh = Math.floor((8 + hash(i, 3, 79) * 36) * this.dpr)
        const dx = Math.floor((hash(i, f, 80) - 0.5) * 180 * this.dpr * s.tear)
        c.drawImage(this.canvas, 0, y, W, bh, dx, y, W, bh)
      }
    }
    if (this.scanPat) {
      c.fillStyle = this.scanPat
      c.fillRect(0, 0, W, H)
    }
  }
}
