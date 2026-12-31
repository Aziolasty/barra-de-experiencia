// ALMACÉN. Todo queda guardado solo en este teléfono, en un único paquete de datos.
const LLAVE = "barra-xp-datos";
const VACIO = { version: 1, actividades: [], energia: null, aprendido: {}, sonido: true, respaldo: null }; // respaldo: día del último que exportaste

export function cargar() {
  try { return { ...structuredClone(VACIO), ...JSON.parse(localStorage.getItem(LLAVE)) }; }
  catch { return structuredClone(VACIO); }
}

// Devuelve false si el teléfono no dejó guardar, para poder avisarte.
export function guardar(datos) {
  try { localStorage.setItem(LLAVE, JSON.stringify(datos)); }
  catch { return false; }
  navigator.storage?.persist?.().catch(() => {}); // pide al teléfono no borrar estos datos
  return true;
}
