// Additive generator for ACT 02 intrusion preview assets & cute archive folder icon.
// Does NOT touch any existing ACT 01 art.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'deco', 'intrusion')
fs.mkdirSync(ROOT, { recursive: true })

const out = (name, svg) => {
  fs.writeFileSync(path.join(ROOT, name + '.svg'), svg.replace(/\n\s+/g, '\n').trim() + '\n')
  console.log('wrote intrusion/' + name + '.svg')
}

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`

// 1. Cute 2000s pink folder icon for ArchiveExplorer
out('folder-pink', svg(64, 56, `
  <defs>
    <linearGradient id="fp1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9ef"/><stop offset="1" stop-color="#ff92cc"/></linearGradient>
    <linearGradient id="fp2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4fb"/><stop offset=".35" stop-color="#ffb8df"/><stop offset="1" stop-color="#f266b1"/></linearGradient>
  </defs>
  <path d="M4 12 C4 8 7 6 11 6 H25 L30 12 H54 C58 12 60 14 60 18 V46 C60 50 58 52 54 52 H10 C6 52 4 50 4 46 Z" fill="url(#fp1)" stroke="#d93a8a" stroke-width="2"/>
  <rect x="6" y="16" width="52" height="34" rx="4" fill="url(#fp2)" stroke="#d93a8a" stroke-width="1.8"/>
  <rect x="9" y="19" width="46" height="5" rx="2.5" fill="#fff" opacity=".7"/>
  <path d="M32 41 C27 37 23 33 23 29 C23 26 25.5 24 28 24 C29.8 24 31.2 25 32 26.6 C32.8 25 34.2 24 36 24 C38.5 24 41 26 41 29 C41 33 37 37 32 41 Z" fill="#fff" opacity=".9"/>
`))

// 2. Silver metal heart shard (银色金属心脏碎片)
out('metal-heart-shard', svg(120, 120, `
  <defs>
    <linearGradient id="mh" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#d7d8e6"/>
      <stop offset=".45" stop-color="#7f849c"/><stop offset=".52" stop-color="#ffffff"/>
      <stop offset=".75" stop-color="#b9bfd6"/><stop offset="1" stop-color="#5c6178"/>
    </linearGradient>
    <linearGradient id="mhe" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#f7c8ff" stop-opacity=".6"/><stop offset=".5" stop-color="#b5f1ff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <path d="M56 16 C40 6 16 14 14 36 C12 58 34 80 56 104 L62 84 L50 68 L66 52 L54 34 Z" fill="url(#mh)" stroke="#5b6075" stroke-width="1.5"/>
  <path d="M56 16 C40 6 16 14 14 36 C12 58 34 80 56 104 L62 84 L50 68 L66 52 L54 34 Z" fill="url(#mhe)"/>
  <path d="M68 20 C84 10 106 18 106 40 C106 60 88 78 70 96 L74 78 L64 64 L78 48 L66 32 Z" fill="url(#mh)" stroke="#5b6075" stroke-width="1.4" transform="translate(6 -3) rotate(6 86 56)"/>
  <path d="M26 24 C20 30 20 40 24 46 C27 36 33 30 42 26 Z" fill="#fff" opacity=".9"/>
`))

// 3. Translucent butterfly specimen (半透明蝴蝶标本)
out('butterfly-specimen', svg(130, 110, `
  <defs>
    <linearGradient id="bsw" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".75"/>
      <stop offset=".4" stop-color="#e3d5ff" stop-opacity=".55"/>
      <stop offset=".75" stop-color="#c6f0ff" stop-opacity=".5"/>
      <stop offset="1" stop-color="#ffd1ee" stop-opacity=".65"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="118" height="98" rx="4" fill="rgba(255,255,255,0.28)" stroke="#9a95b0" stroke-dasharray="3 3" stroke-width="1.2"/>
  <path d="M65 50 C52 24 26 12 16 20 C8 28 14 48 34 54 C46 58 58 55 64 53 Z" fill="url(#bsw)" stroke="#7c7596" stroke-width="1.2"/>
  <path d="M65 50 C78 24 104 12 114 20 C122 28 116 48 96 54 C84 58 72 55 66 53 Z" fill="url(#bsw)" stroke="#7c7596" stroke-width="1.2"/>
  <path d="M64 56 C46 56 26 66 28 82 C30 94 46 92 56 78 C61 72 63 63 64 56 Z" fill="url(#bsw)" stroke="#7c7596" stroke-width="1.2"/>
  <path d="M66 56 C84 56 104 66 102 82 C100 94 84 92 74 78 C69 72 67 63 66 56 Z" fill="url(#bsw)" stroke="#7c7596" stroke-width="1.2"/>
  <path d="M65 24 V86" stroke="#5f5a75" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="65" cy="52" r="3.5" fill="#d9dce8" stroke="#5f5a75" stroke-width="1.2"/>
  <text x="14" y="98" font-family="monospace" font-size="7" fill="#7c7596">SPECIMEN #04</text>
`))

// 4. Shattered holographic CD (破碎 CD)
out('shattered-cd', svg(140, 140, `
  <defs>
    <linearGradient id="scd" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f5f7ff"/><stop offset=".3" stop-color="#ffc9ea"/>
      <stop offset=".5" stop-color="#bdf2ff"/><stop offset=".75" stop-color="#d7c2ff"/><stop offset="1" stop-color="#b5bacf"/>
    </linearGradient>
    <clipPath id="cdL"><polygon points="0,0 78,0 64,62 82,82 58,140 0,140"/></clipPath>
    <clipPath id="cdR"><polygon points="82,0 140,0 140,140 64,140 88,80 70,60"/></clipPath>
  </defs>
  <g clip-path="url(#cdL)" transform="translate(-3 -2) rotate(-3 70 70)">
    <circle cx="70" cy="70" r="60" fill="url(#scd)" stroke="#8c90a8" stroke-width="1.5"/>
    <circle cx="70" cy="70" r="16" fill="#fff" stroke="#9b9fb5"/>
  </g>
  <g clip-path="url(#cdR)" transform="translate(5 3) rotate(5 70 70)">
    <circle cx="70" cy="70" r="60" fill="url(#scd)" stroke="#8c90a8" stroke-width="1.5"/>
    <circle cx="70" cy="70" r="16" fill="#fff" stroke="#9b9fb5"/>
  </g>
  <polyline points="74,10 64,62 82,82 60,130" fill="none" stroke="#ffffff" stroke-width="2" opacity=".9"/>
`))

// 5. Holographic metal tag (镭射金属标签)
out('holo-metal-tag', svg(150, 52, `
  <defs>
    <linearGradient id="hmt" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#e3d2ff"/>
      <stop offset=".5" stop-color="#c3f4ff"/><stop offset=".75" stop-color="#ffcce8"/><stop offset="1" stop-color="#c8cddf"/>
    </linearGradient>
  </defs>
  <rect x="3" y="4" width="144" height="44" rx="7" fill="url(#hmt)" stroke="#7a7d96" stroke-width="1.8"/>
  <rect x="7" y="8" width="136" height="36" rx="4" fill="none" stroke="#fff" stroke-width="1.2" opacity=".9"/>
  <circle cx="17" cy="26" r="4" fill="#fff" stroke="#7a7d96" stroke-width="1.4"/>
  <text x="30" y="23" font-family="monospace" font-weight="700" font-size="10" fill="#544b70">CACHE://0x02</text>
  <text x="30" y="36" font-family="monospace" font-size="8" fill="#7d588f">SESSION RELIC · 2004</text>
`))

// 6. Unknown photo fragment (不明来源的图片碎片)
out('photo-fragment', svg(130, 110, `
  <defs>
    <linearGradient id="pf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f2e6ff"/><stop offset=".5" stop-color="#d7e4ff"/><stop offset="1" stop-color="#ffd6ee"/>
    </linearGradient>
  </defs>
  <polygon points="8,10 118,4 124,78 96,94 74,84 44,104 12,86" fill="#fff" stroke="#a69eb8" stroke-width="1.5"/>
  <polygon points="15,17 110,12 115,72 93,85 73,77 45,94 19,79" fill="url(#pf)"/>
  <circle cx="64" cy="48" r="24" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>
  <path d="M64 26 L68 44 L86 48 L68 52 L64 70 L60 52 L42 48 L60 44 Z" fill="#fff" opacity=".9"/>
  <line x1="20" y1="62" x2="108" y2="62" stroke="#b9b0cf" stroke-dasharray="4 3" stroke-width="1"/>
`))
