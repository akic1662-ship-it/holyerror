/**
 * Player engine
 * ------------------------------------------------------------------
 * Two honest modes:
 *  - 'audio' : track has a real `src` → plays it with an <audio> element.
 *  - 'demo'  : no audio file shipped yet → plays a tiny generated
 *              music-box sketch of the track with WebAudio. The UI always
 *              labels this as DEMO so it never pretends to be the song.
 *  - 'unavailable' : WebAudio blocked/unsupported → controls stay usable,
 *              UI shows that sound is not available.
 */
import { reactive, computed, watch } from 'vue'
import { TRACKS, type Track } from '../data/site'
import { load, save } from '../core/persist'

type Mode = 'idle' | 'demo' | 'audio' | 'unavailable'

const persisted = load('act01-player', 1, { index: 0, position: 0, volume: 0.6 })

export const player = reactive({
  index: Math.min(persisted.index, TRACKS.length - 1),
  playing: false,
  position: persisted.position,
  volume: persisted.volume,
  mode: 'idle' as Mode,
  levels: new Array(12).fill(0) as number[],
})
watch(
  () => [player.index, Math.floor(player.position), player.volume],
  () => save('act01-player', 1, { index: player.index, position: player.position, volume: player.volume }, 600),
)

export const track = computed<Track>(() => TRACKS[player.index])
export const hasRealAudio = (t: Track) => !!t.src

// ---- melody parsing ----
const NOTE: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }
const freq = (n: string) => {
  const m = n.match(/^([A-G]#?)(\d)$/)
  if (!m) return 0
  const midi = (Number(m[2]) + 1) * 12 + NOTE[m[1]]
  return 440 * Math.pow(2, (midi - 69) / 12)
}
interface Ev { t: number; f: number; bass: boolean }
function compile(t: Track) {
  const step = 60 / t.bpm / 2 // 8th note
  const tokens = t.melody.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)
  const bass = t.bass.split(/\s+/)
  const loopLen = tokens.length * step
  const evs: Ev[] = []
  for (let l = 0; l < t.loops; l++) {
    tokens.forEach((tok, i) => {
      if (tok !== '.') evs.push({ t: l * loopLen + i * step, f: freq(tok), bass: false })
      if (i % 8 === 0) evs.push({ t: l * loopLen + i * step, f: freq(bass[(i / 8) % bass.length]), bass: true })
    })
  }
  return { evs, duration: loopLen * t.loops + 1.6 }
}
const compiled = TRACKS.map(compile)
export const durationOf = (i: number) => compiled[i].duration
export const duration = computed(() => durationOf(player.index))

// ---- audio graph ----
let ctx: AudioContext | null = null
let master: GainNode | null = null
let analyser: AnalyserNode | null = null
let startAt = 0
let cursor = 0
let timer = 0
let raf = 0
let live: AudioScheduledSourceNode[] = []
let audioEl: HTMLAudioElement | null = null

function ensureCtx() {
  if (ctx) return ctx
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = player.volume * 0.5
    analyser = ctx.createAnalyser()
    analyser.fftSize = 64
    analyser.smoothingTimeConstant = 0.75
    master.connect(analyser)
    analyser.connect(ctx.destination)
  } catch {
    ctx = null
  }
  return ctx
}

function bell(f: number, when: number, bass: boolean) {
  if (!ctx || !master || !f) return
  const g = ctx.createGain()
  const o1 = ctx.createOscillator()
  const o2 = ctx.createOscillator()
  o1.type = bass ? 'triangle' : 'sine'
  o2.type = 'sine'
  o1.frequency.value = f
  o2.frequency.value = f * (bass ? 2 : 4.01)
  const g2 = ctx.createGain()
  g2.gain.value = bass ? 0.15 : 0.12
  const peak = bass ? 0.16 : 0.22
  const decay = bass ? 1.1 : 1.5
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(peak, when + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, when + decay)
  o1.connect(g)
  o2.connect(g2).connect(g)
  g.connect(master)
  o1.start(when); o2.start(when)
  o1.stop(when + decay + 0.05); o2.stop(when + decay + 0.05)
  live.push(o1, o2)
  o1.onended = () => { live = live.filter((n) => n !== o1 && n !== o2) }
}

function schedule() {
  if (!ctx) return
  const { evs } = compiled[player.index]
  const horizon = ctx.currentTime + 0.18
  while (cursor < evs.length && startAt + evs[cursor].t < horizon) {
    const e = evs[cursor]
    const when = startAt + e.t
    if (when >= ctx.currentTime - 0.02) bell(e.f, Math.max(when, ctx.currentTime), e.bass)
    cursor++
  }
}

const bins = new Uint8Array(32)
function tick() {
  if (!player.playing) return
  if (player.mode === 'demo' && ctx) player.position = ctx.currentTime - startAt
  if (player.mode === 'audio' && audioEl) player.position = audioEl.currentTime
  if (analyser) {
    analyser.getByteFrequencyData(bins)
    for (let i = 0; i < 12; i++) player.levels[i] = bins[i + 2] / 255
  }
  if (player.position >= duration.value) {
    next(true)
    return
  }
  raf = requestAnimationFrame(tick)
}

function stopVoices() {
  clearInterval(timer)
  cancelAnimationFrame(raf)
  live.forEach((n) => { try { n.stop() } catch { /* already stopped */ } })
  live = []
  if (audioEl) audioEl.pause()
}

export async function play() {
  const t = track.value
  if (hasRealAudio(t)) {
    audioEl ??= new Audio()
    if (audioEl.src !== t.src) audioEl.src = t.src!
    audioEl.currentTime = player.position
    audioEl.volume = player.volume
    try {
      await audioEl.play()
      player.mode = 'audio'
    } catch {
      player.mode = 'unavailable'
      return
    }
  } else {
    const c = ensureCtx()
    if (!c) { player.mode = 'unavailable'; return }
    if (c.state === 'suspended') await c.resume().catch(() => {})
    if (c.state !== 'running') { player.mode = 'unavailable'; return }
    player.mode = 'demo'
    if (player.position >= duration.value - 0.5) player.position = 0
    startAt = c.currentTime - player.position + 0.05
    const { evs } = compiled[player.index]
    cursor = evs.findIndex((e) => e.t >= player.position - 0.01)
    if (cursor < 0) cursor = evs.length
    clearInterval(timer)
    timer = window.setInterval(schedule, 40)
    schedule()
  }
  player.playing = true
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(tick)
}

export function pause() {
  player.playing = false
  stopVoices()
  player.levels.fill(0)
}
export const toggle = () => (player.playing ? pause() : play())

export function select(i: number, autoplay = true) {
  const was = player.playing || autoplay
  pause()
  player.index = (i + TRACKS.length) % TRACKS.length
  player.position = 0
  if (was) play()
}
export function next(auto = false) {
  select(player.index + 1, auto ? true : player.playing)
}
export function prev() {
  if (player.position > 3) return seek(0)
  select(player.index - 1, player.playing)
}
export function seek(sec: number) {
  const was = player.playing
  if (was) pause()
  player.position = Math.max(0, Math.min(sec, duration.value - 0.1))
  if (was) play()
}
export function setVolume(v: number) {
  player.volume = Math.max(0, Math.min(1, v))
  if (master && ctx) master.gain.setTargetAtTime(player.volume * 0.5, ctx.currentTime, 0.05)
  if (audioEl) audioEl.volume = player.volume
}
export const fmt = (s: number) => {
  s = Math.max(0, Math.floor(s))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
