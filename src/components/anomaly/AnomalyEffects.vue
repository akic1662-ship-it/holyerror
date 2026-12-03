<script setup lang="ts">
/**
 * AnomalyEffects — ACT 02 Visual Layer
 * ------------------------------------------------------------------
 * Renders restrained, layered ACT 02 effects without blocking navigation:
 *  - Brief SUBTLE corner system toast (FILE STILL IN USE / RESTORING...)
 *  - Tier 2 local intrusion objects (silver metal heart shard, butterfly
 *    specimen, shattered CD, holo metal tag, torn photo fragment)
 *  - Tier 3 dismissible retro popups + subtle scanline edge veil
 *  - Purely atmospheric dwell shimmer (never mutates stage)
 */
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import {
  corruption,
  transient,
  dismissPopup,
  startAmbientDwell,
  stopAmbientDwell,
  clearAllAnomalyTimers,
} from '../../core/corruption'

const showIntrusion = computed(
  () => (corruption.currentStage === 'CORRUPTED' || corruption.currentStage === 'READY_FOR_COLLAPSE') && corruption.corruptionTier >= 2,
)
const showTier3 = computed(
  () => (corruption.currentStage === 'CORRUPTED' || corruption.currentStage === 'READY_FOR_COLLAPSE') && corruption.corruptionTier >= 3,
)

const POPUP_DEFS = [
  {
    id: 'popup_cache',
    title: 'SESSION_CACHE.DLL',
    body: 'Warning: 2 cached tabs reference an older copy of index.html (02.14.03). Keep exploring or restore session.',
    cls: 'p1',
  },
  {
    id: 'popup_index',
    title: 'FAVORITES_INDEX',
    body: 'Expected 12 archived items, found 6 visible. 6 entries remain mounted in memory.',
    cls: 'p2',
  },
]

const visiblePopups = computed(() =>
  showTier3.value ? POPUP_DEFS.filter((p) => !corruption.dismissedPopups.includes(p.id)) : [],
)

onMounted(() => startAmbientDwell())
onBeforeUnmount(() => {
  stopAmbientDwell()
  clearAllAnomalyTimers()
})
</script>

<template>
  <div class="ae-root" :class="{ shimmer: transient.ambientShimmer, tier3: showTier3 }">
    <!-- Brief SUBTLE corner toast -->
    <Transition name="page">
      <div
        v-if="transient.toast"
        class="ae-toast panel silver"
        role="status"
        aria-live="polite"
        data-testid="anomaly-toast"
        v-bind="layerAttrs('widget', 'anomaly.toast')"
      >
        <header class="panel-bar">
          <img class="ico" :src="deco('pixel.sparkle').src" alt="" />
          <span class="ttl">PINKSCAPE SESSION</span>
        </header>
        <div class="panel-body toast-body">
          <div v-for="(line, i) in transient.toast.lines" :key="i" class="toast-line">{{ line }}</div>
        </div>
      </div>
    </Transition>

    <!-- Tier 2: Local intrusion fragments (pointer-events: none; ACT 01 pink remains visible) -->
    <div
      v-if="showIntrusion"
      class="ae-intrusion"
      aria-hidden="true"
      data-testid="intrusion-layer"
      v-bind="layerAttrs('deco', 'anomaly.intrusion.layer')"
    >
      <img
        class="int-item int-heart"
        :src="deco('intrusion.metal-heart-shard').src"
        alt=""
        v-bind="layerAttrs('deco', 'intrusion.heart', { asset: 'intrusion.metal-heart-shard', future: 'metal-heart' })"
      />
      <img
        class="int-item int-bf"
        :src="deco('intrusion.butterfly-specimen').src"
        alt=""
        v-bind="layerAttrs('deco', 'intrusion.butterfly', { asset: 'intrusion.butterfly-specimen', future: 'butterfly-specimen' })"
      />
      <img
        class="int-item int-cd hide-m"
        :src="deco('intrusion.shattered-cd').src"
        alt=""
        v-bind="layerAttrs('deco', 'intrusion.cd', { asset: 'intrusion.shattered-cd', future: 'floating-offering' })"
      />
      <img
        class="int-item int-tag hide-m"
        :src="deco('intrusion.holo-metal-tag').src"
        alt=""
        v-bind="layerAttrs('deco', 'intrusion.tag', { asset: 'intrusion.holo-metal-tag', future: 'altar-banner' })"
      />
      <img
        class="int-item int-frag hide-m"
        :src="deco('intrusion.photo-fragment').src"
        alt=""
        v-bind="layerAttrs('deco', 'intrusion.fragment', { asset: 'intrusion.photo-fragment', future: 'photo-relic' })"
      />
    </div>

    <!-- Tier 3: Subtle scanline veil (non-blocking, restrained) -->
    <div v-if="showTier3" class="ae-scanlines" aria-hidden="true" />

    <!-- Tier 3: Dismissible retro anomaly popups -->
    <div v-if="visiblePopups.length" class="ae-popups" v-bind="layerAttrs('window', 'anomaly.popups')">
      <section
        v-for="p in visiblePopups"
        :key="p.id"
        class="ae-pop panel silver"
        :class="p.cls"
        :data-testid="p.id"
      >
        <header class="panel-bar">
          <img class="ico" :src="deco('pixel.sparkle').src" alt="" />
          <span class="ttl">{{ p.title }}</span>
          <span class="panel-btns">
            <button aria-label="dismiss popup" @click="dismissPopup(p.id)">✕</button>
          </span>
        </header>
        <div class="panel-body pop-body">
          <p>{{ p.body }}</p>
          <button class="gloss-btn silver sm" @click="dismissPopup(p.id)">OK</button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.ae-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 60;
}
.ae-root.shimmer::after {
  content: '';
  position: fixed;
  inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgba(255, 255, 255, 0.22) 50%, transparent 70%);
  pointer-events: none;
}

/* SUBTLE corner toast */
.ae-toast {
  position: fixed;
  right: 22px;
  bottom: 48px;
  width: 268px;
  pointer-events: auto;
  z-index: 80;
}
.toast-body {
  background: #fffafd;
  font: 700 10px/1.6 var(--f-pixel);
  color: var(--ink);
}
.toast-line:first-child {
  color: var(--pink-700);
}

/* Tier 2 local intrusion objects at edges */
.ae-intrusion {
  position: fixed;
  inset: 0;
  pointer-events: none;
}
.int-item {
  position: absolute;
  filter: drop-shadow(0 6px 14px rgba(85, 65, 130, 0.32));
  opacity: 0.92;
}
.int-heart {
  right: 18px;
  top: 176px;
  width: 74px;
  transform: rotate(12deg);
  animation: float 5.4s ease-in-out infinite;
}
.int-bf {
  left: 14px;
  bottom: 62px;
  width: 98px;
  transform: rotate(-8deg);
  animation: sway 6.2s ease-in-out infinite;
}
.int-cd {
  right: 24px;
  bottom: 72px;
  width: 92px;
  transform: rotate(-16deg);
}
.int-tag {
  left: 18px;
  top: 178px;
  width: 112px;
  transform: rotate(-5deg);
}
.int-frag {
  right: 110px;
  bottom: 44px;
  width: 86px;
  transform: rotate(9deg);
  opacity: 0.85;
}

/* Tier 3 subtle scanline edge veil */
.ae-scanlines {
  position: fixed;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    180deg,
    rgba(130, 80, 170, 0.035) 0 1px,
    transparent 1px 4px
  );
}

/* Tier 3 dismissible popups */
.ae-pop {
  position: fixed;
  width: 260px;
  pointer-events: auto;
  z-index: 75;
}
.ae-pop.p1 {
  right: 30px;
  top: 188px;
  transform: rotate(-1.2deg);
}
.ae-pop.p2 {
  left: 26px;
  bottom: 68px;
  transform: rotate(1.1deg);
}
.pop-body p {
  margin: 0 0 8px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--ink);
}

@media (max-width: 900px) {
  .ae-toast {
    right: 10px;
    bottom: 14px;
    width: min(250px, calc(100vw - 20px));
  }
  .int-heart {
    width: 56px;
    top: 104px;
    right: 6px;
  }
  .int-bf {
    width: 72px;
    bottom: 24px;
    left: 6px;
  }
  .ae-pop.p1 {
    right: 10px;
    top: 124px;
    width: 230px;
  }
  .ae-pop.p2 {
    left: 10px;
    bottom: 34px;
    width: 230px;
  }
}
</style>
