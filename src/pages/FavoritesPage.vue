<script setup lang="ts">
/**
 * FAVORITES — maximalist scrapbook shrine of favorite music, movies,
 * characters, cute objects and words in mixed sizes & tilts.
 */
import { ref } from 'vue'
import { FAVORITES, PHOTOS } from '../data/site'
import { FAVORITES_DECO } from '../data/decoLayouts'
import { select } from '../state/player'
import { navigate, ui } from '../state/browser'
import { tex } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { usePopIn } from '../composables/usePopIn'
import PhotoFrame from '../components/ui/PhotoFrame.vue'
import Panel from '../components/ui/Panel.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)
const bg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('hearts-tile')}, linear-gradient(180deg, #ffe8f6, #efe5ff)`,
}
function playFav(i: number) {
  select(i, true)
  navigate('playlist')
}
function openPhotoBySrc(src: string) {
  const idx = PHOTOS.findIndex((p) => p.img.src === src)
  if (idx >= 0) ui.lightbox = idx
}
</script>

<template>
  <div ref="root" class="fav-page" data-page="favorites" :style="bg">
    <DecoLayer :items="FAVORITES_DECO" page="favorites" />

    <header class="fav-head" v-bind="layerAttrs('text', 'favorites.header')">
      <span class="sticker-label">★ MIMI’S TREASURE SCRAPBOOK ★</span>
      <h1>MY FAVORITES</h1>
      <p>music, movies, characters &amp; pretty things i’m obsessed with ♡</p>
    </header>

    <!-- Collage grid with varied sizes -->
    <div class="fav-board">
      <!-- Favorite Albums -->
      <Panel id="favorites.music" title="FAV ALBUMS ♪" icon="pixel.star-pink" class="b-music">
        <div class="alb-row">
          <button v-for="(m, i) in FAVORITES.music" :key="m.title" class="alb press" @click="playFav(i)">
            <img :src="m.img.thumb" :alt="m.title" />
            <strong>{{ m.title }}</strong>
            <span>{{ m.by }}</span>
          </button>
        </div>
      </Panel>

      <!-- Favorite Movies -->
      <Panel id="favorites.movies" title="FAV MOVIES ✦" variant="lilac" icon="pixel.sparkle" class="b-movies">
        <div class="mov-row">
          <div v-for="(mv, i) in FAVORITES.movies" :key="mv.title" class="mov">
            <PhotoFrame :id="`fav.mv.${i}`" :img="mv.img" frame="film" :rot="i % 2 ? 2 : -2" thumb />
            <strong>{{ mv.title }} ({{ mv.year }})</strong>
            <small>{{ mv.note }}</small>
          </div>
        </div>
      </Panel>

      <!-- Favorite Characters -->
      <div class="b-chars" v-bind="layerAttrs('widget', 'favorites.characters')">
        <span class="sticker-label" style="margin-bottom: 10px">♡ MY FAVORITE BABIES ♡</span>
        <div class="char-stage">
          <div v-for="(c, i) in FAVORITES.characters" :key="c.name" class="char-card" :class="`ch-${i}`">
            <PhotoFrame
              :id="`fav.char.${i}`"
              :img="c.img"
              :frame="i === 0 ? 'heart' : i === 1 ? 'lace' : 'scallop'"
              :caption="`${c.name} — ${c.role}`"
              :rot="i === 0 ? -4 : i === 1 ? 3 : -2"
              thumb
            />
          </div>
        </div>
      </div>

      <!-- Favorite Objects -->
      <Panel id="favorites.things" title="OBSESSED WITH ♡" variant="blue" icon="pixel.flower" class="b-things">
        <div class="th-grid">
          <button v-for="(t, i) in FAVORITES.things" :key="t.name" class="th-item" @click="openPhotoBySrc(t.img.src)">
            <PhotoFrame :id="`fav.th.${i}`" :img="t.img" frame="polaroid" :caption="t.name" :rot="i % 2 ? 3 : -3" thumb />
          </button>
        </div>
      </Panel>

      <!-- Sticker words strip -->
      <div class="b-words" v-bind="layerAttrs('widget', 'favorites.words')">
        <span v-for="(w, i) in FAVORITES.words" :key="w" class="word-sticker" :style="{ '--r': `${(i % 2 ? 1 : -1) * (2 + (i % 4))}deg` }">
          ✦ {{ w }}
        </span>
      </div>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.fav-page {
  position: relative;
  min-height: 100%;
  padding: 18px 22px 26px;
  overflow: hidden;
}
.fav-head {
  text-align: center;
  margin-bottom: 18px;
}
.fav-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 46px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600), 0 8px 16px rgba(170, 30, 110, 0.25);
}
.fav-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--lilac-700);
}
.fav-board {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
  align-items: start;
}
.b-music {
  grid-column: span 7;
}
.b-movies {
  grid-column: span 5;
}
.b-chars {
  grid-column: span 7;
  padding: 14px;
  background: rgba(255, 255, 255, 0.7);
  border: 2px dashed var(--pink-400);
  border-radius: 14px;
}
.b-things {
  grid-column: span 5;
}
.b-words {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  padding: 10px;
}

.alb-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.alb {
  background: var(--pink-50);
  border: 1.5px solid var(--pink-300);
  border-radius: 10px;
  padding: 6px;
  text-align: center;
}
.alb img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 6px;
  margin-bottom: 5px;
}
.alb strong {
  display: block;
  font: 700 11px var(--f-puff);
  color: var(--pink-700);
}
.alb span {
  font-size: 9.5px;
  color: var(--ink-soft);
}

.mov-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.mov {
  text-align: center;
}
.mov strong {
  display: block;
  margin-top: 6px;
  font: 700 11.5px var(--f-puff);
  color: var(--lilac-700);
}
.mov small {
  font-size: 10px;
  color: var(--ink-soft);
}

.char-stage {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  align-items: center;
}
.th-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.th-item {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  transition: transform 0.2s var(--ease-pop);
}
.th-item:hover {
  transform: scale(1.04);
}
.word-sticker {
  display: inline-block;
  padding: 5px 14px;
  background: var(--holo);
  border: 2px solid #fff;
  outline: 1px solid var(--pink-400);
  border-radius: 999px;
  font: 700 11px var(--f-pixel);
  color: var(--pink-700);
  transform: rotate(var(--r));
  box-shadow: 0 4px 10px -6px rgba(150, 30, 100, 0.5);
}

@media (max-width: 900px) {
  .b-music,
  .b-movies,
  .b-chars,
  .b-things {
    grid-column: 1 / -1;
  }
  .char-stage,
  .alb-row {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }
}
</style>
