<script setup lang="ts">
/** Full-size photo viewer with prev/next & keyboard navigation. */
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { PHOTOS } from '../../data/site'
import { ui } from '../../state/browser'
import Deco from '../deco/Deco.vue'

const photo = computed(() => (ui.lightbox !== null ? PHOTOS[ui.lightbox] : null))
const close = () => (ui.lightbox = null)
const step = (d: number) => {
  if (ui.lightbox === null) return
  ui.lightbox = (ui.lightbox + d + PHOTOS.length) % PHOTOS.length
}
function onKey(e: KeyboardEvent) {
  if (ui.lightbox === null) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="page">
      <div v-if="photo" class="lb-backdrop" role="dialog" aria-modal="true" :aria-label="photo.title" @click.self="close">
        <div class="lb-win panel">
          <header class="panel-bar">
            <span class="ttl">PHOTO VIEWER — {{ photo.title }} ({{ (ui.lightbox ?? 0) + 1 }} / {{ PHOTOS.length }})</span>
            <span class="panel-btns"><button aria-label="close" @click="close">✕</button></span>
          </header>
          <div class="lb-body">
            <Deco a="ornament.ribbon-bow" id="lb.bow" :x="-18" :y="-16" :w="62" :rot="-16" :z="5" />
            <Deco a="glitter.sparkle-pink" id="lb.spark" :r="-14" :b="46" :w="40" :z="5" anim="twinkle" />
            <button class="lb-nav prev gloss-btn silver" aria-label="previous photo" @click="step(-1)">◄</button>
            <div class="lb-stage">
              <img :src="photo.img.src" :alt="photo.title" />
            </div>
            <button class="lb-nav next gloss-btn silver" aria-label="next photo" @click="step(1)">►</button>
          </div>
          <footer class="lb-cap">
            <div>
              <strong>{{ photo.title }}</strong>
              <span class="lb-date">{{ photo.date }}</span>
              <p>{{ photo.caption }}</p>
            </div>
            <div class="lb-dots">
              <button
                v-for="(p, i) in PHOTOS"
                :key="p.id"
                :class="{ on: i === ui.lightbox }"
                :aria-label="p.title"
                @click="ui.lightbox = i"
              />
            </div>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(110, 29, 79, 0.52);
  backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 20px;
}
.lb-win {
  width: min(860px, 100%);
  max-height: 92vh;
  display: flex;
  flex-direction: column;
}
.lb-body {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  background: var(--pink-50);
  min-height: 0;
  flex: 1;
}
.lb-stage {
  flex: 1;
  min-width: 0;
  display: grid;
  place-items: center;
  background: #fff;
  padding: 10px;
  border: 2px solid var(--pink-200);
  box-shadow: 0 8px 20px -12px rgba(110, 30, 80, 0.5);
}
.lb-stage img {
  max-height: 62vh;
  width: auto;
  object-fit: contain;
}
.lb-nav {
  flex: none;
  padding: 10px 12px;
}
.lb-cap {
  padding: 10px 14px 12px;
  background: #fff;
  border-top: 1px dashed var(--pink-300);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.lb-cap strong {
  font: 700 20px var(--f-hand);
  color: var(--pink-700);
  margin-right: 8px;
}
.lb-date {
  font: 400 10px var(--f-pixel);
  color: var(--ink-soft);
}
.lb-cap p {
  margin: 2px 0 0;
  font-size: 12px;
}
.lb-dots {
  display: flex;
  gap: 5px;
}
.lb-dots button {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid var(--pink-500);
  background: var(--pink-100);
  padding: 0;
}
.lb-dots button.on {
  background: var(--pink-500);
  transform: scale(1.2);
}
@media (max-width: 640px) {
  .lb-nav {
    padding: 6px 8px;
  }
}
</style>
