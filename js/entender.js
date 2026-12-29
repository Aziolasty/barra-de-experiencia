// ENTENDER. Recibe lo que dijiste y devuelve una lista de actividades:
//   { texto: "Postulé a una pega", skills: ["pega"], tamano: "grande", dia: "hoy" }
// Si "skills" viene vacío, la app te pregunta.
import { SKILLS, XP } from "./reglas.js";

// Para pasar a la API de Claude: pon aquí la dirección de TU servidor, que es quien guarda la clave.
// La clave nunca va en este archivo, porque cualquiera puede leerlo. Vacío = palabras clave, sin costo.
const SERVIDOR = "";

export async function entender(texto, aprendido = {}) {
  if (SERVIDOR) {
    try {
      const r = await fetch(SERVIDOR, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto }), signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(`Respuesta ${r.status}`);
      return (await r.json()).map((a) => ({
        texto: String(a.texto),
        skills: SKILLS.map((s) => s.id).filter((id) => a.skills?.includes(id)),
        tamano: a.tamano in XP ? a.tamano : "mediana",
        dia: a.dia === "ayer" ? "ayer" : "hoy",
      }));
    } catch { /* sin servidor o sin internet: sigue con palabras clave */ }
  }
  return entenderConPalabras(texto, aprendido);
}

// ---------- PALABRAS CLAVE ----------
// Basta el comienzo de la palabra ("trot" sirve para troté y trotar). Con $ al final, debe ser exacta.
// Van sin tildes, pero con eñe. Agrega aquí las que te falten.
const PALABRAS = {
  cuerpo: "sentadill flexion abdominal plancha$ burpee trot corri$ correr corrida camin pasee$ paseo$ gimnasio gym pesas$ entren ejercicio bici nade$ nadar natacion piscina yoga pilates estir elong bail cerro trekking escal futbol pelota tenis padel basquet zumba cardio deporte saltar cuerda$ dominad kilometro",
  pega: "pega$ pegas$ postul trabaj curriculum cv$ entrevista linkedin carta_de_presentacion carta_de_motivacion oferta correo mail$ mails$ reunion informe curso clase$ clases$ estudi certific gcp$ licitacion compra_agil proyecto cliente beca programe codigo$ python excel datos$ boleta factura cotiz contrato tesis presentacion corregi portafolio empresa",
  gente: "llam habl convers junte$ juntar junta$ visit amig mama$ papa$ herman abuel tio$ tia$ tios$ primo$ prima$ primos$ famil polol novio$ novia$ pareja vecin compañer cumpleaños carrete asado le_escribi les_escribi mensaje wsp audio$ ayud salude abrac abrazo hijo$ hija$ hijos$ sobrin cuñad suegr invit",
  mente: "medit rece$ rezar oracion misa$ iglesia lei$ leer leyendo lectura libro diario$ terapia psicolog psiquiatr respir gratitud agradeci reflexion tarot astrolog carta_astral carta_natal cabala numerolog mindful silencio espirit templo aprendi$ aprender ingles$ podcast",
  cuidado: "duch bañe$ bañar limpi orden lave$ lavar cocin almuerz almorc almorz desayun cene$ cena$ cenar comi$ comer dormi acoste descans siesta remedio medicament pastilla vitamina medic doctor dentista examen agua$ crema$ aseo$ ropa$ loza platos$ basura cama$ pieza$ al_super$ supermercado feria$ compre$ comprar compras$ pague$ pagar cuentas$ tramite planche$ barri$ trapee$ aspire$ pelo$ peluquer afeit depil uñas$ dientes$ regue$ regar plantas$ levante$ desperte$ arregle$",
  disfrute: "pelicula serie$ series$ netflix youtube jugue$ jugar jugando juego$ videojuego tibia$ musica cancion concierto recital guitarra piano$ cante$ cantar dibuj pinte$ pintar playa parque$ plaza$ helado cafe$ cerveza restaurant museo cine$ teatro viaj foto$ fotos$ disfrut fiesta carrete cumpleaños asado me_rei$ tome_sol hobby",
};
const TAMANOS = {
  grande: "entrevista postul licitacion mudan maraton toda_la_casa trabaj certificacion trekking cerro termine_el_curso termine_un_curso termine_el_informe termine_el_cv",
  chica: "agua$ pastilla remedio vitamina medicament duch dientes$ cama$ mensaje respir crema$ sentadill flexion abdominal plancha$ estir elong basura uñas$ siesta",
};
const armar = (lista) => new RegExp(`(?<![a-zñ])(?:${lista.split(" ").map((p) => p.replaceAll("_", " ").replace("$", "(?![a-zñ])")).join("|")})`);
const RE_SKILL = Object.entries(PALABRAS).map(([id, l]) => [id, armar(l)]);
const RE_GRANDE = armar(TAMANOS.grande), RE_CHICA = armar(TAMANOS.chica);

// Quita tildes y mayúsculas, conserva la eñe.
const normal = (t) => t.toLowerCase().normalize("NFD").replace(/n\u0303/g, "ñ").replace(/[\u0300-\u036f]/g, "");

// ---------- SEPARAR ----------
// El dictado casi no pone comas, así que cada verbo en pasado ("postulé", "hice") parte una actividad.
const VERBOS = new Set("hice fui vi di tuve estuve puse anduve dije traje vine pude quise".split(" "));
const NO_VERBOS = new Set("café té sé qué así aquí ahí allí josé andré rené noé bebé comité puré paté chalé sofí ají maní rubí esquí mí sí porqué".split(" "));
const PRONOMBRES = new Set("no me te se le les lo la los las nos".split(" "));
const ENLACES = new Set("que cuando porque mientras donde como si quien lo".split(" "));
const ADVERBIOS = new Set("y e pero hoy ayer también además después luego entonces ya".split(" "));
const APERTURAS = new Set("cuando mientras apenas como".split(" "));
const limpiar = (p) => p.toLowerCase().replace(/[^a-záéíóúüñ]/g, "");
const esVerbo = (p) => VERBOS.has(limpiar(p)) || (/^[a-zñáéíóúü]{2,}[éí]$/.test(limpiar(p)) && !NO_VERBOS.has(limpiar(p)));
const RELLENO = /^(?:(?:y|e|pero|hoy|ayer|también|además|después|luego|entonces|bueno|ya|eh|igual|más tarde|(?:hoy )?(?:en|por) la (?:mañana|tarde|noche)|a la noche)(?![a-záéíóúñ])[\s,]*)+/i;

function skillsDe(trozo) {
  const n = normal(trozo);
  if (/^no /.test(n)) return []; // "no fui al gimnasio" no se adivina: se pregunta
  const s = RE_SKILL.filter(([, re]) => re.test(n)).map(([id]) => id);
  if (!s.includes("gente") && /\bcon (?:el |la )?(?!Python|Excel|Claude|Google|Netflix)[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/.test(trozo)) s.push("gente");
  return s;
}

function partirPorVerbos(frase) {
  const palabras = frase.split(/\s+/).filter(Boolean);
  const trozos = [[]];
  palabras.forEach((p, i) => {
    if (esVerbo(p)) {
      let ini = trozos.at(-1).length;
      const actual = trozos.at(-1);
      while (ini > 0 && PRONOMBRES.has(limpiar(actual[ini - 1]))) ini--;
      const antes = ini > 0 ? limpiar(actual[ini - 1]) : "";
      // "y después", "y hoy" se van con el verbo nuevo, pero solo una palabra de día: en "medité ayer y hoy corrí", ayer se queda
      for (let dias = 0; ini > 0 && ADVERBIOS.has(limpiar(actual[ini - 1])); ini--) {
        if (/^(hoy|ayer)$/.test(limpiar(actual[ini - 1])) && ++dias > 1) break;
      }
      const verbos = actual.slice(0, ini).filter(esVerbo).length;
      // "cuando llegué a la casa cociné" es una sola actividad
      const primera = limpiar(actual.find((x) => !ADVERBIOS.has(limpiar(x))) ?? "");
      if (verbos > (APERTURAS.has(primera) ? 1 : 0) && !ENLACES.has(antes)) trozos.push(actual.splice(ini));
    }
    trozos.at(-1).push(palabras[i]);
  });
  return trozos.map((t) => t.join(" ")).filter(Boolean);
}

export function separar(texto) {
  const salida = [];
  for (const oracion of texto.split(/[.;\n!?]+(?=\s|$)/)) {
    oracion.split(/,\s+|,$/).forEach((parte, i) => {
      partirPorVerbos(parte.trim()).forEach((trozo, j) => {
        const sinRelleno = trozo.replace(RELLENO, "");
        const tieneVerbo = sinRelleno.split(/\s+/).some(esVerbo);
        // "compré pan, leche": lo que sigue a la coma sin verbo ni skill nueva es parte de lo anterior
        const previas = salida.length ? skillsDe(salida.at(-1)) : [], estas = skillsDe(sinRelleno);
        const esLista = !estas.length || (estas.every((s) => previas.includes(s)) && salida.at(-1)?.split(/\s+/).some(esVerbo) && !/^\d/.test(sinRelleno));
        if (i > 0 && j === 0 && !tieneVerbo && esLista && salida.length && sinRelleno) {
          salida[salida.length - 1] += `, ${trozo}`; return;
        }
        // "hice yoga y la cama": se separa solo si cambia la skill
        const m = /^((?:\S+\s+)?(?:hice|fui|tuve)\s.+?)\s+y\s+(.+)$/i.exec(trozo);
        if (m) {
          const a = skillsDe(m[1]), b = skillsDe(m[2]);
          if (a.length && b.length && !b.some((s) => a.includes(s))) { salida.push(m[1], m[2]); return; }
        }
        salida.push(trozo);
      });
    });
  }
  return salida;
}

// ---------- TAMAÑO ----------
const NUMEROS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
function tamanoDe(n) {
  const cantidad = (re) => { const m = re.exec(n); return m ? NUMEROS[m[1]] ?? Number(m[1].replace(",", ".")) : 0; };
  const num = `(\\d+(?:[.,]\\d+)?|${Object.keys(NUMEROS).join("|")})`;
  const minutos = cantidad(new RegExp(`\\b${num} ?min`)) || 60 * cantidad(new RegExp(`\\b${num} horas?\\b(?! (?:al|con|medica|para|en el))`)) || (/media hora/.test(n) ? 30 : 0);
  const km = cantidad(new RegExp(`\\b${num} ?(?:km|kilometros?)\\b`));
  if (minutos) return minutos >= 60 ? "grande" : minutos >= 20 ? "mediana" : "chica";
  if (km) return km >= 5 ? "grande" : "mediana";
  if (RE_GRANDE.test(n)) return "grande";
  return RE_CHICA.test(n) ? "chica" : "mediana";
}

// ---------- APRENDER ----------
const VACIAS = new Set("a al el la los las un una unos unas de del en con por para y mi mis me le se lo que hoy ayer su".split(" "));
export const claveDe = (texto) => normal(texto).replace(/[^a-zñ\s]/g, " ").split(/\s+/).filter((p) => p && !VACIAS.has(p)).join(" ");

function recordar(texto, aprendido) {
  const mias = new Set(claveDe(texto).split(" "));
  let mejor = null, largo = 0;
  for (const [clave, valor] of Object.entries(aprendido)) {
    const ps = clave.split(" ");
    if (clave && ps.length > largo && ps.every((p) => mias.has(p))) { mejor = valor; largo = ps.length; }
  }
  return mejor;
}

function entenderConPalabras(texto, aprendido) {
  let dia = "hoy";
  return separar(texto).flatMap((trozo) => {
    const inicio = RELLENO.exec(trozo)?.[0].toLowerCase() ?? "";
    if (/ayer/.test(inicio)) dia = "ayer"; else if (/hoy/.test(inicio)) dia = "hoy";
    const alFinal = /(?:^|\s)ayer$/i.test(trozo) && !/\sque\s/i.test(trozo); // "medité ayer" vale solo para esa
    const limpio = trozo.replace(RELLENO, "").replace(/\s+(?:y|e|pero|ayer|hoy|también|después|luego|además)$/i, "").trim();
    if (!limpio || /^(?:no hice nada|nada)$/i.test(limpio)) return [];
    const sabido = recordar(limpio, aprendido);
    return [{
      texto: limpio[0].toUpperCase() + limpio.slice(1),
      skills: sabido ? [...sabido.skills] : skillsDe(limpio),
      tamano: sabido?.tamano ?? tamanoDe(normal(limpio)),
      dia: alFinal ? "ayer" : dia,
    }];
  });
}
