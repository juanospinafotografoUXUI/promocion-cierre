// MHU-031 · Acudiente: avance y asistencia de los estudiantes a cargo, solo lectura
// Figma: Acudiente, Component 1 (Avance 35:2401 y su variante Asistencia)
import { useEffect, useState } from 'react'
import { ContextBar, Icon, Message, ProgressBar, Select, Tabs } from '../ui'
import { AREAS, course } from '../data'
import { attendance, fmtDate, inPeriod, label, pct, periods, progress, units, useStore, type State } from '../store'
import { go, useRoute } from '../router'
import { Crumbs, Empty } from '../components'
import { StateTag, kidLesson } from './Interior'

const KIDS = ['Valentina Acosta Ríos · 5A', 'Tomás Acosta Ríos · 2B']
type Area = (typeof AREAS)[number]
type View = 'asistencia' | 'avance'

/** Resumen de un área en un periodo. Las áreas sin clases en el prototipo solo tienen datos del periodo 1. */
function summary(s: State, a: Area, i: number) {
  if (!a.course) return i === 0 ? { open: a.open!, done: a.done!, att: a.att! } : { open: 0, done: 0, att: 0 }
  const p = periods(s, a.course)[i]
  if (!p) return { open: 0, done: 0, att: 0 }
  const { open, done } = progress(s, a.course, p)
  return { open, done, att: inPeriod(s.open[a.course], p).filter((n) => attendance(s, a.course!, n).state === 'Asistió').length }
}

export function AvanceAcudiente() {
  const s = useStore()
  const { q } = useRoute()
  const [kid, setKid] = useState('0')
  const [area, setArea] = useState(AREAS[0]!.id)
  // Las áreas pueden tener distinto número de periodos: se ofrecen los de la que más tiene
  const count = Math.max(...AREAS.map((a) => (a.course ? periods(s, a.course).length : 1)))
  const i = Math.min(Math.max(Math.trunc(Number(q.get('p'))) || 1, 1), count) - 1
  const view: View = q.get('v') === 'asistencia' ? 'asistencia' : 'avance'
  const title = view === 'avance' ? 'Avance' : 'Asistencia'
  const show = (v: string, n: number) => go(`/acudiente/avance?v=${v}&p=${n + 1}`, true)
  const sel = AREAS.find((a) => a.id === area)!
  useEffect(() => { document.title = `${title} · Acudiente · Kanoa Lab` }, [title])
  return (
    <div className="hub kin">
      <Crumbs items={[['Gestión académica'], [title]]} />
      <ContextBar title={title} />
      <div className="between">
        <Select className="kin__who" aria-label="Estudiante" value={kid} onChange={(e) => setKid(e.target.value)} options={KIDS.map((x, k) => ({ value: String(k), label: x }))} />
        <Tabs pill label="Vista" value={view} onChange={(v) => show(v, i)} tabs={[{ id: 'asistencia', label: 'Asistencia' }, { id: 'avance', label: 'Avance' }]} />
      </div>
      <div><Tabs pill label="Periodos" value={String(i)} onChange={(v) => show(view, Number(v))} tabs={Array.from({ length: count }, (_, n) => ({ id: String(n), label: `Periodo ${n + 1}` }))} /></div>
      {view === 'avance' && <div className="kin__info"><Message title="¿Cómo se calcula?">Es el número de clases completadas sobre las clases que el docente ha abierto. Una clase se completa cuando el estudiante ve todas sus páginas y completa todas sus actividades. El avance no es una nota.</Message></div>}
      {kid === '1' ? <Empty icon="lock" title="Tomás aún no tiene clases abiertas">Su {title.toLowerCase()} aparece cuando sus docentes abren la primera clase.</Empty> : <>
        <div className="kin__areas">
          <p>Selecciona un área para ver {view === 'avance' ? 'el avance' : 'la asistencia'} del estudiante.</p>
          {view === 'avance' ? <AreaCards i={i} area={area} onSelect={setArea} /> : <AreaTable i={i} area={area} onSelect={setArea} />}
        </div>
        <section className="box kin__detail">{view === 'avance' ? <Progreso a={sel} i={i} /> : <Asistencia a={sel} i={i} />}</section>
      </>}
    </div>
  )
}

interface PickProps { i: number; area: string; onSelect: (id: string) => void }

function AreaCards({ i, area, onSelect }: PickProps) {
  const s = useStore()
  return (
    <div className="kin__cards">{AREAS.map((a) => {
      const { open, done } = summary(s, a, i), value = pct(done, open)
      return (
        <button key={a.id} type="button" className="kin__card" aria-pressed={a.id === area} onClick={() => onSelect(a.id)}>
          <span className="kin__icon"><Icon name={a.icon} /></span>
          <span className="kin__sum"><b>{a.name}</b><span>{open ? `${done} de ${open} ${open === 1 ? 'clase completada' : 'clases completadas'}` : 'Sin clases abiertas'}</span>
            <span className="variant">{value}%</span><ProgressBar value={value} label={`Avance en ${a.name}`} /></span>
        </button>
      )
    })}</div>
  )
}

function AreaTable({ i, area, onSelect }: PickProps) {
  const s = useStore()
  return (
    <div className="tbl-box"><table className="tbl tbl--kin tbl--pick">
      <thead><tr><th>Área</th><th>Asistencia</th><th>Clases con asistencia</th></tr></thead>
      <tbody>{AREAS.map((a) => {
        const { open, att } = summary(s, a, i), value = pct(att, open)
        return (
          <tr key={a.id} className={a.id === area ? 'on' : undefined}>
            <td><button type="button" aria-pressed={a.id === area} onClick={() => onSelect(a.id)}>{a.name}</button></td>
            <td><div className="kin__bar"><span>{value}%</span><ProgressBar value={value} label={`Asistencia en ${a.name}`} /></div></td>
            <td>{open ? `${att} de ${open}` : 'Sin clases abiertas'}</td>
          </tr>
        )
      })}</tbody>
    </table></div>
  )
}

/** Aviso cuando no hay detalle por clase: área fuera del prototipo o sin ese periodo. */
function missing(s: State, a: Area, i: number) {
  if (!a.course) return 'El detalle por clase de esta área no está en este prototipo.'
  const n = periods(s, a.course).length
  return i < n ? null : `${a.name} se distribuye en ${n} periodos. No tiene clases en el periodo ${i + 1}.`
}

function Progreso({ a, i }: { a: Area; i: number }) {
  const s = useStore()
  const { open, done } = summary(s, a, i), value = pct(done, open), none = missing(s, a, i)
  const c = a.course && course(a.course)
  return (
    <>
      <h2 className="t-title-lg">{a.name}</h2>
      {(open > 0 || !none) && <div className="kin__total"><span className="variant">{value}%</span><ProgressBar value={value} label={`Avance en ${a.name}, periodo ${i + 1}`} />
        <p>Periodo {i + 1} - {open ? `Lleva ${done} de ${open} ${open === 1 ? 'clase completada' : 'clases completadas'}.` : 'El docente aún no ha abierto clases.'}</p></div>}
      {none || !c ? <p>{none}</p> : <ul className="list">{units(c, periods(s, c.id)[i]!).flatMap((u) => u.items).map((k) => {
        const { tag } = kidLesson(s, c, k.n).row
        return <li key={k.n} className="item"><span className="num num--sm">{label(s, c.id, k.n)}</span><span className="grow">{k.title}</span><StateTag>{tag}</StateTag></li>
      })}</ul>}
    </>
  )
}

function Asistencia({ a, i }: { a: Area; i: number }) {
  const s = useStore()
  const none = missing(s, a, i)
  const c = a.course && course(a.course)
  const p = c && periods(s, c.id)[i]
  const rows = c && p ? units(c, p).flatMap((u) => u.items).filter((k) => s.open[c.id]?.includes(k.n)) : []
  return (
    <>
      <h2 className="t-title-lg">{a.name} - Periodo {i + 1}</h2>
      {none || !c ? <p>{none}</p> : !rows.length ? <p>El docente aún no ha abierto clases en este periodo.</p> :
        <div className="tbl-box"><table className="tbl tbl--kin">
          <thead><tr><th>Clase</th><th>Fecha</th><th>Estado</th></tr></thead>
          <tbody>{rows.map((k) => {
            const x = attendance(s, c.id, k.n)
            return <tr key={k.n}><td>Clase {label(s, c.id, k.n)} - {k.title}</td><td>{x.at ? fmtDate(x.at) : 'Sin fecha'}</td><td><StateTag>{x.state}</StateTag></td></tr>
          })}</tbody>
        </table></div>}
    </>
  )
}
