import { crearVocho } from './vocho3d.js'

// Cada color se tomó de la carrocería en la foto del auto
const AUTOS = [
  { numero: '026', color: 'Rojo', pintura: '#b90d0c', tinta: '#ffffff', foto: 'rojo', alto: 1000, alt: 'Escarabajo rojo con aros blancos de ocho rayos.' },
  { numero: '777', color: 'Azul', pintura: '#1362da', tinta: '#ffffff', foto: 'azul', alto: 1023, alt: 'Escarabajo azul mate con aros verdes y barra de luces en el techo.' },
  { numero: '44', color: 'Dorado', pintura: '#a8985f', tinta: '#15130f', foto: 'dorado', alto: 835, alt: 'Escarabajo dorado en una calle empedrada.' },
  { numero: '300', color: 'Turquesa', pintura: '#29bdd0', tinta: '#15130f', foto: 'turquesa', alto: 809, alt: 'Escarabajo turquesa con el número 300 en el capó.' },
]

const RUTAS = [
  { fecha: '2025-10-31', nombre: 'Ruta Concepción', lugar: 'Circuito Piedra Parada', hora: 'De 8:30 a. m. a 3:00 p. m.' },
  { fecha: '2025-11-15', nombre: 'Encuentro Regional 2025', lugar: 'Parque de la Identidad Huanca, Huancayo', hora: 'Desde las 9:00 a. m.' },
]

const $ = (s, en = document) => en.querySelector(s)
const $$ = (s, en = document) => [...en.querySelectorAll(s)]
const quieto = matchMedia('(prefers-reduced-motion: reduce)')

// ── Portada: el vocho entra, y sus ruedas giran lo que de verdad avanza ──────
const lienzo = $('.vocho3d')
const dibujo = $('.vocho') // se queda si el navegador no tiene 3D
const giros = $$('.vocho .giro')
const LLANTA = 58 // radio de la llanta en unidades del dibujo
const REPOSO = -0.5 // de tres cuartos, en radianes
let auto3d = null

function mover(x) {
  const auto = auto3d ? lienzo : dibujo
  auto.style.transform = `translateX(${x}px)`
  if (auto3d) {
    // El auto mide 3.55 de largo y su llanta 0.26 de radio
    auto3d.estado.rueda = -((x / lienzo.clientWidth) * 3.9) / 0.26
    auto3d.estado.giro = REPOSO * (1 - Math.min(1, Math.abs(x) / innerWidth))
    auto3d.pedir()
    return
  }
  const grados = (x / (dibujo.clientWidth / 800) / LLANTA) * (180 / Math.PI)
  for (const g of giros) g.setAttribute('transform', `rotate(${grados.toFixed(1)})`)
}

let turno = 0
function rodar(desde, hasta, ms, curva) {
  const mio = ++turno
  return new Promise((listo) => {
    const t0 = performance.now()
    const paso = (t) => {
      if (mio !== turno) return listo(false)
      const p = Math.min(1, Math.max(0, (t - t0) / ms))
      mover(desde + (hasta - desde) * curva(p))
      p < 1 ? requestAnimationFrame(paso) : listo(true)
    }
    requestAnimationFrame(paso)
  })
}
const frenar = (p) => 1 - (1 - p) ** 3
const acelerar = (p) => p * p

function pintar(auto) {
  const raiz = document.documentElement
  raiz.dataset.auto = auto.numero
  raiz.style.setProperty('--pintura', auto.pintura)
  raiz.style.setProperty('--sobre', auto.tinta)
  $('meta[name=theme-color]').content = auto.pintura
  $('#numero').textContent = auto.numero
  auto3d?.pintar(auto.pintura, auto.numero)
}

async function elegir(auto, animado = true) {
  if (!animado || quieto.matches) {
    turno++
    mover(0)
    return pintar(auto)
  }
  const fuera = innerWidth
  if (!(await rodar(0, -fuera, 420, acelerar))) return
  pintar(auto)
  rodar(fuera, 0, 900, frenar)
}

const elegido = () => AUTOS.find((a) => a.numero === $('.numeros input:checked').value)
for (const r of $$('.numeros input')) r.addEventListener('change', () => elegir(elegido()))

// Arrastrar gira el auto; con el teclado, las flechas
let agarre = null
lienzo.addEventListener('pointerdown', (e) => {
  if (e.button) return
  turno++
  mover(0)
  lienzo.setPointerCapture(e.pointerId)
  agarre = { x: e.clientX, y: e.clientY, giro: auto3d.estado.giro, alza: auto3d.estado.alza }
})
lienzo.addEventListener('pointermove', (e) => {
  if (!agarre) return
  auto3d.estado.giro = agarre.giro - (e.clientX - agarre.x) * 0.009
  if (e.pointerType === 'mouse') auto3d.estado.alza = Math.min(0.75, Math.max(0.03, agarre.alza + (e.clientY - agarre.y) * 0.005))
  auto3d.pedir()
})
for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => (agarre = null))
lienzo.addEventListener('keydown', (e) => {
  const lado = { ArrowLeft: 1, ArrowRight: -1 }[e.key]
  if (!lado) return
  e.preventDefault()
  auto3d.estado.giro += lado * 0.2
  auto3d.pedir()
})

const raiz = document.documentElement
pintar(elegido())
Promise.all([crearVocho(lienzo).catch(() => null), document.fonts.load('800 124px Jost', '0123').catch(() => {})]).then(([listo]) => {
  auto3d = listo
  raiz.dataset.portada = listo ? '3d' : 'dibujo'
  pintar(elegido())
  if (quieto.matches) mover(0)
  else rodar(innerWidth, 0, 1300, frenar)
})

// ── Garaje y visor de fotos ──────────────────────────────────────────────────
const visor = $('#visor')
let actual = 0

function mostrar(i) {
  actual = (i + AUTOS.length) % AUTOS.length
  const a = AUTOS[actual]
  const img = $('img', visor)
  img.src = `fotos/${a.foto}.webp`
  img.alt = a.alt
  $('p', visor).textContent = `N.º ${a.numero}, ${a.color.toLowerCase()}`
}

$('#autos').append(...AUTOS.map((a, i) => {
  const li = document.createElement('li')
  li.style.setProperty('--color', a.pintura)
  li.innerHTML = `
    <button type="button" class="foto" aria-label="Ver en grande el ${a.numero}, ${a.color.toLowerCase()}">
      <img src="fotos/${a.foto}-m.webp" srcset="fotos/${a.foto}-m.webp 600w, fotos/${a.foto}.webp 1000w" sizes="(max-width: 700px) 92vw, 46vw" alt="${a.alt}" width="1000" height="${a.alto}" loading="lazy">
    </button>
    <p><b>${a.numero}</b><span>${a.color}</span></p>`
  $('.foto', li).addEventListener('click', () => { mostrar(i); visor.showModal() })
  return li
}))

visor.addEventListener('click', (e) => {
  if (e.target === visor || e.target.closest('[data-cerrar]')) return visor.close()
  const ir = e.target.closest('[data-ir]')
  if (ir) mostrar(actual + Number(ir.dataset.ir))
})
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') mostrar(actual + 1)
  if (e.key === 'ArrowLeft') mostrar(actual - 1)
})

// ── Rutas: la página sabe sola cuáles ya pasaron ─────────────────────────────
const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
const partes = (f, o) => new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC', ...o }).format(new Date(f))

$('#lista-rutas').append(...RUTAS.map((r) => {
  const li = document.createElement('li')
  const paso = r.fecha < hoy
  li.innerHTML = `
    <time datetime="${r.fecha}"><b>${partes(r.fecha, { day: 'numeric' })}</b>${partes(r.fecha, { month: 'long', year: 'numeric' })}</time>
    <div><h3>${r.nombre}</h3><p>${r.lugar}<br>${r.hora}</p></div>
    <p class="cuando">${paso ? 'Ya se realizó' : 'Próxima salida'}</p>`
  return li
}))
if (RUTAS.every((r) => r.fecha < hoy)) $('#aviso-rutas').textContent = 'Aún no hay una nueva fecha publicada.'

// ── Formulario ───────────────────────────────────────────────────────────────
const formulario = $('#formulario')
const AYUDA = {
  nombre: 'Escribe tu nombre.',
  correo: 'Escribe un correo como nombre@ejemplo.com.',
  celular: 'Escribe los 9 dígitos de tu celular, empezando con 9.',
  mensaje: 'Escribe tu mensaje.',
}

function revisar(campo) {
  const bien = campo.value.trim() !== '' && campo.validity.valid
  $(`#e-${campo.name}`).textContent = bien ? '' : AYUDA[campo.name]
  campo.toggleAttribute('aria-invalid', !bien)
  if (!bien) campo.setAttribute('aria-describedby', `e-${campo.name}`)
  return bien
}

const campos = $$('input, textarea', formulario)
for (const c of campos) {
  c.addEventListener('input', () => { if (c.hasAttribute('aria-invalid')) revisar(c) })
}
formulario.addEventListener('submit', (e) => {
  e.preventDefault()
  const mal = campos.filter((c) => !revisar(c))
  if (mal.length) {
    $('#estado').textContent = ''
    return mal[0].focus()
  }
  $('#estado').textContent = `Gracias, ${formulario.nombre.value.trim()}. Esta es una demostración: el mensaje no se envió.`
  formulario.reset()
})
