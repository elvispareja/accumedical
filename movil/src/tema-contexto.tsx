import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { leerPreferencia, guardarPreferencia } from './sesion/almacen'
import { paletas, type ModoTema, type Paleta } from './tema'

// El modo elegido se recuerda entre sesiones. No es un secreto: en el teléfono
// va al llavero (ya está en la app); en la web, a localStorage (almacen.web.ts).
const CLAVE = 'accumedical.tema'

interface ContextoTema {
  modo: ModoTema
  colores: Paleta
  alternar: () => void
}

const Contexto = createContext<ContextoTema>({
  modo: 'claro',
  colores: paletas.claro,
  alternar: () => {},
})

export function TemaProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<ModoTema>('claro')

  useEffect(() => {
    ;(async () => {
      const guardado = await leerPreferencia(CLAVE)
      if (guardado === 'oscuro' || guardado === 'claro') setModo(guardado)
    })()
  }, [])

  const valor = useMemo<ContextoTema>(
    () => ({
      modo,
      colores: paletas[modo],
      alternar: () => {
        setModo((previo) => {
          const siguiente = previo === 'claro' ? 'oscuro' : 'claro'
          guardarPreferencia(CLAVE, siguiente).catch(() => {})
          return siguiente
        })
      },
    }),
    [modo],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useTema(): ContextoTema {
  return useContext(Contexto)
}
