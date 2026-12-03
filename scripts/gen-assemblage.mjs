// Additive generator for ACT 03 Experimental Zine / Cyber-Grunge Assemblage SVGs.
// Preserves all ACT 01 & ACT 02 art untouched.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'deco', 'assemblage')
fs.mkdirSync(ROOT, { recursive: true })

const out = (name, svg) => {
  fs.writeFileSync(path.join(ROOT, name + '.svg'), svg.replace(/\n\s+/g, '\n').trim() + '\n')
  console.log('wrote assemblage/' + name + '.svg')
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`

// 1. Brutalist Barcode + Serial Code
{
  const widths = [3,1,2,4,1,2,1,3,2,1,4,2,1,1,3,2,4,1,2,1,3,1,2,3,1,4,1,2,2,1,3]
  let x = 8, bars = ''
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars += `<rect x="${x}" y="8" width="${w * 2}" height="52" fill="#f2ede4"/>`
    x += w * 2 + 2
  })
  out('barcode-relic', svg(220, 82, `
    <rect width="220" height="82" fill="#09070d" stroke="#f2ede4" stroke-width="1.5"/>
    ${bars}
    <text x="10" y="74" font-family="monospace" font-size="9" fill="#a6ff2e" letter-spacing="2">SE04-HOLY-ERR-001</text>
  `))
}

// 2. Acid-Lilac / Electric-Blue Wireframe Globe (Y2K Zine graphic)
{
  const ellipses = [16, 34, 52, 68].map((rx) => `<ellipse cx="80" cy="80" rx="${rx}" ry="72" fill="none" stroke="#c084ff" stroke-width="1.3"/>`).join('')
  const lats = [-48, -24, 0, 24, 48].map((dy) => {
    const rx = Math.sqrt(Math.max(1, 72 * 72 - dy * dy))
    return `<ellipse cx="80" cy="${80 + dy}" rx="${rx.toFixed(1)}" ry="${(rx * 0.24).toFixed(1)}" fill="none" stroke="#1e7bff" stroke-width="1.1"/>`
  }).join('')
  out('wireframe-globe', svg(160, 160, `
    <circle cx="80" cy="80" r="72" fill="rgba(14,10,24,0.65)" stroke="#c084ff" stroke-width="1.8"/>
    ${ellipses}${lats}
    <line x1="8" y1="80" x2="152" y2="80" stroke="#a6ff2e" stroke-width="1" stroke-dasharray="3 3"/>
  `))
}

// 3. Dirty Silver Chrome Barbed-Wire / Sigilism Slash with tiny 4-pt stars
out('barbed-chrome', svg(340, 64, `
  <defs>
    <linearGradient id="bc" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8a8c9c"/><stop offset=".28" stop-color="#ffffff"/>
      <stop offset=".52" stop-color="#b8bac9"/><stop offset=".78" stop-color="#ffffff"/><stop offset="1" stop-color="#6c6e7d"/>
    </linearGradient>
  </defs>
  <path d="M6 36 C70 18 140 50 210 26 C260 12 300 42 334 26" fill="none" stroke="url(#bc)" stroke-width="3.2"/>
  <path d="M10 28 C82 48 156 14 224 40 C272 52 304 18 332 36" fill="none" stroke="url(#bc)" stroke-width="2.2" opacity=".85"/>
  ${[54, 128, 202, 276].map((cx) => `<path d="M${cx} 14 L${cx + 5} 32 L${cx - 8} 48 M${cx - 6} 20 L${cx + 9} 44" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`).join('')}
  ${[[36,16],[94,48],[172,14],[248,50],[310,16]].map(([x,y]) => `<path d="M${x} ${y-6} L${x+1.5} ${y-1.5} L${x+6} ${y} L${x+1.5} ${y+1.5} L${x} ${y+6} L${x-1.5} ${y+1.5} L${x-6} ${y} L${x-1.5} ${y-1.5} Z" fill="#ffffff"/>`).join('')}
`))

// 4. Cyber-Sigilism Chrome Tribal Emblem (bootleg zine chrome slash)
out('cyber-sigil', svg(320, 120, `
  <defs>
    <linearGradient id="cs" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#ff2e97"/>
      <stop offset=".48" stop-color="#e5e7f2"/><stop offset=".72" stop-color="#a6ff2e"/><stop offset="1" stop-color="#9e6bff"/>
    </linearGradient>
  </defs>
  <path d="M160 10 L172 44 L208 18 L184 56 L248 36 L202 68 L308 58 L224 82 L278 106 L186 88 L160 114 L134 88 L42 106 L96 82 L12 58 L118 68 L72 36 L136 56 L112 18 L148 44 Z" fill="url(#cs)" stroke="#09070d" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M160 28 L168 54 L196 48 L174 68 L194 92 L160 78 L126 92 L146 68 L124 48 L152 54 Z" fill="#09070d"/>
`))

// 5. Coarse Xerox Halftone + Diagonal Scan Streaks (tileable overlay)
out('xerox-grain', svg(180, 180, `
  <filter id="xg"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .14 0"/></filter>
  <rect width="180" height="180" filter="url(#xg)"/>
  <line x1="-20" y1="40" x2="200" y2="-10" stroke="#ffffff" stroke-opacity=".08" stroke-width="1"/>
  <line x1="-20" y1="130" x2="200" y2="75" stroke="#ff1f8e" stroke-opacity=".12" stroke-width="1.2"/>
`))
