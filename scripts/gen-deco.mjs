// HOLY ERROR · ACT 01 — decorative asset generator
// --------------------------------------------------------------
// Generates every sticker / ornament / pixel graphic / texture as an
// independent SVG file under public/assets/deco/<category>/.
// These are first-pass production assets: they can be replaced one by one
// by hand-drawn art later without touching any component code, because
// components only reference them through src/core/assets.ts.
//
//   node scripts/gen-deco.mjs           (skips files that already exist)
//   node scripts/gen-deco.mjs --force   (regenerates everything)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'deco')
const FORCE = process.argv.includes('--force')
const written = []

function out(cat, name, svg) {
  const dir = path.join(ROOT, cat)
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, name + '.svg')
  if (fs.existsSync(file) && !FORCE) return
  fs.writeFileSync(file, svg.replace(/\n\s+/g, '\n').trim() + '\n')
  written.push(`${cat}/${name}.svg`)
}

// seeded RNG so regenerated art is stable
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const svg = (w, h, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${extra}>${body}</svg>`

// ---------- shared shapes ----------
const HEART = 'M50 90 C22 70 5 52 5 31 C5 16 16 6 30 6 C39 6 46 11 50 19 C54 11 61 6 70 6 C84 6 95 16 95 31 C95 52 78 70 50 90 Z'
const SPARK = (cx, cy, r) =>
  `M${cx} ${cy - r} C${cx + r * 0.12} ${cy - r * 0.12} ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy} C${cx + r * 0.12} ${cy + r * 0.12} ${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r} C${cx - r * 0.12} ${cy + r * 0.12} ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy} C${cx - r * 0.12} ${cy - r * 0.12} ${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r} Z`
function starPath(cx, cy, R, r, n = 5, rot = -90) {
  let d = ''
  for (let i = 0; i < n * 2; i++) {
    const rad = ((rot + (i * 180) / n) * Math.PI) / 180
    const rr = i % 2 ? r : R
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(rad)).toFixed(2) + ' ' + (cy + rr * Math.sin(rad)).toFixed(2) + ' '
  }
  return d + 'Z'
}
// soft rounded star (puffy)
function puffyStar(cx, cy, R, r) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const rad = ((-90 + i * 36) * Math.PI) / 180
    const rr = i % 2 ? r : R
    pts.push([cx + rr * Math.cos(rad), cy + rr * Math.sin(rad)])
  }
  let d = ''
  for (let i = 0; i < 10; i++) {
    const p = pts[i], n = pts[(i + 1) % 10]
    const mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2
    if (i === 0) d += `M${mx.toFixed(2)} ${my.toFixed(2)} `
    const q = pts[(i + 1) % 10], nn = pts[(i + 2) % 10]
    d += `Q${q[0].toFixed(2)} ${q[1].toFixed(2)} ${((q[0] + nn[0]) / 2).toFixed(2)} ${((q[1] + nn[1]) / 2).toFixed(2)} `
  }
  return d + 'Z'
}
const BUTTERFLY_R =
  'M51 46 C58 22 76 6 90 9 C100 12 99 28 88 38 C80 45 66 49 52 51 Z M52 54 C70 53 86 60 86 74 C86 86 72 90 62 80 C56 74 53 64 51 57 Z'
const BOW_R = 'M52 44 C64 26 88 20 93 34 C97 46 90 60 74 60 C66 60 58 57 52 54 Z M51 55 L63 92 L70 84 L79 88 L56 54 Z'
function flowerPath(cx, cy, R, petals = 5) {
  let d = ''
  for (let i = 0; i < petals; i++) {
    const a = ((i * 360) / petals - 90) * (Math.PI / 180)
    const a1 = a - Math.PI / petals, a2 = a + Math.PI / petals
    const tip = [cx + R * Math.cos(a), cy + R * Math.sin(a)]
    const c1 = [cx + R * 1.15 * Math.cos(a1 + 0.25), cy + R * 1.15 * Math.sin(a1 + 0.25)]
    const c2 = [cx + R * 1.15 * Math.cos(a2 - 0.25), cy + R * 1.15 * Math.sin(a2 - 0.25)]
    const s = [cx + R * 0.25 * Math.cos(a1), cy + R * 0.25 * Math.sin(a1)]
    const e = [cx + R * 0.25 * Math.cos(a2), cy + R * 0.25 * Math.sin(a2)]
    d += `M${s[0].toFixed(1)} ${s[1].toFixed(1)} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} C${tip[0].toFixed(1)} ${tip[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)} Z `
  }
  return d
}

// ---------- glitter fill (pattern of random sparkles) ----------
function glitterDefs(id, base, seed, opts = {}) {
  const r = rng(seed)
  const [c1, c2, c3] = base
  let dots = ''
  const n = opts.n ?? 70
  for (let i = 0; i < n; i++) {
    const x = (r() * 24).toFixed(2), y = (r() * 24).toFixed(2)
    const rad = (0.25 + r() * 0.9).toFixed(2)
    const col = ['#ffffff', '#ffe6f6', c3, '#fff6c9', '#e9dcff'][Math.floor(r() * 5)]
    dots += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`
  }
  return `
  <linearGradient id="${id}g" x1="0" y1="0" x2="0.4" y2="1">
    <stop offset="0" stop-color="${c1}"/><stop offset="0.55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/>
  </linearGradient>
  <pattern id="${id}p" width="24" height="24" patternUnits="userSpaceOnUse">${dots}</pattern>
  <radialGradient id="${id}h" cx="0.32" cy="0.25" r="0.6">
    <stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>`
}
// animated twinkles = the "glitter GIF" part (SMIL runs inside <img> SVG too)
function twinkles(points, seed, color = '#fff') {
  const r = rng(seed)
  return points
    .map(([x, y, s], i) => {
      const dur = (1.1 + r() * 1.2).toFixed(2)
      const begin = (r() * 1.5).toFixed(2)
      return `<path d="${SPARK(x, y, s)}" fill="${color}" opacity="0">
        <animate attributeName="opacity" values="0;1;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      </path>`
    })
    .join('')
}
function glitterSticker(name, w, h, d, base, seed, sparks, extra = '') {
  const id = name.replace(/[^a-z]/g, '')
  out(
    'glitter',
    name,
    svg(
      w,
      h,
      `<defs>${glitterDefs(id, base, seed)}</defs>
      <path d="${d}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#000" stroke-opacity="0.08" stroke-width="10" stroke-linejoin="round" transform="translate(1.5 2.5)"/>
      <path d="${d}" fill="url(#${id}g)"/>
      <path d="${d}" fill="url(#${id}p)"/>
      <path d="${d}" fill="url(#${id}h)"/>
      <path d="${d}" fill="none" stroke="${base[2]}" stroke-opacity="0.5" stroke-width="1.2"/>
      ${extra}
      ${twinkles(sparks, seed + 7)}`,
    ),
  )
}

// ================================================================
// 1. GLITTER STICKERS
// ================================================================
const PINK = ['#ffc4e6', '#ff7cc5', '#e04aa0']
const LILAC = ['#eadcff', '#c4a6ff', '#9a74ea']
const BLUE = ['#e3f5ff', '#9fd6ff', '#6aa9f0']
const PEARLY = ['#ffffff', '#ffe1f3', '#f3a6d6']

glitterSticker('heart-pink', 100, 96, HEART, PINK, 11, [[30, 28, 7], [68, 50, 5], [48, 70, 4]])
glitterSticker('heart-lilac', 100, 96, HEART, LILAC, 12, [[32, 30, 6], [70, 36, 5]])
glitterSticker('star-pink', 100, 100, puffyStar(50, 54, 46, 22), PINK, 13, [[50, 30, 6], [30, 56, 4], [68, 66, 5]])
glitterSticker('star-blue', 100, 100, puffyStar(50, 54, 46, 22), BLUE, 14, [[50, 32, 6], [70, 56, 4]])
glitterSticker(
  'butterfly-lilac', 100, 100,
  BUTTERFLY_R + ' ' + BUTTERFLY_R.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x, y) => `${100 - x} ${y}`),
  LILAC, 15, [[76, 22, 6], [24, 26, 5], [70, 72, 4]],
  `<ellipse cx="50" cy="54" rx="3.4" ry="20" fill="#7c52d6"/><path d="M49 36 C46 24 40 18 34 16 M51 36 C54 24 60 18 66 16" stroke="#7c52d6" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="34" cy="16" r="2.2" fill="#7c52d6"/><circle cx="66" cy="16" r="2.2" fill="#7c52d6"/>`,
)
glitterSticker(
  'butterfly-pink', 100, 100,
  BUTTERFLY_R + ' ' + BUTTERFLY_R.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x, y) => `${100 - x} ${y}`),
  PINK, 16, [[78, 24, 6], [26, 70, 4]],
  `<ellipse cx="50" cy="54" rx="3.4" ry="20" fill="#c2287e"/><path d="M49 36 C46 24 40 18 34 16 M51 36 C54 24 60 18 66 16" stroke="#c2287e" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
)
glitterSticker('flower-pink', 100, 100, flowerPath(50, 50, 46), PEARLY, 17, [[50, 18, 6], [80, 60, 4]],
  `<circle cx="50" cy="50" r="12" fill="#ffd84f" stroke="#fff" stroke-width="3"/><circle cx="46" cy="46" r="4" fill="#fff" opacity=".8"/>`)
glitterSticker('flower-lilac', 100, 100, flowerPath(50, 50, 46, 6), LILAC, 18, [[50, 16, 5], [20, 60, 4]],
  `<circle cx="50" cy="50" r="11" fill="#fff6a8" stroke="#fff" stroke-width="3"/>`)
glitterSticker('sparkle-silver', 100, 100, SPARK(50, 50, 48), ['#ffffff', '#e6e8f5', '#aab0cc'], 19, [[50, 50, 10]])
glitterSticker('sparkle-pink', 100, 100, SPARK(50, 50, 48), PINK, 20, [[50, 50, 9]])
glitterSticker(
  'bow-pink', 100, 100,
  BOW_R + ' ' + BOW_R.replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_, x, y) => `${100 - x} ${y}`),
  PINK, 21, [[80, 36, 5], [22, 40, 5]],
  `<rect x="41" y="40" width="18" height="19" rx="7" fill="#ff5fb3" stroke="#fff" stroke-width="3"/><rect x="45" y="43" width="6" height="5" rx="2" fill="#fff" opacity=".7"/>`,
)

// ================================================================
// 2. GLOSSY OBJECTS
// ================================================================
const chromePink = (id) => `
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff4fb"/><stop offset="0.18" stop-color="#ffb6df"/>
    <stop offset="0.45" stop-color="#e2499d"/><stop offset="0.5" stop-color="#ffffff"/>
    <stop offset="0.62" stop-color="#ff8fcf"/><stop offset="0.85" stop-color="#b33a86"/>
    <stop offset="1" stop-color="#ffd2ee"/>
  </linearGradient>`
out('glossy', 'heart-chrome', svg(120, 112, `
  <defs>${chromePink('hc')}
    <radialGradient id="hcs" cx="0.5" cy="0.95" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="106" rx="34" ry="4" fill="#b02a7a" opacity=".18"/>
  <g transform="translate(10 4)">
    <path d="${HEART}" fill="url(#hc)" stroke="#9e2c74" stroke-opacity=".35" stroke-width="1"/>
    <path d="${HEART}" fill="url(#hcs)" opacity=".7"/>
    <path d="M24 16 C14 18 11 30 15 40 C19 32 24 26 34 22 C33 18 29 15 24 16 Z" fill="#fff" opacity=".95"/>
    <path d="M70 14 C78 14 84 18 86 24 C80 22 74 22 68 24 C66 20 66 16 70 14 Z" fill="#fff" opacity=".8"/>
    <ellipse cx="30" cy="52" rx="3" ry="6" fill="#fff" opacity=".6" transform="rotate(-25 30 52)"/>
  </g>`))

out('glossy', 'heart-jelly', svg(120, 112, `
  <defs>
    <radialGradient id="hj" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffe0f2"/><stop offset=".6" stop-color="#ff86c8" stop-opacity=".88"/><stop offset="1" stop-color="#d2318c" stop-opacity=".95"/></radialGradient>
  </defs>
  <g transform="translate(10 6)">
    <path d="${HEART}" fill="url(#hj)"/>
    <path d="M50 84 C30 70 18 58 14 44 C24 60 38 70 50 76 C62 70 76 60 86 44 C82 58 70 70 50 84Z" fill="#fff" opacity=".35"/>
    <path d="M22 18 C12 22 10 36 16 44 C18 32 26 24 38 21 C34 16 28 15 22 18Z" fill="#fff" opacity=".95"/>
    <circle cx="74" cy="22" r="4" fill="#fff" opacity=".9"/>
  </g>`))

out('glossy', 'pearl', svg(60, 60, `
  <defs>
    <radialGradient id="pe" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#f8eef8"/><stop offset=".8" stop-color="#e3cfe8"/><stop offset="1" stop-color="#c8aed6"/></radialGradient>
    <linearGradient id="pi" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc6e6" stop-opacity=".55"/><stop offset=".5" stop-color="#c9f0ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="30" cy="30" r="27" fill="url(#pe)"/>
  <circle cx="30" cy="30" r="27" fill="url(#pi)"/>
  <ellipse cx="21" cy="19" rx="8" ry="5" fill="#fff" transform="rotate(-30 21 19)"/>
  <circle cx="40" cy="42" r="3" fill="#fff" opacity=".55"/>`))

out('glossy', 'pearl-pink', svg(60, 60, `
  <defs><radialGradient id="pp" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffd6ec"/><stop offset="1" stop-color="#e79ac6"/></radialGradient></defs>
  <circle cx="30" cy="30" r="27" fill="url(#pp)"/>
  <ellipse cx="21" cy="19" rx="8" ry="5" fill="#fff" transform="rotate(-30 21 19)"/>`))

out('glossy', 'button-mirror', svg(100, 100, `
  <defs>
    <linearGradient id="bmr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c9c3dc"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".75" stop-color="#9d97b6"/><stop offset="1" stop-color="#eeeaf8"/></linearGradient>
    <radialGradient id="bmc" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#ffd0ec"/><stop offset=".6" stop-color="#ff63b4"/><stop offset="1" stop-color="#c22d84"/></radialGradient>
  </defs>
  <circle cx="50" cy="52" r="46" fill="#7d4a85" opacity=".15"/>
  <circle cx="50" cy="50" r="46" fill="url(#bmr)"/>
  <circle cx="50" cy="50" r="36" fill="url(#bmc)"/>
  <path transform="translate(30 32) scale(.4)" d="${HEART}" fill="#fff"/>
  <path d="M22 40 C26 24 40 16 56 16 C42 20 30 28 26 44Z" fill="#fff" opacity=".85"/>`))

out('glossy', 'flower-glossy', svg(110, 110, `
  <defs>
    <radialGradient id="fg" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#ffb3dc"/><stop offset="1" stop-color="#e2479c"/></radialGradient>
    <radialGradient id="fgc" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffd54a"/><stop offset="1" stop-color="#e2a10f"/></radialGradient>
  </defs>
  ${[0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 55 55)"><ellipse cx="55" cy="28" rx="20" ry="25" fill="url(#fg)" stroke="#d23b8e" stroke-opacity=".3"/><ellipse cx="50" cy="20" rx="6" ry="9" fill="#fff" opacity=".8"/></g>`).join('')}
  <circle cx="55" cy="55" r="15" fill="url(#fgc)"/>
  <circle cx="50" cy="50" r="5" fill="#fff" opacity=".9"/>`))

out('glossy', 'charm-clear', svg(80, 130, `
  <defs>
    <linearGradient id="cc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".5" stop-color="#ffd3ef" stop-opacity=".45"/><stop offset="1" stop-color="#c7b2ff" stop-opacity=".6"/></linearGradient>
    <linearGradient id="ccm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa0b8"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#8c91a8"/></linearGradient>
  </defs>
  ${[0, 1, 2, 3].map((i) => `<ellipse cx="40" cy="${8 + i * 10}" rx="${i % 2 ? 2.5 : 4}" ry="5.5" fill="none" stroke="url(#ccm)" stroke-width="2.4"/>`).join('')}
  <circle cx="40" cy="50" r="5" fill="none" stroke="url(#ccm)" stroke-width="2.6"/>
  <g transform="translate(6 54) scale(.68)">
    <path d="${HEART}" fill="url(#cc)" stroke="#fff" stroke-width="3"/>
    <path d="${HEART}" fill="none" stroke="#e78ac4" stroke-opacity=".6" stroke-width="1.5" transform="translate(8 8) scale(.84)"/>
    <path d="M22 18 C12 22 10 36 16 44 C18 32 26 24 38 21 C34 16 28 15 22 18Z" fill="#fff"/>
  </g>
  <path transform="translate(28 74) scale(.24)" d="${HEART}" fill="#ff7cc5" opacity=".85"/>`))

out('glossy', 'star-chrome', svg(110, 110, `
  <defs>
    <linearGradient id="sc" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#d8d4ea"/><stop offset=".48" stop-color="#8f8aa8"/><stop offset=".52" stop-color="#ffffff"/><stop offset=".75" stop-color="#c3bdd9"/><stop offset="1" stop-color="#f6f0ff"/></linearGradient>
  </defs>
  <path d="${puffyStar(55, 58, 50, 24)}" fill="url(#sc)" stroke="#827d9c" stroke-opacity=".4"/>
  <path d="M40 30 C46 22 52 18 55 14 C54 24 50 32 42 38Z" fill="#fff" opacity=".9"/>
  <circle cx="74" cy="66" r="3" fill="#fff"/>`))

out('glossy', 'cd-holo', svg(140, 140, `
  <defs>
    <radialGradient id="cdb" cx=".5" cy=".5" r=".5"><stop offset=".2" stop-color="#f4f6ff"/><stop offset=".95" stop-color="#dfe3f2"/><stop offset="1" stop-color="#b9bdd2"/></radialGradient>
    <linearGradient id="cdr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ad5" stop-opacity="0"/><stop offset=".35" stop-color="#ff9ad5" stop-opacity=".75"/><stop offset=".45" stop-color="#fff59a" stop-opacity=".6"/><stop offset=".55" stop-color="#9df0ff" stop-opacity=".75"/><stop offset=".65" stop-color="#c9a6ff" stop-opacity=".7"/><stop offset="1" stop-color="#c9a6ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="cdr2" x1="1" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="70" cy="70" r="66" fill="url(#cdb)"/>
  <circle cx="70" cy="70" r="66" fill="url(#cdr1)"/>
  <circle cx="70" cy="70" r="66" fill="url(#cdr2)" opacity=".7"/>
  ${[60, 50, 40, 30].map((r) => `<circle cx="70" cy="70" r="${r}" fill="none" stroke="#fff" stroke-opacity=".25"/>`).join('')}
  <circle cx="70" cy="70" r="20" fill="#f2eef9" stroke="#c7c2d8"/>
  <circle cx="70" cy="70" r="9" fill="#fff" stroke="#b6b0c9"/>`))

// ================================================================
// 3. PIXEL GRAPHICS  (crisp, with optional SMIL frame animation)
// ================================================================
const PAL = {
  k: '#d1338a', K: '#7a3c8c', p: '#ff9ad5', P: '#ff5fb3', w: '#ffffff', l: '#ffd6ef', v: '#c4a6ff',
  b: '#9fd8ff', y: '#ffe36e', g: '#7ed9a0', r: '#ff4f86', s: '#b9bdd2',
}
function pixelGroup(rows, palette = PAL) {
  let rects = ''
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]
      if (c === '.') { x++; continue }
      let len = 1
      while (row[x + len] === c) len++
      rects += `<rect x="${x}" y="${y}" width="${len}" height="1" fill="${palette[c]}"/>`
      x += len
    }
  })
  return rects
}
function pixel(name, frames, { dur = 0.6, palette = PAL, anim = '' } = {}) {
  const w = Math.max(...frames.flat().map((r) => r.length))
  const h = Math.max(...frames.map((f) => f.length))
  let body
  if (frames.length === 1) body = `<g>${pixelGroup(frames[0], palette)}${anim}</g>`
  else {
    const n = frames.length
    body = frames
      .map((f, i) => {
        const vals = frames.map((_, j) => (j === i ? 'inline' : 'none')).join(';')
        return `<g display="${i === 0 ? 'inline' : 'none'}">${pixelGroup(f, palette)}<animate attributeName="display" values="${vals}" dur="${dur * n}s" calcMode="discrete" repeatCount="indefinite"/></g>`
      })
      .join('')
  }
  out('pixel', name, svg(w, h, body, 'shape-rendering="crispEdges" style="image-rendering:pixelated"'))
}
pixel('heart', [[
  '.kkk...kkk.', 'kpppk.kpppk', 'kpwppkppppk', 'kpwpppppppk', 'kppppppppPk',
  '.kpppppPPk.', '..kpppPPk..', '...kpPPk...', '....kPk....', '.....k.....',
]])
pixel('heart-beat', [
  ['.............', '..kkk...kkk..', '.kpppk.kpppk.', '.kpwppkppppk.', '.kpwpppppppk.', '.kppppppppPk.', '..kpppppPPk..', '...kpppPPk...', '....kpPPk....', '.....kPk.....', '......k......', '.............'],
  ['.kkk.....kkk.', 'kpppk...kpppk', 'kpwppk.kppppk', 'kpwwpppppppPk', 'kpwppppppppPk', 'kpppppppppPPk', '.kpppppppPPk.', '..kpppppPPk..', '...kpppPPk...', '....kpPPk....', '.....kPk.....', '......k......'],
], { dur: 0.45 })
pixel('butterfly', [
  ['.kk.......kk.', 'kvvk.....kvvk', 'kvwvk.k.kvwvk', 'kvvvvkkkvvvvk', '.kvvvvkvvvvk.', '..kkkvkvkkk..', '.kppkvkvkppk.', 'kpppkk.kkpppk', 'kppk.....kppk', '.kk.......kk.'],
  ['.............', '....kk.kk....', '...kvvkvvk...', '...kvwkwvk...', '...kvvkvvk...', '....kvkvk....', '....kpkpk....', '...kppkppk...', '...kppkppk...', '....kk.kk....'],
], { dur: 0.35 })
pixel('sparkle', [
  ['.........', '.........', '....w....', '...wpw...', '..wpwpw..', '...wpw...', '....w....', '.........', '.........'],
  ['....k....', '...kwk...', '...kwk...', '.kkwwwkk.', 'kwwwwwwwk', '.kkwwwkk.', '...kwk...', '...kwk...', '....k....'],
  ['.........', '....w....', '....w....', '..wwpww..', '....w....', '....w....', '.........', '.........', '.........'],
], { dur: 0.3 })
pixel('star', [[
  '.....k.....', '....kyk....', '....kyk....', 'kkkkyykkkkk', '.kyyywyyyk.', '..kyyyyyk..', '..kyykyyk..', '.kyyk.kyyk.', '.kyk...kyk.', '.kk.....kk.',
]])
pixel('star-pink', [[
  '.....k.....', '....kpk....', '....kpk....', 'kkkkppkkkkk', '.kpppwpppk.', '..kpppppk..', '..kppkppk..', '.kppk.kppk.', '.kpk...kpk.', '.kk.....kk.',
]])
pixel('arrow', [
  ['.....k......', '.....kk.....', 'kkkkkkpk....', 'kpppppppk...', 'kkkkkkpk....', '.....kk.....', '.....k......'],
  ['.......k....', '.......kk...', '..kkkkkkpk..', '..kpppppppk.', '..kkkkkkpk..', '.......kk...', '.......k....'],
], { dur: 0.4 })
pixel('envelope', [[
  'kkkkkkkkkkkk', 'kkwwwwwwwwkk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk', 'kwwwkPPkwwwk', 'kwwwkPPkwwwk', 'kwwkwwwwkwwk', 'kwkwwwwwwkwk', 'kkkkkkkkkkkk',
]])
pixel('bunny', [[
  '..kk...kk..', '.kwpk.kpwk.', '.kwpk.kpwk.', '.kwpkkkpwk.', 'kwwwwwwwwwk', 'kwwkwwwkwwk', 'kwpwwkwwpwk', 'kwwwkwkwwwk', '.kwwwwwwwk.', '..kkkkkkk..',
]])
pixel('cloud', [[
  '....kkkk......', '..kkwwwwkkk...', '.kwwwwwwwwwkk.', 'kwwwwwwwwwwwwk', 'kwwwwwwwwwwlwk', '.kwwwwwwwwllk.', '..kkkkkkkkkk..',
]])
pixel('cherry', [[
  '......kkk..', '.....kggk..', '.....kgk...', '....kgkgk..', '...kgk..kk.', '..kkk...kgk', '.krrrk.kkkk', 'krwrrrkrrrk', 'krrrrrkwrrk', 'krrrrkkrrrk', '.kkkk..kkk.',
]], {})
pixel('cursor', [[
  'K.........', 'KK........', 'KwK.......', 'KwwK......', 'KwwwK.....', 'KwwwwK....', 'KwwwwwK...', 'KwwwwwwK..', 'KwwwwKKKK.', 'KwKwwK....', 'KK.KwwK...', 'K..KwwK...', '....KK....',
]])
pixel('flower', [[
  '...kk.kk...', '..kwwkwwk..', '..kwwkwwk..', 'kkkkyyykkkk', 'kwwkyPykwwk', 'kwwkyyykwwk', '.kkkkkkkkk.', '..kwwkwwk..', '...kk.kk...', '.....g.....', '....ggg....',
]])
// tiny "loading" bar (animated) for status bar
pixel('loading', [
  ['kkkkkkkkkkkkkkkk', 'kPP...........wk', 'kkkkkkkkkkkkkkkk'],
  ['kkkkkkkkkkkkkkkk', 'kPPPPPP.......wk', 'kkkkkkkkkkkkkkkk'],
  ['kkkkkkkkkkkkkkkk', 'kPPPPPPPPPPP..wk', 'kkkkkkkkkkkkkkkk'],
  ['kkkkkkkkkkkkkkkk', 'kPPPPPPPPPPPPPPk', 'kkkkkkkkkkkkkkkk'],
], { dur: 0.25 })

// ================================================================
// 4. ORNAMENTS
// ================================================================
const pearlDefs = `
  <radialGradient id="op" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f6ecf7"/><stop offset="1" stop-color="#cbb3d9"/></radialGradient>`
function pearlAt(x, y, r) {
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#op)"/><ellipse cx="${(x - r * 0.35).toFixed(1)}" cy="${(y - r * 0.38).toFixed(1)}" rx="${(r * 0.32).toFixed(1)}" ry="${(r * 0.2).toFixed(1)}" fill="#fff"/>`
}
// drooping garland
{
  let pearls = ''
  const W = 420, sag = 54
  for (let i = 0; i <= 30; i++) {
    const t = i / 30
    const x = 10 + t * (W - 20)
    const y = 10 + sag * 4 * t * (1 - t)
    pearls += pearlAt(x, y, i % 5 === 0 ? 7.5 : 5.5)
  }
  out('ornament', 'pearl-garland', svg(W, 80, `<defs>${pearlDefs}</defs>
    <path d="M10 10 Q210 ${10 + sag * 2} 410 10" fill="none" stroke="#d9c6e2" stroke-width="1.2"/>${pearls}`))
}
// tileable straight strand (repeat-x)
out('ornament', 'pearl-strand', svg(36, 18, `<defs>${pearlDefs}</defs>${pearlAt(9, 9, 7)}${pearlAt(27, 9, 7)}`))
out('ornament', 'pearl-strand-v', svg(18, 36, `<defs>${pearlDefs}</defs>${pearlAt(9, 9, 7)}${pearlAt(9, 27, 7)}`))

out('ornament', 'ribbon-bow', svg(160, 130, `
  <defs>
    <linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0ea"/><stop offset=".5" stop-color="#ff7dc0"/><stop offset="1" stop-color="#e0469b"/></linearGradient>
    <linearGradient id="rbs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <path d="M74 60 L44 124 L58 114 L66 128 L84 64Z" fill="url(#rb)" stroke="#c23a85" stroke-opacity=".35"/>
  <path d="M86 60 L116 124 L102 114 L94 128 L76 64Z" fill="url(#rb)" stroke="#c23a85" stroke-opacity=".35"/>
  <path d="M78 54 C60 18 14 6 8 30 C2 54 30 76 78 64Z" fill="url(#rb)" stroke="#c23a85" stroke-opacity=".4"/>
  <path d="M82 54 C100 18 146 6 152 30 C158 54 130 76 82 64Z" fill="url(#rb)" stroke="#c23a85" stroke-opacity=".4"/>
  <path d="M70 52 C54 30 30 22 20 32 C34 30 52 40 66 58Z" fill="#c23a85" opacity=".25"/>
  <path d="M90 52 C106 30 130 22 140 32 C126 30 108 40 94 58Z" fill="#c23a85" opacity=".25"/>
  <path d="M16 26 C24 16 46 18 60 30" stroke="url(#rbs)" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M144 26 C136 16 114 18 100 30" stroke="url(#rbs)" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="66" y="46" width="28" height="26" rx="10" fill="url(#rb)" stroke="#c23a85" stroke-opacity=".5"/>
  <rect x="71" y="50" width="12" height="6" rx="3" fill="#fff" opacity=".75"/>`))

out('ornament', 'ribbon-bow-lilac', svg(160, 130, `
  <defs>
    <linearGradient id="rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e8ff"/><stop offset=".5" stop-color="#c4a6ff"/><stop offset="1" stop-color="#9273e0"/></linearGradient>
  </defs>
  <path d="M74 60 L44 124 L58 114 L66 128 L84 64Z" fill="url(#rl)"/>
  <path d="M86 60 L116 124 L102 114 L94 128 L76 64Z" fill="url(#rl)"/>
  <path d="M78 54 C60 18 14 6 8 30 C2 54 30 76 78 64Z" fill="url(#rl)"/>
  <path d="M82 54 C100 18 146 6 152 30 C158 54 130 76 82 64Z" fill="url(#rl)"/>
  <path d="M16 26 C24 16 46 18 60 30" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="66" y="46" width="28" height="26" rx="10" fill="url(#rl)"/>
  <rect x="71" y="50" width="12" height="6" rx="3" fill="#fff" opacity=".75"/>`))

const holoGrad = (id) => `
  <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffd1f0"/><stop offset=".2" stop-color="#c9f2ff"/><stop offset=".4" stop-color="#fff7c2"/>
    <stop offset=".6" stop-color="#e2c9ff"/><stop offset=".8" stop-color="#bff7e6"/><stop offset="1" stop-color="#ffc2e4"/>
    <animate attributeName="x1" values="0;.4;0" dur="6s" repeatCount="indefinite"/>
  </linearGradient>`
out('ornament', 'holo-star', svg(110, 110, `<defs>${holoGrad('hs')}</defs>
  <path d="${starPath(55, 58, 50, 22)}" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
  <path d="${starPath(55, 58, 50, 22)}" fill="url(#hs)"/>
  <path d="${starPath(55, 58, 34, 15)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>
  ${twinkles([[42, 40, 6], [70, 70, 4]], 99)}`))
out('ornament', 'holo-heart', svg(110, 104, `<defs>${holoGrad('hh')}</defs>
  <g transform="translate(5 4)"><path d="${HEART}" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
  <path d="${HEART}" fill="url(#hh)"/><path d="M22 18 C12 22 10 36 16 44 C18 32 26 24 38 21 C34 16 28 15 22 18Z" fill="#fff" opacity=".8"/></g>
  ${twinkles([[70, 34, 6], [36, 60, 4]], 98)}`))
out('ornament', 'holo-circle', svg(100, 100, `<defs>${holoGrad('hcir')}</defs>
  <circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="42" fill="url(#hcir)"/>
  <circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-dasharray="2 4" stroke-width="2"/>
  ${twinkles([[36, 34, 7]], 97)}`))

out('ornament', 'charm-key', svg(60, 140, `
  <defs><linearGradient id="ck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f93a8"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".6" stop-color="#c3c6d6"/><stop offset="1" stop-color="#7c8098"/></linearGradient></defs>
  <g transform="translate(5 4) scale(.5)"><path d="${HEART}" fill="none" stroke="url(#ck)" stroke-width="12"/></g>
  <rect x="26" y="46" width="8" height="78" rx="3" fill="url(#ck)"/>
  <rect x="34" y="100" width="14" height="7" rx="2" fill="url(#ck)"/><rect x="34" y="114" width="10" height="7" rx="2" fill="url(#ck)"/>
  <circle cx="30" cy="56" r="3" fill="#ff7cc5"/>`))
out('ornament', 'charm-lock', svg(80, 100, `
  <defs><linearGradient id="cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c7cad9"/><stop offset=".6" stop-color="#f4f4fa"/><stop offset="1" stop-color="#8a8ea6"/></linearGradient></defs>
  <path d="M22 44 V28 C22 14 58 14 58 28 V44" fill="none" stroke="url(#cl)" stroke-width="7"/>
  <g transform="translate(6 34) scale(.68)"><path d="${HEART}" fill="url(#cl)" stroke="#8a8ea6" stroke-opacity=".5"/></g>
  <circle cx="40" cy="62" r="4" fill="#7a7e96"/><rect x="38.5" y="62" width="3" height="9" fill="#7a7e96"/>
  <path d="M18 46 C16 54 20 62 24 64" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`))

function tape(name, c, pattern) {
  out('ornament', name, svg(140, 36, `
    <defs><pattern id="tp${name.length}" width="12" height="12" patternUnits="userSpaceOnUse">${pattern}</pattern></defs>
    <path d="M4 4 L136 2 L134 8 L138 14 L134 20 L137 27 L136 34 L4 33 L7 27 L3 20 L7 13 L2 8 Z" fill="${c}" opacity=".78"/>
    <path d="M4 4 L136 2 L134 8 L138 14 L134 20 L137 27 L136 34 L4 33 L7 27 L3 20 L7 13 L2 8 Z" fill="url(#tp${name.length})" opacity=".85"/>
    <rect x="4" y="5" width="130" height="5" fill="#fff" opacity=".35"/>`))
}
tape('tape-pink-dots', '#ffb3dc', '<circle cx="6" cy="6" r="2" fill="#fff"/>')
tape('tape-lilac-stripe', '#d6c2ff', '<rect x="0" y="0" width="6" height="12" fill="#fff" opacity=".45"/>')
tape('tape-check', '#ffd1e9', '<rect x="0" y="0" width="6" height="6" fill="#ff8fcb" opacity=".5"/><rect x="6" y="6" width="6" height="6" fill="#ff8fcb" opacity=".5"/>')
tape('tape-hearts-blue', '#c7e9ff', `<path transform="translate(2 2) scale(.08)" d="${HEART}" fill="#fff"/>`)

out('ornament', 'ribbon-banner', svg(320, 70, `
  <defs><linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2e4"/><stop offset=".5" stop-color="#ff6fb8"/><stop offset="1" stop-color="#e2479c"/></linearGradient></defs>
  <path d="M6 22 L46 22 L46 60 L6 60 L20 41 Z" fill="#c93a89"/><path d="M314 22 L274 22 L274 60 L314 60 L300 41 Z" fill="#c93a89"/>
  <path d="M46 52 L60 60 L60 52Z M274 52 L260 60 L260 52Z" fill="#8d2363"/>
  <rect x="34" y="10" width="252" height="42" rx="4" fill="url(#bn)"/>
  <rect x="38" y="14" width="244" height="6" rx="3" fill="#fff" opacity=".45"/>
  <rect x="40" y="16" width="240" height="30" fill="none" stroke="#fff" stroke-dasharray="4 4" stroke-opacity=".8"/>`))

// scalloped lace edge, tileable horizontally (repeat-x)
out('ornament', 'lace-edge', svg(40, 22, `
  <path d="M0 0 H40 V8 C40 18 30 20 30 12 C30 20 20 22 20 14 C20 22 10 20 10 12 C10 20 0 18 0 8Z" fill="#fff"/>
  <circle cx="10" cy="6" r="2" fill="#ffc7e5"/><circle cx="30" cy="6" r="2" fill="#ffc7e5"/><circle cx="20" cy="9" r="1.4" fill="#ffc7e5"/>`))
out('ornament', 'scallop-edge-pink', svg(24, 12, `<path d="M0 0 H24 V2 C24 10 12 12 12 4 C12 12 0 10 0 2Z" fill="#ff9ad5"/><circle cx="12" cy="3" r="1.4" fill="#fff"/>`))

// heart wings (from the user's reference pixel sheet, vector version)
out('ornament', 'winged-heart', svg(180, 100, `
  <defs>
    <radialGradient id="wh" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd9ef"/><stop offset=".7" stop-color="#ff6fb8"/><stop offset="1" stop-color="#d63a91"/></radialGradient>
    <linearGradient id="ww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f3e6ff"/></linearGradient>
  </defs>
  <g><path d="M62 44 C48 22 22 14 6 24 C16 28 18 34 12 38 C24 38 26 44 18 50 C32 50 38 56 34 62 C48 58 58 54 64 50Z" fill="url(#ww)" stroke="#e7a6d2" stroke-width="2"/>
    <animateTransform attributeName="transform" type="rotate" values="0 62 46;-10 62 46;0 62 46" dur="1.4s" repeatCount="indefinite"/></g>
  <g><path d="M118 44 C132 22 158 14 174 24 C164 28 162 34 168 38 C156 38 154 44 162 50 C148 50 142 56 146 62 C132 58 122 54 116 50Z" fill="url(#ww)" stroke="#e7a6d2" stroke-width="2"/>
    <animateTransform attributeName="transform" type="rotate" values="0 118 46;10 118 46;0 118 46" dur="1.4s" repeatCount="indefinite"/></g>
  <g transform="translate(55 12) scale(.7)"><path d="${HEART}" fill="url(#wh)"/><path d="M22 18 C12 22 10 36 16 44 C18 32 26 24 38 21 C34 16 28 15 22 18Z" fill="#fff" opacity=".9"/></g>`))

// ================================================================
// 5. BACKGROUND TEXTURES (tileable)
// ================================================================
{
  const r = rng(404)
  let s = ''
  for (let i = 0; i < 70; i++) {
    const x = r() * 160, y = r() * 160
    const col = ['#ffffff', '#ffe3f4', '#f2c6ff', '#fff3b8', '#c9eeff'][Math.floor(r() * 5)]
    s += r() < 0.12
      ? `<path d="${SPARK(x, y, 2.5 + r() * 3)}" fill="#fff" opacity="${(0.6 + r() * 0.4).toFixed(2)}"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.4 + r() * 1.1).toFixed(2)}" fill="${col}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`
  }
  out('texture', 'glitter-tile', svg(160, 160, s))
}
out('texture', 'hearts-tile', svg(64, 64, `
  <g fill="#ffffff" opacity=".55"><path transform="translate(6 6) scale(.16)" d="${HEART}"/><path transform="translate(38 38) scale(.16)" d="${HEART}"/></g>
  <g fill="none" stroke="#ff9ad5" stroke-width="5" opacity=".5"><path transform="translate(38 6) scale(.14)" d="${HEART}"/><path transform="translate(6 38) scale(.14)" d="${HEART}"/></g>`))
out('texture', 'stars-tile', svg(80, 80, `
  <path d="${starPath(20, 20, 7, 3)}" fill="#fff" opacity=".7"/><path d="${SPARK(60, 58, 6)}" fill="#fff" opacity=".8"/>
  <circle cx="58" cy="18" r="1.5" fill="#fff"/><circle cx="18" cy="62" r="1.2" fill="#fff"/>`))
out('texture', 'checker-pink', svg(32, 32, `<rect width="32" height="32" fill="#ffe0f1"/><rect width="16" height="16" fill="#ffc6e5"/><rect x="16" y="16" width="16" height="16" fill="#ffc6e5"/>`))
out('texture', 'checker-lilac', svg(24, 24, `<rect width="24" height="24" fill="#f3ecff"/><rect width="12" height="12" fill="#e4d6ff"/><rect x="12" y="12" width="12" height="12" fill="#e4d6ff"/>`))
out('texture', 'halftone', svg(10, 10, `<circle cx="2.5" cy="2.5" r="1.3" fill="#d1338a" opacity=".22"/><circle cx="7.5" cy="7.5" r="1.3" fill="#d1338a" opacity=".22"/>`))
out('texture', 'gingham', svg(24, 24, `<rect width="24" height="24" fill="#fff"/><rect width="12" height="24" fill="#ffb8de" opacity=".45"/><rect width="24" height="12" fill="#ffb8de" opacity=".45"/>`))
out('texture', 'stripes-candy', svg(20, 20, `<rect width="20" height="20" fill="#fff0f8"/><path d="M-5 5 L5 -5 M0 20 L20 0 M15 25 L25 15" stroke="#ffc2e2" stroke-width="5"/>`))
out('texture', 'paper-grain', svg(200, 200, `
  <filter id="pg"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .3  0 0 0 0 .45  0 0 0 .09 0"/></filter>
  <rect width="200" height="200" filter="url(#pg)"/>`))
out('texture', 'lined-paper', svg(40, 24, `<rect width="40" height="24" fill="#fffafd"/><rect y="23" width="40" height="1" fill="#c9dcff"/>`))
out('texture', 'holo-foil', svg(400, 400, `
  <defs>
    <linearGradient id="hf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1f0"/><stop offset=".18" stop-color="#d4f3ff"/><stop offset=".36" stop-color="#fff6c8"/><stop offset=".54" stop-color="#e6d0ff"/><stop offset=".72" stop-color="#c7fbe9"/><stop offset=".9" stop-color="#ffc9e9"/><stop offset="1" stop-color="#e1d4ff"/></linearGradient>
    <filter id="hfn"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .35 0"/></filter>
  </defs>
  <rect width="400" height="400" fill="url(#hf)"/><rect width="400" height="400" filter="url(#hfn)"/>`))

console.log(written.length ? `generated ${written.length} files:\n  ` + written.join('\n  ') : 'nothing to do (all files exist)')
