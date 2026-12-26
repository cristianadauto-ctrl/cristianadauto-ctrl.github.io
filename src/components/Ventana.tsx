import { useState } from 'react'

interface Vista { nombre: string; src: string; alt: string }

/** Capturas de un programa de computadora: se elige una pantalla y se ve en grande */
export default function Ventana({ titulo, vistas, alto, aviso = 'Captura con datos de demostración.' }: { titulo: string; vistas: Vista[]; alto: number; aviso?: string }) {
  const [i, setI] = useState(0)
  const v = vistas[i]
  return (
    <div className="ventana">
      <div className="selector" role="group" aria-label={titulo}>
        {vistas.map((x, n) => (
          <button key={x.nombre} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.nombre}</button>
        ))}
      </div>
      <div className="ventana-marco" tabIndex={0} role="group" aria-label={`Captura: ${v.nombre}`}>
        <img src={v.src} alt={v.alt} width="1600" height={alto} loading="lazy" />
      </div>
      <p className="aviso-datos">{aviso} <a href={v.src} target="_blank" rel="noreferrer">Ver en grande</a></p>
    </div>
  )
}
