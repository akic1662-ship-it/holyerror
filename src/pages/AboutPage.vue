<script setup lang="ts">
/** ABOUT ME — early-2000s personal profile scrapbook page. */
import { ref } from 'vue'
import { IMG, deco, tex } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { PROFILE, BLINKIES } from '../data/site'
import { ABOUT_DECO } from '../data/decoLayouts'
import { usePopIn } from '../composables/usePopIn'
import Panel from '../components/ui/Panel.vue'
import Blinkie from '../components/ui/Blinkie.vue'
import Deco from '../components/deco/Deco.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)
const bg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('gingham')}`,
  backgroundSize: '160px 160px, 24px 24px',
}
</script>

<template>
  <div ref="root" class="about-page" data-page="about" :style="bg">
    <DecoLayer :items="ABOUT_DECO" page="about" />

    <header class="ab-banner" v-bind="layerAttrs('text', 'about.header')">
      <span class="sticker-label">♡ ALL ABOUT THE WEB-PRINCESS ♡</span>
      <h1>ABOUT ME</h1>
      <p>get to know mimi ~ stats, likes, secret survey &amp; blinkies</p>
    </header>

    <div class="ab-grid">
      <!-- Left ID card -->
      <div class="ab-left">
        <Panel id="about.idcard" title="MIMI.JPG — ID CARD" icon="pixel.bunny">
          <div class="id-photo" v-bind="layerAttrs('image', 'about.avatar')">
            <Deco a="ornament.tape-pink-dots" id="about.av.tape" :x="40" :y="-11" :w="92" :rot="-4" :z="4" flat />
            <img :src="IMG.avatar.src" alt="mimi" />
          </div>
          <h2 class="id-name">{{ PROFILE.nickname }}</h2>
          <div class="id-handle">{{ PROFILE.handle }}</div>

          <dl class="facts">
            <div v-for="[k, v] in PROFILE.facts" :key="k" class="fact-row">
              <dt>{{ k }}</dt>
              <dd>{{ v }}</dd>
            </div>
          </dl>

          <div class="id-sig">
            <span>my signature:</span>
            <p>“{{ PROFILE.signature }}”</p>
          </div>
        </Panel>

        <Panel id="about.currently" title="CURRENTLY ♪" variant="lilac" icon="pixel.sparkle">
          <ul class="heart-list cur-list">
            <li v-for="[k, v] in PROFILE.currently" :key="k">
              <strong>{{ k }}:</strong> {{ v }}
            </li>
          </ul>
        </Panel>
      </div>

      <!-- Right notebook bio + likes + tags + survey -->
      <div class="ab-right">
        <div class="bio-paper paper-lined" v-bind="layerAttrs('text', 'about.bio')">
          <Deco a="glitter.heart-lilac" id="about.bio.h" :r="-14" :y="-14" :w="52" :rot="16" :z="4" anim="float" />
          <h3 class="sec-title">♡ HI, I’M MIMI!</h3>
          <p class="bio-text">{{ PROFILE.about }}</p>
        </div>

        <div class="two-col">
          <Panel id="about.likes" title="THINGS I LOVE ♡" icon="pixel.heart">
            <div class="chip-wrap">
              <span v-for="l in PROFILE.likes" :key="l" class="chip pink">♡ {{ l }}</span>
            </div>
          </Panel>
          <Panel id="about.dislikes" title="NO THANKS :(" variant="silver" icon="pixel.cloud">
            <ul class="heart-list">
              <li v-for="d in PROFILE.dislikes" :key="d">{{ d }}</li>
            </ul>
          </Panel>
        </div>

        <Panel id="about.tags" title="INTEREST TAGS ☆" variant="blue" icon="pixel.star">
          <div class="tag-cloud">
            <span v-for="t in PROFILE.tags" :key="t" class="tag">{{ t }}</span>
          </div>
        </Panel>

        <Panel id="about.survey" title="MINI SURVEY ✎" variant="lilac" icon="pixel.flower">
          <div v-for="[q, a] in PROFILE.survey" :key="q" class="qa">
            <div class="q"><img :src="deco('pixel.star-pink').src" alt="" /> {{ q }}</div>
            <div class="a">→ {{ a }}</div>
          </div>
        </Panel>

        <div class="ab-blinkies">
          <Blinkie v-for="b in BLINKIES" :key="b.text" v-bind="b" />
        </div>
      </div>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.about-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 26px;
  overflow: hidden;
}
.ab-banner {
  text-align: center;
  margin-bottom: 16px;
}
.ab-banner h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 46px) / 1 var(--f-bubble);
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--pink-600), 0 8px 16px rgba(170, 30, 110, 0.25);
}
.ab-banner p {
  margin: 0;
  font: 700 13px var(--f-puff);
  color: var(--lilac-700);
}
.ab-grid {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.ab-left,
.ab-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.id-photo {
  position: relative;
  width: 180px;
  margin: 6px auto 10px;
  padding: 6px;
  background: #fff;
  border: 2px solid var(--pink-300);
  box-shadow: 0 8px 16px -10px rgba(150, 30, 100, 0.5);
  transform: rotate(-2deg);
}
.id-photo img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
.id-name {
  margin: 0;
  text-align: center;
  font: 400 28px/1 var(--f-bubble);
  color: var(--pink-600);
}
.id-handle {
  text-align: center;
  font: 700 10px var(--f-pixel);
  color: var(--lilac-700);
  margin-bottom: 10px;
}
.facts {
  margin: 0;
  border-top: 1px dashed var(--pink-300);
}
.fact-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 2px;
  border-bottom: 1px dotted var(--pink-200);
  font-size: 11px;
}
.fact-row dt {
  font: 700 9.5px var(--f-pixel);
  color: var(--pink-600);
}
.fact-row dd {
  margin: 0;
  text-align: right;
}
.id-sig {
  margin-top: 10px;
  padding: 8px;
  background: var(--pink-50);
  border: 1px dashed var(--pink-300);
  border-radius: 6px;
  text-align: center;
}
.id-sig span {
  font: 700 8.5px var(--f-pixel);
  color: var(--ink-soft);
}
.id-sig p {
  margin: 2px 0 0;
  font: 700 19px/1.1 var(--f-hand);
  color: var(--pink-700);
}
.cur-list li {
  margin-bottom: 4px;
}

.bio-paper {
  position: relative;
  padding: 16px 18px 16px 42px;
  border: 1px solid var(--pink-300);
  border-radius: 4px;
  transform: rotate(-0.4deg);
}
.bio-text {
  margin: 0;
  font-size: 13px;
  line-height: 24px;
}
.two-col {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 14px;
}
.chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.chip {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--pink-100);
  border: 1px solid var(--pink-300);
  font-size: 11px;
  font-weight: 700;
  color: var(--pink-700);
}
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  padding: 4px 10px;
  background: var(--holo);
  border: 1px solid #fff;
  outline: 1px solid var(--blue-400);
  border-radius: 6px;
  font: 700 10px var(--f-pixel);
  color: var(--ink);
}
.qa {
  margin-bottom: 8px;
}
.qa:last-child {
  margin-bottom: 0;
}
.q {
  display: flex;
  align-items: center;
  gap: 6px;
  font: 700 10.5px var(--f-pixel);
  color: var(--lilac-700);
}
.q img {
  width: 12px;
  image-rendering: pixelated;
}
.a {
  margin-left: 18px;
  font: 700 17px/1.2 var(--f-hand);
  color: var(--ink);
}
.ab-blinkies {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

@media (max-width: 820px) {
  .ab-grid,
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>
