// PANTALLA PRINCIPAL. Une todo: carga tus datos, los dibuja y guarda lo nuevo.
import { ENERGIA, XP, claveDeFecha, diaDeJuego, resumir } from "./reglas.js";
import { cargar, guardar } from "./almacen.js";
import { escudo, icono } from "./iconos.js";
import { abrirVoz } from "./voz.js";
import { revisar } from "./revisar.js";

const $ = (id) => document.getElementById(id);
const datos = cargar();
let hoy = diaDeJuego();

const porcentaje = (parte, total) => Math.min(100, Math.round((parte / total) * 100));
const energiaDeHoy = () => (datos.energia?.dia === claveDeFecha(hoy) ? datos.energia.valor : null);

function dibujar() {
  const r = resumir(datos.actividades, hoy);
  const meta = ENERGIA[energiaDeHoy() ?? "normal"].meta;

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
  return r;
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

// ---------- Avisos cortos, con opción de deshacer ----------
let relojAviso = 0, deshacer = null;
function avisar(texto, alDeshacer = null) {
  deshacer = alDeshacer;
  $("aviso-texto").textContent = texto;
  $("deshacer").hidden = !alDeshacer;
  $("aviso").hidden = false;
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => { $("aviso").hidden = true; }, 9000);
}
$("deshacer").addEventListener("click", () => {
  deshacer?.();
  avisar("Listo, lo saqué.");
});

// ---------- Contar, revisar y guardar ----------
$("microfono").addEventListener("click", () => {
  $("aviso").hidden = true;
  abrirVoz(async (texto) => {
    if (!await revisar(texto, datos.aprendido, sumar)) avisar("No encontré actividades. Prueba de nuevo.");
  });
});

function sumar(nuevas, aprendido) {
  hoy = diaDeJuego();
  const ayer = new Date(hoy); ayer.setDate(ayer.getDate() - 1);
  const antes = resumir(datos.actividades, hoy);
  const previas = datos.actividades, aprendidoPrevio = datos.aprendido;
  datos.actividades = [...previas, ...nuevas.map((a) => ({ ...a, dia: claveDeFecha(a.dia === "ayer" ? ayer : hoy) }))];
  datos.aprendido = { ...aprendidoPrevio, ...aprendido };
  if (!guardar(datos)) {
    datos.actividades = previas; datos.aprendido = aprendidoPrevio;
    avisar("El teléfono no dejó guardar. No se sumó nada.");
    return;
  }
  const r = dibujar();
  const xp = nuevas.reduce((n, a) => n + XP[a.tamano], 0);
  avisar(`+${xp} XP${r.general.nivel > antes.general.nivel ? `. ¡Nivel ${r.general.nivel}!` : ""}`, () => {
    datos.actividades = previas; datos.aprendido = aprendidoPrevio;
    guardar(datos); dibujar();
  });
}

// ---------- Energía: se pregunta una vez al día ----------
$("opciones-energia").innerHTML = Object.entries(ENERGIA)
  .map(([id, e]) => `<button value="${id}"><span>${e.nombre}</span><span>Meta ${e.meta} XP</span></button>`).join("");
$("energia").addEventListener("close", () => {
  datos.energia = { dia: claveDeFecha(hoy), valor: $("energia").returnValue || energiaDeHoy() || "normal" };
  guardar(datos); dibujar();
});
function preguntarEnergia() { $("energia").returnValue = ""; $("energia").showModal(); }
$("cambiar-energia").addEventListener("click", preguntarEnergia);

function empezarDia() {
  hoy = diaDeJuego();
  dibujar();
  if (!energiaDeHoy() && !document.querySelector("dialog[open]")) preguntarEnergia();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) empezarDia(); });

// Dibujos fijos
$("escudo").insertAdjacentHTML("afterbegin", escudo());
$("icono-racha").innerHTML = icono("fuego");
$("icono-mic").innerHTML = icono("microfono");

empezarDia();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {}); // sin esto igual funciona, pero con internet
