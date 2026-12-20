// FUNDIÇÃO.EXE — funciona sem internet depois da primeira visita.
// Casca do app: usa o que está guardado e atualiza por trás. Gravuras: guardadas quando usadas.
const VERSAO = 'fundicao-v7';
const CASCA = [
  './', 'index.html', 'estilo.css', 'app.js', 'cunho.js', 'manifest.webmanifest',
  'motor/semente.js', 'motor/tipo.js', 'motor/tratamentos.js', 'motor/folha.js', 'motor/exporta.js', 'motor/comum.js',
  'motor/estilos_a.js', 'motor/estilos_b.js', 'motor/estilos_c.js', 'motor/estilos_d.js', 'motor/paletas.js', 'motor/molde.js', 'motor/esqueleto.js', 'motor/compositor.js', 'motor/cunho.js',
  'dados/frases.js', 'dados/gerador.js', 'dados/acervo.js',
  'vendor/opentype.min.js', 'vendor/fflate.min.js', 'vendor/qrcode.js',
  'fontes/anton.ttf', 'fontes/arqn5.ttf', 'fontes/arqn5i.ttf', 'fontes/arqn6.ttf', 'fontes/arqn7.ttf', 'fontes/bsd.ttf',
  'fontes/mono.ttf', 'fontes/monob.ttf', 'fontes/stencil.ttf', 'fontes/pixel.ttf', 'fontes/pixelb.ttf',
  'icones/icone-192.png', 'icones/icone-512.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/acervo/')) {
    e.respondWith(caches.open(VERSAO).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  e.respondWith(caches.open(VERSAO).then(async (c) => {
    const guardado = await c.match(e.request);
    const rede = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || rede;
  }));
});
