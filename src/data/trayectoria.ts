export interface Etapa {
  fechas: string
  lugar: string
  titulo: string
  quien: string
  detalle: string
}

/** De lo más reciente a lo más antiguo */
export const TRAYECTORIA: Etapa[] = [
  {
    fechas: 'Nov 2026', lugar: 'Mina Carahuacra, Yauli',
    titulo: 'Cadista', quien: 'Bureau Veritas Commodities Perú',
    detalle: 'Cubiqué las rumas de zinc, plomo y cobre con una macro de Deswik y presenté el informe técnico.',
  },
  {
    fechas: 'Nov 2025', lugar: 'Mina Chungar, Pasco',
    titulo: 'Modelador en Deswik', quien: 'Inspectorate, de Bureau Veritas',
    detalle: 'Modelé las rumas de zinc y plomo, calculé su volumen y presenté el informe técnico.',
  },
  {
    fechas: 'Ago 2025', lugar: 'Namballe, Cajamarca',
    titulo: 'Fotogrametría con dron', quien: 'Electrificación rural',
    detalle: 'Vuelo y ortomosaico para el replanteo de una red de electrificación.',
  },
  {
    fechas: 'Desde 2025', lugar: 'Huancayo, Junín',
    titulo: 'Ingeniería de Sistemas y Computación', quien: 'Universidad Peruana Los Andes',
    detalle: 'Mientras estudio construí QhatuPerú, Gestión de Tesis, Préstamos TI UPLA y AgroConecta Mantaro.',
  },
  {
    fechas: 'Jul 2024 a ene 2025', lugar: 'Áncash y La Libertad',
    titulo: 'Técnico de estudios de sitio (TSS)', quien: 'Inversiones Danna, subcontratista de YOFC Perú',
    detalle: 'Estudios de sitio para llevar fibra óptica e internet a zonas rurales.',
  },
  {
    fechas: 'Dic 2023 a ene 2024', lugar: 'Mina Raura',
    titulo: 'Asistente CAD y de topografía', quien: 'Bureau Veritas',
    detalle: 'Levantamiento de rumas de mineral para el inventario anual de la mina.',
  },
  {
    fechas: 'Sep 2022 a dic 2024', lugar: 'Concepción, Junín',
    titulo: 'Asistente administrativo y estudiante técnico', quien: 'I.E.S.T.P. De Concepción',
    detalle: 'Soporte a usuarios, expedientes y digitalización en secretaría académica. En 2024 me titulé en Arquitectura de Plataformas y Servicios de TI.',
  },
]
