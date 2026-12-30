// MHU-030 y MHU-031 · Estudiante: áreas, clases del periodo y avance propio
import { ContextBar, Icon } from '../ui'
import { AREAS, TEACHERS, type Course } from '../data'
import { go } from '../router'
import { label, progress, units, useStore } from '../store'
import { AreaCard, ChangeNotice, Crumbs, LinkButton, PeriodTabs, usePeriod } from '../components'
import { Lesson, LessonsHead, Metric, Presentation, kidLesson } from './Interior'

export function Areas() {
  return (
    <>
      <Crumbs items={[['Clases']]} />
      <ContextBar title="Hola, Valentina" description="Elige un área para ver tus clases." />
      <div className="groups">{AREAS.map((a) => <AreaCard key={a.id} a={a} href={a.course && `/estudiante/clases/${a.course}`} />)}</div>
    </>
  )
}

export function Area({ c }: { c: Course }) {
  const s = useStore()
  const { list, p, set } = usePeriod(c.id)
  const pr = progress(s, c.id, p)
  return (
    <div className="hub">
      <Crumbs items={[['Clases', '/estudiante/clases'], [c.area]]} />
      <ContextBar title={c.area} onBack={() => go('/estudiante/clases')} actions={<LinkButton size="medium" icon="folder" href={`/estudiante/clases/${c.id}/recursos`}>Recursos adicionales</LinkButton>} />
      <div className="between"><PeriodTabs list={list} value={p.i} onChange={set} /><span className="t-title-md title">Prof. {TEACHERS[c.id]}</span></div>
      <ChangeNotice role="estudiante" id={c.id} kept="Lo que ya hiciste se conserva." />
      <div className="grid-2 metrics">
        <Metric title="Tu avance" bar={{ value: pr.pct, label: 'Tu avance en el periodo' }} note={pr.open ? `Llevas ${pr.done} de ${pr.open} ${pr.open === 1 ? 'clase' : 'clases'}. Completas una clase cuando ves todas sus páginas y terminas sus actividades.` : 'Aún no hay clases abiertas en este periodo.'} />
        <Metric title="Clases abiertas" big={`${pr.open} de ${p.count}`} note="Tu docente abre cada clase cuando la van a trabajar." />
      </div>
      <Presentation c={c} p={p} />
      <LessonsHead title="Tus clases">{p.count} {p.count === 1 ? 'clase' : 'clases'} · {pr.open} {pr.open === 1 ? 'abierta' : 'abiertas'}. Podrás entrar a las cerradas cuando tu docente las abra.</LessonsHead>
      <ul className="lessons lessons--kid">{units(c, p).flatMap((u) => u.items).map((k) => {
        const num = label(s, c.id, k.n), x = kidLesson(s, c, k.n), to = `/estudiante/clases/${c.id}/clase/${k.n}`
        const next = Array.from({ length: k.pages }, (_, i) => i + 1).find((i) => !x.seen.includes(i)) ?? k.pages
        const verb = x.seen.length ? 'Continuar' : 'Empezar'
        return (
          <Lesson key={k.n} num={num} title={k.title} href={x.on ? (x.done ? to : `${to}/${next}`) : undefined} {...x.row}>
            {!x.on ? <Icon name="lock" size={20} /> : x.done ? <LinkButton href={to} label={`Repasar la clase ${num}`}>Repasar</LinkButton>
              : <LinkButton variant="fill" href={`${to}/${next}`} label={`${verb} la clase ${num}`}>{verb}</LinkButton>}
          </Lesson>
        )
      })}</ul>
    </div>
  )
}
