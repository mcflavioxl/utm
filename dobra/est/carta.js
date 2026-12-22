// V27 · CARTA — o zine é uma carta pelo correio: faixa de via aérea, selos com picote, carimbos postais com ondas de cancelamento e lacre de cera.
// A capa é o envelope; o pôster é a carta aberta, dobrada em três, com o selo no canto e as frases do EP como linhas manuscritas.
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, ret, lin, circ, poli, gravura, credito, PAG, vao } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, ANO_R, SIGLA, T1_T, T2_T, TITULO_T, FAIXAS, LACRE } from '../dados/fixos.js';

const FC = 'IM Fell French Canon', FE = 'IM Fell English', FS = 'IM Fell English SC', RB = 'Reenie Beanie', NAR = 'Archivo Narrow', W = PAG.W, H = PAG.H, MI = 9.0, CW = W - 2 * MI;
const PIC = { trat: 'pontos', lpi: 60, ang: 15, ganho: 1.25 };
const PI = Math.PI, TAU = PI * 2;

function onda(c, x1, x2, y, amp = 0.55, per = 3.6, lw = 0.22) { c.beginPath(); for (let i = 0; i <= 60; i++) { const x = x1 + (x2 - x1) * i / 60, yy = y + amp * Math.sin(TAU * (x - x1) / per); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); }
function listras(c, x, y, w, h, esp = 2.2) {                         // faixa de via aérea: traços oblíquos entre dois filetes
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let k = -h; k < w + h; k += esp) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.lineTo(x + k + h + esp * 0.5, y); c.lineTo(x + k + esp * 0.5, y + h); c.closePath(); c.fillStyle = '#000'; c.fill(); } c.restore(); lin(c, x, y, x + w, y, 0.3); lin(c, x, y + h, x + w, y + h, 0.3);
}
function picote(c, x, y, w, h, r = 0.62, p = 2.1) {                   // furinhos de selo nas quatro bordas
  const nx = Math.max(2, Math.round(w / p)), ny = Math.max(2, Math.round(h / p)), o = { f: '#fff', s: '#000', lw: 0.16 }; ret(c, x, y, w, h, { s: '#000', lw: 0.3 }); for (let i = 0; i <= nx; i++) { circ(c, x + w * i / nx, y, r, o); circ(c, x + w * i / nx, y + h, r, o); } for (let j = 1; j < ny; j++) { circ(c, x, y + h * j / ny, r, o); circ(c, x + w, y + h * j / ny, r, o); }
}
function arco(c, txt, cx, cy, R, a0, a1, t, f, baixo) {
  const n = txt.length; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; c.save(); c.translate(cx + R * Math.cos(a), cy + R * Math.sin(a)); c.rotate(a + (baixo ? -PI / 2 : PI / 2)); T(c, txt[i], 0, 0, { f, t, a: 'c' }); c.restore(); }
}
function postal(c, cx, cy, R, topo, base, centro, lw = 0.24) {          // carimbo postal circular
  circ(c, cx, cy, R, { s: '#000', lw: lw * 1.4 }); circ(c, cx, cy, R * 0.66, { s: '#000', lw }); const t = R * 0.2; arco(c, topo, cx, cy, R * 0.78, -PI * 0.93, -PI * 0.07, t, FS, false); if (base) arco(c, base, cx, cy, R * 0.78 + t * 0.7, PI * 0.8, PI * 0.2, t, FS, true);
  T(c, centro, cx, cy + capH(c, { f: FC, t: R * 0.44 }) / 2, { f: FC, t: R * 0.44, a: 'c' });
}
function lacre(c, cx, cy, R, letra) {                                 // lacre de cera: contorno irregular preto e letra em negativo
  c.beginPath(); for (let i = 0; i <= 64; i++) { const a = TAU * i / 64, rr = R * (0.88 + 0.1 * Math.sin(a * 7 + 1) + 0.04 * Math.sin(a * 13)); i ? c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) : c.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } c.closePath(); c.fillStyle = '#000'; c.fill();
  circ(c, cx, cy, R * 0.62, { s: '#fff', lw: R * 0.06 }); T(c, letra, cx, cy + capH(c, { f: FC, t: R * 0.95 }) / 2, { f: FC, t: R * 0.95, a: 'c', c: '#fff' });
}

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: FC, w: 400 }, cx: (s) => s, hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0,
  fonts: { corpo: FE, corpoW: 400, mono: FE, sel: FS, selW: 400, entre: 1.3 },
  nomes: { p2: 'primeiras linhas', p2t: 'Primeiras linhas', p3: 'pós-escrito', p4: 'no meio da carta', p5: 'leituras', p6: 'a lista', p6t: ['A lista', 'de faixas'], p7: 'jogos', p7t: 'Oito jogos + entrada', p8: 'assinatura', p8t: 'Com um abraço' },
  cab(pg, n, nome) {
    const c = pg.ctx; listras(c, MI, 6.6, CW, 2.0, 1.9); T(c, nome, MI, 15.6, { f: FC, t: 4.4 }); postal(c, W - MI - 4.6, 14.4, 4.6, 'HELL DE JANEIRO', ANO_R, n + '/8'); onda(c, W - MI - 9.2, W - MI - 4, 14.4, 0.0, 1, 0.1); onda(c, MI, MI + larg(c, nome, { f: FC, t: 4.4 }), 17.4, 0.3, 3.2, 0.24); return 21.8;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: FC, w: 400 }, ww = o.w_ || CW, t = Math.min((o.tmax || 10) * 1.1, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { onda(c, MI, W - MI, y, 0.38, 3.0, 0.22); },
  num(c, x, y, n, s = 2.5) { circ(c, x + s / 2, y + s / 2, s / 2, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: FC, t: s * 0.74 }) / 2, { f: FC, t: s * 0.74, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...PIC, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.5 }); circ(c, x + w / 2, y + h / 2, w / 2 + 0.8, { s: '#000', lw: 0.14, dash: [0.4, 0.5] }); return; }
    gravura(pg, id, x, y, w, h, { ...PIC, ...o }); ret(c, x + 0.9, y + 0.9, w - 1.8, h - 1.8, { s: '#000', lw: 0.3 }); picote(c, x, y, w, h); if (w > 24) { ret(c, x, y, w, h, { s: '#fff', lw: 0.01 }); }
  },
  peCartaz: 0.5, padCartaz: 2.2, ladoCartaz: 14.4,   // a moldura de correio aéreo come 1,3 mm de cada lado
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); ret(c, x + 1.3, y + 1.3, w - 2.6, h - 2.6, { s: '#000', lw: 0.16 }); c.save(); c.beginPath(); c.rect(x, y, w, h); c.rect(x + 1.3, y + 1.3, w - 2.6, h - 2.6); c.clip('evenodd'); for (let k = -h; k < w + h; k += 1.7) lin(c, x + k, y + h, x + k + h, y, 0.3); c.restore(); },
  tempo6(c, x, y, w, h, f, i) { const L = w * (DUR[i] || MAIOR * 0.3) / MAIOR; [0.24, 0.5, 0.76].forEach((q, k) => { if (DUR[i] || k === 1) onda(c, x, x + L, y + h * q, 0.24, 2.4, 0.18); }); },
  legTempo: 'a onda do carimbo tem o tamanho da faixa',
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const xx = x + i * cw + 0.2; ret(c, xx, y, cw - 0.4, h, i < n ? { f: '#000' } : { s: '#000', lw: 0.18 }); circ(c, xx + (cw - 0.4) / 2, y, 0.32, { f: '#fff' }); circ(c, xx + (cw - 0.4) / 2, y + h, 0.32, { f: '#fff' }); } },
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { f: '#000' }); ret(c, x + 0.9, y + 0.9, w - 1.8, h - 1.8, { s: '#fff', lw: 0.16 }); T(c, 'VALE POSTAL · CHAVE PIX · CELULAR', x + w / 2, y + 3.9, { f: FS, t: 1.55, a: 'c', c: '#fff', sp: 0.1 });
    T(c, PIX.chave, x + w / 2, y + 8.9, { f: FC, t: 5.0, a: 'c', c: '#fff' }); P(c, fim, x + 1.8, y + 11.3, w - 3.6, { f: FE, w: 400, t: 1.75, a: 'c', eq: true, ent: 1.12, c: '#fff', ct: { w: 0.07, c: '#fff' } });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: FE, t: 1 })); onda(c, MI + 14, W - MI - 14, 95.4, 0.3, 2.6, 0.18); T(c, s, W / 2, 99.2, { f: FE, t, a: 'c' }); },
  faixa() { },
};
const K = paginas(S);

function capa(ed, pg) {                                              // frente do envelope
  const c = pg.ctx, g = ed.g; listras(c, 6.0, 6.0, W - 12, 3.6, 2.4); listras(c, 6.0, H - 9.6, W - 12, 3.6, 2.4); ret(c, 6.0, 6.0, W - 12, H - 12, { s: '#000', lw: 0.3 });
  T(c, 'POR AVIÃO · PAR AVION', W / 2, 14.2, { f: FS, t: 1.9, a: 'c', sp: 0.14 }); T(c, 'REMETENTE', MI, 20.4, { f: FS, t: 1.4, sp: 0.12 }); T(c, 'FLVXL · ' + COLETIVO.toUpperCase(), MI, 23.4, { f: FE, t: 1.9 }); T(c, LUGAR, MI, 26.2, { f: FE, t: 1.9 });
  const sx = W - MI - 24, sy = 17.0, sw = 24, sh = 30; gravura(pg, g.capa, sx, sy, sw, sh, { ...PIC, foco: [0.5, 0.5] }); ret(c, sx + 0.9, sy + 0.9, sw - 1.8, sh - 1.8, { s: '#000', lw: 0.3 }); picote(c, sx, sy, sw, sh); postal(c, sx - 1.2, sy + sh - 2.6, 6.6, 'HELL DE JANEIRO', ANO_R, SIGLA); for (let k = 0; k < 4; k++) onda(c, sx - 8, sx + sw - 2, sy + sh - 5.4 + k * 1.9, 0.45, 3.0, 0.24);
  const fx = MI, fy = 33.4, fw = 24.6, fh = 15.4; ret(c, fx, fy, fw, fh, { s: '#000', lw: 0.4 }); ret(c, fx + 0.9, fy + 0.9, fw - 1.8, fh - 1.8, { s: '#000', lw: 0.14 }); T(c, 'CONTÉM', fx + fw / 2, fy + 4.4, { f: FS, t: 1.6, a: 'c', sp: 0.16 }); T(c, FAIXAS.length + ' faixas', fx + fw / 2, fy + 10.2, { f: RB, t: 6.4, a: 'c' }); T(c, 'RAP DE ADULTO', fx + fw / 2, fy + 13.4, { f: FS, t: 1.25, a: 'c', sp: 0.1 });
  const o = { f: FC, w: 400 }, t = Math.min(10 * (CW + 1) / Math.max(larg(c, T1_T, { ...o, t: 10 }), larg(c, T2_T, { ...o, t: 10 })), Math.max(T1_T.length, T2_T.length) < 7 ? 16 : 11.4); const oc = { ...o, t, a: 'c' }, cpC = capH(c, oc), dyC = cpC + vao(c, { s: T1_T, o: oc }, { s: T2_T, o: oc }, t * 0.92 - cpC, 0.3), sobeC = (dyC - t * 0.92) / 2; T(c, T1_T, W / 2, 62.4 - sobeC, oc); T(c, T2_T, W / 2, 62.4 - sobeC + dyC, oc);
  T(c, 'PARA', MI, 86.6, { f: FS, t: 1.5, sp: 0.12 }); T(c, 'você, que ouve', MI + 7.4, 86.8, { f: RB, t: 5.0 }); lin(c, MI + 7.0, 87.8, W - MI, 87.8, 0.16);
  const cr = credito(g.capa); T(c, cr, W / 2, 93.0, { f: FE, t: Math.min(1.25, CW / larg(c, cr, { f: FE, t: 1 })), a: 'c' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: FC, w: 400 };
  ret(c, 30, 14, 237, 180, { f: '#fff', s: '#000', lw: 0.8 }); ret(c, 32, 16, 233, 176, { s: '#000', lw: 0.16 }); for (const y of [74, 134]) lin(c, 30, y, 267, y, 0.14, [1.2, 1.4]);
  T(c, TITULO_T, 42, 36, { ...o, t: 12.6 }); onda(c, 42, 200, 41.5, 0.5, 4.2, 0.3); T(c, (LUGAR + ' · ' + ANO_R).toUpperCase(), 42, 50, { f: FS, t: 3.4, sp: 0.1 });
  const sx = 212, sy = 22, sw = 45, sh = 56; gravura(pg, id, sx, sy, sw, sh, { ...PIC, foco: [0.5, 0.5] }); ret(c, sx + 1.3, sy + 1.3, sw - 2.6, sh - 2.6, { s: '#000', lw: 0.4 }); picote(c, sx, sy, sw, sh, 0.9, 3.0); T(c, credito(id), sx + sw, sy + sh + 4.2, { f: FE, t: 1.9, a: 'r' });
  postal(c, sx - 3, sy + sh - 10, 11, 'HELL DE JANEIRO', ANO_R, SIGLA, 0.34); for (let k = 0; k < 4; k++) onda(c, sx - 25, sx + sw - 6, sy + sh - 17 + k * 3.4, 0.8, 4.6, 0.34);
  POSTER.ordem.forEach((fr, i) => { const y = 66 + i * 17.5; let tf = 9.6; for (; tf > 4; tf -= 0.3) if (larg(c, fr, { f: RB, t: tf * 1.25 }) <= 150) break; T(c, fr, 46, y, { f: RB, t: tf * 1.25 }); onda(c, 46, 200, y + 2.4, 0.3, 5.2, 0.16); });
  const vy = 144, cw = 215 / Math.max(1, vs.length); T(c, 'P.S.', 42, vy + 1, { f: FC, t: 6 }); vs.forEach((v, i) => { P(c, textoV(v), 62 + i * cw * 0.9, vy + 1, cw * 0.9 - 6, { f: FE, w: 400, t: 5.1, i: true, ent: 1.2 }); });
  T(c, 'com um abraço,', 42, 176, { f: FE, t: 4.6, i: true }); T(c, 'FLVXL', 84, 180, { f: FC, t: 9, i: true }); T(c, COLETIVO.toUpperCase(), 42, 186, { f: FS, t: 2.6, sp: 0.1 }); lacre(c, 236, 172, 14, LACRE);
  return pg;
}

export default {
  id: 'carta', nome: 'Carta',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
