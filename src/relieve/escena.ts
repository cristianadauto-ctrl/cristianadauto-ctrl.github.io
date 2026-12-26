import { RIO } from '../data/rio'
import { ALTO, ANCHO, LIMITES, LUGARES } from './datos'
import type { Sol } from './sol'

// ── Unidades de la escena: 1 = 10 km. x = este, y = arriba, z = sur ──────────
const RAD = Math.PI / 180
const LARGO_X = ((LIMITES.este - LIMITES.oeste) * 111.32 * Math.cos(11.97 * RAD)) / 10
const LARGO_Z = ((LIMITES.norte - LIMITES.sur) * 110.6) / 10
const EXAGERACION = 2.3
const BASE = 1900
const FOV = 26 * RAD
const altoEscena = (metros: number) => ((metros - BASE) / 10_000) * EXAGERACION

export interface Punto {
  lat: number
  lon: number
  altura: number
}
export interface Vista {
  /** Giro y altura de la cámara, en grados */
  giro: number
  inclinacion: number
  /** Desplazamiento del bloque en pantalla (-1 a 1) y escala */
  dx: number
  dy: number
  escala: number
}

type Mat4 = Float32Array
type Vec3 = [number, number, number]

const VERTICE = `#version 300 es
layout(location=0) in vec3 a_pos;      // x, altura en metros, z
layout(location=1) in vec3 a_normal;
uniform mat4 u_vp; uniform float u_subida; uniform vec3 u_k; // base, factor, medio
out float v_h; out vec3 v_n; out vec2 v_xz;
void main(){
  float h = mix(u_k.z, a_pos.y, u_subida);
  v_h = a_pos.y; v_xz = a_pos.xz;
  v_n = vec3(a_normal.x * u_subida, a_normal.y, a_normal.z * u_subida);
  gl_Position = u_vp * vec4(a_pos.x, (h - u_k.x) * u_k.y, a_pos.z, 1.);
}`

const FRAGMENTO = `#version 300 es
precision highp float;
in float v_h; in vec3 v_n; in vec2 v_xz; out vec4 color;
uniform vec3 u_sol; uniform float u_dia, u_calido, u_pared; uniform vec2 u_tam;
uniform sampler2D u_rio, u_sombra; uniform vec3 u_pueblo[4];

vec3 tinte(float h){
  vec3 c = vec3(.20,.35,.24);
  c = mix(c, vec3(.40,.53,.30), smoothstep(2500.,3200.,h));
  c = mix(c, vec3(.62,.60,.40), smoothstep(3280.,3750.,h));
  c = mix(c, vec3(.61,.50,.38), smoothstep(3750.,4250.,h));
  c = mix(c, vec3(.55,.50,.48), smoothstep(4250.,4700.,h));
  return mix(c, vec3(.97,.98,1.), smoothstep(4850.,5150.,h));
}
float curva(float paso, float grosor){
  float f = v_h / paso, w = fwidth(f);
  float d = abs(fract(f - .5) - .5);
  return (1. - smoothstep(w * grosor, w * (grosor + 1.), d)) * (1. - smoothstep(.25, .6, w));
}
float azar(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }

void main(){
  vec2 uv = v_xz / u_tam + .5;
  vec3 n = normalize(v_n);
  float fina = curva(100., .1), maestra = curva(500., .55);

  if (u_pared > .5) {
    vec3 dia = mix(vec3(.55,.47,.38), vec3(.70,.62,.50), smoothstep(1900., 4200., v_h));
    vec3 noche = mix(vec3(.05,.08,.09), vec3(.09,.14,.15), smoothstep(1900., 4200., v_h));
    vec3 c = mix(noche, dia * (.72 + .28 * abs(n.x)), u_dia);
    color = vec4(mix(c, c * mix(1.9, .74, u_dia), maestra * .8), 1.);
    return;
  }

  float luz = max(dot(n, u_sol), 0.);
  float sombra = texture(u_sombra, uv).r;
  float agua = texture(u_rio, uv).r;

  // Día: tintas de altitud, luz directa y cielo
  vec3 solar = mix(vec3(1.02,.98,.90), vec3(1.62,1.04,.66), u_calido);
  vec3 cielo = mix(vec3(.40,.45,.50), vec3(.36,.37,.50), u_calido);
  vec3 base = mix(tinte(v_h), vec3(.20,.47,.66), agua);
  vec3 dia = base * (cielo * (.65 + .35 * n.y) + solar * luz * sombra);
  dia = mix(dia, dia * .52, fina * .42 + maestra * .5 * (1. - agua));

  // Noche: luz de luna fija y curvas claras
  float luna = max(dot(n, normalize(vec3(-.55,.62,-.45))), 0.);
  vec3 noche = mix(vec3(.025,.055,.068), vec3(.19,.29,.33), luna * luna);
  noche = mix(noche, vec3(.30,.40,.46), smoothstep(4850.,5150.,v_h) * luna);
  noche = mix(noche, vec3(.10,.27,.36), agua);
  noche += vec3(.20,.36,.36) * (fina * .22 + maestra * .42);

  // Luces de los pueblos: más densas hacia el centro
  float brillo = 0., halo = 0.;
  vec2 celda = floor(v_xz * 62.), dentro = fract(v_xz * 62.) - .5;
  for (int i = 0; i < 4; i++) {
    float r = u_pueblo[i].z; if (r <= 0.) continue;
    float d = length(v_xz - u_pueblo[i].xy) / (r * .27);
    halo += exp(-d * d * 1.6) * .30;
    brillo += step(azar(celda + float(i)), exp(-d * d) * .85);
  }
  noche += vec3(1.,.70,.34) * (halo + min(brillo, 1.) * smoothstep(.42, .08, length(dentro)) * (.5 + .5 * azar(celda.yx)));

  color = vec4(pow(mix(noche, dia, u_dia), vec3(.94)), 1.);
}`

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function multiplicar(a: Mat4, b: Mat4): Mat4 {
  const r = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let f = 0; f < 4; f++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += a[k * 4 + f] * b[c * 4 + k]
      r[c * 4 + f] = s
    }
  return r
}

function compilar(gl: WebGL2RenderingContext): WebGLProgram {
  const programa = gl.createProgram()
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const sombreador = gl.createShader(tipo)!
    gl.shaderSource(sombreador, fuente)
    gl.compileShader(sombreador)
    gl.attachShader(programa, sombreador)
  }
  gl.linkProgram(programa)
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programa) ?? 'WebGL')
  return programa
}

const aX = (lon: number) => ((lon - LIMITES.oeste) / (LIMITES.este - LIMITES.oeste) - 0.5) * LARGO_X
const aZ = (lat: number) => ((LIMITES.norte - lat) / (LIMITES.norte - LIMITES.sur) - 0.5) * LARGO_Z

export class Escena {
  private gl: WebGL2RenderingContext
  private programa: WebGLProgram
  private u: Record<string, WebGLUniformLocation | null> = {}
  private vaoTerreno: WebGLVertexArrayObject
  private vaoPared: WebGLVertexArrayObject
  private nTerreno = 0
  private nPared = 0
  private texSombra: WebGLTexture
  private vp: Mat4 = new Float32Array(16)
  private ojo: Vec3 = [0, 0, 0]
  private ejes: { d: Vec3; s: Vec3; u: Vec3 } = { d: [0, 0, -1], s: [1, 0, 0], u: [0, 1, 0] }
  private ancho = 1
  private alto = 1
  private sol: Sol = { alt: 50, az: 90 }
  private solSombra = ''
  subida = 1
  vista: Vista = { giro: 0, inclinacion: 30, dx: 0, dy: 0, escala: 1 }

  constructor(private lienzo: HTMLCanvasElement, private alturas: Float32Array, paso: number) {
    const gl = lienzo.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' })
    if (!gl) throw new Error('Este navegador no tiene WebGL 2')
    this.gl = gl
    this.programa = compilar(gl)
    for (const n of ['u_vp', 'u_subida', 'u_k', 'u_sol', 'u_dia', 'u_calido', 'u_pared', 'u_tam', 'u_rio', 'u_sombra', 'u_pueblo'])
      this.u[n] = gl.getUniformLocation(this.programa, n)
    this.vaoTerreno = gl.createVertexArray()
    this.vaoPared = gl.createVertexArray()
    this.construir(paso)
    this.texturaRio()
    this.texSombra = this.textura(1)
  }

  private h(i: number, j: number) {
    return this.alturas[Math.min(ALTO - 1, Math.max(0, j)) * ANCHO + Math.min(ANCHO - 1, Math.max(0, i))]
  }

  /** Altura interpolada en coordenadas de malla */
  private hSuave(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j
    return (this.h(i, j) * (1 - a) + this.h(i + 1, j) * a) * (1 - b) + (this.h(i, j + 1) * (1 - a) + this.h(i + 1, j + 1) * a) * b
  }

  private construir(paso: number) {
    const { gl } = this
    const columnas = Math.floor((ANCHO - 1) / paso) + 1
    const filas = Math.floor((ALTO - 1) / paso) + 1
    const ii = (c: number) => Math.round((c * (ANCHO - 1)) / (columnas - 1))
    const jj = (f: number) => Math.round((f * (ALTO - 1)) / (filas - 1))
    const px = (i: number) => (i / (ANCHO - 1) - 0.5) * LARGO_X
    const pz = (j: number) => (j / (ALTO - 1) - 0.5) * LARGO_Z
    const celdaX = LARGO_X / (ANCHO - 1), celdaZ = LARGO_Z / (ALTO - 1), k = EXAGERACION / 10_000

    const v = new Float32Array(columnas * filas * 6)
    let p = 0
    for (let f = 0; f < filas; f++)
      for (let c = 0; c < columnas; c++) {
        const i = ii(c), j = jj(f)
        const gx = ((this.h(i + 1, j) - this.h(i - 1, j)) * k) / (2 * celdaX)
        const gz = ((this.h(i, j + 1) - this.h(i, j - 1)) * k) / (2 * celdaZ)
        v.set([px(i), this.h(i, j), pz(j), -gx, 1, -gz], p)
        p += 6
      }
    const idx = new Uint32Array((columnas - 1) * (filas - 1) * 6)
    p = 0
    for (let f = 0; f < filas - 1; f++)
      for (let c = 0; c < columnas - 1; c++) {
        const a = f * columnas + c, b = a + columnas
        idx.set([a, b, a + 1, a + 1, b, b + 1], p)
        p += 6
      }
    this.nTerreno = idx.length
    this.subirMalla(this.vaoTerreno, v, idx)

    // Paredes del bloque, como en una maqueta cortada
    const borde: { i: number; j: number; n: Vec3 }[][] = [
      Array.from({ length: columnas }, (_, c) => ({ i: ii(c), j: 0, n: [0, 0, -1] as Vec3 })),
      Array.from({ length: columnas }, (_, c) => ({ i: ii(c), j: ALTO - 1, n: [0, 0, 1] as Vec3 })),
      Array.from({ length: filas }, (_, f) => ({ i: 0, j: jj(f), n: [-1, 0, 0] as Vec3 })),
      Array.from({ length: filas }, (_, f) => ({ i: ANCHO - 1, j: jj(f), n: [1, 0, 0] as Vec3 })),
    ]
    const vp: number[] = [], ip: number[] = []
    for (const lado of borde)
      lado.forEach(({ i, j, n }, q) => {
        const inicio = vp.length / 6
        vp.push(px(i), this.h(i, j), pz(j), ...n, px(i), BASE, pz(j), ...n)
        if (q < lado.length - 1) ip.push(inicio, inicio + 1, inicio + 2, inicio + 2, inicio + 1, inicio + 3)
      })
    this.nPared = ip.length
    this.subirMalla(this.vaoPared, new Float32Array(vp), new Uint32Array(ip))
    gl.bindVertexArray(null)
  }

  private subirMalla(vao: WebGLVertexArrayObject, vertices: Float32Array, indices: Uint32Array) {
    const { gl } = this
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
  }

  private textura(unidad: number) {
    const { gl } = this
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unidad)
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const eje of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, eje, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    return t
  }

  private texturaRio() {
    const { gl } = this
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = Math.round((2048 * LARGO_Z) / LARGO_X)
    const g = c.getContext('2d')!
    g.fillStyle = '#000'
    g.fillRect(0, 0, c.width, c.height)
    g.strokeStyle = '#fff'
    g.lineWidth = 7
    g.lineJoin = g.lineCap = 'round'
    for (const tramo of RIO) {
      g.beginPath()
      for (const [lon, lat] of tramo) g.lineTo((aX(lon) / LARGO_X + 0.5) * c.width, (aZ(lat) / LARGO_Z + 0.5) * c.height)
      g.stroke()
    }
    this.textura(0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  }

  /** Sombras proyectadas: desde cada celda se avanza hacia el sol buscando un cerro que lo tape */
  private calcularSombras() {
    const { gl, sol } = this
    const clave = `${sol.alt.toFixed(1)}/${sol.az.toFixed(0)}`
    if (clave === this.solSombra) return
    this.solSombra = clave
    const w = ANCHO >> 1, hh = ALTO >> 1, px = new Uint8Array(w * hh)
    if (sol.alt < 0.5 || sol.alt > 62) px.fill(255)
    else {
      const metros = (LARGO_X * 10_000) / (ANCHO - 1)
      const sx = Math.sin(sol.az * RAD), sy = -Math.cos(sol.az * RAD)
      const sube = (Math.tan(sol.alt * RAD) * metros) / EXAGERACION
      for (let j = 0; j < hh; j++)
        for (let i = 0; i < w; i++) {
          const x0 = (i * (ANCHO - 1)) / (w - 1), y0 = (j * (ALTO - 1)) / (hh - 1)
          const h0 = this.hSuave(x0, y0)
          let tapa = 0
          for (let t = 2; t < 150; t += t < 20 ? 2 : 4) {
            const rayo = h0 + sube * t
            if (rayo > 5480) break
            const x = x0 + sx * t, y = y0 + sy * t
            if (x < 0 || y < 0 || x > ANCHO - 1 || y > ALTO - 1) break
            tapa = Math.max(tapa, (this.h(Math.round(x), Math.round(y)) - rayo) / (18 + t * 2.4))
            if (tapa >= 1) break
          }
          px[j * w + i] = 255 * (1 - 0.86 * Math.min(1, tapa))
        }
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.texSombra)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, hh, 0, gl.RED, gl.UNSIGNED_BYTE, px)
  }

  ponerSol(sol: Sol) {
    this.sol = sol
  }

  dibujar() {
    const { gl, lienzo, vista, u, sol } = this
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.ancho = lienzo.clientWidth
    this.alto = lienzo.clientHeight
    const w = Math.round(this.ancho * dpr), h = Math.round(this.alto * dpr)
    if (!w || !h) return
    if (lienzo.width !== w || lienzo.height !== h) {
      lienzo.width = w
      lienzo.height = h
    }

    // Cámara en órbita alrededor del centro del bloque
    const aspecto = w / h, g = vista.giro * RAD, e = vista.inclinacion * RAD
    const distancia = 21 / vista.escala
    const objetivo: Vec3 = [0, 0.3, 0]
    const d: Vec3 = [-Math.sin(g) * Math.cos(e), -Math.sin(e), -Math.cos(g) * Math.cos(e)]
    this.ojo = [objetivo[0] - d[0] * distancia, objetivo[1] - d[1] * distancia, objetivo[2] - d[2] * distancia]
    const s: Vec3 = [Math.cos(g), 0, -Math.sin(g)]
    const arriba: Vec3 = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]]
    this.ejes = { d, s, u: arriba }
    const punto = (a: Vec3) => -(a[0] * this.ojo[0] + a[1] * this.ojo[1] + a[2] * this.ojo[2])
    const camara = new Float32Array([
      s[0], arriba[0], -d[0], 0, s[1], arriba[1], -d[1], 0, s[2], arriba[2], -d[2], 0,
      punto(s), punto(arriba), -punto(d), 1,
    ])
    const f = 1 / Math.tan(FOV / 2), cerca = 1, lejos = 80
    const proyeccion = new Float32Array([
      f / aspecto, 0, 0, 0, 0, f, 0, 0, -vista.dx, -vista.dy, (lejos + cerca) / (cerca - lejos), -1,
      0, 0, (2 * lejos * cerca) / (cerca - lejos), 0,
    ])
    this.vp = multiplicar(proyeccion, camara)
    this.calcularSombras()

    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(this.programa)
    const altura = Math.max(sol.alt, 3) * RAD, az = sol.az * RAD
    gl.uniformMatrix4fv(u.u_vp, false, this.vp)
    gl.uniform1f(u.u_subida, this.subida)
    gl.uniform3f(u.u_k, BASE, EXAGERACION / 10_000, 2900)
    gl.uniform3f(u.u_sol, Math.sin(az) * Math.cos(altura), Math.sin(altura), -Math.cos(az) * Math.cos(altura))
    gl.uniform1f(u.u_dia, suave(-7, 5, sol.alt))
    gl.uniform1f(u.u_calido, 1 - suave(4, 26, sol.alt))
    gl.uniform2f(u.u_tam, LARGO_X, LARGO_Z)
    gl.uniform1i(u.u_rio, 0)
    gl.uniform1i(u.u_sombra, 1)
    gl.uniform3fv(u.u_pueblo, LUGARES.flatMap((l) => [aX(l.lon), aZ(l.lat), l.luz]))
    gl.uniform1f(u.u_pared, 1)
    gl.bindVertexArray(this.vaoPared)
    gl.drawElements(gl.TRIANGLES, this.nPared, gl.UNSIGNED_INT, 0)
    gl.uniform1f(u.u_pared, 0)
    gl.bindVertexArray(this.vaoTerreno)
    gl.drawElements(gl.TRIANGLES, this.nTerreno, gl.UNSIGNED_INT, 0)
    gl.bindVertexArray(null)
  }

  alturaEn(lat: number, lon: number) {
    return this.hSuave(
      ((lon - LIMITES.oeste) / (LIMITES.este - LIMITES.oeste)) * (ANCHO - 1),
      ((LIMITES.norte - lat) / (LIMITES.norte - LIMITES.sur)) * (ALTO - 1),
    )
  }

  /** Coordenadas del lienzo (px CSS) de un lugar */
  proyectar(lat: number, lon: number) {
    const real = this.alturaEn(lat, lon)
    const x = aX(lon), y = altoEscena(2900 + (real - 2900) * this.subida), z = aZ(lat), m = this.vp
    const w = m[3] * x + m[7] * y + m[11] * z + m[15]
    return {
      x: (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2) * this.ancho,
      y: ((1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2) * this.alto,
    }
  }

  /** Punto del terreno bajo el cursor, o null si apunta fuera del bloque */
  apuntar(cx: number, cy: number): Punto | null {
    const { d, s, u } = this.ejes, t = Math.tan(FOV / 2)
    const nx = ((cx / this.ancho) * 2 - 1 - this.vista.dx) * t * (this.ancho / this.alto)
    const ny = (1 - (cy / this.alto) * 2 - this.vista.dy) * t
    const r = [0, 1, 2].map((k) => d[k] + s[k] * nx + u[k] * ny)
    for (let q = 6; q < 45; q += 0.03) {
      const x = this.ojo[0] + r[0] * q, y = this.ojo[1] + r[1] * q, z = this.ojo[2] + r[2] * q
      if (Math.abs(x) > LARGO_X / 2 || Math.abs(z) > LARGO_Z / 2) continue
      const lon = LIMITES.oeste + (x / LARGO_X + 0.5) * (LIMITES.este - LIMITES.oeste)
      const lat = LIMITES.norte - (z / LARGO_Z + 0.5) * (LIMITES.norte - LIMITES.sur)
      const altura = this.alturaEn(lat, lon)
      if (y <= altoEscena(altura)) return y < altoEscena(altura) - 0.12 ? null : { lat, lon, altura }
    }
    return null
  }

  destruir() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
