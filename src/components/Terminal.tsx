import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { EMAIL, GITHUB } from '../data/contacto'
import { PROJECTS } from '../data/projects'
import { TRAYECTORIA } from '../data/trayectoria'
import { ponerHora } from '../hora'
import { formatoHora } from '../relieve/sol'

type Linea = { texto: string; tipo: 'orden' | 'salida' }

export default function Terminal() {
  const [lineas, setLineas] = useState<Linea[]>([{ texto: 'Escribe ayuda para ver los comandos.', tipo: 'salida' }])
  const [entrada, setEntrada] = useState('')
  const historial = useRef<string[]>([])
  const posicion = useRef(0)
  const fin = useRef<HTMLDivElement>(null)
  const ir = useNavigate()

  useEffect(() => {
    const caja = fin.current
    if (caja) caja.scrollTop = caja.scrollHeight
  }, [lineas])

  function responder(orden: string): string | null {
    const [comando, ...resto] = orden.toLowerCase().split(/\s+/)
    switch (comando) {
      case 'ayuda': case 'help':
        return 'quien     quién soy\nproyectos lista de proyectos\nruta      dónde y cuándo trabajé\ncontacto  cómo escribirme\ngithub    abre mi GitHub\nhora 18   cambia la hora del valle (0 a 24)\nhora      vuelve a la hora real\nlimpiar   borra la pantalla'
      case 'quien': case 'whoami':
        return 'Cristian Adauto Torpoco. Profesional técnico en Arquitectura de Plataformas y Servicios de TI, ingeniero de sistemas en formación. Huancayo, Perú.'
      case 'proyectos': case 'projects': case 'ls':
        return PROJECTS.map((p) => `${p.date}  ${p.title}`).join('\n')
      case 'ruta': case 'trayectoria':
        return TRAYECTORIA.map((e) => `${e.fechas.padEnd(20)} ${e.titulo}, ${e.lugar}`).join('\n')
      case 'contacto': case 'email':
        setTimeout(() => ir('/contacto'), 900)
        return `${EMAIL}\nAbriendo la página de contacto...`
      case 'github':
        window.open(GITHUB, '_blank', 'noopener,noreferrer')
        return 'Abriendo GitHub...'
      case 'hora': case 'date': {
        if (!resto.length) {
          ponerHora(null)
          return 'El valle volvió a la hora real.'
        }
        const h = Number(resto[0].replace(':', '.').replace(',', '.'))
        if (!(h >= 0 && h <= 24)) return 'Usa un número entre 0 y 24, por ejemplo: hora 18'
        ponerHora(h)
        return `En el valle ahora son las ${formatoHora(h)}. Míralo en la portada.`
      }
      case 'limpiar': case 'clear':
        return null
      default:
        return `No conozco el comando "${comando}". Escribe ayuda.`
    }
  }

  function ejecutar() {
    const orden = entrada.trim()
    if (!orden) return
    historial.current.push(orden)
    posicion.current = historial.current.length
    const respuesta = responder(orden)
    setLineas((l) => (respuesta === null ? [] : [...l, { texto: orden, tipo: 'orden' }, { texto: respuesta, tipo: 'salida' }]))
    setEntrada('')
  }

  function teclas(e: KeyboardEvent) {
    if (e.key === 'Enter') ejecutar()
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      posicion.current = Math.min(historial.current.length, Math.max(0, posicion.current + (e.key === 'ArrowUp' ? -1 : 1)))
      setEntrada(historial.current[posicion.current] ?? '')
    }
  }

  return (
    <div className="terminal">
      <div className="terminal-lineas" ref={fin} aria-live="polite">
        {lineas.map((l, i) => <pre key={i} data-tipo={l.tipo}>{l.texto}</pre>)}
      </div>
      <label>
        <span aria-hidden="true">$</span>
        <input value={entrada} onChange={(e) => setEntrada(e.target.value)} onKeyDown={teclas} aria-label="Comando" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send" />
      </label>
    </div>
  )
}
