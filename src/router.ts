import { useMemo, useSyncExternalStore } from 'react'

// Rutas con # (el sitio se sirve desde una subcarpeta de GitHub Pages).
const read = () => decodeURI(location.hash.slice(1)) || '/'
let current = read()
const subs = new Set<() => void>()
let blocker: ((to: string) => void) | null = null

window.addEventListener('hashchange', () => {
  const next = read()
  if (next === current) return
  if (blocker) { history.replaceState(null, '', `#${current}`); blocker(next); return }
  current = next
  subs.forEach((f) => f())
})

export function go(to: string, replace = false) {
  if (!replace) { location.hash = to; return }
  history.replaceState(null, '', `#${to}`)
  current = to
  subs.forEach((f) => f())
}
/** Mientras haya un bloqueo, cualquier navegación se detiene y se entrega el destino para confirmarla. */
export function setBlocker(f: ((to: string) => void) | null) { blocker = f }

export function useRoute() {
  const raw = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => current)
  return useMemo(() => {
    const [path = '/', query] = raw.split('?')
    return { path, parts: path.split('/').filter(Boolean), q: new URLSearchParams(query) }
  }, [raw])
}
