<script setup lang="ts">
/**
 * RITUAL STAGE — purely visual stage for the 7-stage Digital Possession Ritual.
 * ------------------------------------------------------------------
 * Every node is an aria-hidden replica (no ids, no store bindings).
 * Lean DOM + GPU-only transforms keep every phase at a steady 60fps.
 */
import { IMG, deco } from '../../core/assets'
import type { CloneSpec, FragSpec } from './outbreakLayout'
import { SYS_LINES } from './outbreakLayout'

defineProps<{ clones: CloneSpec[]; frags: FragSpec[]; calm: boolean }>()

const BAR: Record<string, string> = {
  pink: '#ff1787',
  lilac: '#c084ff',
  xp: '#1e7bff',
  duo: '#ff3b2f',
  holo: '#d9b8ff',
  void: '#111016',
}
const BODY: Record<string, string> = {
  pink: '#ffe3f1',
  lilac: '#efe4ff',
  xp: '#ece9d8',
  duo: '#ff6a4d',
  holo: '#f3eaff',
  void: '#1b1720',
}
const NEST = [0, 1, 2]
const SACRED_ICONS = [
  { key: 'heart', src: deco('altar.sacred-metal-heart').src, x: -24, y: -16, s: 128 },
  { key: 'bfly', src: deco('intrusion.butterfly-specimen').src, x: 26, y: -18, s: 118 },
  { key: 'cd', src: deco('intrusion.shattered-cd').src, x: -26, y: 18, s: 112 },
  { key: 'wing', src: deco('ornament.winged-heart').src, x: 25, y: 17, s: 108 },
  { key: 'pixh', src: deco('pixel.heart-beat').src, x: 0, y: -28, s: 56 },
  { key: 'pixb', src: deco('pixel.butterfly').src, x: 0, y: 26, s: 54 },
]
</script>

<template>
  <div class="ob" aria-hidden="true">
    <div class="ob-void" />
    <div class="ob-desk" />
    <!-- 01 LITURGY BOOT: sacred electronic backlight -->
    <div class="ob-backlight" />

    <div class="ob-wins">
      <!-- SOURCE: frozen browser rewritten into ritual liturgy -->
      <div class="ob-src" data-bar="#ff1787" data-body="#ffe3f1" :data-img="IMG.hero.thumb">
        <div class="src-bar">
          <span>✝ Pinkscape Navigator 6.0 — INVOCATION STARTED [WORSHIP MODE]</span>
          <span class="wb"><i>_</i><i>□</i><i>×</i></span>
        </div>
        <div class="src-tabs">
          <span class="on">THIS PAGE NEVER CLOSED ×</span><span>WORSHIP MODE ×</span><span>RELIC RESTORED ×</span><span>untitled ×</span>
        </div>
        <div class="src-addr"><b>LITURGY</b><em>http://www.mimi-pearl.y2k.net/ritual/0x03?do_not_interrupt=1</em><b class="go">AMEN</b></div>
        <div class="src-body">
          <img :src="IMG.hero.src" alt="" />
          <div class="src-liturgy">
            <span class="sl-top">INVOCATION STARTED</span>
            <span class="sl-mid">DO NOT INTERRUPT</span>
          </div>
          <div v-for="n in NEST" :key="n" class="nest" :style="{ '--n': n }">
            <div class="nest-bar">✝ WORSHIP MODE — copy ({{ n + 1 }})</div>
            <img :src="IMG.hero.thumb" alt="" />
          </div>
        </div>
      </div>

      <!-- 02 RECURSIVE DEVOTION / 05 TOTAL POSSESSION: windows & holy cards -->
      <div
        v-for="c in clones"
        :key="c.key"
        class="oc-win"
        :class="[`k-${c.kind}`, `t-${c.tint}`, c.group]"
        :data-img="c.kind === 'holycard' || c.kind === 'browser' ? c.img : ''"
        :data-bar="BAR[c.tint]"
        :data-body="BODY[c.tint]"
        :data-fx="`${c.fromX},${c.fromY},${c.rot}`"
        :style="{ left: c.left + '%', top: c.top + '%', '--w': c.w + 'px', zIndex: c.z }"
      >
        <div v-if="c.kind !== 'url'" class="ow-bar">
          <template v-if="c.kind === 'holycard'">
            <span class="dots">✝ {{ c.seal }}</span><span class="x">×</span>
          </template>
          <template v-else>
            <span>{{
              c.kind === 'browser'
                ? '✝ Pinkscape 6.0 — WORSHIP MODE'
                : c.kind === 'player'
                  ? '♪ sacred_cassette.exe'
                  : c.kind === 'guestbook'
                    ? '✉ PRIVATE PRAYERS'
                    : c.kind === 'error'
                      ? '✝ ERROR IS MY RELIGION'
                      : 'C:\\ALTAR_0x03'
            }}</span>
            <span class="wb"><i>_</i><i>□</i><i>×</i></span>
          </template>
        </div>
        <template v-if="c.kind === 'browser'">
          <div class="ow-addr">INVOCATION STARTED // THIS PAGE NEVER CLOSED</div>
          <div class="ow-imgwrap"><img class="ow-img" :src="c.img" alt="" /></div>
        </template>
        <div v-else-if="c.kind === 'holycard'" class="ow-card">
          <img class="ow-img" :src="c.img" alt="" />
          <span class="hc-seal">{{ c.seal }}</span>
        </div>
        <div v-else-if="c.kind === 'player'" class="ow-player">
          <div class="lcd">♪ electronic_mass.mid <b>∞:∞</b></div>
          <div class="ctl"><i>◄◄</i><i>►</i><i>❚❚</i><i>■</i><i>►►</i></div>
          <div class="prog"><span /></div>
        </div>
        <div v-else-if="c.kind === 'guestbook'" class="ow-gb">
          <p><b>~*sugarbunny*~</b> everything she loved became a relic</p>
          <p><b>lilac_dreamer</b> do not interrupt the shrine ♡</p>
          <p><b>0x03</b> THIS PAGE NEVER CLOSED</p>
        </div>
        <div v-else-if="c.kind === 'error'" class="ow-err">
          <span class="ex">✝</span><strong>RELIC</strong>
        </div>
        <div v-else-if="c.kind === 'url'" class="ow-url"><b>LITURGY</b> RELIC RESTORED · WORSHIP MODE <b class="go">0x03</b></div>
        <pre v-else class="ow-sys">INVOCATION STARTED…
WORSHIP MODE → ACTIVE
DO NOT INTERRUPT → <b>0x03</b></pre>
      </div>
    </div>

    <!-- Invocation text marquee -->
    <div class="ob-sys">
      <div v-for="(l, i) in SYS_LINES" :key="i" class="sys-row" :style="{ top: 10 + i * 22 + '%' }">
        <span>{{ l.repeat(3) }}</span><span>{{ l.repeat(3) }}</span>
      </div>
    </div>

    <!-- 03 SACRED COLOR CORRUPTION / 04 PIXEL EXORCISM canvas & wash -->
    <canvas class="ob-canvas" />
    <div class="ob-wash" />

    <!-- 04 ICON WORSHIP: Digital Rosary strands + Sacred Icons -->
    <div class="ob-rosary">
      <div class="ros-strand rs-1" :style="{ backgroundImage: `url('${deco('ornament.pearl-strand').src}')` }" />
      <div class="ros-strand rs-2" :style="{ backgroundImage: `url('${deco('altar.chrome-chain').src}')` }" />
      <div class="ros-strand rs-3" :style="{ backgroundImage: `url('${deco('ornament.pearl-strand').src}')` }" />
    </div>
    <div class="ob-icons">
      <img
        v-for="ic in SACRED_ICONS"
        :key="ic.key"
        class="sacred-icon"
        :src="ic.src"
        alt=""
        :data-ic="`${ic.x},${ic.y}`"
        :style="{ width: ic.s + 'px' }"
      />
    </div>

    <!-- Freeze exorcism prompt -->
    <div class="ob-freeze-tag"><b>✝</b> DO NOT INTERRUPT — WORSHIP MODE · PIXEL EXORCISM <span>[ RELIC RESTORED ]</span></div>

    <!-- 05 TOTAL POSSESSION fragments -->
    <div class="ob-frags">
      <div
        v-for="f in frags"
        :key="f.key"
        class="ob-frag"
        :class="`fk-${f.kind}`"
        :data-b="`${f.bx},${f.by},${f.rot},${f.scale}`"
        :style="f.w ? { width: f.w + 'px' } : undefined"
      >
        <template v-if="f.kind === 'win'">
          <div class="fw-bar">{{ f.label }} <i>×</i></div>
          <img :src="f.src" alt="" />
        </template>
        <div v-else-if="f.kind === 'holycard'" class="fhcard">
          <img :src="f.src" alt="" />
          <span>{{ f.label }}</span>
        </div>
        <span v-else-if="f.kind === 'text'" class="ft">{{ f.label }}</span>
        <div v-else-if="f.kind === 'pearl' || f.kind === 'chain'" class="fstrand" :style="{ backgroundImage: `url('${f.src}')` }" />
        <img v-else :src="f.src" alt="" />
      </div>
    </div>

    <!-- 06 BLACKOUT MASS -->
    <div class="ob-black">
      <div class="mass-litany">
        <span class="ml-1">THIS PAGE NEVER CLOSED</span>
        <span class="ml-2">EVERYTHING SHE LOVED BECAME A RELIC.</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ob {
  position: absolute;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;
  --f-mono: 'IBM Plex Mono', monospace;
}
.ob-void { position: absolute; inset: 0; background: #05030a; }
.ob-desk {
  position: absolute;
  inset: 0;
  background-color: #ffc6e4;
  background-image:
    linear-gradient(45deg, rgba(255, 79, 168, 0.22) 25%, transparent 25% 75%, rgba(255, 79, 168, 0.22) 75%),
    linear-gradient(45deg, rgba(255, 79, 168, 0.22) 25%, transparent 25% 75%, rgba(255, 79, 168, 0.22) 75%);
  background-size: 36px 36px;
  background-position: 0 0, 18px 18px;
}
.ob-backlight {
  position: absolute;
  inset: -10%;
  background: radial-gradient(circle at 50% 50%, rgba(255, 23, 135, 0.68) 0%, rgba(192, 132, 255, 0.42) 34%, rgba(30, 123, 255, 0.22) 58%, transparent 76%);
  opacity: 0;
}
.ob-wins { position: absolute; inset: 0; }

/* ---------------- source window ---------------- */
.ob-src {
  position: absolute;
  left: 9vw;
  top: 8vh;
  width: 82vw;
  height: 80vh;
  display: flex;
  flex-direction: column;
  background: #ffe3f1;
  border: 2px solid #fff;
  outline: 1.5px solid #4a1636;
  box-shadow: 0 0 40px rgba(255, 23, 135, 0.45), 8px 8px 0 rgba(74, 22, 54, 0.45);
  z-index: 5;
  font: 700 11px var(--f-mono);
  color: #4a1636;
}
.src-bar,
.ow-bar,
.nest-bar,
.fw-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  padding: 3px 6px;
  background: linear-gradient(180deg, #ff86c4, #ff1787 55%, #b80f62);
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.25);
}
.wb { display: inline-flex; gap: 2px; }
.wb i {
  font-style: normal;
  width: 14px;
  height: 13px;
  display: grid;
  place-items: center;
  background: #ece9f2;
  color: #222;
  border: 1px solid #fff;
  border-right-color: #555;
  border-bottom-color: #555;
  font-size: 9px;
  line-height: 1;
}
.src-tabs { display: flex; gap: 2px; padding: 4px 6px 0; background: #ffd0e8; overflow: hidden; }
.src-tabs span { padding: 3px 9px; background: #ffe9f5; border: 1px solid #e79cc4; border-bottom: none; white-space: nowrap; }
.src-tabs .on { background: #fff; color: #ff1787; }
.src-addr { display: flex; gap: 8px; align-items: center; padding: 4px 8px; background: #fff; border-bottom: 1.5px solid #e79cc4; }
.src-addr em { flex: 1; font-style: normal; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #222; }
.go { background: #ff1787; color: #fff; padding: 0 6px; }
.src-body { position: relative; flex: 1; overflow: hidden; }
.src-body > img { width: 100%; height: 100%; object-fit: cover; }
.src-liturgy {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
}
.sl-top,
.sl-mid {
  padding: 5px 14px;
  background: #07050b;
  border: 2px solid #a6ff2e;
  color: #a6ff2e;
  font: 700 13px var(--f-mono);
  letter-spacing: 0.16em;
  opacity: 0;
}
.sl-mid { border-color: #ff1787; color: #fff; background: #ff1787; }
.nest {
  position: absolute;
  left: calc(11% + var(--n) * 10%);
  top: calc(11% + var(--n) * 10%);
  right: calc(11% + var(--n) * 10%);
  bottom: calc(8% + var(--n) * 10%);
  display: flex;
  flex-direction: column;
  border: 2px solid #fff;
  outline: 1.5px solid #4a1636;
  box-shadow: 6px 6px 0 rgba(74, 22, 54, 0.45);
  background: #ffe3f1;
}
.nest img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }

/* ---------------- clones & holy cards ---------------- */
.oc-win {
  position: absolute;
  width: min(var(--w), 72vw);
  background: #ffe3f1;
  border: 2px solid #fff;
  outline: 1.5px solid #1b0d16;
  box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.4);
  font: 700 10px var(--f-mono);
  color: #2b1020;
  visibility: hidden;
  contain: layout style paint;
}
.trail-a,
.trail-b { width: min(var(--w), 62vw); }
.ow-addr,
.ow-url { padding: 3px 6px; background: #fff; border-bottom: 1px solid #c9a; white-space: nowrap; overflow: hidden; }
.ow-url { display: flex; gap: 6px; align-items: center; border: none; }
.ow-imgwrap { overflow: hidden; aspect-ratio: 16 / 9; }
.ow-card { position: relative; overflow: hidden; aspect-ratio: 4 / 3; background: #07050b; }
.ow-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hc-seal {
  position: absolute;
  left: 6px;
  bottom: 6px;
  padding: 2px 7px;
  background: #07050b;
  color: #a6ff2e;
  border: 1px solid #a6ff2e;
  font: 700 9px var(--f-mono);
  letter-spacing: 0.08em;
}
.ow-player { padding: 6px; background: linear-gradient(180deg, #f6e9ff, #e0cbff); }
.lcd { background: #10241a; color: #a6ff2e; padding: 4px 6px; font: 400 14px var(--f-term, monospace); display: flex; justify-content: space-between; }
.ctl { display: flex; gap: 4px; margin: 5px 0; }
.ctl i { font-style: normal; padding: 2px 6px; background: #fff; border: 1px solid #a78bd0; }
.prog { height: 6px; background: #fff; border: 1px solid #a78bd0; }
.prog span { display: block; width: 44%; height: 100%; background: #ff1787; }
.ow-gb { padding: 6px 8px; background: #fffbe9; }
.ow-gb p { margin: 0 0 4px; font: 600 10px/1.3 var(--f-mono); }
.ow-gb b { color: #ff1787; }
.ow-err { display: flex; align-items: center; gap: 14px; padding: 14px 16px; }
.ex {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #e9a6ff 60%, #b06cf0);
  color: #fff;
  font: 900 22px var(--f-mono);
}
.ow-err strong { font: 400 32px/1 'Anton', Impact, sans-serif; letter-spacing: 0.05em; color: #f7d76a; text-shadow: 2px 2px 0 #b07a12; }
.ow-sys { margin: 0; padding: 6px 8px; background: #000; color: #a6ff2e; font: 400 13px/1.15 var(--f-term, monospace); }
.ow-sys b { color: #ff1787; }
.dots { letter-spacing: 1px; }

.t-lilac { background: #efe4ff; }
.t-lilac .ow-bar { background: linear-gradient(180deg, #c7a8ff, #9a6cff); }
.t-xp { background: #ece9d8; }
.t-xp .ow-bar { background: linear-gradient(180deg, #3d7bf5, #1f4fd1 55%, #1a43b8); }
.t-duo { background: #ff1787; outline-color: #fff; border-color: #fff; }
.t-duo .ow-bar { background: #07050b; color: #a6ff2e; text-shadow: none; }
.t-holo { background: linear-gradient(115deg, #ffd1f0, #d4f3ff 22%, #fff6c8 40%, #e6d0ff 58%, #c7fbe9 78%, #ffc9e9); }
.t-holo .ow-bar { background: linear-gradient(90deg, #e9c8ff, #b8e9ff, #ffd8f1); color: #5b3a8a; text-shadow: none; }
.t-void { background: #120d18; color: #ddd; }
.t-void .ow-bar { background: #000; color: #a6ff2e; }

/* ---------------- invocation marquee ---------------- */
.ob-sys { position: absolute; inset: 0; z-index: 200; visibility: hidden; }
.sys-row {
  position: absolute;
  left: 0;
  display: flex;
  white-space: nowrap;
  font: 700 clamp(14px, 2.1vw, 28px) / 1 var(--f-mono);
  color: #fff;
  text-shadow: 3px 0 0 #ff1787, -3px 0 0 #1e7bff;
}
.sys-row:nth-child(2n) { color: #a6ff2e; text-shadow: 2px 2px 0 #000, -3px 0 0 #ff1787; }
.sys-row span { padding-right: 2em; }

/* ---------------- canvas & wash ---------------- */
.ob-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 210; visibility: hidden; image-rendering: pixelated; }
.ob-wash { position: absolute; inset: 0; z-index: 220; visibility: hidden; mix-blend-mode: hard-light; }

/* ---------------- digital rosary & sacred icons ---------------- */
.ob-rosary { position: absolute; inset: 0; z-index: 230; visibility: hidden; }
.ros-strand { position: absolute; left: -10%; width: 120%; height: 22px; background-repeat: repeat-x; background-size: auto 100%; }
.rs-1 { top: 24%; transform: rotate(-9deg); }
.rs-2 { top: 54%; height: 26px; transform: rotate(7deg); }
.rs-3 { top: 79%; transform: rotate(-5deg); }

.ob-icons { position: absolute; inset: 0; z-index: 235; visibility: hidden; }
.sacred-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  filter: drop-shadow(0 0 12px rgba(255, 23, 135, 0.85));
}

.ob-freeze-tag {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 245;
  visibility: hidden;
  transform: translate(-50%, -50%);
  padding: 10px 14px;
  background: #07050b;
  color: #a6ff2e;
  border: 2px solid #ff1787;
  box-shadow: 6px 6px 0 #ff1787;
  font: 700 12px var(--f-mono);
  white-space: nowrap;
}
.ob-freeze-tag b { color: #ff1787; margin-right: 6px; }
.ob-freeze-tag span { margin-left: 8px; padding: 2px 8px; border: 1px solid #a6ff2e; background: #140b1d; color: #fff; }

/* ---------------- fragments ---------------- */
.ob-frags { position: absolute; inset: 0; z-index: 250; }
.ob-frag { position: absolute; left: 50%; top: 50%; visibility: hidden; }
.ob-frag img { display: block; width: 100%; }
.fk-win, .fhcard { background: #ffe3f1; border: 2px solid #fff; outline: 1.5px solid #000; font: 700 9px var(--f-mono); }
.fk-win img, .fhcard img { aspect-ratio: 4 / 3; object-fit: cover; }
.fhcard span { display: block; padding: 2px 5px; background: #07050b; color: #a6ff2e; text-align: center; }
.fw-bar i { font-style: normal; }
.ft {
  display: inline-block;
  padding: 3px 10px;
  background: #ff1787;
  color: #fff;
  font: 400 26px/1.05 'Anton', Impact, sans-serif;
  white-space: nowrap;
  letter-spacing: 0.04em;
}
.ob-frag:nth-child(3n) .ft { background: #a6ff2e; color: #000; }
.ob-frag:nth-child(5n) .ft { background: #000; color: #fff; border: 2px solid #fff; }
.fk-gif img { image-rendering: pixelated; }
.fstrand { height: 24px; background-repeat: repeat-x; background-size: auto 100%; }
.fk-pearl .fstrand { height: 18px; }

/* ---------------- 06 BLACKOUT MASS ---------------- */
.ob-black {
  position: absolute;
  inset: 0;
  z-index: 300;
  background: #05030a;
  visibility: hidden;
  display: grid;
  place-items: center;
}
.mass-litany { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 0 20px; }
.ml-1 { font: 700 13px var(--f-mono); letter-spacing: 0.22em; color: #a6ff2e; opacity: 0; }
.ml-2 { font: 400 clamp(22px, 3.6vw, 44px)/1.05 'Anton', Impact, sans-serif; letter-spacing: 0.06em; color: #ff1787; opacity: 0; text-shadow: 3px 0 0 #1e7bff; }

@media (max-width: 900px) {
  .ob-src { left: 3vw; width: 94vw; top: 10vh; height: 72vh; font-size: 9px; }
  .src-tabs span:nth-child(n + 3) { display: none; }
  .ft { font-size: 19px; }
}
</style>
