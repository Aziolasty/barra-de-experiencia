// AJUSTES. Sonido y respaldo.
import { claveDeFecha } from "./reglas.js";
import { exportar, lasQueFaltan, leer } from "./respaldo.js";
import { sonar } from "./sonido.js";

const $ = (id) => document.getElementById(id);
let datos, alGuardar, alImportar, porSumar = null;

const cuantas = (n) => `${n} ${n === 1 ? "actividad" : "actividades"}`;
const decir = (texto) => { $("estado-respaldo").textContent = texto; };

function dibujar() {
  $("sonido").textContent = `Sonido: ${datos.sonido ? "sí" : "no"}`;
  $("sonido").setAttribute("aria-pressed", datos.sonido);
  const [anio, mes, dia] = (datos.respaldo ?? "").split("-").map(Number);
  $("ultimo-respaldo").textContent = datos.respaldo
    ? `Último: ${new Date(anio, mes - 1, dia).toLocaleDateString("es-CL", { day: "numeric", month: "long" })}`
    : "Ninguno aún";
  $("sumar-respaldo").hidden = !porSumar;
}

// alGuardar(): escribe los datos en el teléfono. alImportar(actividades, aprendido): suma y redibuja.
export function prepararAjustes(opciones) {
  ({ datos, alGuardar, alImportar } = opciones);
  $("abrir-ajustes").addEventListener("click", () => {
    porSumar = null; decir(""); dibujar();
    $("ajustes").showModal();
  });
}

$("cerrar-ajustes").addEventListener("click", () => $("ajustes").close());

$("sonido").addEventListener("click", () => {
  datos.sonido = !datos.sonido;
  alGuardar(); dibujar();
  if (datos.sonido) sonar("skill"); // una muestra
});

$("exportar").addEventListener("click", async () => {
  porSumar = null; decir(""); dibujar();
  if (!datos.actividades.length) { decir("Aún no hay nada que respaldar."); return; }
  const resultado = await exportar(datos);
  if (resultado === "cancelado") { decir("Cancelaste. No se guardó el respaldo."); return; }
  datos.respaldo = claveDeFecha(new Date());
  alGuardar(); dibujar();
  decir(resultado === "listo" ? `Respaldo listo: ${cuantas(datos.actividades.length)}.` : "Respaldo descargado. Revisa que esté en tus archivos.");
});

$("importar").addEventListener("click", () => $("archivo").click());
$("archivo").addEventListener("change", async () => {
  const archivo = $("archivo").files[0];
  $("archivo").value = ""; // permite elegir el mismo archivo otra vez
  if (!archivo) return;
  porSumar = null;
  try {
    const { actividades, aprendido, danadas } = await leer(archivo);
    const nuevas = lasQueFaltan(actividades, datos.actividades);
    const aprendidoNuevo = Object.keys(aprendido).some((c) => !Object.hasOwn(datos.aprendido, c));
    const aviso = danadas ? ` Salté ${danadas} con datos dañados.` : "";
    if (nuevas.length || aprendidoNuevo) {
      porSumar = { nuevas, aprendido };
      decir(`El respaldo trae ${cuantas(actividades.length)}. Aquí faltan ${nuevas.length}. No se borra nada.${aviso}`);
      $("sumar-respaldo").textContent = nuevas.length ? `Sumar ${cuantas(nuevas.length)}` : "Sumar lo aprendido";
    } else decir(`Ya tienes todo lo de ese respaldo.${aviso}`);
  } catch (e) { decir(e.message); }
  dibujar();
  if (porSumar) $("sumar-respaldo").focus();
});

$("sumar-respaldo").addEventListener("click", () => {
  const { nuevas, aprendido } = porSumar;
  $("ajustes").close();
  alImportar(nuevas, aprendido);
});
