// RESPALDO. Exporta tus datos a un archivo y los recupera desde él.
// Importar siempre SUMA lo que falta: nunca borra ni repite lo que ya está en el teléfono.
import { SKILLS, XP, claveDeFecha } from "./reglas.js";

const APP = "barra-de-experiencia";
const VERSION = 1;
const MAXIMO = 10_000_000; // bytes; un respaldo real pesa mucho menos

// Devuelve "listo", "descargado" (sin forma de confirmar que quedó guardado) o "cancelado".
export async function exportar(datos) {
  const { actividades, energia, aprendido } = datos;
  const contenido = JSON.stringify({ app: APP, version: VERSION, creado: new Date().toISOString(), actividades, energia, aprendido }, null, 1);
  const archivo = new File([contenido], `barra-xp-respaldo-${claveDeFecha(new Date())}.json`, { type: "application/json" });

  // En iPhone abre el menú Compartir, donde está "Guardar en Archivos"
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return "listo"; }
    catch (e) { if (e.name === "AbortError") return "cancelado"; } // con otro error, prueba la descarga
  }
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = archivo.name;
  document.body.append(enlace); enlace.click(); enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60_000);
  return "descargado";
}

// Lee el archivo y revisa cada dato. Si no sirve, lanza un error con un mensaje para mostrar.
export async function leer(archivo) {
  if (archivo.size > MAXIMO) throw new Error("Ese archivo es muy grande para ser un respaldo.");
  let r;
  try { r = JSON.parse(await archivo.text()); } catch { throw new Error("Ese archivo no es un respaldo o está dañado."); }
  if (r?.app !== APP || !Array.isArray(r.actividades)) throw new Error("Ese archivo no es un respaldo de esta app.");
  if (!(r.version <= VERSION)) throw new Error("El respaldo es de una versión más nueva. Actualiza la app primero.");
  const actividades = r.actividades.map(limpiar).filter(Boolean);
  const aprendido = Object.fromEntries(Object.entries(r.aprendido ?? {}).flatMap(([clave, v]) => {
    const skills = skillsValidas(v?.skills);
    return skills.length && Object.hasOwn(XP, v.tamano) ? [[clave, { skills, tamano: v.tamano }]] : [];
  }));
  return { actividades, aprendido, danadas: r.actividades.length - actividades.length };
}

const skillsValidas = (lista) => (Array.isArray(lista) ? SKILLS.map((s) => s.id).filter((id) => lista.includes(id)) : []);

function limpiar(a) {
  const skills = skillsValidas(a?.skills);
  if (!skills.length || typeof a.texto !== "string" || !Object.hasOwn(XP, a.tamano) || !esFecha(a.dia)) return null;
  return { texto: a.texto, skills, tamano: a.tamano, dia: a.dia };
}

function esFecha(dia) {
  if (!/^\d{4}-\d\d-\d\d$/.test(dia)) return false;
  const [anio, mes, d] = dia.split("-").map(Number);
  return claveDeFecha(new Date(anio, mes - 1, d)) === dia;
}

// Actividades del respaldo que no están en el teléfono. Si algo aparece 2 veces en el
// respaldo y 1 en el teléfono, falta 1: así repetir la misma actividad en un día se respeta.
export function lasQueFaltan(delRespaldo, delTelefono) {
  const huella = (a) => JSON.stringify([a.dia, a.texto, [...a.skills].sort(), a.tamano]);
  const cuenta = new Map();
  for (const a of delTelefono) cuenta.set(huella(a), (cuenta.get(huella(a)) ?? 0) + 1);
  return delRespaldo.filter((a) => {
    const quedan = cuenta.get(huella(a)) ?? 0;
    if (quedan) cuenta.set(huella(a), quedan - 1);
    return !quedan;
  });
}
