import { useState } from 'react'
import { DRONES } from '../data/drones'
import { gsd, planVuelo } from '../red'

const LARGO = 300
const ANCHO = 160
const dron = DRONES[0]

/** Calcula las pasadas y fotos de un vuelo de ejemplo con las mismas cuentas del laboratorio */
export default function PlanVuelo() {
  const [altura, setAltura] = useState(80)
  const [solape, setSolape] = useState(70)
  const cm = gsd(altura, dron)
  const foto = { ancho: (cm * dron.anchoPx) / 100, alto: (cm * dron.altoPx) / 100 }
  const plan = planVuelo(LARGO, ANCHO, foto, solape / 100)
  const [inicio, fin] = [plan.disparos[0], plan.disparos[plan.disparos.length - 1]]
  const ruta = plan.pasadas.map((y, i) => {
    const [a, b] = i % 2 ? [fin, inicio] : [inicio, fin]
    return `${i ? 'L' : 'M'}${a} ${y}L${b} ${y}`
  }).join('')
  return (
    <div className="vuelo">
      <h4>Prueba a planificar un vuelo</h4>
      <svg viewBox={`-14 -14 ${LARGO + 28} ${ANCHO + 28}`} role="img" aria-label={`Terreno de ${LARGO} por ${ANCHO} metros con ${plan.pasadas.length} pasadas y ${plan.fotos} fotos`}>
        <rect className="terreno" width={LARGO} height={ANCHO} />
        <rect className="huella" x={plan.disparos[0] - foto.alto / 2} y={plan.pasadas[0] - foto.ancho / 2} width={foto.alto} height={foto.ancho} />
        <path d={ruta} />
        {plan.pasadas.flatMap((y) => plan.disparos.map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />))}
      </svg>
      <div className="vuelo-datos">
      <div className="vuelo-controles">
        <label>Altura: {altura} m
          <input type="range" min="40" max="120" step="5" value={altura} onChange={(e) => setAltura(Number(e.target.value))} />
        </label>
        <label>Solape entre fotos: {solape} %
          <input type="range" min="60" max="85" step="5" value={solape} onChange={(e) => setSolape(Number(e.target.value))} />
        </label>
      </div>
      <dl aria-live="polite">
        <div><dt>Cada píxel</dt><dd>{cm.toFixed(1)} cm</dd></div>
        <div><dt>Pasadas</dt><dd>{plan.pasadas.length}</dd></div>
        <div><dt>Fotos</dt><dd>{plan.fotos}</dd></div>
      </dl>
      </div>
      <p className="aviso-datos">Terreno de ejemplo de {LARGO} por {ANCHO} m con un {dron.nombre}. No son los datos del trabajo en Namballe.</p>
    </div>
  )
}
