// V17 · LADRILHO — parede de azulejos: a página é um mosaico de blocos com rejunte preto; padrões de Truchet, arcos de Euclides, letras de ladrilho hidráulico.
import { DUR, TEM_TEMPO, mmss } from './tempo.js';
import { pagina, T, P, larg, altP, capH, quebra, ret, lin, circ, poli, gravura, qr, credito, romano, PAG, PI, AC, hash2, vao, ascH } from '../motor/base.js';
import { ajusta, arcoTexto, arcoAjusta, marcaEntrada } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, COLETIVO, LUGAR, PIX, SEM_PRESSAO, POSTER, CANAIS, TITULO, T1, T2, ANO_R, SIGLA, OBRA_ID } from '../dados/fixos.js';

const ALFA = 'Alfa Slab One', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono';
const W = PAG.W, H = PAG.H, X0 = 5.8, Y0 = 5.5, X1 = W - 5.8, Y1 = H - 5.5, AW = X1 - X0, GR = 0.55, PAD = 2.3, S = 15.4;
const MEIO = { trat: 'pontos', lpi: 54, ganho: 0.9 }, LINHA = { trat: 'limiar', nivel: 0.56, suave: 0.14 };

// ---------- blocos e padrões ------------------------------------------------------------------------------------
function tile(c, x, y, w, h, o = {}) { if (o.f) ret(c, x, y, w, h, { f: o.f }); ret(c, x, y, w, h, { s: '#000', lw: o.lw || GR }); }
function recorta(c, x, y, w, h, fn) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); }
function arco(c, cx, cy, r, a0, a1, lw) { c.beginPath(); c.arc(cx, cy, r, a0, a1); c.lineWidth = lw; c.strokeStyle = '#000'; c.lineCap = 'butt'; c.stroke(); }
function padTruchet(c, x, y, w, h, s, sem, lw = 0.55) {
  recorta(c, x, y, w, h, () => {
    for (let j = 0; j < Math.ceil(h / s); j++) for (let i = 0; i < Math.ceil(w / s); i++) {
      const cx = x + i * s, cy = y + j * s;
      if (hash2(i, j, sem) < 0.5) { arco(c, cx, cy, s / 2, 0, PI / 2, lw); arco(c, cx + s, cy + s, s / 2, PI, 1.5 * PI, lw); }
      else { arco(c, cx + s, cy, s / 2, PI / 2, PI, lw); arco(c, cx, cy + s, s / 2, 1.5 * PI, 2 * PI, lw); }
    }
  }); tile(c, x, y, w, h);
}
function padCirculos(c, x, y, w, h, s, sem) {
  recorta(c, x, y, w, h, () => {
    for (let j = 0; j < Math.ceil(h / s) + 1; j++) for (let i = 0; i < Math.ceil(w / s) + 1; i++) {
      const cx = x + i * s, cy = y + j * s, k = hash2(i, j, sem) < 0.5;
      for (let r = s * 0.46; r > 0.6; r -= s * (k ? 0.15 : 0.23)) arco(c, cx, cy, r, 0, 2 * PI, 0.3);
      if (k) circ(c, cx, cy, s * 0.07, { f: '#000' });
    }
  }); tile(c, x, y, w, h);
}
function padLosango(c, x, y, w, h, s, sem) {
  recorta(c, x, y, w, h, () => {
    for (let k = -Math.ceil(h / s); k < Math.ceil((w + h) / s); k++) { lin(c, x + k * s, y, x + k * s + h, y + h, 0.3); lin(c, x + k * s + h, y, x + k * s, y + h, 0.3); }
    for (let j = 0; j < Math.ceil(h / s) + 1; j++) for (let i = 0; i < Math.ceil(w / s) + 1; i++) if (hash2(i, j, sem) < 0.28) { const cx = x + i * s + (j % 2 ? s / 2 : 0), cy = y + j * s / 2; poli(c, [[cx - s * 0.32, cy], [cx, cy - s * 0.32], [cx + s * 0.32, cy], [cx, cy + s * 0.32]], { f: '#000' }); }
  }); tile(c, x, y, w, h);
}
function padRaios(c, x, y, w, h, n = 14) {
  recorta(c, x, y, w, h, () => {
    const ox = x, oy = y + h, R = Math.hypot(w, h);
    for (let i = 0; i <= n; i++) { const a = -(PI / 2) * i / n; lin(c, ox, oy, ox + R * Math.cos(a), oy + R * Math.sin(a), i % 5 === 0 ? 0.5 : 0.25); }
    for (let r = 4; r < R; r += 4.6) arco(c, ox, oy, r, -PI / 2, 0, 0.25);
  }); tile(c, x, y, w, h);
}
function padPontos(c, x, y, w, h, s) { recorta(c, x, y, w, h, () => { for (let j = 0; j * s < h + s; j++) for (let i = 0; i * s < w + s; i++) circ(c, x + s / 2 + i * s, y + s / 2 + j * s, s * 0.17, { f: '#000' }); }); tile(c, x, y, w, h); }
function placa(pg, id, x, y, w, h, o = {}) { gravura(pg, id, x + GR / 2, y + GR / 2, w - GR, h - GR, { ...MEIO, ...o }); tile(pg.ctx, x, y, w, h); }
function cred(pg, id, x, y, a = 'l', t = 1.5) { T(pg.ctx, credito(id), x, y, { f: MONO, t, a }); }

function legenda(pg, id, x, yb, t = 1.3, maxw = 60) {
  const c = pg.ctx, o = { f: MONO, t, ent: 1.25 }, ls = quebra(c, credito(id), maxw - 2.4, o), w = Math.max(...ls.map((l) => larg(c, l, o))) + 2.4, h = ls.length * t * 1.25 + 1.2;
  ret(c, x, yb - h + 0.6, w, h - 0.32, { f: '#fff' }); ls.forEach((l, i) => T(c, l, x + 1.2, yb - h + 0.6 + 0.8 + t * 0.85 + i * t * 1.25, o));
}
function topo(pg, n, titulo, o = {}) {
  const c = pg.ctx, wp = o.placa ? S : 0; tile(c, X0, Y0, S, S, { f: '#000' });
  T(c, String(n), X0 + S / 2, Y0 + S / 2 + capH(c, { f: ALFA, t: 10 }) / 2, { f: ALFA, t: 10, a: 'c', c: '#fff' });
  tile(c, X0 + S, Y0, AW - S - wp, S);
  const w = AW - S - wp - 2 * PAD, oo = { f: ALFA, t: 4.3, ent: 1.12 }, hm = S - (o.sub ? 8.6 : 5.4), pm = Math.max(...titulo.split(' ').map((q) => larg(c, q, { ...oo, t: 10 }))), t = Math.min(ajusta(c, titulo, w, hm, oo, 2.0), 10 * w / pm);
  const h = altP(c, titulo, w, { ...oo, t }), cap = capH(c, { ...oo, t }), top = o.sub ? Y0 + 2.4 : Y0 + (S - h) / 2 + (t * 1.12 - cap) / 2 - 0.2;
  P(c, titulo, X0 + S + PAD, top + cap, w, { ...oo, t });
  if (o.sub) T(c, o.sub, X0 + S + PAD, Y0 + S - 1.7, { f: MONO, t: 1.35 });
  if (o.placa) placa(pg, o.placa, X1 - S, Y0, S, S, o.po || { ...LINHA });
  return Y0 + S;
}

// ---------- páginas ----------------------------------------------------------------------------------------------
function capa(ed, pg) {
  const c = pg.ctx, g = ed.g, sem = ed.semente;
  const o = { f: ALFA }, w = AW - 6, t1 = 10 * w / larg(c, T1, { ...o, t: 10 }), t2 = 10 * w / larg(c, T2, { ...o, t: 10 });
  const c1 = capH(c, { ...o, t: t1 }), c2 = capH(c, { ...o, t: t2 }), ac = Math.max(0, ascH(c, T1, { ...o, t: t1 }) - c1 - 0.5), vt = vao(c, { s: T1, o: { ...o, t: t1 } }, { s: T2, o: { ...o, t: t2 } }, 2.8), th = 5.0 + ac + c1 + vt + c2 + 4.0;   // acento e cedilha empurram as linhas
  tile(c, X0, Y0, AW, th, { f: '#000' });
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, X0 + 3, Y0 + 4.2, { f: MONO, w: 500, t: 1.7, sp: 0.1, c: '#fff' });
  T(c, T1, X0 + 3, Y0 + 5.0 + ac + c1, { ...o, t: t1, c: '#fff' }); T(c, T2, X0 + 3, Y0 + 5.0 + ac + c1 + vt + c2, { ...o, t: t2, c: '#fff' });
  const yb = Y0 + th, hc = 14.4, hb = Y1 - yb - hc, wl = 40, wr = AW - wl, hr = hb / 3;
  placa(pg, g.capa, X0, yb, wl, hb, { lpi: 56, ganho: 0.86, foco: [0.5, 0.45] });
  padTruchet(c, X0 + wl, yb, wr, hr, 5.6, sem); padRaios(c, X0 + wl, yb + hr, wr, hr, 12);
  tile(c, X0 + wl, yb + 2 * hr, wr, hr);
  T(c, FAIXAS.length + ' FAIXAS', X0 + wl + 2.4, yb + 2 * hr + 6.8, { f: ALFA, t: 3.1 }); T(c, '8 JOGOS', X0 + wl + 2.4, yb + 2 * hr + 11.4, { f: ALFA, t: 3.1 });
  const yc = yb + hb; tile(c, X0, yc, wl, hc);
  T(c, AC.get(g.capa).titulo, X0 + 2.2, yc + 5.0, { f: NAR, w: 700, t: 2.4 }); P(c, credito(g.capa), X0 + 2.2, yc + 8.4, wl - 4.4, { f: MONO, t: 1.3, ent: 1.25 });
  tile(c, X0 + wl, yc, wr, hc, { f: '#000' });
  T(c, 'HELL DE JANEIRO', X0 + wl + wr / 2, yc + 6.0, { f: MONO, w: 700, t: 1.4, a: 'c', c: '#fff', sp: 0.02 }); T(c, 'ZONA NORTE', X0 + wl + wr / 2, yc + 9.2, { f: MONO, w: 700, t: 1.4, a: 'c', c: '#fff', sp: 0.02 });
}

function p2(ed, pg) {
  const c = pg.ctx, g = ed.g, sem = ed.semente + 2; let y = topo(pg, 2, OBRA_ID === 'utm' ? 'O CHÃO QUE A GENTE FAZ' : 'ASSENTAMENTO');   // o título vem da letra do UTM; nas outras obras, o vocabulário do ladrilho
  const hp = 28, wp = 30; placa(pg, g.p2, X0, y, wp, hp, { ...LINHA, nivel: 0.5 }); legenda(pg, g.p2, X0 + 0.6, y + hp - 0.6, 1.1, wp - 1.2); padTruchet(c, X0 + wp, y, AW - wp, hp, 6.2, sem, 0.9);
  y += hp; const hv = Y1 - y; tile(c, X0, y, AW, hv);
  prancha(ed, pg, { fonts: { corpo: NAR, corpoW: 700, mono: MONO, sel: NAR, selW: 700, entre: 1.14 },
    num: (c_, x, yy, n) => { ret(c_, x, yy, 2.1, 2.1, { f: '#000' }); T(c_, String(n), x + 1.05, yy + 1.05 + capH(c_, { f: NAR, w: 700, t: 1.5 }) / 2, { f: NAR, w: 700, t: 1.5, a: 'c', c: '#fff' }); } },
    { x: X0 + PAD + 0.6, y: y + PAD + 0.4, w: AW - 2 * PAD - 1.2, h: hv - 2 * PAD - 0.8 }, { manchete: false, tEst: 2.7 });
}

function rotulo(c, s, x, yb, a = 'l', t = 1.9) { const o = { f: NAR, t }, w = larg(c, s, o), x0 = a === 'r' ? x - w : x; ret(c, x0 - 0.7, yb - 1.7, w + 1.4, 2.5, { f: '#fff' }); T(c, s, x, yb, { ...o, a }); }
function intervalo(c, x0, x1, y, v0, v1, ax0, ax1, lw = 3.0, vazio = false) {
  const px = (v) => x0 + (v - ax0) / (ax1 - ax0) * (x1 - x0);
  lin(c, x0, y, x1, y, 0.3);
  if (v0 === v1) { poli(c, [[px(v0), y - 2.4], [px(v0) + 1.6, y], [px(v0), y + 2.4], [px(v0) - 1.6, y]], { f: '#000' }); }
  else ret(c, px(v0), y - lw / 2, px(v1) - px(v0), lw, { f: '#000' });
}
// assentamento: um ladrilho por faixa, cada um com o seu padrão. A largura é o tempo da faixa, quando o disco tem minutagem; quando a obra tem anos, eles vêm embaixo
function assentamento(c, x, y, w, h, sem) {
  const n = FAIXAS.length, med = DUR.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, DUR.filter(Boolean).length), D = FAIXAS.map((f, i) => (TEM_TEMPO ? DUR[i] || med : 1)), tot = D.reduce((a, b) => a + b, 0);
  const pads = [(a, b, l, q) => padTruchet(c, a, b, l, q, 3.0, sem, 0.45), (a, b, l, q) => padLosango(c, a, b, l, q, 3.4, sem), (a, b, l, q) => padCirculos(c, a, b, l, q, 4.6, sem + 3), (a, b, l, q) => padRaios(c, a, b, l, q, 9), (a, b, l, q) => padPontos(c, a, b, l, q, 1.7), (a, b, l, q) => { recorta(c, a, b, l, q, () => { for (let k = -q; k < l; k += 1.5) lin(c, a + k, b + q, a + k + q, b, 0.4); }); tile(c, a, b, l, q); }, (a, b, l, q) => { recorta(c, a, b, l, q, () => { for (let j = 0; j * 2 < q; j++) for (let i = 0; i * 2 < l; i++) if ((i + j) % 2) ret(c, a + i * 2, b + j * 2, 2, 2, { f: '#000' }); }); tile(c, a, b, l, q); }, (a, b, l, q) => padTruchet(c, a, b, l, q, 5.0, sem + 9, 0.9)];
  const hp = h - 9.4, anos = !TEM_TEMPO && FAIXAS.some((f) => f.anos), rot = anos ? 'O ANO DE CADA FAIXA' : TEM_TEMPO ? 'A LARGURA É O TEMPO DA FAIXA' : 'UM LADRILHO POR FAIXA';
  T(c, 'ASSENTAMENTO DO DISCO', x, y + 1.9, { f: NAR, w: 700, t: 1.9, sp: 0.04 }); T(c, rot, x + w, y + 1.9, { f: MONO, t: 1.4, a: 'r' });
  let xx = x; const yb = y + 3.4; FAIXAS.forEach((f, i) => {
    const l = w * D[i] / tot, vazio = TEM_TEMPO && !DUR[i]; if (vazio) { ret(c, xx, yb, l, hp, { s: '#000', lw: 0.3, dash: [0.8, 0.7] }); } else pads[i % pads.length](xx, yb, l, hp);
    const bx = xx + 0.9, tn = { f: ALFA, t: 2.5 }, wn = larg(c, String(f.n), tn) + 1.5; ret(c, bx, yb + hp - 4.0, wn, 3.2, { f: '#fff', s: '#000', lw: 0.25 }); T(c, String(f.n), bx + wn / 2, yb + hp - 1.55, { ...tn, a: 'c' });
    const s = TEM_TEMPO ? (DUR[i] ? mmss(DUR[i]) : 'fim') : anos ? String(f.anos).replace(/ \(.*/, '').replace(/\d\d(\d\d)/g, "'$1") : f.r, os = { f: MONO, t: 1.7 }; T(c, s, xx + l / 2, yb + hp + 2.9, { ...os, t: Math.min(1.7, 1.7 * (l - 1.1) / larg(c, s, os)), a: 'c' }); xx += l;
  });
}
function p3(ed, pg) {
  const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota]; let y = topo(pg, 3, nt.titulo.toUpperCase());
  const hc = 27; tile(c, X0, y, AW, hc);
  if (ed.nota !== 'basalto-chao') assentamento(c, X0 + PAD, y + 1.9, AW - 2 * PAD, hc - 2.4, ed.semente + 5);
  else {   // dois eixos, só com os números da nota do basalto
  const ax = X0 + 17.5, bx = X1 - 4.5, xq = (v, a0, a1) => ax + (v - a0) / (a1 - a0) * (bx - ax), r1 = y + 5.0, r2 = y + 10.4, r3 = y + 17.0, r4 = y + 22.2;
  T(c, '°C', X0 + PAD, r1 + 3.4, { f: ALFA, t: 3.2 }); T(c, '% SÍLICA', X0 + PAD, r3 + 3.6, { f: ALFA, t: 2.4 });
  intervalo(c, ax, bx, r1, 1200, 1200, 600, 1300); intervalo(c, ax, bx, r2, 750, 850, 600, 1300);
  rotulo(c, 'basáltico ≈ 1.200', xq(1200, 600, 1300) - 3.0, r1 + 0.7, 'r'); rotulo(c, 'riolítico 750–850', xq(850, 600, 1300) + 2.2, r2 + 0.7, 'l');
  intervalo(c, ax, bx, r3, 45, 55, 40, 80); intervalo(c, ax, bx, r4, 65, 75, 40, 80);
  rotulo(c, 'basáltico 45–55', xq(55, 40, 80) + 2.2, r3 + 0.7, 'l'); rotulo(c, 'riolítico 65–75', xq(65, 40, 80) - 2.2, r4 + 0.7, 'r'); }
  y += hc;
  const ht = 31; tile(c, X0, y, AW, ht);
  const w = AW - 2 * PAD, t = ajusta(c, nt.texto, w, ht - 9.4, { f: NAR, ent: 1.2, t: 2.9 }, 2.3), y1 = P(c, nt.texto, X0 + PAD, y + 4.0 + t * 0.2, w, { f: NAR, t, ent: 1.2 });
  T(c, 'FONTE', X0 + PAD, Math.max(y1 + 0.6, y + ht - 4.4), { f: MONO, w: 700, t: 1.3, sp: 0.1 }); P(c, nt.fonte, X0 + PAD + 6.4, Math.max(y1 + 0.6, y + ht - 4.4), w - 6.4, { f: MONO, t: 1.3, ent: 1.2 });
  y += ht; placa(pg, g.p3, X0, y, AW, Y1 - y, { trat: 'pontos', lpi: 56, ganho: 0.78, foco: [0.5, 0.62] });
  legenda(pg, g.p3, X0 + 0.6, Y1 - 0.6, 1.3, AW - 1.2);
}

function p4(ed, pg) {
  const c = pg.ctx, g = ed.g; let y = topo(pg, 4, 'A PRIMEIRA PEDRA');
  const ls = linhasV(ed.p4.destaque).map((l) => l.toUpperCase()), w = AW - 6.4;
  const ts = ls.map((l) => Math.min(10 * w / larg(c, l, { f: ALFA, t: 10 }), 8.4)), caps = ts.map((t) => capH(c, { f: ALFA, t }));
  const hd = 5.2 + caps.reduce((a, b) => a + b, 0) + 3.2 * (ls.length - 1) + 5.2;
  tile(c, X0, y, AW, hd, { f: '#000' }); let yy = y + 5.2;
  ls.forEach((l, i) => { yy += caps[i]; T(c, l, X0 + 3.2, yy, { f: ALFA, t: ts[i], c: '#fff' }); yy += 3.2; });
  y += hd; const hr = Y1 - y, wl = 34;
  placa(pg, g.p4, X0, y, wl, hr, { lpi: 54, ganho: 0.8, foco: [0.55, 0.5] }); legenda(pg, g.p4, X0 + 0.6, y + hr - 0.6, 1.05, wl - 1.2);
  const vs = ed.p4.v, wv = AW - wl, o = { f: NAR, w: 700, t: 3.0, ent: 1.14 }, ps = vs.map((id) => altP(c, textoV(id), wv - 2 * PAD, o));
  const hs = ps.map((h) => h + 2 * PAD + 0.6), tot = hs.reduce((a, b) => a + b, 0); let yv = y;
  vs.forEach((id, i) => { const h = hs[i] * hr / tot; tile(c, X0 + wl, yv, wv, h); P(c, textoV(id), X0 + wl + PAD, yv + (h - ps[i]) / 2 + o.t * 0.8, wv - 2 * PAD, o); yv += h; });
}

function citTile(c, x, y, w, h, a) {
  const r = REF(a), wi = w - 2 * PAD, of = { f: MONO, t: 1.3, ent: 1.22 }, nl = Math.round(altP(c, fonteRef(r), wi, of) / (1.3 * 1.22)), hb = 2.6 + nl * 1.3 * 1.22;
  tile(c, x, y, w, h);
  if (r.q) {
    const q = '“' + r.q + '”', oq = { f: NAR, w: 600, ent: 1.14 }, t = ajusta(c, q, wi, h - 2 * PAD - hb - 0.8, { ...oq, t: 3.1 }, 2.0);
    P(c, q, x + PAD, y + PAD + t * 0.78, wi, { ...oq, t });
  }
  const yb = y + h - PAD * 0.7, y1 = yb - (nl - 1) * 1.3 * 1.22; P(c, fonteRef(r), x + PAD, y1, wi, of); T(c, a, x + PAD, y1 - 2.3, { f: MONO, w: 700, t: 1.6, sp: 0.04 });
}
function p5(ed, pg) {
  const c = pg.ctx, g = ed.g; let y = topo(pg, 5, 'BUSQUE AS REFERÊNCIAS', { placa: g.p5, po: { ...MEIO, lpi: 60, ganho: 0.86, foco: [0.5, 0.18] } });
  const hf = 9.6, items = ed.p5.cit.slice(0, 6), rows = Math.ceil(items.length / 2), wt = AW / 2, ht = (Y1 - y - hf) / rows;
  items.forEach((a, i) => citTile(c, X0 + (i % 2) * wt, y + Math.floor(i / 2) * ht, wt, ht, a));
  const yf = y + rows * ht; tile(c, X0, yf, AW, hf, { f: '#000' });
  P(c, 'TAMBÉM: ' + ed.p5.cred.join(' · '), X0 + PAD, yf + 3.6, AW - 2 * PAD, { f: MONO, t: 1.5, ent: 1.3, c: '#fff' });
}

function p6(ed, pg) {
  const c = pg.ctx, g = ed.g, sem = ed.semente + 6; let y = topo(pg, 6, 'MAPA DA OBRA', { placa: g.p6 });
  const nc = FAIXAS.length > 6 ? 4 : 3, wt = AW / nc, ht = 22;
  const dado = (f) => (f.bpm ? f.bpm + ' bpm' : f.tipo === 'instrumental' ? 'instrumental' : (f.info || '')), om = { f: MONO, w: 500, t: 1.55 }, cabe = (s, w) => Math.min(1.55, 1.55 * w / Math.max(1, larg(c, s, om)));
  FAIXAS.forEach((f, i) => {
    const x = X0 + (i % nc) * wt, yy = y + Math.floor(i / nc) * ht, wi = wt - 2 * PAD; tile(c, x, yy, wt, ht);
    const tn = nc === 3 ? 6.2 : 4.4; T(c, f.r, x + PAD, yy + PAD + capH(c, { f: ALFA, t: tn }), { f: ALFA, t: tn });
    const bpm = dado(f), pt = nc === 4 && bpm.includes(' · ') ? [bpm.split(' · ')[0], bpm.split(' · ').slice(1).join(' · ')] : [bpm], yb = yy + ht - PAD * 0.7 - (pt.length - 1) * 1.9;   // em quatro colunas, ano em cima e crédito embaixo
    pt.forEach((s, k) => T(c, s, x + PAD, yb + k * 1.9, { ...om, t: cabe(s, wi) }));
    const ot = { f: NAR, w: 700, t: nc === 3 ? 2.5 : 2.0, ent: 1.1 }, th = altP(c, f.t, wi, ot); let y0 = yb - 3.2 - th + ot.t * 0.8;
    if (f.nome) { const os = { f: NAR, t: 2.0, ent: 1.12 }, sh = altP(c, f.nome, wi, os); y0 -= sh + 0.4; P(c, f.nome, x + PAD, y0 + th + 0.4, wi, os); }
    P(c, f.t, x + PAD, y0, wi, ot);
  });
  y += 2 * ht; const hq = 27, wq = AW / 3;   // os canais são sempre três colunas: em quatro, um QR cortava a margem do outro e o celular não lia
  CANAIS.forEach((cn, i) => {
    const x = X0 + i * wq, q = 15.4; tile(c, x, y, wq, hq); qr(pg, cn.url, x + (wq - q) / 2, y + 2.2, q, { qz: 1.4 });
    T(c, cn.verbo, x + wq / 2, y + q + 5.6, { f: MONO, w: 700, t: 1.6, a: 'c', sp: 0.08 }); T(c, cn.nome, x + wq / 2, y + q + 8.5, { f: NAR, w: 600, t: 2.3, a: 'c' });
  });
  y += hq; padTruchet(c, X0, y, AW, Y1 - y, 4.4, sem, 0.7);
}

function p7(ed, pg) {
  const c = pg.ctx; let y = topo(pg, 7, 'OITO JOGOS', { sub: 'E A ENTRADA · APONTE O CELULAR' });
  const qs = qrsJogos(ed.versao), wt = AW / 3, ht = (Y1 - y) / 3, q = 16.2;
  qs.forEach((j, i) => {
    const x = X0 + (i % 3) * wt, yy = y + Math.floor(i / 3) * ht; tile(c, x, yy, wt, ht);
    qr(pg, j.url, x + (wt - q) / 2, yy + 1.9, q, { qz: 1.6 }); if (i === 8) marcaEntrada(c, x + (wt - q) / 2, yy + 1.9, q, 1.55);
    P(c, (i < 8 ? (i + 1) + '. ' : '') + (i < 8 ? j.nome : 'ENTRADA'), x + 1.2, yy + q + 5.6, wt - 2.4, { f: NAR, w: 700, t: 2.15, a: 'c', ent: 1.1 });
  });
}

function minis(c, x, y, cols, rows, s, sem) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = x + i * s, cy = y + j * s; ret(c, cx, cy, s, s, { s: '#000', lw: 0.3 });
    const k = Math.floor(hash2(i, j, sem) * 4), a0 = k * PI / 2; c.beginPath(); const px = [cx, cx + s, cx + s, cx][k], py = [cy, cy, cy + s, cy + s][k];
    c.moveTo(px, py); c.arc(px, py, s * 0.92, a0, a0 + PI / 2); c.closePath(); c.fillStyle = '#000'; c.fill();
  }
}
function p8(ed, pg) {
  const c = pg.ctx, g = ed.g, p = ed.p8, sem = ed.semente + 8; let y = topo(pg, 8, 'ARGAMASSA', { sub: 'FORTALEÇA A ARTE INDEPENDENTE · ' + PIX.arroba });
  const hp = 27; // FAÇA SEU CARTAZ: miniatura da gravura + QR da FUNDIÇÃO.EXE, como mais um ladrilho
  blocoCartaz(pg, { tit: { f: ALFA, w: 400, caps: true, tmax: 5.4 }, corpo: { f: NAR, w: 600 }, mono: MONO, cap: { f: MONO, w: 400 }, pad: 1.7, quadro: (c_, x_, y_, w_, h_) => tile(c_, x_, y_, w_, h_), legenda: credito(g.p8),
    imagem: (x_, y_, w_, h_) => placa(pg, g.p8, x_, y_, w_, h_, { lpi: 56, ganho: 0.86, foco: [0.5, 0.3] }) }, ed, X0, y, AW, hp); y += hp;
  const wt = AW / 3, hq = 27, def = [[1, 1], [4, 1], [4, 3]];
  [1, 2, 5].forEach((v, i) => {
    const x = X0 + i * wt; tile(c, x, y, wt, hq); T(c, 'R$ ' + v, x + PAD, y + PAD + capH(c, { f: ALFA, t: 5.8 }), { f: ALFA, t: 5.8 });
    const [cols, rows] = def[i], s = Math.min(3.3, (wt - 2 * PAD) / cols), wm = cols * s; minis(c, x + (wt - wm) / 2, y + 11.6 + (3 - rows) * s / 2, cols, rows, s, sem + i);
    T(c, p.pix[i], x + wt / 2, y + hq - 2.0, { f: NAR, w: 600, t: 2.3, a: 'c' });
  });
  y += hq; const hk = 12.4; tile(c, X0, y, AW, hk, { f: '#000' });
  T(c, 'CHAVE PIX · ' + PIX.tipo, X0 + PAD, y + 3.9, { f: MONO, w: 500, t: 1.5, sp: 0.1, c: '#fff' }); T(c, PIX.chave, X0 + PAD, y + 9.6, { f: ALFA, t: 4.8, c: '#fff' });
  y += hk; tile(c, X0, y, AW, Y1 - y); P(c, SEM_PRESSAO(p.fim), X0 + PAD, y + PAD + 2.0, AW - 2 * PAD, { f: NAR, w: 600, t: 2.5, ent: 1.2 });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, g = ed.g, m = AC.get(g.poster), sem = ed.semente + 9;
  const gx = 8, gy = 8, gw = 281, gh = 194, cw = gw / 12, ch = gh / 8, X = (i) => gx + i * cw, Y = (j) => gy + j * ch;
  ret(c, gx - 1.9, gy - 1.9, gw + 3.8, gh + 3.8, { s: '#000', lw: 1.5 });
  // título
  const wT = 7 * cw, hT = 3 * ch; tile(c, X(0), Y(0), wT, hT, { lw: 1.0 });
  const o = { f: ALFA }, w = wT - 18, tw = Math.min(10 * w / larg(c, 'RAP DE', { ...o, t: 10 }), 10 * w / larg(c, 'ADULTO', { ...o, t: 10 })), ts = Math.min(tw, 23 / (capH(c, { ...o, t: 10 }) / 10)), cap = capH(c, { ...o, t: ts });
  const y1 = Y(0) + 8 + cap, y2 = y1 + 6 + cap;  T(c, 'RAP DE', X(0) + 9, y1, { ...o, t: ts }); T(c, 'ADULTO', X(0) + 9, y2, { ...o, t: ts });
  T(c, POSTER.vida, X(0) + 9, Y(0) + hT - 4.4, { f: MONO, w: 500, t: 3.5, sp: 0.1 });
  // selo
  const ws = hT; tile(c, X(7), Y(0), ws, hT, { lw: 1.0 }); const sx = X(7) + ws / 2, sy = Y(0) + hT / 2, sr = 31;
  circ(c, sx, sy, sr, { s: '#000', lw: 1.2 }); circ(c, sx, sy, sr - 2.0, { s: '#000', lw: 0.4 }); circ(c, sx, sy, sr - 14.5, { s: '#000', lw: 0.4 });
  const at = { f: ALFA, sp: 0.06 }, st = TITULO, sb = COLETIVO.toUpperCase() + ' · ' + ANO_R, rt = sr - 9.4, rb = sr - 5.4;
  const tt = Math.min(arcoAjusta(c, st, rt, 2.7, { ...at, t: 6.0 }), arcoAjusta(c, sb, rb, 2.5, { ...at, t: 6.0 }));
  arcoTexto(c, st, sx, sy, rt, -PI / 2, { ...at, t: tt }); arcoTexto(c, sb, sx, sy, rb, PI / 2, { ...at, t: tt, cima: false });
  T(c, SIGLA, sx, sy + capH(c, { f: ALFA, t: 15 }) / 2, { f: ALFA, t: 15, a: 'c' });
  [[-1], [1]].forEach(([d]) => poli(c, [[sx + d * (sr - 7.6) - 1.8, sy], [sx + d * (sr - 7.6), sy - 1.8], [sx + d * (sr - 7.6) + 1.8, sy], [sx + d * (sr - 7.6), sy + 1.8]], { f: '#000' }));
  // versos
  const wv = 5 * cw - ws, xv = X(7) + ws; tile(c, xv, Y(0), wv, hT, { lw: 1.0 });
  const vs = ed.poster.v.map((id) => textoV(id)), ov = { f: NAR, w: 700, t: 5.0, ent: 1.12 }; while (ov.t > 3.2 && vs.reduce((u, v) => u + altP(c, v, wv - 12, ov) + 4.4, 4.4) > hT) ov.t -= 0.1;
  const hv = vs.map((v) => altP(c, v, wv - 12, ov)), gap = (hT - hv.reduce((a, b) => a + b, 0)) / (vs.length + 1); let yv = Y(0) + gap;
  vs.forEach((v, i) => { P(c, v, xv + 6, yv + ov.t * 0.8, wv - 12, ov); yv += hv[i] + gap; if (i < vs.length - 1) lin(c, xv + 6, yv - gap / 2, xv + wv - 6, yv - gap / 2, 0.25, [0.8, 0.8]); });
  // placa
  const hP = 5 * ch; placa(pg, g.poster, X(0), Y(3), wT, hP, { trat: 'pontos', lpi: 36, ganho: 0.6, foco: [0.5, 0.5] });
  ret(c, X(0) + 1.2, Y(3) + hP - 7.6, larg(c, credito(g.poster), { f: MONO, t: 2.1 }) + 4, 6.4, { f: '#fff' }); T(c, credito(g.poster), X(0) + 3.2, Y(3) + hP - 3.4, { f: MONO, t: 2.1 });
  c.save(); c.lineWidth = 1.0; ret(c, X(0), Y(3), wT, hP, { s: '#000', lw: 1.0 }); c.restore();
  // lemas A–D
  const letras = ['A', 'B', 'C', 'D'], wr = 5 * cw;
  POSTER.ordem.forEach((fr, i) => {
    const yy = Y(3 + i); padTruchet(c, X(7), yy, ch, ch, 6.0, sem + i, 1.0); tile(c, X(7) + ch, yy, wr - ch, ch, { lw: 1.0 });
    circ(c, X(7) + ch / 2, yy + ch / 2, 7.4, { f: '#fff', s: '#000', lw: 0.8 }); T(c, letras[i], X(7) + ch / 2, yy + ch / 2 + capH(c, { f: ALFA, t: 9 }) / 2, { f: ALFA, t: 9, a: 'c' });
    let t = 9.6, ls; const wi = wr - ch - 12;
    for (; t > 5; t -= 0.2) { ls = fr.split(' ').reduce((a, wd) => { const u = a.length ? a[a.length - 1] : ''; if (u && larg(c, u + ' ' + wd, { f: ALFA, t }) < wi) a[a.length - 1] = u + ' ' + wd; else a.push(wd); return a; }, []); if (ls.length <= 2 && Math.max(...ls.map((l) => larg(c, l, { f: ALFA, t }))) <= wi) break; }
    const cp = capH(c, { f: ALFA, t }), th = ls.length * cp + (ls.length - 1) * 2.4; let yt = yy + (ch - th) / 2 + cp;
    ls.forEach((l) => { T(c, l, X(7) + ch + 6, yt, { f: ALFA, t }); yt += cp + 2.4; });
  });
  // rodapé
  const yr = Y(7); tile(c, X(7), yr, wr, ch, { lw: 1.0 });
  T(c, 'ESTE ZINE · A4 · IMPRIMIR A 100%', X(7) + 6, yr + 8.2, { f: MONO, w: 500, t: 2.3, sp: 0.06 });
  const rx = X(7) + 6, ry = yr + 17.6; lin(c, rx, ry, rx + 30, ry, 0.3); for (let i = 0; i <= 30; i++) lin(c, rx + i, ry, rx + i, ry - (i % 10 === 0 ? 2.4 : i % 5 === 0 ? 1.7 : 1.0), 0.14);
  T(c, '30 mm', rx + 33, ry, { f: MONO, t: 2.0 }); T(c, LUGAR.toUpperCase(), X(12) - 6, yr + 8.2, { f: MONO, t: 2.0, a: 'r' });
  return pg;
}

export default {
  id: 'ladrilho', nome: 'Ladrilho',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
