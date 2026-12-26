import { useEffect, useMemo, useRef, useState } from 'react'
import { areaPlanta, contorno, limpiar, mediana, rumaDeEjemplo, triangular, volumen } from '../ruma'

const PUNTOS = rumaDeEjemplo()
const PASOS = ['Puntos', 'Superficie', 'Base', 'Volumen'] as const
const VISTAS = [
  { nombre: 'Perspectiva', giro: -28, alza: 30 },
  { nombre: 'Planta', giro: 0, alza: 90 },
  { nombre: 'Lateral', giro: 0, alza: 0 },
]
const EXPLICA = [
  'La estación total entrega puntos con coordenadas. Las dos estaciones y una estaca clavada en la ruma no son mineral, así que se apartan.',
  'Los puntos se unen en triángulos hasta formar la superficie. En el borde se quitan los triángulos con lados de más de 2.5 m.',
  'El contorno baja a la cota del piso y forma la base. Se propone la mediana de los puntos tomados al pie.',
  'El volumen es el sólido que queda entre la superficie y la base, aquí con curvas de nivel cada 25 cm.',
]
const CURVAS = 0.25
type P3 = [number, number, number]

const num = (v: number, d = 2) => v.toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d })

/** Parte de un triángulo que queda por encima de una cota */
function recortar(t: P3[], cota: number) {
  const r: P3[] = []
  t.forEach((a, i) => {
    const b = t[(i + 1) % t.length]
    if (a[2] >= cota) r.push(a)
    if ((a[2] >= cota) !== (b[2] >= cota)) {
      const k = (cota - a[2]) / (b[2] - a[2])
      r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, cota])
    }
  })
  return r
}

/** Cubica una ruma inventada, paso a paso, como lo hago en Deswik */
export default function Ruma() {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const vista = useRef({ giro: VISTAS[0].giro, alza: VISTAS[0].alza })
  const pintar = useRef<() => void>(() => {})
  const [paso, setPaso] = useState(3)
  const [fija, setFija] = useState<number | null>(0)
  const [cm, setCm] = useState(0)

  const m = useMemo(() => {
    const { usados, fuera } = limpiar(PUNTOS)
    const tri = triangular(usados)
    const piso = mediana(usados.filter((p) => p.cod === 'BAS').map((p) => p.z))
    return { usados, fuera, tri, piso, borde: contorno(tri), area: areaPlanta(usados, tri) }
  }, [])
  const base = m.piso + cm / 100
  const propuesto = useMemo(() => volumen(m.usados, m.tri, m.piso), [m])
  const vol = useMemo(() => volumen(m.usados, m.tri, base), [m, base])

  useEffect(() => {
    const c = lienzo.current!
    const g = c.getContext('2d')!
    let cuadro = 0

    const dibujar = () => {
      cuadro = 0
      const ancho = c.clientWidth, alto = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
      if (!ancho) return
      if (c.width !== Math.round(ancho * dpr) || c.height !== Math.round(alto * dpr)) {
        c.width = Math.round(ancho * dpr)
        c.height = Math.round(alto * dpr)
      }
      const css = getComputedStyle(c)
      const color = (n: string) => css.getPropertyValue(n).trim()
      const tinta = color('--tinta'), agua = color('--agua'), tenue = color('--tinta-2'), hoja = color('--hoja')
      const noche = document.documentElement.dataset.tema === 'noche'
      const a = (vista.current.giro * Math.PI) / 180, e = (vista.current.alza * Math.PI) / 180
      const [ca, sa, ce, se] = [Math.cos(a), Math.sin(a), Math.cos(e), Math.sin(e)]
      const k = Math.min(ancho / 20.4, alto / (15 * se + 4.6 * ce + 0.6))
      const cx = ancho / 2, cy = alto / 2 + 1.7 * ce * k
      const pro = ([x, y, z]: P3) => [cx + (x * ca - y * sa) * k, cy - ((x * sa + y * ca) * se + (z - m.piso) * ce) * k] as const
      const fondo = ([x, y, z]: P3) => (x * sa + y * ca) * ce - (z - m.piso) * se
      const v3 = (i: number): P3 => [m.usados[i].x, m.usados[i].y, m.usados[i].z]
      const trazar = (ps: P3[], cerrar = true) => {
        g.beginPath()
        ps.forEach((p, i) => {
          const [x, y] = pro(p)
          if (i) g.lineTo(x, y)
          else g.moveTo(x, y)
        })
        if (cerrar) g.closePath()
      }
      const gris = (t: P3[]) => {
        const [p, q, r] = t
        const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
        const luz = Math.max(0, (n[0] * -0.55 + n[1] * 0.35 + n[2] * 0.76) / Math.hypot(...n))
        const s = noche ? 28 + luz * 44 : 40 + luz * 44
        return `hsl(150 6% ${s}%)`
      }

      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, ancho, alto)
      g.lineJoin = 'round'

      if (paso >= 2) {
        // La base, con el contorno de la ruma bajado a la cota elegida
        g.beginPath()
        const sigue = new Map(m.borde)
        const [ini] = m.borde[0]
        for (let i = ini, n = 0; n < m.borde.length; i = sigue.get(i)!, n++) {
          const [x, y] = pro([m.usados[i].x, m.usados[i].y, base])
          if (n) g.lineTo(x, y)
          else g.moveTo(x, y)
        }
        g.closePath()
        g.globalAlpha = 0.3
        g.fillStyle = agua
        g.fill()
        g.globalAlpha = 1
        g.strokeStyle = agua
        g.lineWidth = 2
        g.stroke()
      }

      if (paso === 1 || paso === 3) {
        const solido = paso === 3
        const caras = m.tri.map((t) => t.map(v3))
        if (solido && cm < 0)
          for (const [i, j] of m.borde) {
            const p = v3(i), q = v3(j)
            caras.push([p, [p[0], p[1], base], [q[0], q[1], base], q])
          }
        caras
          .map((t) => ({ t, d: t.reduce((s, p) => s + fondo(p), 0) / t.length }))
          .sort((p, q) => q.d - p.d)
          .forEach(({ t }) => {
            const visible = solido ? recortar(t, base) : t
            if (visible.length < 3) return
            trazar(visible)
            g.fillStyle = gris(t)
            g.fill()
            g.strokeStyle = solido ? g.fillStyle : tinta
            g.globalAlpha = solido ? 1 : 0.45
            g.lineWidth = solido ? 0.8 : 0.7
            g.stroke()
            g.globalAlpha = 1
            if (!solido) return
            const zs = t.map((p) => p[2])
            g.strokeStyle = noche ? '#0a1315' : '#14211e'
            g.lineWidth = 0.9
            for (let n = Math.ceil((Math.min(...zs) - base) / CURVAS); base + n * CURVAS < Math.max(...zs); n++) {
              if (n < 1) continue
              const cota = base + n * CURVAS
              const corte = recortar(t, cota).filter((p) => p[2] === cota)
              if (corte.length < 2) continue
              trazar(corte, false)
              g.stroke()
            }
          })
      }

      if (paso === 0 || paso === 2) {
        const disco = (p: P3, r: number) => {
          const [x, y] = pro(p)
          g.beginPath()
          g.arc(x, y, r, 0, 7)
          g.fill()
        }
        const r = ancho < 500 ? 1.7 : 2.3
        for (const p of m.usados) {
          if (paso === 2 && p.cod !== 'BAS') continue
          g.fillStyle = p.cod === 'BAS' ? agua : tinta
          disco([p.x, p.y, p.z], p.cod === 'BAS' ? r + 0.6 : r)
        }
        if (paso === 0) {
          g.font = `600 ${ancho < 500 ? 12 : 14}px ${css.fontFamily}`
          for (const { punto: p, motivo } of m.fuera) {
            const [x, y] = pro([p.x, p.y, p.z])
            g.strokeStyle = tinta
            g.lineWidth = 2
            g.beginPath()
            g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5)
            g.stroke()
            const texto = motivo === 'estación' ? 'Estación' : 'Estaca'
            g.textAlign = x < 60 ? 'left' : x > ancho - 60 ? 'right' : 'center'
            const tx = x < 60 ? x - 5 : x > ancho - 60 ? x + 5 : x
            g.strokeStyle = hoja
            g.lineWidth = 4
            g.strokeText(texto, tx, y - 12)
            g.fillStyle = tenue
            g.fillText(texto, tx, y - 12)
          }
        }
      }
    }
    const pedir = () => { cuadro ||= requestAnimationFrame(dibujar) }
    pintar.current = pedir
    pedir()
    const medidas = new ResizeObserver(pedir)
    medidas.observe(c)
    const tema = new MutationObserver(pedir)
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })
    return () => {
      cancelAnimationFrame(cuadro)
      medidas.disconnect()
      tema.disconnect()
    }
  }, [m, paso, base, cm])

  const mirar = (i: number) => {
    vista.current = { giro: VISTAS[i].giro, alza: VISTAS[i].alza }
    setFija(i)
    pintar.current()
  }

  const arrastre = useRef<{ x: number; y: number; giro: number; alza: number } | null>(null)
  const cambio = vol - propuesto

  return (
    <div className="ruma">
      <h4>Cubica una ruma</h4>
      <div className="selector" role="group" aria-label="Pasos del cálculo">
        {PASOS.map((p, i) => <button key={p} type="button" aria-pressed={i === paso} onClick={() => setPaso(i)}>{i + 1}. {p}</button>)}
      </div>
      <div className="ruma-vista">
        <canvas
          ref={lienzo}
          role="img"
          aria-label={`Ruma de ejemplo en 3D, paso ${paso + 1}: ${PASOS[paso]}`}
          onPointerDown={(ev) => {
            if (ev.button) return
            ev.currentTarget.setPointerCapture(ev.pointerId)
            arrastre.current = { x: ev.clientX, y: ev.clientY, ...vista.current }
          }}
          onPointerMove={(ev) => {
            const d = arrastre.current
            if (!d || Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 4) return
            vista.current.giro = d.giro - (ev.clientX - d.x) * 0.4
            if (ev.pointerType === 'mouse') vista.current.alza = Math.min(90, Math.max(0, d.alza + (ev.clientY - d.y) * 0.3))
            setFija(null)
            pintar.current()
          }}
          onPointerUp={() => (arrastre.current = null)}
          onPointerCancel={() => (arrastre.current = null)}
        />
        <div className="selector chico" role="group" aria-label="Vista">
          {VISTAS.map((v, i) => <button key={v.nombre} type="button" aria-pressed={i === fija} onClick={() => mirar(i)}>{v.nombre}</button>)}
        </div>
      </div>
      <div className="ruma-datos">
        <p className="ruma-paso">{EXPLICA[paso]}</p>
        <label>Cota de la base: {num(base)} m
          <input type="range" min="-20" max="20" step="1" value={cm} aria-valuetext={`${num(base)} metros`} onChange={(ev) => { setCm(Number(ev.target.value)); if (paso < 2) setPaso(3) }} />
        </label>
        <dl aria-live="polite">
          <div><dt>Volumen</dt><dd>{num(vol)} m³</dd></div>
          <div><dt>Área de la base</dt><dd>{num(m.area)} m²</dd></div>
          <div><dt>Puntos usados</dt><dd>{m.usados.length} de {PUNTOS.length}</dd></div>
        </dl>
        <p className="ruma-cambio">
          {cm === 0
            ? 'Mueve la cota: un piso mal medido cambia el resultado más de lo que parece.'
            : `Con el piso ${Math.abs(cm)} cm más ${cm > 0 ? 'arriba' : 'abajo'}, el volumen ${cambio > 0 ? 'sube' : 'baja'} ${num(Math.abs(cambio), 1)} m³ (${num((Math.abs(cambio) / propuesto) * 100, 1)} %).`}
        </p>
      </div>
      <details className="formula ruma-registro">
        <summary>Dato adicional: una macro para este cálculo</summary>
        <p>Automaticé estos pasos con una macro en VB.NET. En dos rumas que ya estaban calculadas a mano, la diferencia fue menor de 3 %. Al terminar deja este registro:</p>
        <pre>{[
          `=== EJEMPLO : ${PUNTOS.length} puntos leidos`,
          ...m.fuera.map(({ punto: p, motivo }) => motivo === 'estación' ? `  excluido (estacion/referencia): ${p.n} ${p.cod}` : `  descartado (pico aislado): punto ${p.n} (${p.cod}) Z=${p.z.toFixed(3)}`),
          `  usados=${m.usados.length} descartados=${m.fuera.length}`,
          `  BASE PLANA a cota ${base.toFixed(3)}`,
          `  contorno: ${m.borde.length} vertices, area=${m.area.toFixed(2)}`,
          `  VOLUMEN = ${vol.toFixed(3)} m3`,
        ].join('\n')}</pre>
      </details>
      <p className="aviso-datos">Ruma inventada para este portafolio. Las medidas y los modelos reales son de los clientes y no se publican.</p>
    </div>
  )
}
