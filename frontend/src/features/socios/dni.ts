/** Deja solo los números: se acepta escrito con puntos o espacios. */
export const limpiarDni = (texto: string) => texto.replace(/[.\s]/g, '')

export const esDni = (texto: string) => /^\d{6,9}$/.test(texto)
