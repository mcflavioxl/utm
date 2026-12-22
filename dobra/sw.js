// DOBRA.EXE: abre sem internet depois da primeira visita.
// Código do app: rede primeiro (versão nova aparece na hora), guardado se não houver rede. Gravuras, fontes e bibliotecas: guardadas no primeiro uso.
const APP = 'dobra-app-v7', ACERVO = 'dobra-acervo-v1', CDN = 'dobra-cdn-v1';
const CASCA = ["./", "index.html", "estilo.css", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png", "app/abas.js", "app/app.js", "app/editor.js", "app/estado.js", "app/exportar.js", "app/prompt.js", "app/seletor.js", "app/textos.js", "app/ui.js", "dados/acervo.js", "dados/audio.js", "dados/conteudo.js", "dados/edicoes.js", "dados/fixos.js", "dados/fontes.js", "dados/letra.js", "dados/notas.js", "dados/obra.js", "dados/obras/choca_dados.js", "dados/obras/epistolas.js", "dados/obras/epistolas_dados.js", "dados/obras/epistolas_edicoes.js", "dados/obras/esporulacao.js", "dados/obras/esporulacao_dados.js", "dados/obras/esporulacao_edicoes.js", "dados/obras/inaudivel_dados.js", "dados/referencias.js", "dados/versos.js", "est/arcanos.js", "est/audiometria.js", "est/biosseguranca.js", "est/boletim.js", "est/bula.js", "est/caderno.js", "est/carta.js", "est/cartilha.js", "est/cianotipia.js", "est/comanda.js", "est/comum.js", "est/custom.js", "est/esporada.js", "est/gato.js", "est/kit.js", "est/ladrilho.js", "est/mancha.js", "est/mare.js", "est/micrografia.js", "est/mimeografo.js", "est/pele.js", "est/prancha.js", "est/sequenciador.js", "est/sessao.js", "est/sismograma.js", "est/sondagem.js", "est/tabela.js", "est/tawantinsuyu.js", "est/tempo.js", "est/teste.js", "est/trilho.js", "est/vidro.js", "motor/base.js", "motor/cartaz.js", "motor/compositor.js", "motor/emblemas.js", "motor/emblemas2.js", "motor/enche.js", "motor/exclusivas.js", "motor/exporta.js", "motor/imposicao.js", "motor/lira.js", "motor/mao.js", "motor/moldaposter.js", "motor/ornatos.js", "motor/ornatos2.js", "motor/semente.js", "motor/sorteio.js", "motor/tratamentos.js", "motor/validador.js"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('dobra-') && ![APP, ACERVO, CDN].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const guarda = async (nome, req) => {
  const c = await caches.open(nome), tem = await c.match(req); if (tem) return tem;
  const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r;
};
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.hostname === 'cdn.jsdelivr.net') { e.respondWith(guarda(CDN, e.request)); return; }
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/acervo/')) { e.respondWith(guarda(ACERVO, e.request)); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(APP).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.open(APP).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || Response.error())));
});
