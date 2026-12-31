// MHU-029 · Coordinador: distribuir las clases en los periodos académicos
import { useEffect, useState } from 'react'
import { Button, ConfirmDialog, ContextBar, Icon, Message, Select, StatusTag } from '../ui'
import { PERIOD_DATES, TOTAL, clase, type Course } from '../data'
import { go, setBlocker } from '../router'
import { distribute, fmtLong, notify, units, useStore, type Period } from '../store'
import { Crumbs, userOf } from '../components'

export function Distribuir({ c }: { c: Course }) {
  const s = useStore()
  const saved = s.ends[c.id], mod = s.mod[c.id]
  const [cuts, setCuts] = useState<number[]>(saved?.slice(0, 2) ?? [13, 26])
  const [touched, setTouched] = useState(false)
  const [target, setTarget] = useState<string | null>(null)
  const home = '/coordinador/clases', area = `${home}/${c.id}`
  const canSave = !saved || cuts.some((x, i) => x !== saved[i])
  const dirty = touched && canSave

  useEffect(() => {
    if (!dirty) return
    setBlocker(setTarget)
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => { setBlocker(null); window.removeEventListener('beforeunload', warn) }
  }, [dirty])

  const ends = [...cuts, TOTAL]
  const list: Period[] = ends.map((to, i) => { const from = (ends[i - 1] ?? 0) + 1; return { i, name: `Periodo ${i + 1}`, from, to, count: to - from + 1 } })
  const change = (i: number, v: number) => {
    const next = [...cuts]; next[i] = v
    if (i === 0 && next[1]! <= v) next[1] = v + 1
    setCuts(next); setTouched(true)
  }
  const save = () => {
    distribute(c.id, cuts, userOf('coordinador').name); setTouched(false)
    notify('Distribución guardada correctamente.', { action: 'Ver clases', onAction: () => go(area) })
  }
  return (
    <>
      <Crumbs items={[['Clases', home], [`${c.area} ${c.grade}`, area], ['Distribuir clases']]} />
      <ContextBar title="Distribuir clases" onBack={() => go(home)} description={`${c.area} · Grado ${c.grade} · ${TOTAL} clases en 3 periodos académicos`}
        actions={<><Button variant="text" onClick={() => go(home)}>{dirty ? 'Cancelar' : 'Volver'}</Button><Button disabled={!canSave} onClick={save}>Guardar</Button></>} />
      <p className="row" role="status"><Icon name="history" size={20} className="variant" />{saved && mod ? <span>Última modificación: <b>{mod.who}</b>, {fmtLong(mod.at)}</span> : 'Esta área y grado aún no tiene una distribución guardada.'}</p>
      <Message>Elige hasta qué clase va cada periodo. El siguiente empieza en la clase que sigue, así el orden no cambia. Al guardar, {saved && 'reemplaza la distribución anterior y '}aplica a todos los grupos de {c.area} {c.grade}.</Message>
      <div className="split" aria-hidden="true">{list.map((p) => <div key={p.i} style={{ flexGrow: p.count }}>{p.name} · {p.from} a {p.to}</div>)}</div>
      <div className="grid-3">
        {list.map((p) => (
          <section className="box box--tight" key={p.i}>
            <div><h2 className="t-title-lg">{p.name}</h2><span className="muted t-body-sm">{PERIOD_DATES[p.i]}</span></div>
            <div className="fromto">
              <div className="ds-field"><span className="ds-field__label">Desde</span><span className="fixed">{p.from}</span></div>
              {p.i < 2
                ? <Select label="Hasta la clase" aria-label={`Hasta la clase, ${p.name}`} value={String(p.to)} onChange={(e) => change(p.i, Number(e.target.value))}
                    options={Array.from({ length: TOTAL - 2 + p.i - p.from + 1 }, (_, k) => p.from + k).map((n) => ({ value: String(n), label: `${n} · ${clase(c, n).title}` }))} />
                : <div className="ds-field"><span className="ds-field__label">Hasta la clase</span><span className="fixed">{p.to} · {clase(c, p.to).title}</span></div>}
            </div>
            <div><StatusTag>{p.count} {p.count === 1 ? 'clase' : 'clases'}</StatusTag></div>
            {units(c, p).map(({ unit, items }) => (
              <div key={unit.title}><h3 className="t-label-lg variant">{unit.title}</h3>
                <ol className="lines">{items.map((k) => <li key={k.n}><span className="t-label-lg">{k.n}</span>{k.title}</li>)}</ol></div>
            ))}
          </section>
        ))}
      </div>
      <ConfirmDialog open={target !== null} title="Salir sin guardar" message="¿Seguro que quieres salir? Los cambios se perderán." confirmLabel="Salir sin guardar" danger
        onCancel={() => setTarget(null)} onConfirm={() => { setBlocker(null); go(target!) }} />
    </>
  )
}
