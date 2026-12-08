// Lo pendiente sin señal, en la WEB (8/12/2026): SOLO en memoria, mientras la
// pestaña está abierta. Dato clínico en el almacenamiento de un navegador —que
// puede ser un equipo compartido— no se deja nunca; si se cierra la pestaña sin
// señal, lo no enviado se pierde (la app avisa antes de salir).

const memoria = new Map<string, string>()

function clave(usuario: string | null, nombre: string) {
  return `${usuario ?? 'sin-sesion'}/${nombre}`
}

export function crearCarpeta(_usuario: string | null): void {}

export async function leerJson<T>(usuario: string | null, nombre: string): Promise<T | null> {
  const crudo = memoria.get(clave(usuario, nombre))
  return crudo ? (JSON.parse(crudo) as T) : null
}

export async function escribirJson(usuario: string | null, nombre: string, valor: unknown) {
  memoria.set(clave(usuario, nombre), JSON.stringify(valor))
}

/** Una copia propia en memoria (blob:), que no depende de la grabadora ni de la cámara. */
export async function copiarArchivo(_usuario: string | null, uri: string, _nombre: string) {
  return URL.createObjectURL(await (await fetch(uri)).blob())
}

export function borrarArchivo(uri: string): void {
  if (uri.startsWith('blob:')) URL.revokeObjectURL(uri)
}

export function borrarCarpeta(usuario: string | null): void {
  const prefijo = `${usuario ?? 'sin-sesion'}/`
  for (const k of [...memoria.keys()]) if (k.startsWith(prefijo)) memoria.delete(k)
}
