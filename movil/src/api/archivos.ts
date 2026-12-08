import { Directory, File, Paths } from 'expo-file-system'

import { urlDeApi } from './cliente'
import { leerToken } from '../sesion/almacen'

// Los archivos en el TELÉFONO (fotos, audio, el PDF). La versión web está en
// archivos.web.ts; Metro elige uno u otro según la plataforma.

/**
 * Adjunta un archivo local al formulario. El fetch estándar del SDK 57 ya no
 * acepta la parte {uri, name, type} de React Native («unsupported
 * FormDataPart implementation»): se adjunta un File de expo-file-system, que
 * implementa la interfaz Blob y pone solo su nombre y tipo. El servidor igual
 * valida el contenido real con magic.
 */
export async function adjuntar(cuerpo: FormData, uri: string, _nombre: string): Promise<void> {
  cuerpo.append('archivo', new File(uri) as unknown as Blob)
}

/**
 * El PDF del informe para VERLO en la app (nunca compartirlo): se baja con el
 * Bearer, se lee en base64 y el archivo se BORRA en el acto, para que no quede
 * copia del dato clínico en el teléfono.
 */
export async function informePdfEnBase64(visitaId: string): Promise<string> {
  const token = await leerToken()
  const descargado = await File.downloadFileAsync(
    urlDeApi(`/concurrencia/auditor/visitas/${visitaId}/informe.pdf`),
    new Directory(Paths.cache),
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      idempotent: true,
    },
  )
  const archivo = new File(descargado.uri)
  try {
    return await archivo.base64()
  } finally {
    archivo.delete()
  }
}
