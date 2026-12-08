import { Alert, Platform } from 'react-native'

/**
 * Pregunta antes de algo que no se deshace (quitar, enviar, salir). En el
 * teléfono es el diálogo del sistema; en la web, el del navegador, porque el
 * Alert de React Native no hace nada en la web (8/12/2026).
 */
export function confirmar(
  titulo: string,
  mensaje: string,
  opciones: { aceptar: string; cancelar?: string; destructivo?: boolean; alAceptar: () => void },
): void {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n\n${mensaje}`)) opciones.alAceptar()
    return
  }
  Alert.alert(titulo, mensaje, [
    { text: opciones.cancelar ?? 'Cancelar', style: 'cancel' },
    {
      text: opciones.aceptar,
      style: opciones.destructivo ? 'destructive' : 'default',
      onPress: opciones.alAceptar,
    },
  ])
}
