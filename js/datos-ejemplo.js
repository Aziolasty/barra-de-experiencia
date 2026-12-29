// ACTIVIDADES INVENTADAS, solo para ver la pantalla con vida. Se borran cuando la app guarde datos reales.
import { claveDeFecha } from "./reglas.js";

const EJEMPLO = [ // [hace cuántos días, texto, skills, tamaño]
  [0, "20 sentadillas", ["cuerpo"], "chica"],
  [0, "Llamar a un amigo", ["gente"], "mediana"],
  [1, "Postular a una pega", ["pega"], "grande"],
  [1, "Ordenar la pieza", ["cuidado"], "mediana"],
  [2, "Trotar con un amigo", ["cuerpo", "gente"], "grande"],
  [4, "Meditar", ["mente"], "chica"],
  [4, "Ver una película", ["disfrute"], "mediana"],
  [5, "Arreglar el CV", ["pega"], "grande"],
  [7, "Cocinar", ["cuidado", "disfrute"], "mediana"],
  [8, "Leer", ["mente"], "mediana"],
  [9, "Salir en bici", ["cuerpo", "disfrute"], "grande"],
  [12, "Tomar un café con alguien", ["gente"], "mediana"],
  [13, "Avanzar en un curso", ["pega", "mente"], "grande"],
  [15, "Caminar", ["cuerpo"], "mediana"],
  [18, "Dormir temprano", ["cuidado"], "chica"],
];

export const actividadesDeEjemplo = (hoy) => EJEMPLO.map(([hace, texto, skills, tamano]) => {
  const dia = new Date(hoy);
  dia.setDate(dia.getDate() - hace);
  return { dia: claveDeFecha(dia), texto, skills, tamano };
});
