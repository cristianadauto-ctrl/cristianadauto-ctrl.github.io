# adauto.tech

Portafolio de Cristian Adauto. React, TypeScript y Vite.

La portada dibuja el relieve real del Valle del Mantaro con WebGL 2, sin librerías 3D. La luz y las sombras salen de la posición del sol en Concepción a la hora actual, y de ahí sale también el tema claro u oscuro de todo el sitio.

## Usarlo

```
npm ci
npm run dev
```

`npm run build` revisa los tipos y deja el sitio en `dist/`. El sitio compilado está en la rama `main`, que es la que muestra GitHub Pages; el código está en `codigo`. Para publicar, se compila y se copia `dist/` a `main`.

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Proyectos | `src/data/projects.ts` |
| Trayectoria | `src/data/trayectoria.ts` |
| Correo, WhatsApp y redes | `src/data/contacto.ts` |
| Notas | `src/data/posts.ts` y `public/posts/` |
| Demostraciones (Préstamos TI, EcoSalud, Super Volks) | `public/demos/` |
| Capturas y fotos de los proyectos | `public/proyectos/` |
| Colores | primeras líneas de `src/index.css` |
| Relieve | `src/relieve/`; los datos se regeneran con `node scripts/relieve.cjs public/relieve/valle.bin` |

## Datos

Altitudes: Terrain Tiles (Tilezen/AWS). Cauce del río: © colaboradores de OpenStreetMap, ODbL. Clima: Open-Meteo.

Modelo 3D del escarabajo: [Volkswagen Beetle 1957](https://sketchfab.com/3d-models/free-volkswagen-beetle-1957-dad1bf64ba9a489ab8bdb0897c79d9fa) de Velrifea, CC BY 4.0, adaptado.
