<script setup lang="ts">
/** A photo in one of several scrapbook frame treatments. */
import { layerAttrs } from '../../core/layers'
import type { ImageAsset } from '../../core/assets'
import type { FrameStyle } from '../../data/site'
import Deco from '../deco/Deco.vue'

withDefaults(
  defineProps<{
    img: ImageAsset
    id: string
    frame?: FrameStyle
    caption?: string
    rot?: number
    tape?: string
    thumb?: boolean
    eager?: boolean
    ratio?: string
  }>(),
  { frame: 'polaroid', rot: 0 },
)
</script>

<template>
  <figure class="pf" :class="`pf-${frame}`" :style="{ '--rot': `${rot}deg` }" v-bind="layerAttrs('image', id)">
    <Deco v-if="tape" :a="tape" :id="`${id}.tape`" static class="pf-tape" w="84px" :rot="-4" flat />
    <div class="pf-img" :style="ratio ? { aspectRatio: ratio } : undefined">
      <img
        :src="thumb ? img.thumb : img.src"
        :width="img.w"
        :height="img.h"
        :alt="caption || ''"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
      />
    </div>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.pf {
  position: relative;
  margin: 0;
  transform: rotate(var(--rot));
  transition: transform 0.35s var(--ease-pop), box-shadow 0.3s;
}
.pf-img {
  overflow: hidden;
  background: var(--pink-100);
}
.pf-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}
.pf:hover .pf-img img {
  transform: scale(1.04);
}
.pf-tape {
  position: absolute !important;
  top: -12px;
  left: 50%;
  translate: -50% 0;
  z-index: 3;
}
figcaption {
  font: 700 17px/1.1 var(--f-hand);
  color: var(--ink);
  text-align: center;
  padding-top: 6px;
}

/* polaroid */
.pf-polaroid {
  background: #fff;
  padding: 8px 8px 6px;
  box-shadow: 0 1px 2px rgba(110, 30, 80, 0.2), 0 12px 22px -10px rgba(110, 30, 80, 0.45);
}
/* scalloped lace */
.pf-scallop,
.pf-lace {
  padding: 10px;
  background:
    radial-gradient(circle at 50% 0, transparent 5px, #fff 5.5px) 0 0 / 14px 100% repeat-x;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 0 0 4px var(--pink-200), 0 0 0 6px #fff, 0 12px 22px -10px rgba(110, 30, 80, 0.45);
}
.pf-lace {
  box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--lilac-200), 0 0 0 8px #fff, 0 12px 22px -10px rgba(90, 60, 170, 0.45);
  mask: radial-gradient(circle 5px at 50% 0, #0000 98%, #000) 0 0 / 14px 51% repeat-x, radial-gradient(circle 5px at 50% 100%, #0000 98%, #000) 0 100% / 14px 51% repeat-x;
}
/* film strip */
.pf-film {
  padding: 14px 7px;
  background:
    radial-gradient(circle, #fff 2.2px, transparent 2.6px) 0 3px / 12px 9px repeat-x,
    radial-gradient(circle, #fff 2.2px, transparent 2.6px) 0 calc(100% - 3px) / 12px 9px repeat-x,
    #3a2140;
  box-shadow: 0 12px 22px -10px rgba(60, 20, 60, 0.6);
}
/* chrome frame */
.pf-chrome {
  padding: 7px;
  border-radius: 14px;
  background: var(--chrome);
  border: 1px solid var(--silver-4);
  box-shadow: inset 0 0 0 1px #fff, 0 12px 26px -12px rgba(80, 60, 130, 0.6);
}
.pf-chrome .pf-img {
  border-radius: 9px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.15);
}
/* postage stamp */
.pf-stamp {
  padding: 9px;
  background: #fff;
  mask: radial-gradient(circle 4px, #0000 97%, #000) -4px -4px / 12px 12px round;
  filter: drop-shadow(0 6px 8px rgba(110, 30, 80, 0.3));
}
/* heart cut-out */
.pf-heart {
  padding: 0;
  filter: drop-shadow(0 0 0 #fff) drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 10px 12px rgba(110, 30, 80, 0.35));
}
.pf-heart .pf-img {
  mask: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 92"><path d="M50 90 C22 70 5 52 5 31 C5 16 16 6 30 6 C39 6 46 11 50 19 C54 11 61 6 70 6 C84 6 95 16 95 31 C95 52 78 70 50 90 Z"/></svg>') center / contain no-repeat;
  aspect-ratio: 100 / 92;
  background: transparent;
}
.pf-heart figcaption {
  margin-top: 2px;
}
</style>
