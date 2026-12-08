import { ErrorDeApi, urlDeApi } from './cliente'

// Los archivos en la WEB (8/12/2026). La cámara, la galería y el micrófono del
// navegador entregan direcciones blob: o data: en memoria; nada se escribe en
// el disco del equipo.

/** Adjunta la foto o el audio. El nombre lleva la extensión real del tipo. */
export async function adjuntar(cuerpo: FormData, uri: string, nombre: string): Promise<void> {
  const blob = await (await fetch(uri)).blob()
  const extension = blob.type.includes('webm')
    ? 'webm'
    : blob.type.includes('mp4') || blob.type.includes('m4a')
      ? 'm4a'
      : blob.type.includes('png')
        ? 'png'
        : blob.type.includes('ogg')
          ? 'ogg'
          : 'jpg'
  cuerpo.append('archivo', blob, `${nombre}.${extension}`)
}

/** El PDF del informe para VERLO (nunca descargarlo): llega con la cookie, queda en memoria. */
export async function informePdfEnBase64(visitaId: string): Promise<string> {
  const respuesta = await fetch(urlDeApi(`/concurrencia/auditor/visitas/${visitaId}/informe.pdf`))
  if (!respuesta.ok) throw new ErrorDeApi(respuesta.status, 'No se pudo abrir el PDF del informe.')
  const bytes = new Uint8Array(await respuesta.arrayBuffer())
  let binario = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binario)
}
