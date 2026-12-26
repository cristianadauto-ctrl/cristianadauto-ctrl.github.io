/** Cubicación de una ruma con los mismos pasos que mi macro de Deswik. Medidas en metros. */
export type Codigo = 'BAS' | 'SUP' | 'STACIO'
export interface PuntoRuma { n: string; x: number; y: number; z: number; cod: Codigo }
export type Triangulo = [number, number, number]

const LADO_MAX = 2.5
const PICO_RADIO = 1.5
const PICO_ALTO = 1
const PICO_GRUPO = 0.2

/** Azar repetible, para que la ruma de ejemplo sea siempre la misma */
function azar(semilla: number) {
  let s = semilla
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const CONOS = [{ x: -2.6, y: -0.2, alto: 4.1 }, { x: 3.2, y: 0.9, alto: 3.1 }]
const TALUD = 0.72
const alturaEn = (x: number, y: number) => Math.max(...CONOS.map((c) => c.alto - TALUD * Math.hypot(x - c.x, y - c.y)))

/** Ruma inventada: dos conos que se tocan, dos estaciones y una estaca clavada en el mineral */
export function rumaDeEjemplo(): PuntoRuma[] {
  const r = azar(7)
  const p: PuntoRuma[] = []
  const pon = (x: number, y: number, z: number, cod: Codigo, n = String(p.length + 1)) => p.push({ n, x, y, z: 100 + z, cod })
  pon(-9.6, -5.2, 1.52, 'STACIO', 'E1')
  pon(8.8, -4.6, 1.48, 'STACIO', 'E2')
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    let d = 0
    while (alturaEn(d * Math.cos(a), 0.3 + d * Math.sin(a)) > 0) d += 0.02
    pon(d * Math.cos(a), 0.3 + d * Math.sin(a), (r() - 0.5) * 0.06, 'BAS')
  }
  for (let x = -9; x <= 9; x += 0.72)
    for (let y = -7; y <= 7; y += 0.72) {
      const px = x + (r() - 0.5) * 0.4, py = y + (r() - 0.5) * 0.4
      const h = alturaEn(px, py)
      if (h > 0.3) pon(px, py, h + (r() - 0.5) * 0.12, 'SUP')
    }
  pon(3.9, -0.4, alturaEn(3.9, -0.4) + 1.7, 'SUP')
  return p
}

export const mediana = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]

/** Aparta las estaciones y los picos aislados: puntos muy por encima de sus vecinos */
export function limpiar(puntos: PuntoRuma[]) {
  const usados: PuntoRuma[] = []
  const fuera: { punto: PuntoRuma; motivo: string }[] = []
  const medidos = puntos.filter((p) => p.cod !== 'STACIO')
  for (const p of puntos) {
    if (p.cod === 'STACIO') { fuera.push({ punto: p, motivo: 'estación' }); continue }
    if (p.cod === 'SUP') {
      const vecinos = medidos.filter((q) => {
        const d = Math.hypot(q.x - p.x, q.y - p.y)
        return d <= PICO_RADIO && d > PICO_GRUPO
      })
      if (vecinos.length >= 5 && p.z - mediana(vecinos.map((q) => q.z)) > PICO_ALTO) { fuera.push({ punto: p, motivo: 'pico aislado' }); continue }
    }
    usados.push(p)
  }
  return { usados, fuera }
}

const areaDoble = (a: PuntoRuma, b: PuntoRuma, c: PuntoRuma) => (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)

/** Lados que pertenecen a un solo triángulo: el contorno */
export function contorno(tri: Triangulo[]) {
  const cuenta = new Map<string, [number, number]>()
  for (const t of tri)
    for (let i = 0; i < 3; i++) {
      const a = t[i], b = t[(i + 1) % 3]
      const inverso = `${b}_${a}`
      if (cuenta.has(inverso)) cuenta.delete(inverso)
      else cuenta.set(`${a}_${b}`, [a, b])
    }
  return [...cuenta.values()]
}

/** Triangulación de Delaunay (Bowyer-Watson) sin los triángulos largos del borde */
export function triangular(p: PuntoRuma[]): Triangulo[] {
  const n = p.length
  const extra = [[-1e4, -1e4], [1e4, -1e4], [0, 1e4]].map(([x, y]) => ({ n: '', x, y, z: 0, cod: 'SUP' as Codigo }))
  const v = [...p, ...extra]
  const crear = (a: number, b: number, c: number) => {
    const t: Triangulo = areaDoble(v[a], v[b], v[c]) > 0 ? [a, b, c] : [a, c, b]
    const [A, B, C] = t.map((i) => v[i])
    const d = 2 * areaDoble(A, B, C)
    const bx = B.x - A.x, by = B.y - A.y, cx = C.x - A.x, cy = C.y - A.y
    const ux = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d
    const uy = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d
    return { t, x: A.x + ux, y: A.y + uy, r2: ux * ux + uy * uy }
  }
  let red = [crear(n, n + 1, n + 2)]
  for (let i = 0; i < n; i++) {
    const dentro = red.filter((c) => (v[i].x - c.x) ** 2 + (v[i].y - c.y) ** 2 < c.r2)
    const borde = contorno(dentro.map((c) => c.t))
    red = red.filter((c) => !dentro.includes(c))
    for (const [a, b] of borde) if (Math.abs(areaDoble(v[a], v[b], v[i])) > 1e-9) red.push(crear(a, b, i))
  }
  let tri = red.map((c) => c.t).filter((t) => t.every((i) => i < n))
  for (;;) {
    const largos = new Set(contorno(tri).filter(([a, b]) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y) > LADO_MAX).map(([a, b]) => `${a}_${b}`))
    if (!largos.size) return tri
    tri = tri.filter((t) => !t.some((a, i) => largos.has(`${a}_${t[(i + 1) % 3]}`)))
  }
}

/** Volumen entre la superficie y una base plana; lo que queda debajo de la base no suma */
export function volumen(p: PuntoRuma[], tri: Triangulo[], base: number) {
  let total = 0
  for (const [a, b, c] of tri) {
    const area = Math.abs(areaDoble(p[a], p[b], p[c])) / 2
    const [h, m, l] = [p[a].z - base, p[b].z - base, p[c].z - base].sort((x, y) => y - x)
    if (l >= 0) total += (area * (h + m + l)) / 3
    else if (h <= 0) continue
    else if (m <= 0) total += (area * h ** 3) / (3 * (h - m) * (h - l))
    else total += area * ((h + m + l) / 3 - l ** 3 / (3 * (h - l) * (m - l)))
  }
  return total
}

export const areaPlanta = (p: PuntoRuma[], tri: Triangulo[]) => tri.reduce((s, [a, b, c]) => s + Math.abs(areaDoble(p[a], p[b], p[c])) / 2, 0)
