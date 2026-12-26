/** Posición del sol sobre el Valle del Mantaro para una hora local (UTC-5). */
export const CONCEPCION = { lat: -11.9176, lon: -75.314 }

const RAD = Math.PI / 180

export interface Sol {
  /** Altura sobre el horizonte, en grados */
  alt: number
  /** Azimut desde el norte en sentido horario, en grados */
  az: number
}

export function horaPeru(ahora = new Date()): number {
  return (((ahora.getTime() / 3_600_000 - 5) % 24) + 24) % 24
}

function diaDelAnio(fecha: Date): number {
  return Math.floor((fecha.getTime() - Date.UTC(fecha.getUTCFullYear(), 0, 0)) / 86_400_000)
}

export function posicionSol(hora: number, fecha = new Date()): Sol {
  const dia = diaDelAnio(fecha)
  const b = ((360 / 365) * (dia - 81)) * RAD
  const ecuacionTiempo = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)
  const declinacion = 23.45 * Math.sin(b) * RAD
  const horaSolar = hora + (4 * (CONCEPCION.lon + 75) + ecuacionTiempo) / 60
  const angulo = 15 * (horaSolar - 12) * RAD
  const lat = CONCEPCION.lat * RAD

  const este = -Math.cos(declinacion) * Math.sin(angulo)
  const norte = Math.sin(declinacion) * Math.cos(lat) - Math.cos(declinacion) * Math.cos(angulo) * Math.sin(lat)
  const arriba = Math.sin(lat) * Math.sin(declinacion) + Math.cos(lat) * Math.cos(declinacion) * Math.cos(angulo)

  return { alt: Math.asin(arriba) / RAD, az: (Math.atan2(este, norte) / RAD + 360) % 360 }
}

export function formatoHora(hora: number): string {
  const minutos = Math.floor(hora * 60 + 1e-6) % 1440
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`
}
