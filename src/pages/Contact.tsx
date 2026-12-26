import { useState, type FormEvent } from 'react'
import Pagina from '../components/Pagina'
import { EMAIL, FIVERR, GITHUB, LINKEDIN, WHATSAPP, WHATSAPP_VISIBLE } from '../data/contacto'

export default function Contact() {
  const [enlace, setEnlace] = useState('')

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const texto = `Hola Cristian, te escribo desde tu portafolio.\n\nAsunto: ${datos.get('asunto')}\n\n${datos.get('mensaje')}`
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setEnlace(url)
  }

  return (
    <Pagina>
      <section className="seccion primera contacto">
        <div>
          <h1>Contacto</h1>
          <p className="entrada">Escribe tu mensaje y se abrirá WhatsApp con todo listo para enviar.</p>
          <form onSubmit={enviar}>
            <label>Asunto<input name="asunto" required maxLength={120} /></label>
            <label>Mensaje<textarea name="mensaje" required rows={6} maxLength={1500} /></label>
            <button className="boton" type="submit">Abrir WhatsApp</button>
            {enlace && <p role="status">Tu mensaje está listo en WhatsApp. Si no se abrió, <a href={enlace} target="_blank" rel="noreferrer">ábrelo desde aquí</a>.</p>}
          </form>
        </div>
        <dl className="vias">
          <div><dt>Correo</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">{WHATSAPP_VISIBLE}</a></dd></div>
          <div><dt>GitHub</dt><dd><a href={GITHUB} target="_blank" rel="noreferrer">cristianadauto-ctrl</a></dd></div>
          <div><dt>LinkedIn</dt><dd><a href={LINKEDIN} target="_blank" rel="noreferrer">Cristian Adauto</a></dd></div>
          <div><dt>Fiverr</dt><dd><a href={FIVERR} target="_blank" rel="noreferrer">Arreglo de páginas web</a></dd></div>
          <div><dt>Dónde estoy</dt><dd>Huancayo, Perú (UTC-5)</dd></div>
        </dl>
      </section>
    </Pagina>
  )
}
