<script setup lang="ts">
/** Bottom footer shared across internal pages: hit counter, 88x31 friend buttons, blinkies, copyright. */
import { computed } from 'vue'
import { browser, navigate } from '../../state/browser'
import { FRIEND_BUTTONS, BLINKIES, SITE } from '../../data/site'
import { assetUrl, deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import Blinkie from '../ui/Blinkie.vue'

const digits = computed(() => String(browser.hits).padStart(6, '0').split(''))
const pearlStrand = `url("${assetUrl('deco/ornament/pearl-strand.svg')}")`
</script>

<template>
  <footer class="sf" v-bind="layerAttrs('widget', 'site.footer')">
    <div class="sf-pearls" :style="{ backgroundImage: pearlStrand }" aria-hidden="true" />

    <div class="sf-row">
      <div class="sf-counter" v-bind="layerAttrs('widget', 'site.counter')">
        <span class="lbl">YOU ARE VISITOR</span>
        <div class="digits" aria-label="visitor counter">
          <span v-for="(d, i) in digits" :key="i">{{ d }}</span>
        </div>
        <span class="sub">since 14.02.2003 ♡</span>
      </div>

      <div class="sf-friends">
        <div class="sf-h">
          <img :src="deco('pixel.heart').src" alt="" />
          FRIENDS &amp; WEBRINGS
          <button class="sf-all" @click="navigate('links')">[all links]</button>
        </div>
        <div class="btn88-row">
          <button
            v-for="b in FRIEND_BUTTONS"
            :key="b.label"
            class="btn88 press"
            :style="{ '--a': b.a, '--b': b.b }"
            @click="navigate('links')"
          >
            <strong>{{ b.label }}</strong>
            <span>{{ b.sub }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="sf-blinkies">
      <Blinkie v-for="bl in BLINKIES" :key="bl.text" v-bind="bl" />
    </div>

    <div class="sf-copy">
      <img :src="deco('pixel.butterfly').src" alt="" />
      <span>© 2003–2004 {{ SITE.domain }} · handmade with love &amp; glitter · best viewed in 1024×768</span>
      <img :src="deco('pixel.butterfly').src" alt="" />
    </div>
  </footer>
</template>

<style scoped>
.sf {
  margin-top: 22px;
  padding: 16px 14px 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(255, 232, 245, 0.94));
  border: 2px dashed var(--pink-400);
  border-radius: 10px;
  position: relative;
}
.sf-pearls {
  position: absolute;
  top: -10px;
  left: 16px;
  right: 16px;
  height: 18px;
  background-repeat: repeat-x;
  background-size: 36px 18px;
}
.sf-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}
.sf-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 12px;
  background: #fff;
  border: 2px solid var(--pink-300);
  border-radius: 6px;
  box-shadow: 2px 2px 0 var(--pink-200);
}
.sf-counter .lbl {
  font: 700 8px var(--f-pixel);
  color: var(--pink-600);
  letter-spacing: 0.08em;
}
.digits {
  display: flex;
  gap: 2px;
  padding: 3px 5px;
  background: #3d1233;
  border: 2px inset var(--pink-300);
  border-radius: 4px;
}
.digits span {
  width: 17px;
  height: 22px;
  display: grid;
  place-items: center;
  background: linear-gradient(180deg, #5c1a4b, #2c0b24);
  color: #ff9ad5;
  font: 400 20px/1 var(--f-term);
  text-shadow: 0 0 6px #ff5fb3;
  border-radius: 2px;
}
.sf-counter .sub {
  font-size: 9px;
  color: var(--ink-soft);
}
.sf-friends {
  flex: 1;
  min-width: 240px;
}
.sf-h {
  display: flex;
  align-items: center;
  gap: 6px;
  font: 700 10px var(--f-pixel);
  color: var(--pink-600);
  margin-bottom: 6px;
}
.sf-h img {
  width: 13px;
  image-rendering: pixelated;
}
.sf-all {
  background: none;
  border: none;
  font: 700 9px var(--f-pixel);
  color: var(--lilac-700);
  text-decoration: underline;
  margin-left: auto;
}
.btn88-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.btn88 {
  width: 88px;
  height: 31px;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px outset #fff;
  background: linear-gradient(135deg, var(--a), var(--b));
  color: #fff;
  text-shadow: 1px 1px 0 rgba(90, 20, 70, 0.75);
  font: 700 8px/1.1 var(--f-pixel);
  box-shadow: 0 2px 0 rgba(130, 30, 90, 0.25);
}
.btn88 span {
  font-size: 7px;
  opacity: 0.92;
}
.sf-blinkies {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.sf-copy {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dotted var(--pink-300);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 10px;
  color: var(--ink-soft);
  text-align: center;
}
.sf-copy img {
  width: 16px;
  image-rendering: pixelated;
}
</style>
