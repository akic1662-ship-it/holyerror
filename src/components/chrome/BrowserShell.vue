<script setup lang="ts">
/**
 * Browser Chrome — the authentic early-2000s girly browser shell.
 * Strictly separated from internal website pages (rendered in <slot />).
 */
import { ref, watch, computed } from 'vue'
import {
  browser,
  ui,
  activeTab,
  current,
  BOOKMARKS,
  navigate,
  resolveUrl,
  back,
  forward,
  canBack,
  canForward,
  refresh,
  selectTab,
  newTab,
  closeTab,
  toggleStar,
  titleFor,
  type Route,
} from '../../state/browser'
import { SITE } from '../../data/site'
import { deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import { requestAct } from '../../core/stage'
import { scene } from '../../core/scene'
import { director, chromePartStyle } from '../../core/director'
import {
  corruption,
  transient,
  enterArchiveAct02,
  onPageExplored,
  triggerRestoreLastSession,
  bookmarkLabelFor,
  addressDisplayFor,
} from '../../core/corruption'

const addr = ref(addressDisplayFor(current.value.url))
const viewport = ref<HTMLElement | null>(null)
watch(
  () => [current.value.url, activeTab.value.id, corruption.currentStage, corruption.corruptionTier],
  () => {
    addr.value = addressDisplayFor(current.value.url)
  },
)
watch(
  () => [current.value.route, activeTab.value.id],
  () => {
    if (viewport.value) viewport.value.scrollTop = 0
    onPageExplored(current.value.route)
  },
)
const isStarred = computed(() => browser.starred.includes(current.value.route))

const shellStyle = computed(() => {
  const off = director.windowOffsets['browser.shell']
  if (!off) return undefined
  return {
    transform: `translate(${off.x ?? 0}px, ${off.y ?? 0}px) rotate(${off.rot ?? 0}deg) scale(${off.scale ?? 1})`,
  }
})

const viewportOverlayStyle = computed(() => {
  const bg = director.backgroundShift
  if (!bg) return undefined
  return {
    background: bg.tint ?? undefined,
    opacity: bg.opacity ?? (bg.tint ? 0.25 : 0),
  }
})

function submitAddress() {
  const r = resolveUrl(addr.value.split('?')[0])
  if (r === 'archive') {
    onBookmark('archive')
    return
  }
  navigate(r, r === 'notfound' ? addr.value : undefined)
}

async function onBookmark(r: Route) {
  if (r === 'archive') {
    // Keep browser shell & user's previous browsing state, navigate to ArchivePage,
    // and transition NORMAL -> SUBTLE (never regresses if already CORRUPTED).
    navigate('archive')
    enterArchiveAct02('bookmark:archive')
    await requestAct('ACT_02', 'bookmark:archive', {
      fromRoute: current.value.route,
      scene: scene.state,
      stage: corruption.currentStage,
      integrity: corruption.integrity,
    })
    return
  }
  navigate(r)
}

async function onRestoreLastSession() {
  await triggerRestoreLastSession()
}

function toggleMax() {
  browser.window.state = browser.window.state === 'maximized' ? 'normal' : 'maximized'
}
</script>

<template>
  <div
    class="browser"
    :class="{ max: browser.window.state === 'maximized' }"
    :style="shellStyle"
    :data-collapse="director.chromeCollapse.level"
    v-bind="layerAttrs('chrome', 'browser.shell')"
  >
    <!-- 1. Title bar -->
    <header
      class="b-titlebar"
      :style="chromePartStyle('titlebar')"
      @dblclick="toggleMax"
      v-bind="layerAttrs('chrome', 'browser.titlebar')"
    >
      <img class="b-appico" :src="deco('pixel.heart-beat').src" alt="" />
      <span class="b-title">{{ titleFor(current.route) }} — {{ SITE.browserName }} 6.0</span>
      <span class="b-spark hide-m">✧･ﾟ: *✧･ﾟ:*</span>
      <div class="b-winbtns">
        <button aria-label="minimize" title="Minimize" @click="browser.window.state = 'minimized'">_</button>
        <button aria-label="maximize" title="Maximize" @click="toggleMax">{{ browser.window.state === 'maximized' ? '❐' : '□' }}</button>
        <button class="x" aria-label="close" title="Close" @click="browser.window.state = 'closed'">✕</button>
      </div>
    </header>

    <!-- 2. Tabs -->
    <div
      class="b-tabs"
      :class="{ 'tabs-overlap': corruption.corruptionTier >= 3 }"
      role="tablist"
      :style="chromePartStyle('tabs')"
      v-bind="layerAttrs('chrome', 'browser.tabs')"
    >
      <div
        v-for="t in browser.tabs"
        :key="t.id"
        role="tab"
        :aria-selected="t.id === activeTab.id"
        class="b-tab"
        :class="{ active: t.id === activeTab.id, duplicated: t.duplicated }"
        @click="selectTab(t.id)"
      >
        <img class="tab-ico" :src="deco(t.history[t.index].route === 'photos' ? 'pixel.flower' : t.history[t.index].route === 'playlist' ? 'pixel.star-pink' : t.history[t.index].route === 'favorites' ? 'pixel.star' : 'pixel.heart').src" alt="" />
        <span class="tab-ttl">{{ t.titleOverride ?? titleFor(t.history[t.index].route) }}</span>
        <button
          v-if="browser.tabs.length > 1"
          class="tab-x"
          aria-label="close tab"
          @click.stop="closeTab(t.id)"
        >
          ×
        </button>
      </div>
      <button class="b-tab-new" aria-label="new tab" title="New tab" @click="newTab('home')">+</button>
    </div>

    <!-- 3. Navigation & Address bar -->
    <div class="b-nav" :style="chromePartStyle('navbar')" v-bind="layerAttrs('chrome', 'browser.navbar')">
      <div class="nav-btns">
        <button class="nav-btn" :disabled="!canBack" title="Back" aria-label="back" @click="back">◄</button>
        <button class="nav-btn" :disabled="!canForward" title="Forward" aria-label="forward" @click="forward">►</button>
        <button class="nav-btn" title="Refresh" aria-label="refresh" @click="refresh">↻</button>
        <button class="nav-btn hide-m" title="Home" aria-label="home" @click="navigate('home')">⌂</button>
      </div>

      <form class="addr-form" @submit.prevent="submitAddress">
        <span class="addr-lbl hide-m">Address</span>
        <div class="addr-box">
          <img class="addr-ico" :src="deco('pixel.bunny').src" alt="" />
          <input v-model="addr" type="text" aria-label="address bar" spellcheck="false" />
          <button
            type="button"
            class="star-btn"
            :class="{ on: isStarred }"
            :title="isStarred ? 'Bookmarked!' : 'Bookmark this page'"
            aria-label="toggle bookmark star"
            @click="toggleStar"
          >
            {{ isStarred ? '★' : '☆' }}
          </button>
        </div>
        <button type="submit" class="go-btn">GO</button>
      </form>

      <div class="throbber" :class="{ busy: ui.loading }" title="Pinkscape">
        <img :src="deco('glossy.heart-chrome').src" alt="" />
      </div>
    </div>

    <!-- 4. Bookmark bar (+ RESTORE LAST SESSION when unlocked) -->
    <nav
      class="b-bookmarks"
      aria-label="Bookmarks"
      :style="chromePartStyle('bookmarks')"
      v-bind="layerAttrs('chrome', 'browser.bookmarks', { future: 'altar-tabs' })"
    >
      <span class="bm-lbl hide-m">Links:</span>
      <button
        v-for="bm in BOOKMARKS"
        :key="bm.route"
        class="bm-btn press"
        :class="{ active: current.route === bm.route }"
        :data-bookmark="bm.route"
        @click="onBookmark(bm.route)"
      >
        <img :src="deco(bm.icon).src" alt="" />
        <span>{{ bookmarkLabelFor(bm.route, bm.label) }}</span>
      </button>

      <button
        v-if="corruption.canEnterCollapse"
        class="restore-btn press"
        :class="{ triggered: corruption.currentStage === 'READY_FOR_COLLAPSE' || transient.restoreClicked }"
        data-testid="restore-last-session"
        v-bind="layerAttrs('chrome', 'anomaly.restore-btn')"
        @click="onRestoreLastSession"
      >
        <img :src="deco('pixel.sparkle').src" alt="" />
        <span class="restore-txt">
          {{ corruption.currentStage === 'READY_FOR_COLLAPSE' ? 'SESSION READY · ACT 03' : 'RESTORE LAST SESSION' }}
        </span>
      </button>
    </nav>

    <!-- 5. Viewport (internal website lives here) -->
    <main ref="viewport" class="b-viewport scroll-pink" v-bind="layerAttrs('chrome', 'browser.viewport')">
      <slot />
      <div v-if="director.backgroundShift?.tint" class="vp-tint" :style="viewportOverlayStyle" aria-hidden="true" />
    </main>

    <!-- 6. Status bar -->
    <footer class="b-status" :style="chromePartStyle('statusbar')" v-bind="layerAttrs('chrome', 'browser.statusbar')">
      <img v-if="ui.loading" class="st-load" :src="deco('pixel.loading').src" alt="" />
      <img v-else class="st-ico" :src="deco('pixel.sparkle').src" alt="" />
      <span class="st-msg">{{ ui.status }}</span>
      <span class="st-sep hide-m" />
      <span class="st-zone hide-m">♡ My Little Internet</span>
      <span class="st-sep hide-m" />
      <span class="st-zoom hide-m" data-testid="integrity-readout">
        {{ scene.state === 'ACT_01_NORMAL' ? '100%' : `Integrity ${scene.integrity}%` }}
      </span>
    </footer>
  </div>
</template>

<style scoped>
.browser {
  width: min(1396px, calc(100vw - 24px));
  height: calc(100dvh - 50px);
  display: flex;
  flex-direction: column;
  border: 2px solid var(--pink-500);
  border-radius: 11px 11px 6px 6px;
  background: var(--pink-100);
  box-shadow:
    inset 0 0 0 2px #fff,
    0 18px 46px -14px rgba(120, 20, 80, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.75);
  overflow: hidden;
  transition: width 0.2s ease, height 0.2s ease, border-radius 0.2s ease;
}
.browser.max {
  width: 100vw;
  height: calc(100dvh - 34px);
  border-radius: 0;
  border-width: 1px;
}

/* title bar */
.b-titlebar {
  flex: none;
  height: 30px;
  padding: 0 6px 0 9px;
  display: flex;
  align-items: center;
  gap: 7px;
  background: linear-gradient(180deg, #ffbae0 0%, #ff82c6 46%, #f055a8 52%, #ff9ad4 100%);
  border-bottom: 1px solid var(--pink-600);
  color: #fff;
  user-select: none;
}
.b-appico {
  width: 16px;
  height: 16px;
  image-rendering: pixelated;
  filter: drop-shadow(0 1px 0 rgba(120, 20, 80, 0.5));
}
.b-title {
  flex: 1;
  font: 700 11px var(--f-pixel);
  letter-spacing: 0.04em;
  text-shadow: 1px 1px 0 var(--pink-700);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.b-spark {
  font-size: 11px;
  opacity: 0.9;
  margin-right: 4px;
}
.b-winbtns {
  display: flex;
  gap: 3px;
}
.b-winbtns button {
  width: 21px;
  height: 19px;
  padding: 0;
  border: 1px solid var(--pink-700);
  border-radius: 4px;
  background: var(--chrome);
  color: var(--pink-700);
  font: 700 10px/1 var(--f-pixel);
  box-shadow: inset 0 1px 0 #fff;
  display: grid;
  place-items: center;
}
.b-winbtns button:hover {
  background: #fff;
}
.b-winbtns button.x {
  background: linear-gradient(180deg, #ffd4e5, #ff5c9e);
  color: #fff;
  text-shadow: 1px 1px 0 var(--pink-700);
}

/* tabs */
.b-tabs {
  flex: none;
  display: flex;
  align-items: flex-end;
  gap: 3px;
  padding: 5px 8px 0;
  background: linear-gradient(180deg, #ffd8ee, #ffc3e4);
  border-bottom: 1px solid var(--pink-400);
  overflow-x: auto;
  scrollbar-width: none;
}
.b-tabs::-webkit-scrollbar {
  display: none;
}
.b-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 27px;
  padding: 0 9px;
  background: linear-gradient(180deg, #ffeef8, #ffd6ec);
  border: 1px solid var(--pink-400);
  border-bottom: none;
  border-radius: 7px 7px 0 0;
  font: 700 10px var(--f-pixel);
  color: var(--ink-soft);
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;
}
.b-tab:hover {
  background: #fff;
}
.b-tab.active {
  background: linear-gradient(180deg, #ffffff, #fff2fa);
  color: var(--pink-700);
  height: 29px;
  margin-bottom: -1px;
  border-color: var(--pink-500);
  box-shadow: inset 0 2px 0 var(--pink-300);
}
.tab-ico {
  width: 13px;
  height: 13px;
  image-rendering: pixelated;
}
.tab-x {
  width: 15px;
  height: 15px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--pink-600);
  font: 700 12px/1 sans-serif;
  display: grid;
  place-items: center;
  padding: 0;
}
.tab-x:hover {
  background: var(--pink-200);
}
.b-tab-new {
  width: 24px;
  height: 24px;
  margin-bottom: 2px;
  border: 1px solid var(--pink-400);
  border-radius: 6px;
  background: var(--chrome);
  color: var(--pink-700);
  font: 700 14px/1 sans-serif;
}
.b-tab-new:hover {
  background: #fff;
}

/* nav + address bar */
.b-nav {
  flex: none;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  background: linear-gradient(180deg, #fff4fb, #ffe4f4);
  border-bottom: 1px solid var(--pink-300);
}
.nav-btns {
  display: flex;
  gap: 3px;
}
.nav-btn {
  width: 27px;
  height: 25px;
  padding: 0;
  border: 1px solid var(--pink-400);
  border-radius: 6px;
  background: var(--chrome);
  color: var(--pink-700);
  font: 700 11px/1 sans-serif;
  box-shadow: inset 0 1px 0 #fff;
}
.nav-btn:hover:not(:disabled) {
  background: var(--chrome-pink);
  color: #fff;
}
.nav-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.addr-form {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}
.addr-lbl {
  font: 700 9px var(--f-pixel);
  color: var(--ink-soft);
}
.addr-box {
  flex: 1;
  min-width: 0;
  height: 25px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 5px 0 7px;
  background: #fff;
  border: 2px inset var(--pink-300);
  border-radius: 5px;
}
.addr-ico {
  width: 14px;
  height: 14px;
  image-rendering: pixelated;
  flex: none;
}
.addr-box input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  font: 600 11px var(--f-body);
  color: var(--ink);
  background: transparent;
}
.star-btn {
  border: none;
  background: none;
  padding: 0 3px;
  font-size: 16px;
  line-height: 1;
  color: var(--silver-4);
  transition: transform 0.2s var(--ease-pop), color 0.15s;
}
.star-btn.on {
  color: #ffad26;
  text-shadow: 0 0 6px #ffd75e;
  transform: scale(1.15);
}
.go-btn {
  height: 25px;
  padding: 0 10px;
  border: 1px solid var(--pink-500);
  border-radius: 5px;
  background: var(--chrome-pink);
  color: #fff;
  font: 700 10px var(--f-pixel);
  text-shadow: 1px 1px 0 var(--pink-700);
}
.throbber {
  width: 26px;
  height: 25px;
  flex: none;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid var(--pink-300);
  border-radius: 5px;
}
.throbber img {
  width: 18px;
}
.throbber.busy img {
  animation: spin 0.7s linear infinite;
}

/* bookmark bar */
.b-bookmarks {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: linear-gradient(180deg, #ffeaf6, #ffd9ee);
  border-bottom: 2px solid var(--pink-400);
  overflow-x: auto;
  scrollbar-width: none;
}
.b-bookmarks::-webkit-scrollbar {
  display: none;
}
.bm-lbl {
  font: 700 9px var(--f-pixel);
  color: var(--ink-soft);
  margin-right: 4px;
}
.bm-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 23px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.55);
  font: 700 9.5px var(--f-pixel);
  color: var(--ink);
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s;
}
.bm-btn img {
  width: 13px;
  height: 13px;
  image-rendering: pixelated;
}
.bm-btn:hover {
  background: #fff;
  border-color: var(--pink-400);
  color: var(--pink-600);
}
.bm-btn.active {
  background: var(--chrome-pink);
  border-color: var(--pink-600);
  color: #fff;
  text-shadow: 1px 1px 0 var(--pink-700);
}
.b-tabs.tabs-overlap .b-tab + .b-tab {
  margin-left: -10px;
  box-shadow: -2px 0 6px rgba(130, 30, 90, 0.18);
}
.restore-btn {
  position: sticky;
  right: 0;
  z-index: 5;
  flex: none;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 23px;
  padding: 0 10px;
  border: 1px solid var(--lilac-700);
  border-radius: 5px;
  background: var(--holo);
  background-size: 200% 100%;
  animation: shimmer 5s linear infinite;
  font: 700 9.5px var(--f-pixel);
  color: var(--pink-900);
  white-space: nowrap;
  box-shadow: 0 0 10px rgba(151, 118, 230, 0.55), inset 0 1px 0 #fff;
}
.restore-btn img {
  width: 12px;
  height: 12px;
  image-rendering: pixelated;
}
.restore-btn .restore-txt {
  text-shadow: -0.6px 0 rgba(255, 79, 163, 0.55), 0.6px 0 rgba(110, 195, 255, 0.6);
  animation: restoreShift 4.5s steps(1) infinite;
}
.restore-btn.triggered {
  background: var(--chrome-lilac);
  color: #fff;
  text-shadow: 1px 1px 0 var(--lilac-700);
}
@keyframes restoreShift {
  0%, 92%, 100% { letter-spacing: 0; }
  94% { letter-spacing: 0.06em; }
  96% { letter-spacing: -0.02em; }
}

/* viewport */
.b-viewport {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
}
.vp-tint {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  mix-blend-mode: multiply;
}

/* status bar */
.b-status {
  flex: none;
  height: 22px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  gap: 7px;
  background: linear-gradient(180deg, #ffe9f5, #ffd4ec);
  border-top: 1px solid var(--pink-300);
  font: 600 10px var(--f-body);
  color: var(--ink-soft);
}
.st-ico {
  width: 12px;
  image-rendering: pixelated;
}
.st-load {
  width: 44px;
  image-rendering: pixelated;
}
.st-msg {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.st-sep {
  width: 1px;
  height: 13px;
  background: var(--pink-300);
}
.st-zone,
.st-zoom {
  font: 700 9px var(--f-pixel);
  color: var(--pink-700);
}

@media (max-width: 900px) {
  .browser {
    width: 100vw;
    height: 100dvh;
    border-radius: 0;
    border: none;
  }
}
</style>
