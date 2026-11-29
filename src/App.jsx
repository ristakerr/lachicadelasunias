import { useState, useEffect } from 'react'

import data from './content/current.json'
import { money, igUrl, emphasis } from './content/format.js'

const C = data.content
const WA = C.contacto.whatsapp
const IG = igUrl(C)
const TEL = C.contacto.telefono
const MAPS = C.contacto.maps
const PROMOS = C.promos.map((p) => ({ ...p, price: money(p.price) }))
const OPINIONES = C.opiniones
const SOBRE = C.sobre
// la galería no repite las fotos que ya están en la portada
const GALERIA = C.galeria.filter((src) => !C.hero.fotos.includes(src))
// el título se muestra tal cual: los *asteriscos* del panel ya no pintan una palabra de otro color
const TITULO = emphasis(C.hero.titulo).map((x) => x.t).join('')
const DESDE = money(Math.min(...C.promos.map((p) => p.price)))
const wa = (msg) => `https://wa.me/${WA}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`

const NAV = [['#precios', 'Precios'], ['#trabajos', 'Trabajos'], ['#pao', 'Quién soy'], ['#opiniones', 'Opiniones']]

export default function App() {
  const [f, setF] = useState({ nombre: '', servicio: '', fecha: '', turno: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  // menú hamburguesa: se cierra con Escape, al pasar a escritorio y al elegir un enlace
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false) }
    const onResize = () => { if (window.innerWidth > 640) setMenu(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize) }
  }, [])
  const close = () => setMenu(false)

  // WhatsApp flotante: se aparta cuando ya hay otro botón de WhatsApp a la vista
  const [waHide, setWaHide] = useState(false)
  useEffect(() => {
    const zonas = document.querySelectorAll('#reserva, .foot')
    if (!zonas.length || !('IntersectionObserver' in window)) return
    const visibles = new Set()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) visibles.add(en.target); else visibles.delete(en.target) })
      setWaHide(visibles.size > 0)
    }, { threshold: 0.1 })
    zonas.forEach((z) => io.observe(z))
    return () => io.disconnect()
  }, [])

  const enviar = (e) => {
    e.preventDefault()
    const msg = `Hola! Soy ${f.nombre}. Quiero reservar un turno.\nServicio: ${f.servicio}\nFecha: ${f.fecha || 'a coordinar'}\nTurno: ${f.turno || 'a coordinar'}`
    window.open(wa(msg), '_blank')
  }

  return (
    <>
      <header className={`nav${menu ? ' open' : ''}`}>
        <a href="#top" className="logo" onClick={close}>La chica de las uñas</a>
        <button type="button" className="burger" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <span /><span /><span />
        </button>
        <nav id="menu" aria-label="Principal">
          {NAV.map(([href, t]) => <a key={href} href={href} onClick={close}>{t}</a>)}
          <a href="#reserva" className="nav-cta" onClick={close}>Reservar turno</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-in">
            <h1>{TITULO}</h1>
            <div className="hero-side">
              <p className="lead">{C.hero.texto}</p>
              <a className="btn" href="#reserva">Reservar turno</a>
              <p className="hero-meta">{C.contacto.lugar} · {C.contacto.ciudad.split(',')[0]} · Semi desde {DESDE}</p>
            </div>
          </div>
          <div className="hero-photos">
            {C.hero.fotos.map((src, i) => (
              <img key={i} src={src} width="525" height="700" alt={`Trabajo de uñas ${i + 1}`} fetchpriority={i === 0 ? 'high' : undefined} />
            ))}
          </div>
        </section>

        <section className="sec prices" id="precios">
          <div className="prices-h">
            <h2>Precios</h2>
            <p>{C.promosIntro}</p>
          </div>
          <ul className="menu">
            {PROMOS.map((p, i) => (
              <li key={i} className="item">
                <div className="item-t">
                  <h3>{p.name}</h3>
                  <p>{p.desc}{p.star && <em className="fav"> La que más piden.</em>}</p>
                </div>
                <strong>{p.price}</strong>
                <a className="item-a" href="#reserva" aria-label={`Reservar ${p.name}`} onClick={() => setF({ ...f, servicio: `${p.name} (${p.price})` })}>Reservar</a>
              </li>
            ))}
            <li className="item" id="eventos">
              <div className="item-t">
                <h3>{C.eventos.titulo}</h3>
                <p>{C.eventos.texto}</p>
              </div>
              <strong className="item-q">A consultar</strong>
              <a className="item-a" href={wa(C.eventos.mensaje)} target="_blank" rel="noopener">{C.eventos.boton}</a>
            </li>
          </ul>
        </section>

        <section className="sec gal" id="trabajos">
          <div className="gal-h">
            <h2>Trabajos de las últimas semanas</h2>
            <a href={IG} target="_blank" rel="noreferrer">Más en Instagram, @{C.contacto.instagram}</a>
          </div>
          <ul className="grid" aria-label="Galería de trabajos">
            {GALERIA.map((src, i) => (
              <li key={i}>
                <img src={src} width="525" height="700" decoding="async" loading="lazy" alt={`Diseño de uñas ${i + 1}`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="sec pao" id="pao">
          {SOBRE.img
            ? <img className="pao-img" src={SOBRE.img} width="600" height="750" loading="lazy" alt="Pao en su stand de Touch & Go" />
            : <div className="pao-img pao-falta" role="img" aria-label="Falta la foto de Pao">Falta la foto de Pao en el stand. Se carga desde el panel, en “Quién soy”.</div>}
          <div className="pao-t">
            <h2>{SOBRE.titulo}</h2>
            <p>{SOBRE.texto}</p>
            <p className="pao-dir">{C.contacto.lugar}, {C.contacto.ciudad}. <a href={MAPS} target="_blank" rel="noreferrer">Cómo llegar</a></p>
          </div>
        </section>

        <section className="sec revs-sec" id="opiniones">
          <h2>Lo que dicen mis clientas</h2>
          <p className="rating">
            <a href={MAPS} target="_blank" rel="noreferrer">{C.rating.score} de 5 en Google, con {C.rating.count} opiniones</a>
          </p>
          <div className="revs">
            {OPINIONES.map((o, i) => (
              <figure key={i} className="rev">
                <blockquote><p>{o.q}</p></blockquote>
                <figcaption>{o.n}, <span>{o.m.charAt(0).toLowerCase() + o.m.slice(1)}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="sec book" id="reserva">
          <div className="book-t">
            <h2>{emphasis(C.reserva.titulo).map((x) => x.t).join('')}</h2>
            <p>{C.reserva.texto}</p>
            <p className="book-alt">¿Preferís escribir directo? <a href={wa()}>{TEL}</a></p>
          </div>
          <form onSubmit={enviar}>
            <label>Nombre<input value={f.nombre} onChange={set('nombre')} autoComplete="given-name" required /></label>
            <label>Servicio
              <select value={f.servicio} onChange={set('servicio')} required>
                <option value="">Elegí una opción</option>
                {PROMOS.map((p, i) => <option key={i} value={`${p.name} (${p.price})`}>{p.name} · {p.price}</option>)}
                <option value="Otro / quiero consultar">Otro / quiero consultar</option>
              </select>
            </label>
            <div className="two">
              <label>Fecha<input type="date" value={f.fecha} onChange={set('fecha')} /></label>
              <label>Turno
                <select value={f.turno} onChange={set('turno')}>
                  <option value="">A coordinar</option>
                  {C.reserva.turnos.map((t, i) => <option key={i}>{t}</option>)}
                </select>
              </label>
            </div>
            <button className="btn">Reservar por WhatsApp</button>
          </form>
        </section>
      </main>

      <footer className="foot">
        <p><b>La chica de las uñas</b> · {C.contacto.lugar}, {C.contacto.ciudad}</p>
        <p>
          <a href={wa()} rel="noopener">WhatsApp {TEL}</a> · <a href={IG} target="_blank" rel="noopener noreferrer me">Instagram</a> · <a href={MAPS} target="_blank" rel="noopener noreferrer">Google Maps</a>
        </p>
        <p className="foot-copy">© {new Date().getFullYear()} · {C.footer}</p>
      </footer>
      <a className={`wa-float${waHide ? ' is-hidden' : ''}`} href={wa('¡Hola! Quiero consultar por un turno.')}
        target="_blank" rel="noopener" aria-label="Escribime por WhatsApp" tabIndex={waHide ? -1 : undefined}>
        <picture>
          <source srcSet="/whatsapp.webp" type="image/webp" />
          <img src="/whatsapp.png" alt="" width="64" height="64" />
        </picture>
      </a>
    </>
  )
}
