const foto = (n: string) => `/proyectos/namballe-${n}.webp`

/** Ortomosaicos de los vuelos y las etapas del trabajo de campo */
export default function Vuelos() {
  return (
    <div className="vuelos">
      <figure>
        <img src={foto('balsa')} alt="Ortomosaico de La Balsa: casas entre el cerro y un río marrón, la plaza, el puente y la carretera en curva." width="1565" height="715" loading="lazy" />
        <figcaption><strong>La Balsa</strong> El río es la frontera con Ecuador y el puente la cruza.</figcaption>
      </figure>
      <div className="vuelos-par">
        <figure>
          <img src={foto('pueblo')} alt="Ortomosaico del pueblo de Namballe: manzanas en cuadrícula junto al río y su puente de entrada." width="540" height="932" loading="lazy" />
          <figcaption><strong>Namballe</strong> El pueblo, sus manzanas y el puente de entrada.</figcaption>
        </figure>
        <figure>
          <img src={foto('pampa')} alt="Ortomosaico de Pampa Verde: casas a lo largo de un camino en la ladera, con una plaza ovalada." width="924" height="913" loading="lazy" />
          <figcaption><strong>Pampa Verde</strong> Anexo del distrito, con casas repartidas por la ladera.</figcaption>
        </figure>
      </div>
      <div className="vuelos-proceso">
        <figure>
          <img src={foto('plan')} alt="Plan de vuelo en DroneDeploy: líneas paralelas que cubren el pueblo de Namballe." width="458" height="716" loading="lazy" />
          <figcaption>El plan de vuelo sobre el pueblo.</figcaption>
        </figure>
        <figure>
          <img src={foto('campo')} alt="Con casco y chaleco, un receptor GNSS en bastón y otro en trípode, junto a un hito que dice Ecuador." width="960" height="800" loading="lazy" />
          <figcaption>En campo, con los dos receptores GNSS.</figcaption>
        </figure>
        <figure>
          <img src={foto('plano')} alt="Plano con puntos de medición y líneas de la red dibujados sobre una imagen satelital." width="765" height="504" loading="lazy" />
          <figcaption>Puntos y líneas de la red sobre imagen satelital.</figcaption>
        </figure>
      </div>
    </div>
  )
}
