<script setup lang="ts">
/**
 * GUESTBOOK — pastel speech-bubble guestbook with pre-populated 2004 notes
 * and a local form so visitors can leave their own note (persisted in localStorage).
 */
import { ref } from 'vue'
import { allGuestbook, addGuestEntry } from '../state/browser'
import { GUESTBOOK_DECO } from '../data/decoLayouts'
import { deco, tex } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { usePopIn } from '../composables/usePopIn'
import Panel from '../components/ui/Panel.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)
const bg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('halftone')}, linear-gradient(180deg, #fff1f9, #f3e9ff)`,
}

const name = ref('')
const site = ref('')
const message = ref('')
const color = ref<'pink' | 'lilac' | 'blue' | 'pearl'>('pink')
const sticker = ref('glitter.heart-pink')
const stickerOpts = ['glitter.heart-pink', 'glitter.butterfly-lilac', 'glitter.star-blue', 'glitter.flower-pink', 'glossy.pearl', 'pixel.sparkle']
const sent = ref(false)

function submit() {
  if (!name.value.trim() || !message.value.trim()) return
  addGuestEntry({
    name: name.value.trim().slice(0, 28),
    site: site.value.trim().slice(0, 40) || undefined,
    message: message.value.trim().slice(0, 240),
    color: color.value,
    sticker: sticker.value,
  })
  name.value = ''
  site.value = ''
  message.value = ''
  sent.value = true
  window.setTimeout(() => (sent.value = false), 2600)
}
</script>

<template>
  <div ref="root" class="gb-page" data-page="guestbook" :style="bg">
    <DecoLayer :items="GUESTBOOK_DECO" page="guestbook" />

    <header class="gb-head" v-bind="layerAttrs('text', 'guestbook.header')">
      <span class="sticker-label">✎ SIGN BEFORE YOU LEAVE! ✎</span>
      <h1>GUESTBOOK</h1>
      <p>leave a cute note, say hi, or trade links with me ♡ ({{ allGuestbook.length }} entries)</p>
    </header>

    <div class="gb-grid">
      <!-- Sign form -->
      <Panel id="guestbook.form" title="SIGN MY GUESTBOOK ♡" icon="pixel.envelope">
        <form class="gb-form" @submit.prevent="submit">
          <label>
            <span>your nickname *</span>
            <input v-model="name" type="text" placeholder="~*your_name*~" maxlength="28" required />
          </label>
          <label>
            <span>your website (optional)</span>
            <input v-model="site" type="text" placeholder="yoursite.y2k.net" maxlength="40" />
          </label>
          <label>
            <span>message *</span>
            <textarea v-model="message" rows="3" placeholder="write something sweet ♡" maxlength="240" required />
          </label>

          <div class="pick-row">
            <span>bubble:</span>
            <button
              v-for="c in (['pink', 'lilac', 'blue', 'pearl'] as const)"
              :key="c"
              type="button"
              class="swatch"
              :class="[c, { on: color === c }]"
              @click="color = c"
            >
              {{ c }}
            </button>
          </div>

          <div class="pick-row">
            <span>sticker:</span>
            <button
              v-for="s in stickerOpts"
              :key="s"
              type="button"
              class="st-pick"
              :class="{ on: sticker === s }"
              @click="sticker = s"
            >
              <img :src="deco(s).src" alt="" />
            </button>
          </div>

          <button type="submit" class="gloss-btn">POST NOTE ♡</button>
          <p v-if="sent" class="sent-msg">✧ yay! your note is pinned to my guestbook (saved in this browser) ♡</p>
        </form>
      </Panel>

      <!-- Entries -->
      <div class="gb-entries" v-bind="layerAttrs('widget', 'guestbook.entries', { future: 'private-prayer' })">
        <article
          v-for="e in allGuestbook"
          :key="e.id"
          class="bubble"
          :class="e.color"
          v-bind="layerAttrs('text', `guestbook.entry.${e.id}`, { future: 'private-prayer' })"
        >
          <img class="b-sticker" :src="deco(e.sticker).src" alt="" />
          <div class="b-top">
            <strong>{{ e.name }}</strong>
            <span v-if="e.site" class="b-site">({{ e.site }})</span>
            <time>{{ e.time }}</time>
          </div>
          <p>{{ e.message }}</p>
        </article>
      </div>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.gb-page {
  position: relative;
  min-height: 100%;
  padding: 18px 22px 26px;
  overflow: hidden;
}
.gb-head {
  text-align: center;
  margin-bottom: 18px;
}
.gb-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 46px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600), 0 8px 16px rgba(170, 30, 110, 0.25);
}
.gb-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--lilac-700);
}
.gb-grid {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.gb-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.gb-form label {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gb-form label span {
  font: 700 9.5px var(--f-pixel);
  color: var(--pink-600);
}
.gb-form input,
.gb-form textarea {
  padding: 6px 8px;
  border: 2px inset var(--pink-200);
  border-radius: 6px;
  background: #fff;
  font: 600 12px var(--f-body);
  color: var(--ink);
  resize: vertical;
}
.pick-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font: 700 9px var(--f-pixel);
  color: var(--ink-soft);
}
.swatch {
  padding: 3px 8px;
  border-radius: 999px;
  border: 1.5px solid var(--pink-300);
  font: 700 8.5px var(--f-pixel);
}
.swatch.pink { background: #ffe0f1; }
.swatch.lilac { background: #ede3ff; }
.swatch.blue { background: #dff4ff; }
.swatch.pearl { background: #fff; }
.swatch.on {
  border-color: var(--pink-600);
  box-shadow: 0 0 0 2px var(--pink-300);
}
.st-pick {
  width: 28px;
  height: 28px;
  padding: 2px;
  border-radius: 6px;
  border: 1.5px solid var(--pink-200);
  background: #fff;
  display: grid;
  place-items: center;
}
.st-pick.on {
  border-color: var(--pink-500);
  background: var(--pink-100);
}
.st-pick img {
  width: 20px;
  height: 20px;
  object-fit: contain;
}
.sent-msg {
  margin: 0;
  font-size: 11px;
  color: var(--pink-700);
  background: var(--pink-100);
  padding: 6px 8px;
  border-radius: 6px;
}

.gb-entries {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.bubble {
  position: relative;
  padding: 12px 14px 12px 58px;
  border-radius: 16px;
  border: 2px solid #fff;
  box-shadow: 0 6px 16px -10px rgba(140, 30, 100, 0.45);
}
.bubble.pink { background: linear-gradient(135deg, #fff5fb, #ffe0f1); outline: 1.5px solid var(--pink-300); }
.bubble.lilac { background: linear-gradient(135deg, #faf6ff, #ece0ff); outline: 1.5px solid var(--lilac-300); }
.bubble.blue { background: linear-gradient(135deg, #f4fbff, #dcf3ff); outline: 1.5px solid var(--blue-400); }
.bubble.pearl { background: linear-gradient(135deg, #ffffff, #fff2fa); outline: 1.5px solid var(--silver-3); }
.b-sticker {
  position: absolute;
  left: 10px;
  top: 50%;
  translate: 0 -50%;
  width: 38px;
  height: 38px;
  object-fit: contain;
  filter: var(--shadow-sticker);
}
.b-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 4px;
}
.b-top strong {
  font: 700 13px var(--f-puff);
  color: var(--pink-700);
}
.b-site {
  font: 700 9.5px var(--f-pixel);
  color: var(--lilac-700);
}
.b-top time {
  margin-left: auto;
  font: 400 10px var(--f-pixel);
  color: var(--ink-soft);
}
.bubble p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.45;
}

@media (max-width: 820px) {
  .gb-grid {
    grid-template-columns: 1fr;
  }
}
</style>
