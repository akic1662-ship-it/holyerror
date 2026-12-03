<script setup lang="ts">
/**
 * PHOTOS — scrapbook photo wall with varied frame styles, sizes, tilts,
 * stickers and click-to-zoom lightbox (with prev/next).
 */
import { ref } from 'vue'
import { PHOTOS } from '../data/site'
import { PHOTOS_DECO } from '../data/decoLayouts'
import { tex } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { ui } from '../state/browser'
import { usePopIn } from '../composables/usePopIn'
import PhotoFrame from '../components/ui/PhotoFrame.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)
const bg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('stripes-candy')}`,
  backgroundSize: '160px 160px, 20px 20px',
}
const tapes = ['ornament.tape-pink-dots', 'ornament.tape-lilac-stripe', 'ornament.tape-check', 'ornament.tape-hearts-blue']
</script>

<template>
  <div ref="root" class="photos-page" data-page="photos" :style="bg">
    <DecoLayer :items="PHOTOS_DECO" page="photos" />

    <header class="ph-head" v-bind="layerAttrs('text', 'photos.header')">
      <span class="sticker-label">✦ DIGITAL CAMERA ROLL · 2004 ✦</span>
      <h1>MY PHOTO WALL</h1>
      <p>click any photo to zoom in &amp; flip through my album ♡ ({{ PHOTOS.length }} photos)</p>
    </header>

    <div class="wall">
      <button
        v-for="(p, i) in PHOTOS"
        :key="p.id"
        class="wall-item"
        :class="`sz-${p.size}`"
        @click="ui.lightbox = i"
        :aria-label="`open ${p.title}`"
      >
        <PhotoFrame
          :id="`photos.item.${p.id}`"
          :img="p.img"
          :frame="p.frame"
          :caption="`${p.title} (${p.date})`"
          :rot="p.rot"
          :tape="p.frame === 'heart' || p.frame === 'chrome' ? undefined : tapes[i % tapes.length]"
          thumb
          eager
        />
      </button>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.photos-page {
  position: relative;
  min-height: 100%;
  padding: 18px 22px 26px;
  overflow: hidden;
}
.ph-head {
  text-align: center;
  margin-bottom: 20px;
}
.ph-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 46px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600), 0 8px 16px rgba(170, 30, 110, 0.25);
}
.ph-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--lilac-700);
}
.wall {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 22px 18px;
  align-items: center;
}
.wall-item {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  transition: transform 0.28s var(--ease-pop), z-index 0s;
}
.wall-item:hover {
  transform: scale(1.04) translateY(-5px);
  z-index: 15;
}
.sz-wide {
  grid-column: span 5;
}
.sz-l {
  grid-column: span 5;
}
.sz-m {
  grid-column: span 4;
}
.sz-tall {
  grid-column: span 3;
}
.sz-s {
  grid-column: span 3;
}

@media (max-width: 980px) {
  .wall {
    grid-template-columns: repeat(6, 1fr);
  }
  .sz-wide,
  .sz-l {
    grid-column: span 4;
  }
  .sz-m,
  .sz-tall,
  .sz-s {
    grid-column: span 3;
  }
}
@media (max-width: 600px) {
  .wall {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .wall-item {
    grid-column: 1 / -1 !important;
    max-width: 340px;
    margin: 0 auto;
    width: 100%;
  }
}
</style>
