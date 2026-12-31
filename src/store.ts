import { useSyncExternalStore } from 'react'
import { ATTENDANCE, ACTIVITIES, GROUP, INTERACTIVE, ORIGINAL, STUDENTS, TOTAL, clase, course, type Activity, type Course, type CourseId, type Student } from './data'

export interface Schedule { from: string; to: string; weight: number; attempts?: number }
export interface Sent { at: string; file?: string; score?: number; tries?: number }
export interface State {
  /** Última clase de cada periodo; sin valor = como llega del ensamblaje. */
  ends: Partial<Record<CourseId, number[]>>
  mod: Partial<Record<CourseId, { who: string; at: string }>>
  notice: string[]                       // `${rol}:${curso}` con el aviso de cambio pendiente de leer
  open: Partial<Record<CourseId, number[]>>
  dates: Record<string, { at: string; room: string }>
  sched: Record<string, Schedule>
  seen: Record<string, number[]>         // páginas vistas por la estudiante
  done: Partial<Record<CourseId, number[]>>
  sent: Record<string, Sent>
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
export const key = (c: CourseId, n: number) => `${c}:${n}`

const seed = (): State => ({
  ends: { 'matematicas-4': [14, 27, 40], 'matematicas-5': [12, 26, 40] },
  // Otra persona de Coordinación: al guardar de nuevo, su registro se reemplaza
  mod: { 'matematicas-4': { who: 'Claudia Rentería', at: '2026-01-22T10:15' }, 'matematicas-5': { who: 'Claudia Rentería', at: '2026-01-22T10:30' } },
  notice: [],
  open: { 'naturales-5': [1, 2], 'matematicas-5': range(1, 10) },
  dates: { 'naturales-5:1': { at: '2026-02-03T07:00', room: 'Aula 204' }, 'naturales-5:2': { at: '2026-02-10T07:00', room: 'Aula 204' } },
  sched: {
    a1: { from: '2026-02-03T07:00', to: '2026-02-06T23:59', weight: 25 },
    a2: { from: '2026-02-10T07:00', to: '2026-02-18T23:59', weight: 15, attempts: 2 },
    a3: { from: '2026-02-10T07:00', to: '2026-02-14T23:59', weight: 20 },
    a5: { from: '2026-02-03T07:00', to: '2026-02-06T23:59', weight: 5 },
  },
  seen: { 'naturales-5:2': [1] },
  done: { 'naturales-5': [1], 'matematicas-5': range(1, 7) },
  sent: { a1: { at: '2026-02-05T16:20', file: 'observacion.jpg' }, a5: { at: '2026-02-05T17:05', file: 'dibujo-celula.png' } },
})

const KEY = 'clases-mhu-v1'
const load = (): State => { try { return { ...seed(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return seed() } }
let state = load()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
// Otra pestaña (por ejemplo, con otro rol) cambió los datos
window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { state = load(); emit() } })

function update(change: (s: State) => void) {
  const next = structuredClone(state)
  change(next)
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* sin almacenamiento: el estado vive en memoria */ }
  emit()
}
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state)

/* ───── Fecha: el prototipo ocurre el 11 de febrero de 2026, con la hora real ───── */
const two = (n: number) => String(n).padStart(2, '0')
export const now = () => { const d = new Date(); return `2026-02-11T${two(d.getHours())}:${two(d.getMinutes())}` }
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const time = (d: Date) => `${d.getHours() % 12 || 12}:${two(d.getMinutes())} ${d.getHours() < 12 ? 'a. m.' : 'p. m.'}`
export const fmtLong = (iso: string) => { const d = new Date(iso); return `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}, ${time(d)}` }
export const fmtShort = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]!.slice(0, 3)}, ${time(d)}` }
export const fmtSoon = (iso: string) => {
  const d = new Date(iso), days = Math.round((new Date(iso.slice(0, 10)).getTime() - new Date(now().slice(0, 10)).getTime()) / 864e5)
  return `${days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]!.slice(0, 3)}`}, ${time(d)}`
}
export const fmtDay = (iso: string) => { const d = new Date(iso); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]!.slice(0, 3)} · ${time(d)}` }

export const fmtDate = (iso: string) => fmtDay(iso).split(' · ')[0]!

/* ───── Consultas ───── */
export interface Period { i: number; name: string; from: number; to: number; count: number }
export function periods(s: State, id: CourseId): Period[] {
  const ends = s.ends[id] ?? ORIGINAL
  return ends.map((to, i) => { const from = (ends[i - 1] ?? 0) + 1; return { i, name: `Periodo ${i + 1}`, from, to, count: to - from + 1 } })
}
export const periodOf = (s: State, id: CourseId, n: number) => periods(s, id).find((p) => n <= p.to)!
/** Del ensamblaje las clases llegan numeradas dentro de cada periodo; al distribuirlas la numeración es continua. */
export const label = (s: State, id: CourseId, n: number) => (s.ends[id] ? n : n - periodOf(s, id, n).from + 1)
export const inPeriod = (list: number[] | undefined, p: Period) => (list ?? []).filter((n) => n >= p.from && n <= p.to)
/** Agrupa las clases de un periodo por unidad. */
export function units(c: Course, p: Period) {
  const out: { unit: Course['units'][number]; items: ReturnType<typeof clase>[] }[] = []
  range(p.from, p.to).map((n) => clase(c, n)).forEach((k) => {
    const unit = c.units[k.unit]!
    const last = out[out.length - 1]
    if (last?.unit === unit) last.items.push(k); else out.push({ unit, items: [k] })
  })
  return out
}
export type Status = 'sin' | 'programada' | 'activa' | 'finalizada'
export function status(s: State, a: Activity): Status {
  const x = s.sched[a.id]
  if (!x) return 'sin'
  const t = now()
  return t < x.from ? 'programada' : t > x.to ? 'finalizada' : 'activa'
}
export const activitiesOf = (c: CourseId, n: number) => ACTIVITIES.filter((a) => a.course === c && a.n === n)
export function weights(s: State, id: CourseId, p: Period, except?: string) {
  const evaluative = ACTIVITIES.filter((a) => a.course === id && a.n >= p.from && a.n <= p.to && a.id !== except).reduce((t, a) => t + (s.sched[a.id]?.weight ?? 0), 0)
  const interactive = INTERACTIVE.course === id && INTERACTIVE.n >= p.from && INTERACTIVE.n <= p.to ? INTERACTIVE.weight : 0
  return { evaluative, interactive, total: evaluative + interactive }
}
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
/** Clases completadas sobre clases abiertas; las cerradas no se cuentan. */
export function progress(s: State, id: CourseId, p?: Period) {
  const open = p ? inPeriod(s.open[id], p) : s.open[id] ?? []
  const done = open.filter((n) => s.done[id]?.includes(n))
  return { open: open.length, done: done.length, pct: pct(done.length, open.length) }
}
/** Asistencia de la estudiante a una clase: fecha y estado, según lo que registró el docente. */
export function attendance(s: State, id: CourseId, n: number): { at?: string; state: 'Asistió' | 'No asistió' | 'Sin registro' } {
  const x = ATTENDANCE[id]?.[n], at = s.dates[key(id, n)]?.at ?? x?.at
  const ok = id === GROUP.course ? STUDENTS.find((k) => k.live)!.att.includes(n) || undefined : x?.ok
  return { at, state: ok ? 'Asistió' : ok === false ? 'No asistió' : 'Sin registro' }
}
/** Fecha de la próxima clase programada del grupo, si hay. */
export const nextClass = (s: State, id: CourseId) => Object.entries(s.dates).filter(([k, d]) => k.startsWith(`${id}:`) && d.at >= now()).map(([, d]) => d.at).sort()[0]
export const studentDone = (s: State, x: Student) => (x.live ? s.done[GROUP.course] ?? [] : x.done)
export const completedBy = (s: State, n: number) => STUDENTS.filter((x) => studentDone(s, x).includes(n)).length
/** Promedio del avance del grupo en un periodo. */
export const groupProgress = (s: State, p: Period) => {
  const open = inPeriod(s.open[GROUP.course], p)
  return pct(open.reduce((t, n) => t + completedBy(s, n), 0), open.length * STUDENTS.length)
}

/* ───── Acciones ───── */
export const reset = () => update((s) => { Object.assign(s, seed()) })
export const distribute = (id: CourseId, cuts: number[], who: string) => update((s) => {
  s.ends[id] = [...cuts, TOTAL]
  s.mod[id] = { who, at: now() }
  s.notice = [...new Set([...s.notice, `docente:${id}`, `estudiante:${id}`])]
})
export const dismiss = (k: string) => update((s) => { s.notice = s.notice.filter((x) => x !== k) })
export const setOpen = (id: CourseId, list: number[], open: boolean) => update((s) => {
  const cur = new Set(s.open[id]); list.forEach((n) => (open ? cur.add(n) : cur.delete(n)))
  s.open[id] = [...cur].sort((a, b) => a - b)
})
export const setDate = (id: CourseId, n: number, d: { at: string; room: string } | null) => update((s) => { if (d) s.dates[key(id, n)] = d; else delete s.dates[key(id, n)] })
export const schedule = (id: string, x: Schedule | null) => update((s) => { if (x) s.sched[id] = x; else delete s.sched[id] })

/** Una clase se completa al ver todas sus páginas y terminar sus actividades vigentes. Una vez completada, se conserva. */
function settle(s: State, id: CourseId, n: number) {
  const total = clase(course(id)!, n).pages
  const pending = activitiesOf(id, n).some((a) => status(s, a) === 'activa' && !s.sent[a.id])
  if (s.seen[key(id, n)]?.length === total && !pending && !s.done[id]?.includes(n)) s.done[id] = [...(s.done[id] ?? []), n]
}
export function see(id: CourseId, n: number, page: number) {
  if (state.done[id]?.includes(n)) return
  const before = state.seen[key(id, n)] ?? []
  update((s) => { if (!before.includes(page)) s.seen[key(id, n)] = [...before, page]; settle(s, id, n) })
}
export const send = (a: Activity, x: Omit<Sent, 'at' | 'tries'>) => update((s) => {
  const prev = s.sent[a.id]
  s.sent[a.id] = { ...x, at: now(), tries: (prev?.tries ?? 0) + 1, score: x.score === undefined ? undefined : Math.max(x.score, prev?.score ?? 0) }
  settle(s, a.course, a.n)
})

/* ───── Avisos breves (snackbar) ───── */
export interface Toast { id: number; text: string; action?: string; onAction?: () => void }
let toast: Toast | null = null
let timer = 0
const tsubs = new Set<() => void>()
export function notify(text: string, o: Omit<Toast, 'id' | 'text'> = {}) {
  toast = { id: Date.now(), text, ...o }
  clearTimeout(timer); timer = window.setTimeout(clearToast, 6000)
  tsubs.forEach((f) => f())
}
export function clearToast() { toast = null; tsubs.forEach((f) => f()) }
export const useToast = () => useSyncExternalStore((f) => { tsubs.add(f); return () => tsubs.delete(f) }, () => toast)
