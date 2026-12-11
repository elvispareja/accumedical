import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import {
  guardarProductosPropios,
  productosPropios,
  type ProductoFormulario,
} from '@/shared/aseguradoras/api'
import { PolizasPanel } from '@/shared/aseguradoras/components/PolizasPanel'
import {
  ProductosPanel,
  productosDesdeApi,
  productosHaciaApi,
  validarProductos,
} from '@/shared/aseguradoras/components/ProductosPanel'
import { Boton } from '@/shared/components/ui/button'
import { useToast } from '@/shared/components/ui/toast'

function mensajeDeError(error: unknown, porDefecto: string): string {
  const detalle = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
  return typeof detalle === 'string' ? detalle : porDefecto
}

/**
 * **La telemedicina directa de AccuMedical, sin bróker** (11/12/2026, pedido del
 * usuario): AccuMedical hace de cliente ella misma. Aquí van su contrato y sus
 * productos con las condiciones —los MISMOS paneles que en la ficha de un
 * cliente—, colgados de la ficha interna. La base de pacientes de cada producto
 * la carga el Coordinador de AccuMedical en Farmacovigilancia, y las recetas se
 * despachan en esta Red convenio.
 *
 * Los productos los lleva quien gestiona las compañías (función Contabilidad):
 * a quien solo lleva la red, el servidor le responde 403 y aquí se dice.
 */
export function TelemedicinaPropiaPanel({ aseguradoraId }: { aseguradoraId: string }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const consulta = useQuery({
    queryKey: ['productos-propios'],
    queryFn: productosPropios,
    retry: false,
  })
  const [productos, setProductos] = useState<ProductoFormulario[]>([])
  const [cambiado, setCambiado] = useState(false)
  useEffect(() => {
    if (consulta.data) {
      setProductos(productosDesdeApi(consulta.data))
      setCambiado(false)
    }
  }, [consulta.data])

  const guardar = useMutation({
    mutationFn: () => guardarProductosPropios(productosHaciaApi(productos)),
    onSuccess: (guardados) => {
      queryClient.setQueryData(['productos-propios'], guardados)
      toast.exito('Productos de AccuMedical guardados')
    },
    onError: (error) =>
      toast.error(mensajeDeError(error, 'No se pudieron guardar los productos')),
  })

  if (consulta.isPending) {
    return <div className="h-24 animate-pulse rounded-md bg-tenue" role="status" />
  }
  if (consulta.isError) {
    const estado = (consulta.error as { response?: { status?: number } })?.response?.status
    return (
      <p className="text-sm text-tenue-fg">
        {estado === 403
          ? 'Los productos de AccuMedical los lleva quien gestiona las compañías (función Contabilidad).'
          : 'No pudimos cargar los productos de AccuMedical. Recarga la página.'}
      </p>
    )
  }

  function alGuardar() {
    const error = validarProductos(productos)
    if (error) return toast.error(error)
    guardar.mutate()
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-display text-sm font-semibold">Contrato y condiciones</h3>
        <p className="mb-4 mt-0.5 text-sm text-tenue-fg">
          El documento del que sale cada producto: sus condiciones del servicio, con su vigencia.
        </p>
        <PolizasPanel aseguradoraId={aseguradoraId} categoria="polizas" />
      </div>

      <div>
        <h3 className="font-display text-sm font-semibold">Productos</h3>
        <p className="mb-4 mt-0.5 text-sm text-tenue-fg">
          Lo que AccuMedical ofrece por sí misma, con su cobertura. Un producto completo ya puede
          recibir su base de pacientes en Farmacovigilancia.
        </p>
        <ProductosPanel
          productos={productos}
          onCambiar={(siguientes) => {
            setProductos(siguientes)
            setCambiado(true)
          }}
          clienteConFarmacia
          aseguradoraId={aseguradoraId}
        />
        <div className="mt-5 flex justify-end">
          <Boton onClick={alGuardar} disabled={!cambiado || guardar.isPending}>
            {guardar.isPending ? 'Guardando…' : 'Guardar productos'}
          </Boton>
        </div>
      </div>
    </div>
  )
}
