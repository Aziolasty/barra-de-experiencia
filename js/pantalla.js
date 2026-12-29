// PANTALLA PRINCIPAL. Toma el resumen calculado en reglas.js y lo dibuja.
import { ENERGIA, claveDeFecha, diaDeJuego, resumir } from "./reglas.js";
import { actividadesDeEjemplo } from "./datos-ejemplo.js";
import { escudo, icono } from "./iconos.js";
import { abrirVoz } from "./voz.js";

const $ = (id) => document.getElementById(id);
const hoy = diaDeJuego();
const actividades = actividadesDeEjemplo(hoy);
let energia = "normal";

const porcentaje = (parte, total) => Math.min(100, Math.round((parte / total) * 100));

function dibujar() {
  const r = resumir(actividades, hoy);
  const meta = ENERGIA[energia].meta;

  $("nivel").textContent = r.general.nivel;
  $("racha").textContent = `Racha ${r.racha}`;
  $("meta").textContent = r.xpHoy >= meta ? "¡Meta lista!" : "Hoy";
  $("xp-hoy").textContent = `${r.xpHoy}/${meta} XP`;
  $("barra-hoy").firstElementChild.style.width = `${porcentaje(r.xpHoy, meta)}%`;
  $("barra-hoy").classList.toggle("llena", r.xpHoy >= meta);
  $("falta").textContent = `Nivel ${r.general.nivel + 1} en ${r.general.costo - r.general.llevas} XP`;

  $("skills").innerHTML = r.skills.map((s) => `
    <li style="--color:${s.color}">
      <i>${icono(s.id)}</i>
      <div>
        <div class="linea"><span>${s.nombre}</span><span class="nv">Nv ${s.nivel}</span></div>
        <div class="barra" role="img" aria-label="${s.llevas} de ${s.costo} XP"><span style="width:${porcentaje(s.llevas, s.costo)}%"></span></div>
      </div>
    </li>`).join("");

  dibujarMes(r.dias);
}

function dibujarMes(dias) {
  const anio = hoy.getFullYear(), mes = hoy.getMonth();
  const vacios = (new Date(anio, mes, 1).getDay() + 6) % 7; // la semana parte el lunes
  const cuantos = new Date(anio, mes + 1, 0).getDate();
  const nombre = hoy.toLocaleDateString("es-CL", { month: "long" });
  $("mes").textContent = nombre[0].toUpperCase() + nombre.slice(1);

  let activos = 0;
  let html = ["L", "M", "M", "J", "V", "S", "D"].map((d) => `<b>${d}</b>`).join("") + "<span></span>".repeat(vacios);
  for (let d = 1; d <= cuantos; d++) {
    const activo = dias.has(claveDeFecha(new Date(anio, mes, d)));
    if (activo) activos++;
    const clases = [activo && "activo", d === hoy.getDate() && "es-hoy", d > hoy.getDate() && "futuro"].filter(Boolean).join(" ");
    html += `<span class="${clases}">${d}${activo ? '<span class="oculto"> con actividad</span>' : ""}</span>`;
  }
  $("calendario").innerHTML = html;
  $("dias-mes").textContent = `${activos} ${activos === 1 ? "día activo" : "días activos"}`;
}

// Dibujos fijos
$("escudo").insertAdjacentHTML("afterbegin", escudo());
$("icono-racha").innerHTML = icono("fuego");
$("icono-mic").innerHTML = icono("microfono");

// Pregunta de energía
$("opciones-energia").innerHTML = Object.entries(ENERGIA)
  .map(([id, e]) => `<button value="${id}"><span>${e.nombre}</span><span>Meta ${e.meta} XP</span></button>`).join("");
$("energia").addEventListener("close", () => {
  energia = $("energia").returnValue || energia;
  dibujar();
});
$("cambiar-energia").addEventListener("click", () => $("energia").showModal());

// Por ahora solo muestra lo que escuchó. En el paso 3 se separa en actividades.
$("microfono").addEventListener("click", () => abrirVoz((texto) => {
  $("aviso").textContent = `Escuché: "${texto}". Todavía no se guarda.`;
}));

dibujar();
$("energia").showModal();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {}); // sin esto igual funciona, pero con internet
