<script setup lang="ts">
/**
 * ARCHIVE — sweet monthly archive of mimi's 2004 posts & layouts.
 * Every entry is clickable to open its saved diary note.
 * Entering ARCHIVE triggers ACT_01_NORMAL -> ACT_02_SUBTLE via core/scene.ts
 * while keeping the browser shell and all user state intact.
 */
import { ref } from 'vue'
import { ARCHIVE } from '../data/site'
import { tex, deco } from '../core/assets'
import { navigate } from '../state/browser'
import { layerAttrs } from '../core/layers'
import Panel from '../components/ui/Panel.vue'
import ArchiveExplorer from '../components/archive/ArchiveExplorer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const bg = { backgroundImage: `${tex('glitter-tile')}, ${tex('checker-pink')}`, backgroundSize: '160px 160px, 32px 32px' }

const DIARY_NOTES: Record<string, string> = {
  '12.03': 'spent all evening gluing pearl borders onto the header and sorting mochi’s photos into the album ♡',
  '12.01': 'first snow outside my window! stayed in bed with strawberry milk and burned a new mixtape cd.',
  '11.28': 'five songs for late nights. my favorite is still starlight diary — listen to it on repeat with me ♪',
  '11.20': 'layout v5 is finally live!! i changed the background to pink gingham and made new glossy buttons.',
  '11.11': 'the guestbook works again!! please leave a note and a sticker before you go ☆',
  '11.02': 'mochi turned 1 today! we had strawberry shortcake and she wore a pink satin bow for three whole seconds.',
  '10.31': 'wore my bunny-ear hoodie again for halloween lol. took way too many flash photos.',
  '10.12': 'added a whole favorites scrapbook page so i don’t forget all the things i loved this year.',
  '09.20': 'homework is endless... decorating my little homepage is way more fun than math.',
  '09.03': 'made 6 new blinkies in pixel editor! feel free to grab one from the links page ♡',
  '08.14': 'went to the summer festival with pink cotton candy. the ferris wheel looked like a jewel against the sunset.',
  '08.01': 'my little page turned 1.5 years old today! thank you to everyone in the pink webring ♡',
}

const openPost = ref<string | null>('12.03')
const togglePost = (d: string) => (openPost.value = openPost.value === d ? null : d)
</script>

<template>
  <div class="arc-page" data-page="archive" :style="bg">
    <header class="arc-head" v-bind="layerAttrs('text', 'archive.header')">
      <span class="sticker-label">♡ OLD DIARIES &amp; LAYOUTS ♡</span>
      <h1>ARCHIVE</h1>
      <p>everything i’ve ever posted on my little page ~ browse folders or read old diaries ♡</p>
    </header>

    <ArchiveExplorer />

    <div class="arc-list">
      <Panel v-for="m in ARCHIVE" :key="m.month" :id="`archive.${m.month}`" :title="m.month.toUpperCase()" icon="pixel.cherry">
        <ul class="arc-posts">
          <li v-for="[d, text] in m.posts" :key="d">
            <button class="arc-row" :class="{ open: openPost === d }" @click="togglePost(d)">
              <img :src="deco('pixel.heart').src" alt="" />
              <span class="d">[{{ d }}]</span>
              <span class="t">{{ text }}</span>
              <span class="chev">{{ openPost === d ? '▾' : '▸' }}</span>
            </button>
            <p v-if="openPost === d && DIARY_NOTES[d]" class="arc-note" v-bind="layerAttrs('text', `archive.note.${d}`)">
              {{ DIARY_NOTES[d] }}
            </p>
          </li>
        </ul>
      </Panel>
    </div>

    <div style="text-align: center; margin-top: 16px">
      <button class="gloss-btn" @click="navigate('home')">← back to home ♡</button>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.arc-page {
  min-height: 100%;
  padding: 18px 22px 26px;
}
.arc-head {
  text-align: center;
  margin-bottom: 18px;
}
.arc-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 44px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600);
}
.arc-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--lilac-700);
}
.arc-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 14px;
}
.arc-posts {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.arc-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 7px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  text-align: left;
  font-size: 12px;
  transition: background 0.15s, border-color 0.15s;
}
.arc-row:hover,
.arc-row.open {
  background: var(--pink-50);
  border-color: var(--pink-200);
}
.arc-row img {
  width: 12px;
  flex: none;
  image-rendering: pixelated;
}
.arc-row .d {
  font: 700 10px var(--f-pixel);
  color: var(--pink-600);
  flex: none;
}
.arc-row .t {
  flex: 1;
}
.arc-row .chev {
  font-size: 11px;
  color: var(--ink-soft);
}
.arc-note {
  margin: 4px 0 4px 18px;
  padding: 6px 9px;
  background: #fff;
  border-left: 3px solid var(--pink-300);
  border-radius: 0 6px 6px 0;
  font-size: 11.5px;
  color: var(--ink-soft);
}
</style>
