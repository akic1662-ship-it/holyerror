<script setup lang="ts">
/** 150×20 "blinkie" — the classic early-2000s animated badge, built in DOM. */
defineProps<{ text: string; a: string; b: string }>()
</script>

<template>
  <div class="blinkie" :style="{ '--a': a, '--b': b }">
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.blinkie {
  width: 150px;
  height: 20px;
  display: grid;
  place-items: center;
  border: 1px solid #fff;
  outline: 1px solid var(--a);
  background: repeating-linear-gradient(90deg, var(--a) 0 10px, var(--b) 10px 20px);
  animation: stripes 0.8s steps(4) infinite;
  font: 400 10px/1 var(--f-pixel);
  color: #fff;
  text-shadow: 1px 0 var(--ink), -1px 0 var(--ink), 0 1px var(--ink), 0 -1px var(--ink);
  letter-spacing: 0.04em;
  image-rendering: pixelated;
}
.blinkie span {
  animation: blink 1.2s steps(2) infinite;
}
</style>
