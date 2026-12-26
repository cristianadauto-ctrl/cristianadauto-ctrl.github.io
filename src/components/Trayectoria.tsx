import { TRAYECTORIA } from '../data/trayectoria'

export default function Trayectoria() {
  return (
    <ol className="etapas">
      {TRAYECTORIA.map((e) => (
        <li key={e.titulo + e.fechas}>
          <p className="etapa-fechas">{e.fechas}</p>
          <div>
            <h3>{e.titulo}</h3>
            <p className="etapa-datos">{e.quien}. {e.lugar}.</p>
          </div>
          <p>{e.detalle}</p>
        </li>
      ))}
    </ol>
  )
}
