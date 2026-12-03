// Additive generator for ACT 03 Digital Altar chrome & cyber-sigilism assets.
// Preserves all ACT 01 & ACT 02 art untouched.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'deco', 'altar')
fs.mkdirSync(ROOT, { recursive: true })

const out = (name, svg) => {
  fs.writeFileSync(path.join(ROOT, name + '.svg'), svg.replace(/\n\s+/g, '\n').trim() + '\n')
  console.log('wrote altar/' + name + '.svg')
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`

// 1. Sacred Metal Heart — Core Relic (sculptural liquid chrome pink-silver heart)
out('sacred-metal-heart', svg(220, 220, `
  <defs>
    <radialGradient id="smh-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ff9ad5" stop-opacity=".75"/>
      <stop offset=".55" stop-color="#d7c2ff" stop-opacity=".3"/>
      <stop offset="1" stop-color="#ff9ad5" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="smh-body" x1="0" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".18" stop-color="#f2d5ea"/>
      <stop offset=".38" stop-color="#7c7394"/>
      <stop offset=".48" stop-color="#ffffff"/>
      <stop offset=".62" stop-color="#ff99d3"/>
      <stop offset=".82" stop-color="#5d4d78"/>
      <stop offset="1" stop-color="#f5e6ff"/>
    </linearGradient>
    <linearGradient id="smh-rim" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#9cf2ff" stop-opacity=".7"/>
      <stop offset=".5" stop-color="#ff99d3" stop-opacity=".5"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity=".8"/>
    </linearGradient>
    <linearGradient id="smh-spike" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfc4d9"/><stop offset="1" stop-color="#696e87"/>
    </linearGradient>
  </defs>
  <circle cx="110" cy="112" r="98" fill="url(#smh-glow)"/>
  <!-- cyber-sigilism crown & wing spikes -->
  <path d="M110 8 L116 34 L132 16 L124 44 L144 34 L126 56 L110 48 L94 56 L76 34 L96 44 L88 16 L104 34 Z" fill="url(#smh-spike)" stroke="#585470" stroke-width="1.2"/>
  <path d="M36 66 C14 58 8 42 20 34 C16 46 28 54 44 58 Z M184 66 C206 58 212 42 200 34 C204 46 192 54 176 58 Z" fill="url(#smh-spike)" stroke="#585470" stroke-width="1"/>
  <!-- sculptural liquid chrome heart -->
  <path d="M110 198 C64 162 30 130 30 88 C30 60 51 42 76 42 C92 42 103 51 110 64 C117 51 128 42 144 42 C169 42 190 60 190 88 C190 130 156 162 110 198 Z" fill="url(#smh-body)" stroke="#524a6b" stroke-width="2"/>
  <path d="M110 190 C70 158 40 128 40 90 C40 67 57 52 77 52 C92 52 102 60 110 72 C118 60 128 52 143 52 C163 52 180 67 180 90 C180 128 150 158 110 190 Z" fill="url(#smh-rim)" opacity=".55"/>
  <!-- glossy liquid highlights -->
  <path d="M62 60 C46 66 42 86 48 104 C54 88 64 76 82 70 C78 62 70 58 62 60 Z" fill="#ffffff" opacity=".95"/>
  <path d="M146 58 C160 58 172 68 176 82 C166 74 156 72 142 74 C140 66 142 60 146 58 Z" fill="#ffffff" opacity=".82"/>
  <!-- inner sacred star core -->
  <path d="M110 92 L115 112 L135 117 L115 122 L110 142 L105 122 L85 117 L105 112 Z" fill="#ffffff" opacity=".95"/>
  <circle cx="110" cy="117" r="22" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".8"/>
`))

// 2. Cyber Halo — radial chrome mandala behind the sacred heart
{
  let rays = ''
  for (let i = 0; i < 24; i++) {
    const a = i * 15
    const long = i % 2 === 0
    rays += `<polygon points="180,${long ? 8 : 34} 183,110 177,110" fill="url(#ch-ray)" opacity="${long ? 0.85 : 0.5}" transform="rotate(${a} 180 180)"/>`
  }
  out('cyber-halo', svg(360, 360, `
    <defs>
      <linearGradient id="ch-ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#ffc2e8"/><stop offset="1" stop-color="#9e98b8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="ch-ring" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ff9ad5"/><stop offset=".65" stop-color="#b5ecff"/><stop offset="1" stop-color="#ffffff"/>
      </linearGradient>
    </defs>
    ${rays}
    <circle cx="180" cy="180" r="126" fill="none" stroke="url(#ch-ring)" stroke-width="2.5"/>
    <circle cx="180" cy="180" r="112" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="6 6" opacity=".8"/>
    <circle cx="180" cy="180" r="92" fill="none" stroke="url(#ch-ring)" stroke-width="1.5" opacity=".75"/>
  `))
}

// 3. Chrome Pedestal / Chalice (tiered iridescent chrome altar base)
out('chrome-pedestal', svg(260, 120, `
  <defs>
    <linearGradient id="cp1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8b87a3"/><stop offset=".22" stop-color="#ffffff"/>
      <stop offset=".45" stop-color="#ffc7e8"/><stop offset=".6" stop-color="#ffffff"/>
      <stop offset=".8" stop-color="#a8e6ff"/><stop offset="1" stop-color="#76728f"/>
    </linearGradient>
    <linearGradient id="cp2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e8d4f5"/><stop offset="1" stop-color="#8a82a6"/>
    </linearGradient>
  </defs>
  <!-- chalice bowl -->
  <path d="M74 14 H186 C182 44 162 58 130 58 C98 58 78 44 74 14 Z" fill="url(#cp1)" stroke="#5d5873" stroke-width="1.5"/>
  <ellipse cx="130" cy="14" rx="56" ry="8" fill="url(#cp2)" stroke="#5d5873" stroke-width="1.4"/>
  <ellipse cx="130" cy="14" rx="44" ry="5" fill="#4f295c" opacity=".85"/>
  <!-- stem -->
  <path d="M118 56 H142 L148 76 H112 Z" fill="url(#cp1)" stroke="#5d5873" stroke-width="1.2"/>
  <!-- stepped chrome plinth -->
  <ellipse cx="130" cy="82" rx="68" ry="11" fill="url(#cp1)" stroke="#5d5873" stroke-width="1.4"/>
  <rect x="44" y="84" width="172" height="12" rx="6" fill="url(#cp1)" stroke="#5d5873" stroke-width="1.4"/>
  <rect x="20" y="96" width="220" height="16" rx="8" fill="url(#cp1)" stroke="#5d5873" stroke-width="1.6"/>
  <line x1="36" y1="101" x2="224" y2="101" stroke="#ffffff" stroke-width="2" opacity=".75"/>
`))

// 4. Silver Chrome Chain (tileable horizontal chain link)
out('chrome-chain', svg(80, 26, `
  <defs>
    <linearGradient id="ccl" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9cde0"/><stop offset="1" stop-color="#6e738c"/>
    </linearGradient>
  </defs>
  <rect x="4" y="5" width="36" height="16" rx="8" fill="none" stroke="url(#ccl)" stroke-width="4.5"/>
  <rect x="44" y="5" width="32" height="16" rx="8" fill="none" stroke="url(#ccl)" stroke-width="4.5"/>
  <rect x="28" y="9" width="24" height="8" rx="4" fill="url(#ccl)" stroke="#5d6178" stroke-width="1"/>
`))

// 5. Cyber-sigilism Chrome Filigree (bottom heart tribal ornament)
out('chrome-filigree', svg(260, 74, `
  <defs>
    <linearGradient id="cf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d5d8eb"/><stop offset=".55" stop-color="#ffffff"/><stop offset=".85" stop-color="#8b8fa8"/><stop offset="1" stop-color="#f5e1ff"/>
    </linearGradient>
  </defs>
  <path d="M130 66 C118 46 98 34 74 36 C50 38 30 48 8 40 C26 36 42 26 64 24 C44 18 28 10 14 14 C36 4 64 10 86 24 C100 32 114 26 122 14 C126 24 128 32 130 38 C132 32 134 24 138 14 C146 26 160 32 174 24 C196 10 224 4 246 14 C232 10 216 18 196 24 C218 26 234 36 252 40 C230 48 210 38 186 36 C162 34 142 46 130 66 Z" fill="url(#cf)" stroke="#595d75" stroke-width="1.4"/>
`))
