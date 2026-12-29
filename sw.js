// Permite abrir la app sin internet: pide siempre la versión nueva y, si no hay red, usa la copia guardada.
const COPIA = "barra-xp";
const ESPERA = 1500; // milisegundos que espera a la red antes de usar la copia
const ARCHIVOS = ["./", "css/estilo.css", "js/pantalla.js", "js/reglas.js", "js/iconos.js", "js/datos-ejemplo.js", "js/voz.js",
  "recursos/barra-pixel.ttf", "recursos/piedra.png", "recursos/icono-180.png", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIA).then((c) => c.addAll(ARCHIVOS)));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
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
