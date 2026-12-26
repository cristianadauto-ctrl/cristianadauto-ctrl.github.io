import { useSyncExternalStore } from 'react'
import { horaPeru, posicionSol } from './relieve/sol'

/**
 * Una sola idea manda en todo el sitio: qué hora es en el valle.
 * `fija` es null mientras se usa la hora real; el control de la portada o el
 * botón Día/Noche la cambian. El tema claro u oscuro sale de la altura del sol.
 */
const CLAVE = 'hora-valle'
let fija: number | null = leer()
let actual = horaPeru()
const oyentes = new Set<() => void>()

function leer(): number | null {
  try {
    const n = parseFloat(localStorage.getItem(CLAVE) ?? '')
    return n >= 0 && n <= 24 ? n : null
  } catch {
    return null
  }
}

export const esDeNoche = (hora: number) => posicionSol(hora).alt < -1.5

function aplicar() {
  const noche = esDeNoche(fija ?? actual)
  document.documentElement.dataset.tema = noche ? 'noche' : 'dia'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', noche ? '#0a1315' : '#edf1ef')
  oyentes.forEach((avisar) => avisar())
}

export function ponerHora(hora: number | null) {
  fija = hora
  try {
    if (hora === null) localStorage.removeItem(CLAVE)
    else localStorage.setItem(CLAVE, hora.toFixed(2))
  } catch {
    // Sin almacenamiento: el cambio vale solo para esta visita
  }
  aplicar()
}

export function alternarTema() {
  const quiereNoche = !esDeNoche(fija ?? actual)
  // Si la hora real ya da ese tema, volvemos a la hora real
  ponerHora(esDeNoche(actual) === quiereNoche ? null : quiereNoche ? 20 : 9)
}

export function iniciarHora() {
  aplicar()
  setInterval(() => {
    actual = horaPeru()
    if (fija === null) aplicar()
  }, 30_000)
}

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export function useHora() {
  const hora = useSyncExternalStore(suscribir, () => fija ?? actual)
  const enVivo = useSyncExternalStore(suscribir, () => fija === null)
  return { hora, enVivo, noche: esDeNoche(hora) }
}
