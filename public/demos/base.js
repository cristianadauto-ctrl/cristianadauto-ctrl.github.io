/* Lo común de las dos demos: escapar texto, fechas, avisos y contarle al portafolio qué se ejecutó. */
const $ = (s) => document.querySelector(s)
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const dia = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const deIso = (s) => new Date(s + 'T12:00:00')
const corta = (d) => d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })
const difDias = (a, b) => Math.round((b - a) / 864e5)
let reloj
function avisar(t) {
  const a = $('#aviso'); a.textContent = t; a.classList.add('ver-aviso')
  clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver-aviso'), 2600)
}
function contar(datos) { if (parent !== window) parent.postMessage({ demo: true, ...datos }, location.origin) }
function montar(pantallas, acciones, estado) {
  const pintar = (foco) => {
    $('#pantalla').innerHTML = pantallas[estado.p]()
    if (foco) { const h = $('#pantalla h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }
  }
  const correr = (el, ev) => { const [n, x] = el.dataset.a.split(':'); acciones[n]?.(x, el, ev); if (el.dataset.quieto === undefined) pintar(false) }
  document.addEventListener('click', (e) => { const el = e.target.closest('button[data-a]'); if (el) { const antes = estado.p; correr(el, e); if (antes !== estado.p) pintar(true) } })
  document.addEventListener('submit', (e) => { e.preventDefault(); const antes = estado.p; acciones[e.target.dataset.f]?.(new FormData(e.target)); if (antes !== estado.p) pintar(true) })
  document.addEventListener('input', (e) => { const n = e.target.dataset.i; if (n) acciones[n]?.(e.target.value, e.target) })
  pintar(false)
}
