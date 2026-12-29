// REGLAS DEL JUEGO. Si quieres cambiar cuánto cuesta un nivel o cuánta XP da algo, es aquí.

export const SKILLS = [
  { id: "cuerpo",   nombre: "Cuerpo",           color: "#d8503f" },
  { id: "pega",     nombre: "Pega",             color: "#5a93d4" },
  { id: "gente",    nombre: "Gente",            color: "#6bb04a" },
  { id: "mente",    nombre: "Mente y espíritu", color: "#a873dc" },
  { id: "cuidado",  nombre: "Cuidado",          color: "#e5719a" },
  { id: "disfrute", nombre: "Disfrute",         color: "#ea8440" },
];

export const XP = { chica: 10, mediana: 25, grande: 50 };

export const ENERGIA = {
  baja:   { nombre: "Baja",   meta: 10 },
  normal: { nombre: "Normal", meta: 50 },
  buena:  { nombre: "Buena",  meta: 100 },
};

const HORA_DE_CORTE = 4; // lo que anotes antes de las 4 AM cuenta para el día anterior

// Pasar del nivel 1 al 2 cuesta 30 XP. Cada nivel siguiente cuesta 20 más.
export const costoDelNivel = (nivel) => 30 + 20 * (nivel - 1);

// Convierte XP total en nivel, y dice cuánto llevas dentro de ese nivel.
export function calcularNivel(xpTotal) {
  let nivel = 1, llevas = xpTotal;
  while (llevas >= costoDelNivel(nivel)) llevas -= costoDelNivel(nivel++);
  return { nivel, llevas, costo: costoDelNivel(nivel) };
}

// Fecha local como "2026-12-29".
export function claveDeFecha(fecha) {
  const dos = (n) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

// El día de juego actual, respetando el corte de las 4 AM.
export function diaDeJuego(ahora = new Date()) {
  const dia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  if (ahora.getHours() < HORA_DE_CORTE) dia.setDate(dia.getDate() - 1);
  return dia;
}

// Con la lista de actividades calcula todo lo que muestra la pantalla.
// Cada actividad: { dia: "2026-12-29", texto, skills: ["cuerpo", "gente"], tamano: "chica" }
export function resumir(actividades, hoy) {
  let total = 0, xpHoy = 0;
  const porSkill = Object.fromEntries(SKILLS.map((s) => [s.id, 0]));
  const dias = new Set();
  for (const a of actividades) {
    const xp = XP[a.tamano];
    total += xp;                                   // el nivel general la cuenta una sola vez
    for (const s of new Set(a.skills)) porSkill[s] += xp; // cada skill recibe la XP completa
    if (a.dia === claveDeFecha(hoy)) xpHoy += xp;
    dias.add(a.dia);
  }
  return {
    general: calcularNivel(total),
    skills: SKILLS.map((s) => ({ ...s, ...calcularNivel(porSkill[s.id]) })),
    xpHoy,
    racha: dias.size, // días activos: suma y nunca vuelve a cero
    dias,
  };
}
