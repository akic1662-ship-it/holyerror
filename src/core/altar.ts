/**
 * ACT 03 — Collapse Choreography & Digital Altar State Manager
 * ------------------------------------------------------------------
 * Manages the 6-stage OUTBREAK sequence (ACT 02_CORRUPTED -> ACT 03_DIGITAL_ALTAR)
 * and the post-reveal interactive Digital Shrine Assemblage exploration state.
 *
 * Explicit stages (one unified GSAP timeline, ~12.9s):
 *   IDLE -> RECURSIVE_COPY -> WINDOW_OVERLOAD -> CHROMATIC_MELTDOWN
 *        -> PIXEL_APOCALYPSE -> TOTAL_COLLAPSE -> HOLY_REBIRTH -> REVEALED -> EXPLORING
 *
 * Playback controls (pause / resume / skip / replay) and the reduced-motion
 * "CALM MODE" are plain reactive flags here so the timeline owner
 * (Act03Altar.vue) stays the single source of animation truth.
 *
 * Persisted to localStorage so a page refresh restores the revealed altar
 * without trapping the user, while `replayCollapse()` replays the full
 * 6-stage outbreak on demand.
 */
import { reactive, watch } from 'vue'
import { load, save } from './persist'
import { setScene } from './scene'
import { stage } from './stage'

export type CollapsePhase =
  | 'IDLE'
  | 'RECURSIVE_COPY'
  | 'WINDOW_OVERLOAD'
  | 'CHROMATIC_MELTDOWN'
  | 'PIXEL_APOCALYPSE'
  | 'TOTAL_COLLAPSE'
  | 'HOLY_REBIRTH'
  | 'REVEALED'
  | 'EXPLORING'

export const COLLAPSE_PHASES: CollapsePhase[] = [
  'RECURSIVE_COPY',
  'WINDOW_OVERLOAD',
  'CHROMATIC_MELTDOWN',
  'PIXEL_APOCALYPSE',
  'TOTAL_COLLAPSE',
  'HOLY_REBIRTH',
]

/** First phase of the outbreak — used by App.vue / replay to (re)start the sequence. */
export const FIRST_PHASE: CollapsePhase = 'RECURSIVE_COPY'

const systemPrefersReduced = () => {
  try {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export interface AltarRelic {
  id: string
  name: string
  originLabel: string
  originAsset: string
  relicLabel: string
  relicAsset: string
  inscription: string
  kind: 'core' | 'offering' | 'prayer' | 'specimen' | 'frame' | 'ornament'
  canPlayAudio?: boolean
}

/** Explicit inheritance map from ACT 01 / ACT 02 elements to ACT 03 Digital Altar relics. */
export const ALTAR_RELICS: Record<string, AltarRelic> = {
  sacred_heart: {
    id: 'sacred_heart',
    name: 'THE SACRED METAL HEART',
    originLabel: 'ACT 01 爱心按钮 / Chrome Heart',
    originAsset: 'glossy.heart-chrome',
    relicLabel: '核心圣物 · 液态银粉金属心脏',
    relicAsset: 'altar.sacred-metal-heart',
    inscription: 'Every shiny pink heart clicked in 2004 hardened into liquid chrome at the center of the shrine.',
    kind: 'core',
  },
  floating_cd: {
    id: 'floating_cd',
    name: 'FLOATING MIXTAPE OFFERING',
    originLabel: 'ACT 01 CD 播放器 / Mixtape CD-R',
    originAsset: 'glossy.cd-holo',
    relicLabel: '悬浮供物 · 裂纹全息光盘',
    relicAsset: 'intrusion.shattered-cd',
    inscription: 'The winter mixtape never stopped spinning. Click to hear its music-box echo.',
    kind: 'offering',
    canPlayAudio: true,
  },
  butterfly_specimen: {
    id: 'butterfly_specimen',
    name: 'MOUNTED PIXEL BUTTERFLIES',
    originLabel: 'ACT 01 蝴蝶 GIF / Glitter Butterfly',
    originAsset: 'pixel.butterfly',
    relicLabel: '半透明蝴蝶标本 #04',
    relicAsset: 'intrusion.butterfly-specimen',
    inscription: 'Pinned beneath glass: the animated GIF butterflies that used to flutter along the sidebar.',
    kind: 'specimen',
  },
  private_prayers: {
    id: 'private_prayers',
    name: 'PRIVATE PRAYERS (GUESTBOOK)',
    originLabel: 'ACT 01 留言板 / Guestbook Notes',
    originAsset: 'pixel.envelope',
    relicLabel: '私人祷文 · 残留访客讯息',
    relicAsset: 'intrusion.holo-metal-tag',
    inscription: 'Every "sign my guestbook ♡" became a whispered prayer preserved inside the cached HTML.',
    kind: 'prayer',
  },
  offering_mochi: {
    id: 'offering_mochi',
    name: 'OFFERING I — MOCHI',
    originLabel: 'ACT 01 收藏照片 / mochi.jpg',
    originAsset: 'photos.kitten',
    relicLabel: '圣龛供物 · 粉缎带白猫相框',
    relicAsset: 'photos.kitten',
    inscription: '“she hated the pink bow for 3 seconds.” Kept forever in silver pearl light.',
    kind: 'offering',
  },
  offering_phone: {
    id: 'offering_phone',
    name: 'OFFERING II — DECO FLIP PHONE',
    originLabel: 'ACT 01 收藏照片 / phone.jpg',
    originAsset: 'photos.phone',
    relicLabel: '圣龛供物 · 200 颗水钻翻盖机',
    relicAsset: 'photos.phone',
    inscription: 'Two hundred rhinestones glued by hand at 2 AM — a pocket reliquary of unread messages.',
    kind: 'offering',
  },
  offering_bedroom: {
    id: 'offering_bedroom',
    name: 'OFFERING III — PINK CANOPY ROOM',
    originLabel: 'ACT 01 主视觉 / hero-bedroom',
    originAsset: 'hero.bedroom',
    relicLabel: '核心记忆 · 粉色纱帐卧室',
    relicAsset: 'hero.bedroom',
    inscription: '“this is my little place on the internet.” The bedroom that refused to log off.',
    kind: 'offering',
  },
  offering_desk: {
    id: 'offering_desk',
    name: 'OFFERING IV — TRANSLUCENT CRT',
    originLabel: 'ACT 01 收藏照片 / desk.jpg',
    originAsset: 'photos.desk',
    relicLabel: '圣龛供物 · 透明粉显像管电脑',
    relicAsset: 'photos.desk',
    inscription: 'Where every HTML table, blinkie, and pearl border was typed into Notepad.',
    kind: 'offering',
  },
  offering_sakura: {
    id: 'offering_sakura',
    name: 'OFFERING V — SAKURA WALK',
    originLabel: 'ACT 01 收藏照片 / sakura.jpg',
    originAsset: 'photos.sakura',
    relicLabel: '圣龛供物 · 双色调樱花窗口',
    relicAsset: 'photos.sakura',
    inscription: 'Uploaded at 56k, one row of pixels at a time. It never finished loading, so it never ended.',
    kind: 'offering',
  },
  offering_cake: {
    id: 'offering_cake',
    name: 'OFFERING VI — STRAWBERRY BIRTHDAY CAKE',
    originLabel: 'ACT 01 收藏照片 / cake.jpg',
    originAsset: 'photos.cake',
    relicLabel: '圣龛供物 · 复印机红色生日蛋糕',
    relicAsset: 'photos.cake',
    inscription: '“14 candles, 3 guestbook entries, 1 wish.” Photocopied until only the wish was left.',
    kind: 'offering',
  },
  browser_shards: {
    id: 'browser_shards',
    name: 'FRACTURED PINKSCAPE CHROME',
    originLabel: 'ACT 01/02 浏览器外壳 / Error Dialogs',
    originAsset: 'chrome.browser',
    relicLabel: '神龛外围边框碎片',
    relicAsset: 'chrome.browser',
    inscription: 'The collapsed Pinkscape Navigator 6.0 windows now arch around the altar like stained-glass ribs.',
    kind: 'frame',
  },
  pearls_ribbons: {
    id: 'pearls_ribbons',
    name: 'PEARL CHAINS & SATIN RIBBONS',
    originLabel: 'ACT 01 珍珠花环与丝带蝴蝶结',
    originAsset: 'ornament.pearl-garland',
    relicLabel: '神龛垂饰 · 珍珠链与银铬锁链',
    relicAsset: 'altar.chrome-chain',
    inscription: 'Girlhood craft braided into liquid silver — soft baby pink fused with cyber-sigilism chrome.',
    kind: 'ornament',
  },
}

const VERSION = 2
const defaults = () => ({
  active: false,
  phase: 'IDLE' as CollapsePhase,
  completedPhases: [] as CollapsePhase[],
  selectedRelic: null as string | null,
  replayNonce: 0,
  skipNonce: 0,
  paused: false,
  /** null = follow the OS `prefers-reduced-motion` setting; boolean = explicit user choice */
  reducedMotionPref: null as boolean | null,
  capturedLayerCount: 0,
})

export const altar = reactive(load('act03-altar', VERSION, defaults()))

watch(
  () => ({
    active: altar.active,
    phase: altar.phase === 'EXPLORING' || altar.phase === 'REVEALED' ? altar.phase : altar.active ? 'REVEALED' : 'IDLE',
    completedPhases: altar.completedPhases,
    capturedLayerCount: altar.capturedLayerCount,
    reducedMotionPref: altar.reducedMotionPref,
  }),
  (snap) => save('act03-altar', VERSION, snap, 100),
  { deep: true },
)

/** Effective reduced-motion flag (explicit user toggle wins over the OS setting). */
export function isReducedMotion(): boolean {
  return altar.reducedMotionPref ?? systemPrefersReduced()
}

export function setReducedMotion(on: boolean) {
  altar.reducedMotionPref = on
}

export function togglePauseOutbreak() {
  altar.paused = !altar.paused
}

/** Jump straight to the finished shrine (interrupt the outbreak). */
export function skipOutbreak() {
  altar.paused = false
  altar.skipNonce += 1
}

export function setCollapsePhase(p: CollapsePhase) {
  altar.phase = p
  if (COLLAPSE_PHASES.includes(p) && !altar.completedPhases.includes(p)) {
    altar.completedPhases.push(p)
  }
  if (p === 'REVEALED' || p === 'EXPLORING') {
    setScene('ACT_03_ALTAR', `altar:${p.toLowerCase()}`, { integrity: 0 })
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('holyerror:collapse-phase', { detail: { phase: p, at: Date.now() } }))
  }
}

export function enterAltarExplore() {
  altar.phase = 'EXPLORING'
  setScene('ACT_03_ALTAR', 'button:enter-the-altar', { integrity: 0 })
}

export function selectRelic(id: string | null) {
  altar.selectedRelic = id
}

export function replayCollapse() {
  altar.selectedRelic = null
  altar.completedPhases = []
  altar.paused = false
  altar.phase = FIRST_PHASE
  altar.replayNonce += 1
  setScene('ACT_03_COLLAPSE', 'button:replay-collapse', { integrity: 20 })
}

export function resetAltar() {
  altar.active = false
  altar.phase = 'IDLE'
  altar.completedPhases = []
  altar.selectedRelic = null
  altar.paused = false
  altar.capturedLayerCount = 0
  stage.current = 'ACT_01'
  stage.activeComponent = null
}
