<script setup lang="ts">
/** Renders a data-driven list of floating decorations (see data/decoLayouts.ts). */
import Deco from './Deco.vue'
import type { DecoSpec } from '../../data/decoLayouts'

defineProps<{ items: DecoSpec[]; page: string }>()
</script>

<template>
  <div class="deco-layer" aria-hidden="true">
    <Deco v-for="d in items" :key="d.id" v-bind="d" :id="`${page}.${d.id}`" />
  </div>
</template>

<style scoped>
.deco-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 20;
}
</style>
