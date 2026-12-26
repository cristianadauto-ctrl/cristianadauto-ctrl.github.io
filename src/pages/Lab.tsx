import { useState } from 'react'
import Pagina from '../components/Pagina'
import Terminal from '../components/Terminal'
import { DRONES } from '../data/drones'
import { gsd, subred } from '../red'

export default function Lab() {
  const [dron, setDron] = useState(0)
  const [altura, setAltura] = useState(80)
  const [ip, setIp] = useState('192.168.10.37')
  const [prefijo, setPrefijo] = useState(26)
  const cm = gsd(altura, DRONES[dron])
  const red = subred(ip, prefijo)

  return (
    <Pagina>
      <section className="seccion primera">
        <h1>Laboratorio</h1>
        <p className="entrada">Dos calculadoras, una para vuelos de dron y otra para redes, y una terminal para curiosear.</p>
        <div className="herramienta">
          <div>
            <h2>¿Qué detalle tendrá mi foto aérea?</h2>
            <label>Dron
              <select value={dron} onChange={(e) => setDron(Number(e.target.value))}>
                {DRONES.map((d, i) => <option key={d.nombre} value={i}>{d.nombre}</option>)}
              </select>
            </label>
            <label>Altura de vuelo: {altura} m
              <input type="range" min="30" max="150" step="5" value={altura} onChange={(e) => setAltura(Number(e.target.value))} />
            </label>
          </div>
          <div className="resultado" aria-live="polite">
            <p className="cifra">{cm.toFixed(2)} <span>cm por píxel</span></p>
            <p>Cada foto cubre {Math.round((cm * DRONES[dron].anchoPx) / 100)} m de ancho en el terreno.</p>
          </div>
        </div>
        <div className="herramienta">
          <div>
            <h2>¿En qué subred cae esta IP?</h2>
            <label>Dirección IPv4
              <input value={ip} onChange={(e) => setIp(e.target.value)} inputMode="decimal" aria-invalid={!red} />
            </label>
            <label>Prefijo: /{prefijo}
              <input type="range" min="8" max="30" value={prefijo} onChange={(e) => setPrefijo(Number(e.target.value))} />
            </label>
          </div>
          <div className="resultado" aria-live="polite">
            {red ? (
              <>
                <p className="cifra">{red.equipos.toLocaleString('es-PE')} <span>equipos</span></p>
                <dl>
                  <div><dt>Red</dt><dd>{red.red}/{prefijo}</dd></div>
                  <div><dt>Máscara</dt><dd>{red.mascara}</dd></div>
                  <div><dt>Equipos</dt><dd>{red.primera} a {red.ultima}</dd></div>
                  <div><dt>Difusión</dt><dd>{red.difusion}</dd></div>
                </dl>
              </>
            ) : (
              <p>Escribe cuatro números de 0 a 255 separados por puntos, como 192.168.10.37.</p>
            )}
          </div>
        </div>
        <h2>Terminal</h2>
        <Terminal />
      </section>
    </Pagina>
  )
}
