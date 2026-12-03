<script setup lang="ts">
/**
 * Pink Y2K desktop wallpaper + desktop icons + taskbar around the browser window.
 * If the visitor minimizes or closes the browser, clicking the desktop icon or
 * taskbar button brings it right back.
 */
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { browser, ui, current, titleFor, navigate, resetAct01 } from '../../state/browser'
import { deco, tex } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import { resetScene } from '../../core/scene'
import { director, resetAllEffects } from '../../core/director'
import { resetCorruption } from '../../core/corruption'

const clock = ref('')
let timer = 0
function tick() {
  const d = new Date()
  clock.value = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
onMounted(() => {
  tick()
  timer = window.setInterval(tick, 15000)
})
onBeforeUnmount(() => clearInterval(timer))

function openBrowser(route?: 'home' | 'photos' | 'playlist' | 'guestbook') {
  browser.window.state = 'normal'
  if (route) navigate(route)
  ui.startMenu = false
}

function resetEverything() {
  resetAct01()
  resetCorruption()
  resetScene()
  resetAllEffects()
  ui.startMenu = false
}

const bgStyle = computed(() => ({
  backgroundImage:
    director.backgroundShift?.image ??
    `${tex('stars-tile')}, ${tex('hearts-tile')}, linear-gradient(135deg, #ffd1ec 0%, #e9d9ff 50%, #cdeeff 100%)`,
  filter: director.backgroundShift?.filter,
}))
</script>

<template>
  <div class="desktop" :style="bgStyle" v-bind="layerAttrs('chrome', 'desktop.wallpaper')" @click="ui.startMenu = false">
    <!-- Desktop shortcut icons (visible behind/around browser or when minimized/closed) -->
    <div class="d-icons hide-m" aria-label="Desktop shortcuts">
      <button class="d-ico" @dblclick="openBrowser('home')" @click="openBrowser('home')">
        <img :src="deco('glossy.heart-chrome').src" alt="" />
        <span>My Little Internet</span>
      </button>
      <button class="d-ico" @click="openBrowser('photos')">
        <img :src="deco('glitter.flower-pink').src" alt="" />
        <span>My Photos</span>
      </button>
      <button class="d-ico" @click="openBrowser('playlist')">
        <img :src="deco('glossy.cd-holo').src" alt="" />
        <span>Mixtape CD</span>
      </button>
      <button class="d-ico" @click="openBrowser('guestbook')">
        <img :src="deco('pixel.envelope').src" alt="" class="pix" />
        <span>Guestbook</span>
      </button>
    </div>

    <!-- Centered browser window -->
    <div v-show="browser.window.state !== 'minimized' && browser.window.state !== 'closed'" class="d-stage">
      <slot />
    </div>

    <!-- Closed/minimized helper note -->
    <div v-if="browser.window.state === 'closed'" class="d-empty panel">
      <header class="panel-bar"><span class="ttl">mimi's desktop ♡</span></header>
      <div class="panel-body">
        <p>Pinkscape Navigator was closed ~</p>
        <button class="gloss-btn" @click="openBrowser('home')">re-open my little internet ♡</button>
      </div>
    </div>

    <!-- Retro Taskbar -->
    <div class="taskbar hide-m" @click.stop v-bind="layerAttrs('chrome', 'desktop.taskbar')">
      <button class="start-btn press" @click="ui.startMenu = !ui.startMenu">
        <img :src="deco('pixel.heart').src" alt="" />
        <span>start</span>
      </button>

      <button
        v-if="browser.window.state !== 'closed'"
        class="tb-app"
        :class="{ active: browser.window.state !== 'minimized' }"
        @click="browser.window.state = browser.window.state === 'minimized' ? 'normal' : 'minimized'"
      >
        <img :src="deco('pixel.heart-beat').src" alt="" />
        <span>{{ titleFor(current.route) }} — Pinkscape</span>
      </button>

      <div class="tb-tray">
        <img :src="deco('pixel.sparkle').src" alt="" />
        <span>{{ clock }}</span>
      </div>

      <!-- Start menu -->
      <div v-if="ui.startMenu" class="start-menu panel">
        <header class="panel-bar"><span class="ttl">mimi’s pc ♡</span></header>
        <div class="sm-list">
          <button @click="openBrowser('home')"><img :src="deco('pixel.heart').src" alt="" /> Home</button>
          <button @click="openBrowser('photos')"><img :src="deco('pixel.flower').src" alt="" /> Photos</button>
          <button @click="openBrowser('playlist')"><img :src="deco('pixel.star-pink').src" alt="" /> Playlist</button>
          <button @click="openBrowser('guestbook')"><img :src="deco('pixel.envelope').src" alt="" /> Guestbook</button>
          <hr />
          <button @click="resetEverything()"><img :src="deco('pixel.sparkle').src" alt="" /> Reset scene &amp; tabs</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.desktop {
  position: relative;
  width: 100vw;
  height: 100dvh;
  overflow: hidden;
  display: grid;
  place-items: center;
  padding-bottom: 34px;
}
.d-icons {
  position: absolute;
  top: 16px;
  left: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  z-index: 1;
}
.d-ico {
  width: 78px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 5px 3px;
}
.d-ico:hover {
  background: rgba(255, 255, 255, 0.45);
  border-color: rgba(255, 124, 197, 0.7);
}
.d-ico img {
  width: 38px;
  height: 38px;
  object-fit: contain;
  filter: var(--shadow-sticker);
}
.d-ico img.pix {
  image-rendering: pixelated;
}
.d-ico span {
  font: 700 9px/1.2 var(--f-pixel);
  color: #fff;
  text-align: center;
  text-shadow: 1px 1px 0 var(--pink-700), 0 0 4px var(--pink-600);
}
.d-stage {
  position: relative;
  z-index: 5;
}
.d-empty {
  z-index: 5;
  text-align: center;
  width: 280px;
}
.d-empty p {
  margin: 4px 0 12px;
}

.taskbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 34px;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
  background: linear-gradient(180deg, #ffbae0 0%, #ff82c6 48%, #f055a8 52%, #ff9ad4 100%);
  border-top: 2px solid #fff;
  box-shadow: 0 -2px 10px rgba(130, 30, 90, 0.25);
}
.start-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 25px;
  padding: 0 12px;
  border: 1px solid var(--pink-700);
  border-radius: 999px;
  background: var(--chrome-lilac);
  color: #fff;
  font: 700 10px var(--f-pixel);
  text-shadow: 1px 1px 0 var(--lilac-700);
  box-shadow: inset 0 1px 0 #fff;
}
.start-btn img,
.tb-app img,
.tb-tray img {
  width: 13px;
  image-rendering: pixelated;
}
.tb-app {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 12px;
  border: 1px solid var(--pink-700);
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.65);
  font: 700 10px var(--f-pixel);
  color: var(--pink-900);
}
.tb-app.active {
  background: #fff;
  box-shadow: inset 1px 1px 2px rgba(150, 30, 100, 0.25);
}
.tb-tray {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px inset var(--pink-300);
  border-radius: 5px;
  font: 700 10px var(--f-pixel);
  color: var(--pink-700);
}
.start-menu {
  position: absolute;
  bottom: 36px;
  left: 6px;
  width: 200px;
}
.sm-list {
  display: flex;
  flex-direction: column;
  padding: 4px;
}
.sm-list button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border: none;
  background: none;
  border-radius: 4px;
  text-align: left;
  font: 700 10px var(--f-pixel);
  color: var(--ink);
}
.sm-list button:hover {
  background: var(--pink-100);
  color: var(--pink-600);
}
.sm-list img {
  width: 14px;
  image-rendering: pixelated;
}
.sm-list hr {
  border: none;
  border-top: 1px dashed var(--pink-300);
  margin: 4px 0;
}

@media (max-width: 900px) {
  .desktop {
    padding-bottom: 0;
  }
}
</style>
