import { Link } from 'react-router-dom'
import { useClima } from '../clima'
import Caso from '../components/Caso'
import Cotizador from '../components/Cotizador'
import Demo from '../components/Demo'
import Heladas from '../components/Heladas'
import Mina from '../components/Mina'
import Pagina from '../components/Pagina'
import PlanVuelo from '../components/PlanVuelo'
import Relieve from '../components/Relieve'
import Ruma from '../components/Ruma'
import Trayectoria from '../components/Trayectoria'
import Ventana from '../components/Ventana'
import Vuelos from '../components/Vuelos'
import { EMAIL, FIVERR, LINKEDIN, WHATSAPP } from '../data/contacto'
import { PROJECTS, proyecto } from '../data/projects'

const AGRO = [
  { src: '/proyectos/agro-oferta.webp', alt: 'Oferta de choclo y arveja con precio por kilo, comparado con el precio mayorista de Lima.', pie: 'Oferta con precio de referencia' },
  { src: '/proyectos/agro-trazabilidad.webp', alt: 'Recorrido de un lote de arveja de Concepción, desde la cosecha hasta la entrega.', pie: 'Lo que se ve al escanear el QR' },
  { src: '/proyectos/agro-admin.webp', alt: 'Panel con kilos vendidos, tasa de aceptación y pedidos por día.', pie: 'Indicadores para administrar' },
]

const GRUTEM = [
  { nombre: 'Catálogo', src: '/proyectos/grutem-catalogo.webp', alt: 'Catálogo de GRUTEM con buscador, filtros por tipo y tres equipos con su capacidad y alcance.' },
  { nombre: 'Inicio', src: '/proyectos/grutem-inicio.webp', alt: 'Portada de GRUTEM con botones para solicitar cotización y ver los equipos.' },
  { nombre: 'Pedido', src: '/proyectos/grutem-formulario.webp', alt: 'Formulario para pedir una cotización con equipo, ubicación de la obra y servicios complementarios.' },
]

const QHATU = [
  { nombre: 'Panel', src: '/proyectos/qhatu-dashboard.webp', alt: 'Panel de QhatuPerú con totales de usuarios, artículos, proveedores, compras y guías.' },
  { nombre: 'Artículos', src: '/proyectos/qhatu-articulos.webp', alt: 'Lista de artículos con línea, proveedor, precio, stock y estado.' },
  { nombre: 'Compras', src: '/proyectos/qhatu-compras.webp', alt: 'Formulario de una orden de compra con artículos, precio, cantidad pedida y recibida.' },
  { nombre: 'Guías de envío', src: '/proyectos/qhatu-guias.webp', alt: 'Lista de guías de envío con tienda, transportista y fecha de salida.' },
  { nombre: 'Reportes', src: '/proyectos/qhatu-reportes.webp', alt: 'Menú de reportes con totales y accesos por tema.' },
]

const TESIS = [
  { nombre: 'Coordinador', src: '/proyectos/tesis-coordinador.webp', alt: 'El coordinador ve todos los expedientes, asigna asesor y tres jurados, registra la similitud y fija la sustentación.' },
  { nombre: 'Estudiante', src: '/proyectos/tesis-estudiante.webp', alt: 'El estudiante presenta su plan de tesis y sigue el estado de sus expedientes.' },
  { nombre: 'Jurado', src: '/proyectos/tesis-jurado.webp', alt: 'El jurado emite su informe y registra la nota final con la escala de la universidad.' },
  { nombre: 'Decano', src: '/proyectos/tesis-decano.webp', alt: 'El decano genera el acta y expide el título de los expedientes aprobados.' },
]

const PASOS = [
  'El operario registra el pesaje en la app',
  'Power Apps inicia el flujo',
  'El flujo lee el registro en SharePoint',
  'Envía la tarjeta de aprobación y espera',
  'Revisa si fue aprobado o rechazado',
  'Actualiza el estado y el comentario',
  'Avisa al operario o al equipo de recojo',
]

const CAPAS = [
  { cifra: '33', nombre: 'páginas JSP', papel: 'Lo que ve el usuario' },
  { cifra: '13', nombre: 'servlets', papel: 'Reciben cada pedido y revisan el rol' },
  { cifra: '10', nombre: 'clases DAO', papel: 'Hablan con la base de datos' },
  { cifra: '1', nombre: 'base MySQL', papel: 'Guarda todo' },
]

const HERRAMIENTAS = [
  ['React, TypeScript, Node.js y Express', 'AgroConecta Mantaro y este portafolio'],
  ['Java, Jakarta EE, JSP y Swing', 'QhatuPerú y Gestión de Tesis'],
  ['Astro, Tailwind y Cloudflare', 'La página de GRUTEM'],
  ['MySQL', 'AgroConecta, QhatuPerú y Gestión de Tesis'],
  ['Power Apps, Power Automate y SharePoint', 'EcoSalud y Préstamos TI UPLA'],
  ['Deswik.CAD', 'Cubicación de rumas en Chungar y Carahuacra'],
  ['Drones DJI, DroneDeploy, GNSS y QGIS', 'Fotogrametría en Namballe'],
  ['Redes, soporte y fibra óptica', 'Mi título técnico y los estudios de sitio para YOFC'],
]

export default function Home() {
  const clima = useClima()
  return (
    <Pagina>
      <section className="portada">
        <div className="portada-texto">
          <h1>Cristian Adauto <span>Torpoco</span></h1>
          <p className="portada-titulo">Profesional técnico en Arquitectura de Plataformas y Servicios de Tecnologías de la Información. Ingeniero de sistemas en formación.</p>
          <p>
            Hice estudios de sitio para fibra óptica, medí rumas de mineral en las minas y volé drones para llevar electricidad al campo. Hoy hago software desde el Valle del Mantaro.
          </p>
          <div className="acciones">
            <a className="boton" href="#proyectos">Ver proyectos</a>
            <Link className="boton suave" to="/contacto">Escríbeme</Link>
          </div>
          <p className="portada-clima">{clima && `Ahora en Concepción hay ${Math.round(clima.ahora)} °C.`}</p>
        </div>
        <Relieve />
      </section>

      <section id="proyectos" className="seccion">
        <h2>Proyectos</h2>
        <nav className="indice" aria-label="Ir a un proyecto">
          {PROJECTS.map((p) => <a key={p.name} href={`#${p.name}`}>{p.title}</a>)}
        </nav>

        <Caso proyecto={proyecto('agroconecta-mantaro')} extra={<Heladas />}>
          <div className="telefonos" tabIndex={0} role="group" aria-label="Capturas de AgroConecta">
            {AGRO.map((p) => (
              <figure key={p.src}>
                <img src={p.src} alt={p.alt} width="520" height="1125" loading="lazy" />
                <figcaption>{p.pie}</figcaption>
              </figure>
            ))}
          </div>
          <p className="aviso-datos">Capturas con datos de demostración.</p>
        </Caso>

        <Caso proyecto={proyecto('grutem-portal')} ancho>
          <Ventana titulo="Páginas de GRUTEM" vistas={GRUTEM} alto={1000} aviso="Página publicada, con los datos de contacto ocultos en la captura." />
          <Cotizador />
        </Caso>

        <Caso proyecto={proyecto('cubicacion-rumas')} ancho>
          <Mina />
          <Ruma />
        </Caso>

        <Caso proyecto={proyecto('QhatuPeruu')} ancho>
          <Ventana titulo="Pantallas de QhatuPerú" vistas={QHATU} alto={1000} />
          <ol className="capas" aria-label="Cómo está armado QhatuPerú">
            {CAPAS.map((c) => (
              <li key={c.nombre}><strong>{c.cifra}</strong><span>{c.nombre}</span><small>{c.papel}</small></li>
            ))}
          </ol>
        </Caso>

        <Caso proyecto={proyecto('upla-prestamos-ti')}>
          <Demo src="/demos/prestamos.html" titulo="Demostración de Préstamos TI">
            {(aviso) => (
              <>
                <h4>Úsala y mira su fórmula</h4>
                <p>Pide un equipo y luego toca «Cambiar rol» para aprobarlo como administrador.</p>
                <div className="formula" aria-live="polite">
                  <b>{aviso?.control ?? 'Fórmulas de la app'}</b>
                  <pre>{aviso?.regla ?? 'Al tocar un botón, aquí aparece la fórmula de Power Fx que hace ese trabajo en la app original.'}</pre>
                </div>
                <p className="aviso-datos">Réplica web hecha para este portafolio, con las pantallas y reglas de la app original y datos de demostración.</p>
              </>
            )}
          </Demo>
        </Caso>

        <Caso proyecto={proyecto('ecosalud-gestion-residuos')}>
          <Demo src="/demos/ecosalud.html" titulo="Demostración de EcoSalud">
            {(aviso) => (
              <>
                <h4>El flujo de aprobación</h4>
                <p>Registra un pesaje, toca «Cambiar rol» y apruébalo como administrador. Los pasos se marcan solos.</p>
                <ol className="flujo">
                  {PASOS.map((p, i) => <li key={p} className={i < (aviso?.paso ?? 0) ? 'hecho' : undefined}>{p}</li>)}
                </ol>
                <p className="aviso-datos">Réplica web hecha para este portafolio, con las reglas del documento original y datos de demostración.</p>
              </>
            )}
          </Demo>
        </Caso>

        <Caso proyecto={proyecto('sistemas-tesis-upla')} ancho>
          <Ventana titulo="Pantallas de Gestión de Tesis" vistas={TESIS} alto={1005} />
        </Caso>

        <Caso proyecto={proyecto('fotogrametria-namballe')} ancho>
          <Vuelos />
          <PlanVuelo />
        </Caso>

        <Caso proyecto={proyecto('supervolks-club-web')}>
          <div className="par">
            <img src="/proyectos/supervolks-inicio.webp" alt="Portada de la página del club, con un escarabajo turquesa en 3D y el selector de cuatro autos." width="1600" height="1000" loading="lazy" />
            <img src="/proyectos/supervolks-celular.webp" alt="La misma portada en un celular." width="520" height="1125" loading="lazy" />
          </div>
          <p className="aviso-datos">Copia con placas, nombres y rostros tapados. El formulario no envía mensajes. Modelo 3D: <a href="https://sketchfab.com/3d-models/free-volkswagen-beetle-1957-dad1bf64ba9a489ab8bdb0897c79d9fa" target="_blank" rel="noreferrer">Volkswagen Beetle 1957</a> de Velrifea, <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noreferrer">CC BY 4.0</a>, adaptado.</p>
        </Caso>

        <Link className="enlace" to="/proyectos">Ver la arquitectura de cada uno</Link>
      </section>

      <section id="trayectoria" className="seccion">
        <h2>Trayectoria</h2>
        <Trayectoria />
      </section>

      <section id="habilidades" className="seccion">
        <h2>Con qué trabajo</h2>
        <p className="entrada">Cada herramienta, con el proyecto donde la usé.</p>
        <dl className="herramientas">
          {HERRAMIENTAS.map(([que, donde]) => (
            <div key={que}><dt>{que}</dt><dd>{donde}</dd></div>
          ))}
        </dl>
        <p className="tambien">También he usado PHP, Python, SQL Server, Excel con VBA, Windows Server y switches Cisco.</p>
      </section>

      <section className="seccion cierre">
        <h2>¿Tienes algo por construir o por arreglar?</h2>
        <p className="entrada">Cuéntame qué necesitas. También arreglo páginas web por <a href={FIVERR} target="_blank" rel="noreferrer">Fiverr</a>.</p>
        <div className="acciones">
          <a className="boton" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className="boton suave" href={`mailto:${EMAIL}`}>Correo</a>
          <a className="boton suave" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </section>
    </Pagina>
  )
}
