import { onMounted, type Ref } from 'vue'
import gsap from 'gsap'

/**
 * Sticker "pop-in" when a page mounts: every floating deco inside `root`
 * springs in with a tiny stagger. Uses GSAP so later acts can reuse the same
 * timeline approach for heavier choreography.
 */
export function usePopIn(root: Ref<HTMLElement | null>, selector = '.deco-wrap:not(.static)') {
  onMounted(() => {
    if (!root.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = root.value.querySelectorAll(selector)
    if (!els.length) return
    gsap.from(els, {
      scale: 0,
      opacity: 0,
      duration: 0.6,
      ease: 'back.out(2.2)',
      stagger: { each: 0.025, from: 'random' },
      delay: 0.05,
      clearProps: 'opacity,scale',
    })
  })
}
