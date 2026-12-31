// MHU-030 y MHU-031 · Docente: clases, actividades evaluativas y avance del grupo por periodo académico
import { useState } from 'react'
import { Avatar, Button, Chip, ContextBar, Icon, Message, Modal, Pagination, StatusTag, Switch, TextField } from '../ui'
import { ACTIVITIES, GROUP, KIND, STUDENTS, clase, course, type Activity } from '../data'
import { go, useRoute } from '../router'
import { activitiesOf, completedBy, fmtDay, fmtShort, groupProgress, inPeriod, key, label, notify, pct, periods, schedule, setDate, setOpen, status, studentDone, units, useStore, weights, type Period, type Schedule, type Status } from '../store'
import { Lesson, LessonsHead, Metric, Presentation } from './Interior'
import { ChangeNotice, Competence, Crumbs, Empty, GroupCard, LinkButton, MoreMenu, NextClass, OutOfScope, PeriodTabs, Progress, usePeriod } from '../components'

const c = course(GROUP.course)!
const BASE = `/docente/clases/${c.id}`
const TABS = [
  { id: 'clases', label: 'Clases' }, { id: 'evaluativas', label: 'Actividades evaluativas' }, { id: 'interactivas', label: 'Actividades interactivas' },
  { id: 'avance', label: 'Avance del grupo' }, { id: 'recursos', label: 'Recursos adicionales' }, { id: 'notas', label: 'Notas del periodo' },
]

export function Grupos() {
  const s = useStore()
  const p = periods(s, c.id)[0]! // el 11 de febrero está en curso el primer periodo
  const outside = () => notify('Esta opción no hace parte de este prototipo.')
  return (
    <>
      <Crumbs items={[['Clases']]} />
      <ContextBar title="Clases" description="Los grupos a los que les das clase." />
      <div className="groups">
        <GroupCard title={c.area} href={BASE} badge={`${c.grade} ${GROUP.name.slice(-1)}`} who={`${GROUP.size} estudiantes asignados`} label={p.name} value={groupProgress(s, p)} barLabel={`Avance del grupo en ${p.name}`}
          foot={<NextClass id={c.id} />} menuLabel={`Más opciones de ${c.area} ${GROUP.name}`} menu={[{ label: 'Cambiar Plan Institucional', onClick: outside }, { label: 'Quitar', onClick: outside }]} />
      </div>
    </>
  )
}

/** Interior del grupo. Figma: Kanoa Lab - Docente, Contenido del curso (5844:80733 y 7638:148320).
 *  Las demás vistas se abren desde aquí: encabezado, card de avances y menú de cada clase. */
export function Grupo({ tab }: { tab: string }) {
  const { list, p, set } = usePeriod(c.id)
  const { q } = useRoute()
  const s = useStore()
  const current = TABS.find((t) => t.id === tab)!
  const home = tab === 'clases', name = `${c.area} ${GROUP.name}`, back = `${BASE}?p=${p.i + 1}`
  const k = Number(q.get('clase')), only = tab === 'evaluativas' && k >= p.from && k <= p.to ? k : undefined
  const tabs = <PeriodTabs list={list} value={p.i} onChange={set} />
  return (
    <div className="hub">
      <Crumbs items={home ? [['Clases', '/docente/clases'], [name]] : [['Clases', '/docente/clases'], [name, back], ...(only ? [[`${p.name}: ${clase(c, only).title}`, back] as [string, string]] : []), [current.label]]} />
      <ContextBar title={home ? name : current.label} onBack={() => go(home ? '/docente/clases' : back)}
        actions={home ? <><LinkButton variant="text" size="medium" icon="assignment" href={`${BASE}/notas?p=${p.i + 1}`}>Notas del periodo</LinkButton><LinkButton size="medium" icon="folder" href={`${BASE}/recursos?p=${p.i + 1}`}>Recursos adicionales</LinkButton></>
          : only && <LinkButton variant="text" href={`${BASE}/evaluativas?p=${p.i + 1}`}>Ver todas las del periodo</LinkButton>} />
      {home && <Contenido key={p.from} p={p} periods={tabs} />}
      {tab === 'evaluativas' && <Evaluativas p={p} only={only} periods={only ? <span className="t-title-md title">Clase {label(s, c.id, only)} · {clase(c, only).title}</span> : tabs} />}
      {tab === 'avance' && <Avance key={p.from} p={p} periods={tabs} />}
      {!['clases', 'evaluativas', 'avance'].includes(tab) && <OutOfScope what={current.label} />}
    </div>
  )
}
type TabProps = { p: Period; periods: React.ReactNode }

function Contenido({ p, periods: tabs }: TabProps) {
  const s = useStore()
  const [dating, setDating] = useState<number | null>(null)
  const open = inPeriod(s.open[c.id], p)
  const items = units(c, p).flatMap((u) => u.items), closed = items.map((k) => k.n).filter((n) => !open.includes(n))
  const value = groupProgress(s, p)
  const toggle = (k: number, on: boolean) => { setOpen(c.id, [k], on); notify(`Clase ${label(s, c.id, k)} ${on ? 'abierta' : 'cerrada'}.`) }
  const openAll = () => { setOpen(c.id, closed, true); notify(`${closed.length} ${closed.length === 1 ? 'clase abierta' : 'clases abiertas'}.`, { action: 'Deshacer', onAction: () => setOpen(c.id, closed, false) }) }
  const outside = () => notify('Esta opción no hace parte de este prototipo.')
  return (
    <>
      <div className="between">{tabs}<Competence c={c} p={p} /></div>
      <ChangeNotice role="docente" id={c.id} kept="Lo que ya registraste se conserva." />
      {s.ends[c.id] && <Message>Tu institución distribuyó las clases en sus {periods(s, c.id).length} periodos académicos. Tú decides cuándo abrir cada una.</Message>}
      <div className="grid-2 metrics">
        <Metric title="Avances del grupo" href={`${BASE}/avance?p=${p.i + 1}`} bar={{ value, label: `Avance del grupo en ${p.name}` }} note={`Promedio de ${GROUP.size} estudiantes en el ${p.name.toLowerCase()}`} />
        <Metric title="Clases abiertas" big={`${open.length} de ${p.count}`} note="Los indicadores se calculan sobre las clases abiertas. Las cerradas no se cuentan." />
      </div>
      <Presentation c={c} p={p} />
      <LessonsHead action={<Button variant="text" disabled={!closed.length} onClick={openAll}>Abrir todas las clases</Button>}>
        {p.count} {p.count === 1 ? 'clase' : 'clases'} · {open.length} {open.length === 1 ? 'abierta' : 'abiertas'} para tu grupo. Ábrelas cuando las vayan a trabajar, en el orden que quieras.</LessonsHead>
      <ul className="lessons">{items.map((k) => {
        const on = open.includes(k.n), num = label(s, c.id, k.n), d = s.dates[key(c.id, k.n)], done = completedBy(s, k.n), v = pct(done, GROUP.size)
        const off = activitiesOf(c.id, k.n).filter((a) => status(s, a) === 'sin').length
        return (
          <Lesson key={k.n} num={num} title={k.title} href={`${BASE}/clase/${k.n}`} sub={d ? [fmtDay(d.at), d.room].filter(Boolean).join(' · ') : 'Sin próxima clase programada'}
            bar={{ value: v, label: `Clase ${num}: ${done} de ${GROUP.size} estudiantes la completaron` }} tag={on ? 'Abierta' : 'Cerrada'}>
            <Switch label="" aria-label={`Clase ${num} abierta`} checked={on} onChange={() => toggle(k.n, !on)} />
            <MoreMenu label={`Más opciones de la clase ${num}`} items={[
              { icon: 'calendar_month', label: 'Programar fecha y hora', onClick: () => setDating(k.n) },
              { icon: 'check_box', label: 'Registrar asistencia', onClick: outside },
              { icon: 'menu_book', label: 'Diario de campo', onClick: outside },
              { icon: 'assignment_turned_in', label: `Actividades evaluativas${off ? ` (${off} sin habilitar)` : ''}`, onClick: () => go(`${BASE}/evaluativas?p=${p.i + 1}&clase=${k.n}`) },
              { icon: 'touch_app', label: 'Actividades interactivas', onClick: () => go(`${BASE}/interactivas?p=${p.i + 1}`) },
            ]} />
          </Lesson>
        )
      })}</ul>
      {dating !== null && <DateModal n={dating} onClose={() => setDating(null)} />}
    </>
  )
}

function DateModal({ n, onClose }: { n: number; onClose: () => void }) {
  const s = useStore()
  const d = s.dates[key(c.id, n)]
  const [at, setAt] = useState(d?.at ?? '2026-02-17T07:00')
  const [room, setRoom] = useState(d?.room ?? 'Aula 204')
  return (
    <Modal open small title={`Fecha de la clase ${label(s, c.id, n)}`} onClose={onClose}
      footer={<>{d && <Button variant="text" tone="error" onClick={() => { setDate(c.id, n, null); onClose() }}>Quitar fecha</Button>}<Button variant="text" onClick={onClose}>Cancelar</Button>
        <Button disabled={!at} onClick={() => { setDate(c.id, n, { at, room: room.trim() }); notify('Fecha guardada.'); onClose() }}>Guardar</Button></>}>
      <div className="stack"><p>{clase(c, n).title}</p><TextField type="datetime-local" label="Fecha y hora" required value={at} onChange={(e) => setAt(e.target.value)} /><TextField label="Lugar" value={room} onChange={(e) => setRoom(e.target.value)} /></div>
    </Modal>
  )
}

const STATUS: Record<Status, { label: string; many: string; tag: { type?: 'success' | 'draft'; grey?: boolean } }> = {
  sin: { label: 'Sin habilitar', many: 'Sin habilitar', tag: { type: 'draft' } },
  programada: { label: 'Programada', many: 'Programadas', tag: {} },
  activa: { label: 'Activa', many: 'Activas', tag: { type: 'success' } },
  finalizada: { label: 'Finalizada', many: 'Finalizadas', tag: { grey: true } },
}

function Evaluativas({ p, periods, only }: TabProps & { only?: number }) {
  const s = useStore()
  const [f, setF] = useState<Status | null>(null)
  const [edit, setEdit] = useState<Activity | null>(null)
  const [grade, setGrade] = useState<Activity | null>(null)
  const all = ACTIVITIES.filter((a) => a.course === c.id && (only ? a.n === only : a.n >= p.from && a.n <= p.to))
  const count = (x: Status) => all.filter((a) => status(s, a) === x).length
  const shown = all.filter((a) => !f || status(s, a) === f)
  const w = weights(s, c.id, p)
  return (
    <>
      <div className="between">{periods}
        <div className="row" role="group" aria-label="Filtrar por estado">
          <Chip active={!f} onClick={() => setF(null)}>{`Todas (${all.length})`}</Chip>
          {(Object.keys(STATUS) as Status[]).filter((x) => x !== 'programada' || count(x)).map((x) => <Chip key={x} active={f === x} onClick={() => setF(x)}>{`${STATUS[x].many} (${count(x)})`}</Chip>)}
        </div>
      </div>
      {!all.length ? <Empty icon="assignment" title={only ? 'Esta clase no tiene actividades evaluativas.' : 'Las clases de este periodo no tienen actividades evaluativas.'} /> : <>
        <Message>Todas llegan sin habilitar. Programa cada una con su vigencia, su peso y, en los cuestionarios, el número de intentos. El límite de tiempo de cada intento lo define el Ensamblador.</Message>
        <section className="box box--tight">
          <div className="between"><span className="t-label-lg variant">Peso usado · {p.name}</span><span className="t-title-sm title">{w.total} % de 100 %</span></div>
          <Progress value={w.total} label="Peso usado del periodo" />
          <div className="row t-body-sm"><span>{w.evaluative} % en actividades evaluativas</span><span>{w.interactive} % en componentes interactivos</span><span className="muted">Queda {100 - w.total} % por asignar.</span></div>
        </section>
        {[...new Set(shown.map((a) => a.n))].map((n) => {
          const on = !!s.open[c.id]?.includes(n)
          return (
            <section className="box" key={n}>
              <div className="row"><span className="num num--big">{label(s, c.id, n)}</span><h2 className="t-title-lg">{clase(c, n).title}</h2><StatusTag type={on ? 'success' : 'draft'}>{on ? 'Abierta' : 'Cerrada'}</StatusTag>{!on && <span className="muted t-body-sm">Puedes programarlas aunque la clase esté cerrada.</span>}</div>
              <div className="tbl-box"><table className="tbl tbl--acts">
                <thead><tr><th>Actividad</th><th>Estado</th><th>Vigencia</th><th className="r">Intentos</th><th className="r">Peso</th><th><span className="sr">Acciones</span></th></tr></thead>
                <tbody>{shown.filter((a) => a.n === n).map((a) => {
                  const x = s.sched[a.id], st = status(s, a)
                  return (
                    <tr key={a.id}>
                      <td><span className="t-label-md variant">{KIND[a.kind]} · página {clase(c, n).pages}</span><br /><span className="t-title-sm title">{a.title}</span></td>
                      <td><StatusTag {...STATUS[st].tag}>{STATUS[st].label}</StatusTag></td>
                      <td className="t-body-sm nowrap">{x ? <>{fmtShort(x.from)}<br />a {fmtShort(x.to)}</> : '—'}</td>
                      <td className="r">{x?.attempts ?? '—'}</td><td className="r nowrap">{x ? `${x.weight} %` : '—'}</td>
                      <td><div className="row row--end">{x
                        ? <><Button variant="outline" size="small" icon="workspace_premium" aria-label={`Calificar ${a.title}`} onClick={() => setGrade(a)}>Calificar</Button>
                          <MoreMenu label={`Más opciones de ${a.title}`} items={[{ icon: 'edit_calendar', label: 'Editar programación', onClick: () => setEdit(a) }, { icon: 'event_busy', label: 'Deshabilitar', danger: true, onClick: () => { schedule(a.id, null); notify(`«${a.title}» quedó sin habilitar.`, { action: 'Deshacer', onAction: () => schedule(a.id, x) }) } }]} /></>
                        : <Button size="small" icon="calendar_today" aria-label={`Programar ${a.title}`} onClick={() => setEdit(a)}>Programar</Button>}</div></td>
                    </tr>
                  )
                })}</tbody>
              </table></div>
            </section>
          )
        })}
        {!shown.length && <Empty icon="filter_alt_off" title="No hay actividades en este estado." />}
        {!only && <p className="muted t-body-sm">Las demás clases del periodo no tienen actividades evaluativas.</p>}
      </>}
      {edit && <ScheduleModal a={edit} p={p} onClose={() => setEdit(null)} />}
      {grade && <Entregas a={grade} onClose={() => setGrade(null)} />}
    </>
  )
}

function ScheduleModal({ a, p, onClose }: { a: Activity; p: Period; onClose: () => void }) {
  const s = useStore()
  const prev = s.sched[a.id]
  const rest = 100 - weights(s, c.id, p, a.id).total
  const [from, setFrom] = useState(prev?.from ?? '2026-02-11T00:00')
  const [to, setTo] = useState(prev?.to ?? '2026-02-20T23:59')
  const [weight, setWeight] = useState(String(prev?.weight ?? Math.min(5, rest)))
  const [attempts, setAttempts] = useState(String(prev?.attempts ?? 1))
  const w = Number(weight), t = Number(attempts)
  const errDate = from && to && to <= from ? 'Debe ser posterior al inicio.' : undefined
  const errW = !Number.isInteger(w) || w < 1 || w > rest ? (rest < 1 ? 'No queda peso por asignar en el periodo.' : `Escribe un número entre 1 y ${rest}.`) : undefined
  const errT = a.kind === 'quiz' && (!Number.isInteger(t) || t < 1 || t > 10) ? 'Escribe un número entre 1 y 10.' : undefined
  const save = () => {
    const x: Schedule = { from, to, weight: w, ...(a.kind === 'quiz' && { attempts: t }) }
    schedule(a.id, x); notify(`«${a.title}» quedó programada.`); onClose()
  }
  return (
    <Modal open title={prev ? 'Editar programación' : 'Programar actividad'} onClose={onClose} footer={<><Button variant="text" onClick={onClose}>Cancelar</Button><Button disabled={!from || !to || !!(errDate || errW || errT)} onClick={save}>Guardar</Button></>}>
      <div className="stack"><p><b>{a.title}</b> · {KIND[a.kind]}</p>
        <div className="grid-2"><TextField type="datetime-local" label="Inicio" required value={from} onChange={(e) => setFrom(e.target.value)} /><TextField type="datetime-local" label="Fin" required value={to} error={errDate} onChange={(e) => setTo(e.target.value)} /></div>
        <div className="grid-2"><TextField type="number" min={1} max={rest} label="Peso (%)" required value={weight} error={errW} help={`Queda ${rest} % por asignar en el periodo.`} onChange={(e) => setWeight(e.target.value)} />
          {a.kind === 'quiz' && <TextField type="number" min={1} max={10} label="Intentos" required value={attempts} error={errT} onChange={(e) => setAttempts(e.target.value)} />}</div>
      </div>
    </Modal>
  )
}

function Entregas({ a, onClose }: { a: Activity; onClose: () => void }) {
  const s = useStore()
  const x = s.sent[a.id]
  return (
    <Modal open title={a.title} onClose={onClose} footer={<Button onClick={onClose}>Cerrar</Button>}>
      <div className="stack">
        <div className="item"><Avatar name="Valentina Acosta" size={32} /><div className="grow"><p className="t-title-sm title">Acosta Ríos, Valentina</p><p className="muted t-body-sm">{x ? `${x.file ?? `${x.score} de ${a.quiz!.length} respuestas correctas`} · ${fmtShort(x.at)}` : 'Aún no la entrega'}</p></div><StatusTag type={x ? 'success' : 'draft'}>{x ? 'Entregada' : 'Pendiente'}</StatusTag></div>
        <p className="muted">Aquí ves lo que entrega la estudiante de este prototipo. La pantalla para calificar no estaba en las maquetas.</p>
      </div>
    </Modal>
  )
}

function Avance({ p, periods }: TabProps) {
  const s = useStore()
  const [page, setPage] = useState(1)
  const open = inPeriod(s.open[c.id], p)
  const rows = STUDENTS.map((x) => ({ x, done: open.filter((n) => studentDone(s, x).includes(n)).length, att: open.filter((n) => x.att.includes(n)).length }))
  const sum = (k: 'done' | 'att') => rows.reduce((t, r) => t + r[k], 0)
  const total = open.length * rows.length
  const per = 8
  return (
    <>
      <div className="between">{periods}<StatusTag grey>El avance no es una nota.</StatusTag></div>
      <div className="grid-3">
        <div className="box box--tight"><h2 className="t-label-lg variant">Avance del grupo</h2><span className="t-headline-md title">{total ? `${pct(sum('done'), total)} %` : '—'}</span><p className="muted t-body-sm">Promedio del avance de los estudiantes del grupo en este periodo.</p></div>
        <div className="box box--tight"><h2 className="t-label-lg variant">Clases abiertas</h2><span className="t-headline-md title">{open.length} de {p.count}</span><p className="muted t-body-sm">Las clases cerradas no se cuentan en ningún indicador.</p></div>
        <div className="box box--tight"><h2 className="t-label-lg variant">Asistencia promedio</h2><span className="t-headline-md title">{total ? `${pct(sum('att'), total)} %` : '—'}</span><p className="muted t-body-sm">Clases en las que el estudiante fue registrado como asistente ÷ clases abiertas del periodo.</p></div>
      </div>
      {!open.length ? <Empty icon="lock" title="Aún no hay avance en este periodo">Aparece cuando abres la primera clase.</Empty> : <>
        <div className="tbl-box"><table className="tbl">
          <thead><tr><th>Estudiante</th><th>Avance</th><th>Clases completadas</th><th className="r">Asistencia</th></tr></thead>
          <tbody>{rows.slice((page - 1) * per, page * per).map(({ x, done, att }) => (
            <tr key={x.name}><td><span className="row row--fix"><Avatar name={x.name.split(', ').reverse().join(' ')} size={32} /><span className="t-title-sm title">{x.name}</span></span></td>
              <td className="wide"><Progress value={pct(done, open.length)} label={`Avance de ${x.name}`} /></td><td>{done} de {open.length}</td><td className="r">{pct(att, open.length)} %</td></tr>
          ))}</tbody>
        </table></div>
        <div className="between"><span className="muted t-body-sm">{(page - 1) * per + 1} a {Math.min(page * per, rows.length)} de {rows.length} estudiantes</span><Pagination page={page} pages={Math.ceil(rows.length / per)} onChange={setPage} /></div>
      </>}
      <p className="muted t-body-sm">Avance del estudiante: clases completadas ÷ clases abiertas del periodo. Una clase cuenta como completada cuando el estudiante recorrió todas sus páginas y completó todas sus actividades evaluativas e interactivas. Las clases cerradas no se cuentan. El avance no es una nota.</p>
    </>
  )
}
