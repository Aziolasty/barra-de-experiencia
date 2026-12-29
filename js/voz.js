// VOZ. Un toque para empezar, otro para terminar.
// Plan A: el reconocimiento de voz del navegador. Plan B: un campo de texto con el dictado del teclado.
const $ = (id) => document.getElementById(id);
const Motor = window.SpeechRecognition || window.webkitSpeechRecognition;
const instalada = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const ESPERA = 8000;           // milisegundos sin texto antes de ofrecer el teclado
const RECUERDO = "voz-falla";  // si la voz falló antes, parte directo con el teclado

let motor = null, escuchando = false, llegoTexto = false, reloj = 0, alTerminar = () => {};
let eventos = [];

function anotar(evento) {
  if (eventos.at(-1) !== evento) eventos.push(evento);
  $("detalle").textContent =
    `Abierta desde: ${instalada ? "ícono instalado" : "navegador"}. Motor de voz: ${Motor ? "sí" : "no"}. ` +
    `Eventos: ${eventos.join(", ") || "ninguno"}.`;
}

function estado(texto, { ofrecerTeclado = false } = {}) {
  $("estado-voz").textContent = texto;
  $("usar-teclado").classList.toggle("destacado", ofrecerTeclado);
  $("detalle").hidden = !ofrecerTeclado; // detalle técnico, solo si la voz falla
}

function escuchar() {
  llegoTexto = false; escuchando = true;
  $("contar").classList.add("escuchando");
  $("usar-teclado").hidden = false;
  $("usar-voz").hidden = true;
  estado("Te escucho. Toca Listo al terminar.");
  clearTimeout(reloj);
  reloj = setTimeout(() => {
    if (escuchando && !llegoTexto) estado("No me llega texto. Si ya hablaste, usa el teclado.", { ofrecerTeclado: true });
  }, ESPERA);
  arrancarMotor();
}

function arrancarMotor() {
  const previo = $("texto").value.trim(); // lo dicho antes de una pausa no se pierde
  const este = motor = new Motor();
  este.lang = "es-CL"; este.continuous = true; este.interimResults = true;
  for (const e of ["start", "audiostart", "speechstart", "speechend", "audioend"]) este.addEventListener(e, () => anotar(e));
  este.onresult = (e) => {
    if (este !== motor) return;
    anotar("result");
    const dicho = [...e.results].map((r) => r[0].transcript.trim()).filter(Boolean).join(" ");
    if (!dicho) return;
    if (!llegoTexto) { llegoTexto = true; localStorage.removeItem(RECUERDO); estado("Te escucho. Toca Listo al terminar."); }
    $("texto").value = [previo, dicho].filter(Boolean).join(" ");
  };
  este.onerror = (e) => {
    if (este !== motor) return;
    anotar(`error ${e.error}`);
    if (e.error === "no-speech" || e.error === "aborted") return;
    detener();
    estado(e.error === "not-allowed" ? "No tengo permiso para el micrófono. Usa el teclado." : "La voz falló. Usa el teclado.", { ofrecerTeclado: true });
  };
  este.onend = () => {
    if (este !== motor) return;
    anotar("end");
    // iPhone a veces corta solo en una pausa: se retoma hasta que toques Listo
    if (escuchando) setTimeout(() => { if (escuchando && este === motor) arrancarMotor(); }, 250);
  };
  try { este.start(); } catch (err) { anotar(`error ${err.name}`); detener(); estado("La voz falló. Usa el teclado.", { ofrecerTeclado: true }); }
}

function detener() {
  escuchando = false;
  clearTimeout(reloj);
  $("contar").classList.remove("escuchando");
  const viejo = motor; motor = null;
  try { viejo?.abort(); } catch { /* ya estaba detenido */ }
}

function teclado() {
  detener();
  $("usar-teclado").hidden = true;
  $("usar-voz").hidden = !Motor;
  estado("Toca el micrófono del teclado y habla.");
  $("texto").focus(); // dentro del toque, para que iPhone abra el teclado
}

export function abrirVoz(cuandoTermine) {
  alTerminar = cuandoTermine;
  eventos = []; $("texto").value = "";
  anotar("abrir");
  $("contar").showModal();
  if (Motor && !localStorage.getItem(RECUERDO)) escuchar(); else teclado();
}

$("usar-teclado").addEventListener("click", () => {
  if (!llegoTexto) localStorage.setItem(RECUERDO, "1");
  teclado();
});
$("usar-voz").addEventListener("click", escuchar);
$("listo").addEventListener("click", () => {
  const texto = $("texto").value.trim();
  if (!texto) { teclado(); return; }
  $("contar").close();
  alTerminar(texto);
});
$("cancelar").addEventListener("click", () => $("contar").close());
$("contar").addEventListener("close", () => { if (!$("contar").open) detener(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && escuchando) { detener(); $("usar-voz").hidden = false; estado("Me detuve porque saliste de la app."); } });
