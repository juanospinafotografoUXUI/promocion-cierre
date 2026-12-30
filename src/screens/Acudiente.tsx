// MHU-031 · Acudiente: avance de los estudiantes a cargo, solo lectura
import { useState } from 'react'
import { Chip, ContextBar, Message, StatusTag } from '../ui'
import { AREAS, course, type CourseId } from '../data'
import { label, periods, progress, units, useStore } from '../store'
import { AreaCard, Crumbs, Empty, PeriodTabs } from '../components'
import { Lesson, Metric, kidLesson } from './Interior'

export function AvanceAcudiente() {
  const [kid, setKid] = useState(0)
  const [area, setArea] = useState('naturales-5')
  const sel = AREAS.find((a) => a.id === area)!
  return (
    <>
      <Crumbs items={[['Gestión académica'], ['Avance']]} />
      <ContextBar title="Avance" description="Cuántas clases han completado los estudiantes a tu cargo." actions={<StatusTag grey>Solo lectura</StatusTag>} />
      <div className="row" role="group" aria-label="Estudiante"><span className="t-label-lg variant">Estudiante:</span>
        {['Valentina Acosta Ríos · 5A', 'Tomás Acosta Ríos · 2B'].map((x, i) => <Chip key={x} primitive active={kid === i} onClick={() => setKid(i)}>{x}</Chip>)}</div>
      <Message title="¿Cómo se calcula?">Es el número de clases completadas sobre las clases que el docente ha abierto. Una clase se completa cuando el estudiante ve todas sus páginas y termina sus actividades. El avance no es una nota.</Message>
      {kid === 1 ? <Empty icon="lock" title="Tomás aún no tiene clases abiertas">Su avance aparece cuando sus docentes abren la primera clase.</Empty> : <>
        <div className="groups">{AREAS.map((a) => <AreaCard key={a.id} a={a} selected={a.id === area} onSelect={() => setArea(a.id)} />)}</div>
        <section className="box hub">{sel.course ? <Detail key={area} id={sel.course} /> : <><h2 className="t-title-lg">{sel.name}</h2><p>El detalle por clase de esta área no está en este prototipo.</p></>}</section>
      </>}
    </>
  )
}

function Detail({ id }: { id: CourseId }) {
  const s = useStore()
  const [i, setI] = useState(0)
  const c = course(id)!
  const list = periods(s, id)
  const p = list[i] ?? list[0]!
  const pr = progress(s, id, p)
  return (
    <>
      <div className="between"><h2 className="t-title-lg">{c.area}</h2><PeriodTabs list={list} value={p.i} onChange={setI} /></div>
      <div className="grid-2 metrics">
        <Metric title={`Avance en el ${p.name.toLowerCase()}`} bar={{ value: pr.pct, label: `Avance en ${p.name}` }} note={pr.open ? `Ha completado ${pr.done} de ${pr.open} ${pr.open === 1 ? 'clase' : 'clases'}.` : 'El docente aún no ha abierto clases en este periodo.'} />
        <Metric title="Clases abiertas" big={`${pr.open} de ${p.count}`} note="El docente abre cada clase cuando la van a trabajar." />
      </div>
      <ul className="lessons lessons--read">{units(c, p).flatMap((u) => u.items).map((k) => <Lesson key={k.n} num={label(s, id, k.n)} title={k.title} {...kidLesson(s, c, k.n).row} />)}</ul>
    </>
  )
}
