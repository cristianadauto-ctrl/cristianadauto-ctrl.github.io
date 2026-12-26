import Pagina from '../components/Pagina'
import { PROJECTS } from '../data/projects'

const mes = (fecha: string) => new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${fecha}-15`))

export default function Projects() {
  return (
    <Pagina>
      <section className="seccion primera">
        <h1>Proyectos</h1>
        <p className="entrada">Qué hace cada uno y cómo está armado. Uno ya está en línea para una empresa, dos tienen el código público y tres se pueden probar aquí mismo.</p>
        <div className="fichas">
          {PROJECTS.map((p) => (
            <article key={p.name} className="ficha">
              <div>
                <h2>{p.title}</h2>
                <p className="datos">{p.contexto}, {mes(p.date)}</p>
                <p>{p.description}</p>
                <p className="tecnologias">{p.tech.join(', ')}</p>
                <ul className="logros">{p.logros.map((l) => <li key={l}>{l}</li>)}</ul>
                {p.web && <a className="enlace" href={p.web} target="_blank" rel="noreferrer">Visitar {new URL(p.web).host.replace('www.', '')}</a>}
                {p.repo && <a className="enlace" href={p.repo} target="_blank" rel="noreferrer">Ver el código en GitHub</a>}
                {p.demo && <a className="enlace" href={p.demo} target="_blank" rel="noreferrer">Abrir la demostración</a>}
              </div>
              <dl>
                {p.architecture.map((a) => (
                  <div key={a.layer}><dt>{a.layer}</dt><dd><b>{a.tech}</b>{a.role}</dd></div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>
    </Pagina>
  )
}
