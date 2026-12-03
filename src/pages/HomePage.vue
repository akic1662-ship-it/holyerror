<script setup lang="ts">
/**
 * HOME — default ACT 01 landing page inside the browser.
 * Asymmetric 3-column maximalist scrapbook layout with mixed materials:
 * retro windows, lined notebook paper, holographic foil, chrome buttons,
 * overlapping polaroids, pearl garland, and independent Deco layers.
 */
import { ref } from 'vue'
import { IMG, deco, tex, assetUrl } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { PROFILE, UPDATES, PHOTOS, MOODS, VISITORS, FAVORITES } from '../data/site'
import { HOME_DECO } from '../data/decoLayouts'
import { browser, ui, navigate, allGuestbook } from '../state/browser'
import { usePopIn } from '../composables/usePopIn'
import Panel from '../components/ui/Panel.vue'
import PhotoFrame from '../components/ui/PhotoFrame.vue'
import MiniPlayer from '../components/widgets/MiniPlayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'
import Deco from '../components/deco/Deco.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)

const pageBg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('checker-pink')}`,
  backgroundSize: '160px 160px, 32px 32px',
}
const garland = assetUrl('deco/ornament/pearl-garland.svg')
const laceEdge = `url("${assetUrl('deco/ornament/lace-edge.svg')}")`

const collage = [
  { idx: 1, photo: PHOTOS[1], tape: 'ornament.tape-pink-dots', cls: 'c1' },
  { idx: 2, photo: PHOTOS[2], tape: 'ornament.tape-lilac-stripe', cls: 'c2' },
  { idx: 4, photo: PHOTOS[4], tape: 'ornament.tape-hearts-blue', cls: 'c3' },
]

const decDays = Array.from({ length: 31 }, (_, i) => i + 1)
</script>

<template>
  <div ref="root" class="home-page" data-page="home" :style="pageBg">
    <DecoLayer :items="HOME_DECO" page="home" />

    <!-- Top pearl garland + marquee ribbon -->
    <div class="top-strip" v-bind="layerAttrs('widget', 'home.marquee')">
      <img class="garland hide-m" :src="garland" alt="" aria-hidden="true" />
      <div class="marquee-bar">
        <div class="marquee-track">
          <span v-for="n in 2" :key="n">
            ♡ WELCOME TO MY WORLD! ✧ hello, lovely! ✧ thanks for stopping by mimi’s little corner of the internet ☆ sign my guestbook before you leave!! ♡ new photos &amp; winter mixtape are UP!! ✧･ﾟ: *✧･ﾟ:*&nbsp;&nbsp;&nbsp;
          </span>
        </div>
      </div>
    </div>

    <!-- Main 3-column asymmetric scrapbook grid -->
    <div class="cols">
      <!-- ==================== LEFT: PERSONAL PROFILE ==================== -->
      <aside class="col-left">
        <Panel id="home.profile" title="ABOUT MIMI ♡" icon="pixel.bunny">
          <div class="prof-av-wrap">
            <Deco a="ornament.ribbon-bow" id="home.prof.bow" :x="-10" :y="-14" :w="52" :rot="-20" :z="5" />
            <Deco a="glossy.pearl-pink" id="home.prof.p1" :r="-4" :b="6" :w="20" :z="5" anim="bob" />
            <div class="prof-av" v-bind="layerAttrs('image', 'home.avatar')">
              <img :src="IMG.avatar.src" :alt="PROFILE.nickname" loading="eager" />
            </div>
            <span class="online-pill">
              <i class="on-dot" /> ONLINE NOW
            </span>
          </div>

          <h2 class="prof-nick" v-bind="layerAttrs('text', 'home.nickname')">{{ PROFILE.nickname }}</h2>
          <div class="prof-handle">{{ PROFILE.handle }}</div>

          <p class="prof-sig" v-bind="layerAttrs('text', 'home.signature')">“{{ PROFILE.signature }}”</p>

          <div class="prof-icons" aria-hidden="true">
            <img :src="deco('pixel.heart').src" alt="" />
            <img :src="deco('pixel.cherry').src" alt="" />
            <img :src="deco('pixel.butterfly').src" alt="" />
            <img :src="deco('pixel.star-pink').src" alt="" />
            <img :src="deco('pixel.flower').src" alt="" />
          </div>

          <div class="prof-status">
            <span class="lbl">status:</span> {{ PROFILE.statusLine }}
          </div>

          <button class="gloss-btn full" @click="navigate('about')">
            <img class="b-ico" :src="deco('pixel.arrow').src" alt="" />
            MY PROFILE / ABOUT ME
          </button>
        </Panel>

        <!-- Mini Navigation / Site Map -->
        <Panel id="home.nav" title="MY PAGES ☆" variant="lilac" icon="pixel.star">
          <ul class="nav-list">
            <li><button @click="navigate('about')"><img :src="deco('pixel.bunny').src" alt="" /> about me</button></li>
            <li><button @click="navigate('photos')"><img :src="deco('pixel.flower').src" alt="" /> photo album <em>(8)</em></button></li>
            <li><button @click="navigate('playlist')"><img :src="deco('pixel.star-pink').src" alt="" /> mixtape player <em>(5)</em></button></li>
            <li><button @click="navigate('favorites')"><img :src="deco('pixel.heart').src" alt="" /> my favorites ♡</button></li>
            <li><button @click="navigate('guestbook')"><img :src="deco('pixel.envelope').src" alt="" /> guestbook <em>({{ allGuestbook.length }})</em></button></li>
            <li><button @click="navigate('links')"><img :src="deco('pixel.cloud').src" alt="" /> cool links</button></li>
          </ul>
        </Panel>

        <!-- Cute Calendar -->
        <Panel id="home.calendar" title="DEC 2004" variant="silver" icon="pixel.sparkle">
          <div class="cal-head">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>
          <div class="cal-grid">
            <span v-for="b in 3" :key="'b' + b" />
            <span v-for="d in decDays" :key="d" :class="{ today: d === 3, heart: d === 25 }">{{ d }}</span>
          </div>
        </Panel>
      </aside>

      <!-- ==================== CENTER: HERO + COLLAGE + UPDATES ==================== -->
      <section class="col-center">
        <!-- Hero centerpiece (breaks out of card rhythm with holographic banner & overlapping art) -->
        <div class="hero-card" v-bind="layerAttrs('widget', 'home.hero')">
          <div class="hero-lace" :style="{ backgroundImage: laceEdge }" aria-hidden="true" />
          <div class="hero-top">
            <div class="hero-kicker">
              <img :src="deco('pixel.sparkle').src" alt="" />
              <span>hello, lovely!</span>
              <img :src="deco('pixel.sparkle').src" alt="" />
            </div>
            <h1 class="hero-title" v-bind="layerAttrs('text', 'home.hero.title')">
              WELCOME TO MY WORLD!
            </h1>
            <p class="hero-sub" v-bind="layerAttrs('text', 'home.hero.sub')">
              this is my little place on the internet.
            </p>
          </div>

          <div class="hero-visual-wrap" v-bind="layerAttrs('image', 'home.hero.visual')">
            <Deco a="ornament.tape-check" id="home.hero.t1" :x="16" :y="-13" :w="105" :rot="-8" :z="5" flat />
            <Deco a="ornament.tape-pink-dots" id="home.hero.t2" :r="18" :y="-11" :w="100" :rot="9" :z="5" flat />
            <Deco a="glitter.heart-pink" id="home.hero.h1" :x="-16" :b="12" :w="54" :rot="-16" :z="6" anim="float" />
            <Deco a="ornament.holo-heart" id="home.hero.h2" :r="-14" :b="-14" :w="62" :rot="14" :z="6" anim="float" :delay="0.6" />
            <img class="hero-img" :src="IMG.hero.src" :width="IMG.hero.w" :height="IMG.hero.h" alt="mimi's dreamy pink bedroom" loading="eager" />
            <span class="hero-stamp">EST. 2003 ♡ 100% GIRLY</span>
          </div>

          <!-- Content portal buttons -->
          <div class="portals" v-bind="layerAttrs('widget', 'home.portals')">
            <button class="portal-btn press" @click="navigate('photos')">
              <img :src="deco('glossy.flower-glossy').src" alt="" />
              <span>PHOTOS</span>
            </button>
            <button class="portal-btn lilac press" @click="navigate('playlist')">
              <img :src="deco('glossy.cd-holo').src" alt="" />
              <span>PLAYLIST</span>
            </button>
            <button class="portal-btn press" @click="navigate('favorites')">
              <img :src="deco('glossy.heart-chrome').src" alt="" />
              <span>FAVORITES</span>
            </button>
            <button class="portal-btn blue press" @click="navigate('guestbook')">
              <img :src="deco('glitter.bow-pink').src" alt="" />
              <span>GUESTBOOK</span>
            </button>
          </div>
        </div>

        <!-- Scrapbook Photo Collage (asymmetric overlapping frames) -->
        <div class="collage-zone" v-bind="layerAttrs('widget', 'home.collage')">
          <div class="collage-head">
            <span class="sticker-label">✦ SNAPSHOTS FROM MY CAMERA ✦</span>
            <button class="see-all" @click="navigate('photos')">see all 8 photos →</button>
          </div>
          <div class="collage-stage">
            <button
              v-for="c in collage"
              :key="c.photo.id"
              class="collage-item"
              :class="c.cls"
              @click="ui.lightbox = c.idx"
              :aria-label="`view ${c.photo.title}`"
            >
              <PhotoFrame
                :id="`home.collage.${c.photo.id}`"
                :img="c.photo.img"
                :frame="c.photo.frame"
                :caption="c.photo.title"
                :rot="c.photo.rot"
                :tape="c.tape"
                thumb
              />
            </button>
          </div>
        </div>

        <!-- Recent Updates on lined notebook paper -->
        <div class="updates-paper paper-lined" v-bind="layerAttrs('widget', 'home.updates')">
          <Deco a="ornament.tape-lilac-stripe" id="home.upd.tape" :x="24" :y="-12" :w="100" :rot="-5" :z="4" flat />
          <Deco a="glitter.star-pink" id="home.upd.star" :r="-12" :y="-14" :w="48" :rot="14" :z="4" anim="twinkle" />
          <h3 class="sec-title">✎ RECENT UPDATES</h3>
          <ul class="upd-list">
            <li v-for="u in UPDATES" :key="u.date">
              <span class="upd-date">[{{ u.date }}]</span>
              <span v-if="u.tag" class="upd-new">{{ u.tag }}</span>
              <span>{{ u.text }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- ==================== RIGHT: WIDGETS ==================== -->
      <aside class="col-right">
        <!-- Music Player -->
        <Panel id="home.music" title="MIMI’S CD PLAYER ♪" variant="lilac" icon="pixel.star-pink" future="floating-offering">
          <MiniPlayer />
        </Panel>

        <!-- Today's Mood -->
        <Panel id="home.mood" title="TODAY’S MOOD ♡" icon="pixel.heart">
          <div class="mood-current">
            <span class="mood-face">{{ MOODS.find((m) => m.id === browser.mood)?.face }}</span>
            <span class="mood-lbl">feeling: <strong>{{ MOODS.find((m) => m.id === browser.mood)?.label }}</strong></span>
          </div>
          <div class="mood-pills">
            <button
              v-for="m in MOODS"
              :key="m.id"
              class="mood-pill press"
              :class="{ on: browser.mood === m.id }"
              @click="browser.mood = m.id"
            >
              {{ m.label }}
            </button>
          </div>
        </Panel>

        <!-- Favorites Peek -->
        <Panel id="home.favs" title="MY FAVORITES ☆" variant="blue" icon="pixel.star">
          <div class="fav-peek">
            <button v-for="f in FAVORITES.things" :key="f.name" class="fav-thumb press" @click="navigate('favorites')">
              <img :src="f.img.thumb" :alt="f.name" loading="lazy" />
              <span>{{ f.name }}</span>
            </button>
          </div>
        </Panel>

        <!-- Mini Guestbook -->
        <Panel id="home.mini-gb" title="MINI GUESTBOOK ✎" icon="pixel.envelope" future="private-prayer">
          <div class="mgb-list">
            <div v-for="g in allGuestbook.slice(0, 3)" :key="g.id" class="mgb-item">
              <div class="mgb-top">
                <strong>{{ g.name }}</strong>
                <span>{{ g.time.split('·')[0] }}</span>
              </div>
              <p>{{ g.message }}</p>
            </div>
          </div>
          <button class="gloss-btn sm full" style="margin-top: 8px" @click="navigate('guestbook')">
            sign my guestbook ♡
          </button>
        </Panel>

        <!-- Recent Visitors -->
        <Panel id="home.visitors" title="RECENT VISITORS" variant="silver" icon="pixel.butterfly">
          <ul class="vis-list">
            <li v-for="v in VISITORS" :key="v.name">
              <img :src="deco(v.icon).src" alt="" />
              <strong>{{ v.name }}</strong>
              <span class="vis-when">{{ v.when }}</span>
            </li>
          </ul>
        </Panel>
      </aside>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.home-page {
  position: relative;
  min-height: 100%;
  padding: 14px 18px 24px;
  overflow: hidden;
}

/* top garland + marquee */
.top-strip {
  position: relative;
  margin-bottom: 14px;
}
.garland {
  position: absolute;
  top: -16px;
  left: 50%;
  translate: -50% 0;
  width: min(760px, 78%);
  z-index: 6;
  pointer-events: none;
  filter: drop-shadow(0 3px 4px rgba(150, 30, 100, 0.22));
}
.marquee-bar {
  overflow: hidden;
  padding: 5px 0;
  background: var(--holo);
  background-size: 200% 100%;
  animation: shimmer 9s linear infinite;
  border: 2px solid #fff;
  outline: 1px solid var(--pink-400);
  border-radius: 999px;
  box-shadow: 0 4px 12px -6px rgba(150, 30, 100, 0.45);
}
.marquee-track {
  display: flex;
  width: max-content;
  animation: marquee 24s linear infinite;
  font: 700 10px var(--f-pixel);
  color: var(--pink-700);
  text-shadow: 1px 1px 0 #fff;
}
.marquee-bar:hover .marquee-track {
  animation-play-state: paused;
}

/* 3-column asymmetric desktop layout */
.cols {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr) 264px;
  gap: 16px;
  align-items: start;
}
.col-left,
.col-right,
.col-center {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

/* left profile */
.prof-av-wrap {
  position: relative;
  width: 146px;
  margin: 4px auto 8px;
}
.prof-av {
  width: 146px;
  height: 146px;
  border-radius: 14px;
  padding: 4px;
  background: var(--holo);
  border: 2px solid var(--pink-400);
  box-shadow: 0 6px 14px -8px rgba(150, 30, 100, 0.55);
}
.prof-av img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 9px;
}
.online-pill {
  position: absolute;
  left: 50%;
  bottom: -9px;
  translate: -50% 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  background: #fff;
  border: 1.5px solid var(--pink-500);
  border-radius: 999px;
  font: 700 8.5px var(--f-pixel);
  color: var(--pink-700);
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(150, 30, 100, 0.2);
}
.on-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5ae68a;
  box-shadow: 0 0 6px #5ae68a;
  animation: blink 1.6s infinite;
}
.prof-nick {
  margin: 12px 0 0;
  text-align: center;
  font: 400 24px/1 var(--f-bubble);
  color: var(--pink-600);
  text-shadow: 2px 2px 0 var(--pink-200);
}
.prof-handle {
  text-align: center;
  font: 700 10px var(--f-pixel);
  color: var(--lilac-700);
  margin-top: 2px;
}
.prof-sig {
  margin: 8px 0;
  padding: 6px 8px;
  background: var(--pink-50);
  border: 1px dashed var(--pink-300);
  border-radius: 6px;
  font: 700 16px/1.15 var(--f-hand);
  text-align: center;
  color: var(--ink);
}
.prof-icons {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 6px 0;
}
.prof-icons img {
  width: 15px;
  height: 15px;
  image-rendering: pixelated;
}
.prof-status {
  font-size: 10.5px;
  padding: 5px 7px;
  background: #fff;
  border: 1px solid var(--pink-200);
  border-radius: 4px;
  margin-bottom: 8px;
}
.prof-status .lbl {
  font: 700 9px var(--f-pixel);
  color: var(--pink-600);
}
.full {
  width: 100%;
}
.b-ico {
  width: 12px;
  image-rendering: pixelated;
}

/* mini nav */
.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-list button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  border: 1px solid var(--lilac-200);
  border-radius: 5px;
  background: linear-gradient(90deg, #fff, var(--lilac-50));
  font: 700 10px var(--f-pixel);
  color: var(--ink);
  text-align: left;
  transition: transform 0.15s, background 0.15s;
}
.nav-list button:hover {
  background: var(--pink-100);
  border-color: var(--pink-400);
  color: var(--pink-700);
  transform: translateX(3px);
}
.nav-list img {
  width: 13px;
  image-rendering: pixelated;
}
.nav-list em {
  font-style: normal;
  margin-left: auto;
  color: var(--pink-500);
}

/* calendar */
.cal-head,
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}
.cal-head {
  font: 700 9px var(--f-pixel);
  color: var(--pink-600);
  margin-bottom: 4px;
}
.cal-grid span {
  font: 600 10px/20px var(--f-body);
  border-radius: 4px;
}
.cal-grid .today {
  background: var(--pink-400);
  color: #fff;
  font-weight: 800;
}
.cal-grid .heart {
  background: var(--pink-100);
  color: var(--pink-600);
  outline: 1px dashed var(--pink-400);
}

/* center hero */
.hero-card {
  position: relative;
  padding: 18px 18px 16px;
  background:
    radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.92), transparent 55%),
    linear-gradient(145deg, #fff4fb 0%, #ffe0f2 48%, #efe4ff 100%);
  border: 3px solid #fff;
  outline: 2px solid var(--pink-400);
  border-radius: 16px;
  box-shadow: 0 14px 32px -14px rgba(150, 30, 100, 0.45);
}
.hero-lace {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: -14px;
  height: 18px;
  background-repeat: repeat-x;
  background-size: 36px 20px;
  pointer-events: none;
  filter: drop-shadow(0 2px 2px rgba(150, 30, 100, 0.16));
}
.hero-top {
  text-align: center;
  margin-bottom: 12px;
}
.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 2px 12px;
  background: #fff;
  border: 1.5px dashed var(--pink-400);
  border-radius: 999px;
  font: 700 19px/1.1 var(--f-hand);
  color: var(--pink-600);
}
.hero-kicker img {
  width: 14px;
  image-rendering: pixelated;
}
.hero-title {
  margin: 6px 0 4px;
  font: 400 clamp(28px, 3.6vw, 48px) / 1.02 var(--f-bubble);
  letter-spacing: 0.02em;
  color: #ff4fa3;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow:
    0 3px 0 #d93a8a,
    0 6px 0 rgba(255, 160, 215, 0.75),
    0 10px 18px rgba(170, 30, 110, 0.3);
}
.hero-sub {
  margin: 0;
  font: 700 13px var(--f-puff);
  color: var(--lilac-700);
  letter-spacing: 0.02em;
}
.hero-visual-wrap {
  position: relative;
  margin: 12px 4px 14px;
  padding: 6px;
  background: #fff;
  border: 2px solid var(--pink-300);
  border-radius: 12px;
  box-shadow: 0 12px 24px -12px rgba(130, 30, 90, 0.55);
  transform: rotate(-0.8deg);
}
.hero-img {
  width: 100%;
  height: auto;
  border-radius: 7px;
}
.hero-stamp {
  position: absolute;
  left: 14px;
  top: 14px;
  padding: 3px 9px;
  background: rgba(255, 255, 255, 0.9);
  border: 1.5px solid var(--pink-500);
  border-radius: 999px;
  font: 700 9px var(--f-pixel);
  color: var(--pink-700);
  transform: rotate(-4deg);
}

/* portal buttons */
.portals {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.portal-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 6px;
  border: 2px solid #fff;
  outline: 1px solid var(--pink-400);
  border-radius: 12px;
  background: var(--chrome-pink);
  color: #fff;
  font: 700 10px var(--f-pixel);
  text-shadow: 1px 1px 0 var(--pink-700);
  box-shadow: 0 4px 10px -4px rgba(160, 30, 100, 0.5);
  transition: transform 0.18s var(--ease-pop), filter 0.15s;
}
.portal-btn.lilac {
  background: var(--chrome-lilac);
  outline-color: var(--lilac-500);
  text-shadow: 1px 1px 0 var(--lilac-700);
}
.portal-btn.blue {
  background: var(--chrome-blue);
  outline-color: var(--blue-400);
  text-shadow: 1px 1px 0 #3a7ac0;
}
.portal-btn:hover {
  transform: translateY(-3px) rotate(-1deg);
  filter: brightness(1.06);
}
.portal-btn img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  filter: drop-shadow(0 2px 2px rgba(100, 20, 70, 0.3));
}

/* photo collage */
.collage-zone {
  position: relative;
  margin-top: 8px;
  padding: 12px 10px 14px;
  background: rgba(255, 255, 255, 0.6);
  border: 2px dotted var(--pink-400);
  border-radius: 14px;
}
.collage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.see-all {
  background: none;
  border: none;
  font: 700 10px var(--f-pixel);
  color: var(--pink-600);
  text-decoration: underline;
}
.collage-stage {
  display: grid;
  grid-template-columns: 1.05fr 0.9fr 1.15fr;
  gap: 10px;
  align-items: center;
  padding: 6px 4px;
}
.collage-item {
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  transition: transform 0.25s var(--ease-pop), z-index 0s;
}
.collage-item:hover {
  transform: scale(1.05) translateY(-4px);
  z-index: 10;
}
.collage-item.c2 {
  margin-top: -12px;
}

/* updates notebook paper */
.updates-paper {
  position: relative;
  padding: 14px 16px 14px 40px;
  border: 1px solid var(--pink-300);
  border-radius: 4px;
  transform: rotate(0.5deg);
}
.upd-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.upd-list li {
  line-height: 24px;
  font-size: 12px;
}
.upd-date {
  font: 700 10px var(--f-pixel);
  color: var(--pink-600);
  margin-right: 6px;
}
.upd-new {
  display: inline-block;
  margin-right: 5px;
  padding: 0 5px;
  background: var(--pink-500);
  color: #fff;
  font: 700 8px/15px var(--f-pixel);
  border-radius: 3px;
  animation: blink 1.1s steps(2) infinite;
}

/* right widgets */
.mood-current {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px;
  background: var(--pink-50);
  border: 1px dashed var(--pink-300);
  border-radius: 8px;
  margin-bottom: 8px;
}
.mood-face {
  font: 700 18px var(--f-puff);
  color: var(--pink-600);
}
.mood-lbl {
  font-size: 11px;
  color: var(--ink-soft);
}
.mood-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
}
.mood-pill {
  padding: 3px 8px;
  border: 1px solid var(--pink-300);
  border-radius: 999px;
  background: #fff;
  font: 700 9px var(--f-pixel);
  color: var(--ink-soft);
}
.mood-pill.on {
  background: var(--chrome-pink);
  border-color: var(--pink-600);
  color: #fff;
  text-shadow: 1px 1px 0 var(--pink-700);
}

.fav-peek {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.fav-thumb {
  border: 2px solid #fff;
  outline: 1px solid var(--blue-400);
  border-radius: 6px;
  padding: 0;
  overflow: hidden;
  background: #fff;
  position: relative;
}
.fav-thumb img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
.fav-thumb span {
  display: block;
  padding: 2px 4px;
  font: 700 8.5px var(--f-pixel);
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mgb-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mgb-item {
  padding: 6px 8px;
  background: var(--pink-50);
  border: 1px solid var(--pink-200);
  border-radius: 8px;
}
.mgb-top {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
}
.mgb-top strong {
  color: var(--pink-700);
}
.mgb-top span {
  color: var(--ink-soft);
  font-size: 9px;
}
.mgb-item p {
  margin: 2px 0 0;
  font-size: 11px;
  line-height: 1.35;
}

.vis-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.vis-list li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  padding-bottom: 4px;
  border-bottom: 1px dotted var(--silver-3);
}
.vis-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.vis-list img {
  width: 13px;
  image-rendering: pixelated;
}
.vis-when {
  margin-left: auto;
  font-size: 9.5px;
  color: var(--ink-soft);
}

/* responsive */
@media (max-width: 1120px) {
  .cols {
    grid-template-columns: 215px minmax(0, 1fr);
  }
  .col-right {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }
}
@media (max-width: 780px) {
  .home-page {
    padding: 10px 10px 18px;
  }
  .cols {
    grid-template-columns: 1fr;
  }
  .col-center {
    order: -1;
  }
  .portals {
    grid-template-columns: repeat(2, 1fr);
  }
  .collage-stage {
    grid-template-columns: 1fr 1fr;
  }
  .collage-item.c3 {
    grid-column: 1 / -1;
  }
  .collage-item.c2 {
    margin-top: 0;
  }
}
</style>
