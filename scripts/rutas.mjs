// GitHub Pages responde 404 en las rutas de la aplicación. Una copia de index.html en cada una lo evita.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const inicio = readFileSync('dist/index.html', 'utf8')
const notas = readdirSync('dist/posts').filter((f) => f.endsWith('.md')).map((f) => `posts/${f.slice(0, -3)}`)

for (const ruta of ['posts', 'blog', 'habilidades', 'proyectos', 'personal', 'contacto', 'lab', ...notas]) {
  mkdirSync(`dist/${ruta}`, { recursive: true })
  writeFileSync(`dist/${ruta}/index.html`, inicio.replace('rel="canonical" href="https://adauto.tech/"', `rel="canonical" href="https://adauto.tech/${ruta}/"`))
}
