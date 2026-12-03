<script setup lang="ts">
/**
 * ACT 03 — DIGITAL SHRINE ASSEMBLAGE
 * ------------------------------------------------------------------
 * MAXIMALIST CYBERFEMININE x Y2K BOOTLEG INTERNET x EXPERIMENTAL ZINE COLLAGE x CYBER GRUNGE
 *
 * Asymmetric, multi-layered digital relic assemblage built strictly from
 * independent DOM layers inheriting ACT 01 & ACT 02 browser debris, photos,
 * guestbook prayers, CD player, visitor counter, pixel GIFs, chains & pearls.
 *
 * Preserves the 5-stage GSAP Collapse choreography (FREEZE -> OVERLOAD ->
 * DETACH -> COLLAPSE -> REBIRTH -> REVEALED -> EXPLORING) and Relic Inspector.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { IMG, deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import {
  altar,
  ALTAR_RELICS,
  setCollapsePhase,
  enterAltarExplore,
  selectRelic,
  replayCollapse,
  resetAltar,
} from '../../core/altar'
import { allGuestbook, browser, resetAct01 } from '../../state/browser'
import { resetCorruption } from '../../core/corruption'
import { player, track, toggle as toggleAudio, pause as pauseAudio } from '../../state/player'

const rootEl = ref<HTMLElement | null>(null)
let gsapCtx: gsap.Context | null = null

const isRevealed = computed(() => altar.phase === 'REVEALED' || altar.phase === 'EXPLORING')
const activeRelic = computed(() => (altar.selectedRelic ? ALTAR_RELICS[altar.selectedRelic] : null))
const prayers = computed(() => allGuestbook.value.slice(0, 4))
const hitDigits = computed(() => String(browser.hits).padStart(6, '0'))

const chainBg = `url("${deco('altar.chrome-chain').src}")`
const pearlBg = `url("${deco('ornament.pearl-strand').src}")`
const grainBg = `url("${deco('assemblage.xerox-grain').src}")`

const ERROR_CASCADE = [0, 1, 2, 3, 4, 5, 6]

// Subtle mouse parallax (affects select depth layers only)
const px = ref(0)
const py = ref(0)
function onPointerMove(e: PointerEvent) {
  if (!isRevealed.value) return
  px.value = (e.clientX / window.innerWidth - 0.5) * 2
  py.value = (e.clientY / window.innerHeight - 0.5) * 2
}

function killTimeline() {
  if (gsapCtx) {
    gsapCtx.revert()
    gsapCtx = null
  }
}

function setFinalAssemblagePose() {
  if (!rootEl.value) return
  gsapCtx = gsap.context(() => {
    gsap.set('.freeze-veil, .overload-cascade', { autoAlpha: 0 })
    gsap.set('.z-ground, .z-type-back, .z-type-front, .z-layer', {
      autoAlpha: 1,
      x: 0,
      y: 0,
      scale: 1,
    })
  }, rootEl.value)
}

function playFiveStageCollapse() {
  killTimeline()
  if (!rootEl.value) return

  // Stage 1: FREEZE — cut music immediately
  pauseAudio()
  setCollapsePhase('FREEZE')

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    setCollapsePhase('OVERLOAD')
    setCollapsePhase('DETACH')
    setCollapsePhase('COLLAPSE')
    setCollapsePhase('REBIRTH')
    setFinalAssemblagePose()
    setCollapsePhase('REVEALED')
    return
  }

  gsapCtx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        setCollapsePhase('REVEALED')
      },
    })

    // Reset initial states
    gsap.set('.freeze-veil', { autoAlpha: 1 })
    gsap.set('.overload-card', { autoAlpha: 0, scale: 0.72, x: -24, y: 20 })
    gsap.set('.z-ground', { autoAlpha: 0 })
    gsap.set('.z-type-back, .z-type-front', { autoAlpha: 0, y: 30 })
    gsap.set('.z-layer', { autoAlpha: 0, scale: 0.84 })

    // 1. FREEZE (0.0s -> 1.0s)
    tl.to('.freeze-frame', { scale: 1.006, duration: 0.95, ease: 'sine.inOut' }, 0)

    // 2. OVERLOAD (1.0s -> 2.7s)
    tl.add(() => setCollapsePhase('OVERLOAD'), 1.0)
    tl.to('.freeze-veil', { opacity: 0.45, duration: 0.4 }, 1.0)
    tl.to(
      '.overload-card',
      {
        autoAlpha: 1,
        scale: 1,
        x: (i) => (i - 3) * 38,
        y: (i) => (i - 3) * 22,
        rotation: (i) => (i - 3) * 2.6,
        duration: 0.55,
        stagger: 0.08,
        ease: 'back.out(1.3)',
      },
      1.05,
    )

    // 3. DETACH (2.7s -> 4.3s): browser shards & relics detach in waves
    tl.add(() => setCollapsePhase('DETACH'), 2.7)
    tl.to(
      '.overload-card',
      {
        x: (i) => (i % 2 === 0 ? -1 : 1) * (170 + i * 26),
        y: (i) => (i - 3) * 44,
        rotation: (i) => (i % 2 === 0 ? -12 : 11),
        duration: 1.1,
        stagger: 0.06,
        ease: 'power2.inOut',
      },
      2.75,
    )
    tl.to('.freeze-veil', { autoAlpha: 0, duration: 0.75 }, 2.9)
    tl.fromTo(
      '.z-debris',
      { autoAlpha: 0, y: -40, scale: 0.9 },
      { autoAlpha: 0.92, y: 0, scale: 1, duration: 0.85, stagger: 0.1, ease: 'power2.out' },
      3.15,
    )

    // 4. COLLAPSE (4.3s -> 6.0s): void-black zine ground & oversized condensed type slam in
    tl.add(() => setCollapsePhase('COLLAPSE'), 4.3)
    tl.to(
      '.overload-card',
      {
        autoAlpha: 0,
        scale: 0.5,
        x: (i) => (i % 2 === 0 ? -380 : 380),
        y: (i) => (i < 3 ? -220 : 220),
        duration: 0.9,
        stagger: 0.05,
        ease: 'power3.in',
      },
      4.35,
    )
    tl.to('.z-ground', { autoAlpha: 1, duration: 0.95, ease: 'power2.inOut' }, 4.4)
    tl.to('.z-type-back', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 4.75)
    tl.fromTo(
      '.z-core',
      { autoAlpha: 0, scale: 1.12, x: -50, y: 30 },
      { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 1.0, ease: 'power3.out' },
      5.05,
    )

    // 5. REBIRTH (6.0s -> 8.2s): dense asymmetric assemblage locks into layered zine collage
    tl.add(() => setCollapsePhase('REBIRTH'), 6.0)
    tl.fromTo(
      '.z-photo',
      { autoAlpha: 0, scale: 0.82, y: (i) => (i % 2 === 0 ? -36 : 36) },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' },
      6.05,
    )
    tl.to('.z-type-front', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 6.4)
    tl.fromTo(
      '.z-meta, .z-deco',
      { autoAlpha: 0, scale: 0.86, y: 18 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.85, stagger: 0.06, ease: 'power2.out' },
      6.5,
    )
  }, rootEl.value)
}

function returnToAct01() {
  killTimeline()
  pauseAudio()
  resetAct01()
  resetCorruption()
  resetAltar()
}

onMounted(async () => {
  await nextTick()
  if (altar.phase === 'REVEALED' || altar.phase === 'EXPLORING') {
    setFinalAssemblagePose()
  } else {
    playFiveStageCollapse()
  }
})

watch(
  () => altar.replayNonce,
  async () => {
    await nextTick()
    playFiveStageCollapse()
  },
)

onBeforeUnmount(() => killTimeline())
</script>

<template>
  <div
    ref="rootEl"
    class="zine-scene"
    data-act="ACT_03"
    :data-collapse-phase="altar.phase"
    :style="{ '--px': px, '--py': py }"
    v-bind="layerAttrs('chrome', 'altar.root')"
    @pointermove="onPointerMove"
  >
    <!-- ===========================================================
         GROUND: VOID BLACK + XEROX GRAIN + HOT PINK FLASH POCKET + VINTAGE PAPER SLAB
         =========================================================== -->
    <div class="z-ground" aria-hidden="true">
      <div class="zg-void" />
      <div class="zg-hotpink-bleed" />
      <div class="zg-red-burn" />
      <div class="zg-paper-slab" />
      <div class="zg-xerox" :style="{ backgroundImage: grainBg }" />
      <div class="zg-scanlines" />
    </div>

    <!-- ===========================================================
         STAGE 1: FREEZE VEIL
         =========================================================== -->
    <div class="freeze-veil" aria-hidden="true">
      <div class="freeze-frame">
        <div class="ff-bar">
          <span>PINKSCAPE NAVIGATOR 6.0 — [NOT RESPONDING]</span>
          <span>0x03</span>
        </div>
        <div class="ff-body">
          <img :src="IMG.hero.thumb" alt="" class="ff-ghost" />
          <div class="ff-label">FREEZING SESSION MEMORY...</div>
        </div>
      </div>
    </div>

    <!-- ===========================================================
         STAGE 2: OVERLOAD — CASCADING BOOTLEG ERROR WINDOWS
         =========================================================== -->
    <div class="overload-cascade" aria-hidden="true">
      <div v-for="i in ERROR_CASCADE" :key="i" class="overload-card">
        <div class="oc-bar">
          <span>PINKSCAPE ERROR 0x0{{ i + 1 }}</span>
          <span class="oc-btns"><i>_</i><i>□</i><i>×</i></span>
        </div>
        <div class="oc-body">
          <span class="oc-x">✕</span>
          <strong>ERROR</strong>
        </div>
      </div>
    </div>

    <!-- ===========================================================
         DIGITAL SHRINE ASSEMBLAGE (ASYMMETRIC MULTI-LAYERED ZINE COLLAGE)
         =========================================================== -->
    <div class="assemblage">
      <!-- LAYER A (z: 4): OVERSIZED CONDENSED TYPOGRAPHY BEHIND PHOTOS -->
      <div class="z-type-back" aria-hidden="true">
        <div class="mega-word mw-holy">HOLY</div>
        <div class="mega-word mw-error">ERROR</div>
      </div>

      <!-- VERTICAL ROTATED MARGIN TYPOGRAPHY -->
      <div class="z-layer z-meta vert-left hide-m" aria-hidden="true">
        DIGITAL SHRINE ASSEMBLAGE // ARCHIVE-2004 // SESSION_0x03 // DO NOT LOG OFF
      </div>
      <div class="z-layer z-meta vert-right hide-m" aria-hidden="true">
        [01-04] SE04-HOLY-ERR-001 // INTEGRITY:00% // CONDITION:CONSECRATED
      </div>

      <!-- LAYER B (z: 10-16): INHERITED BROWSER WRECKAGE & PHOTO RELICS -->

      <!-- 1. CORE FOCAL RELIC (asymmetric off-center left-mid): PINK CRT RELIQUARY -->
      <button
        class="z-layer z-core relic-crt"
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
        </div>
        <span class="acid-stamp">CORE RELIC // 001</span>
        <span class="mono-cap">DESK_2004.JPG · 1200×896 · PINNED</span>
      </button>

      <!-- 2. TORN TALL PHOTO RELIC (upper-right, overlapping giant 'HOLY'): BEDROOM -->
      <button
        class="z-layer z-photo relic-bedroom"
        data-testid="relic-offering_bedroom"
        @click="selectRelic('offering_bedroom')"
        v-bind="layerAttrs('image', 'altar.offering.bedroom')"
      >
        <img :src="IMG.hero.src" alt="Pink canopy bedroom illustration" />
        <span class="raw-tag pink-tag">MY_LITTLE_ROOM.HTM</span>
      </button>

      <!-- 3. LARGE JAGGED FLASH CUTOUT (lower-right): DECO FLIP PHONE -->
      <button
        class="z-layer z-photo relic-phone"
        data-testid="relic-offering_phone"
        @click="selectRelic('offering_phone')"
        v-bind="layerAttrs('image', 'altar.offering.phone')"
      >
        <img :src="IMG.photos.phone.src" alt="Rhinestone pink flip phone" />
        <span class="raw-tag blue-tag">200_RHINESTONES // UNREAD</span>
      </button>

      <!-- 4. INTIMATE UPPER-LEFT SCAN CLUSTER: MOCHI KITTEN + XEROX SHADOW -->
      <button
        class="z-layer z-photo relic-mochi"
        data-testid="relic-offering_mochi"
        @click="selectRelic('offering_mochi')"
        v-bind="layerAttrs('image', 'altar.offering.mochi')"
      >
        <img class="mochi-ghost" :src="IMG.photos.kitten.thumb" alt="" aria-hidden="true" />
        <img class="mochi-main" :src="IMG.photos.kitten.thumb" alt="Mochi white kitten" />
        <span class="tape-strip">MOCHI.JPG ♡</span>
      </button>

      <!-- 5. BOOTLEG HOT-PINK XEROX PORTRAIT CUTOUT (mid-left, overlapping CRT) -->
      <button
        class="z-layer z-photo relic-avatar hide-m"
        @click="selectRelic('sacred_heart')"
        v-bind="layerAttrs('image', 'altar.offering.avatar')"
      >
        <img :src="IMG.avatar.thumb" alt="mimi avatar xerox scan" />
        <span class="raw-tag dark-tag">~*PINKPEARL_MIMI*~</span>
      </button>

      <!-- 6. NARROW HORIZONTAL STRIP CROP (lower-mid): VANITY MIRROR -->
      <button
        class="z-layer z-photo relic-vanity hide-m"
        @click="selectRelic('offering_phone')"
        v-bind="layerAttrs('image', 'altar.offering.vanity')"
      >
        <img :src="IMG.photos.vanity.thumb" alt="Heart mirror vanity" />
        <span class="raw-tag silver-tag">VANITY_SCAN_04</span>
      </button>

      <!-- 7. INHERITED BROWSER DEBRIS: SLICED URL BAR + BOOKMARKS + TABS -->
      <button
        class="z-layer z-debris debris-url"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.debris.url')"
      >
        <span class="du-lbl">ADDRESS</span>
        <span class="du-val">http://www.mimi-pearl.y2k.net/index.html?session=0x03</span>
        <span class="du-go">GO</span>
      </button>

      <button
        class="z-layer z-debris debris-tabs hide-m"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.debris.tabs')"
      >
        <span class="dt-tab on">MY LITTLE PAGE ×</span>
        <span class="dt-tab">ARCHIVE (1) ×</span>
        <span class="dt-tab">FAVORITES (12) ×</span>
      </button>

      <!-- 8. INHERITED VISITOR COUNTER + MINI PLAYER LCD HARDWARE BLOCK (lower-left) -->
      <button
        class="z-layer z-debris debris-hardware"
        @click="selectRelic('floating_cd')"
        v-bind="layerAttrs('widget', 'altar.debris.hardware')"
      >
        <div class="hw-counter">
          <small>VISITOR_LOG</small>
          <strong>{{ hitDigits }}</strong>
        </div>
        <div class="hw-lcd">
          <span>♪ {{ track.title }} — {{ track.artist }}</span>
          <em>{{ player.playing ? 'PLAYING ECHO' : 'CLICK TO PLAY' }}</em>
        </div>
      </button>

      <!-- 9. FLOATING SHATTERED CD OFFERING (overlapping CRT lower-right edge) -->
      <button
        class="z-layer z-photo relic-cd"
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

      <!-- 10. PRIVATE PRAYERS (INHERITED GUESTBOOK — RAW OVERLAPPING XEROX STRIPS) -->
      <button
        class="z-layer z-meta relic-prayer-1"
        data-testid="relic-private_prayers"
        @click="selectRelic('private_prayers')"
        v-bind="layerAttrs('text', 'altar.prayer.1')"
      >
        <div class="rp-code">[PRAYER_01 // {{ prayers[0]?.name }}]</div>
        <p>“{{ prayers[0]?.message }}”</p>
      </button>

      <button
        class="z-layer z-meta relic-prayer-2 hide-m"
        @click="selectRelic('private_prayers')"
        v-bind="layerAttrs('text', 'altar.prayer.2')"
      >
        <div class="rp-code">[PRAYER_02 // {{ prayers[1]?.name }}]</div>
        <p>“{{ prayers[1]?.message }}”</p>
      </button>

      <!-- LAYER C (z: 22-30): MIXED-MATERIAL ASSEMBLAGE DECORATIONS WEAVING OVER & UNDER -->

      <!-- Draped Diagonal Dirty Silver Chain & Pearl Strand -->
      <div class="z-layer z-deco chain-diag-1" :style="{ backgroundImage: chainBg }" aria-hidden="true" />
      <div class="z-layer z-deco chain-diag-2 hide-m" :style="{ backgroundImage: chainBg }" aria-hidden="true" />
      <div class="z-layer z-deco pearl-slash hide-m" :style="{ backgroundImage: pearlBg }" aria-hidden="true" />

      <!-- Silver Metal Heart Shard (raw metallic relic, NOT a glowing pastel centerpiece) -->
      <button
        class="z-layer z-deco relic-heart-shard"
        aria-label="Inspect Metal Heart Shard"
        @click="selectRelic('sacred_heart')"
        v-bind="layerAttrs('deco', 'altar.heart-shard', { asset: 'intrusion.metal-heart-shard' })"
      >
        <img :src="deco('intrusion.metal-heart-shard').src" alt="" />
      </button>

      <!-- Translucent Butterfly Specimen + ACT 01 Pixel GIF Ghosts -->
      <button
        class="z-layer z-deco relic-specimen"
        data-testid="relic-butterfly_specimen"
        aria-label="Inspect Butterfly Specimen"
        @click="selectRelic('butterfly_specimen')"
        v-bind="layerAttrs('deco', 'altar.specimen', { asset: 'intrusion.butterfly-specimen' })"
      >
        <img :src="deco('intrusion.butterfly-specimen').src" alt="" />
      </button>

      <img class="z-layer z-deco gif-ghost-1" :src="deco('pixel.butterfly').src" alt="" aria-hidden="true" />
      <img class="z-layer z-deco gif-ghost-2" :src="deco('pixel.heart-beat').src" alt="" aria-hidden="true" />
      <img class="z-layer z-deco bow-cutout" :src="deco('ornament.ribbon-bow').src" alt="" aria-hidden="true" />

      <!-- Zine Graphic Collisions: Wireframe Globe, Barcode, Barbed Chrome, Cyber-Sigil -->
      <img class="z-layer z-deco zine-globe hide-m" :src="deco('assemblage.wireframe-globe').src" alt="" aria-hidden="true" />
      <img class="z-layer z-deco zine-barcode" :src="deco('assemblage.barcode-relic').src" alt="" aria-hidden="true" />
      <img class="z-layer z-deco zine-barbed hide-m" :src="deco('assemblage.barbed-chrome').src" alt="" aria-hidden="true" />
      <img class="z-layer z-deco zine-sigil" :src="deco('assemblage.cyber-sigil').src" alt="" aria-hidden="true" />

      <!-- Brutalist Monospace System Telemetry Block (upper-left void pocket) -->
      <div class="z-layer z-meta sys-block hide-m" aria-hidden="true">
        <div>[01-02] E [3V3R51NC3]</div>
        <div>SE04-ARCHIVE-2004</div>
        <div>INTEGRITY // 00%</div>
        <div class="sys-green">CONDITION: CONSECRATED</div>
        <div class="sys-pink">HTML_RELICS: MOUNTED</div>
      </div>

      <!-- LAYER D (z: 32): FOREGROUND CROPPED TYPOGRAPHY OVERLAPPING PHOTOS -->
      <div class="z-type-front" aria-hidden="true">
        <span class="front-slash">NO. 001 // BOOTLEG RELIC</span>
      </div>
    </div>

    <!-- ===========================================================
         PHASE TELEMETRY PILL (during 5-stage Collapse playback)
         =========================================================== -->
    <div v-if="!isRevealed" class="phase-pill" data-testid="collapse-phase-indicator">
      <span class="pp-dot" />
      <span>COLLAPSE // {{ altar.phase }}</span>
    </div>

    <!-- ===========================================================
         REVEAL OVERLAY (Brutalist Zine Poster Masthead — NOT a rounded mobile card!)
         =========================================================== -->
    <Transition name="page">
      <div v-if="altar.phase === 'REVEALED'" class="reveal-overlay" data-testid="altar-reveal-overlay">
        <div class="reveal-slab">
          <div class="rv-top">
            <span class="rv-num">NO. 001 // DIGITAL SHRINE ASSEMBLAGE · 2004</span>
            <span class="rv-code">0x03</span>
          </div>
          <h1 class="rv-title">HOLY ERROR</h1>
          <p class="rv-quote">“EVERYTHING WE LOVED ONLINE BECOMES A RELIC.”</p>
          <div class="rv-actions">
            <button class="z-btn hot" data-testid="enter-the-altar" @click="enterAltarExplore">
              ENTER THE ALTAR →
            </button>
            <button class="z-btn ghost" data-testid="replay-collapse" @click="replayCollapse">
              ↻ REPLAY COLLAPSE
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ===========================================================
         MINIMAL BRUTALIST TOP BAR (when exploring)
         =========================================================== -->
    <header v-if="altar.phase === 'EXPLORING'" class="explore-bar" data-testid="altar-explore-bar">
      <div class="eb-left">
        <strong>HOLY ERROR</strong>
        <span class="hide-m">NO. 001 // DIGITAL SHRINE ASSEMBLAGE</span>
      </div>
      <div class="eb-hint hide-m">[CLICK ANY RELIC / PHOTO / DEBRIS TO INSPECT]</div>
      <div class="eb-btns">
        <button class="z-btn ghost sm" data-testid="replay-collapse-bar" @click="replayCollapse">↻ REPLAY</button>
        <button class="z-btn hot sm" data-testid="return-act01" @click="returnToAct01">← ACT 01</button>
      </div>
    </header>

    <!-- ===========================================================
         RELIC INSPECTOR MODAL (raw archival zine dossier)
         =========================================================== -->
    <Transition name="page">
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
    </Transition>
  </div>
</template>

<style scoped>
.zine-scene {
  --void: #09070d;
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

/* =========================================================
   GROUND: VOID BLACK + HOT PINK BURN + VINTAGE PAPER SLAB
   ========================================================= */
.z-ground {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.zg-void {
  position: absolute;
  inset: 0;
  background: var(--void);
}
.zg-hotpink-bleed {
  position: absolute;
  right: -8%;
  top: 6%;
  width: 56vw;
  height: 62vh;
  background: radial-gradient(ellipse at 55% 45%, rgba(255, 23, 135, 0.58) 0%, rgba(138, 13, 50, 0.34) 44%, transparent 72%);
  filter: contrast(1.4);
}
.zg-red-burn {
  position: absolute;
  left: -6%;
  bottom: -8%;
  width: 44vw;
  height: 44vh;
  background: radial-gradient(circle, rgba(138, 13, 50, 0.45) 0%, transparent 68%);
}
.zg-paper-slab {
  position: absolute;
  left: -2%;
  top: 12%;
  width: 34vw;
  height: 52vh;
  background: var(--paper);
  opacity: 0.94;
  clip-path: polygon(0 4%, 92% 0, 96% 24%, 88% 49%, 98% 78%, 82% 100%, 0 96%);
  transform: rotate(-3deg);
}
.zg-xerox {
  position: absolute;
  inset: 0;
  background-size: 180px 180px;
  opacity: 0.72;
  mix-blend-mode: screen;
}
.zg-scanlines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0 1px, transparent 1px 4px);
}

/* =========================================================
   STAGE 1-2: FREEZE & OVERLOAD
   ========================================================= */
.freeze-veil {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  background: rgba(15, 8, 22, 0.92);
  pointer-events: none;
}
.freeze-frame {
  width: min(700px, 90vw);
  border: 2px solid var(--hotpink);
  background: #1a0d1f;
  box-shadow: 0 24px 60px rgba(255, 23, 135, 0.35);
}
.ff-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 10px;
  background: var(--hotpink);
  color: #fff;
  font: 700 10px var(--f-mono);
}
.ff-body {
  position: relative;
  height: 290px;
  display: grid;
  place-items: center;
}
.ff-ghost {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.38;
  filter: grayscale(0.7) contrast(1.4);
}
.ff-label {
  position: absolute;
  padding: 7px 14px;
  background: var(--void);
  border: 1.5px solid var(--agreen);
  color: var(--agreen);
  font: 700 11px var(--f-mono);
  letter-spacing: 0.1em;
}

.overload-cascade {
  position: absolute;
  inset: 0;
  z-index: 55;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.overload-card {
  position: absolute;
  width: min(360px, 82vw);
  border: 2px solid var(--paper);
  background: linear-gradient(135deg, #f2ede4, #ff85c8 50%, #c084ff);
  box-shadow: 8px 8px 0 var(--void);
}
.oc-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 8px;
  background: var(--void);
  color: var(--agreen);
  font: 700 10px var(--f-mono);
}
.oc-btns { display: flex; gap: 3px; }
.oc-btns i {
  font-style: normal;
  width: 14px;
  height: 14px;
  display: grid;
  place-items: center;
  background: var(--silver);
  color: var(--void);
  font-size: 9px;
}
.oc-body {
  padding: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.oc-x {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: var(--hotpink);
  border: 2px solid var(--void);
  color: #fff;
  font: 700 22px var(--f-mono);
}
.oc-body strong {
  font: 400 42px/1 var(--f-cond);
  color: var(--void);
  letter-spacing: 0.04em;
}

/* =========================================================
   ASSEMBLAGE CANVAS
   ========================================================= */
.assemblage {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 10;
}

/* Oversized Condensed Architectural Typography */
.z-type-back {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  transform: translate(calc(var(--px, 0) * -10px), calc(var(--py, 0) * -8px));
  transition: transform 0.25s ease-out;
}
.mega-word {
  position: absolute;
  font-family: var(--f-cond);
  font-size: clamp(130px, 23vw, 330px);
  line-height: 0.82;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  white-space: nowrap;
}
.mw-holy {
  left: -1.5%;
  top: -3%;
  color: var(--hotpink);
  text-shadow: 6px 6px 0 var(--void);
  opacity: 0.94;
}
.mw-error {
  right: -2%;
  bottom: 4%;
  color: transparent;
  -webkit-text-stroke: 3px var(--silver);
  opacity: 0.72;
}

.vert-left,
.vert-right {
  position: absolute;
  z-index: 26;
  font: 700 9.5px var(--f-mono);
  letter-spacing: 0.16em;
  writing-mode: vertical-rl;
  pointer-events: none;
}
.vert-left {
  left: 8px;
  top: 14%;
  color: var(--void);
  background: var(--agreen);
  padding: 10px 3px;
}
.vert-right {
  right: 8px;
  bottom: 10%;
  color: var(--silver);
  opacity: 0.85;
}

/* =========================================================
   CORE FOCAL RELIC (ASYMMETRIC OFF-CENTER PINK CRT RELIQUARY)
   ========================================================= */
.relic-crt {
  position: absolute;
  left: 24%;
  top: 19%;
  width: min(460px, 40vw);
  z-index: 16;
  padding: 0;
  background: var(--void);
  border: 2.5px solid var(--paper);
  box-shadow:
    12px 12px 0 var(--hotpink),
    -6px -6px 0 rgba(192, 132, 255, 0.65);
  transform: rotate(-2.4deg) translate(calc(var(--px, 0) * 6px), calc(var(--py, 0) * 5px));
  transition: transform 0.25s ease-out, box-shadow 0.2s;
  text-align: left;
}
.relic-crt:hover {
  z-index: 36;
  box-shadow: 16px 16px 0 var(--agreen), -6px -6px 0 var(--hotpink);
}
.crt-chrome-strip {
  display: flex;
  justify-content: space-between;
  padding: 5px 9px;
  background: linear-gradient(90deg, var(--hotpink), #b8296f 65%, var(--void));
  color: #fff;
  font: 700 9.5px var(--f-mono);
  letter-spacing: 0.06em;
}
.crt-img-wrap {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 3;
}
.crt-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: contrast(1.18) saturate(1.15);
}
.crt-scan {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(180deg, rgba(255, 23, 135, 0.08) 0 2px, transparent 2px 6px);
  pointer-events: none;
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
.mono-cap {
  display: block;
  padding: 5px 8px;
  background: var(--void);
  color: var(--silver);
  font: 700 9px var(--f-mono);
  letter-spacing: 0.08em;
}

/* =========================================================
   ASYMMETRIC, IRREGULARLY CROPPED PHOTO RELICS (NO WHITE ROUNDED CARDS)
   ========================================================= */
.z-photo {
  position: absolute;
  padding: 0;
  border: none;
  background: transparent;
  text-align: left;
  transition: filter 0.2s, transform 0.25s ease-out;
}
.z-photo:hover {
  z-index: 38 !important;
  filter: contrast(1.12) brightness(1.06);
}
.raw-tag {
  position: absolute;
  padding: 2px 7px;
  font: 700 9px var(--f-mono);
  letter-spacing: 0.07em;
  white-space: nowrap;
}
.pink-tag { background: var(--hotpink); color: #fff; bottom: -8px; left: -6px; }
.blue-tag { background: var(--eblue); color: #fff; top: 10px; left: -14px; transform: rotate(4deg); }
.dark-tag { background: var(--void); color: var(--agreen); bottom: 4px; right: -8px; border: 1px solid var(--agreen); }
.silver-tag { background: var(--silver); color: var(--void); top: -9px; right: 6px; }

/* Bedroom tall torn cutout (upper-right, overlapping HOLY) */
.relic-bedroom {
  right: 11%;
  top: 5%;
  width: min(295px, 24vw);
  z-index: 12;
  transform: rotate(3.2deg) translate(calc(var(--px, 0) * -6px), calc(var(--py, 0) * 6px));
}
.relic-bedroom img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  clip-path: polygon(2% 0, 100% 3%, 97% 95%, 82% 100%, 0 97%, 3% 48%);
  filter: contrast(1.12) saturate(1.2);
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.7);
}

/* Deco Flip Phone jagged cutout (lower-right, dramatic tilt) */
.relic-phone {
  right: 4.5%;
  bottom: 9%;
  width: min(230px, 19vw);
  z-index: 21;
  transform: rotate(-9.5deg) translate(calc(var(--px, 0) * 10px), calc(var(--py, 0) * -7px));
}
.relic-phone img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  clip-path: polygon(0 4%, 94% 0, 100% 88%, 86% 100%, 4% 94%);
  border: 2px solid var(--paper);
  filter: contrast(1.22);
}

/* Mochi intimate scan + xerox offset ghost (upper-left dense cluster) */
.relic-mochi {
  left: 5%;
  top: 16%;
  width: min(176px, 14vw);
  z-index: 19;
  transform: rotate(-6.5deg);
}
.mochi-ghost {
  position: absolute;
  inset: 0;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  transform: translate(9px, 9px);
  filter: grayscale(1) contrast(2.2) opacity(0.55);
  pointer-events: none;
}
.mochi-main {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border: 2px solid var(--void);
  filter: contrast(1.15);
}
.tape-strip {
  position: absolute;
  top: -10px;
  left: 16%;
  padding: 2px 10px;
  background: rgba(255, 23, 135, 0.88);
  color: #fff;
  font: 700 8.5px var(--f-mono);
  transform: rotate(3deg);
}

/* Bootleg hot-pink xerox avatar cutout (mid-left, colliding with CRT) */
.relic-avatar {
  left: 9.5%;
  top: 44%;
  width: 162px;
  z-index: 20;
  transform: rotate(5.5deg);
}
.relic-avatar img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  clip-path: polygon(5% 0, 100% 2%, 95% 100%, 0 94%);
  filter: contrast(1.35) saturate(1.45) hue-rotate(-8deg);
  border: 2px solid var(--hotpink);
}

/* Vanity narrow horizontal film crop (lower-mid) */
.relic-vanity {
  left: 33%;
  bottom: 5.5%;
  width: 268px;
  z-index: 15;
  transform: rotate(2.2deg);
}
.relic-vanity img {
  width: 100%;
  height: 92px;
  object-fit: cover;
  border-top: 3px dashed var(--paper);
  border-bottom: 3px dashed var(--paper);
  filter: contrast(1.2) saturate(0.85);
}

/* Shattered Holographic CD Offering (overlapping CRT lower-right) */
.relic-cd {
  left: 52%;
  top: 52%;
  width: 132px;
  z-index: 24;
}
.cd-wrap {
  position: relative;
  width: 124px;
  height: 124px;
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.8));
}
.cd-wrap.spin { animation: spin 5s linear infinite; }
.cd-disc { width: 100%; height: 100%; }
.cd-art {
  position: absolute;
  inset: 34px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--paper);
}

/* =========================================================
   INHERITED BROWSER DEBRIS (SLICED, ROTATED, COLLIDING)
   ========================================================= */
.z-debris {
  position: absolute;
  z-index: 23;
  text-align: left;
  transition: transform 0.2s;
}
.z-debris:hover { z-index: 38; }

.debris-url {
  left: 16%;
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
  transform: rotate(-4.2deg);
  max-width: 82vw;
}
.du-lbl { color: var(--hotpink); }
.du-val { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.du-go { padding: 1px 6px; background: var(--hotpink); color: #fff; }

.debris-tabs {
  right: 3%;
  top: 34%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: none;
  border: none;
  padding: 0;
  transform: rotate(7deg);
}
.dt-tab {
  padding: 4px 10px;
  background: var(--void);
  color: var(--silver);
  border: 1.5px solid var(--silver);
  font: 700 9px var(--f-mono);
  box-shadow: 4px 4px 0 var(--hotpink);
}
.dt-tab.on { background: var(--hotpink); color: #fff; border-color: var(--paper); }

.debris-hardware {
  left: 3.5%;
  bottom: 7%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
  background: var(--void);
  border: 2px solid var(--silver);
  box-shadow: 6px 6px 0 var(--lilac);
  transform: rotate(-3deg);
  width: 244px;
}
.hw-counter {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px dashed var(--silver);
  padding-bottom: 4px;
}
.hw-counter small { font: 700 8.5px var(--f-mono); color: var(--silver); }
.hw-counter strong { font: 400 24px/1 var(--f-term); color: var(--hotpink); letter-spacing: 0.14em; }
.hw-lcd {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font: 700 9.5px var(--f-mono);
  color: var(--agreen);
}
.hw-lcd em { font-style: normal; font-size: 8.5px; color: var(--lilac); }

/* Private Prayers (raw overlapping xerox/paper strips) */
.relic-prayer-1,
.relic-prayer-2 {
  position: absolute;
  z-index: 25;
  width: 246px;
  padding: 8px 10px;
  border: 1.5px solid var(--void);
  text-align: left;
}
.relic-prayer-1 {
  left: 56%;
  top: 28%;
  background: var(--paper);
  color: var(--void);
  box-shadow: 6px 6px 0 var(--void);
  transform: rotate(-2.8deg);
}
.relic-prayer-2 {
  left: 14%;
  bottom: 22%;
  background: var(--void);
  color: var(--paper);
  border-color: var(--hotpink);
  box-shadow: -5px 5px 0 var(--dred);
  transform: rotate(3.4deg);
}
.rp-code {
  font: 700 8.5px var(--f-mono);
  color: var(--hotpink);
  margin-bottom: 3px;
}
.relic-prayer-1 p,
.relic-prayer-2 p {
  margin: 0;
  font: 600 11px/1.35 var(--f-mono);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* =========================================================
   MIXED-MATERIAL COLLAGE DECORATIONS (CHAINS, SPECIMEN, SIGILS)
   ========================================================= */
.z-deco {
  position: absolute;
  pointer-events: none;
  z-index: 27;
}
.chain-diag-1 {
  left: -6%;
  top: 38%;
  width: 68vw;
  height: 26px;
  background-repeat: repeat-x;
  transform: rotate(-18deg) translate(calc(var(--px, 0) * 14px), calc(var(--py, 0) * 10px));
  filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.85)) contrast(1.25);
  z-index: 22;
}
.chain-diag-2 {
  right: -8%;
  bottom: 24%;
  width: 52vw;
  height: 26px;
  background-repeat: repeat-x;
  transform: rotate(22deg) translate(calc(var(--px, 0) * -14px), calc(var(--py, 0) * -8px));
  filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.85));
  z-index: 26;
}
.pearl-slash {
  left: 20%;
  top: 14%;
  width: 34vw;
  height: 18px;
  background-repeat: repeat-x;
  transform: rotate(11deg);
  z-index: 22;
}
.relic-heart-shard {
  pointer-events: auto;
  background: none;
  border: none;
  padding: 0;
  left: 48%;
  top: 13%;
  width: 94px;
  z-index: 28;
  transform: rotate(14deg);
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.85));
  animation: float 6s ease-in-out infinite;
}
.relic-specimen {
  pointer-events: auto;
  background: none;
  border: none;
  padding: 0;
  left: 61%;
  top: 40%;
  width: 118px;
  z-index: 27;
  transform: rotate(-12deg);
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.7));
}
.gif-ghost-1 {
  left: 21%;
  top: 63%;
  width: 38px;
  image-rendering: pixelated;
  filter: drop-shadow(3px 0 0 var(--eblue)) drop-shadow(-3px 0 0 var(--hotpink));
}
.gif-ghost-2 {
  right: 26%;
  top: 22%;
  width: 34px;
  image-rendering: pixelated;
  filter: drop-shadow(2px 0 0 var(--agreen));
}
.bow-cutout {
  left: 36%;
  top: 14%;
  width: 72px;
  transform: rotate(-19deg);
  z-index: 29;
  filter: contrast(1.2) drop-shadow(4px 6px 0 var(--void));
}
.zine-globe {
  right: 22%;
  top: 52%;
  width: 128px;
  z-index: 9;
  opacity: 0.9;
}
.zine-barcode {
  left: 29%;
  bottom: 19%;
  width: 164px;
  z-index: 26;
  transform: rotate(-4deg);
}
.zine-barbed {
  left: 46%;
  bottom: 16%;
  width: 260px;
  z-index: 28;
  transform: rotate(-7deg);
}
.zine-sigil {
  left: 2%;
  top: 64%;
  width: 230px;
  z-index: 28;
  transform: rotate(-6deg);
  filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.8));
}

.sys-block {
  position: absolute;
  left: 3.5%;
  top: 4%;
  z-index: 26;
  font: 700 9.5px/1.45 var(--f-mono);
  color: var(--silver);
  background: rgba(9, 7, 13, 0.86);
  padding: 6px 8px;
  border-left: 3px solid var(--hotpink);
  pointer-events: none;
}
.sys-green { color: var(--agreen); }
.sys-pink { color: var(--hotpink); }

.z-type-front {
  position: absolute;
  right: 3%;
  top: 5%;
  z-index: 32;
  pointer-events: none;
}
.front-slash {
  display: inline-block;
  padding: 3px 10px;
  background: var(--void);
  color: var(--paper);
  border: 1.5px solid var(--hotpink);
  font: 700 10px var(--f-mono);
  letter-spacing: 0.14em;
}

/* =========================================================
   PHASE PILL, BRUTALIST REVEAL SLAB, TOP BAR & DOSSIER MODAL
   ========================================================= */
.phase-pill {
  position: fixed;
  left: 50%;
  bottom: 20px;
  translate: -50% 0;
  z-index: 70;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: var(--void);
  border: 1.5px solid var(--agreen);
  color: var(--agreen);
  font: 700 10px var(--f-mono);
  letter-spacing: 0.1em;
}
.pp-dot { width: 7px; height: 7px; background: var(--hotpink); }

.reveal-overlay {
  position: fixed;
  inset: 0;
  z-index: 75;
  display: flex;
  align-items: flex-end;
  justify-content: flex-start;
  padding: 28px 32px;
  pointer-events: none;
}
.reveal-slab {
  pointer-events: auto;
  width: min(460px, 92vw);
  padding: 16px 20px 18px;
  background: rgba(9, 7, 13, 0.92);
  border: 2px solid var(--paper);
  box-shadow: 10px 10px 0 var(--hotpink);
}
.rv-top {
  display: flex;
  justify-content: space-between;
  font: 700 9.5px var(--f-mono);
  color: var(--agreen);
  letter-spacing: 0.1em;
}
.rv-code { color: var(--hotpink); }
.rv-title {
  margin: 4px 0 4px;
  font: 400 clamp(44px, 6vw, 68px) / 0.92 var(--f-cond);
  letter-spacing: 0.03em;
  color: var(--paper);
  text-shadow: 4px 4px 0 var(--hotpink);
}
.rv-quote {
  margin: 0 0 14px;
  font: 700 10.5px/1.4 var(--f-mono);
  color: var(--silver);
  letter-spacing: 0.05em;
}
.rv-actions { display: flex; gap: 10px; flex-wrap: wrap; }

.z-btn {
  padding: 8px 16px;
  font: 700 10.5px var(--f-mono);
  letter-spacing: 0.08em;
  border: 2px solid var(--paper);
  transition: transform 0.12s, background 0.15s;
}
.z-btn:hover { transform: translate(-2px, -2px); }
.z-btn.hot {
  background: var(--hotpink);
  color: #fff;
  box-shadow: 4px 4px 0 var(--agreen);
}
.z-btn.ghost {
  background: var(--void);
  color: var(--paper);
  box-shadow: 4px 4px 0 var(--silver);
}
.z-btn.sm { padding: 5px 10px; font-size: 9.5px; box-shadow: 2px 2px 0 var(--silver); }
.z-btn.hot.sm { box-shadow: 2px 2px 0 var(--agreen); }

.explore-bar {
  position: fixed;
  top: 10px;
  left: 14px;
  right: 14px;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px;
  background: rgba(9, 7, 13, 0.9);
  border: 1.5px solid var(--paper);
  box-shadow: 4px 4px 0 var(--hotpink);
}
.eb-left { display: flex; align-items: baseline; gap: 10px; }
.eb-left strong { font: 400 22px/1 var(--f-cond); color: var(--hotpink); letter-spacing: 0.04em; }
.eb-left span { font: 700 9.5px var(--f-mono); color: var(--silver); }
.eb-hint { font: 700 9.5px var(--f-mono); color: var(--agreen); }
.eb-btns { display: flex; gap: 8px; }

/* Relic Dossier Modal */
.relic-modal-bg {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(9, 7, 13, 0.72);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 18px;
}
.relic-modal {
  width: min(490px, 100%);
  background: var(--void);
  border: 2px solid var(--paper);
  box-shadow: 10px 10px 0 var(--hotpink);
}
.rm-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 10px;
  background: var(--hotpink);
  color: #fff;
  font: 700 10px var(--f-mono);
}
.rm-bar button {
  background: var(--void);
  color: #fff;
  border: 1px solid #fff;
  width: 20px;
  height: 20px;
  padding: 0;
}
.rm-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rm-inherit {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  background: #171122;
  border: 1px dashed var(--silver);
}
.rm-inherit small { display: block; font: 700 8px var(--f-mono); color: var(--agreen); }
.rm-inherit strong { font-size: 11.5px; color: var(--paper); }
.rm-arrow { font: 700 18px var(--f-mono); color: var(--hotpink); }
.rm-quote { margin: 0; font: 600 12.5px/1.5 var(--f-mono); color: var(--paper); }
.rm-prayers { display: flex; flex-direction: column; gap: 6px; max-height: 150px; overflow-y: auto; }
.rm-p-item {
  padding: 6px 8px;
  background: #171122;
  border-left: 3px solid var(--hotpink);
  font: 400 11px var(--f-mono);
}
.rm-p-item strong { display: block; color: var(--lilac); font-size: 10px; }
.rm-audio { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 6px; border-top: 1px dashed var(--silver); }
.rm-audio small { font: 400 10px var(--f-mono); color: var(--silver); }

/* Mobile 390x844 Assemblage Adaptation */
@media (max-width: 900px) {
  .zg-paper-slab { width: 66vw; height: 42vh; }
  .debris-url { left: 4%; top: 9%; font-size: 8.5px; }
  .relic-crt { left: 5%; top: 18%; width: 74vw; }
  .relic-bedroom { right: 3%; top: 6%; width: 46vw; }
  .relic-mochi { left: 3%; top: 47%; width: 32vw; }
  .relic-phone { right: 3%; bottom: 26%; width: 38vw; }
  .relic-cd { left: 36%; top: 53%; width: 96px; }
  .cd-wrap { width: 92px; height: 92px; }
  .cd-art { inset: 24px; width: 44px; height: 44px; }
  .relic-prayer-1 { left: 4%; bottom: 24%; top: auto; width: 54vw; }
  .debris-hardware { left: 4%; bottom: 13%; width: 56vw; }
  .zine-barcode { left: auto; right: 4%; bottom: 14%; width: 120px; }
  .zine-sigil { width: 140px; top: 44%; }
  .relic-heart-shard { left: 66%; top: 24%; width: 64px; }
  .relic-specimen { left: 54%; top: 41%; width: 80px; }
  .reveal-overlay { padding: 14px; justify-content: center; }
}
</style>
