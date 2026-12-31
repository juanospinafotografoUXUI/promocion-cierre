// Piezas del interior de un grupo o área, compartidas por todos los roles.
// Figma: Kanoa Lab - Docente, Contenido del curso (5844:80733)
import type { ReactNode } from 'react'
import { Icon, ProgressBar } from '../ui'
import { clase, type Course } from '../data'
import { fmtDay, key, label, pct, units, type Period, type State } from '../store'
import { Player } from './Clase'

/** Con `bar` muestra porcentaje y barra; con `big`, una cifra grande. */
export function Metric({ title, href, big, bar, note }: { title: string; href?: string; big?: string; bar?: { value: number; label: string }; note: ReactNode }) {
  return (
    <section className={`metric${href ? ' metric--link' : ''}`}>
      <div className="metric__head"><h2>{href ? <a href={`#${href}`}>{title}</a> : title}</h2>{href && <Icon name="arrow_forward" />}</div>
      {bar && <div><span className="t-headline-lg variant">{bar.value}%</span><ProgressBar {...bar} /></div>}
      {big && <span className="t-display-md variant">{big}</span>}
      <p className="metric__note">{note}</p>
    </section>
  )
}

/** Portada, competencia y video del periodo. Si el periodo reúne varias unidades, las presenta juntas. */
export function Presentation({ c, p }: { c: Course; p: Period }) {
  const list = units(c, p).map((u) => u.unit)
  return (
    <>
      <section className="hero"><Icon name="image" size={64} />
        <div className="hero__text"><p>{p.name}</p><h2>{list.map((u) => u.title).join(' · ')}</h2><p>{list.map((u) => u.q).join(' ')}</p></div></section>
      <p className="t-headline-sm">{list.map((u) => u.comp).join(' ')}</p>
      <section className="video" aria-label="Video de presentación">
        <button type="button" className="video__play" tabIndex={-1} aria-hidden="true" onClick={(e) => e.currentTarget.parentElement!.querySelector<HTMLButtonElement>('.player button')!.click()}><Icon name="play_arrow" size={64} /></button>
        <Player title="Video de presentación" secs={135} /></section>
    </>
  )
}

export function LessonsHead({ title = 'Clases del periodo', children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="lessons-head"><div><h2>{title}</h2><p>{children}</p></div>{action}</section>
}

export type LessonTag = 'Abierta' | 'Cerrada' | 'Completada'
const TONE = { Abierta: 'on', Cerrada: 'off', Completada: 'done', 'Asistió': 'on', 'No asistió': 'bad', 'Sin registro': 'none' }

/** Etiqueta de estado de una clase o de su asistencia. */
export function StateTag({ children }: { children: keyof typeof TONE }) {
  return <span className={`lesson__tag lesson__tag--${TONE[children]}`}>{(children === 'Completada' || children === 'Asistió') && <Icon name="check" size={16} />}{children}</span>
}

/** Estado de una clase para la estudiante: la usan Estudiante y Acudiente. */
export function kidLesson(s: State, c: Course, n: number) {
  const k = key(c.id, n), d = s.dates[k], seen = s.seen[k] ?? [], pages = clase(c, n).pages
  const on = !!s.open[c.id]?.includes(n), done = !!s.done[c.id]?.includes(n), read = done ? pages : seen.length
  const tag: LessonTag = !on ? 'Cerrada' : done ? 'Completada' : 'Abierta'
  return { on, done, seen, row: { tag, sub: d ? [fmtDay(d.at), d.room].filter(Boolean).join(' · ') : 'Sin próxima clase programada',
    bar: { value: pct(read, pages), text: `${read} de ${pages} páginas`, label: `Clase ${label(s, c.id, n)}: ${read} de ${pages} páginas vistas` } } }
}

export function Lesson({ num, title, href, sub, bar, tag, children }: {
  num: ReactNode; title: string; href?: string; sub: string; bar?: { value: number; label: string; text?: string }; tag?: LessonTag; children?: ReactNode
}) {
  return (
    <li className="lesson">
      <span className="lesson__num">{num}</span>
      <div className="lesson__text">{href ? <a href={`#${href}`}>{title}</a> : <b>{title}</b>}<span>{sub}</span></div>
      {bar && <div className="lesson__bar" title={bar.label}><span>{bar.text ?? `${bar.value}%`}</span><ProgressBar value={bar.value} label={bar.label} /></div>}
      {tag && <StateTag>{tag}</StateTag>}
      {children}
    </li>
  )
}
