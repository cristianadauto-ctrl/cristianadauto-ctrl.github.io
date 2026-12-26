import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface Aviso { control?: string; regla?: string; paso?: number }

/** Muestra una demostración en un teléfono y, al lado, lo que la demostración va contando */
export default function Demo({ src, titulo, children }: { src: string; titulo: string; children: (a: Aviso | null) => ReactNode }) {
  const marco = useRef<HTMLIFrameElement>(null)
  const [aviso, setAviso] = useState<Aviso | null>(null)
  useEffect(() => {
    const oir = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === marco.current?.contentWindow && e.data?.demo) setAviso(e.data)
    }
    addEventListener('message', oir)
    return () => removeEventListener('message', oir)
  }, [])
  return (
    <div className="demo">
      <iframe ref={marco} src={src} title={titulo} loading="lazy" />
      <div className="demo-lado">{children(aviso)}</div>
    </div>
  )
}
