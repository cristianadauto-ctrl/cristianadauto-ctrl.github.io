import { useState } from 'react'

// Precios de ejemplo: no son las tarifas de la empresa
const LINEAS = [
  { id: 'equipo', nombre: 'Manipulador telescópico', unidad: ['hora', 'horas'], precio: 30, max: 240, paso: 10 },
  { id: 'grua', nombre: 'Grúa de 40 toneladas', unidad: ['día', 'días'], precio: 800, max: 15, paso: 1 },
  { id: 'traslado', nombre: 'Traslado en cama baja', unidad: ['viaje', 'viajes'], precio: 350, max: 6, paso: 1 },
]
const IGV = 0.18
const DETRACCION = 0.04

const dolares = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const usd = (n: number) => `US$ ${dolares.format(n)}`

/** Las mismas cuentas de la plantilla de Excel: cantidad por precio, IGV, total y detracción */
export default function Cotizador() {
  const [cantidad, setCantidad] = useState<Record<string, number>>({ equipo: 180, grua: 0, traslado: 1 })
  const subtotal = LINEAS.reduce((s, l) => s + l.precio * cantidad[l.id], 0)
  const total = subtotal * (1 + IGV)
  const detraccion = total * DETRACCION
  return (
    <div className="cotizador">
      <div>
        <h4>Arma una cotización</h4>
        {LINEAS.map((l) => (
          <label key={l.id}>
            <span>{l.nombre}: {cantidad[l.id]} {l.unidad[cantidad[l.id] === 1 ? 0 : 1]}</span>
            <b>{usd(l.precio * cantidad[l.id])}</b>
            <input type="range" min="0" max={l.max} step={l.paso} value={cantidad[l.id]}
              onChange={(e) => setCantidad({ ...cantidad, [l.id]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <dl aria-live="polite">
        <div><dt>Subtotal</dt><dd>{usd(subtotal)}</dd></div>
        <div><dt>IGV, 18 %</dt><dd>{usd(subtotal * IGV)}</dd></div>
        <div className="total"><dt>Total</dt><dd>{usd(total)}</dd></div>
        <div><dt>Detracción, 4 %</dt><dd>{usd(detraccion)}</dd></div>
        <div><dt>Queda por transferir</dt><dd>{usd(total - detraccion)}</dd></div>
      </dl>
      <p className="aviso-datos">Hace las mismas cuentas que la plantilla de Excel de la empresa, con precios de ejemplo.</p>
    </div>
  )
}
