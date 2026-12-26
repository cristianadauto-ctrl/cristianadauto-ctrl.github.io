const foto = (n: string) => `/proyectos/mina-${n}.webp`

/** El trabajo en el almacén de concentrado, antes de pasar a Deswik */
export default function Mina() {
  return (
    <div className="mina">
      <figure>
        <img src={foto('ruma')} alt="Dos personas de espaldas, con traje blanco, casco y chaleco de Bureau Veritas, miden con una estación total una ruma que casi llega al techo del almacén." width="1280" height="720" loading="lazy" />
        <figcaption>Una ruma dentro del almacén. La estación total mide su forma punto por punto.</figcaption>
      </figure>
      <figure>
        <img src={foto('estacion')} alt="Una persona de espaldas mira por la estación total. Al fondo, otra está con un bastón junto a una ruma." width="960" height="1280" loading="lazy" />
        <figcaption>En pleno levantamiento: la estación total aquí y el bastón al pie de la ruma.</figcaption>
      </figure>
      <figure>
        <img src={foto('equipo')} alt="Dos personas con casco, lentes, respirador, traje blanco y chaleco naranja levantan el pulgar en una escalera de la mina." width="960" height="1280" loading="lazy" />
        <figcaption>Con respirador, lentes, casco y traje: así se entra al concentrado.</figcaption>
      </figure>
    </div>
  )
}
