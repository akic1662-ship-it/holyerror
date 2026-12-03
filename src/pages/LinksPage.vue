<script setup lang="ts">
/** LINKS — friend buttons, webrings & "link back to me" code box. */
import { ref } from 'vue'
import { FRIEND_BUTTONS, BLINKIES, SITE } from '../data/site'
import { tex } from '../core/assets'
import Panel from '../components/ui/Panel.vue'
import Blinkie from '../components/ui/Blinkie.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const copied = ref(false)
const snippet = `<a href="http://${SITE.domain}"><img src="mimi-button-88x31.gif" alt="mimi's little world" /></a>`
function copy() {
  navigator.clipboard?.writeText(snippet).catch(() => {})
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1800)
}
const bg = { backgroundImage: `${tex('glitter-tile')}, ${tex('hearts-tile')}, linear-gradient(180deg, #ffeef8, #e8f5ff)` }
</script>

<template>
  <div class="links-page" data-page="links" :style="bg">
    <header class="lk-head">
      <span class="sticker-label">♡ MY INTERNET NEIGHBORHOOD ♡</span>
      <h1>COOL LINKS</h1>
      <p>my friends, webrings &amp; link-back buttons ~</p>
    </header>

    <div class="lk-grid">
      <Panel id="links.friends" title="NEIGHBORS &amp; FRIENDS" icon="pixel.heart">
        <div class="fr-list">
          <div v-for="b in FRIEND_BUTTONS" :key="b.label" class="fr-item">
            <span class="btn88" :style="{ '--a': b.a, '--b': b.b }"><strong>{{ b.label }}</strong><em>{{ b.sub }}</em></span>
            <div>
              <strong>{{ b.label }}</strong>
              <p>sweet personal homepage in the pink webring ♡</p>
            </div>
          </div>
        </div>
      </Panel>

      <Panel id="links.linkme" title="LINK BACK TO ME ☆" variant="lilac" icon="pixel.star">
        <p style="margin-top: 0">grab my button &amp; paste this on your site! let me know in the guestbook so i can link u back ♡</p>
        <div class="code-box">{{ snippet }}</div>
        <button class="gloss-btn sm" @click="copy">{{ copied ? 'COPIED ♡' : 'COPY HTML CODE' }}</button>
        <div class="bl-wrap">
          <Blinkie v-for="bl in BLINKIES" :key="bl.text" v-bind="bl" />
        </div>
      </Panel>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.links-page {
  min-height: 100%;
  padding: 18px 22px 26px;
}
.lk-head {
  text-align: center;
  margin-bottom: 18px;
}
.lk-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 44px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600);
}
.lk-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--lilac-700);
}
.lk-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}
.fr-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.fr-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  background: var(--pink-50);
  border: 1px dashed var(--pink-300);
  border-radius: 8px;
}
.fr-item p {
  margin: 0;
  font-size: 11px;
  color: var(--ink-soft);
}
.btn88 {
  width: 88px;
  height: 31px;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px outset #fff;
  background: linear-gradient(135deg, var(--a), var(--b));
  color: #fff;
  text-shadow: 1px 1px 0 rgba(90, 20, 70, 0.75);
  font: 700 8px/1.1 var(--f-pixel);
}
.btn88 em {
  font-style: normal;
  font-size: 7px;
}
.code-box {
  padding: 8px;
  background: #fff;
  border: 2px inset var(--lilac-200);
  border-radius: 6px;
  font: 400 11px/1.4 monospace;
  word-break: break-all;
  margin-bottom: 8px;
}
.bl-wrap {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
@media (max-width: 820px) {
  .lk-grid {
    grid-template-columns: 1fr;
  }
}
</style>
