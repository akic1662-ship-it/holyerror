<script setup lang="ts">
/**
 * OUTBREAK LAYER — purely visual stage for the 6-stage outbreak.
 * ------------------------------------------------------------------
 * Every node here is an aria-hidden replica: no ids, no store bindings,
 * no listeners. The single unified GSAP timeline in Act03Altar.vue drives
 * all of it by class name (.ob-src, .oc-win, .ob-wash, .ob-canvas, .ob-frag …).
 */
import { IMG } from '../../core/assets'
import type { CloneSpec, FragSpec } from './outbreakLayout'
import { SYS_LINES } from './outbreakLayout'

defineProps<{ clones: CloneSpec[]; frags: FragSpec[]; calm: boolean }>()

const BAR: Record<string, string> = {
  pink: '#ff4fa8',
  lilac: '#a77bff',
  xp: '#2457e0',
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
const INV_ZONES = [
  { l: 6, t: 12, w: 28, h: 22 },
  { l: 58, t: 6, w: 34, h: 30 },
  { l: 22, t: 52, w: 40, h: 18 },
  { l: 70, t: 60, w: 26, h: 34 },
  { l: 0, t: 78, w: 46, h: 14 },
  { l: 40, t: 30, w: 18, h: 44 },
]
const NEST = [0, 1, 2, 3]
</script>

<template>
  <div class="ob" aria-hidden="true">
    <!-- RGB channel split filter (feOffset dx animated by the timeline) -->
    <svg class="ob-defs" width="0" height="0">
      <filter id="he-rgb" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset class="fe-r" in="r" dx="0" dy="0" result="ro" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset class="fe-b" in="b" dx="0" dy="0" result="bo" />
        <feBlend in="ro" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="bo" mode="screen" />
      </filter>
    </svg>

    <div class="ob-void" />
    <!-- the corrupted ACT 02 desktop the browser was frozen on -->
    <div class="ob-desk" />

    <div class="ob-wins">
      <!-- SOURCE: the frozen Pinkscape window (with recursive window-in-window) -->
      <div class="ob-src" data-bar="#ff4fa8" data-body="#ffe3f1" :data-img="IMG.hero.thumb">
        <div class="src-bar">
          <span>◆ Pinkscape Navigator 6.0 — MY LITTLE PAGE (Not Responding)</span>
          <span class="wb"><i>_</i><i>□</i><i>×</i></span>
        </div>
        <div class="src-tabs">
          <span class="on">MY LITTLE PAGE ×</span><span>ARCHIVE ×</span><span>ARCHIVE (2) ×</span><span>ARCHIVE (3) ×</span><span>untitled ×</span>
        </div>
        <div class="src-addr"><b>ADDRESS</b><em>http://www.mimi-pearl.y2k.net/archive/untitled/.cache/session_0x03</em><b class="go">GO</b></div>
        <div class="src-body">
          <img :src="IMG.hero.src" alt="" />
          <div v-for="n in NEST" :key="n" class="nest" :style="{ '--n': n }">
            <div class="nest-bar">Pinkscape Navigator 6.0 — copy ({{ n + 1 }})</div>
            <img :src="IMG.hero.thumb" alt="" />
          </div>
        </div>
      </div>

      <!-- VISUAL CLONES (trail-a / trail-b / edge / flood) -->
      <div
        v-for="c in clones"
        :key="c.key"
        class="oc-win"
        :class="[`k-${c.kind}`, `t-${c.tint}`, c.group]"
        :data-img="c.kind === 'photo' || c.kind === 'browser' ? c.img : ''"
        :data-bar="BAR[c.tint]"
        :data-body="BODY[c.tint]"
        :data-fx="`${c.fromX},${c.fromY},${c.rot}`"
        :style="{ left: c.left + '%', top: c.top + '%', '--w': c.w + 'px', zIndex: c.z }"
      >
        <div v-if="c.kind !== 'url'" class="ow-bar">
          <template v-if="c.kind === 'photo'"><span class="dots">• • •</span><span class="x">×</span></template>
          <template v-else>
            <span>{{
              c.kind === 'browser'
                ? '◆ Pinkscape Navigator 6.0'
                : c.kind === 'player'
                  ? '♪ mini_player.exe'
                  : c.kind === 'guestbook'
                    ? '✉ GUESTBOOK.HTM'
                    : c.kind === 'error'
                      ? '⚠ PINKSCAPE ERROR'
                      : 'C:\\ARCHIVE_2004'
            }}</span>
            <span class="wb"><i>_</i><i>□</i><i>×</i></span>
          </template>
        </div>
        <template v-if="c.kind === 'browser'">
          <div class="ow-addr">http://www.mimi-pearl.y2k.net/index.html</div>
          <div class="ow-imgwrap"><img class="ow-img" :src="c.img" alt="" /></div>
        </template>
        <div v-else-if="c.kind === 'photo'" class="ow-imgwrap tall"><img class="ow-img" :src="c.img" alt="" /></div>
        <div v-else-if="c.kind === 'player'" class="ow-player">
          <div class="lcd">♪ starlight diary — Pearl Cassette <b>00:03</b></div>
          <div class="ctl"><i>◄◄</i><i>►</i><i>❚❚</i><i>■</i><i>►►</i></div>
          <div class="prog"><span /></div>
        </div>
        <div v-else-if="c.kind === 'guestbook'" class="ow-gb">
          <p><b>~*sugarbunny*~</b> omg your layout is sooo cute!!!</p>
          <p><b>lilac_dreamer</b> mochi is the cutest kitty ♡</p>
          <p><b>???</b> why are you still here</p>
        </div>
        <div v-else-if="c.kind === 'error'" class="ow-err">
          <span class="ex">✕</span><strong>ERROR</strong>
        </div>
        <div v-else-if="c.kind === 'url'" class="ow-url"><b>ADDRESS</b> http://www.mimi-pearl.y2k.net/?restore=1 <b class="go">GO</b></div>
        <pre v-else class="ow-sys">SESSION 0x03 RESTORING…
COPY WINDOW → OK
COPY WINDOW → OK
COPY WINDOW → <b>OVERFLOW</b></pre>
      </div>
    </div>

    <!-- repeating system text / address bars -->
    <div class="ob-sys">
      <div v-for="(l, i) in SYS_LINES" :key="i" class="sys-row" :style="{ top: 8 + i * 19 + '%' }">
        <span>{{ l.repeat(4) }}</span><span>{{ l.repeat(4) }}</span>
      </div>
    </div>

    <!-- CHROMATIC MELTDOWN overlays -->
    <canvas class="ob-canvas" />
    <div class="ob-wash" />
    <template v-if="!calm">
      <div v-for="(z, i) in INV_ZONES" :key="i" class="ob-inv" :style="{ left: z.l + '%', top: z.t + '%', width: z.w + '%', height: z.h + '%' }" />
      <div class="ob-bw" />
    </template>

    <!-- PIXEL APOCALYPSE freeze tag -->
    <div class="ob-freeze-tag"><b>⚠</b> Pinkscape Navigator 6.0 is not responding. <span>[ WAIT ]</span> <span>[ END NOW ]</span></div>

    <!-- TOTAL COLLAPSE fragments: real elements, never round particles -->
    <div class="ob-frags">
      <div
        v-for="f in frags"
        :key="f.key"
        class="ob-frag"
        :class="`fk-${f.kind}`"
        :data-b="`${f.bx},${f.by},${f.rot},${f.flipX},${f.flipY},${f.scale}`"
        :style="f.w ? { width: f.w + 'px' } : undefined"
      >
        <template v-if="f.kind === 'win'">
          <div class="fw-bar">{{ f.label }} <i>×</i></div>
          <img :src="f.src" alt="" />
        </template>
        <img v-else-if="f.kind === 'photo'" class="fp" :src="f.src" alt="" />
        <span v-else-if="f.kind === 'text'" class="ft">{{ f.label }}</span>
        <div v-else-if="f.kind === 'pearl' || f.kind === 'chain'" class="fstrand" :style="{ backgroundImage: `url('${f.src}')` }" />
        <img v-else :src="f.src" alt="" />
      </div>
    </div>

    <div class="ob-black" />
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
  --f-pixel: 'Silkscreen', monospace;
}
.ob-defs { position: absolute; }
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
  box-shadow: 8px 8px 0 rgba(74, 22, 54, 0.45);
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
  background: linear-gradient(180deg, #ff86c4, #ff4fa8 55%, #e0388f);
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
.src-body > img { width: 100%; height: 100%; object-fit: cover; filter: saturate(1.2) contrast(1.05); }
.nest {
  position: absolute;
  left: calc(10% + var(--n) * 9%);
  top: calc(10% + var(--n) * 9%);
  right: calc(10% + var(--n) * 9%);
  bottom: calc(6% + var(--n) * 9%);
  display: flex;
  flex-direction: column;
  border: 2px solid #fff;
  outline: 1.5px solid #4a1636;
  box-shadow: 6px 6px 0 rgba(74, 22, 54, 0.4);
  background: #ffe3f1;
}
.nest img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }

/* ---------------- clones ---------------- */
.oc-win {
  position: absolute;
  width: min(var(--w), 72vw);
  background: #ffe3f1;
  border: 2px solid #fff;
  outline: 1.5px solid #1b0d16;
  box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.35);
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
.ow-imgwrap.tall { aspect-ratio: 4 / 3; }
.ow-img { width: 100%; height: 100%; object-fit: cover; display: block; transform-origin: 40% 40%; }
.ow-player { padding: 6px; background: linear-gradient(180deg, #f6e9ff, #e0cbff); }
.lcd { background: #10241a; color: #a6ff2e; padding: 4px 6px; font: 400 14px var(--f-term, monospace); display: flex; justify-content: space-between; }
.ctl { display: flex; gap: 4px; margin: 5px 0; }
.ctl i { font-style: normal; padding: 2px 6px; background: #fff; border: 1px solid #a78bd0; }
.prog { height: 6px; background: #fff; border: 1px solid #a78bd0; }
.prog span { display: block; width: 37%; height: 100%; background: #ff4fa8; }
.ow-gb { padding: 6px 8px; background: #fffbe9; }
.ow-gb p { margin: 0 0 4px; font: 600 10px/1.3 var(--f-mono); }
.ow-gb b { color: #ff1787; }
.ow-err { display: flex; align-items: center; gap: 14px; padding: 14px 16px; }
.ex {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #e9a6ff 60%, #b06cf0);
  color: #fff;
  font: 900 26px var(--f-mono);
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.15);
}
.ow-err strong { font: 400 34px/1 'Anton', Impact, sans-serif; letter-spacing: 0.05em; color: #f7d76a; text-shadow: 2px 2px 0 #b07a12; }
.ow-sys { margin: 0; padding: 6px 8px; background: #000; color: #a6ff2e; font: 400 13px/1.15 var(--f-term, monospace); }
.ow-sys b { color: #ff1787; }
.dots { letter-spacing: 2px; }

/* tints */
.t-lilac { background: #efe4ff; }
.t-lilac .ow-bar { background: linear-gradient(180deg, #c7a8ff, #9a6cff); }
.t-xp { background: #ece9d8; }
.t-xp .ow-bar { background: linear-gradient(180deg, #3d7bf5, #1f4fd1 55%, #1a43b8); }
.t-duo { background: #ff6a4d; outline-color: #ff3b2f; border-color: #ffe9e2; }
.t-duo .ow-bar { background: #fff6f2; color: #ff3b2f; text-shadow: none; border-bottom: 2px solid #ff3b2f; }
.t-duo .ow-img { filter: grayscale(1) contrast(1.5) sepia(1) saturate(7) hue-rotate(-26deg); }
.t-holo {
  background: linear-gradient(115deg, #ffd1f0, #d4f3ff 22%, #fff6c8 40%, #e6d0ff 58%, #c7fbe9 78%, #ffc9e9);
}
.t-holo .ow-bar { background: linear-gradient(90deg, #e9c8ff, #b8e9ff, #ffd8f1); color: #5b3a8a; text-shadow: none; }
.t-void { background: #1b1720; color: #ddd; }
.t-void .ow-bar { background: #000; color: #a6ff2e; }

/* ---------------- system text ---------------- */
.ob-sys { position: absolute; inset: 0; z-index: 200; visibility: hidden; }
.sys-row {
  position: absolute;
  left: 0;
  display: flex;
  white-space: nowrap;
  font: 700 clamp(14px, 2.2vw, 30px) / 1 var(--f-mono);
  color: #fff;
  text-shadow: 3px 0 0 #ff1787, -3px 0 0 #1e7bff;
}
.sys-row:nth-child(2n) { color: #a6ff2e; text-shadow: 2px 2px 0 #000, -3px 0 0 #ff1787; }
.sys-row span { padding-right: 2em; }

/* ---------------- chroma ---------------- */
.ob-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 210; visibility: hidden; image-rendering: pixelated; }
.ob-wash { position: absolute; inset: 0; z-index: 220; visibility: hidden; mix-blend-mode: hard-light; }
.ob-inv { position: absolute; z-index: 225; visibility: hidden; background: #fff; mix-blend-mode: difference; }
.ob-bw { position: absolute; inset: 0; z-index: 228; visibility: hidden; background: #000; mix-blend-mode: saturation; }

.ob-freeze-tag {
  position: absolute;
  left: 50%;
  top: 50%;
  z-index: 240;
  visibility: hidden;
  transform: translate(-50%, -50%);
  padding: 10px 14px;
  background: #ece9d8;
  color: #111;
  border: 2px solid #fff;
  outline: 1.5px solid #000;
  box-shadow: 6px 6px 0 #000;
  font: 700 12px var(--f-mono);
  white-space: nowrap;
}
.ob-freeze-tag b { color: #d0103a; margin-right: 6px; }
.ob-freeze-tag span { margin-left: 8px; padding: 2px 8px; border: 1.5px solid #000; background: #fff; }

/* ---------------- fragments ---------------- */
.ob-frags { position: absolute; inset: 0; z-index: 250; perspective: 900px; }
.ob-frag {
  position: absolute;
  left: 50%;
  top: 50%;
  visibility: hidden;
  transform-style: preserve-3d;
  will-change: transform;
}
.ob-frag img { display: block; width: 100%; }
.fk-win { background: #ffe3f1; border: 2px solid #fff; outline: 1.5px solid #000; font: 700 9px var(--f-mono); }
.fk-win img { aspect-ratio: 16 / 10; object-fit: cover; }
.fw-bar i { font-style: normal; }
.fp { aspect-ratio: 3 / 4; object-fit: cover; border: 3px solid #fff; box-shadow: 4px 4px 0 #000; }
.ft {
  display: inline-block;
  padding: 2px 10px;
  background: #ff1787;
  color: #fff;
  font: 400 30px/1.05 'Anton', Impact, sans-serif;
  white-space: nowrap;
  letter-spacing: 0.04em;
}
.ob-frag:nth-child(3n) .ft { background: #a6ff2e; color: #000; }
.ob-frag:nth-child(5n) .ft { background: #000; color: #fff; border: 2px solid #fff; }
.fk-gif img { image-rendering: pixelated; }
.fstrand { height: 26px; background-repeat: repeat-x; background-size: auto 100%; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.6)); }
.fk-pearl .fstrand { height: 18px; }

.ob-black { position: absolute; inset: 0; z-index: 300; background: #000; visibility: hidden; }

@media (max-width: 900px) {
  .ob-src { left: 3vw; width: 94vw; top: 10vh; height: 72vh; font-size: 9px; }
  .src-tabs span:nth-child(n + 3) { display: none; }
  .ft { font-size: 20px; }
}
</style>
