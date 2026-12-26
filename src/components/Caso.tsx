import type { ReactNode } from 'react'
import type { Project } from '../data/projects'

interface Props {
  proyecto: Project
  /** Lo que se ve o se prueba del proyecto */
  children: ReactNode
  /** Algo propio del proyecto, debajo del texto */
  extra?: ReactNode
  /** Pone el texto arriba y la muestra a todo el ancho */
  ancho?: boolean
}

/** Todos los proyectos se cuentan con la misma estructura */
export default function Caso({ proyecto: p, children, extra, ancho }: Props) {
  return (
    <article className={ancho ? 'caso ancho' : 'caso'} id={p.name}>
      <div className="caso-texto">
        <div>
          <h3>{p.title}</h3>
          <p className="datos">{p.contexto}, {p.date.slice(0, 4)}</p>
          <p>{p.description}</p>
          <p className="tecnologias">{p.tech.join(', ')}</p>
        </div>
        <div>
          <ul className="logros">
            {p.logros.map((l) => <li key={l}>{l}</li>)}
          </ul>
          {(p.web || p.repo || p.demo) && (
            <div className="acciones">
              {p.web && <a className="boton" href={p.web} target="_blank" rel="noreferrer">Visitar {new URL(p.web).host.replace('www.', '')}</a>}
              {p.repo && <a className="boton" href={p.repo} target="_blank" rel="noreferrer">Ver el código en GitHub</a>}
              {p.demo && <a className="boton suave" href={p.demo} target="_blank" rel="noreferrer">Abrir la demostración</a>}
            </div>
          )}
        </div>
        {extra}
      </div>
      <div className="caso-muestra">{children}</div>
    </article>
  )
}
