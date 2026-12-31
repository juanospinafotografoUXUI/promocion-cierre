import './app.css'
import { ContextBar } from './ui'
import { GROUP, TEACHERS, TOTAL, USERS, clase, course, type Role } from './data'
import { useRoute } from './router'
import { Crumbs, Empty, LinkButton, MENU, OutOfScope, Shell } from './components'
import { Inicio } from './screens/Inicio'
import { AreaGrado, Clases } from './screens/Institucion'
import { Distribuir } from './screens/Distribuir'
import { VerClase } from './screens/Clase'
import { Grupo, Grupos } from './screens/Docente'
import { Area, Areas } from './screens/Estudiante'
import { AvanceAcudiente } from './screens/Acudiente'

const DOCENTE_TABS = ['clases', 'evaluativas', 'interactivas', 'avance', 'recursos', 'notas']

/** Rutas: /rol/sección/área-grado/vista/clase/página. Cada rol solo resuelve sus propias vistas. */
function screen(role: Role, [section, id, view, a, b]: string[]) {
  const item = MENU[role].find((m) => m.id === section)
  if (!item) return null
  if (section === 'avance') return <AvanceAcudiente />
  if (section !== 'clases') return <><Crumbs items={[[item.label]]} /><ContextBar title={item.label} /><OutOfScope what={item.label} /></>

  if (!id) return role === 'docente' ? <Grupos /> : role === 'estudiante' ? <Areas /> : <Clases role={role} />
  const c = course(id)
  if (!c || (role === 'docente' && c.id !== GROUP.course) || (role === 'estudiante' && !TEACHERS[c.id])) return null
  if (view === 'clase') {
    const n = Number(a), page = Number(b ?? 1)
    if (!Number.isInteger(n) || n < 1 || n > TOTAL || !Number.isInteger(page) || page < 1 || page > clase(c, n).pages) return null
    return <VerClase key={`${c.id}:${n}`} role={role} c={c} n={n} page={page} />
  }
  if (role === 'docente') return DOCENTE_TABS.includes(view ?? 'clases') ? <Grupo tab={view ?? 'clases'} /> : null
  if (role === 'estudiante') {
    if (view === 'recursos') return <><Crumbs items={[['Clases', '/estudiante/clases'], [c.area, `/estudiante/clases/${c.id}`], ['Recursos adicionales']]} /><ContextBar title="Recursos adicionales" /><OutOfScope what="Recursos adicionales" /></>
    return view ? null : <Area c={c} />
  }
  if (view === 'distribuir') return role === 'coordinador' ? <Distribuir key={c.id} c={c} /> : null
  return view ? null : <AreaGrado role={role} c={c} />
}

export function App() {
  const { parts } = useRoute()
  const user = USERS.find((u) => u.role === parts[0])
  if (!user) return <Inicio />
  return (
    <Shell key={user.role} role={user.role}>
      {screen(user.role, parts.slice(1)) ?? <><h1 className="sr">Página no disponible</h1><Empty icon="block" title={`Esta página no existe o no está disponible para el rol ${user.label}`}><LinkButton href={user.home}>Ir al inicio del rol</LinkButton></Empty></>}
    </Shell>
  )
}
