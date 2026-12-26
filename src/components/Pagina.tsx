import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { FIVERR, GITHUB, LINKEDIN } from '../data/contacto'
import { alternarTema, useHora } from '../hora'

const ENLACES = [
  { to: '/proyectos', texto: 'Proyectos' },
  { to: '/blog', texto: 'Notas' },
  { to: '/lab', texto: 'Laboratorio' },
  { to: '/contacto', texto: 'Contacto' },
]

export default function Pagina({ children }: { children: ReactNode }) {
  const { noche } = useHora()
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <Link to="/" className="marca">Cristian Adauto</Link>
        <nav aria-label="Principal">
          {ENLACES.map((e) => <NavLink key={e.to} to={e.to}>{e.texto}</NavLink>)}
        </nav>
        <button type="button" className="tema" onClick={alternarTema}>{noche ? 'Ver de día' : 'Ver de noche'}</button>
      </header>
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="pie">
        <p>Cristian Adauto Torpoco, Huancayo, Perú.</p>
        <nav aria-label="Enlaces">
          <Link to="/personal">Fuera del trabajo</Link>
          <a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={FIVERR} target="_blank" rel="noreferrer">Fiverr</a>
        </nav>
        <p className="creditos">
          Altitudes: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Terrain Tiles</a>. Río: © colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>. Clima: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.
        </p>
      </footer>
    </>
  )
}
