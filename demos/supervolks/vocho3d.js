// Visor 3D del vocho en WebGL, sin librerías. El crédito del modelo está en modelo/CREDITO.txt
const VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 g; layout(location=2) in vec3 n; layout(location=3) in vec2 t;
uniform mat4 u_vp; uniform float u_giro;
out vec3 v_p; out vec3 v_n; out vec2 v_t; flat out int v_m;
void main() {
  vec3 q = p * 2., m = n;
  if (g.y > .5) {
    vec2 eje = vec2(g.y < 1.5 ? -1.025 : 1.03, -.025);
    float c = cos(u_giro), s = sin(u_giro);
    mat2 r = mat2(c, s, -s, c);
    q.xy = eje + r * (q.xy - eje);
    m.xy = r * m.xy;
  }
  v_p = q; v_n = m; v_t = t; v_m = int(g.x + .5);
  gl_Position = u_vp * vec4(q, 1.);
}`
const FRAG = `#version 300 es
precision highp float;
in vec3 v_p; in vec3 v_n; in vec2 v_t; flat in int v_m;
uniform vec3 u_ojo; uniform vec3 u_pintura; uniform sampler2D u_luces; uniform sampler2D u_numero;
out vec4 color;
// Estudio de luz: cielo claro, una franja suave arriba y el asfalto abajo
vec3 entorno(vec3 d, float suave) {
  vec3 cielo = mix(mix(u_pintura, vec3(1.), .45), vec3(1.), smoothstep(0., .8, d.y));
  vec3 suelo = mix(vec3(.03), u_pintura * .22, smoothstep(-.6, 0., d.y));
  vec3 c = mix(suelo, cielo * .8, smoothstep(-.05 - suave, .05 + suave, d.y));
  float franja = smoothstep(.62 - suave, .7, d.y) * (1. - smoothstep(.86, .94 + suave, d.y));
  return c + franja * 1.5;
}
void main() {
  if (v_m == 9) {
    vec2 q = max(abs(v_p.xz - vec2(.03, 0.)) - vec2(1.15, .32), 0.);
    float s = 1. - smoothstep(0., .62, length(q));
    color = vec4(0., 0., 0., s * s * .62);
    return;
  }
  vec3 v = normalize(u_ojo - v_p), n = normalize(v_n);
  if (dot(n, v) < 0.) n = -n;
  vec3 r = reflect(-v, n), sol = normalize(vec3(-.45, .8, .55));
  float luz = max(dot(n, sol), 0.), roce = pow(1. - max(dot(n, v), 0.), 5.);
  float brillo = pow(max(dot(r, sol), 0.), 90.);
  vec3 ambiente = mix(vec3(.2), vec3(.62), n.y * .5 + .5);
  float sombra = mix(.45, 1., smoothstep(-.3, .25, v_p.y));
  vec3 c; float a = 1.;
  if (v_m == 1) {
    vec3 base = u_pintura;
    float lado = step(.3, abs(v_p.z)) * smoothstep(.35, .55, abs(v_n.z));
    vec2 q = (v_p.xy - vec2(-.06, .235)) / .175;
    if (lado > 0. && dot(q, q) < 1.) {
      vec2 uv = vec2(q.x * sign(v_p.z), -q.y) * .5 + .5;
      vec4 num = texture(u_numero, uv);
      base = mix(base, num.rgb, num.a * lado);
    }
    c = base * (ambiente + luz * .62) * sombra + entorno(r, .12) * (.045 + .55 * roce) + brillo * .8;
  } else if (v_m == 0) c = vec3(.012, .017, .02) + entorno(r, .1) * (.1 + .8 * roce) + brillo;
  else if (v_m == 2) c = entorno(r, .06) * vec3(.74, .77, .8) * mix(.5, 1., sombra) + brillo;
  else if (v_m == 3) c = vec3(.016) * (ambiente + luz) + vec3(.05) * roce;
  else if (v_m == 4) c = pow(texture(u_luces, v_t).rgb, vec3(2.2)) * (ambiente + luz) * 1.5 + entorno(r, .1) * (.05 + .5 * roce);
  else if (v_m == 5) { c = entorno(r, .1) * .5 + brillo; a = .16 + .5 * roce; }
  else c = vec3(.75) * (ambiente + luz * .5);
  c = c / (1. + max(c - .75, 0.) * .6);
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) * a, a);
}`

const lineal = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)

function mirar(giro, alza, ancho, alto) {
  const [cg, sg, ca, sa] = [Math.cos(giro), Math.sin(giro), Math.cos(alza), Math.sin(alza)]
  const f = 3.7, d = 7.6 // campo angosto: el auto no se deforma
  const centro = [0.09, 0.22, 0]
  const z = [sg * ca, sa, cg * ca], x = [cg, 0, -sg], y = [-sg * sa, ca, -cg * sa]
  const ojo = z.map((v, i) => centro[i] + v * d)
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const [cerca, lejos] = [2, 20]
  const e = f * 1.03, asp = ancho / alto
  const filas = [
    [...x.map((v) => v * e), -punto(x, ojo) * e],
    [...y.map((v) => v * e * asp), -punto(y, ojo) * e * asp],
    [...z.map((v) => (v * (lejos + cerca)) / (cerca - lejos)), (-punto(z, ojo) * (lejos + cerca)) / (cerca - lejos) + (2 * lejos * cerca) / (cerca - lejos)],
    [...z.map((v) => -v), punto(z, ojo)],
  ]
  return { ojo, vp: new Float32Array([0, 1, 2, 3].flatMap((c) => filas.map((q) => q[c]))) }
}

/** Devuelve null si el navegador no tiene WebGL 2; así se queda el dibujo */
export async function crearVocho(lienzo) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: true })
  if (!gl) return null
  const [datos, luces] = await Promise.all([
    fetch('modelo/vocho.bin').then((r) => { if (!r.ok) throw Error(r.status); return r.arrayBuffer() }),
    new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = 'modelo/luces.webp' }),
  ])
  const programa = gl.createProgram()
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo)
    gl.shaderSource(s, texto)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(programa, s)
  }
  gl.linkProgram(programa)
  gl.useProgram(programa)
  const u = (n) => gl.getUniformLocation(programa, n)
  const [uVp, uGiro, uOjo, uPintura] = ['u_vp', 'u_giro', 'u_ojo', 'u_pintura'].map(u)
  gl.uniform1i(u('u_luces'), 0)
  gl.uniform1i(u('u_numero'), 1)

  const [nv, solidos, vidrios] = new Uint32Array(datos, 0, 3)
  const malla = (bytes, indices) => {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW)
    if (indices) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    }
    const campos = [[3, gl.SHORT, true, 0], [2, gl.UNSIGNED_BYTE, false, 6], [3, gl.BYTE, true, 8], [2, gl.UNSIGNED_SHORT, true, 12]]
    campos.forEach(([n, tipo, normal, donde], i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, n, tipo, normal, 16, donde)
    })
    return vao
  }
  const auto = malla(new Uint8Array(datos, 12, nv * 16), new Uint16Array(datos, 12 + nv * 16, solidos + vidrios))
  const plano = new DataView(new ArrayBuffer(64))
  ;[[-1.98, -1.1], [1.98, -1.1], [-1.98, 1.1], [1.98, 1.1]].forEach(([x, z], i) => {
    ;[x, -0.284, z].forEach((v, c) => plano.setInt16(i * 16 + c * 2, (v / 2) * 32767, true))
    plano.setUint8(i * 16 + 6, 9)
  })
  const suelo = malla(plano.buffer)

  const textura = (unidad) => {
    gl.activeTexture(gl.TEXTURE0 + unidad)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return (img) => {
      gl.activeTexture(gl.TEXTURE0 + unidad)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
  }
  textura(0)(luces)
  const ponerNumero = textura(1)
  const cartel = document.createElement('canvas')
  cartel.width = cartel.height = 256
  const g = cartel.getContext('2d')

  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const estado = { giro: 0, alza: 0.1, rueda: 0 }
  let cuadro = 0
  const dibujar = () => {
    cuadro = 0
    const dpr = Math.min(2, devicePixelRatio || 1)
    const w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr)
    if (!w || !h) return
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h }
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const { ojo, vp } = mirar(estado.giro, estado.alza, w, h)
    gl.uniformMatrix4fv(uVp, false, vp)
    gl.uniform3fv(uOjo, ojo)
    gl.uniform1f(uGiro, estado.rueda)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    gl.bindVertexArray(suelo)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(auto)
    gl.drawElements(gl.TRIANGLES, solidos, gl.UNSIGNED_SHORT, 0)
    gl.enable(gl.BLEND)
    gl.drawElements(gl.TRIANGLES, vidrios, gl.UNSIGNED_SHORT, solidos * 2)
  }
  const pedir = () => { cuadro ||= requestAnimationFrame(dibujar) }
  new ResizeObserver(pedir).observe(lienzo)

  return {
    estado,
    pedir,
    pintar(hex, numero) {
      gl.uniform3fv(uPintura, lineal(hex))
      g.clearRect(0, 0, 256, 256)
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(128, 128, 126, 0, 7)
      g.fill()
      g.fillStyle = '#15130f'
      g.font = '800 124px Jost, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(numero, 128, 136, 214)
      ponerNumero(cartel)
      pedir()
    },
  }
}
