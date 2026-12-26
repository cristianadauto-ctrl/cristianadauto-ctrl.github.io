import { useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import BlogIndex from './pages/BlogIndex'
import BlogPost from './pages/BlogPost'
import Lab from './pages/Lab'
import Projects from './pages/Projects'
import Personal from './pages/Personal'
import Contact from './pages/Contact'

/** Cada página empieza arriba; un enlace con #sección lleva a esa sección */
function Desplazamiento() {
  const { pathname, hash } = useLocation()
  const anterior = useRef<string | null>(null)

  useEffect(() => {
    const cambioDePagina = anterior.current !== pathname
    anterior.current = pathname
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const ir = (behavior: ScrollBehavior) => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior })
    if (!cambioDePagina) {
      ir('auto')
      return
    }
    // Al entrar directo, las fuentes y las imágenes aún mueven la página: se corrige hasta que alguien la toque
    ir('instant')
    const observador = new ResizeObserver(() => ir('instant'))
    observador.observe(document.body)
    const parar = () => observador.disconnect()
    const eventos = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    eventos.forEach((e) => window.addEventListener(e, parar, { once: true, passive: true }))
    const limite = setTimeout(parar, 2500)
    return () => {
      parar()
      clearTimeout(limite)
      eventos.forEach((e) => window.removeEventListener(e, parar))
    }
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <Desplazamiento />
      <Routes>
        {/* Portafolio principal */}
        <Route path="/" element={<Home />} />

        {/* Directorio del Blog */}
        <Route path="/posts" element={<BlogIndex />} />
        <Route path="/blog" element={<BlogIndex />} />

        {/* Lector de artículos Markdown */}
        <Route path="/posts/:postId" element={<BlogPost />} />
        <Route path="/habilidades" element={<Navigate to="/#habilidades" replace />} />
        <Route path="/proyectos" element={<Projects />} />
        <Route path="/personal" element={<Personal />} />
        <Route path="/contacto" element={<Contact />} />

        {/* Laboratorio interactivo */}
        <Route path="/lab" element={<Lab />} />

        {/* Ruta comodín / 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
