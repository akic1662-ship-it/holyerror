<script setup lang="ts">
/** Cute 2000s "under construction" fallback when someone types an unknown URL. */
import { navigate, current } from '../state/browser'
import { deco, tex } from '../core/assets'
import Panel from '../components/ui/Panel.vue'

const bg = { backgroundImage: `${tex('glitter-tile')}, ${tex('checker-pink')}` }
</script>

<template>
  <div class="nf" data-page="notfound" :style="bg">
    <Panel id="notfound.box" title="OOPS! PAGE NOT FOUND" icon="pixel.cloud" class="nf-card">
      <div class="nf-in">
        <img :src="deco('pixel.bunny').src" alt="" class="nf-ico" />
        <h2>under construction ♡</h2>
        <p>mimi hasn’t made <code>{{ current.url }}</code> yet!</p>
        <button class="gloss-btn" @click="navigate('home')">take me back home ☆</button>
      </div>
    </Panel>
  </div>
</template>

<style scoped>
.nf {
  min-height: 100%;
  display: grid;
  place-items: center;
  padding: 24px;
}
.nf-card {
  width: min(380px, 100%);
}
.nf-in {
  text-align: center;
  padding: 12px 6px;
}
.nf-ico {
  width: 48px;
  margin: 0 auto 8px;
  image-rendering: pixelated;
}
.nf-in h2 {
  margin: 0 0 6px;
  font: 400 24px var(--f-bubble);
  color: var(--pink-600);
}
.nf-in p {
  margin: 0 0 14px;
  word-break: break-all;
}
</style>
