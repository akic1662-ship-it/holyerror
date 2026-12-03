<script setup lang="ts">
/**
 * PLAYLIST — retro Y2K glossy CD player with spinning holo disc, jewel-case
 * cover art, track list, play/pause/next/prev/seek/volume, and honest
 * demo-synth indicator when no real audio file is attached.
 */
import { computed, ref } from 'vue'
import { TRACKS } from '../data/site'
import { PLAYLIST_DECO } from '../data/decoLayouts'
import { player, track, duration, durationOf, toggle, select, next, prev, seek, setVolume, fmt, hasRealAudio } from '../state/player'
import { deco, tex } from '../core/assets'
import { layerAttrs } from '../core/layers'
import { usePopIn } from '../composables/usePopIn'
import Panel from '../components/ui/Panel.vue'
import DecoLayer from '../components/deco/DecoLayer.vue'
import SiteFooter from '../components/widgets/SiteFooter.vue'

const root = ref<HTMLElement | null>(null)
usePopIn(root)
const bg = {
  backgroundImage: `${tex('glitter-tile')}, ${tex('checker-lilac')}`,
  backgroundSize: '160px 160px, 24px 24px',
}
const pct = computed(() => (duration.value ? Math.min(100, (player.position / duration.value) * 100) : 0))
function onSeek(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  seek(((e.clientX - r.left) / r.width) * duration.value)
}
</script>

<template>
  <div ref="root" class="pl-page" data-page="playlist" :style="bg">
    <DecoLayer :items="PLAYLIST_DECO" page="playlist" />

    <header class="pl-head" v-bind="layerAttrs('text', 'playlist.header')">
      <span class="sticker-label">♪ WINTER MIXTAPE CD-R · 2004 ♪</span>
      <h1>MY PLAYLIST</h1>
      <p>pop in the cd &amp; listen with me ♡</p>
    </header>

    <div class="pl-grid">
      <!-- Left: glossy portable CD player deck -->
      <div class="deck" v-bind="layerAttrs('widget', 'playlist.deck', { future: 'floating-offering' })">
        <div class="deck-top">
          <div class="jewel">
            <img :src="track.cover.src" :alt="track.title" />
            <span class="jewel-shine" />
          </div>
          <div class="disc-bay" :class="{ spin: player.playing }" @click="toggle" title="click to play / pause">
            <img class="disc-bg" :src="deco('glossy.cd-holo').src" alt="" />
            <img class="disc-lbl" :src="track.cover.thumb" alt="" />
            <span class="disc-hole" />
          </div>
        </div>

        <!-- LCD readout -->
        <div class="lcd">
          <div class="lcd-row">
            <span class="lcd-mode">
              <template v-if="player.mode === 'unavailable'">⚠ AUDIO UNAVAILABLE</template>
              <template v-else-if="hasRealAudio(track)">● HI-FI AUDIO</template>
              <template v-else>♪ MUSIC-BOX DEMO SYNTH (no mp3 attached)</template>
            </span>
            <span class="lcd-num">TRK {{ String(player.index + 1).padStart(2, '0') }}/{{ String(TRACKS.length).padStart(2, '0') }}</span>
          </div>
          <div class="lcd-title">{{ track.title }} — {{ track.artist }}</div>
          <div class="lcd-eq" aria-hidden="true">
            <span v-for="(lv, i) in player.levels" :key="i" :style="{ height: `${Math.max(12, lv * 100)}%` }" />
          </div>
        </div>

        <!-- Progress bar -->
        <div class="prog-wrap">
          <div class="prog-bar" @click="onSeek" role="slider" :aria-valuenow="Math.round(pct)" aria-label="progress">
            <div class="prog-fill" :style="{ width: `${pct}%` }" />
            <span class="prog-knob" :style="{ left: `${pct}%` }" />
          </div>
          <div class="prog-t">
            <span>{{ fmt(player.position) }}</span>
            <span>{{ fmt(duration) }}</span>
          </div>
        </div>

        <!-- Controls + volume -->
        <div class="deck-ctrls">
          <button class="gloss-btn silver" @click="prev">◄◄ PREV</button>
          <button class="gloss-btn" @click="toggle">{{ player.playing ? '❚❚ PAUSE' : '► PLAY' }}</button>
          <button class="gloss-btn silver" @click="next()">NEXT ►►</button>
        </div>

        <label class="vol-row">
          <span>VOL</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            :value="player.volume"
            @input="setVolume(Number(($event.target as HTMLInputElement).value))"
          />
          <span>{{ Math.round(player.volume * 100) }}%</span>
        </label>

        <p class="demo-note">
          ♡ note: demo mode plays a cute WebAudio music-box preview for each track until real MP3 files are dropped in.
        </p>
      </div>

      <!-- Right: tracklist -->
      <Panel id="playlist.tracks" title="TRACKLIST (5 SONGS)" variant="lilac" icon="pixel.star-pink">
        <ul class="tracks">
          <li v-for="(t, i) in TRACKS" :key="t.id">
            <button class="tr-row" :class="{ active: i === player.index }" @click="select(i, true)">
              <span class="tr-num">{{ i === player.index && player.playing ? '♪' : String(i + 1).padStart(2, '0') }}</span>
              <img class="tr-cov" :src="t.cover.thumb" :alt="t.title" />
              <span class="tr-meta">
                <strong>{{ t.title }}</strong>
                <small>{{ t.artist }}</small>
              </span>
              <span class="tr-tag">{{ hasRealAudio(t) ? 'MP3' : 'DEMO' }}</span>
              <span class="tr-dur">{{ fmt(durationOf(i)) }}</span>
            </button>
          </li>
        </ul>
      </Panel>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.pl-page {
  position: relative;
  min-height: 100%;
  padding: 18px 22px 26px;
  overflow: hidden;
}
.pl-head {
  text-align: center;
  margin-bottom: 18px;
}
.pl-head h1 {
  margin: 6px 0 2px;
  font: 400 clamp(30px, 4vw, 46px) / 1 var(--f-bubble);
  color: #a66bff;
  -webkit-text-stroke: 2px #fff;
  paint-order: stroke fill;
  text-shadow: 0 3px 0 var(--lilac-700), 0 8px 16px rgba(100, 60, 170, 0.28);
}
.pl-head p {
  margin: 0;
  font: 700 12.5px var(--f-puff);
  color: var(--pink-600);
}
.pl-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.deck {
  padding: 16px;
  border-radius: 20px;
  background: linear-gradient(155deg, #fff5fc 0%, #ffd5ec 46%, #e7daff 100%);
  border: 3px solid #fff;
  outline: 2px solid var(--pink-400);
  box-shadow: 0 16px 32px -14px rgba(140, 30, 100, 0.5);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.deck-top {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
}
.jewel {
  position: relative;
  width: 152px;
  height: 152px;
  padding: 5px 5px 5px 14px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.85) 0 10px, rgba(255, 255, 255, 0.4) 10px);
  border: 2px solid rgba(255, 255, 255, 0.95);
  border-radius: 6px;
  box-shadow: 0 10px 20px -10px rgba(120, 30, 90, 0.5);
  overflow: hidden;
}
.jewel img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 2px;
}
.jewel-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(125deg, rgba(255, 255, 255, 0.45) 0 32%, transparent 33%);
  pointer-events: none;
}
.disc-bay {
  position: relative;
  width: 156px;
  height: 156px;
  cursor: pointer;
  filter: drop-shadow(0 8px 14px rgba(120, 30, 100, 0.28));
}
.disc-bg {
  width: 100%;
  height: 100%;
}
.disc-lbl {
  position: absolute;
  inset: 34px;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.9);
}
.disc-hole {
  position: absolute;
  inset: 66px;
  border-radius: 50%;
  background: #fff4fb;
  border: 3px solid var(--silver-3);
}
.disc-bay.spin {
  animation: spin 4.5s linear infinite;
}

.lcd {
  padding: 10px 12px;
  background: linear-gradient(180deg, #3c1438, #270a25);
  border: 2px inset var(--pink-300);
  border-radius: 8px;
  color: #ffb8e4;
  font-family: var(--f-term);
}
.lcd-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 14px;
  color: #b7e8ff;
}
.lcd-title {
  font-size: 22px;
  line-height: 1.1;
  color: #fff;
  text-shadow: 0 0 8px #ff66be;
  margin: 4px 0 6px;
}
.lcd-eq {
  height: 22px;
  display: flex;
  align-items: flex-end;
  gap: 3px;
}
.lcd-eq span {
  flex: 1;
  background: linear-gradient(180deg, #9df0ff, #ff7cc5);
  border-radius: 2px 2px 0 0;
  transition: height 0.08s linear;
}

.prog-bar {
  position: relative;
  height: 12px;
  background: #fff;
  border: 1px solid var(--pink-400);
  border-radius: 999px;
  cursor: pointer;
}
.prog-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--chrome-pink);
}
.prog-knob {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  translate: -50% -50%;
  border-radius: 50%;
  background: var(--chrome);
  border: 1.5px solid var(--pink-600);
}
.prog-t {
  display: flex;
  justify-content: space-between;
  font: 400 15px/1 var(--f-term);
  color: var(--ink-soft);
  margin-top: 4px;
}
.deck-ctrls {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.vol-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font: 700 9px var(--f-pixel);
  color: var(--pink-700);
}
.vol-row input {
  flex: 1;
  accent-color: var(--pink-500);
}
.demo-note {
  margin: 0;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px dashed var(--pink-400);
  border-radius: 8px;
  font-size: 10.5px;
  color: var(--ink-soft);
  text-align: center;
}

.tracks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.tr-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 1px solid var(--lilac-200);
  border-radius: 8px;
  background: #fff;
  text-align: left;
  transition: transform 0.15s, background 0.15s;
}
.tr-row:hover {
  background: var(--pink-50);
  border-color: var(--pink-400);
  transform: translateX(3px);
}
.tr-row.active {
  background: linear-gradient(90deg, var(--pink-100), var(--lilac-100));
  border-color: var(--pink-500);
  box-shadow: 2px 2px 0 var(--pink-200);
}
.tr-num {
  width: 22px;
  text-align: center;
  font: 700 11px var(--f-pixel);
  color: var(--pink-600);
}
.tr-cov {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid var(--pink-300);
}
.tr-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.tr-meta strong {
  font: 700 12.5px var(--f-puff);
  color: var(--pink-700);
}
.tr-meta small {
  font-size: 10.5px;
  color: var(--ink-soft);
}
.tr-tag {
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--lilac-100);
  border: 1px solid var(--lilac-300);
  font: 700 8px var(--f-pixel);
  color: var(--lilac-700);
}
.tr-dur {
  font: 400 15px var(--f-term);
  color: var(--ink-soft);
}

@media (max-width: 860px) {
  .pl-grid {
    grid-template-columns: 1fr;
  }
}
</style>
