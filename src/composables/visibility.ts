/**
 * Shared IntersectionObserver: pauses deco animations while off-screen,
 * so a page with 40+ animated stickers stays cheap to scroll.
 */
const targets = new WeakMap<Element, (v: boolean) => void>()
let io: IntersectionObserver | null = null

export function observeVisibility(el: Element, cb: (visible: boolean) => void) {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  io ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => targets.get(e.target)?.(e.isIntersecting)),
    { rootMargin: '120px' },
  )
  targets.set(el, cb)
  io.observe(el)
  return () => {
    io?.unobserve(el)
    targets.delete(el)
  }
}
