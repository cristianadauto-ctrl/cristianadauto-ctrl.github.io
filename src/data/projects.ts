import { GITHUB } from './contacto'

export interface Project {
  name: string
  title: string
  /** Para qué curso, concurso o encargo se hizo */
  contexto: string
  description: string
  /** Solo lo que se comprobó haciéndolo funcionar o está en su documentación */
  logros: string[]
  tech: string[]
  /** Año y mes, AAAA-MM */
  date: string
  /** Solo si el repositorio existe y es público */
  repo?: string
  /** Página publicada del cliente */
  web?: string
  /** Demostración que se abre en el navegador */
  demo?: string
  architecture: { layer: string; tech: string; role: string }[]
}

export const PROJECTS: Project[] = [
  {
    name: 'agroconecta-mantaro',
    title: 'AgroConecta Mantaro',
    contexto: 'Proyecto de equipo para la III Hackathon UPLA',
    description:
      'Conecta a productores del valle con compradores. El productor publica su lote, el comprador pide directo y cualquiera puede escanear el QR para ver de dónde viene la cosecha.',
    logros: [
      'Si dos compradores piden a la vez, el sistema no vende más de lo que hay.',
      'Un simulador compara cuánto gana el productor si vende al acopiador, directo o en Lima.',
      'GitHub Actions repite sus 20 pruebas en cada cambio, incluidas las de datos inválidos y accesos indebidos.',
    ],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MySQL', 'Tailwind'],
    date: '2026-12',
    repo: `${GITHUB}/agroconecta-mantaro`,
    architecture: [
      { layer: 'Frontend', tech: 'React + Vite + TypeScript', role: 'Interfaz pensada primero para celular y página pública de trazabilidad por QR' },
      { layer: 'API REST', tech: 'Node.js + Express + JWT', role: 'Roles de productor, comprador y administrador; pedidos con descuento atómico de stock' },
      { layer: 'Persistencia', tech: 'MySQL', role: 'Lotes, pedidos, eventos de trazabilidad y registro de integraciones' },
      { layer: 'Integraciones', tech: 'Open-Meteo · OSRM · MIDAGRI', role: 'Clima y heladas, distancias por carretera y precios mayoristas de referencia' },
    ],
  },
  {
    name: 'grutem-portal',
    title: 'GRUTEM',
    contexto: 'Página, marca y cotizaciones para una empresa de maquinaria pesada',
    description:
      'GRUTEM alquila grúas y manipuladores telescópicos en Huancayo y Lima. Su página muestra los equipos y convierte cada pedido en un mensaje de WhatsApp listo para responder.',
    logros: [
      'La página está publicada en grutem.com y se adapta al celular.',
      'El catálogo se busca por nombre o modelo, se filtra por tipo y abre la ficha técnica de cada equipo.',
      'El formulario no deja enviar pedidos incompletos y arma el mensaje con equipo, obra y servicios extra.',
      'Incluye logotipo, manual de marca y una plantilla de Excel que calcula cada cotización.',
    ],
    tech: ['Astro', 'Tailwind', 'Cloudflare', 'Google Workspace', 'Excel'],
    date: '2026-09',
    web: 'https://www.grutem.com',
    architecture: [
      { layer: 'Página', tech: 'Astro + Tailwind', role: 'Cinco páginas estáticas con los datos de la empresa en un solo archivo' },
      { layer: 'Publicación', tech: 'Cloudflare', role: 'Dominio propio y conexión segura' },
      { layer: 'Correo', tech: 'Google Workspace', role: 'Cuentas con el dominio de la empresa y registros SPF, DKIM y DMARC' },
      { layer: 'Pedidos', tech: 'WhatsApp', role: 'El formulario abre el chat con el pedido ya escrito' },
      { layer: 'Cotizaciones', tech: 'Excel', role: 'Subtotal, IGV, total y detracción con fórmulas' },
    ],
  },
  {
    name: 'cubicacion-rumas',
    title: 'Cubicación de rumas',
    contexto: 'Trabajo de CAD y topografía para Bureau Veritas en las minas Raura, Chungar y Carahuacra',
    description:
      'Una ruma es un cerro de concentrado de zinc, plomo o cobre. Para saber cuánto mineral hay, se mide con topografía, se modela en Deswik.CAD y se calcula su volumen.',
    logros: [
      'Modelé las rumas de Chungar en 2025 y las de Carahuacra en 2026, y presenté el informe técnico de cada mina.',
      'Automaticé el cálculo con una macro en VB.NET que lee los puntos del topógrafo, descarta los que no son mineral y entrega volumen, vistas y registro.',
      'En dos rumas que ya estaban calculadas a mano, la macro dio una diferencia menor de 3 %.',
    ],
    tech: ['Deswik.CAD', 'VB.NET', 'Topografía', 'Excel'],
    date: '2026-11',
    architecture: [
      { layer: 'Entrada', tech: 'Excel, TXT o CSV', role: 'Puntos del topógrafo con número, este, norte, cota y código' },
      { layer: 'Limpieza', tech: 'Macro en VB.NET', role: 'Aparta estaciones, puntos de pared, cotas erradas y picos aislados, y anota el motivo' },
      { layer: 'Modelo', tech: 'Deswik.CAD', role: 'Triangula la superficie, dibuja la base y crea el sólido entre ambas' },
      { layer: 'Entrega', tech: 'CSV, imágenes y archivo de Deswik', role: 'Volumen y área por ruma, tres vistas y registro de cada paso' },
    ],
  },
  {
    name: 'QhatuPeruu',
    title: 'QhatuPerú',
    contexto: 'Sistema web de gestión comercial en Java',
    description:
      'Lleva artículos, proveedores, órdenes de compra, guías de envío y reportes en un solo lugar, con acceso según el rol de cada usuario.',
    logros: [
      'Si un vendedor escribe la dirección de un módulo que no le toca, el sistema no lo deja pasar.',
      'Al recibir una compra o enviar una guía, el stock cambia en la misma operación: se guarda todo o no se guarda nada.',
      'Las contraseñas se guardan cifradas con BCrypt y los formularios rechazan pedidos enviados desde otras páginas.',
      'En cada cambio, GitHub Actions lo compila, corre sus pruebas y lo levanta con Docker.',
    ],
    tech: ['Java', 'Jakarta EE', 'JSP', 'MySQL', 'JUnit', 'Docker'],
    date: '2026-07',
    repo: `${GITHUB}/QhatuPeruu`,
    architecture: [
      { layer: 'Presentación', tech: 'JSP', role: 'Formularios, listados, reportes y panel principal' },
      { layer: 'Controlador', tech: 'Jakarta Servlets', role: 'Peticiones HTTP, sesiones, permisos por rol y protección de formularios' },
      { layer: 'Acceso a datos', tech: 'JDBC + DAO', role: 'Consultas separadas por entidad; compras, guías y stock en una sola transacción' },
      { layer: 'Persistencia', tech: 'MySQL', role: 'Once tablas: artículos, compras, guías, usuarios, roles y más' },
    ],
  },
  {
    name: 'upla-prestamos-ti',
    title: 'Préstamos TI UPLA',
    contexto: 'Proyecto final universitario en Power Apps',
    description:
      'Un colaborador pide una laptop, un proyector o una tablet, y el administrador de TI aprueba, rechaza y controla el inventario.',
    logros: [
      'Un equipo solicitado deja de aparecer como disponible para los demás, y se libera si rechazan la solicitud.',
      'Pasada la fecha de devolución, calcula una multa de S/ 5 por día.',
      'Tiene nueve pantallas para dos roles: colaborador y administrador de TI.',
    ],
    tech: ['Power Apps', 'Power Fx', 'SharePoint'],
    date: '2026-05',
    demo: '/demos/prestamos.html',
    architecture: [
      { layer: 'Interfaz', tech: 'Power Apps Canvas', role: 'Nueve pantallas: catálogo, solicitud, historial, gestión e inventario' },
      { layer: 'Reglas', tech: 'Power Fx', role: 'Permisos por rol, estados del préstamo y cálculo de multas' },
      { layer: 'Datos', tech: 'SharePoint Lists', role: 'Tres listas: usuarios, equipos y préstamos' },
    ],
  },
  {
    name: 'ecosalud-gestion-residuos',
    title: 'EcoSalud',
    contexto: 'Trabajo de dos personas para el curso Taller de Desarrollo de Apps',
    description:
      'Registra el peso de los residuos de un centro de salud y pide aprobación antes de recogerlos, para que cada recojo tenga responsable y fecha.',
    logros: [
      'El botón de guardar no se activa si falta un dato o el peso no es válido.',
      'Al superar los 50 kg, alerta también al supervisor ambiental.',
      'La aprobación llega como tarjeta al correo y la respuesta actualiza el registro.',
    ],
    tech: ['Power Apps', 'Power Automate', 'SharePoint'],
    date: '2026-07',
    demo: '/demos/ecosalud.html',
    architecture: [
      { layer: 'Interfaz', tech: 'Power Apps Canvas', role: 'Paneles de operario y administrador, y registro de pesaje' },
      { layer: 'Automatización', tech: 'Power Automate', role: 'Flujo de aprobación de siete pasos con avisos por correo' },
      { layer: 'Datos', tech: 'SharePoint Lists', role: 'Historial de recojos con peso, tipo, estado y comentario' },
    ],
  },
  {
    name: 'sistemas-tesis-upla',
    title: 'Gestión de Tesis',
    contexto: 'Programa de escritorio basado en el reglamento de grados de la UPLA',
    description:
      'Sigue un expediente de tesis desde que el estudiante envía su plan hasta que el decano expide el título. Cada persona ve solo su parte del trámite.',
    logros: [
      'Si la similitud pasa del 30 %, el expediente vuelve al estudiante con observaciones.',
      'Solo avanza a sustentación cuando al menos dos de los tres jurados dan informe favorable.',
      'Ningún paso se puede adelantar: si no toca, el programa explica qué falta.',
      'Las pruebas con JUnit recorren el trámite completo, desde el plan hasta el título.',
    ],
    tech: ['Java 21', 'Swing', 'FlatLaf', 'JDBC', 'MySQL', 'JUnit'],
    date: '2026-05',
    repo: `${GITHUB}/gestion-tesis-upla`,
    architecture: [
      { layer: 'Vista', tech: 'Java Swing + FlatLaf', role: 'Un panel por rol: estudiante, coordinador, asesor, jurado y decano' },
      { layer: 'Controlador', tech: 'Java', role: 'Desde qué estado se puede dar cada paso del trámite' },
      { layer: 'Datos', tech: 'JDBC + DAO', role: 'Acceso a MySQL separado por entidad' },
    ],
  },
  {
    name: 'fotogrametria-namballe',
    title: 'Fotogrametría Namballe',
    contexto: 'Trabajo de campo en Namballe, Cajamarca, en la frontera con Ecuador',
    description:
      'Levantamiento topográfico y fotogramétrico con dron para el replanteo de una obra pública: la ampliación de la electrificación rural en los caseríos de Namballe (CUI 2526611).',
    logros: [
      'Volé un DJI Mini 3 Pro con rutas planificadas en DroneDeploy, sobre el pueblo y sus anexos.',
      'En tierra trabajé con receptores GNSS: una base en trípode y otro móvil en bastón.',
      'De cada vuelo salió un ortomosaico, una sola imagen a escala del terreno, que trabajé en QGIS.',
    ],
    tech: ['DJI Mini 3 Pro', 'DroneDeploy', 'GNSS', 'QGIS'],
    date: '2025-08',
    architecture: [
      { layer: 'Captura', tech: 'DJI Mini 3 Pro', role: 'Vuelos con solapamiento frontal y lateral' },
      { layer: 'Planificación', tech: 'DroneDeploy', role: 'Ruta y área de vuelo' },
      { layer: 'Medición en tierra', tech: 'Receptores GNSS', role: 'Base en trípode y receptor móvil en bastón' },
      { layer: 'Procesamiento', tech: 'QGIS', role: 'Revisión del ortomosaico y entregables' },
    ],
  },
  {
    name: 'supervolks-club-web',
    title: 'Club Super Volks',
    contexto: 'Proyecto final de desarrollo web de 2025, rediseñado en diciembre',
    description:
      'Página del club de Volkswagen Escarabajo de Huancayo y Concepción. Eliges un color y toda la portada toma el de ese auto del club.',
    logros: [
      'El escarabajo de la portada es un modelo 3D que se gira con el dedo. Cambia de pintura y de número, y sus ruedas giran lo que avanza.',
      'El visor 3D está escrito en WebGL, sin librerías, y reduje el modelo de 862 a 321 KB para que cargue rápido.',
      'Se maneja con el teclado y respeta a quien pide menos movimiento en su equipo.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'WebGL'],
    date: '2026-12',
    demo: '/demos/supervolks/index.html',
    architecture: [
      { layer: 'Estructura', tech: 'HTML', role: 'Portada, garaje, rutas y contacto en una sola página' },
      { layer: 'Diseño', tech: 'CSS', role: 'Colores que cambian con el auto elegido y adaptación a celular' },
      { layer: 'Interacción', tech: 'JavaScript', role: 'Selector de color, visor de fotos y revisión del formulario' },
      { layer: 'Auto en 3D', tech: 'WebGL', role: 'Pintura, cromo, vidrio, sombra y número calculados en la tarjeta gráfica' },
    ],
  },
]

export const proyecto = (nombre: string) => PROJECTS.find((p) => p.name === nombre)!
