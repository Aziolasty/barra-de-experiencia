// Permite abrir la app sin internet: pide siempre la versión nueva y, si no hay red, usa la copia guardada.
const COPIA = "barra-xp-3"; // subir este número al publicar cambios grandes
const ESPERA = 1500; // milisegundos que espera a la red antes de usar la copia
const ARCHIVOS = ["./", "css/estilo.css", "js/pantalla.js", "js/reglas.js", "js/iconos.js", "js/almacen.js", "js/entender.js", "js/revisar.js", "js/voz.js",
  "js/ajustes.js", "js/respaldo.js", "js/sonido.js", "js/celebrar.js",
  "recursos/barra-pixel.ttf", "recursos/piedra.png", "recursos/icono-180.png", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIA).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const c of await caches.keys()) if (c !== COPIA) await caches.delete(c);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const copia = await caches.open(COPIA);
    const guardada = await copia.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request, { cache: "no-cache" }).then((nueva) => {
      if (nueva.ok) copia.put(e.request, nueva.clone());
      return nueva;
    });
    if (!guardada) return red;
    const limite = new Promise((ok) => setTimeout(ok, ESPERA, guardada));
    return Promise.race([red.catch(() => guardada), limite]);
  })());
});
