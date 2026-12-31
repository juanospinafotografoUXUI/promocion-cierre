// MHU-028 · Coordinador y Rector: consulta de clases por área, grado y periodo
import { ContextBar, Icon, Select, StatusTag } from '../ui'
import { COURSES, type Course, type Role } from '../data'
import { go, useRoute } from '../router'
import { fmtShort, label, periods, units, useStore } from '../store'
import { Competence, Crumbs, DistributionInfo, Empty, GroupCard, LinkButton, PeriodTabs, usePeriod } from '../components'
import { Lesson, LessonsHead, Metric, Presentation } from './Interior'

const ReadOnly = () => <StatusTag grey>Solo consulta</StatusTag>

export function Clases({ role }: { role: Role }) {
  const s = useStore()
  const { q, path } = useRoute()
  const area = q.get('area') ?? '', grado = q.get('grado') ?? ''
  const filter = (k: string, v: string) => { const n = new URLSearchParams(q); if (v) n.set(k, v); else n.delete(k); go(`${path}?${n}`, true) }
  const list = COURSES.filter((c) => (!area || c.area === area) && (!grado || c.grade === grado))
  return (
    <>
      <Crumbs items={[['Clases']]} />
      <ContextBar title="Clases" description="Clases publicadas para los grados de tu institución, por área y periodo." actions={role === 'rector' && <ReadOnly />} />
      <div className="filters">
        <Select label="Área o asignatura" value={area} onChange={(e) => filter('area', e.target.value)} options={[{ value: '', label: 'Todas' }, ...['Ciencias Naturales', 'Lenguaje', 'Matemáticas'].map((x) => ({ value: x, label: x }))]} />
        <Select label="Grado" value={grado} onChange={(e) => filter('grado', e.target.value)} options={[{ value: '', label: 'Todos' }, { value: '4°', label: '4°' }, { value: '5°', label: '5°' }]} />
      </div>
      <div className="groups">{list.map((c) => {
        const to = `/${role}/clases/${c.id}`, ps = periods(s, c.id), mod = s.ends[c.id] && s.mod[c.id]
        return (
          <GroupCard key={c.id} title={c.area} href={to} badge={c.grade} who="40 clases publicadas"
            foot={mod ? <><Icon name="history" size={18} /><span>Última modificación: <b>{mod.who}, {fmtShort(mod.at)}</b></span></>
              : <><Icon name="low_priority" size={18} /><span>Distribución: <b>como llega del ensamblaje</b></span></>}
            menuLabel={`Más opciones de ${c.area} ${c.grade}`} menu={role === 'coordinador' ? [{ label: 'Distribuir clases', onClick: () => go(`${to}/distribuir`) }] : undefined}>
            <div className="group__periods">{ps.map((p) => (
              <a key={p.i} href={`#${to}?p=${p.i + 1}`} style={{ flexGrow: p.count }} title={units(c, p).map((u) => u.unit.title).join(' · ')}><b>{p.name}</b><i /><span>{p.count} {p.count === 1 ? 'clase' : 'clases'}</span></a>
            ))}</div>
          </GroupCard>
        )
      })}</div>
      {!list.length && <Empty icon="search_off" title="No hay clases publicadas para el área y el grado que elegiste." />}
    </>
  )
}

export function AreaGrado({ role, c }: { role: Role; c: Course }) {
  const s = useStore()
  const { list, p, set } = usePeriod(c.id)
  return (
    <div className="hub">
      <Crumbs items={[['Clases', `/${role}/clases`], [`${c.area} ${c.grade}`]]} />
      <ContextBar title={`${c.area} ${c.grade}`} onBack={() => go(`/${role}/clases`)}
        actions={role === 'rector' ? <ReadOnly /> : <LinkButton size="medium" icon="low_priority" href={`/coordinador/clases/${c.id}/distribuir`}>Distribuir clases</LinkButton>} />
      <div className="between"><PeriodTabs list={list} value={p.i} onChange={set} /><Competence c={c} p={p} /></div>
      <DistributionInfo id={c.id} role={role} />
      <div className="grid-2 metrics">
        <Metric title="Clases del periodo" big={`${p.count} de 40`} note="El área tiene 40 clases publicadas para este grado." />
        <Metric title="Periodos académicos" big={String(list.length)} note={s.ends[c.id] ? 'Distribuidos por la institución.' : 'Como llegan del ensamblaje.'} />
      </div>
      <Presentation c={c} p={p} />
      <LessonsHead>{p.count} {p.count === 1 ? 'clase' : 'clases'}. Cada docente decide cuándo abrirlas para su grupo.</LessonsHead>
      <ul className="lessons lessons--view">{units(c, p).flatMap((u) => u.items).map((k) => (
        <Lesson key={k.n} num={label(s, c.id, k.n)} title={k.title} href={`/${role}/clases/${c.id}/clase/${k.n}`} sub={`${k.pages} páginas`}><Icon name="chevron_right" /></Lesson>
      ))}</ul>
    </div>
  )
}
