import { useState } from 'react'
import { Button, ConfirmDialog, Icon, IconButton, KanoaMark } from '../ui'
import { USERS } from '../data'
import { notify, reset } from '../store'
import { ToastHost, toggleTheme } from '../components'

const TOUR = [
  ['/coordinador/clases/naturales-5/distribuir', 'Coordinador', 'Distribuye Ciencias Naturales 5° en 3 periodos y guarda.'],
  ['/docente/clases/naturales-5', 'Docente', 'Mira el aviso del cambio, abre la clase 3 y programa una actividad.'],
  ['/estudiante/clases/naturales-5', 'Estudiante', 'Recorre la clase 2 y termina sus actividades.'],
  ['/acudiente/avance', 'Acudiente', 'Comprueba que el avance de Valentina subió.'],
] as const

export function Inicio() {
  const [ask, setAsk] = useState(false)
  return (
    <main className="main main--home">
      <header className="home__head">
        <span className="home__logo"><KanoaMark /></span>
        <div className="grow"><h1 className="t-headline-md">Clases · I. E. San José</h1><p>Prototipo navegable. Elige con qué rol quieres entrar.</p></div>
        <IconButton icon="contrast" label="Cambiar entre tema claro y oscuro" onClick={toggleTheme} />
      </header>
      <ul className="roles">
        {USERS.map((u) => (
          <li key={u.role}><a className="role" href={`#${u.home}`}>
            <span className="tile"><Icon name={u.icon} /></span>
            <span className="t-title-lg title">{u.label}</span><span className="t-label-lg variant">{u.name}</span><span>{u.does}</span>
          </a></li>
        ))}
      </ul>
      <section className="panel">
        <h2 className="t-title-lg">Recorrido sugerido</h2>
        <p>Los roles comparten los mismos datos: lo que cambia uno lo ven los demás.</p>
        <ol className="tour">{TOUR.map(([href, who, what], i) => <li key={who}><span className="num">{i + 1}</span><span><a className="ds-link" href={`#${href}`}>{who}</a>: {what}</span></li>)}</ol>
      </section>
      <footer className="between">
        <p className="muted">Los datos son de muestra y se guardan en este navegador. En el prototipo siempre es 11 de febrero de 2026.</p>
        <Button variant="text" icon="restart_alt" onClick={() => setAsk(true)}>Reiniciar datos</Button>
      </footer>
      <ConfirmDialog open={ask} title="Reiniciar datos" message="Se perderán los cambios que hiciste con todos los roles." confirmLabel="Reiniciar" danger
        onCancel={() => setAsk(false)} onConfirm={() => { reset(); setAsk(false); notify('Datos reiniciados.') }} />
      <ToastHost />
    </main>
  )
}
