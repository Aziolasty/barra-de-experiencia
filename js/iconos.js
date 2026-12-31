// ÍCONOS ORIGINALES. Cada letra es un pixel de color y el punto es transparente.
const PALETA = {
  k: "#0b0907", w: "#f4ead2", s: "#b9b6ae", g: "#77736c", m: "#8a5a33", n: "#5c3a20",
  r: "#d8503f", R: "#96291f", a: "#8fbdf0", A: "#3a68a3", v: "#6bb04a", V: "#3f7429",
  p: "#a873dc", P: "#6b3f9c", q: "#dcc0f7", c: "#e5719a", C: "#a83f66", o: "#ea8440", O: "#a9521c",
  y: "#f2c94c", Y: "#b98222", h: "#e0a77c", H: "#b47a52",
};

const DIBUJOS = {
  cuerpo: [ // espada
    ".........kkk", "........kwsk", ".......kwsgk", "......kwsgk.", ".....kwsgk..", ".kk.kwsgk...",
    ".krkwsgk....", "..krrgk.....", "..kmrrk.....", ".kmnkkrk....", "kynk..kk....", "kkk.........",
  ],
  pega: [ // martillo
    "..kkkkkkkk..", ".kaaaaaaaak.", ".kasssssgAk.", ".kaggggggAk.", ".kAAAAAAAAk.", "..kkkmnkkk..",
    "....kmnk....", "....kmnk....", "....kmnk....", "....kmnk....", "....kynk....", "....kkkk....",
  ],
  gente: [ // dos personas
    "............", "..kkk..kkk..", ".khhhkkhhhk.", ".khhHkkhhHk.", ".khHHkkhHHk.", "..kkk..kkk..",
    ".kvvvkkyyyk.", "kvvvVkkyyyYk", "kvvvVkkyyyYk", "kvvVVkkyyYYk", "kkkkkkkkkkkk", "............",
  ],
  mente: [ // orbe
    "...kkkkkk...", "..kppppppk..", ".kpqqppppPk.", ".kqwqpppPPk.", ".kqqppppPPk.", ".kpppppPPPk.",
    ".kppppPPPPk.", "..kpPPPPPk..", "...kkkkkk...", "..kyyyyYYk..", ".kyyyyyYYYk.", ".kkkkkkkkkk.",
  ],
  cuidado: [ // corazón
    "............", "..kkk..kkk..", ".kccckkccck.", "kcwwcccccCCk", "kcwccccccCCk", "kcccccccCCCk",
    ".kcccccCCCk.", "..kcccCCCk..", "...kcCCCk...", "....kCCk....", ".....kk.....", "............",
  ],
  disfrute: [ // nota musical
    "....kkkkkkkk", "....kooooook", "....kooooOOk", "....kokkkkOk", "....kok..kOk", "....kok..kOk",
    "....kok..kOk", ".kkkkok.kkOk", "koooook.kooO", "kooooOkkoooO", ".kooOk..koOk", "..kkk....kk.",
  ],
  fuego: [
    ".....k......", "....kok.....", "....kook....", "...koook.k..", "..kooookok..", ".kooyoooook.",
    ".kooyyoyook.", "kOoyyyyyooOk", "kOoywwyyoOOk", "kOoywwwyoOOk", ".kOOywyoOOk.", "..kkkkkkkk..",
  ],
  engranaje: [
    "....kkkk....", ".kkkkwskkkk.", ".kwwwsssssk.", ".kwsssssssk.", "kkwskkkkssgk", "kwssk..kssgk",
    "kssgk..ksggk", "kssgkkkkggkk", ".ksssgggggk.", ".kssggggggk.", ".kkkkggkkkk.", "....kkkk....",
  ],
  microfono: [
    "....kkkk....", "...kwwssk...", "...kwssgk...", "...kwssgk...", "...kwssgk...", ".kkkwssgkkk.",
    ".kgkssggkgk.", ".kgkkggkkgk.", "..kgkkkkgk..", "...kggggk...", "....kggk....", "..kggggggk..",
  ],
};

// Mitad izquierda del escudo; la derecha es su reflejo.
const ESCUDO = [
  "k.......kk", "kkk...kkYy", "kYykkkYyyy", "kYyyyyyRRR", "kYyRRRRRRR", "kYyRrrrrrr", "kYyRrrrrrr", "kYyRrrrrrr",
  "kYyRrrrrrr", "kYyRrrrrrr", "kYyRrrrrrr", "kYyRrrrrrr", "kYyRrrrrrr", "kYyRrrrrrr", ".kYyRrrrrr", ".kYyRrrrrr",
  "..kYyRrrrr", "...kYyRrrr", "....kYyRRr", ".....kYyyR", "......kkYy", "........kk",
].map((f) => f + [...f].reverse().join(""));

function svg(filas) {
  const ancho = filas[0].length;
  let cuadros = "";
  filas.forEach((fila, y) => {
    for (let x = 0; x < ancho; ) { // junta pixeles vecinos del mismo color
      let fin = x + 1;
      while (fin < ancho && fila[fin] === fila[x]) fin++;
      if (PALETA[fila[x]]) cuadros += `<rect x="${x}" y="${y}" width="${fin - x}" height="1" fill="${PALETA[fila[x]]}"/>`;
      x = fin;
    }
  });
  return `<svg viewBox="0 0 ${ancho} ${filas.length}" shape-rendering="crispEdges" aria-hidden="true">${cuadros}</svg>`;
}

export const icono = (nombre) => svg(DIBUJOS[nombre]);
export const escudo = () => svg(ESCUDO);
