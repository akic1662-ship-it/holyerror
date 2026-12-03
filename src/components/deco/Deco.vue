<script setup lang="ts">
/**
 * <Deco> — one independent decorative layer.
 * Position / rotation / scale / z / animation are all props, so any sticker
 * can be re-arranged (or later corrupted) without touching artwork.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { deco } from '../../core/assets'
import { layerAttrs } from '../../core/layers'
import { director } from '../../core/director'
import { observeVisibility } from '../../composables/visibility'

export type DecoAnim = 'none' | 'float' | 'sway' | 'bob' | 'spin' | 'twinkle' | 'flutter' | 'pendulum'
const props = withDefaults(
  defineProps<{
    a: string
    id: string
    x?: string | number
    y?: string | number
    r?: string | number
    b?: string | number
    w?: string | number
    rot?: number
    s?: number
    z?: number
    anim?: DecoAnim
    dur?: number
    delay?: number
    flip?: boolean
    static?: boolean
    hideMobile?: boolean
    interactive?: boolean
    flat?: boolean
    eager?: boolean
  }>(),
  { anim: 'none', rot: 0, s: 1 },
)
const emit = defineEmits<{ click: [] }>()

const asset = computed(() => deco(props.a))
const detached = computed(() => director.decoDetached[props.id])
const px = (v?: string | number) => (v === undefined ? undefined : typeof v === 'number' ? `${v}px` : v)
const style = computed(() => {
  const d = detached.value
  return {
    left: px(props.x),
    top: px(props.y),
    right: px(props.r),
    bottom: px(props.b),
    width: px(props.w),
    zIndex: props.z,
    translate: d ? `${d.dx ?? 0}px ${d.dy ?? 0}px` : undefined,
    '--rot': `${props.rot + (d?.rot ?? 0)}deg`,
    '--s': props.s * (d?.scale ?? 1),
    '--dur': props.dur ? `${props.dur}s` : undefined,
    '--delay': props.delay !== undefined ? `${props.delay}s` : undefined,
  }
})

const el = ref<HTMLElement | null>(null)
const paused = ref(false)
let stop = () => {}
onMounted(() => {
  if (props.anim !== 'none' && el.value) stop = observeVisibility(el.value, (v) => (paused.value = !v))
})
onBeforeUnmount(() => stop())
</script>

<template>
  <span
    ref="el"
    class="deco-wrap"
    :class="{ static, flip, paused, 'hide-m': hideMobile, interactive }"
    :style="style"
    v-bind="layerAttrs('deco', id, { asset: a, future: asset.future })"
    :data-material="asset.material"
    @click="interactive && emit('click')"
  >
    <img
      class="deco"
      :class="[`anim-${anim}`, { pixel: asset.pixel, flat }]"
      :src="asset.src"
      alt=""
      aria-hidden="true"
      draggable="false"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
    />
  </span>
</template>
