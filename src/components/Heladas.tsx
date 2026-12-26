import { riesgoHelada, useClima } from '../clima'

const dia = (fecha: string) => new Intl.DateTimeFormat('es-PE', { weekday: 'long', timeZone: 'UTC' }).format(new Date(fecha))

export default function Heladas() {
  const clima = useClima()
  if (clima === null) return null
  return (
    <div className="heladas">
      <h4>Heladas en Concepción, en vivo</h4>
      <ul>
        {(clima?.dias ?? [0, 1, 2]).map((d, i) =>
          typeof d === 'number' ? (
            <li key={d} className="vacio" />
          ) : (
            <li key={d.fecha} data-riesgo={riesgoHelada(d.min)}>
              <span>{i === 0 ? 'Hoy' : dia(d.fecha)}</span>
              <strong>{d.min.toFixed(1)} °C</strong>
              <span className="riesgo">Riesgo {riesgoHelada(d.min)}</span>
            </li>
          ),
        )}
      </ul>
      <p>Temperatura mínima de cada día, con la regla que usa AgroConecta: a 0 °C o menos el riesgo es alto; hasta 3 °C, moderado.</p>
    </div>
  )
}
