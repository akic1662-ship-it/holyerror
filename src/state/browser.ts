/**
 * ACT 01 browser state: window, tabs, per-tab history, bookmarks, widgets.
 * Fully serialisable → persisted to localStorage and handed to later acts
 * through stage.captureSnapshot().
 */
import { reactive, watch, computed } from 'vue'
import { load, save } from '../core/persist'
import { bindTabDuplication } from '../core/director'
import { SITE, GUESTBOOK, type GuestEntry } from '../data/site'

export type Route = 'home' | 'about' | 'photos' | 'playlist' | 'favorites' | 'links' | 'guestbook' | 'archive' | 'notfound'

export const ROUTES: Record<Exclude<Route, 'notfound'>, { title: string; path: string }> = {
  home: { title: 'MY LITTLE PAGE', path: '/index.html' },
  about: { title: 'ABOUT ME', path: '/aboutme.html' },
  photos: { title: 'PHOTOS', path: '/photos/' },
  playlist: { title: 'MUSIC', path: '/playlist.html' },
  favorites: { title: 'FAVORITES', path: '/favorites.html' },
  links: { title: 'LINKS', path: '/links.html' },
  guestbook: { title: 'GUESTBOOK', path: '/guestbook.cgi' },
  archive: { title: 'ARCHIVE', path: '/archive/' },
}

export const BOOKMARKS: { label: string; route: Route; icon: string }[] = [
  { label: 'HOME', route: 'home', icon: 'pixel.heart' },
  { label: 'ABOUT ME', route: 'about', icon: 'pixel.bunny' },
  { label: 'PHOTOS', route: 'photos', icon: 'pixel.flower' },
  { label: 'PLAYLIST', route: 'playlist', icon: 'pixel.star-pink' },
  { label: 'FAVORITES', route: 'favorites', icon: 'pixel.star' },
  { label: 'LINKS', route: 'links', icon: 'pixel.cloud' },
  { label: 'GUESTBOOK', route: 'guestbook', icon: 'pixel.envelope' },
  { label: 'ARCHIVE', route: 'archive', icon: 'pixel.cherry' },
]

export interface Tab {
  id: number
  history: { route: Route; url: string }[]
  index: number
  scroll: Record<number, number>
  /** Optional ACT 02 override for tab duplication / text corruption */
  titleOverride?: string
  duplicated?: boolean
}

export const urlFor = (r: Route) => `http://${SITE.domain}${r === 'notfound' ? '/oops.html' : ROUTES[r].path}`
export const titleFor = (r: Route) => (r === 'notfound' ? 'UNDER CONSTRUCTION' : ROUTES[r].title)

export function resolveUrl(input: string): Route {
  const s = input.trim().toLowerCase().replace(/^https?:\/\//, '').replace(SITE.domain, '')
  if (s === '' || s === '/' || s === 'home') return 'home'
  for (const [r, def] of Object.entries(ROUTES)) {
    const p = def.path.replace(/^\//, '').replace(/\/$/, '')
    const bare = s.replace(/^\//, '').replace(/\/$/, '')
    if (bare === p || bare === r || bare === def.title.toLowerCase()) return r as Route
  }
  return 'notfound'
}

const VERSION = 1
let tabSeq = 10
const mkTab = (route: Route, id = ++tabSeq): Tab => ({ id, history: [{ route, url: urlFor(route) }], index: 0, scroll: {} })

const defaults = () => ({
  window: { state: 'normal' as 'normal' | 'maximized' | 'minimized' | 'closed' },
  tabs: [mkTab('home', 1), mkTab('photos', 2), mkTab('playlist', 3), mkTab('favorites', 4)] as Tab[],
  activeTab: 1,
  starred: ['home'] as Route[],
  mood: 'sparkly',
  guestbook: [] as GuestEntry[],
  hits: 31337,
  hitCounted: false,
  photoIndex: 0,
})

const saved = load('act01-browser', VERSION, defaults())
export const browser = reactive(saved)
tabSeq = Math.max(tabSeq, ...browser.tabs.map((t) => t.id))
// each fresh visit increments the counter once per session
try {
  if (!sessionStorage.getItem('holyerror:visit')) {
    browser.hits += 1
    sessionStorage.setItem('holyerror:visit', '1')
  }
} catch {
  /* sandboxed iframe without storage access */
}
if (browser.window.state === 'closed' || browser.window.state === 'minimized') browser.window.state = 'normal'

watch(browser, () => save('act01-browser', VERSION, browser), { deep: true })

// transient (not persisted) UI state
export const ui = reactive({
  loading: false,
  status: 'Done',
  renderKey: 0,
  lightbox: null as null | number,
  startMenu: false,
})

export const activeTab = computed(() => browser.tabs.find((t) => t.id === browser.activeTab) ?? browser.tabs[0])
export const current = computed(() => activeTab.value.history[activeTab.value.index])
export const allGuestbook = computed(() => [...browser.guestbook, ...GUESTBOOK])

let loadTimer = 0
function fakeLoad(url: string) {
  ui.loading = true
  ui.status = `Opening page ${url}...`
  clearTimeout(loadTimer)
  loadTimer = window.setTimeout(() => {
    ui.loading = false
    ui.status = 'Done'
  }, 420)
}

export function navigate(route: Route, url = urlFor(route)) {
  const tab = activeTab.value
  const cur = tab.history[tab.index]
  if (cur && cur.route === route && route !== 'notfound') {
    return
  }
  tab.history.splice(tab.index + 1)
  tab.history.push({ route, url })
  tab.index = tab.history.length - 1
  if (tab.history.length > 40) {
    tab.history.shift()
    tab.index--
  }
  fakeLoad(url)
}
export const canBack = computed(() => activeTab.value.index > 0)
export const canForward = computed(() => activeTab.value.index < activeTab.value.history.length - 1)
export function back() {
  if (!canBack.value) return
  activeTab.value.index--
  fakeLoad(current.value.url)
}
export function forward() {
  if (!canForward.value) return
  activeTab.value.index++
  fakeLoad(current.value.url)
}
export function refresh() {
  fakeLoad(current.value.url)
  ui.renderKey++
}
export function selectTab(id: number) {
  if (browser.activeTab === id) return
  browser.activeTab = id
  ui.status = `Done`
}
export function newTab(route: Route = 'home') {
  const t = mkTab(route)
  browser.tabs.push(t)
  browser.activeTab = t.id
  fakeLoad(urlFor(route))
}
export function closeTab(id: number) {
  if (browser.tabs.length === 1) return
  const i = browser.tabs.findIndex((t) => t.id === id)
  browser.tabs.splice(i, 1)
  if (browser.activeTab === id) browser.activeTab = browser.tabs[Math.max(0, i - 1)].id
}
export function toggleStar() {
  const r = current.value.route
  const i = browser.starred.indexOf(r)
  if (i >= 0) browser.starred.splice(i, 1)
  else browser.starred.push(r)
}
export function addGuestEntry(e: Omit<GuestEntry, 'id' | 'time' | 'local'>) {
  const d = new Date()
  const time = `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}.04 · ${d
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()}`
  browser.guestbook.unshift({ ...e, id: 'u' + Date.now(), time, local: true })
}
export function duplicateTab(tabId?: number, opts: { titleOverride?: string; count?: number } = {}): number[] {
  const src = browser.tabs.find((t) => t.id === tabId) ?? activeTab.value
  const count = Math.max(1, Math.min(8, opts.count ?? 1))
  const created: number[] = []
  for (let i = 0; i < count; i++) {
    const id = ++tabSeq
    browser.tabs.push({
      id,
      history: src.history.map((h) => ({ ...h })),
      index: src.index,
      scroll: { ...src.scroll },
      titleOverride: opts.titleOverride ?? src.titleOverride,
      duplicated: true,
    })
    created.push(id)
  }
  return created
}

export function clearDuplicatedTabs() {
  const kept = browser.tabs.filter((t) => !t.duplicated)
  if (!kept.length) return
  browser.tabs.splice(0, browser.tabs.length, ...kept)
  if (!browser.tabs.some((t) => t.id === browser.activeTab)) {
    browser.activeTab = browser.tabs[0].id
  }
}

bindTabDuplication({ duplicate: duplicateTab, clear: clearDuplicatedTabs })

export function resetAct01() {
  Object.assign(browser, defaults())
}
