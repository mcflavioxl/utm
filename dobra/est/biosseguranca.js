// V20 · BIOSSEGURANÇA — o zine é uma amostra de laboratório de quebrada: moldura de fita de perigo, disco de número de amostra, tarjas, fita crepe e cópia de xerox.
// Páginas 2–8 saem do kit (est/kit.js); aqui ficam a pele, a capa e o pôster.
import { pagina, T, P, larg, capH, ret, lin, circ, poli, rrect, gravura, credito, PAG, PI, vao } from '../motor/base.js';
import { paginas, hachura, codigoBarras } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, FAIXAS, T1, T2, ANO_R } from '../dados/fixos.js';

const AN = 'Anton', NAR = 'Archivo Narrow', EL = 'Special Elite', W = PAG.W, H = PAG.H, MI = 8.6, CW = W - 2 * MI;
const XER = { trat: 'xerox', nivel: 0.5, suave: 0.08, sujeira: 0.24 };

function faixaPerigo(c, x, y, w, h, passo = 2.0) {                    // fita de perigo: diagonais pretas em moldura
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#000'; const d = w + h;
  for (let k = -h; k < w + h; k += passo) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + passo / 2, y + h); c.lineTo(x + k + passo / 2 + h, y); c.lineTo(x + k + h, y); c.closePath(); c.fill(); } void d;
  c.restore(); ret(c, x, y, w, h, { s: '#000', lw: 0.35 });
}
function fita(c, x, y, w, h, rot = -0.12) {                              // fita crepe colada na quina
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); ret(c, -w / 2, -h / 2, w, h, { f: '#fff', s: '#000', lw: 0.2, dash: [0.8, 0.5] });
  for (let k = 1; k < 4; k++) lin(c, -w / 2 + 0.6, -h / 2 + k * h / 4, w / 2 - 0.6, -h / 2 + k * h / 4, 0.08, [0.3, 0.9]); c.restore();
}
function disco(c, x, y, r, n) { circ(c, x, y, r, { f: '#fff', s: '#000', lw: 0.7 }); circ(c, x, y, r - 0.9, { s: '#000', lw: 0.18 }); T(c, String(n), x, y + capH(c, { f: AN, t: r * 1.15 }) / 2, { f: AN, t: r * 1.15, a: 'c' }); }
function moldura(pg, n) {
  const c = pg.ctx, b = 1.9; faixaPerigo(c, 5.4, 5.4, W - 10.8, b); faixaPerigo(c, 5.4, H - 5.4 - b, W - 10.8, b); faixaPerigo(c, 5.4, 5.4 + b, b, H - 10.8 - 2 * b); faixaPerigo(c, W - 5.4 - b, 5.4 + b, b, H - 10.8 - 2 * b);
  void n;
}
function pele() {
  const S = {
    MI, bot: 93.4, indNum: 4.8, wRef: 20.4, titF: { f: AN, w: 400 }, cx: (s) => s.toUpperCase(), hImg: { p2: 16, p3: 13, p4: 16 }, dyJogos: 21.0, qJogos: 15.2,
    fonts: { corpo: NAR, corpoW: 600, mono: EL, sel: NAR, selW: 700, entre: 1.27 },
    nomes: { p2: 'VERSOS', p2t: 'PRIMEIRA AMOSTRA', p3: 'NOTA', p4: 'REFRÃO', p5: 'REFERÊNCIAS', p6: 'FAIXAS', p6t: ['LISTA DE', 'FAIXAS'], p7: 'JOGOS', p7t: 'OITO JOGOS + ENTRADA', p8: 'ENTREGA', p8t: 'AMOSTRA ABERTA' },
    cab(pg, n, nome) {
      const c = pg.ctx; moldura(pg, n); ret(c, 17.4, 10.4, W - 17.4 - MI, 6.4, { f: '#000' });
      T(c, 'AMOSTRA ' + String(n).padStart(2, '0') + '/08', 20.4, 14.7, { f: AN, t: 4.1, c: '#fff', sp: 0.04 }); T(c, nome, W - MI - 1.4, 14.5, { f: EL, t: 1.9, a: 'r', c: '#fff' });
      disco(c, 12.6, 13.6, 4.5, n); return 24.6;
    },
    tit(c, s, ytop, o = {}) {
      const oo = { f: AN, w: 400, sp: 0.01 }, ww = o.w_ || CW, str = s.toUpperCase(), t = Math.min(o.tmax || 12, 10 * ww / larg(c, str, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
      T(c, str, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: str, o: { ...oo, t } };
    },
    regua(c, y) { lin(c, MI, y, W - MI, y, 0.9); lin(c, MI, y + 1.0, W - MI, y + 1.0, 0.16); },
    num(c, x, y, n, s = 2.5) { circ(c, x + s / 2, y + s / 2, s / 2, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: AN, t: s * 0.8 }) / 2, { f: AN, t: s * 0.8, a: 'c', c: '#fff' }); },
    janela(pg, id, x, y, w, h, o = {}) {
      const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...XER, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.5 }); return; }
      gravura(pg, id, x, y, w, h, { ...XER, ...o }); rrect(c, x, y, w, h, 0.3, { s: '#000', lw: 0.55 });
      if (w > 24) { fita(c, x - 1.6, y - 1.0, 7.5, 2.6, -0.5); fita(c, x + w - 6.0, y + h - 1.6, 7.5, 2.6, -0.45); }
    },
    quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.55 }); ret(c, x + 0.7, y + 0.7, w - 1.4, h - 1.4, { s: '#000', lw: 0.14 }); },
    barra(c, x, y, w, h, n) { for (let i = 0; i < 16; i++) { const cw = (w - 15 * 0.5) / 16, xx = x + i * (cw + 0.5); circ(c, xx + cw / 2, y + h / 2, h / 2 - 0.1, i < n ? { f: '#000' } : { s: '#000', lw: 0.22 }); } },
    chave(c, x, y, w, h, fim) {
      ret(c, x, y, w, h, { f: '#000' }); T(c, 'CHAVE PIX · CELULAR', x + w / 2, y + 3.2, { f: EL, t: 1.7, a: 'c', c: '#fff' });
      T(c, PIX.chave, x + w / 2, y + 8.5, { f: AN, t: 5.4, a: 'c', c: '#fff' }); P(c, fim, x + 1.5, y + 11.2, w - 3, { f: NAR, w: 700, t: 1.9, a: 'c', eq: true, ent: 1.2, c: '#fff' });
    },
    rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.5, 54 / larg(c, s, { f: EL, t: 1 })); T(c, s, W / 2, 96.0, { f: EL, t, a: 'c' }); },
    faixa(c, x, y, w, h, f) {                                                // tubos de ensaio: um por faixa, cheios até o andamento relativo
      const n = 12, g = w / n; for (let i = 0; i < n; i++) { const tx = x + i * g + g * 0.2, tw = g * 0.6; rrect(c, tx, y, tw, h, tw / 2.2, { s: '#000', lw: 0.2 }); if (f.bpm && i < Math.round(f.bpm / 10)) ret(c, tx + 0.15, y + h * 0.5, tw - 0.3, h * 0.45, { f: '#000' }); }
    },
  };
  return S;
}

function capa(ed, pg) {
  const c = pg.ctx, g = ed.g; moldura(pg, 1);
  ret(c, MI - 1.4, 10.0, W - 2 * MI + 2.8, 31.5, { f: '#000' });
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, MI + 0.4, 14.9, { f: EL, t: 1.9, c: '#fff' });
  const o = { f: AN, w: 400 }; let t = Math.min(11, 10 * (CW - 1) / larg(c, T1, { ...o, t: 10 })), cap = capH(c, { ...o, t }), vt = vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 2.6);
  while (vt > 2.6 && t > 7 && 2 * cap + vt > 21.5) { t -= 0.1; cap = capH(c, { ...o, t }); vt = vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 2.6); }   // título com cedilha: a placa preta não cresce, a letra cede
  T(c, T1, MI + 0.4, 17.8 + cap, { ...o, t, c: '#fff' });
  T(c, T2, MI + 0.4, 17.8 + 2 * cap + vt, { ...o, t, c: '#fff' });
  const yi = 45.4, hi = 34; gravura(pg, g.capa, MI, yi, CW, hi, { ...XER, foco: [0.5, 0.5] }); rrect(c, MI, yi, CW, hi, 0.3, { s: '#000', lw: 0.7 });
  fita(c, MI - 2.2, yi - 1.2, 9, 3, -0.5); fita(c, W - MI - 6.8, yi + hi - 1.6, 9, 3, -0.42);
  disco(c, W - MI - 6.6, yi + hi + 8.4, 5.6, 1); T(c, 'AMOSTRA 01/08', MI, yi + hi + 6.8, { f: AN, t: 5.2 }); T(c, 'CÓPIA DE XEROX', MI, yi + hi + 11.2, { f: EL, t: 1.9 });
  codigoBarras(c, MI, 91.0, 24, 3.6, 20); T(c, LUGAR.toUpperCase(), W - MI, 94.2, { f: EL, t: 1.3, a: 'r' }); T(c, credito(g.capa), MI, 97.0, { f: EL, t: Math.min(1.3, 56 / larg(c, credito(g.capa), { f: EL, t: 1 })) });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: AN, w: 400 };
  faixaPerigo(c, 7, 7, 283, 6.4, 3.4); faixaPerigo(c, 7, 196.6, 283, 6.4, 3.4); faixaPerigo(c, 7, 13.4, 6.4, 183.2, 3.4); faixaPerigo(c, 283.6, 13.4, 6.4, 183.2, 3.4);
  ret(c, 17, 18, 263, 33.2, { f: '#000' }); const tw = 175, t0 = 10 * tw / larg(c, POSTER.titulo, { ...o, t: 10 }), t = Math.min(t0, 10 * 21 / capH(c, { ...o, t: 10 })), cap = capH(c, { ...o, t }); T(c, POSTER.titulo, 22, 22 + cap, { ...o, t, c: '#fff' });
  T(c, POSTER.vida, 22.5, 22 + cap + 4.4, { f: EL, t: 2.6, c: '#fff' });
  { const cb = capH(c, { ...o, t: 9.6 }); T(c, T1, 276, 24.2 + cb, { ...o, t: 9.6, a: 'r', c: '#fff' }); T(c, T2, 276, 24.2 + 2 * cb + vao(c, { s: T1, o: { ...o, t: 9.6, a: 'r' } }, { s: T2, o: { ...o, t: 9.6, a: 'r' } }, 2.6), { ...o, t: 9.6, a: 'r', c: '#fff' }); }
  const ix = 17, iy = 54, iw = 150, ih = 106; gravura(pg, id, ix, iy, iw, ih, { ...XER, foco: [0.5, 0.5] }); rrect(c, ix, iy, iw, ih, 0.4, { s: '#000', lw: 1.3 }); rrect(c, ix + 1.6, iy + 1.6, iw - 3.2, ih - 3.2, 0.2, { s: '#000', lw: 0.25 });
  fita(c, ix - 4, iy - 2, 20, 6.5, -0.45); fita(c, ix + iw - 16, iy + ih - 3, 20, 6.5, -0.4); T(c, credito(id), ix, iy + ih + 5.6, { f: EL, t: 2.2 });
  const ex = 176, ew = 104, eh = 25.4; POSTER.ordem.forEach((fr, i) => {
    const y = 54 + i * (eh + 2.2); ret(c, ex, y, ew, eh, { s: '#000', lw: 1.0 }); ret(c, ex + 1.2, y + 1.2, ew - 2.4, eh - 2.4, { s: '#000', lw: 0.16 });
    disco(c, ex + 9.5, y + eh / 2, 6.0, i + 1); let tf = 8.6; for (; tf > 4; tf -= 0.3) if (larg(c, fr, { ...o, t: tf }) <= ew - 28) break; T(c, fr, ex + 19, y + eh / 2 + capH(c, { ...o, t: tf }) / 2 - 1.0, { ...o, t: tf });
    codigoBarras(c, ex + 19, y + eh - 6.2, 40, 2.6, 40 + i); T(c, 'AMOSTRA 0' + (i + 1) + '/04', ex + ew - 3, y + eh - 3.2, { f: EL, t: 1.8, a: 'r' });
  });
  const vy = 170, bx = 17, bw = 263; ret(c, bx, vy, bw, 20, { s: '#000', lw: 0.9 }); let vx = bx + 5; const por = bw / Math.max(1, vs.length);
  vs.forEach((v, i) => { const tx = bx + 4 + i * por; P(c, textoV(v), tx, vy + 8.6, por - 9, { f: NAR, w: 600, t: 6.2, ent: 1.16 }); if (i) lin(c, tx - 2.6, vy + 2, tx - 2.6, vy + 18, 0.2, [0.7, 0.7]); }); void vx;
  if (!vs.length) T(c, POSTER.carimbo, bx + bw / 2, vy + 12.4, { ...o, t: 9, a: 'c' });
  return pg;
}

const K = paginas(pele());
export default {
  id: 'biosseguranca', nome: 'Biossegurança',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
void PI; void poli; void hachura; void FAIXAS;
