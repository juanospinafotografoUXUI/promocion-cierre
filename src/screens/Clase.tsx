// MHU-028 y MHU-030 · Contenido de una clase, para todos los roles que la pueden ver
import { useEffect, useState } from 'react'
import { Button, ContextBar, Icon, IconButton, Message, Modal, Radio, StatusTag } from '../ui'
import { GROUP, KIND, clase, type Activity, type Course, type Role } from '../data'
import { go } from '../router'
import { activitiesOf, fmtShort, key, label, notify, periodOf, see, send, status, useStore } from '../store'
import { Crumbs, Empty, LinkButton } from '../components'

export function VerClase({ role, c, n, page }: { role: Role; c: Course; n: number; page: number }) {
  const s = useStore()
  const k = clase(c, n)
  const p = periodOf(s, c.id, n)
  const kid = role === 'estudiante'
  const isOpen = !!s.open[c.id]?.includes(n)
  const allowed = !kid || isOpen
  const base = `/${role}/clases/${c.id}`, here = `${base}/clase/${n}`, back = `${base}?p=${p.i + 1}`
  const num = label(s, c.id, n)
  const done = !!s.done[c.id]?.includes(n)
  useEffect(() => { if (kid && allowed) see(c.id, n, page) }, [kid, allowed, c.id, n, page])
  const area = kid ? c.area : `${c.area} ${role === 'docente' ? GROUP.name : c.grade}`
  const crumbs = <Crumbs items={[['Clases', `/${role}/clases`], [area, base], [p.name, back], [k.title]]} />

  if (!allowed) return <>{crumbs}<ContextBar title={`${num} · ${k.title}`} onBack={() => go(back)} /><Empty icon="lock" title="Tu docente aún no ha abierto esta clase">Podrás entrar cuando la abra.</Empty></>

  const last = page === k.pages
  const acts = activitiesOf(c.id, n)
  const pending = acts.filter((a) => status(s, a) === 'activa' && !s.sent[a.id]).length
  const seen = (i: number) => (kid ? done || !!s.seen[key(c.id, n)]?.includes(i) : i < page)
  return (
    <>
      {crumbs}
      <ContextBar title={`${num} · ${k.title}`} onBack={() => go(back)} description={`${area} · ${p.name}`}
        actions={kid ? done && <StatusTag type="success">Completada</StatusTag> : role === 'docente' ? <StatusTag type={isOpen ? 'success' : 'draft'}>{isOpen ? 'Abierta' : 'Cerrada'}</StatusTag> : <StatusTag grey>Solo consulta</StatusTag>} />
      {!kid && <Message>{role === 'docente' ? 'Ves la clase como la ven tus estudiantes.' : 'Ves la clase como la ven los docentes y los estudiantes.'} Nada de lo que hagas aquí queda registrado.</Message>}
      <h2 className="t-title-lg">Página {page} de {k.pages}</h2>
      <section className="box page">{last && acts.length ? <Activities acts={acts} kid={kid} /> : <Contents c={c} n={n} page={page} />}</section>
      {kid && last && (done
        ? <Message type="success" title="¡Completaste esta clase!">Tu avance ya cuenta esta clase.</Message>
        : <Message type="prevent">{pending ? `Te ${pending === 1 ? 'falta 1 actividad' : `faltan ${pending} actividades`} para completar la clase.` : 'Te faltan páginas por ver para completar la clase.'}</Message>)}
      <nav className="pager" aria-label="Páginas de la clase">
        <Button variant="outline" icon="chevron_left" disabled={page === 1} onClick={() => go(`${here}/${page - 1}`)}>Anterior</Button>
        <div className="row">{Array.from({ length: k.pages }, (_, i) => i + 1).map((i) => (
          <a key={i} className={`pnum${seen(i) ? ' pnum--seen' : ''}`} href={`#${here}/${i}`} aria-label={`Página ${i}${kid && seen(i) ? ', vista' : ''}`} aria-current={i === page ? 'page' : undefined}>{i}</a>
        ))}</div>
        {last ? <LinkButton variant="fill" size="medium" href={back}>Volver a las clases</LinkButton> : <Button iconEnd="chevron_right" onClick={() => go(`${here}/${page + 1}`)}>Siguiente</Button>}
      </nav>
    </>
  )
}

/* La página 2 de «Partes de la célula» trae el contenido de la maqueta; las demás usan una plantilla de muestra. */
function Contents({ c, n, page }: { c: Course; n: number; page: number }) {
  const k = clase(c, n)
  if (c.id === 'naturales-5' && n === 2 && page === 2) return (
    <>
      <h3 className="t-headline-lg">La célula: la unidad de la vida</h3>
      <p className="read">Todos los seres vivos están formados por células. Algunas son tan pequeñas que solo las vemos con un microscopio. En esta página vas a descubrir de qué está hecha una célula y por qué es tan importante.</p>
      <Picture text="Partes fundamentales de la célula" />
      <Doc title="Guía de observación.pdf" meta="PDF · se abre en una ventana sobre la página" />
      <Doc title="Tabla de organelos.xlsx" meta="Excel · se abre con el visor de Office" />
      <Audio title="Cuento: el viaje de Cito" secs={222} />
      <Video title="La célula en el microscopio" secs={250} />
    </>
  )
  const kind = (page + n) % 3
  return (
    <>
      <h3 className="t-headline-lg">{page === 1 ? k.title : `${k.title}: parte ${page}`}</h3>
      <p className="read">{page === 1 ? c.units[k.unit]!.q : 'Texto de muestra.'} Aquí va el contenido que publica el Ensamblador para esta página.</p>
      {kind === 0 && <><Picture text={k.title} /><Doc title={`Guía ${page}.pdf`} meta="PDF · se abre en una ventana sobre la página" /></>}
      {kind === 1 && <Video title={k.title} secs={180} />}
      {kind === 2 && <><Picture text={k.title} /><Audio title={k.title} secs={95} /></>}
    </>
  )
}
const Picture = ({ text }: { text: string }) => <div className="media media--big"><Icon name="image" size={48} />Imagen · {text}</div>

function Doc({ title, meta }: { title: string; meta: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="res"><span className="tile tile--indigo"><Icon name="description" /></span>
      <div className="grow"><StatusTag grey>Documento</StatusTag><p className="t-title-md title">{title}</p><p className="muted t-body-sm">{meta}</p></div>
      <Button variant="text" size="small" icon="download" onClick={() => notify('En el prototipo no hay un archivo para descargar.')}>Descargar</Button>
      <Button variant="outline" size="small" onClick={() => setOpen(true)}>Ver documento</Button>
      <Modal open={open} wide title={title} onClose={() => setOpen(false)}><div className="media media--big"><Icon name="description" size={48} />Vista previa del documento</div></Modal>
    </div>
  )
}
const mmss = (x: number) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`
export function Player({ title, secs }: { title: string; secs: number }) {
  const [on, setOn] = useState(false)
  const [t, setT] = useState(0)
  useEffect(() => { if (!on) return; const i = setInterval(() => setT((x) => Math.min(secs, x + 1)), 1000); return () => clearInterval(i) }, [on, secs])
  useEffect(() => { if (t === secs) setOn(false) }, [t, secs])
  return (
    <div className="player">
      <IconButton primary icon={on ? 'pause' : 'play_arrow'} label={`${on ? 'Pausar' : 'Reproducir'}: ${title}`} onClick={() => { if (t === secs) setT(0); setOn(!on) }} />
      <span className="t-body-sm">{mmss(t)}</span><div className="player__bar"><span style={{ width: `${(t / secs) * 100}%` }} /></div><span className="t-body-sm">{mmss(secs)}</span>
    </div>
  )
}
const Audio = ({ title, secs }: { title: string; secs: number }) => <div className="res"><span className="tile tile--orange"><Icon name="music_note" /></span><div className="grow stack--sm"><StatusTag grey>Audio</StatusTag><p className="t-title-md title">{title}</p><Player title={title} secs={secs} /></div></div>
const Video = ({ title, secs }: { title: string; secs: number }) => <div className="res"><span className="tile tile--red"><Icon name="videocam" /></span><div className="grow stack--sm"><StatusTag grey>Video</StatusTag><p className="t-title-md title">{title}</p><div className="media media--dark"><Icon name="smart_display" size={48} /></div><Player title={title} secs={secs} /></div></div>

function Activities({ acts, kid }: { acts: Activity[]; kid: boolean }) {
  const s = useStore()
  const [open, setOpen] = useState<Activity | null>(null)
  return (
    <>
      <h3 className="t-headline-lg">Actividades de la clase</h3>
      {acts.map((a) => {
        const st = status(s, a), x = s.sched[a.id], sent = kid ? s.sent[a.id] : undefined
        const left = a.kind === 'quiz' ? (x?.attempts ?? 1) - (sent?.tries ?? 0) : 1
        return (
          <div className="res" key={a.id}><span className="tile tile--teal"><Icon name={a.kind === 'quiz' ? 'quiz' : 'upload_file'} /></span>
            <div className="grow"><span className="t-label-md variant">{KIND[a.kind]}</span><p className="t-title-md title">{a.title}</p>
              <p className="muted t-body-sm">
                {st === 'sin' ? (kid ? 'Tu docente aún no la ha habilitado.' : 'Sin habilitar') : st === 'programada' ? `Se habilita el ${fmtShort(x!.from)}` : st === 'finalizada' ? `Finalizó el ${fmtShort(x!.to)}` : `Disponible hasta el ${fmtShort(x!.to)}`}
                {sent && ` · ${sent.file ? `Entregaste ${sent.file}` : `Tu mejor resultado: ${sent.score} de ${a.quiz!.length}`}`}
                {kid && st === 'activa' && a.kind === 'quiz' && ` · ${left === 1 ? 'Te queda 1 intento' : `Te quedan ${Math.max(0, left)} intentos`}`}
              </p></div>
            {sent && <StatusTag type="success">Terminada</StatusTag>}
            {kid && st === 'activa' && left > 0 && <Button variant={sent ? 'outline' : 'fill'} size="small" onClick={() => setOpen(a)}>{a.kind === 'quiz' ? (sent ? 'Intentar otra vez' : 'Responder') : sent ? 'Cambiar archivo' : 'Subir archivo'}</Button>}
          </div>
        )
      })}
      {open && <Solve key={open.id} a={open} onClose={() => setOpen(null)} />}
    </>
  )
}

function Solve({ a, onClose }: { a: Activity; onClose: () => void }) {
  const [ans, setAns] = useState<Record<number, number>>({})
  const [file, setFile] = useState('')
  const quiz = a.quiz
  const ready = quiz ? Object.keys(ans).length === quiz.length : !!file
  const submit = () => {
    if (quiz) { const score = quiz.filter((q, i) => ans[i] === q.ok).length; send(a, { score }); notify(`Acertaste ${score} de ${quiz.length}.`) }
    else { send(a, { file }); notify('Archivo entregado.') }
    onClose()
  }
  return (
    <Modal open title={a.title} onClose={onClose} footer={<><Button variant="text" onClick={onClose}>Cancelar</Button><Button disabled={!ready} onClick={submit}>{quiz ? 'Enviar respuestas' : 'Entregar'}</Button></>}>
      {quiz ? <div className="stack">{quiz.map((q, i) => (
        <fieldset className="q" key={q.q}><legend className="t-title-md title">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => <Radio key={o} label={o} name={`${a.id}-${i}`} checked={ans[i] === j} onChange={() => setAns({ ...ans, [i]: j })} />)}</fieldset>
      ))}</div>
        : <div className="stack"><label className="drop"><Icon name="upload_file" size={36} /><span className="t-title-md">{file || 'Elige un archivo'}</span><input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')} /></label><p className="muted t-body-sm">El prototipo solo guarda el nombre del archivo; no lo sube a ningún servidor.</p></div>}
    </Modal>
  )
}
