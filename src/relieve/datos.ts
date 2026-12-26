/** Relieve real del valle: malla de 384 x 285 alturas (≈226 m por celda). */
export const ANCHO = 384
export const ALTO = 285
export const LIMITES = { oeste: -75.72, este: -74.92, norte: -11.68, sur: -12.26 }

export const LUGARES = [
  { nombre: 'Jauja', lat: -11.7758, lon: -75.4966, luz: 0.7 },
  { nombre: 'Concepción', lat: -11.9176, lon: -75.314, luz: 0.6 },
  { nombre: 'Huancayo', lat: -12.0687, lon: -75.2103, luz: 1.5 },
  { nombre: 'Huaytapallana', lat: -11.9087, lon: -75.0537, luz: 0 },
]

export async function cargarAlturas(url: string): Promise<Float32Array> {
  const respuesta = await fetch(url)
  if (!respuesta.ok || !respuesta.body) throw new Error(`relieve: HTTP ${respuesta.status}`)
  const plano = respuesta.body.pipeThrough(new DecompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(plano).arrayBuffer())

  const n = ANCHO * ALTO
  if (bytes.length !== n * 2) throw new Error('relieve: archivo incompleto')
  const alturas = new Float32Array(n)
  const crudo = new Int32Array(n)
  for (let k = 0; k < n; k++) {
    // Cada fila arranca desde la celda de arriba; el resto, desde la anterior
    const previo = k % ANCHO ? crudo[k - 1] : k ? crudo[k - ANCHO] : 0
    crudo[k] = (previo + (bytes[k] << 8) + bytes[n + k]) & 65535
    alturas[k] = 2000 + crudo[k] / 2
  }
  return alturas
}
