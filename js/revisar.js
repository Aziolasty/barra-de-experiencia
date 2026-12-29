// REVISAR. Muestra lo que la app entendió. Todo se corrige con un toque antes de guardar.
import { SKILLS, XP } from "./reglas.js";
import { icono } from "./iconos.js";
import { claveDe, entender } from "./entender.js";

const $ = (id) => document.getElementById(id);
const TAMANOS = Object.keys(XP);
let lista = [], alGuardar = () => {};

const escapar = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);

function dibujar() {
  $("actividades").innerHTML = lista.map((a, i) => `
    <li data-i="${i}" class="${a.skills.length ? "" : "falta"}">
      <div class="linea"><span class="texto">${escapar(a.texto)}</span>
        <button class="quitar" data-que="quitar" aria-label="Quitar ${escapar(a.texto)}">x</button></div>
      <p class="cuales">${a.skills.length ? SKILLS.filter((s) => a.skills.includes(s.id)).map((s) => `<span style="color:${s.color}">${s.nombre}</span>`).join(" + ") : "¿A qué skill va?"}</p>
      <div class="opciones">${SKILLS.map((s) => `
        <button data-que="skill" data-id="${s.id}" style="--color:${s.color}" aria-label="${s.nombre}" aria-pressed="${a.skills.includes(s.id)}">${icono(s.id)}</button>`).join("")}
      </div>
      <div class="linea ajustes">
        <button data-que="tamano">${mayuscula(a.tamano)} <b>+${XP[a.tamano]} XP</b></button>
        <button data-que="dia">${mayuscula(a.dia)}</button>
      </div>
    </li>`).join("");
  const faltan = lista.filter((a) => !a.skills.length).length;
  const total = lista.reduce((n, a) => n + XP[a.tamano], 0);
  $("guardar").textContent = faltan ? `Falta elegir skill en ${faltan}` : `Guardar +${total} XP`;
  $("guardar").classList.toggle("espera", faltan > 0);
}

$("actividades").addEventListener("click", (e) => {
  const boton = e.target.closest("button");
  if (!boton) return;
  const i = Number(boton.closest("li").dataset.i), a = lista[i];
  const { que, id } = boton.dataset;
  if (que === "quitar") {
    lista.splice(i, 1);
    if (!lista.length) { $("revisar").close(); return; }
  }
  if (que === "skill") { a.skills = a.skills.includes(id) ? a.skills.filter((s) => s !== id) : [...a.skills, id]; a.corregida = true; }
  if (que === "tamano") { a.tamano = TAMANOS[(TAMANOS.indexOf(a.tamano) + 1) % TAMANOS.length]; a.corregida = true; }
  if (que === "dia") a.dia = a.dia === "hoy" ? "ayer" : "hoy";
  dibujar();
  const selector = `[data-que="${que}"]${id ? `[data-id="${id}"]` : ""}`;
  $("actividades").children[Math.min(i, lista.length - 1)].querySelector(selector).focus({ preventScroll: true });
});

$("guardar").addEventListener("click", () => {
  const falta = $("actividades").querySelector(".falta");
  if (falta) { falta.scrollIntoView({ block: "center" }); return; }
  // Lo que corregiste queda aprendido para la próxima vez
  const aprendido = {};
  for (const a of lista) if (a.corregida && claveDe(a.texto)) aprendido[claveDe(a.texto)] = { skills: a.skills, tamano: a.tamano };
  $("revisar").close();
  alGuardar(lista.map(({ texto, skills, tamano, dia }) => ({ texto, skills, tamano, dia })), aprendido);
});
$("descartar").addEventListener("click", () => $("revisar").close());

// Devuelve false si no encontró ninguna actividad.
export async function revisar(texto, aprendido, cuandoGuarde) {
  lista = await entender(texto, aprendido);
  if (!lista.length) return false;
  alGuardar = cuandoGuarde;
  dibujar();
  $("revisar").showModal();
  $("actividades").scrollTop = 0;
  return true;
}
