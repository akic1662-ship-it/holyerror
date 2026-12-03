<script setup lang="ts">
/** Mini retro window used for every widget box inside the website. */
import { ref } from 'vue'
import { deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'

const props = withDefaults(
  defineProps<{
    title: string
    id: string
    variant?: '' | 'lilac' | 'blue' | 'silver'
    icon?: string
    future?: string
    bodyClass?: string
  }>(),
  { variant: '', icon: 'pixel.heart' },
)
const collapsed = ref(false)
</script>

<template>
  <section class="panel" :class="variant" v-bind="layerAttrs('window', props.id, { future })">
    <header class="panel-bar">
      <img class="ico" :src="deco(icon).src" alt="" />
      <span class="ttl">{{ title }}</span>
      <slot name="bar" />
      <span class="panel-btns">
        <button :aria-label="collapsed ? 'expand' : 'collapse'" @click="collapsed = !collapsed">{{ collapsed ? '+' : '_' }}</button>
        <button aria-hidden="true" tabindex="-1">□</button>
      </span>
    </header>
    <div v-show="!collapsed" class="panel-body" :class="bodyClass"><slot /></div>
  </section>
</template>
