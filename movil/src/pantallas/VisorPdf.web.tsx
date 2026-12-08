import { useEffect, useRef, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'

import { paletas } from '../tema'

/**
 * El visor del informe en la versión WEB (8/12/2026). Lo mismo que VisorPdf.tsx
 * —solo ver, nunca descargar ni compartir—, sin WebView: pdf.js dibuja las
 * páginas en lienzos dentro de la propia página.
 *
 * pdf.js NO viene de una CDN: está copiado en public/pdfjs (3.11.174, la misma
 * versión que el teléfono) y se verificó contra las MISMAS huellas SRI de
 * VisorPdf.tsx; así la CSP se queda en 'self'. `isEvalSupported: false` mitiga
 * CVE-2024-4367, igual que en el teléfono. El PDF solo existe en memoria.
 */
const SRI_PDF = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e'
const PDFJS = `${process.env.EXPO_BASE_URL ?? ''}/pdfjs`

interface PaginaPdf {
  getViewport(o: { scale: number }): { width: number; height: number }
  render(o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }): { promise: Promise<void> }
}
interface DocumentoPdf {
  numPages: number
  getPage(n: number): Promise<PaginaPdf>
  destroy(): Promise<void>
}
interface PdfJs {
  GlobalWorkerOptions: { workerSrc: string }
  getDocument(o: { data: Uint8Array; isEvalSupported: boolean }): { promise: Promise<DocumentoPdf> }
}

let cargando: Promise<PdfJs> | null = null

/** Carga pdf.js una sola vez, con su huella SRI. */
function cargarPdfJs(): Promise<PdfJs> {
  const ventana = window as unknown as { pdfjsLib?: PdfJs }
  if (ventana.pdfjsLib) return Promise.resolve(ventana.pdfjsLib)
  cargando ??= new Promise<PdfJs>((resolver, rechazar) => {
    const script = document.createElement('script')
    script.src = `${PDFJS}/pdf.min.js`
    script.integrity = SRI_PDF
    script.onload = () => {
      const lib = ventana.pdfjsLib
      if (!lib) return rechazar(new Error('pdf.js no cargó'))
      lib.GlobalWorkerOptions.workerSrc = `${PDFJS}/pdf.worker.min.js`
      resolver(lib)
    }
    script.onerror = () => {
      cargando = null
      rechazar(new Error('pdf.js no cargó'))
    }
    document.head.appendChild(script)
  })
  return cargando
}

export function VisorPdf({
  base64,
  titulo,
  onCerrar,
}: {
  base64: string | null
  titulo: string
  onCerrar: () => void
}) {
  return (
    <Modal visible={base64 !== null} animationType="slide" onRequestClose={onCerrar}>
      <View style={estilos.pantalla}>
        <View style={estilos.cabecera}>
          <Text style={estilos.titulo} numberOfLines={1}>
            {titulo}
          </Text>
          <Pressable onPress={onCerrar} accessibilityRole="button" hitSlop={12}>
            <Text style={estilos.cerrar}>Cerrar</Text>
          </Pressable>
        </View>
        {base64 !== null && <Paginas base64={base64} />}
      </View>
    </Modal>
  )
}

/** Las páginas del PDF, dibujadas al ancho de la pantalla (nítidas en pantallas densas). */
function Paginas({ base64 }: { base64: string }) {
  const caja = useRef<HTMLDivElement | null>(null)
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando')

  useEffect(() => {
    let vivo = true
    const destino = caja.current
    setEstado('cargando')
    ;(async () => {
      try {
        const lib = await cargarPdfJs()
        const datos = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
        const pdf = await lib.getDocument({ data: datos, isEvalSupported: false }).promise
        if (!vivo || !destino) return
        destino.replaceChildren()
        const ancho = Math.max(destino.clientWidth - 20, 200)
        for (let i = 1; i <= pdf.numPages; i++) {
          const pagina = await pdf.getPage(i)
          if (!vivo) return
          const escala =
            (ancho * (window.devicePixelRatio || 1)) / pagina.getViewport({ scale: 1 }).width
          const vista = pagina.getViewport({ scale: escala })
          const lienzo = document.createElement('canvas')
          lienzo.width = vista.width
          lienzo.height = vista.height
          Object.assign(lienzo.style, {
            display: 'block',
            margin: '10px auto',
            width: 'calc(100% - 20px)',
            height: 'auto',
            background: '#fff',
            boxShadow: '0 1px 4px rgba(0,0,0,.4)',
          })
          destino.appendChild(lienzo)
          const contexto = lienzo.getContext('2d')
          if (contexto) await pagina.render({ canvasContext: contexto, viewport: vista }).promise
        }
        void pdf.destroy()
        if (vivo) setEstado('listo')
      } catch {
        if (vivo) setEstado('error')
      }
    })()
    return () => {
      vivo = false
      destino?.replaceChildren()
    }
  }, [base64])

  return (
    <div
      style={{ flex: 1, overflowY: 'auto', background: '#525659', userSelect: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {estado !== 'listo' && (
        <div style={{ color: '#fff', font: '15px sans-serif', padding: 24, textAlign: 'center' }}>
          {estado === 'cargando'
            ? 'Cargando el informe…'
            : 'No se pudo mostrar el PDF. Revisa la conexión y vuelve a intentarlo.'}
        </div>
      )}
      <div ref={caja} />
    </div>
  )
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#525659' },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: paletas.claro.azul,
  },
  titulo: { color: '#fff', fontSize: 16, fontWeight: '600', flex: 1, marginRight: 12 },
  cerrar: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
