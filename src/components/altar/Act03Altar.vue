<script setup lang="ts">
/**
 * ACT 03 — THE COLLAPSE -> DIGITAL ALTAR REVEAL
 * ------------------------------------------------------------------
 * Five-stage GSAP choreography (FREEZE -> OVERLOAD -> DETACH -> COLLAPSE -> REBIRTH)
 * transforming the corrupted Pinkscape browser into a Maximalist Cyberfeminine
 * Digital Altar built entirely from independent DOM layers inheriting ACT 01/02 assets.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { IMG, deco, tex } from '../../core/assets'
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
import { allGuestbook, resetAct01 } from '../../state/browser'
import { resetCorruption } from '../../core/corruption'
import { player, track, toggle as toggleAudio, pause as pauseAudio } from '../../state/player'

const rootEl = ref<HTMLElement | null>(null)
let gsapCtx: gsap.Context | null = null

const isRevealed = computed(() => altar.phase === 'REVEALED' || altar.phase === 'EXPLORING')
const activeRelic = computed(() => (altar.selectedRelic ? ALTAR_RELICS[altar.selectedRelic] : null))
const prayers = computed(() => allGuestbook.value.slice(0, 4))

const chainBg = `url("${deco('altar.chrome-chain').src}")`
const pearlBg = `url("${deco('ornament.pearl-strand').src}")`
const glitterBg = tex('glitter-tile')

const ERROR_CASCADE = [0, 1, 2, 3, 4, 5, 6]

function killTimeline() {
  if (gsapCtx) {
    gsapCtx.revert()
    gsapCtx = null
  }
}

function centerAxis() {
  gsap.set('.altar-arch, .altar-halo-wrap, .altar-core, .altar-pedestal, .off-cd', { xPercent: -50, yPercent: -50 })
  gsap.set('.altar-filigree, .off-bedroom, .orn-garland', { xPercent: -50, yPercent: 0 })
}

function setFinalAltarPose() {
  if (!rootEl.value) return
  gsapCtx = gsap.context(() => {
    centerAxis()
    gsap.set('.freeze-veil, .overload-cascade', { autoAlpha: 0 })
    gsap.set('.altar-bg, .altar-arch, .altar-halo-wrap, .altar-core, .altar-pedestal, .altar-filigree', {
      autoAlpha: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
    })
    gsap.set('.altar-shard, .altar-offering, .altar-specimen, .altar-prayer, .altar-ornament', {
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

  // Stage 1: FREEZE — immediately cut music!
  pauseAudio()
  setCollapsePhase('FREEZE')

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    setCollapsePhase('OVERLOAD')
    setCollapsePhase('DETACH')
    setCollapsePhase('COLLAPSE')
    setCollapsePhase('REBIRTH')
    setFinalAltarPose()
    setCollapsePhase('REVEALED')
    return
  }

  gsapCtx = gsap.context(() => {
    centerAxis()
    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      onComplete: () => {
        setCollapsePhase('REVEALED')
      },
    })

    // Initial states before timeline begins
    gsap.set('.freeze-veil', { autoAlpha: 1 })
    gsap.set('.overload-card', { autoAlpha: 0, scale: 0.72, x: -30, y: 24 })
    gsap.set('.altar-bg', { autoAlpha: 0 })
    gsap.set('.altar-arch', { autoAlpha: 0, scaleY: 0.85 })
    gsap.set('.altar-halo-wrap', { autoAlpha: 0, scale: 0.5, rotation: -35 })
    gsap.set('.altar-core', { autoAlpha: 0, scale: 0.45, y: 60 })
    gsap.set('.altar-pedestal, .altar-filigree', { autoAlpha: 0, y: 50 })
    gsap.set('.altar-shard', { autoAlpha: 0, scale: 0.8 })
    gsap.set('.altar-offering', { autoAlpha: 0, scale: 0.65 })
    gsap.set('.altar-specimen', { autoAlpha: 0, scale: 0.6 })
    gsap.set('.altar-prayer', { autoAlpha: 0, y: 36 })
    gsap.set('.altar-ornament', { autoAlpha: 0, y: -32 })

    // ---------------------------------------------------------
    // 1. FREEZE (0.0s -> 1.0s): tense frozen stasis, music cut
    // ---------------------------------------------------------
    tl.to('.freeze-frame', { scale: 1.008, duration: 0.95, ease: 'sine.inOut' }, 0)

    // ---------------------------------------------------------
    // 2. OVERLOAD (1.0s -> 2.7s): cascading ERROR windows fan out
    // ---------------------------------------------------------
    tl.add(() => setCollapsePhase('OVERLOAD'), 1.0)
    tl.to('.freeze-veil', { opacity: 0.55, duration: 0.4 }, 1.0)
    tl.to(
      '.overload-card',
      {
        autoAlpha: 1,
        scale: 1,
        x: (i) => (i - 3) * 34,
        y: (i) => (i - 3) * 20,
        rotation: (i) => (i - 3) * 2.4,
        duration: 0.55,
        stagger: 0.09,
        ease: 'back.out(1.4)',
      },
      1.05,
    )
    tl.to('.altar-ornament', { autoAlpha: 0.85, y: -8, duration: 0.5, stagger: 0.06 }, 1.7)

    // ---------------------------------------------------------
    // 3. DETACH (2.7s -> 4.3s): elements lift & detach from grid
    // ---------------------------------------------------------
    tl.add(() => setCollapsePhase('DETACH'), 2.7)
    tl.to(
      '.overload-card',
      {
        x: (i) => (i % 2 === 0 ? -1 : 1) * (160 + i * 28),
        y: (i) => (i - 3) * 46,
        rotation: (i) => (i % 2 === 0 ? -10 : 10),
        duration: 1.15,
        stagger: 0.06,
        ease: 'power2.inOut',
      },
      2.75,
    )
    tl.to('.freeze-veil', { autoAlpha: 0, duration: 0.8 }, 2.9)
    // Offerings & specimens detach into mid-air with deliberate staggered elevation
    tl.fromTo(
      '.altar-offering',
      { autoAlpha: 0, scale: 0.72, y: (i) => (i % 2 === 0 ? -70 : 70), x: (i) => (i < 2 ? -90 : 90) },
      { autoAlpha: 0.9, scale: 0.92, y: (i) => (i % 2 === 0 ? -24 : 24), duration: 0.9, stagger: 0.12, ease: 'power2.out' },
      3.1,
    )
    tl.fromTo(
      '.altar-specimen',
      { autoAlpha: 0, x: (i) => (i === 0 ? -120 : 120), rotation: (i) => (i === 0 ? -24 : 24) },
      { autoAlpha: 0.88, x: (i) => (i === 0 ? -36 : 36), duration: 0.85, stagger: 0.14 },
      3.3,
    )

    // ---------------------------------------------------------
    // 4. COLLAPSE (4.3s -> 6.0s): shell fractures, choreographed 3-wave convergence
    // ---------------------------------------------------------
    tl.add(() => setCollapsePhase('COLLAPSE'), 4.3)
    tl.to(
      '.overload-card',
      {
        autoAlpha: 0,
        scale: 0.55,
        x: (i) => (i % 2 === 0 ? -360 : 360),
        y: (i) => (i < 3 ? -220 : 220),
        duration: 0.95,
        stagger: 0.05,
        ease: 'power3.in',
      },
      4.35,
    )
    // Wave 1: luminous sanctuary backdrop + outer broken browser shards anchor corners
    tl.to('.altar-bg', { autoAlpha: 1, duration: 1.1, ease: 'power2.inOut' }, 4.4)
    tl.fromTo(
      '.altar-shard',
      { autoAlpha: 0, scale: 1.18, x: (i) => (i % 2 === 0 ? -80 : 80), y: (i) => (i < 2 ? -60 : 60) },
      { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 1.0, stagger: 0.1, ease: 'power3.out' },
      4.7,
    )
    // Wave 2: central sanctuary axis draws inward
    tl.to('.altar-arch', { autoAlpha: 1, scaleY: 1, duration: 1.0, ease: 'power3.out' }, 4.9)
    tl.to('.altar-halo-wrap', { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.2, ease: 'power3.out' }, 5.05)

    // ---------------------------------------------------------
    // 5. REBIRTH (6.0s -> 8.1s): full Maximalist Digital Altar settles
    // ---------------------------------------------------------
    tl.add(() => setCollapsePhase('REBIRTH'), 6.0)
    // Core Sacred Metal Heart & Chrome Pedestal rise into focus
    tl.to('.altar-pedestal', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 6.05)
    tl.to('.altar-core', { autoAlpha: 1, scale: 1, y: 0, duration: 1.1, ease: 'back.out(1.45)' }, 6.15)
    tl.to('.altar-filigree', { autoAlpha: 1, y: 0, duration: 0.85, ease: 'power2.out' }, 6.4)
    // Offerings, specimens, prayers & ornaments lock cleanly into symmetrical maximalist hierarchy
    tl.to('.altar-offering', { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.95, stagger: 0.1, ease: 'power3.out' }, 6.45)
    tl.to('.altar-specimen', { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 6.65)
    tl.to('.altar-prayer', { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power2.out' }, 6.85)
    tl.to('.altar-ornament', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power2.out' }, 7.0)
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
    setFinalAltarPose()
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
    class="altar-scene"
    data-act="ACT_03"
    :data-collapse-phase="altar.phase"
    v-bind="layerAttrs('chrome', 'altar.root')"
  >
    <!-- ===========================================================
         MAXIMALIST DIGITAL ALTAR BACKDROP (layered pink + chrome + cyber-grunge)
         =========================================================== -->
    <div class="altar-bg" :style="{ '--glitter': glitterBg }" aria-hidden="true">
      <div class="bg-rad" />
      <div class="bg-grid-pink" />
      <div class="bg-glitter" />
    </div>

    <!-- ===========================================================
         STAGE 1: FREEZE VEIL (snapshot stasis before overload)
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
         STAGE 2: OVERLOAD — CASCADING HOLOGRAPHIC ERROR WINDOWS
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
         STAGE 4-5: DIGITAL ALTAR — INDEPENDENT INHERITED DOM LAYERS
         =========================================================== -->
    <div class="altar-stage">
      <!-- Top Pearls & Silver Chrome Chains -->
      <div class="altar-ornament orn-chains" :style="{ backgroundImage: chainBg }" aria-hidden="true" />
      <div class="altar-ornament orn-pearls" :style="{ backgroundImage: pearlBg }" aria-hidden="true" />
      <img
        class="altar-ornament orn-garland hide-m"
        :src="deco('ornament.pearl-garland').src"
        alt=""
        v-bind="layerAttrs('deco', 'altar.pearl-garland', { asset: 'ornament.pearl-garland' })"
      />
      <button
        class="altar-ornament orn-bow-l"
        aria-label="Inspect Pearls and Ribbons"
        @click="selectRelic('pearls_ribbons')"
        v-bind="layerAttrs('deco', 'altar.bow-l', { asset: 'ornament.ribbon-bow' })"
      >
        <img :src="deco('ornament.ribbon-bow').src" alt="" />
      </button>
      <button
        class="altar-ornament orn-bow-r"
        aria-label="Inspect Pearls and Ribbons"
        @click="selectRelic('pearls_ribbons')"
        v-bind="layerAttrs('deco', 'altar.bow-r', { asset: 'ornament.ribbon-bow-lilac' })"
      >
        <img :src="deco('ornament.ribbon-bow-lilac').src" alt="" />
      </button>

      <!-- Peripheral Damaged Browser Window Shards (inherited from BrowserShell) -->
      <button
        class="altar-shard shard-tl hide-m"
        data-relic="browser_shards"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.shard.tl')"
      >
        <div class="sh-bar"><span>MY LITTLE PAGE — [CACHED]</span><span>×</span></div>
        <div class="sh-body">
          <span class="sh-url">http://www.mimi-pearl.y2k.net/index.html</span>
          <span class="sh-tag">INTEGRITY 00%</span>
        </div>
      </button>

      <button
        class="altar-shard shard-tr hide-m"
        data-relic="browser_shards"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.shard.tr')"
      >
        <div class="sh-bar"><span>ARCHIVE (1) — ERROR</span><span>×</span></div>
        <div class="sh-body">
          <span class="sh-err">✕ SESSION RESTORED</span>
          <span class="sh-tag">RELIC_MOUNTED</span>
        </div>
      </button>

      <button
        class="altar-shard shard-bl hide-m"
        data-relic="browser_shards"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.shard.bl')"
      >
        <div class="sh-bar"><span>FAVORITES (12)</span><span>×</span></div>
        <div class="sh-body">
          <span class="sh-url">6 visible · 6 consecrated</span>
        </div>
      </button>

      <button
        class="altar-shard shard-br hide-m"
        data-relic="browser_shards"
        @click="selectRelic('browser_shards')"
        v-bind="layerAttrs('window', 'altar.shard.br')"
      >
        <div class="sh-bar"><span>GUESTBOOK.LOG</span><span>×</span></div>
        <div class="sh-body">
          <span class="sh-url">{{ allGuestbook.length }} prayers archived ♡</span>
        </div>
      </button>

      <!-- Central Shrine Niche Architecture -->
      <div class="altar-arch" aria-hidden="true" v-bind="layerAttrs('chrome', 'altar.arch')">
        <div class="arch-echo e1" />
        <div class="arch-echo e2" />
        <div class="arch-echo e3" />
      </div>

      <!-- Rotating Cyber-Halo -->
      <div class="altar-halo-wrap" aria-hidden="true" v-bind="layerAttrs('deco', 'altar.cyber-halo', { asset: 'altar.cyber-halo' })">
        <img class="altar-halo" :src="deco('altar.cyber-halo').src" alt="" />
      </div>

      <!-- CORE SACRED RELIC: Sacred Metal Heart (inherited from heart button / chrome heart) -->
      <button
        class="altar-core"
        data-testid="relic-sacred_heart"
        aria-label="Inspect Sacred Metal Heart"
        @click="selectRelic('sacred_heart')"
        v-bind="layerAttrs('deco', 'altar.core.heart', { asset: 'altar.sacred-metal-heart' })"
      >
        <img :src="deco('altar.sacred-metal-heart').src" alt="Sacred Metal Heart" />
        <span class="relic-pip">CORE RELIC</span>
      </button>

      <!-- Chrome Pedestal & Cyber-Sigilism Filigree -->
      <div class="altar-pedestal" aria-hidden="true" v-bind="layerAttrs('deco', 'altar.pedestal', { asset: 'altar.chrome-pedestal' })">
        <img :src="deco('altar.chrome-pedestal').src" alt="" />
      </div>
      <div class="altar-filigree" aria-hidden="true" v-bind="layerAttrs('deco', 'altar.filigree', { asset: 'altar.chrome-filigree' })">
        <img :src="deco('altar.chrome-filigree').src" alt="" />
      </div>

      <!-- FLANKING SPECIMENS (inherited from Butterfly GIFs) -->
      <button
        class="altar-specimen spec-l"
        data-testid="relic-butterfly_specimen"
        aria-label="Inspect Butterfly Specimen"
        @click="selectRelic('butterfly_specimen')"
        v-bind="layerAttrs('deco', 'altar.specimen.l', { asset: 'intrusion.butterfly-specimen' })"
      >
        <img :src="deco('intrusion.butterfly-specimen').src" alt="Butterfly Specimen" />
      </button>
      <button
        class="altar-specimen spec-r"
        aria-label="Inspect Butterfly Specimen"
        @click="selectRelic('butterfly_specimen')"
        v-bind="layerAttrs('deco', 'altar.specimen.r', { asset: 'intrusion.butterfly-specimen' })"
      >
        <img :src="deco('intrusion.butterfly-specimen').src" alt="Butterfly Specimen" />
      </button>

      <!-- FLOATING CD OFFERING (inherited from CD Player) -->
      <button
        class="altar-offering off-cd"
        data-testid="relic-floating_cd"
        aria-label="Inspect Floating CD Offering"
        @click="selectRelic('floating_cd')"
        v-bind="layerAttrs('widget', 'altar.offering.cd', { asset: 'intrusion.shattered-cd' })"
      >
        <div class="cd-stack" :class="{ spin: player.playing }">
          <img class="cd-shatter" :src="deco('intrusion.shattered-cd').src" alt="" />
          <img class="cd-center" :src="track.cover.thumb" alt="" />
        </div>
        <span class="off-lbl">MIXTAPE OFFERING ♪</span>
      </button>

      <!-- SACRED PHOTO OFFERINGS (inherited from Favorite Photos & Hero) -->
      <button
        class="altar-offering off-mochi"
        data-testid="relic-offering_mochi"
        @click="selectRelic('offering_mochi')"
        v-bind="layerAttrs('image', 'altar.offering.mochi')"
      >
        <img :src="IMG.photos.kitten.thumb" alt="Mochi offering" />
        <span class="off-lbl">MOCHI.JPG</span>
      </button>

      <button
        class="altar-offering off-phone"
        data-testid="relic-offering_phone"
        @click="selectRelic('offering_phone')"
        v-bind="layerAttrs('image', 'altar.offering.phone')"
      >
        <img :src="IMG.photos.phone.thumb" alt="Deco flip phone offering" />
        <span class="off-lbl">DECO_PHONE</span>
      </button>

      <button
        class="altar-offering off-bedroom"
        data-testid="relic-offering_bedroom"
        @click="selectRelic('offering_bedroom')"
        v-bind="layerAttrs('image', 'altar.offering.bedroom')"
      >
        <img :src="IMG.hero.thumb" alt="Pink canopy bedroom offering" />
        <span class="off-lbl">MY_LITTLE_ROOM</span>
      </button>

      <button
        class="altar-offering off-desk hide-m"
        @click="selectRelic('offering_desk')"
        v-bind="layerAttrs('image', 'altar.offering.desk')"
      >
        <img :src="IMG.photos.desk.thumb" alt="Pink CRT desk offering" />
        <span class="off-lbl">PINK_CRT.JPG</span>
      </button>

      <!-- PRIVATE PRAYERS (inherited from Guestbook entries) -->
      <button
        class="altar-prayer pr-l"
        data-testid="relic-private_prayers"
        @click="selectRelic('private_prayers')"
        v-bind="layerAttrs('text', 'altar.prayer.left')"
      >
        <span class="pr-head">PRAYER // {{ prayers[0]?.name }}</span>
        <p>“{{ prayers[0]?.message }}”</p>
      </button>

      <button
        class="altar-prayer pr-r hide-m"
        @click="selectRelic('private_prayers')"
        v-bind="layerAttrs('text', 'altar.prayer.right')"
      >
        <span class="pr-head">PRAYER // {{ prayers[1]?.name }}</span>
        <p>“{{ prayers[1]?.message }}”</p>
      </button>
    </div>

    <!-- ===========================================================
         PHASE TELEMETRY PILL (during 5-stage Collapse playback)
         =========================================================== -->
    <div v-if="!isRevealed" class="phase-pill" data-testid="collapse-phase-indicator">
      <span class="pp-dot" />
      <span>COLLAPSE // {{ altar.phase }}</span>
    </div>

    <!-- ===========================================================
         REVEAL TITLE CARD (shown when phase === 'REVEALED')
         =========================================================== -->
    <Transition name="page">
      <div v-if="altar.phase === 'REVEALED'" class="reveal-overlay" data-testid="altar-reveal-overlay">
        <div class="reveal-card">
          <div class="rv-num">NO. 001 // DIGITAL ALTAR · ARCHIVE-2004</div>
          <h1 class="rv-title">HOLY ERROR</h1>
          <p class="rv-quote">“EVERYTHING WE LOVED ONLINE BECOMES A RELIC.”</p>
          <div class="rv-actions">
            <button class="gloss-btn rv-enter" data-testid="enter-the-altar" @click="enterAltarExplore">
              ✧ ENTER THE ALTAR ✧
            </button>
            <button class="gloss-btn silver sm" data-testid="replay-collapse" @click="replayCollapse">
              ↻ REPLAY COLLAPSE
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ===========================================================
         MINIMAL TOP BAR (once exploring the altar)
         =========================================================== -->
    <header v-if="altar.phase === 'EXPLORING'" class="explore-bar" data-testid="altar-explore-bar">
      <div class="eb-left">
        <strong>HOLY ERROR</strong>
        <span class="hide-m">NO. 001 // DIGITAL ALTAR</span>
      </div>
      <div class="eb-hint hide-m">click any relic or offering to inspect ♡</div>
      <div class="eb-btns">
        <button class="gloss-btn silver sm" data-testid="replay-collapse-bar" @click="replayCollapse">↻ REPLAY</button>
        <button class="gloss-btn sm" data-testid="return-act01" @click="returnToAct01">← ACT 01</button>
      </div>
    </header>

    <!-- ===========================================================
         RELIC INSPECTOR MODAL (when visitor clicks any offering)
         =========================================================== -->
    <Transition name="page">
      <div v-if="activeRelic" class="relic-modal-bg" data-testid="relic-inspector" @click.self="selectRelic(null)">
        <section class="relic-modal panel silver">
          <header class="panel-bar">
            <img class="ico" :src="deco('pixel.sparkle').src" alt="" />
            <span class="ttl">RELIC INSPECTOR — {{ activeRelic.name }}</span>
            <span class="panel-btns">
              <button aria-label="close relic" @click="selectRelic(null)">✕</button>
            </span>
          </header>
          <div class="panel-body rm-body">
            <div class="rm-inherit">
              <div><small>ORIGIN</small><strong>{{ activeRelic.originLabel }}</strong></div>
              <span class="rm-arrow">→</span>
              <div><small>ALTAR FORM</small><strong>{{ activeRelic.relicLabel }}</strong></div>
            </div>
            <p class="rm-quote">“{{ activeRelic.inscription }}”</p>

            <!-- Live guestbook prayers when inspecting Private Prayers -->
            <div v-if="activeRelic.id === 'private_prayers'" class="rm-prayers">
              <div v-for="g in prayers" :key="g.id" class="rm-p-item">
                <strong>{{ g.name }}</strong>
                <span>{{ g.message }}</span>
              </div>
            </div>

            <!-- Music-box echo control when inspecting Floating CD -->
            <div v-if="activeRelic.canPlayAudio" class="rm-audio">
              <button class="gloss-btn sm" @click="toggleAudio">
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
.altar-scene {
  position: relative;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
  background: #23112e;
  color: var(--ink);
  user-select: none;
}

/* Backdrop: vibrant cyberfeminine pink + iridescent chrome sanctuary */
.altar-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.bg-rad {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 44%, rgba(255, 240, 250, 0.96) 0%, rgba(255, 166, 222, 0.9) 28%, rgba(190, 142, 245, 0.82) 56%, rgba(44, 22, 68, 0.96) 100%);
}
.bg-grid-pink {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.14) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: radial-gradient(circle at 50% 50%, #000 30%, transparent 82%);
}
.bg-glitter {
  position: absolute;
  inset: 0;
  background-image: var(--glitter);
  background-size: 160px 160px;
  opacity: 0.7;
}

/* Stage 1: FREEZE veil */
.freeze-veil {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(255, 209, 236, 0.94), rgba(233, 217, 255, 0.94));
  pointer-events: none;
}
.freeze-frame {
  width: min(720px, 90vw);
  border: 2px solid var(--pink-500);
  border-radius: 10px;
  background: #fff4fb;
  box-shadow: 0 24px 50px -16px rgba(100, 20, 80, 0.55);
  overflow: hidden;
}
.ff-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 10px;
  background: var(--chrome-pink);
  color: #fff;
  font: 700 10px var(--f-pixel);
  text-shadow: 1px 1px 0 var(--pink-700);
}
.ff-body {
  position: relative;
  height: 300px;
  display: grid;
  place-items: center;
  background: #ffe8f5;
}
.ff-ghost {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
  filter: saturate(0.6) contrast(1.1);
}
.ff-label {
  position: absolute;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.92);
  border: 2px solid var(--pink-500);
  border-radius: 999px;
  font: 700 12px var(--f-pixel);
  color: var(--pink-700);
}

/* Stage 2: OVERLOAD cascading holographic ERROR windows */
.overload-cascade {
  position: absolute;
  inset: 0;
  z-index: 45;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.overload-card {
  position: absolute;
  width: min(360px, 80vw);
  border: 2px solid #fff;
  outline: 1.5px solid #9c92ba;
  border-radius: 6px;
  background: var(--holo);
  box-shadow: 0 18px 34px -12px rgba(60, 20, 90, 0.55);
  overflow: hidden;
}
.oc-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 8px;
  background: linear-gradient(90deg, #b8f1ff, #e7c8ff, #ffbae0);
  border-bottom: 1px solid #fff;
  font: 700 10px var(--f-pixel);
  color: #4f2c66;
}
.oc-btns {
  display: flex;
  gap: 3px;
}
.oc-btns i {
  font-style: normal;
  width: 14px;
  height: 14px;
  display: grid;
  place-items: center;
  background: var(--chrome);
  border: 1px solid #8a84a3;
  font-size: 9px;
}
.oc-body {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.oc-x {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--chrome-pink);
  border: 2px solid #fff;
  color: #fff;
  font: 700 22px var(--f-bubble);
  box-shadow: 0 4px 12px rgba(180, 40, 120, 0.45);
}
.oc-body strong {
  font: 400 28px var(--f-bubble);
  color: #fff;
  -webkit-text-stroke: 1.5px #8a4a9e;
  paint-order: stroke fill;
  letter-spacing: 0.06em;
}

/* Digital Altar Composition Stage */
.altar-stage {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 10;
}

/* Top chains, pearls & bows */
.orn-chains {
  position: absolute;
  top: 12px;
  left: 0;
  right: 0;
  height: 26px;
  background-repeat: repeat-x;
  opacity: 0.85;
  pointer-events: none;
}
.orn-pearls {
  position: absolute;
  top: 40px;
  left: 8%;
  right: 8%;
  height: 18px;
  background-repeat: repeat-x;
  pointer-events: none;
}
.orn-garland {
  position: absolute;
  top: 30px;
  left: 50%;
  width: min(640px, 60vw);
  pointer-events: none;
  filter: drop-shadow(0 6px 12px rgba(90, 30, 100, 0.35));
}
.orn-bow-l,
.orn-bow-r {
  position: absolute;
  top: 52px;
  width: 76px;
  background: none;
  border: none;
  padding: 0;
  z-index: 22;
  transition: transform 0.25s var(--ease-pop);
}
.orn-bow-l { left: 16%; transform: rotate(-14deg); }
.orn-bow-r { right: 16%; transform: rotate(14deg); }
.orn-bow-l:hover,
.orn-bow-r:hover { transform: scale(1.12); }

/* Shrine arched niche + receding halo echoes */
.altar-arch {
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(520px, 84vw);
  height: min(620px, 78vh);
  border-radius: 260px 260px 28px 28px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 175, 224, 0.38) 55%, rgba(196, 166, 255, 0.28) 100%);
  border: 2px solid rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 0 40px rgba(255, 255, 255, 0.6),
    0 0 60px rgba(255, 124, 197, 0.45);
  pointer-events: none;
}
.arch-echo {
  position: absolute;
  inset: 16px;
  border-radius: inherit;
  border: 1px dashed rgba(255, 255, 255, 0.65);
}
.arch-echo.e2 { inset: 34px; border-style: solid; border-color: rgba(255, 210, 240, 0.55); }
.arch-echo.e3 { inset: 54px; border-color: rgba(180, 235, 255, 0.5); }

/* Rotating Cyber-Halo */
.altar-halo-wrap {
  position: absolute;
  left: 50%;
  top: 43%;
  width: min(390px, 76vw);
  pointer-events: none;
}
.altar-halo {
  width: 100%;
  animation: spin 34s linear infinite;
  filter: drop-shadow(0 0 18px rgba(255, 255, 255, 0.85));
}

/* CORE RELIC: Sacred Metal Heart */
.altar-core {
  position: absolute;
  left: 50%;
  top: 42%;
  width: min(210px, 44vw);
  background: none;
  border: none;
  padding: 0;
  z-index: 25;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: filter 0.25s;
}
.altar-core img {
  width: 100%;
  filter: drop-shadow(0 14px 28px rgba(120, 25, 100, 0.55));
  animation: float 4.6s ease-in-out infinite;
}
.altar-core:hover img {
  filter: drop-shadow(0 0 26px rgba(255, 255, 255, 0.95));
}
.relic-pip {
  margin-top: -10px;
  padding: 2px 10px;
  background: var(--holo);
  border: 1.5px solid #fff;
  border-radius: 999px;
  font: 700 8.5px var(--f-pixel);
  color: #542868;
  box-shadow: 0 4px 10px rgba(80, 20, 90, 0.35);
}

/* Chrome Pedestal & Filigree */
.altar-pedestal {
  position: absolute;
  left: 50%;
  top: 63%;
  width: min(250px, 56vw);
  z-index: 18;
  pointer-events: none;
  filter: drop-shadow(0 16px 24px rgba(50, 15, 70, 0.55));
}
.altar-filigree {
  position: absolute;
  left: 50%;
  bottom: 4%;
  width: min(260px, 60vw);
  z-index: 18;
  pointer-events: none;
  filter: drop-shadow(0 4px 12px rgba(255, 255, 255, 0.65));
}

/* Flanking Butterfly Specimens */
.altar-specimen {
  position: absolute;
  top: 32%;
  width: 112px;
  background: none;
  border: none;
  padding: 0;
  z-index: 22;
  filter: drop-shadow(0 8px 18px rgba(60, 30, 100, 0.45));
  transition: transform 0.25s var(--ease-pop);
}
.spec-l { left: 22%; transform: rotate(-10deg); }
.spec-r { right: 22%; transform: rotate(10deg); }
.altar-specimen:hover { transform: scale(1.1); }

/* Offerings (CD + Inherited Photos) */
.altar-offering {
  position: absolute;
  z-index: 24;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(242, 224, 255, 0.82));
  border: 2px solid #fff;
  outline: 1.5px solid #b5a8d4;
  border-radius: 10px;
  box-shadow: 0 14px 26px -12px rgba(55, 18, 78, 0.65);
  transition: transform 0.25s var(--ease-pop), box-shadow 0.25s;
}
.altar-offering:hover {
  transform: scale(1.08) translateY(-4px);
  z-index: 32;
  box-shadow: 0 0 22px rgba(255, 160, 220, 0.9);
}
.altar-offering > img {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 6px;
}
.off-lbl {
  font: 700 8px var(--f-pixel);
  color: #5d2b73;
  letter-spacing: 0.04em;
}
.off-cd {
  left: 50%;
  top: 76%;
  background: transparent;
  border: none;
  outline: none;
  box-shadow: none;
}
.cd-stack {
  position: relative;
  width: 98px;
  height: 98px;
  filter: drop-shadow(0 8px 16px rgba(60, 20, 90, 0.55));
}
.cd-stack.spin { animation: spin 5s linear infinite; }
.cd-shatter { width: 100%; height: 100%; }
.cd-center {
  position: absolute;
  inset: 28px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
}
.off-cd .off-lbl {
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 999px;
  border: 1px solid var(--pink-400);
}
.off-mochi { left: 26%; top: 53%; transform: rotate(-7deg); }
.off-phone { right: 26%; top: 52%; transform: rotate(7deg); }
.off-bedroom { left: 50%; top: 15%; }
.off-bedroom > img { width: 146px; height: 84px; }
.off-desk { right: 15%; top: 69%; transform: rotate(-5deg); }

/* Private Prayers (inherited from Guestbook) */
.altar-prayer {
  position: absolute;
  width: 210px;
  padding: 8px 10px;
  background: rgba(255, 248, 254, 0.84);
  backdrop-filter: blur(6px);
  border: 1.5px solid #fff;
  outline: 1px solid rgba(186, 155, 232, 0.85);
  border-radius: 10px;
  text-align: left;
  z-index: 23;
  box-shadow: 0 10px 22px -10px rgba(60, 20, 80, 0.55);
  transition: transform 0.25s var(--ease-pop);
}
.altar-prayer:hover { transform: scale(1.06); z-index: 32; }
.pr-l { left: 10%; top: 69%; transform: rotate(3deg); }
.pr-r { right: 9%; top: 44%; transform: rotate(-3deg); }
.pr-head {
  display: block;
  font: 700 8.5px var(--f-pixel);
  color: var(--pink-700);
  margin-bottom: 3px;
}
.altar-prayer p {
  margin: 0;
  font: 600 11px/1.35 var(--f-body);
  color: #4f225c;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Peripheral Damaged Browser Window Shards */
.altar-shard {
  position: absolute;
  width: 224px;
  padding: 0;
  background: rgba(255, 244, 251, 0.88);
  border: 2px solid #fff;
  outline: 1.5px solid var(--pink-400);
  border-radius: 7px;
  overflow: hidden;
  text-align: left;
  z-index: 16;
  box-shadow: 0 14px 28px -14px rgba(45, 10, 65, 0.65);
  transition: transform 0.25s var(--ease-pop);
}
.altar-shard:hover { transform: scale(1.06); z-index: 30; }
.shard-tl { left: 2.5%; top: 10%; transform: rotate(-9deg); }
.shard-tr { right: 2.5%; top: 11%; transform: rotate(8deg); }
.shard-bl { left: 2.5%; bottom: 8%; transform: rotate(7deg); }
.shard-br { right: 2.5%; bottom: 8%; transform: rotate(-8deg); }
.sh-bar {
  display: flex;
  justify-content: space-between;
  padding: 4px 7px;
  background: var(--chrome-pink);
  color: #fff;
  font: 700 8.5px var(--f-pixel);
  text-shadow: 1px 1px 0 var(--pink-700);
}
.sh-body {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font: 700 9px var(--f-pixel);
  color: var(--ink-soft);
}
.sh-err { color: var(--pink-700); }
.sh-tag {
  align-self: flex-start;
  padding: 1px 6px;
  background: var(--holo);
  border-radius: 4px;
  color: #4d2566;
}

/* Phase telemetry pill */
.phase-pill {
  position: fixed;
  left: 50%;
  bottom: 22px;
  translate: -50% 0;
  z-index: 65;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: rgba(38, 16, 56, 0.84);
  border: 1px solid rgba(255, 190, 230, 0.7);
  border-radius: 999px;
  color: #ffd6ef;
  font: 700 10px var(--f-pixel);
  letter-spacing: 0.08em;
}
.pp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff7cc5;
  box-shadow: 0 0 8px #ff7cc5;
}

/* Reveal Title Overlay */
.reveal-overlay {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: end center;
  padding-bottom: 34px;
  pointer-events: none;
}
.reveal-card {
  pointer-events: auto;
  text-align: center;
  padding: 18px 28px 20px;
  background: linear-gradient(160deg, rgba(255, 248, 254, 0.9), rgba(238, 224, 255, 0.88));
  backdrop-filter: blur(10px);
  border: 2px solid #fff;
  outline: 1.5px solid var(--pink-400);
  border-radius: 18px;
  box-shadow: 0 22px 48px -12px rgba(45, 12, 70, 0.65);
  max-width: min(540px, 92vw);
}
.rv-num {
  font: 700 9.5px var(--f-pixel);
  color: var(--lilac-700);
  letter-spacing: 0.14em;
}
.rv-title {
  margin: 4px 0 4px;
  font: 400 clamp(36px, 5vw, 56px) / 1 var(--f-bubble);
  letter-spacing: 0.05em;
  color: #ff4fa3;
  -webkit-text-stroke: 2.5px #fff;
  paint-order: stroke fill;
  text-shadow: 0 4px 0 #7b3a99, 0 0 24px rgba(255, 150, 215, 0.9);
}
.rv-quote {
  margin: 0 0 14px;
  font: 700 11px var(--f-pixel);
  color: #542868;
  letter-spacing: 0.05em;
}
.rv-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.rv-enter {
  padding: 9px 20px 10px;
  font-size: 11px;
}

/* Minimal Explore Header Bar */
.explore-bar {
  position: fixed;
  top: 10px;
  left: 14px;
  right: 14px;
  z-index: 65;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 12px;
  background: rgba(255, 246, 252, 0.86);
  backdrop-filter: blur(8px);
  border: 1.5px solid #fff;
  outline: 1px solid var(--pink-400);
  border-radius: 999px;
  box-shadow: 0 8px 22px -10px rgba(60, 15, 80, 0.45);
}
.eb-left {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.eb-left strong {
  font: 400 18px/1 var(--f-bubble);
  color: var(--pink-600);
}
.eb-left span {
  font: 700 9px var(--f-pixel);
  color: var(--lilac-700);
}
.eb-hint {
  font: 700 9.5px var(--f-pixel);
  color: var(--ink-soft);
}
.eb-btns {
  display: flex;
  gap: 6px;
}

/* Relic Inspector Modal */
.relic-modal-bg {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(36, 14, 52, 0.55);
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  padding: 18px;
}
.relic-modal {
  width: min(480px, 100%);
}
.rm-body {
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
  background: var(--pink-50);
  border: 1px dashed var(--pink-300);
  border-radius: 8px;
}
.rm-inherit small {
  display: block;
  font: 700 8px var(--f-pixel);
  color: var(--ink-soft);
}
.rm-inherit strong {
  font-size: 11.5px;
  color: var(--pink-700);
}
.rm-arrow {
  font: 700 18px var(--f-pixel);
  color: var(--lilac-700);
}
.rm-quote {
  margin: 0;
  font: 700 18px/1.25 var(--f-hand);
  color: var(--ink);
  text-align: center;
}
.rm-prayers {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 150px;
  overflow-y: auto;
}
.rm-p-item {
  padding: 6px 8px;
  background: #fff;
  border: 1px solid var(--lilac-200);
  border-radius: 6px;
  font-size: 11px;
}
.rm-p-item strong {
  display: block;
  color: var(--pink-700);
  font-size: 10.5px;
}
.rm-audio {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 6px;
  border-top: 1px dotted var(--pink-300);
}

/* Mobile Responsive Digital Altar */
@media (max-width: 900px) {
  .orn-bow-l { left: 4%; top: 56px; width: 54px; }
  .orn-bow-r { right: 4%; top: 56px; width: 54px; }
  .spec-l { left: 2%; top: 24%; width: 72px; }
  .spec-r { right: 2%; top: 24%; width: 72px; }
  .off-bedroom { top: 12%; }
  .off-bedroom > img { width: 116px; height: 66px; }
  .off-mochi { left: 4%; top: 54%; }
  .off-phone { right: 4%; top: 54%; }
  .altar-offering > img { width: 72px; height: 72px; }
  .off-cd { top: 75%; }
  .cd-stack { width: 78px; height: 78px; }
  .cd-center { inset: 22px; width: 34px; height: 34px; }
  .pr-l { left: 50%; top: auto; bottom: 10px; translate: -50% 0; width: 88vw; transform: none; }
  .reveal-overlay { padding-bottom: 18px; }
}
</style>
