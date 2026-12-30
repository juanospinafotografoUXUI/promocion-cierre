import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Breadcrumb, Button, Header, Icon, IconButton, Message, Modal, Navbar, ProgressBar, Snackbar, StatusTag, Tabs, type Size, type ButtonVariant } from './ui'
import { AREAS, PERIOD_DATES, TEACHERS, USERS, type Course, type CourseId, type Role } from './data'
import { go, useRoute } from './router'
import { clearToast, dismiss, fmtLong, fmtSoon, nextClass, pct, periods, progress, units, useStore, useToast, type Period } from './store'

export const userOf = (r: Role) => USERS.find((x) => x.role === r)!
const NOTAS = { id: 'notas', icon: 'workspace_premium', label: 'Gestión de Notas' }
const CLASES = { id: 'clases', icon: 'grid_view', label: 'Clases' }
export const MENU: Record<Role, { id: string; icon: string; label: string }[]> = {
  coordinador: [{ id: 'planes', icon: 'menu_book', label: 'Planes' }, CLASES, NOTAS],
  rector: [{ id: 'planes', icon: 'menu_book', label: 'Planes' }, CLASES, NOTAS],
  docente: [{ id: 'plan', icon: 'menu_book', label: 'Plan de área' }, CLASES, NOTAS, { id: 'herramientas', icon: 'work', label: 'Caja de herramientas' }],
  estudiante: [CLASES, { id: 'academica', icon: 'school', label: 'Gestión académica' }, NOTAS],
  acudiente: [{ id: 'avance', icon: 'school', label: 'Gestión académica' }, NOTAS],
}

export function toggleTheme() {
  const next = document.documentElement.className === 'dark' ? 'light' : 'dark'
  document.documentElement.className = next
  try { localStorage.setItem('ds-theme', next) } catch { /* sin almacenamiento */ }
}

export function Shell({ role, children }: { role: Role; children: ReactNode }) {
  const { path, parts } = useRoute()
  const [compress, setCompress] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const user = userOf(role)
  useEffect(() => clearToast, []) // el aviso breve no pasa de un rol a otro
  useEffect(() => {
    setDrawer(false)
    window.scrollTo(0, 0)
    document.title = `${main.current?.querySelector('h1')?.textContent ?? 'Clases'} · ${user.label} · Kanoa Lab`
    if (first.current) first.current = false
    else main.current?.focus({ preventScroll: true })
  }, [path, user.label])
  return (
    <div className="shell" onKeyDown={(e) => { if (e.key === 'Escape') setDrawer(false) }}>
      <div className="shell__top"><Header title="Kanoa Lab" titleAs="p" user={user.name} onMenu={() => setDrawer(true)} /></div>
      {drawer && <div className="shell__scrim" onClick={() => setDrawer(false)} />}
      <div className={`shell__nav${drawer ? ' shell__nav--open' : ''}`}>
        <Navbar brand="Kanoa Lab" items={MENU[role]} active={parts[1] ?? ''} onSelect={(id) => go(`/${role}/${id}`)}
          compress={compress && !drawer} onToggle={() => (drawer ? setDrawer(false) : setCompress(!compress))}
          user={{ name: user.name, email: user.email, tag: <StatusTag>{user.label}</StatusTag> }}
          footer={compress && !drawer
            ? <IconButton icon="switch_account" label="Cambiar de rol" onClick={() => go('/')} />
            : <><Button variant="outline" size="small" icon="switch_account" onClick={() => go('/')}>Cambiar de rol</Button><IconButton icon="contrast" label="Cambiar entre tema claro y oscuro" onClick={toggleTheme} /></>} />
      </div>
      <main className="main" ref={main} tabIndex={-1}>{children}</main>
      <ToastHost />
    </div>
  )
}

export function ToastHost() {
  const t = useToast()
  return <div className="toast" aria-live="polite">{t && <Snackbar key={t.id} action={t.action} onAction={() => { t.onAction?.(); clearToast() }}>{t.text}</Snackbar>}</div>
}

export function LinkButton({ href, variant = 'outline', size = 'small', icon, iconEnd, label, children }: {
  href: string; variant?: ButtonVariant; size?: Size; icon?: string; iconEnd?: string; label?: string; children: ReactNode
}) {
  return (
    <a href={`#${href}`} aria-label={label} className={`ds-btn ds-btn--${variant}${size === 'medium' ? '' : ` ds-btn--${size}`}`}>
      {icon && <Icon name={icon} size={18} />}{children}{iconEnd && <Icon name={iconEnd} size={18} />}
    </a>
  )
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  return <Breadcrumb items={items.map(([label, href]) => ({ label, href: `#${href ?? ''}` }))} />
}

export function PeriodTabs({ list, value, onChange }: { list: Period[]; value: number; onChange: (i: number) => void }) {
  return <Tabs pill label="Periodos" tabs={list.map((p) => ({ id: String(p.i), label: p.name }))} value={String(value)} onChange={(v) => onChange(Number(v))} />
}
/** Periodo elegido, guardado en la ruta (?p=2) para que volver atrás o compartir el enlace lo conserve. */
export function usePeriod(id: CourseId) {
  const s = useStore()
  const { path, q } = useRoute()
  const list = periods(s, id)
  const p = list[(Number(q.get('p')) || 1) - 1] ?? list[0]!
  return { list, p, set: (i: number) => go(`${path}?p=${i + 1}`, true) }
}

export function Progress({ value, label }: { value: number; label: string }) {
  return <div className="progress"><ProgressBar value={value} label={label} /><span className="t-label-lg">{value} %</span></div>
}

/** Panel lateral de solo lectura con la competencia y los indicadores del periodo. */
export function Competence({ c, p }: { c: Course; p: Period }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (open) ref.current?.showModal(); else ref.current?.close() }, [open])
  return (
    <>
      <Button variant="outline" icon="target" onClick={() => setOpen(true)}>Competencia e indicadores</Button>
      <dialog ref={ref} className="ds-modal side" aria-labelledby={id} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
        <div className="ds-modal__head">
          <div><h2 id={id} className="t-title-lg">Competencia e indicadores</h2><p className="muted">{p.name} · Solo lectura</p></div>
          <IconButton icon="close" label="Cerrar" onClick={() => setOpen(false)} />
        </div>
        <div className="ds-modal__body side__body">
          {units(c, p).map(({ unit }) => (
            <section key={unit.title} className="stack">
              <h3 className="t-title-md title">{unit.title}</h3>
              <div><h4 className="t-label-lg variant">Competencia general</h4><p>{unit.comp}</p></div>
              <div><h4 className="t-label-lg variant">Estrategia de evaluación</h4><p>{unit.est}</p></div>
              <div><h4 className="t-label-lg variant">Indicadores de logro</h4><p>{unit.ind}</p></div>
            </section>
          ))}
        </div>
      </dialog>
    </>
  )
}

/** Aviso de cambio de distribución: aparece a docente y estudiante hasta que lo cierran. */
export function ChangeNotice({ role, id, kept }: { role: Role; id: CourseId; kept: string }) {
  const s = useStore()
  const k = `${role}:${id}`
  if (!s.notice.includes(k)) return null
  return <div className="notice"><Message>Tu institución cambió la distribución de las clases. {kept}</Message><Button variant="text" size="small" onClick={() => dismiss(k)}>Entendido</Button></div>
}

export function DistributionInfo({ id, role }: { id: CourseId; role: Role }) {
  const s = useStore()
  const m = s.mod[id]
  if (!s.ends[id] || !m) return <Message>Las clases se ven como llegan del ensamblaje, en cuatro periodos. {role === 'coordinador' ? 'Si tu institución trabaja con otros periodos, distribúyelas.' : 'Si tu institución trabaja con otros periodos, Coordinación puede distribuirlas.'}</Message>
  return <Message>Clases distribuidas en los {PERIOD_DATES.length} periodos académicos de la institución. Última modificación: {m.who}, {fmtLong(m.at)}.</Message>
}

export function MoreMenu({ label, items }: { label: string; items: { icon?: string; label: string; danger?: boolean; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', out)
    ref.current?.querySelector<HTMLButtonElement>('.more__list button')?.focus()
    return () => document.removeEventListener('pointerdown', out)
  }, [open])
  return (
    <div className="more" ref={ref} onKeyDown={(e) => { if (e.key === 'Escape' && open) { setOpen(false); ref.current?.querySelector('button')?.focus() } }}>
      <IconButton icon="more_vert" label={label} aria-expanded={open} onClick={() => setOpen(!open)} />
      {open && <div className="more__list">{items.map((it) => (
        <button key={it.label} type="button" className={it.danger ? 'danger' : undefined} onClick={() => { setOpen(false); it.onClick() }}>{it.icon && <Icon name={it.icon} size={20} />}{it.label}</button>
      ))}</div>}
    </div>
  )
}

export function Empty({ icon = 'inbox', title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return <div className="empty"><Icon name={icon} size={40} /><p className="t-title-md title">{title}</p>{children && <div>{children}</div>}</div>
}
export function OutOfScope({ what }: { what: string }) {
  return <Empty icon="construction" title={`${what} no hace parte de este prototipo`}><p>Está en el menú para mostrar dónde vive. Las maquetas de origen no incluyen esta pantalla.</p></Empty>
}
export { Modal }

/** Card de grupo, única para todos los roles. Figma: Kanoa Lab - Docente, Component 37 (5820:75747).
 *  Con `value` muestra la barra de avance; con `children`, otro contenido en ese mismo espacio. */
export function GroupCard({ title, href, onSelect, selected, badge, who, label, value, barLabel, children, foot, menu, menuLabel }: {
  title: string; href?: string; onSelect?: () => void; selected?: boolean; badge: string; who: string; label?: string; value?: number; barLabel?: string
  children?: ReactNode; foot: ReactNode; menu?: { label: string; onClick: () => void }[]; menuLabel?: string
}) {
  return (
    <article className={`group${selected ? ' group--on' : ''}${href || onSelect ? '' : ' group--off'}`}>
      <div className="group__head">
        <h2>{href ? <a href={`#${href}`}>{title}</a> : onSelect ? <button type="button" aria-pressed={selected} onClick={onSelect}>{title}</button> : title}</h2>
        {menu && <MoreMenu label={menuLabel ?? `Más opciones de ${title}`} items={menu} />}
      </div>
      <div>
        <p className="group__who t-title-md"><span>{badge}</span>{who}</p>
        {label && <p className="group__period">{label}</p>}
        {value !== undefined && <div className="group__bar"><ProgressBar value={value} label={barLabel ?? `Avance en ${title}`} /><span>{value}%</span></div>}
        {children}
      </div>
      <p className="group__next">{foot}</p>
    </article>
  )
}

export function NextClass({ id }: { id: CourseId }) {
  const next = nextClass(useStore(), id)
  return <><Icon name="event" size={18} /><span>Próxima clase: <b>{next ? fmtSoon(next) : 'sin fecha asignada'}</b></span></>
}

/** Área del estudiante: la usan Estudiante (abre el área) y Acudiente (elige el detalle). */
export function AreaCard({ a, ...action }: { a: (typeof AREAS)[number]; href?: string; onSelect?: () => void; selected?: boolean }) {
  const s = useStore()
  const p = a.course ? progress(s, a.course) : { done: a.done!, open: a.open!, pct: pct(a.done!, a.open!) }
  return <GroupCard title={a.name} badge="5° A" who={a.course ? `Prof. ${TEACHERS[a.course]}` : `${p.open} clases abiertas`} label={`${p.done} de ${p.open} ${p.open === 1 ? 'clase completada' : 'clases completadas'}`} value={p.pct}
    foot={a.course ? <NextClass id={a.course} /> : <><Icon name="info" size={18} /><span>Sus clases no están en este prototipo.</span></>} {...action} />
}
