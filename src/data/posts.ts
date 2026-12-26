export interface BlogPostMeta {
  slug: string
  title: string
  date: string
  readTime: string
  tags: string[]
  excerpt: string
}

export const POSTS: BlogPostMeta[] = [
  {
    slug: 'dji-fotogrametria',
    title: 'Fotogrametría con drones DJI: del vuelo al modelo 3D',
    date: '2026-04-10',
    readTime: '1 min',
    tags: ['dji', 'fotogrametria', 'python', 'gis'],
    excerpt:
      'Cómo capturar, procesar y generar ortomosaicos con imágenes aéreas usando Python y QGIS. Flujo completo de trabajo.',
  },
  {
    slug: 'powerapps-sharepoint',
    title: 'Power Apps + SharePoint: La dupla para PYMEs',
    date: '2025-03-01',
    readTime: '2 min',
    tags: ['powerapps', 'sharepoint', 'microsoft365'],
    excerpt:
      'Construcción de aplicaciones empresariales funcionales sin servidores propios aprovechando el ecosistema de Microsoft.',
  },
  {
    slug: 'cisco-vlans',
    title: 'VLANs y routing inter-VLAN con Cisco: guía práctica',
    date: '2025-01-22',
    readTime: '2 min',
    tags: ['cisco', 'redes', 'vlan', 'networking'],
    excerpt:
      'Diseño e implementación de redes segmentadas en switches administrables y router-on-a-stick con Cisco IOS.',
  },
]
