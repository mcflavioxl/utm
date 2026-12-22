// V18 · ARCANOS — o zine é um baralho: cada página é uma carta (0–VII) com moldura, janela em arco, raios e título em faixa; o pôster é uma tiragem de quatro cartas.
import { pagina, T, P, Tfit, larg, altP, capH, quebra, ret, lin, circ, poli, rrect, gravura, qr, credito, romano, PAG, PI, AC, hash2, caminhoMM, vao } from '../motor/base.js';
import { ajusta, estrela, arcoTexto, arcoAjusta, marcaEntrada, RASC } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, COLETIVO, LUGAR, PIX, SEM_PRESSAO, POSTER, CANAIS, TITULO, T1, T2, ANO_R, NUM_EXT, TIPO, SIGLA, DO_TIPO } from '../dados/fixos.js';

const CIN = 'Cinzel', CIND = 'Cinzel Decorative', OLD = 'Old Standard TT';
const W = PAG.W, H = PAG.H, CX = W / 2, MI = 9.4, CW = W - 2 * MI;
const MEIO = { trat: 'pontos', lpi: 54, ganho: 0.88 };

// ---------- ornamentos ---------------------------------------------------------------------------------------------
function recorta(c, x, y, w, h, fn) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); }
function raios(c, cx, cy, r0, r1, n, lw = 0.2, fase = 0) { for (let i = 0; i < n; i++) { const a = fase + 2 * PI * i / n; lin(c, cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), i % 3 === 0 ? lw * 1.9 : lw); } }
function estrelas(c, x, y, w, h, n, sem, ev = []) {
  for (let i = 0; i < n; i++) {
    const px = x + hash2(i, 1, sem) * w, py = y + hash2(i, 2, sem) * h, r = 0.5 + hash2(i, 3, sem) * 1.1;
    if (ev.some(([ax, ay, aw, ah]) => px > ax && px < ax + aw && py > ay && py < ay + ah)) continue; estrela(c, px, py, r, r * 0.34, 4);
  }
}
function filete(c, x, y, w) { const m = x + w / 2; lin(c, x, y, m - 3.0, y, 0.16); lin(c, m + 3.0, y, x + w, y, 0.16); poli(c, [[m - 1.5, y], [m, y - 0.9], [m + 1.5, y], [m, y + 0.9]], { f: '#000' }); }
function carta(pg, n) {
  const c = pg.ctx; rrect(c, 5.5, 5.5, W - 11, H - 11, 2.2, { s: '#000', lw: 0.55 }); rrect(c, 6.8, 6.8, W - 13.6, H - 13.6, 1.5, { s: '#000', lw: 0.16 });
  [[8.9, 8.9], [W - 8.9, 8.9], [8.9, H - 8.9], [W - 8.9, H - 8.9]].forEach(([x, y]) => estrela(c, x, y, 1.35, 0.46, 4));
  if (n != null) {
    const r = n === 0 ? '0' : romano(n); poli(c, [[CX - 6.4, 11.4], [CX, 8.0], [CX + 6.4, 11.4], [CX, 14.8]], { f: '#fff', s: '#000', lw: 0.3 });
    T(c, r, CX, 11.4 + capH(c, { f: CIN, w: 700, t: 3.2 }) / 2, { f: CIN, w: 700, t: 3.2, a: 'c' }); lin(c, 13.4, 11.4, CX - 8, 11.4, 0.16); lin(c, CX + 8, 11.4, W - 13.4, 11.4, 0.16);
  }
}
function janela(pg, id, x, y, w, h, o = {}) {
  const c = pg.ctx; gravura(pg, id, x, y, w, h, { ...MEIO, mask: 'arco', ...o });
  caminhoMM(c, 'arco', x, y, w, h); c.lineWidth = 0.3; c.strokeStyle = '#000'; c.stroke(); caminhoMM(c, 'arco', x - 1.1, y - 1.1, w + 2.2, h + 1.1); c.lineWidth = 0.55; c.stroke();
}
function medalhao(pg, id, cx, cy, r, o = {}) { const c = pg.ctx; gravura(pg, id, cx - r, cy - r, 2 * r, 2 * r, { ...MEIO, mask: 'circ', ...o }); circ(c, cx, cy, r, { s: '#000', lw: 0.3 }); circ(c, cx, cy, r + 1.1, { s: '#000', lw: 0.55 }); }
// metade mais larga do desenho real (com as caudas), em mm, para texto centrado
function sobra(c, s, o) { c.save(); c.font = `${o.w || 400} ${o.t * 10}px "${o.f}"`; c.letterSpacing = ((o.sp || 0) * o.t * 10) + 'px'; c.textAlign = 'center'; const m = c.measureText(s); c.restore(); return Math.max(m.actualBoundingBoxLeft, m.actualBoundingBoxRight) / 10; }
function titulo(c, s, y, o = {}) { const oo = { f: CIND, w: 700, sp: 0.03, ...o }, w = o.w_ || CW, t0 = Math.min(10 * w / larg(c, s, { ...oo, t: 10 }), o.tmax || 5.4), cauda = sobra(c, s, { ...oo, t: t0 }), t = cauda > w / 2 + 1.2 ? t0 * (w / 2 + 1.2) / cauda : t0; T(c, s, o.cx ?? CX, y, { ...oo, t, a: 'c' }); return t; }
function bloco(c, ls, y, o = {}) { const w = o.w_ || CW, oo = { f: CIND, w: 700, sp: 0.03, ...o }, t = Math.min(o.tmax || 5.4, ...ls.map((q) => 10 * w / larg(c, q, { ...oo, t: 10 }))); ls.forEach((q, i) => T(c, q, o.cx ?? CX, y + i * t * 1.3, { ...oo, t, a: 'c' })); return t; }
function rodape(pg, id, y = 95.6, t = 1.55) { const c = pg.ctx; P(c, credito(id), MI, y, CW, { f: OLD, i: true, t, a: 'c', ent: 1.2 }); }
function verso(c, s, y, o = {}) { return P(c, s, MI, y, CW, { f: OLD, i: true, t: 3.1, a: 'c', ent: 1.26, ...o }); }

// ---------- páginas -----------------------------------------------------------------------------------------------
function capa(ed, pg) {
  const c = pg.ctx, g = ed.g; carta(pg, null);
  T(c, COLETIVO.toUpperCase(), CX, 13.6, { f: CIN, w: 700, t: 2.4, a: 'c', sp: 0.3 });
  const aw = 39, ah = 46, ax = CX - aw / 2, ay = 18.6; recorta(c, 7.4, 17.0, W - 14.8, 56, () => raios(c, CX, ay + aw / 2 + 2, 8, 70, 48, 0.2));
  estrelas(c, 9, 16.6, W - 18, 56, 16, ed.semente, [[ax - 3, ay - 3, aw + 6, ah + 6]]);
  janela(pg, g.capa, ax, ay, aw, ah, { foco: [0.5, 0.42], lpi: 56, ganho: 0.82 });
  filete(c, 13, 71.8, W - 26);
  { const t1 = titulo(RASC, T1, 79.8, { tmax: 8 }), t2 = titulo(RASC, T2, 87.6, { tmax: 8 }), oa = (t) => ({ f: CIND, w: 700, sp: 0.03, t, a: 'c' }), base = 7.8 - capH(c, oa(t2)), mais = vao(c, { s: T1, o: oa(t1) }, { s: T2, o: oa(t2) }, base, 0.3) - base; titulo(c, T1, 79.8 - mais / 2, { tmax: 8 }); titulo(c, T2, 87.6 + mais / 2, { tmax: 8 }); }
  T(c, LUGAR.toUpperCase() + ' · ' + ANO_R, CX, 92.6, { f: CIN, t: 1.3, a: 'c', sp: 0.12 }); rodape(pg, g.capa, 96.2, 1.35);
}

function p2(ed, pg) {
  const c = pg.ctx, g = ed.g; carta(pg, 1);
  const aw = 32, ah = 40, ax = CX - aw / 2, ay = 18; recorta(c, 7.4, 16, W - 14.8, 44, () => raios(c, CX, ay + aw / 2, 6, 50, 36, 0.18)); estrelas(c, 9, 17, W - 18, 42, 12, ed.semente + 2, [[ax - 3, ay - 3, aw + 6, ah + 6]]);
  janela(pg, g.p2, ax, ay, aw, ah, { foco: [0.5, 0.4], lpi: 56, ganho: 0.86 });
  titulo(c, 'A ENCRUZILHADA', 66.2, { tmax: 5.2 }); filete(c, 14, 69.4, W - 28);
  prancha(ed, pg, { fonts: { corpo: OLD, corpoW: 400, corpoI: true, mono: CIN, sel: CIN, selW: 700, entre: 1.22 },
    num: (c_, x, y, n) => { circ(c_, x + 1.05, y + 1.05, 1.05, { s: '#000', lw: 0.2 }); T(c_, String(n), x + 1.05, y + 1.05 + capH(c_, { f: CIN, w: 700, t: 1.3 }) / 2, { f: CIN, w: 700, t: 1.3, a: 'c' }); } },
    { x: MI, y: 71.0, w: CW, h: 93.6 - 71.0 }, { manchete: false, tEst: 2.5, minBaixo: 0 });
  rodape(pg, g.p2, 96.0);
}

function p3(ed, pg) {
  const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota]; carta(pg, 2);
  const aw = 24, ah = 27, ax = CX - aw / 2, ay = 17.0; recorta(c, 7.4, 16, W - 14.8, 33, () => raios(c, CX, ay + aw / 2, 5, 44, 32, 0.16));
  janela(pg, g.p3, ax, ay, aw, ah, { foco: [0.52, 0.5], lpi: 56, ganho: 0.86 });
  const tl = nt.titulo.split(': '); let y = 51.6; tl.forEach((l) => { const t = titulo(c, l.toUpperCase(), y, { tmax: 4.4 }); y += t * 1.25 + 0.8; }); filete(c, 14, y - 2.0, W - 28);
  const y0 = y + 2.6, fonte = 'Fonte: ' + nt.fonte, hf = altP(c, fonte, CW, { f: OLD, i: true, t: 1.5, ent: 1.2 }), yf = 94.6 - hf;
  const t = ajusta(c, nt.texto, CW, yf - 1.4 - y0, { f: OLD, ent: 1.22, t: 2.8 }, 2.2); P(c, nt.texto, MI, y0, CW, { f: OLD, t, ent: 1.22 });
  P(c, fonte, MI, yf, CW, { f: OLD, i: true, t: 1.5, ent: 1.2 }); rodape(pg, g.p3, 96.9, 1.35);
}

function p4(ed, pg) {
  const c = pg.ctx, g = ed.g; carta(pg, 3);
  const aw = 26, ah = 33, ax = CX - aw / 2, ay = 17.0; recorta(c, 7.4, 16, W - 14.8, 36, () => raios(c, CX, ay + aw / 2, 6, 50, 40, 0.18)); estrelas(c, 9, 16.6, W - 18, 33, 9, ed.semente + 4, [[ax - 3, ay - 3, aw + 6, ah + 6]]);
  janela(pg, g.p4, ax, ay, aw, ah, { foco: [0.5, 0.35], lpi: 56, ganho: 0.88 });
  const ls = linhasV(ed.p4.destaque).map((l) => l.toUpperCase()), tb = bloco(c, ls, 59.0, { w: 900, tmax: 5.4 }), yb = 59.0 + (ls.length - 1) * tb * 1.3;
  filete(c, 14, yb + 2.6, W - 28); const top = yb + 5.2, bot = 93.8;
  let ids = ed.p4.v.slice(), tt = 2.9; const alt = (t) => ids.reduce((u, id) => u + altP(c, textoV(id), CW, { f: OLD, i: true, t, ent: 1.26 }) + 1.4, 0);
  for (;;) { while (tt > 2.3 && top + alt(tt) > bot) tt -= 0.1; if (top + alt(tt) <= bot || ids.length <= 2) break; ids.pop(); tt = 2.9; }
  let yy = top; ids.forEach((id) => { yy = verso(c, textoV(id), yy + 2.0, { t: tt }) + 0.8; });
  rodape(pg, g.p4, 96.9, 1.35);
}

function citacao(c, a, y, o) {
  const r = REF(a), q = '“' + r.q + '”'; let yy = P(c, q, MI, y, CW, { f: OLD, i: true, t: o.t, a: 'c', ent: 1.2 });
  T(c, a, CX, yy + 0.3, { f: CIN, w: 700, t: 1.75, a: 'c', sp: 0.16 }); T(c, fonteRef(r), CX, yy + 2.9, { f: OLD, i: true, t: 1.55, a: 'c' }); return yy + 2.9;
}
function p5(ed, pg) {
  const c = pg.ctx, g = ed.g; carta(pg, 4);
  medalhao(pg, g.p5, 17.4, 25.4, 7.4, { inv: true, lpi: 60, ganho: 0.9, foco: [0.5, 0.45] }); recorta(c, 7.4, 16, W - 14.8, 20, () => raios(c, 17.4, 25.4, 9.6, 13.4, 36, 0.14));
  bloco(c, ['BUSQUE AS', 'REFERÊNCIAS'], 23.2, { w_: 36.0, cx: 46.8, tmax: 4.6 });
  filete(c, 13, 33.4, W - 26);
  const of = { f: OLD, i: true, t: 2.55, ent: 1.2 }, hq = (a) => altP(c, '“' + REF(a).q + '”', CW, of) + 7.8;
  let k = ed.p5.cit.length; const y0 = 38.6, fim = 92.4, nomes = (k) => [...ed.p5.cit.slice(k), ...ed.p5.cred].join(' · ');
  const alt = (k) => ed.p5.cit.slice(0, k).reduce((u, a) => u + hq(a), 0) + (nomes(k) ? altP(c, 'Também: ' + nomes(k), CW, { f: OLD, i: true, t: 1.7, ent: 1.2 }) + 2.4 : 0);
  while (k > 1 && y0 + alt(k) > fim) k--;
  let y = y0; ed.p5.cit.slice(0, k).forEach((a, i) => { const r = citacao(c, a, y + 1.4, { t: 2.55 }); if (i < k - 1) estrela(c, CX, r + 2.0, 0.8, 0.28, 4); y = r + 3.4; });
  const nm = nomes(k); if (nm) { P(c, 'Também: ' + nm, MI, y + 1.0, CW, { f: OLD, i: true, t: 1.7, a: 'c', ent: 1.2 }); }
  rodape(pg, g.p5, 96.6, 1.3);
}

function p6(ed, pg) {
  const c = pg.ctx, g = ed.g; carta(pg, 5);
  medalhao(pg, g.p6, 17.4, 25.4, 7.4, { inv: true, lpi: 58, ganho: 0.86 }); recorta(c, 7.4, 16, W - 14.8, 20, () => raios(c, 17.4, 25.4, 9.6, 13.4, 36, 0.14));
  bloco(c, ['AS ' + (NUM_EXT[FAIXAS.length] || FAIXAS.length), 'CARTAS ' + DO_TIPO], 23.2, { w_: 36.0, cx: 46.8, tmax: 4.6 });
  filete(c, 13, 33.4, W - 26);
  const nc = FAIXAS.length > 6 ? 4 : 3, cw_ = nc === 3 ? 17.8 : (CW - 3 * 1.2) / 4, gp = (CW - nc * cw_) / (nc - 1), chh = 16.4;
  FAIXAS.forEach((f, i) => {
    const x = MI + (i % nc) * (cw_ + gp), y = 36.4 + Math.floor(i / nc) * (chh + 1.6); rrect(c, x, y, cw_, chh, 1.1, { s: '#000', lw: 0.3 }); rrect(c, x + 0.6, y + 0.6, cw_ - 1.2, chh - 1.2, 0.8, { s: '#000', lw: 0.1 });
    T(c, f.r, x + cw_ / 2, y + 4.6, { f: CIN, w: 700, t: 3.0, a: 'c' }); estrela(c, x + cw_ / 2, y + 6.6, 0.8, 0.28, 4);
    const nm = f.t === 'NAC' ? 'NAC' : f.t, ot = { f: CIN, w: 700, t: 1.45, a: 'c', ent: 1.15 }, tt = Math.min(1.7, 1.7 * (cw_ - 2.0) / Math.max(...nm.split(' ').map((q) => larg(c, q, { ...ot, t: 1.7 }))));
    P(c, nm, x + 1.0, y + 9.6, cw_ - 2.0, { ...ot, t: tt }); { const inf = f.bpm ? f.bpm + ' bpm' : f.tipo === 'instrumental' ? 'instrumental' : (f.info || ''), oi = { f: OLD, i: true, t: 1.5 }; T(c, inf, x + cw_ / 2, y + chh - 1.3, { ...oi, t: Math.min(1.5, 1.5 * (cw_ - 1.4) / Math.max(1, larg(c, inf, oi))), a: 'c' }); }
  });
  const q = 15.4, gq = (CW - 3 * q) / 2, yq = 72.0; CANAIS.forEach((cn, i) => {
    const x = MI + i * (q + gq); qr(pg, cn.url, x, yq, q, { qz: 1.4 });
    T(c, cn.verbo, x + q / 2, yq + q + 3.4, { f: CIN, w: 700, t: 1.6, a: 'c', sp: 0.12 }); T(c, cn.nome, x + q / 2, yq + q + 6.0, { f: OLD, i: true, t: 2.0, a: 'c' });
  });
  rodape(pg, g.p6, 96.8, 1.3);
}

function p7(ed, pg) {
  const c = pg.ctx; carta(pg, 6);
  titulo(c, 'OITO CAMINHOS E A PORTA', 21.6, { tmax: 4.8 }); filete(c, 13, 24.4, W - 26);
  const qs = qrsJogos(ed.versao), q = 16.2, gx = (CW - 3 * q) / 2, y0 = 27.2, dy = 22.9;
  const rot = qs.map((j, i) => (i < 8 ? romano(i + 1) + ' · ' + j.nome : 'A Porta · Entrada')), cw1 = q + gx - 0.8, tl = Math.min(2.0, ...rot.map((q1) => 10 * cw1 / larg(c, q1, { f: OLD, i: true, t: 10 })));
  qs.forEach((j, i) => {
    const x = MI + (i % 3) * (q + gx), y = y0 + Math.floor(i / 3) * dy; qr(pg, j.url, x, y, q, { qz: 1.6 }); if (i === 8) marcaEntrada(c, x, y, q, 1.7);
    T(c, rot[i], x + q / 2, y + q + 1.6 + 2.3, { f: OLD, i: true, t: tl, a: 'c' });
  });
}

function leque(c, cx, y, n, s) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.22; c.save(); c.translate(cx + (i - (n - 1) / 2) * s * 0.42, y + s * 0.9); c.rotate(a); rrect(c, -s * 0.45, -s * 0.9, s * 0.9, s * 1.3, 0.5, { f: '#fff', s: '#000', lw: 0.28 }); estrela(c, 0, -s * 0.3, s * 0.2, s * 0.07, 4); c.restore(); } }
function p8(ed, pg) {
  const c = pg.ctx, g = ed.g, p = ed.p8; carta(pg, 7);
  // FAÇA SEU CARTAZ no alto: a gravura vira janela em arco dentro da carta, ao lado do QR
  blocoCartaz(pg, { tit: { f: CIN, w: 700, caps: true, tmax: 4.6 }, corpo: { f: OLD, i: true, w: 400 }, mono: CIN, cap: { f: OLD, i: true, w: 400 }, pad: 1.5, lado: 14.8, qz: 1.2, imgW: 11.5, minTexto: 18.5, legenda: credito(g.p8),
    quadro: (c_, x_, y_, w_, h_) => { rrect(c_, x_, y_, w_, h_, 1.6, { s: '#000', lw: 0.4 }); },
    imagem: (x_, y_, w_, h_) => janela(pg, g.p8, x_ + 1.1, y_ + 1.1, w_ - 2.2, h_ - 1.7, { foco: [0.5, 0.4], lpi: 58, ganho: 0.86 }) }, ed, MI, 16.4, CW, 26.4);
  titulo(c, 'AS SUBSCRIÇÕES', 49.6, { tmax: 4.8 }); filete(c, 13, 52.2, W - 26);
  Tfit(c, PIX.banner + ' · ' + PIX.arroba, CX, 56.0, CW, { f: CIN, w: 700, a: 'c', sp: 0.04, tmax: 1.35 });
  const c3 = CW / 3, y0 = 71.0;
  [1, 2, 5].forEach((v, i) => {
    const x0 = MI + i * c3, cx = x0 + c3 / 2, cy = 63.6;
    T(c, 'R$ ' + v, cx, y0, { f: CIN, w: 900, t: 5.0, a: 'c' }); Tfit(c, p.pix[i], cx, y0 + 4.3, c3 - 2.0, { f: OLD, i: true, a: 'c', tmax: 2.7 });
    if (i === 0) { c.save(); c.translate(cx, cy); rrect(c, -2.2, -3.2, 4.4, 6.4, 0.5, { f: '#fff', s: '#000', lw: 0.3 }); estrela(c, 0, 0, 1.1, 0.38, 4); c.restore(); }
    else if (i === 1) leque(c, cx + 0.8, cy - 3.2, 3, 5.4);
    else { for (let k = 3; k >= 0; k--) { c.save(); c.translate(cx + k * 0.7, cy - k * 0.7); rrect(c, -2.2, -3.2, 4.4, 6.4, 0.5, { f: '#fff', s: '#000', lw: 0.3 }); c.restore(); } estrela(c, cx, cy, 1.1, 0.38, 4); }
    if (i < 2) lin(c, x0 + c3, 58.6, x0 + c3, y0 + 5.2, 0.12, [0.4, 0.8]);
  });
  T(c, 'CHAVE PIX · ' + PIX.tipo, CX, 81.4, { f: CIN, w: 700, t: 1.7, a: 'c', sp: 0.14 }); T(c, PIX.chave, CX, 86.6, { f: CIND, w: 700, t: 4.6, a: 'c' });
  P(c, SEM_PRESSAO(p.fim), MI, 91.0, CW, { f: OLD, i: true, t: 2.1, a: 'c', eq: true, ent: 1.2 });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, ids = ed.g.poster; rrect(c, 7, 7, 283, 196, 3, { s: '#000', lw: 0.9 }); rrect(c, 8.8, 8.8, 279.4, 192.4, 2.2, { s: '#000', lw: 0.25 });
  [[12, 12], [285, 12], [12, 198], [285, 198]].forEach(([x, y]) => estrela(c, x, y, 2.1, 0.7, 4));
  const o = { f: CIND, w: 900, sp: 0.04 }, tw = 218, t = 10 * tw / larg(c, POSTER.titulo, { ...o, t: 10 }), cap = capH(c, { ...o, t }); T(c, POSTER.titulo, 16, 15 + cap, { ...o, t });
  T(c, POSTER.vida, 16, 15 + cap + 9.6, { f: CIN, w: 700, t: 4.0, sp: 0.2 }); filete(c, 16, 15 + cap + 14.2, 218);
  // selo
  const sx = 262, sy = 33, sr = 19; circ(c, sx, sy, sr, { s: '#000', lw: 0.8 }); circ(c, sx, sy, sr - 1.4, { s: '#000', lw: 0.25 }); circ(c, sx, sy, sr - 8.4, { s: '#000', lw: 0.25 });
  const ot = { f: CIN, w: 700, sp: 0.12 }, st = TITULO, sb = COLETIVO.toUpperCase() + ' · ' + ANO_R, rt = sr - 5.4, rb = sr - 3.8, tt = Math.min(arcoAjusta(c, st, rt, 2.7, { ...ot, t: 3.0 }), arcoAjusta(c, sb, rb, 2.5, { ...ot, t: 3.0 }));
  arcoTexto(c, st, sx, sy, rt, -PI / 2, { ...ot, t: tt }); arcoTexto(c, sb, sx, sy, rb, PI / 2, { ...ot, t: tt, cima: false }); T(c, SIGLA, sx, sy + capH(c, { f: CIND, w: 900, t: 8 }) / 2, { f: CIND, w: 900, t: 8, a: 'c' });
  estrela(c, sx - (sr - 4.9), sy + 0.1, 1.4, 0.5, 4); estrela(c, sx + (sr - 4.9), sy + 0.1, 1.4, 0.5, 4);
  // as quatro cartas
  const y0 = 56, ch = 142, cw = 64, gp = (270 - 4 * cw) / 3, x0 = 13.5;
  ids.forEach((id, i) => {
    const x = x0 + i * (cw + gp); rrect(c, x, y0, cw, ch, 2.6, { s: '#000', lw: 0.7 }); rrect(c, x + 1.3, y0 + 1.3, cw - 2.6, ch - 2.6, 1.8, { s: '#000', lw: 0.2 });
    [[x + 3.6, y0 + 3.6], [x + cw - 3.6, y0 + 3.6], [x + 3.6, y0 + ch - 3.6], [x + cw - 3.6, y0 + ch - 3.6]].forEach(([a, b]) => estrela(c, a, b, 1.3, 0.45, 4));
    poli(c, [[x + cw / 2 - 7, y0 + 6.2], [x + cw / 2, y0 + 2.2], [x + cw / 2 + 7, y0 + 6.2], [x + cw / 2, y0 + 10.2]], { f: '#fff', s: '#000', lw: 0.35 }); T(c, romano(i + 1), x + cw / 2, y0 + 6.2 + capH(c, { f: CIN, w: 700, t: 3.8 }) / 2, { f: CIN, w: 700, t: 3.8, a: 'c' });
    const aw = 48, ah = 80, ax = x + (cw - aw) / 2, ay = y0 + 14; recorta(c, x + 2, y0 + 12, cw - 4, 90, () => raios(c, x + cw / 2, ay + aw / 2, 6, 70, 44, 0.2)); estrelas(c, x + 3, y0 + 12, cw - 6, 88, 9, ed.semente + i, [[ax - 3, ay - 3, aw + 6, ah + 6]]);
    janela(pg, id, ax, ay, aw, ah, { lpi: 40, ganho: id.startsWith('trouvelot') ? 0.7 : 0.8, foco: id === 'trouvelot-eclipse' ? [0.5, 0.5] : undefined });
    filete(c, x + 6, y0 + 101.4, cw - 12);
    const fr = POSTER.ordem[i], wi = cw - 12; let tf = 5.4, ls; for (; tf > 3.2; tf -= 0.1) { ls = quebra(c, fr, wi, { f: CIND, w: 700, t: tf, sp: 0.02 }); if (ls.length <= 3) break; }
    const hl = ls.length * tf * 1.34; let yt = y0 + 104.2 + (28 - hl) / 2 + tf * 0.85; ls.forEach((l) => { T(c, l, x + cw / 2, yt, { f: CIND, w: 700, t: tf, a: 'c', sp: 0.02 }); yt += tf * 1.34; });
    P(c, credito(id), x + 5, y0 + ch - 5.8, cw - 10, { f: OLD, i: true, t: 1.75, a: 'c', ent: 1.2 });
  });
  return pg;
}

export default {
  id: 'arcanos', nome: 'Arcanos',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
