import { useEffect, useState } from 'react'
import { CONCEPCION } from './relieve/sol'

export interface Clima {
  ahora: number
  dias: { fecha: string; min: number }[]
}

let pedido: Promise<Clima> | null = null

function pedirClima(): Promise<Clima> {
  const consulta = new URLSearchParams({
    latitude: String(CONCEPCION.lat),
    longitude: String(CONCEPCION.lon),
    current: 'temperature_2m',
    daily: 'temperature_2m_min',
    timezone: 'America/Lima',
    forecast_days: '3',
  })
  return fetch(`https://api.open-meteo.com/v1/forecast?${consulta}`, { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((d) => ({
      ahora: d.current.temperature_2m,
      dias: d.daily.time.map((fecha: string, i: number) => ({ fecha, min: d.daily.temperature_2m_min[i] })),
    }))
}

/** undefined = cargando, null = no disponible */
export function useClima() {
  const [clima, setClima] = useState<Clima | null | undefined>()
  useEffect(() => {
    let vigente = true
    pedido ??= pedirClima()
    pedido.then(
      (c) => vigente && setClima(c),
      () => {
        pedido = null
        if (vigente) setClima(null)
      },
    )
    return () => {
      vigente = false
    }
  }, [])
  return clima
}

/** La misma regla que usa el backend de AgroConecta (clima.service.js) */
export function riesgoHelada(min: number): 'alto' | 'moderado' | 'bajo' {
  if (min <= 0) return 'alto'
  if (min <= 3) return 'moderado'
  return 'bajo'
}
