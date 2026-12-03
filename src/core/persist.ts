/**
 * Tiny versioned localStorage persistence.
 * Every act owns a namespace; ACT 01 stores browser + widget state here so a
 * refresh restores exactly where the visitor was.
 */
const PREFIX = 'holyerror:'

export function load<T>(ns: string, version: number, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + ns)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (parsed?.v !== version) return fallback
    return { ...fallback, ...parsed.data }
  } catch {
    return fallback
  }
}

const timers = new Map<string, number>()
export function save(ns: string, version: number, data: unknown, debounce = 250) {
  clearTimeout(timers.get(ns))
  timers.set(
    ns,
    window.setTimeout(() => {
      try {
        localStorage.setItem(PREFIX + ns, JSON.stringify({ v: version, at: Date.now(), data }))
      } catch {
        /* storage full / private mode – ignore */
      }
    }, debounce),
  )
}

export function clear(ns?: string) {
  try {
    if (ns) return localStorage.removeItem(PREFIX + ns)
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* sandboxed iframe without storage access */
  }
}
