const FALLBACK_WHATSAPP_PHONE = '5215512345678';

/**
 * Obtiene el teléfono de WhatsApp configurado en variables de entorno,
 * sanitizado a solo dígitos y con fallback seguro.
 * @returns {string}
 */
export const obtenerTelefonoWhatsApp = () => {
  const rawPhone = String(import.meta.env.VITE_WHATSAPP_PHONE || '').replace(/\D/g, '');
  return rawPhone || FALLBACK_WHATSAPP_PHONE;
};

/**
 * Construye una URL limpia de WhatsApp con mensaje prellenado y codificado.
 * @param {string} mensaje
 * @returns {string}
 */
export const construirUrlWhatsApp = (mensaje) => {
  const telefono = obtenerTelefonoWhatsApp();
  const textoCodificado = encodeURIComponent(mensaje);
  return `https://wa.me/${telefono}?text=${textoCodificado}`;
};

/**
 * Enlace de contacto general para cotizar pasteles personalizados en Delicias de Any.
 * @returns {string}
 */
export const obtenerUrlContactoGeneral = () =>
  construirUrlWhatsApp(
    '¡Hola Delicias de Any! Me gustaría cotizar un pastel personalizado.'
  );

/**
 * Enlace de cotización prellenado para un pastel específico del catálogo.
 * @param {string} nombrePostre
 * @returns {string}
 */
export const obtenerUrlCotizacionPostre = (nombrePostre) =>
  construirUrlWhatsApp(
    `¡Hola Delicias de Any! Me interesa cotizar el pastel "${nombrePostre}". ¿Podrían brindarme más información?`
  );
