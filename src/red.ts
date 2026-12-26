/** Cálculo de subredes IPv4 */
const aTexto = (n: number) => [24, 16, 8, 0].map((b) => (n >>> b) & 255).join('.')

export function subred(ip: string, prefijo: number) {
  const partes = ip.trim().split('.')
  if (partes.length !== 4 || partes.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return null
  const n = partes.reduce((a, p) => ((a << 8) | Number(p)) >>> 0, 0)
  const mascara = (0xffffffff << (32 - prefijo)) >>> 0
  const red = (n & mascara) >>> 0
  const difusion = (red | ~mascara) >>> 0
  return {
    red: aTexto(red),
    mascara: aTexto(mascara),
    primera: aTexto(red + 1),
    ultima: aTexto(difusion - 1),
    difusion: aTexto(difusion),
    equipos: 2 ** (32 - prefijo) - 2,
  }
}

/** Centímetros de terreno que cubre cada píxel de la foto */
export function gsd(alturaM: number, d: { sensorMm: number; focalMm: number; anchoPx: number }) {
  return (alturaM * 100 * d.sensorMm) / (d.focalMm * d.anchoPx)
}

/** Reparte pasadas y disparos para cubrir un terreno con el solape pedido. Medidas en metros. */
export function planVuelo(largo: number, ancho: number, foto: { ancho: number; alto: number }, solape: number) {
  const repartir = (total: number, cubre: number) => {
    if (cubre >= total) return [total / 2]
    const n = Math.ceil((total - cubre) / (cubre * (1 - solape)) - 1e-9) + 1
    return Array.from({ length: n }, (_, i) => cubre / 2 + (i * (total - cubre)) / (n - 1))
  }
  const pasadas = repartir(ancho, foto.ancho)
  const disparos = repartir(largo, foto.alto)
  return { pasadas, disparos, fotos: pasadas.length * disparos.length }
}
