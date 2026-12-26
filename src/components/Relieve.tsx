import { useEffect, useMemo, useRef, useState } from 'react'
import { ponerHora, useHora } from '../hora'
import { LUGARES, cargarAlturas } from '../relieve/datos'
import { Escena, type Punto } from '../relieve/escena'
import { formatoHora, posicionSol } from '../relieve/sol'

const GIRO = -24
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Encadre según el espacio: a la derecha del texto en pantallas anchas, centrado en las demás */
function encuadre(ancho: number, alto: number) {
  if (ancho >= 900) return { dx: 0.31, dy: -0.12, escala: Math.min(1.04, (ancho / alto) * 0.54) }
  return { dx: 0, dy: -0.06, escala: Math.min(1.5, (ancho / alto) * 0.83) }
}

const coordenada = (v: number, letras: [string, string]) => `${Math.abs(v).toFixed(3)}° ${v < 0 ? letras[0] : letras[1]}`

export default function Relieve() {
  const { hora, enVivo } = useHora()
  const marco = useRef<HTMLDivElement>(null)
  const etiquetas = useRef<(HTMLSpanElement | null)[]>([])
  const mira = useRef<HTMLSpanElement>(null)
  const escena = useRef<Escena | null>(null)
  const pintar = useRef<() => void>(() => {})
  const horaRef = useRef(hora)
  const [punto, setPunto] = useState<Punto | null>(null)
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'imagen'>('cargando')

  horaRef.current = hora

  useEffect(() => {
    const caja = marco.current!
    const lienzo = document.createElement('canvas')
    caja.prepend(lienzo)
    let vivo = true
    let cuadro = 0
    let marcado: Punto | null = null
    const limpiar: (() => void)[] = []

    const dibujar = () => {
      cuadro = 0
      const e = escena.current
      if (!e) return
      e.ponerSol(posicionSol(horaRef.current))
      e.dibujar()
      LUGARES.forEach((l, i) => {
        const p = e.proyectar(l.lat, l.lon)
        const el = etiquetas.current[i]
        if (el) el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
      })
      if (marcado && mira.current) {
        const p = e.proyectar(marcado.lat, marcado.lon)
        mira.current.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
      }
    }
    const pedir = () => {
      cuadro ||= requestAnimationFrame(dibujar)
    }
    pintar.current = pedir

    const marcar = (p: Punto | null) => {
      marcado = p
      setPunto(p)
      pedir()
    }

    cargarAlturas('/relieve/valle.bin')
      .then((alturas) => {
        if (!vivo) return
        const e = new Escena(lienzo, alturas, window.innerWidth < 700 ? 2 : 1)
        escena.current = e
        const ajustar = () => {
          Object.assign(e.vista, encuadre(caja.clientWidth, caja.clientHeight))
          pedir()
        }
        ajustar()
        const observador = new ResizeObserver(ajustar)
        observador.observe(caja)
        limpiar.push(() => observador.disconnect())
        lienzo.addEventListener('webglcontextlost', () => vivo && setEstado('imagen'))

        // Entrada: el valle se levanta mientras gira hasta su sitio
        e.vista.inclinacion = 33
        e.vista.giro = GIRO
        if (!quieto()) {
          const inicio = performance.now()
          const paso = (ahora: number) => {
            if (!vivo || arrastre) {
              e.subida = 1
              pedir()
              return
            }
            const t = Math.min(1, (ahora - inicio) / 1900)
            const s = 1 - (1 - t) ** 4
            e.subida = s
            e.vista.giro = GIRO - 42 * (1 - s)
            dibujar()
            if (t < 1) requestAnimationFrame(paso)
          }
          e.subida = 0
          requestAnimationFrame(paso)
        }
        setEstado('listo')
      })
      .catch(() => vivo && setEstado('imagen'))

    // Arrastrar gira; un toque sin arrastre marca la altitud
    let arrastre: { x: number; y: number; giro: number; inclinacion: number; movio: boolean } | null = null
    const posicion = (ev: PointerEvent) => {
      const r = lienzo.getBoundingClientRect()
      return [ev.clientX - r.left, ev.clientY - r.top] as const
    }
    lienzo.addEventListener('pointerdown', (ev) => {
      const e = escena.current
      if (!e || ev.button) return
      lienzo.setPointerCapture(ev.pointerId)
      arrastre = { x: ev.clientX, y: ev.clientY, giro: e.vista.giro, inclinacion: e.vista.inclinacion, movio: false }
    })
    lienzo.addEventListener('pointermove', (ev) => {
      const e = escena.current
      if (!e) return
      if (arrastre) {
        const dx = ev.clientX - arrastre.x, dy = ev.clientY - arrastre.y
        if (Math.hypot(dx, dy) > 5) arrastre.movio = true
        if (!arrastre.movio) return
        e.vista.giro = arrastre.giro - dx * 0.35
        if (ev.pointerType === 'mouse') e.vista.inclinacion = Math.min(72, Math.max(14, arrastre.inclinacion + dy * 0.25))
        pedir()
      } else if (ev.pointerType === 'mouse') marcar(e.apuntar(...posicion(ev)))
    })
    const soltar = (ev: PointerEvent) => {
      if (arrastre && !arrastre.movio && ev.type === 'pointerup') marcar(escena.current?.apuntar(...posicion(ev)) ?? null)
      arrastre = null
    }
    lienzo.addEventListener('pointerup', soltar)
    lienzo.addEventListener('pointercancel', soltar)
    lienzo.addEventListener('pointerleave', (ev) => ev.pointerType === 'mouse' && !arrastre && marcar(null))

    return () => {
      vivo = false
      cancelAnimationFrame(cuadro)
      limpiar.forEach((f) => f())
      escena.current?.destruir()
      escena.current = null
      lienzo.remove()
    }
  }, [])

  useEffect(() => pintar.current(), [hora])

  // Amanecer y anochecer de hoy, para pintar la barra
  const barra = useMemo(() => {
    const horas = Array.from({ length: 289 }, (_, i) => i / 12)
    const dia = horas.filter((h) => posicionSol(h).alt > -0.83)
    return { '--sale': `${(dia[0] / 24) * 100}%`, '--entra': `${(dia[dia.length - 1] / 24) * 100}%` } as React.CSSProperties
  }, [])

  const girar = (grados: number) => {
    if (!escena.current) return
    escena.current.vista.giro += grados
    pintar.current()
  }

  return (
    <div className="relieve" data-estado={estado}>
      <div className="relieve-marco" ref={marco} role="img" aria-label="Maqueta en relieve del Valle del Mantaro, con Jauja, Concepción, Huancayo y el nevado Huaytapallana.">
        {estado === 'imagen' && <img src="/relieve/valle.webp" alt="" />}
        <div className="etiquetas" aria-hidden="true" hidden={estado !== 'listo'}>
          {LUGARES.map((l, i) => (
            <span key={l.nombre} className="etiqueta" ref={(el) => void (etiquetas.current[i] = el)}>
              <b>{l.nombre}</b>
            </span>
          ))}
          <span className="mira" ref={mira} hidden={!punto} />
        </div>
      </div>
      <div className="relieve-panel">
        <p className="relieve-lectura" aria-live="polite">
          {punto ? (
            <>
              <strong>{Math.round(punto.altura)} m s. n. m.</strong> {coordenada(punto.lat, ['S', 'N'])}, {coordenada(punto.lon, ['O', 'E'])}
            </>
          ) : estado === 'imagen' ? (
            'Relieve real del Valle del Mantaro.'
          ) : (
            'Relieve real del Valle del Mantaro. Arrástralo para girarlo y toca un cerro para ver su altitud.'
          )}
        </p>
        {estado !== 'imagen' && (
          <div className="relieve-controles">
            <label htmlFor="hora">
              {enVivo ? 'Ahora en el valle' : 'Hora en el valle'} <output htmlFor="hora">{formatoHora(hora)}</output>
            </label>
            <input id="hora" type="range" min="0" max="24" step="0.1" value={hora} style={barra} aria-valuetext={formatoHora(hora)} onChange={(ev) => ponerHora(Number(ev.target.value))} />
            <div className="relieve-botones">
              <button type="button" onClick={() => girar(-20)} aria-label="Girar a la izquierda">↺</button>
              <button type="button" onClick={() => girar(20)} aria-label="Girar a la derecha">↻</button>
              <button type="button" onClick={() => ponerHora(null)} disabled={enVivo}>Hora real</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
