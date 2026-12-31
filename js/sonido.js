// SONIDO. Música original de 8 bits creada al momento, sin archivos de audio.
// Cada nota: [cuándo parte, cuánto dura, frecuencia, tipo de onda, volumen], en segundos y Hz.
const RE3 = 146.83, LA3 = 220, RE4 = 293.66, FAS4 = 369.99, LA4 = 440, SI4 = 493.88, RE5 = 587.33, MI5 = 659.26,
  FAS5 = 739.99, SOL5 = 783.99, LA5 = 880, RE6 = 1174.66;

const MELODIAS = {
  nivel: [
    [0, .1, LA4, "square", .1], [.12, .1, RE5, "square", .1], [.24, .1, FAS5, "square", .1], [.36, .24, LA5, "square", .1],
    [.64, .12, SOL5, "square", .1], [.78, .12, MI5, "square", .1], [.92, .14, FAS5, "square", .1], [1.1, 1.1, LA5, "square", .1],
    [.36, .24, RE5, "square", .05], [.64, .26, SI4, "square", .05], [1.1, 1.1, FAS5, "square", .05], [1.1, 1.1, RE5, "square", .05],
    [0, .34, RE3, "triangle", .28], [.36, .24, RE4, "triangle", .28], [.64, .42, LA3, "triangle", .28], [1.1, 1.1, RE3, "triangle", .3],
    [1.46, .1, RE6, "square", .04], [1.6, .1, LA5 * 2, "square", .03], // dos brillos sobre la nota final
  ],
  skill: [[0, .08, LA4, "square", .08], [.09, .08, RE5, "square", .08], [.18, .28, LA5, "square", .08], [.18, .28, FAS4, "triangle", .15]],
};

let actual = null;

export function callar() {
  actual?.close().catch(() => {});
  actual = null;
}

// Hay que llamarla dentro de un toque: iPhone no permite sonar por cuenta propia.
export function sonar(nombre) {
  callar();
  try {
    const ctx = actual = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const inicio = ctx.currentTime + .05;
    let fin = 0;
    for (const [cuando, dura, hz, onda, volumen] of MELODIAS[nombre]) {
      const nota = ctx.createOscillator(), llave = ctx.createGain(), t = inicio + cuando;
      nota.type = onda; nota.frequency.value = hz;
      llave.gain.setValueAtTime(volumen, t);
      llave.gain.setValueAtTime(volumen, t + dura * .5);
      llave.gain.linearRampToValueAtTime(0, t + dura); // apagado suave, sin chasquido
      nota.connect(llave).connect(ctx.destination);
      nota.start(t); nota.stop(t + dura);
      fin = Math.max(fin, cuando + dura);
    }
    setTimeout(() => { if (actual === ctx) callar(); }, (fin + .5) * 1000); // libera el audio al terminar
  } catch { /* sin sonido la app sigue igual */ }
}
