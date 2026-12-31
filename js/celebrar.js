// CELEBRAR. Pantalla completa al subir el nivel general, destello al subir una skill y +XP flotando.
import { callar, sonar } from "./sonido.js";
import { escudo } from "./iconos.js";

const $ = (id) => document.getElementById(id);
const quieto = matchMedia("(prefers-reduced-motion: reduce)"); // respeta "Reducir movimiento" del iPhone
const PIXEL = 6;       // tamaño de cada pixel del fondo
const CUADRO = 90;     // milisegundos entre dibujos, para que se vea retro
const TOQUE_MIN = 500; // evita cerrar sin querer con el mismo toque de Guardar

let reloj = 0, abierta = 0, alSilenciar = () => {}, alCerrar = () => {};

// Se cierra con un toque. La promesa termina cuando cierras.
export function celebrar({ nivel, skills, sonido, silenciar }) {
  $("nivel-nuevo").textContent = nivel;
  $("titulo-celebrar").textContent = `¡Nivel ${nivel}!`;
  $("skills-nuevas").innerHTML = skills.map((s) => `<li style="color:${s.color}">${s.nombre} Nv ${s.nivel}</li>`).join("");
  $("silenciar").hidden = !sonido;
  alSilenciar = silenciar;
  if (sonido) sonar("nivel");
  $("celebrar").showModal();
  abierta = performance.now();
  animarFondo();
  return new Promise((ok) => { alCerrar = ok; });
}

$("escudo-celebrar").insertAdjacentHTML("afterbegin", escudo());
$("seguir").addEventListener("click", () => { if (performance.now() - abierta > TOQUE_MIN) { $("celebrar").close(); alCerrar(); } });
$("silenciar").addEventListener("click", () => { callar(); $("silenciar").hidden = true; alSilenciar(); $("seguir").focus(); });
$("celebrar").addEventListener("close", () => { clearInterval(reloj); callar(); alCerrar(); });

// Rayos de luz y chispas, dibujados en una imagen chiquita que se agranda para que se noten los pixeles.
function animarFondo() {
  const lienzo = $("rayos"), ctx = lienzo.getContext("2d");
  const w = lienzo.width = Math.ceil(innerWidth / PIXEL), h = lienzo.height = Math.ceil(innerHeight / PIXEL);
  const caja = $("escudo-celebrar").getBoundingClientRect();
  const cx = (caja.left + caja.width / 2) / PIXEL, cy = (caja.top + caja.height / 2) / PIXEL, largo = Math.hypot(w, h) * .55;
  const TONOS = [[20, 17, 15], [44, 27, 16], [84, 50, 20], [140, 88, 28]];
  const COLORES = ["#f2c94c", "#fff3cf", "#d8503f", "#b98222"];
  const chispas = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random() * w, y: Math.random() * h, v: .6 + Math.random() * 1.4, lado: 1 + (i % 3 === 0), color: COLORES[i % 4],
  }));
  let giro = 0;
  const dibujar = () => {
    const img = ctx.createImageData(w, h);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
      const dx = x - cx, dy = y - cy;
      const rayo = Math.floor((Math.atan2(dy, dx) + Math.PI + giro) / (Math.PI / 8)) % 2;
      const trama = ((x + y) % 2) * .5; // mezcla tonos en damero, como los juegos antiguos
      const luz = rayo ? Math.max(0, 1 - Math.hypot(dx, dy) / largo) * 3 + trama : 0;
      img.data.set([...TONOS[Math.min(3, Math.floor(luz))], 255], p);
    }
    ctx.putImageData(img, 0, 0);
    for (const c of chispas) {
      ctx.fillStyle = c.color;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), c.lado, c.lado);
      c.y -= c.v;
      if (c.y < -2) { c.y = h; c.x = Math.random() * w; }
    }
    giro += .03;
  };
  dibujar();
  clearInterval(reloj);
  if (!quieto.matches) reloj = setInterval(dibujar, CUADRO);
}

// Un "+25" que sube desde el elemento y desaparece.
export function flotar(elemento, texto) {
  const n = document.createElement("span");
  n.className = "flota"; n.textContent = texto; n.ariaHidden = "true";
  elemento.append(n);
  setTimeout(() => n.remove(), 1600);
}

export function destello(elemento) {
  elemento.classList.add("sube");
  setTimeout(() => elemento.classList.remove("sube"), 1800);
}
