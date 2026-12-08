// La versión WEB del almacén (8/12/2026). En el navegador la sesión es la
// cookie httpOnly del servidor (__Host-session): el JavaScript no la ve, no la
// guarda y no la puede robar. Aquí no hay token: nada en localStorage ni en
// sessionStorage. El perfil vive solo en memoria mientras la pestaña está
// abierta. Mismas funciones que almacen.ts; Metro elige este archivo en la web.

let perfil: string | null = null

export async function guardarToken(_token: string): Promise<void> {}

export async function leerToken(): Promise<string | null> {
  return null
}

/** En el navegador no se sabe sin preguntar: la cookie es invisible. Decide el servidor. */
export async function haySesionGuardada(): Promise<boolean> {
  return true
}

const METODOS_MUTANTES = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

function leerCookie(nombre: string): string | undefined {
  const escapado = nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return document.cookie.match(new RegExp(`(?:^|;\\s*)${escapado}=([^;]+)`))?.[1]
}

/**
 * La cookie de sesión viaja sola. Lo que se agrega es el token CSRF (doble
 * envío, igual que las demás webs de la plataforma) en toda mutación.
 */
export async function cabecerasDeSesion(metodo: string): Promise<Record<string, string>> {
  if (!METODOS_MUTANTES.has(metodo.toUpperCase())) return {}
  const csrf =
    leerCookie('__Host-csrf_token') ?? leerCookie('__Secure-csrf_token') ?? leerCookie('csrf_token')
  return csrf ? { 'X-CSRF-Token': decodeURIComponent(csrf) } : {}
}

export async function borrarToken(): Promise<void> {
  perfil = null
}

export async function guardarPerfil(datos: unknown): Promise<void> {
  perfil = JSON.stringify(datos)
}

export async function leerPerfil<T>(): Promise<T | null> {
  return perfil ? (JSON.parse(perfil) as T) : null
}

// El modo claro/oscuro no es secreto: localStorage basta.
export async function leerPreferencia(clave: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(clave)
  } catch {
    return null
  }
}

export async function guardarPreferencia(clave: string, valor: string): Promise<void> {
  try {
    window.localStorage.setItem(clave, valor)
  } catch {
    // navegación privada sin almacenamiento: se queda el modo de esta visita
  }
}
