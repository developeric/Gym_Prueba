/** Mensaje para cuando la base no acepta un cambio. */
export const falloAlGuardar = (error: { code?: string }) =>
  error.code === '42501' ? 'Tu cuenta no tiene permiso para hacer esto.' : 'No se pudo guardar. Revisa internet y vuelve a probar.'
