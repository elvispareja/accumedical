import { Directory, File, Paths } from 'expo-file-system'

// Dónde guarda pendientes.ts lo que el auditor hace sin señal, en el TELÉFONO:
// el directorio de documentos de la app, una carpeta por usuario. La versión
// web (solo en memoria) está en disco.web.ts.

const RAIZ = new Directory(Paths.document, 'pendientes')

function carpeta(usuario: string | null): Directory {
  return new Directory(RAIZ, usuario ?? 'sin-sesion')
}

export function crearCarpeta(usuario: string | null): void {
  carpeta(usuario).create({ intermediates: true, idempotent: true })
}

export async function leerJson<T>(usuario: string | null, nombre: string): Promise<T | null> {
  const archivo = new File(carpeta(usuario), nombre)
  return archivo.exists ? (JSON.parse(await archivo.text()) as T) : null
}

export async function escribirJson(usuario: string | null, nombre: string, valor: unknown) {
  await new File(carpeta(usuario), nombre).write(JSON.stringify(valor))
}

/** Copia el archivo (la foto ya en JPEG, o el audio) a la carpeta privada; devuelve su URI. */
export async function copiarArchivo(usuario: string | null, uri: string, nombre: string) {
  const copia = new File(carpeta(usuario), nombre)
  await new File(uri).copy(copia)
  return copia.uri
}

export function borrarArchivo(uri: string): void {
  const archivo = new File(uri)
  if (archivo.exists) archivo.delete()
}

export function borrarCarpeta(usuario: string | null): void {
  const dir = carpeta(usuario)
  if (dir.exists) dir.delete()
}
