import { Link } from 'react-router-dom'
import Pagina from '../components/Pagina'
import { POSTS } from '../data/posts'
import { fechaLarga } from '../fechas'

export default function BlogIndex() {
  return (
    <Pagina>
      <section className="seccion primera">
        <h1>Notas</h1>
        <p className="entrada">Guías cortas sobre drones, Power Platform y redes.</p>
        <ul className="notas">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <h2><Link to={`/posts/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.excerpt}</p>
              <p className="datos">{fechaLarga(p.date)}, {p.readTime} de lectura</p>
            </li>
          ))}
        </ul>
      </section>
    </Pagina>
  )
}
