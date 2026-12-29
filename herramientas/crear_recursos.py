"""Dibuja la letra en pixeles y la textura de piedra. Se corre solo si quieres cambiarlas:
   python herramientas/crear_recursos.py
No usa nada descargado, salvo Pillow (ya instalado) para la textura."""
import random, struct, sys
from pathlib import Path

SALIDA = Path(__file__).resolve().parent.parent / "recursos"

# Cada letra: filas de arriba hacia abajo. La fila 7 es la base; de la 8 en adelante, bajan de la linea.
G = {
"A":".xxx./x...x/x...x/xxxxx/x...x/x...x/x...x", "B":"xxxx./x...x/x...x/xxxx./x...x/x...x/xxxx.",
"C":".xxx./x...x/x..../x..../x..../x...x/.xxx.", "D":"xxxx./x...x/x...x/x...x/x...x/x...x/xxxx.",
"E":"xxxxx/x..../x..../xxxx./x..../x..../xxxxx", "F":"xxxxx/x..../x..../xxxx./x..../x..../x....",
"G":".xxx./x...x/x..../x.xxx/x...x/x...x/.xxx.", "H":"x...x/x...x/x...x/xxxxx/x...x/x...x/x...x",
"I":"xxx/.x./.x./.x./.x./.x./xxx", "J":"..xxx/...x./...x./...x./...x./x..x./.xx..",
"K":"x...x/x..x./x.x../xx.../x.x../x..x./x...x", "L":"x..../x..../x..../x..../x..../x..../xxxxx",
"M":"x...x/xx.xx/x.x.x/x.x.x/x...x/x...x/x...x", "N":"x...x/xx..x/x.x.x/x..xx/x...x/x...x/x...x",
"O":".xxx./x...x/x...x/x...x/x...x/x...x/.xxx.", "P":"xxxx./x...x/x...x/xxxx./x..../x..../x....",
"Q":".xxx./x...x/x...x/x...x/x.x.x/x..x./.xx.x", "R":"xxxx./x...x/x...x/xxxx./x.x../x..x./x...x",
"S":".xxxx/x..../x..../.xxx./....x/....x/xxxx.", "T":"xxxxx/..x../..x../..x../..x../..x../..x..",
"U":"x...x/x...x/x...x/x...x/x...x/x...x/.xxx.", "V":"x...x/x...x/x...x/x...x/x...x/.x.x./..x..",
"W":"x...x/x...x/x...x/x.x.x/x.x.x/xx.xx/x...x", "X":"x...x/x...x/.x.x./..x../.x.x./x...x/x...x",
"Y":"x...x/x...x/.x.x./..x../..x../..x../..x..", "Z":"xxxxx/....x/...x./..x../.x.../x..../xxxxx",
"a":"////.xxx./....x/.xxxx/x...x/.xxxx", "b":"x..../x..../xxxx./x...x/x...x/x...x/xxxx.",
"c":"//.xxx/x.../x.../x.../.xxx", "d":"....x/....x/.xxxx/x...x/x...x/x...x/.xxxx",
"e":"//.xxx./x...x/xxxxx/x..../.xxx.", "f":".xx/x../xxx/x../x../x../x..",
"g":"//.xxxx/x...x/x...x/x...x/.xxxx/....x/.xxx.", "h":"x..../x..../xxxx./x...x/x...x/x...x/x...x",
"i":"x/./x/x/x/x/x", "j":"..x/.../..x/..x/..x/..x/..x/..x/xx.",
"k":"x.../x.../x..x/x.x./xx../x.x./x..x", "l":"x./x./x./x./x./x./.x",
"m":"//xxxx./x.x.x/x.x.x/x.x.x/x.x.x", "n":"//xxxx./x...x/x...x/x...x/x...x",
"o":"//.xxx./x...x/x...x/x...x/.xxx.", "p":"//xxxx./x...x/x...x/x...x/xxxx./x..../x....",
"q":"//.xxxx/x...x/x...x/x...x/.xxxx/....x/....x", "r":"//x.xx/xx../x.../x.../x...",
"s":"//.xxx/x.../.xx./...x/xxx.", "t":"x../x../xxx/x../x../x../.xx",
"u":"//x...x/x...x/x...x/x...x/.xxxx", "v":"//x...x/x...x/x...x/.x.x./..x..",
"w":"//x...x/x...x/x.x.x/x.x.x/.x.x.", "x":"//x...x/.x.x./..x../.x.x./x...x",
"y":"//x...x/x...x/x...x/x...x/.xxxx/....x/.xxx.", "z":"//xxxx/...x/.xx./x.../xxxx",
"0":".xxx./x...x/x..xx/x.x.x/xx..x/x...x/.xxx.", "1":".x./xx./.x./.x./.x./.x./xxx",
"2":".xxx./x...x/....x/..xx./.x.../x..../xxxxx", "3":".xxx./x...x/....x/..xx./....x/x...x/.xxx.",
"4":"...x./..xx./.x.x./x..x./xxxxx/...x./...x.", "5":"xxxxx/x..../xxxx./....x/....x/x...x/.xxx.",
"6":".xxx./x..../x..../xxxx./x...x/x...x/.xxx.", "7":"xxxxx/....x/...x./..x../..x../..x../..x..",
"8":".xxx./x...x/x...x/.xxx./x...x/x...x/.xxx.", "9":".xxx./x...x/x...x/.xxxx/....x/....x/.xxx.",
".":"//////x", ",":"//////.x/x.", ":":"//x///x/", "!":"x/x/x/x/x/./x", "\u00a1":"//x/./x/x/x/x/x",
"?":".xxx./x...x/....x/..xx./..x../...../..x..", "\u00bf":"//..x../...../..x../.xx../x..../x...x/.xxx.",
"/":"....x/....x/...x./..x../.x.../x..../x....", "+":"/..x../..x../xxxxx/..x../..x../",
"-":"///xxxx///", "(":".x/x./x./x./x./x./.x", ")":"x./.x/.x/.x/.x/.x/x.", "%":"xx..x/xx..x/...x./..x../.x.../x..xx/x..xx",
"\"":"x.x/x.x/////", "'":"x/x/////",
}
G["a"] = "//.xxx./....x/.xxxx/x...x/.xxxx"

def pixeles(ch):
    filas = G[ch].split("/")
    return {(x, 6 - y) for y, f in enumerate(filas) for x, c in enumerate(f) if c == "x"}, max(map(len, filas))

glifos = {ch: pixeles(ch) for ch in G}
def acento(nuevo, base, marcas, alto, quitar=()):
    p, w = glifos[base]
    glifos[nuevo] = ({q for q in p if q not in quitar} | {(x, y + alto) for x, y in marcas}, w)
AGUDO, TILDE, DIER = [(2, 0), (3, 1)], [(1, 0), (3, 0), (2, 1), (4, 1)], [(1, 0), (3, 0)]
for b, n in zip("aeou", "\u00e1\u00e9\u00f3\u00fa"): acento(n, b, AGUDO, 6)
for b, n in zip("AEOU", "\u00c1\u00c9\u00d3\u00da"): acento(n, b, AGUDO, 8)
acento("\u00cd", "I", [(1, 0), (2, 1)], 8)
glifos["\u00ed"] = ({(0, y) for y in range(5)} | {(0, 6), (1, 7)}, 2)
acento("\u00f1", "n", TILDE, 6); acento("\u00d1", "N", TILDE, 8); acento("\u00fc", "u", DIER, 6)
glifos[" "] = (set(), 3)

U = 128  # unidades por pixel; 8 pixeles = 1 em, o sea letra de 16px = pixeles de 2px

def contornos(p):
    """Recorre el borde del dibujo y devuelve poligonos cerrados."""
    sig = {}
    def lado(a, b): sig.setdefault(a, []).append(b)
    for x, y in p:
        if (x - 1, y) not in p: lado((x, y), (x, y + 1))
        if (x, y + 1) not in p: lado((x, y + 1), (x + 1, y + 1))
        if (x + 1, y) not in p: lado((x + 1, y + 1), (x + 1, y))
        if (x, y - 1) not in p: lado((x + 1, y), (x, y))
    out = []
    while sig:
        ini = act = next(iter(sig)); c = []
        while True:
            c.append(act); s = sig[act].pop()
            if not sig[act]: del sig[act]
            act = s
            if act == ini: break
        n = len(c)
        out.append([c[i] for i in range(n)
                    if not (c[i-1][0] == c[i][0] == c[(i+1) % n][0] or c[i-1][1] == c[i][1] == c[(i+1) % n][1])])
    return out

def glifo(p):
    cs = contornos(p)
    if not cs: return b"", 0, 0, None
    pts = [(x * U, y * U) for c in cs for x, y in c]
    xs, ys = [a for a, _ in pts], [b for _, b in pts]
    caja = (min(xs), min(ys), max(xs), max(ys))
    d = struct.pack(">hhhhh", len(cs), *caja); fin = -1
    for c in cs: fin += len(c); d += struct.pack(">H", fin)
    d += struct.pack(">H", 0) + b"\x01" * len(pts)
    for eje in (xs, ys):
        ant = 0
        for v in eje: d += struct.pack(">h", v - ant); ant = v
    return d + b"\0" * (-len(d) % 4), len(pts), len(cs), caja

def fuente(ruta):
    chars = sorted(glifos)
    caja_nd = ({(x, y) for x in range(5) for y in range(7)} - {(x, y) for x in range(1, 4) for y in range(1, 6)}, 5)
    orden = [caja_nd] + [glifos[c] for c in chars]
    glyf, loca, hmtx, mp, mc, cajas, anchos = b"", [0], b"", 0, 0, [], []
    for p, w in orden:
        d, n, c, caja = glifo(p)
        glyf += d; loca.append(len(glyf)); mp, mc = max(mp, n), max(mc, c)
        adv = (w + 1) * U; anchos.append(adv)
        hmtx += struct.pack(">Hh", adv, caja[0] if caja else 0)
        if caja: cajas.append(caja)
    X0, Y0 = min(c[0] for c in cajas), min(c[1] for c in cajas)
    X1, Y1 = max(c[2] for c in cajas), max(c[3] for c in cajas)
    asc, desc = 10 * U, 2 * U
    # cmap formato 4: un segmento por caracter
    cod = [ord(c) for c in chars] + [0xFFFF]
    delt = [(i + 1 - ord(c)) & 0xFFFF for i, c in enumerate(chars)] + [1]
    n = len(cod); e = 0
    while 2 ** (e + 1) <= n: e += 1
    r = 2 * 2 ** e; H = lambda v: struct.pack(">%dH" % len(v), *v)
    sub = H([n * 2, r, e, n * 2 - r]) + H(cod) + H([0]) + H(cod) + H(delt) + H([0] * n)
    cmap = struct.pack(">HHHHI", 0, 1, 3, 1, 12) + H([4, len(sub) + 6, 0]) + sub
    textos = {1: "Barra Pixel", 2: "Regular", 3: "BarraPixel-1", 4: "Barra Pixel", 5: "Version 1.0", 6: "BarraPixel-Regular"}
    regs = datos = b""
    for k, t in textos.items():
        t = t.encode("utf-16-be"); regs += H([3, 1, 0x409, k, len(t), len(datos)]); datos += t
    nombre = H([0, len(textos), 6 + 12 * len(textos)]) + regs + datos
    os2 = struct.pack(">HhHHH", 4, sum(anchos) // len(anchos), 400, 5, 0) + struct.pack(">10h", 512, 512, 0, 128, 512, 512, 0, 384, 96, 320) \
        + struct.pack(">h", 0) + b"\0" * 10 + struct.pack(">4I", 3, 0, 0, 0) + b"BARR" \
        + struct.pack(">HHHhhhHH", 0x40, 32, 0xFF, asc, -desc, 0, asc, desc) + struct.pack(">II", 1, 0) \
        + struct.pack(">hhHHH", 5 * U, 7 * U, 0, 32, 1)
    T = {b"OS/2": os2, b"cmap": cmap, b"glyf": glyf, b"hmtx": hmtx, b"name": nombre,
         b"head": struct.pack(">IIIIHHqqhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1024, 0, 0, X0, Y0, X1, Y1, 0, 8, 2, 1, 0),
         b"hhea": struct.pack(">IhhhHhhhhhh4hhH", 0x10000, asc, -desc, 0, max(anchos), X0, 0, X1, 1, 0, 0, 0, 0, 0, 0, 0, len(orden)),
         b"loca": struct.pack(">%dI" % len(loca), *loca),
         b"maxp": struct.pack(">IHHHHHHHHHHHHHH", 0x10000, len(orden), mp, mc, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
         b"post": struct.pack(">IIhhIIIII", 0x30000, 0, -128, 64, 0, 0, 0, 0, 0)}
    suma = lambda b: sum(struct.unpack(">%dI" % ((len(b) + 3) // 4), b + b"\0" * (-len(b) % 4))) & 0xFFFFFFFF
    nt = len(T); e = 0
    while 2 ** (e + 1) <= nt: e += 1
    cab = struct.pack(">IHHHH", 0x10000, nt, 16 * 2 ** e, e, nt * 16 - 16 * 2 ** e); cuerpo = b""; pos_head = 0
    for k in sorted(T):
        pos = 12 + 16 * nt + len(cuerpo)
        if k == b"head": pos_head = pos
        cab += k + struct.pack(">III", suma(T[k]), pos, len(T[k])); cuerpo += T[k] + b"\0" * (-len(T[k]) % 4)
    f = bytearray(cab + cuerpo)
    struct.pack_into(">I", f, pos_head + 8, (0xB1B0AFBA - suma(bytes(f))) & 0xFFFFFFFF)
    ruta.write_bytes(f)

def piedra(ruta):
    from PIL import Image
    random.seed(7); im = Image.new("RGB", (64, 48)); px = im.load()
    for fila in range(4):
        y0, corr = fila * 12, (fila % 2) * 11
        for b, (x0, an) in enumerate([(0, 22), (22, 20), (42, 22)]):
            t = random.choice([-3, 0, 2, 4])
            for y in range(12):
                for x in range(an):
                    c = (30 + t, 27 + t, 25 + t)
                    if y == 11 or x == an - 1: c = (13, 11, 10)
                    elif y == 0 or x == 0: c = (40 + t, 36 + t, 32 + t)
                    elif random.random() < .06: c = (23 + t, 21 + t, 19 + t)
                    px[(x0 + x + corr) % 64, y0 + y] = c
    im.save(ruta, optimize=True)

def iconos_app():
    """Icono de la app: el mismo escudo de js/iconos.js, con una flecha de subir de nivel."""
    import re
    from PIL import Image
    js = (SALIDA.parent / "js" / "iconos.js").read_text(encoding="utf-8")
    paleta = dict(re.findall(r'(\w): "(#[0-9a-f]{6})"', js))
    filas = [f + f[::-1] for f in re.findall(r'"([^"]+)"', js.split("const ESCUDO = [")[1].split("]")[0])]
    im = Image.new("RGB", (30, 30), "#2b211b"); piedras = Image.open(SALIDA / "piedra.png"); im.paste(piedras, (0, 0))
    rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c in paleta: im.putpixel((5 + x, 4 + y), rgb(paleta[c]))
    for y, mitad in enumerate([1, 2, 3, 4, 2, 2, 2, 2, 2]):
        for x in range(15 - mitad, 15 + mitad): im.putpixel((x, 9 + y), rgb("#fff3cf"))
    for t in (180, 192, 512):
        im.resize((30 * (t // 30 + 1),) * 2, Image.NEAREST).resize((t, t), Image.LANCZOS).save(SALIDA / f"icono-{t}.png", optimize=True)

if __name__ == "__main__":
    fuente(SALIDA / "barra-pixel.ttf"); piedra(SALIDA / "piedra.png"); iconos_app()
    print("Listo:", *[p.name for p in SALIDA.iterdir()])
