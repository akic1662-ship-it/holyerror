<script setup lang="ts">
/**
 * Compact music player widget for the Home sidebar.
 * Shares state with the full PLAYLIST page via src/state/player.ts.
 */
import { computed } from 'vue'
import { player, track, duration, toggle, next, prev, seek, fmt, hasRealAudio } from '../../state/player'
import { navigate } from '../../state/browser'
import { deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'

const pct = computed(() => (duration.value ? Math.min(100, (player.position / duration.value) * 100) : 0))
function onSeek(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  seek(((e.clientX - r.left) / r.width) * duration.value)
}
</script>

<template>
  <div class="mp" v-bind="layerAttrs('widget', 'home.player', { future: 'floating-offering' })">
    <div class="mp-top">
      <div class="mp-cd" :class="{ spin: player.playing }" @click="toggle" title="play / pause">
        <img class="cd-disc" :src="deco('glossy.cd-holo').src" alt="" />
        <img class="cd-art" :src="track.cover.thumb" :alt="track.title" />
        <span class="cd-hole" />
      </div>
      <div class="mp-info">
        <div class="mp-badge">
          <span class="dot" :class="{ on: player.playing }" />
          <span v-if="player.mode === 'unavailable'">AUDIO BLOCKED</span>
          <span v-else-if="hasRealAudio(track)">NOW PLAYING</span>
          <span v-else>MUSIC BOX DEMO</span>
        </div>
        <div class="mp-title" :title="track.title">{{ track.title }}</div>
        <div class="mp-artist">{{ track.artist }}</div>
        <div class="mp-eq" aria-hidden="true">
          <span v-for="(lv, i) in player.levels.slice(0, 8)" :key="i" :style="{ height: `${Math.max(18, lv * 100)}%` }" />
        </div>
      </div>
    </div>

    <div class="mp-bar" @click="onSeek" role="slider" :aria-valuenow="Math.round(pct)" aria-label="track progress">
      <div class="mp-fill" :style="{ width: `${pct}%` }" />
      <span class="mp-knob" :style="{ left: `${pct}%` }" />
    </div>
    <div class="mp-times">
      <span>{{ fmt(player.position) }}</span>
      <span>{{ fmt(duration) }}</span>
    </div>

    <div class="mp-ctrls">
      <button class="gloss-btn silver sm" @click="prev" aria-label="previous">◄◄</button>
      <button class="gloss-btn sm" @click="toggle" aria-label="play or pause">{{ player.playing ? '❚❚ PAUSE' : '► PLAY' }}</button>
      <button class="gloss-btn silver sm" @click="next()" aria-label="next">►►</button>
    </div>

    <div class="mp-foot">
      <button class="mp-link" @click="navigate('playlist')">open full playlist (5 songs) →</button>
    </div>
  </div>
</template>

<style scoped>
.mp {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mp-top {
  display: flex;
  gap: 10px;
  align-items: center;
}
.mp-cd {
  position: relative;
  width: 68px;
  height: 68px;
  flex: none;
  cursor: pointer;
  filter: drop-shadow(0 4px 6px rgba(150, 30, 100, 0.25));
}
.mp-cd .cd-disc {
  width: 100%;
  height: 100%;
}
.mp-cd .cd-art {
  position: absolute;
  inset: 14px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.85);
}
.mp-cd .cd-hole {
  position: absolute;
  inset: 28px;
  border-radius: 50%;
  background: var(--pearl);
  border: 2px solid var(--silver-3);
}
.mp-cd.spin {
  animation: spin 5s linear infinite;
}
.mp-info {
  min-width: 0;
  flex: 1;
}
.mp-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 6px;
  background: var(--pink-100);
  border: 1px solid var(--pink-300);
  border-radius: 999px;
  font: 700 8px var(--f-pixel);
  color: var(--pink-700);
}
.mp-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--silver-3);
}
.mp-badge .dot.on {
  background: #ff4fa0;
  box-shadow: 0 0 6px #ff4fa0;
  animation: blink 1s infinite;
}
.mp-title {
  margin-top: 3px;
  font: 700 12px var(--f-puff);
  color: var(--pink-700);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mp-artist {
  font-size: 10px;
  color: var(--ink-soft);
}
.mp-eq {
  margin-top: 4px;
  height: 14px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 2px 4px;
  background: #fff;
  border: 1px inset var(--pink-200);
  border-radius: 3px;
}
.mp-eq span {
  flex: 1;
  background: linear-gradient(180deg, var(--lilac-500), var(--pink-400));
  border-radius: 1px;
  transition: height 0.08s linear;
}
.mp-bar {
  position: relative;
  height: 10px;
  background: #fff;
  border: 1px solid var(--pink-300);
  border-radius: 999px;
  box-shadow: inset 0 1px 2px rgba(150, 30, 100, 0.2);
  cursor: pointer;
}
.mp-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--chrome-pink);
}
.mp-knob {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  translate: -50% -50%;
  border-radius: 50%;
  background: var(--chrome);
  border: 1px solid var(--pink-600);
}
.mp-times {
  display: flex;
  justify-content: space-between;
  font: 400 13px/1 var(--f-term);
  color: var(--ink-soft);
  margin-top: -4px;
}
.mp-ctrls {
  display: flex;
  justify-content: center;
  gap: 5px;
}
.mp-foot {
  text-align: center;
  border-top: 1px dashed var(--pink-200);
  padding-top: 6px;
}
.mp-link {
  background: none;
  border: none;
  padding: 0;
  font: 700 9px var(--f-pixel);
  color: var(--pink-600);
  text-decoration: underline;
}
.mp-link:hover {
  color: var(--lilac-700);
}
</style>
