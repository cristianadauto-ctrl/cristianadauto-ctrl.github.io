import Pagina from '../components/Pagina'

const INTERESES = [
  ['Restauración automotriz', 'Diagnóstico eléctrico y mantenimiento de vehículos clásicos.'],
  ['Club Supervolks', 'Rutas, organización y difusión cultural con la comunidad automotriz de Concepción y Huancayo.'],
  ['Drones y mapas', 'Cartografía, cálculo de volúmenes y modelos 3D en campo.'],
  ['Hardware y redes', 'Montaje de computadoras, switches Cisco y servidores.'],
  ['League of Legends', 'Análisis de meta y decisiones tácticas en tiempo real.'],
  ['Cocina peruana', 'Precisión, balance y tiempos aplicados a recetas tradicionales.'],
]

export default function Personal() {
  return (
    <Pagina>
      <section className="seccion primera">
        <h1>Fuera del trabajo</h1>
        <p className="entrada">Lo que hago cuando no estoy programando también cambia mi forma de resolver problemas.</p>
        <dl className="herramientas">
          {INTERESES.map(([que, detalle]) => <div key={que}><dt>{que}</dt><dd>{detalle}</dd></div>)}
        </dl>
      </section>
    </Pagina>
  )
}
