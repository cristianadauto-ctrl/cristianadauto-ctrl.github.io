import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Link, useParams } from 'react-router-dom'
import Pagina from '../components/Pagina'
import { POSTS } from '../data/posts'
import { fechaLarga } from '../fechas'

/** El título y la fecha ya salen en la cabecera de la página */
const limpiar = (md: string) =>
  md.replace(/^# .+\r?\n(?:\r?\n)?/, '').replace(/^\s*\*\*Fecha:\*\*.+(?:\r?\n|$)/, '').trim()

export default function BlogPost() {
  const { postId } = useParams<{ postId: string }>()
  const post = POSTS.find((p) => p.slug === postId)
  const [texto, setTexto] = useState<string | null>()

  useEffect(() => {
    if (!post) return
    const control = new AbortController()
    setTexto(undefined)
    fetch(`/posts/${post.slug}.md`, { signal: control.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((md) => setTexto(limpiar(md)))
      .catch(() => !control.signal.aborted && setTexto(null))
    return () => control.abort()
  }, [post])

  if (!post || texto === null)
    return (
      <Pagina>
        <section className="seccion primera">
          <h1>No encontré esa nota</h1>
          <p className="entrada">{post ? 'No se pudo cargar. Revisa tu conexión y vuelve a intentarlo.' : 'La dirección no corresponde a ninguna nota.'}</p>
          <Link className="enlace" to="/blog">Ver todas las notas</Link>
        </section>
      </Pagina>
    )

  return (
    <Pagina>
      <article className="seccion primera articulo">
        <h1>{post.title}</h1>
        <p className="entrada">{post.excerpt}</p>
        <p className="datos">{fechaLarga(post.date)}, {post.readTime} de lectura</p>
        <div className="prosa">{texto === undefined ? <p>Cargando la nota...</p> : <ReactMarkdown>{texto}</ReactMarkdown>}</div>
        <Link className="enlace" to="/blog">Ver todas las notas</Link>
      </article>
    </Pagina>
  )
}
