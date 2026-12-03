<script setup lang="ts">
/**
 * App root — mounts ACT 01/02 Browser Experience and registers ACT 03
 * (THE COLLAPSE -> DIGITAL ALTAR REVEAL) via core/stage.ts.
 */
import { computed, markRaw, onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import { browser, current, ui, type Route } from './state/browser'
import { player } from './state/player'
import { bindActState, stage, captureSnapshot, registerAct, requestAct } from './core/stage'
import { collectLayers, getLayer } from './core/layers'
import { scene, setScene, setIntegrity, damageIntegrity, enterArchiveSequence, resetScene, onSceneChange } from './core/scene'
import {
  corruption,
  ANOMALIES,
  enterArchiveAct02,
  openArchive,
  triggerRestoreLastSession,
  hydrateCorruptionOnBoot,
  resetCorruption,
} from './core/corruption'
import {
  altar,
  ALTAR_RELICS,
  enterAltarExplore,
  selectRelic,
  replayCollapse,
  resetAltar,
  skipOutbreak,
  setReducedMotion,
  togglePauseOutbreak,
  FIRST_PHASE,
} from './core/altar'
import {
  director,
  mountDirector,
  setWindowOffset,
  duplicateTab,
  clearDuplicatedTabs,
  setImageDistortion,
  replaceText,
  restoreText,
  setBackgroundShift,
  detachDeco,
  reattachAllDecos,
  setChromeCollapse,
  resetAllEffects,
} from './core/director'
import DesktopShell from './components/chrome/DesktopShell.vue'
import BrowserShell from './components/chrome/BrowserShell.vue'
import PhotoLightbox from './components/widgets/PhotoLightbox.vue'
import AnomalyEffects from './components/anomaly/AnomalyEffects.vue'
import Act03Altar from './components/altar/Act03Altar.vue'
import HomePage from './pages/HomePage.vue'
import AboutPage from './pages/AboutPage.vue'
import PhotosPage from './pages/PhotosPage.vue'
import PlaylistPage from './pages/PlaylistPage.vue'
import FavoritesPage from './pages/FavoritesPage.vue'
import GuestbookPage from './pages/GuestbookPage.vue'
import LinksPage from './pages/LinksPage.vue'
import ArchivePage from './pages/ArchivePage.vue'
import NotFoundPage from './pages/NotFoundPage.vue'

const PAGES: Record<Route, Component> = {
  home: HomePage,
  about: AboutPage,
  photos: PhotosPage,
  playlist: PlaylistPage,
  favorites: FavoritesPage,
  guestbook: GuestbookPage,
  links: LinksPage,
  archive: ArchivePage,
  notfound: NotFoundPage,
}

const pageComp = computed(() => PAGES[current.value.route] ?? NotFoundPage)
const act01Root = ref<HTMLElement | null>(null)

// Register ACT 03 module with the unified Stage handoff manager
registerAct({
  id: 'ACT_03',
  component: Act03Altar,
  enter(ctx) {
    altar.active = true
    altar.capturedLayerCount = ctx.snapshot.layers.length
    altar.completedPhases = []
    altar.selectedRelic = null
    altar.phase = FIRST_PHASE
  },
})

onMounted(() => {
  mountDirector(act01Root.value)
  hydrateCorruptionOnBoot()

  // Restore ACT 03 cleanly on browser refresh
  if (altar.active) {
    stage.current = 'ACT_03'
    stage.activeComponent = markRaw(Act03Altar)
    if (altar.phase !== 'EXPLORING') altar.phase = 'REVEALED'
  }

  bindActState(act01Root.value, () => ({
    scene: {
      state: scene.state,
      integrity: scene.integrity,
      archiveEnteredAt: scene.archiveEnteredAt,
      transitionCount: scene.transitionCount,
    },
    corruption: {
      currentAct: corruption.currentAct,
      currentStage: corruption.currentStage,
      integrity: corruption.integrity,
      openedArchives: [...corruption.openedArchives],
      triggeredAnomalies: [...corruption.triggeredAnomalies],
      corruptionTier: corruption.corruptionTier,
      sessionRestorable: corruption.sessionRestorable,
      canEnterCollapse: corruption.canEnterCollapse,
    },
    altar: {
      active: altar.active,
      phase: altar.phase,
      completedPhases: [...altar.completedPhases],
      capturedLayerCount: altar.capturedLayerCount,
    },
    browser: {
      activeTab: browser.activeTab,
      route: current.value.route,
      tabs: browser.tabs,
      starred: browser.starred,
      mood: browser.mood,
      hits: browser.hits,
      guestbookCount: browser.guestbook.length,
    },
    player: {
      index: player.index,
      playing: player.playing,
      position: player.position,
      volume: player.volume,
    },
  }))

  ;(window as unknown as Record<string, unknown>).__HOLY_ERROR__ = {
    scene,
    setScene,
    setIntegrity,
    damageIntegrity,
    enterArchiveSequence,
    resetScene,
    onSceneChange,
    corruption,
    anomalies: ANOMALIES,
    enterArchiveAct02,
    openArchive,
    triggerRestoreLastSession,
    resetCorruption,
    altar,
    relics: ALTAR_RELICS,
    enterAltarExplore,
    selectRelic,
    replayCollapse,
    resetAltar,
    skipOutbreak,
    setReducedMotion,
    togglePauseOutbreak,
    director,
    effects: {
      setWindowOffset,
      duplicateTab,
      clearDuplicatedTabs,
      setImageDistortion,
      replaceText,
      restoreText,
      setBackgroundShift,
      detachDeco,
      reattachAllDecos,
      setChromeCollapse,
      resetAllEffects,
    },
    stage: { state: stage, captureSnapshot, registerAct, requestAct },
    layers: { collectLayers, getLayer },
  }
})

onBeforeUnmount(() => mountDirector(null))
</script>

<template>
  <!-- ACT 03: THE COLLAPSE -> DIGITAL ALTAR REVEAL -->
  <component :is="stage.activeComponent" v-if="stage.current === 'ACT_03' && stage.activeComponent" />

  <!-- ACT 01 / ACT 02 Browser Experience -->
  <div
    v-else
    ref="act01Root"
    class="act01-root"
    :data-act="corruption.currentAct"
    :data-stage="corruption.currentStage"
    :data-tier="corruption.corruptionTier"
    :data-scene="scene.state"
    :data-integrity="scene.integrity"
  >
    <DesktopShell>
      <BrowserShell>
        <Transition name="page" mode="out-in">
          <component :is="pageComp" :key="`${current.route}-${ui.renderKey}`" />
        </Transition>
      </BrowserShell>
    </DesktopShell>
    <AnomalyEffects />
    <PhotoLightbox />
  </div>
</template>

<style scoped>
.act01-root {
  width: 100%;
  height: 100%;
}
</style>
