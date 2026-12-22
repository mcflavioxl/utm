// V23 · SESSÃO DE ÁUDIO — o zine é a janela de um programa de gravação: barra de título, régua de compassos com a cabeça de reprodução, faixas com ondas e clipes.
// (A V19 é a máquina de ritmo, em hardware; aqui é o software, em linha fina.)
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, ret, lin, circ, rrect, poli, gravura, credito, PAG, vao } from '../motor/base.js';
import { rng } from '../motor/semente.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, FAIXAS, TITULO, T1, T2, ANO_R } from '../dados/fixos.js';

const BIG = 'Big Shoulders Display', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono', W = PAG.W, H = PAG.H, MI = 8.6, CW = W - 2 * MI;
const HZ = { trat: 'linhas', lpi: 62, ang: 0, ganho: 0.9 };

function onda(c, x, y, w, h, sem, amp = 1) {                         // forma de onda: barras espelhadas com envelope irregular
  const r = rng(sem), f = [r() * 6, r() * 6, r() * 6], a = [0.5 + r() * 0.4, 0.3 + r() * 0.3, 0.2 + r() * 0.2]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let xx = x + 0.2; xx < x + w; xx += 0.46) { const t = (xx - x) / w * 9, e = Math.min(1, Math.abs(a[0] * Math.sin(t * 1.3 + f[0]) + a[1] * Math.sin(t * 3.1 + f[1]) + a[2] * Math.sin(t * 7.7 + f[2])) * amp * (0.55 + 0.45 * r()) + 0.04); lin(c, xx, y + h / 2 - e * h * 0.46, xx, y + h / 2 + e * h * 0.46, 0.22); }
  c.restore();
}
function janelaTopo(c, x, y, w, titulo) {                             // barra de título: três botões + título
  rrect(c, x, y, w, 5.2, 0.9, { s: '#000', lw: 0.4 }); [0, 1, 2].forEach((i) => circ(c, x + 2.4 + i * 2.7, y + 2.6, 0.9, i === 0 ? { f: '#000' } : { s: '#000', lw: 0.25 }));
  T(c, titulo, x + w / 2, y + 3.3, { f: MONO, w: 500, t: 1.6, a: 'c', sp: 0.08 });
}
function regua(c, x, y, w, n, h = 3.8) {                              // régua de compassos 1–8; cabeça de reprodução no compasso n
  const bw = w / 8; lin(c, x, y + h, x + w, y + h, 0.3);
  for (let i = 0; i <= 8; i++) { lin(c, x + i * bw, y, x + i * bw, y + h, 0.3); if (i < 8) { T(c, String(i + 1), x + i * bw + 0.8, y + 2.2, { f: MONO, t: 1.5 }); for (let k = 1; k < 4; k++) lin(c, x + i * bw + k * bw / 4, y + h - 1.3, x + i * bw + k * bw / 4, y + h, 0.16); } }
  const px = x + (n - 1) * bw + bw * 0.12; poli(c, [[px - 1.0, y - 0.6], [px + 1.0, y - 0.6], [px, y + 1.0]], { f: '#000' }); lin(c, px, y + 1.0, px, y + h + 1.2, 0.3);
}
const S = {
  MI, bot: 92.8, indNum: 4.8, wRef: 20.0, titF: { f: BIG, w: 800 }, cx: (s) => s.toUpperCase(), hImg: { p2: 16, p3: 13, p4: 16 }, nameT6: 2.9, dyJogos: 20.5, qJogos: 14.8,
  fonts: { corpo: NAR, corpoW: 600, mono: MONO, sel: BIG, selW: 800, entre: 1.27 },
  nomes: { p2: 'FAIXA 02 · VERSOS', p2t: 'PRIMEIRO TAKE', p3: 'FAIXA 03 · NOTA', p4: 'FAIXA 04 · REFRÃO', p5: 'FAIXA 05 · REFERÊNCIAS', p6: 'FAIXA 06 · LISTA', p6t: ['LISTA DE', 'FAIXAS'], p7: 'FAIXA 07 · JOGOS', p7t: 'OITO JOGOS + ENTRADA', p8: 'FAIXA 08 · ENTREGA', p8t: 'FIM DA SESSÃO' },
  cab(pg, n, nome) {
    const c = pg.ctx; rrect(c, 5.6, 5.6, W - 11.2, H - 11.2, 1.8, { s: '#000', lw: 0.5 }); janelaTopo(c, 7.0, 7.0, W - 14, 'SESSÃO · ' + TITULO);
    regua(c, MI, 14.2, CW, n, 3.4); rrect(c, MI, 19.6, CW, 4.4, 0.6, { s: '#000', lw: 0.3 }); T(c, nome, MI + 1.4, 22.7, { f: MONO, w: 500, t: 1.6 }); onda(c, MI + 34, 20.1, CW - 36, 3.4, n * 17 + 3, 0.9); return 27.0;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: BIG, w: 800, sp: 0.01 }, ww = o.w_ || CW, str = s.toUpperCase(), t = Math.min(o.tmax || 10, 10 * ww / larg(c, str, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, str, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: str, o: { ...oo, t } };
  },
  regua(c, y) { lin(c, MI, y, W - MI, y, 0.3); for (let x = MI; x <= W - MI + 0.01; x += 3.0) lin(c, x, y, x, y + 0.9, 0.16); },
  num(c, x, y, n, s = 2.5) { rrect(c, x, y, s, s, 0.6, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: MONO, w: 700, t: s * 0.7 }) / 2, { f: MONO, w: 700, t: s * 0.7, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...HZ, lpi: 70, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.35 }); return; }
    gravura(pg, id, x, y, w, h, { ...HZ, ...o }); rrect(c, x, y, w, h, 0.5, { s: '#000', lw: 0.4 }); if (w > 24) { ret(c, x, y, 11.6, 2.6, { f: '#fff', s: '#000', lw: 0.3 }); T(c, '00:0' + ((x * 3 + y) % 9 | 0) + ':00', x + 0.9, y + 1.95, { f: MONO, w: 500, t: 1.45 }); }
  },
  quadro(c, x, y, w, h) { rrect(c, x, y, w, h, 0.8, { s: '#000', lw: 0.45 }); ret(c, x, y, w, 2.1, { f: '#000' }); [0, 1, 2].forEach((i) => circ(c, x + 1.3 + i * 1.6, y + 1.05, 0.5, { f: '#fff' })); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const hh = h * (0.35 + 0.65 * i / 15); if (i < n) ret(c, x + i * cw, y + h - hh, cw - 0.35, hh, { f: '#000' }); else ret(c, x + i * cw, y + h - hh, cw - 0.35, hh, { s: '#000', lw: 0.18 }); } },
  chave(c, x, y, w, h, fim) {
    rrect(c, x, y, w, h, 0.9, { s: '#000', lw: 0.5 }); ret(c, x, y, w, 4.2, { f: '#000' }); T(c, 'CHAVE PIX · CELULAR', x + w / 2, y + 2.95, { f: MONO, w: 500, t: 1.55, a: 'c', c: '#fff', sp: 0.1 });
    T(c, PIX.chave, x + w / 2, y + 9.3, { f: BIG, w: 800, t: 5.3, a: 'c' }); P(c, fim, x + 1.5, y + 11.8, w - 3, { f: NAR, w: 600, t: 1.7, a: 'c', eq: true, ent: 1.12 });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, (CW - 2) / larg(c, s, { f: MONO, t: 1 })); lin(c, 7, 95.8, W - 7, 95.8, 0.16); T(c, s, W / 2, 98.4, { f: MONO, t, a: 'c' }); },
  // linha do tempo do disco: cada clipe no lugar em que a faixa entra
  tempo6(c, x, y, w, h, f, i) {
    const med = DUR.filter(Boolean).reduce((a, b) => a + b, 0) / DUR.filter(Boolean).length, z = INI[0], tot = INI[INI.length - 1] + med - z, a = x + w * (INI[i] - z) / tot, L = w * (DUR[i] || med) / tot;
    rrect(c, x, y, w, h, 0.4, { s: '#000', lw: 0.16 }); if (DUR[i]) { ret(c, a, y + 0.25, L, h - 0.5, { f: '#000' }); c.save(); c.beginPath(); c.rect(a, y, L, h); c.clip(); for (let k = 0; k * 0.8 < L; k++) { const q = 0.25 + 0.75 * Math.abs(Math.sin(k * 1.7 + i * 2.3) * Math.cos(k * 0.61 + i)); lin(c, a + 0.4 + k * 0.8, y + h / 2 - q * (h - 1.0) / 2, a + 0.4 + k * 0.8, y + h / 2 + q * (h - 1.0) / 2, 0.26, null, '#fff'); } c.restore(); } else ret(c, a, y + 0.25, x + w - a - 0.2, h - 0.5, { s: '#000', lw: 0.2, dash: [0.6, 0.6] });
  },
  legTempo: 'cada clipe no lugar em que a faixa entra no disco',
  faixa(c, x, y, w, h, f, i) { rrect(c, x, y, w, h, 0.5, { s: '#000', lw: 0.25 }); if (f.bpm) onda(c, x + 0.4, y + 0.3, w - 0.8, h - 0.6, 900 + i * 31, 0.6 + f.bpm / 160); else for (let k = 0; k < 14; k++) ret(c, x + 1 + k * (w - 2) / 14, y + h / 2 - 0.15, 0.7, 0.3, { f: '#000' }); },
};
const K = paginas(S);

function capa(ed, pg) {
  const c = pg.ctx, g = ed.g; rrect(c, 5.6, 5.6, W - 11.2, H - 11.2, 1.8, { s: '#000', lw: 0.5 }); janelaTopo(c, 7.0, 7.0, W - 14, COLETIVO.toUpperCase() + ' · ' + ANO_R); regua(c, MI, 14.2, CW, 1, 3.4);
  const o = { f: BIG, w: 800 }, t = Math.min(12, 10 * CW / larg(c, T1, { ...o, t: 10 })), cap = capH(c, { ...o, t }), vt = vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 2.4); T(c, T1, MI, 21.6 + cap, { ...o, t }); T(c, T2, MI, 21.6 + 2 * cap + vt, { ...o, t });
  const yi = 21.6 + 2 * cap + 4.6 + vt, hi = 28; S.janela(pg, g.capa, MI, yi, CW, hi, { foco: [0.5, 0.5] });
  const yw = yi + hi + 2.6; rrect(c, MI, yw, CW, 8.0, 0.7, { s: '#000', lw: 0.35 }); onda(c, MI + 1, yw + 0.7, CW - 2, 6.6, 4242, 1.0);
  const yt = yw + 13.0; poli(c, [[MI + 1, yt - 2.4], [MI + 1, yt + 2.4], [MI + 5.2, yt]], { f: '#000' }); ret(c, MI + 8, yt - 2.2, 4.4, 4.4, { s: '#000', lw: 0.4 }); circ(c, MI + 17, yt, 2.3, { s: '#000', lw: 0.4 }); circ(c, MI + 17, yt, 1.1, { f: '#000' });
  T(c, '00:00:00', W - MI, yt + 1.7, { f: MONO, w: 700, t: 4.6, a: 'r' }); T(c, LUGAR.toUpperCase(), W - MI, Math.min(yt + 6.0, 95.6), { f: MONO, t: 1.2, a: 'r' }); const cr = credito(g.capa); T(c, cr, W / 2, 98.0, { f: MONO, t: Math.min(1.3, (CW - 2) / larg(c, cr, { f: MONO, t: 1 })), a: 'c' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: BIG, w: 800 };
  rrect(c, 8, 8, 281, 194, 3.4, { s: '#000', lw: 0.9 }); janelaTopo(c, 12, 12, 273, 'SESSÃO · ' + POSTER.titulo + ' · ' + POSTER.carimbo); regua(c, 52, 26, 229, 1, 5.6);
  const lx = 12, lw0 = 36; ['VÍDEO', 'FAIXAS', 'VERSOS', 'MARCADORES'].forEach((s, i) => { const ys = [34, 112, 142, 168][i], hs = [74, 28, 22, 30][i]; rrect(c, lx, ys, lw0, hs, 0.8, { s: '#000', lw: 0.45 }); T(c, s, lx + 3, ys + 6.6, { ...o, t: 5.4 }); T(c, ['IMAGEM', 'LISTA', 'TEXTO', 'FRASES'][i], lx + 3, ys + 11.6, { f: MONO, t: 1.8 }); });
  T(c, POSTER.titulo, lx + 2, 22.6, { ...o, t: 5.8 }); const ix = 52, iw = 229; gravura(pg, id, ix, 34, iw, 74, { ...HZ, lpi: 56, foco: [0.5, 0.5] }); rrect(c, ix, 34, iw, 74, 0.6, { s: '#000', lw: 0.8 }); { const cr = credito(id), oc = { f: MONO, t: 2.0 }, wc = larg(c, cr, oc); ret(c, ix + iw - wc - 2.6, 103.8, wc + 2.0, 3.2, { f: '#fff' }); T(c, cr, ix + iw - 1.6, 106.2, { ...oc, a: 'r' }); }
  const cw = iw / FAIXAS.length; FAIXAS.forEach((f, i) => { const x = ix + i * cw; rrect(c, x, 112, cw - 1.2, 28, 0.8, { s: '#000', lw: 0.6 }); ret(c, x, 112, cw - 1.2, 6.4, { f: '#000' }); const hd = f.n + ' · ' + f.t.toUpperCase(), oh = { f: BIG, w: 800, t: 3.6 }, th = Math.max(2.0, Math.min(3.6, 3.6 * (cw - 4.2) / larg(c, hd, oh))); T(c, hd, x + 1.6, 116.9 - (capH(c, oh) - capH(c, { ...oh, t: th })) / 2, { ...oh, t: th, c: '#fff' }); if (DUR[i]) { const wL = (cw - 2.8) * DUR[i] / MAIOR; rrect(c, x + 0.8, 119.6, cw - 2.8, 16.4, 0.5, { s: '#000', lw: 0.25 }); onda(c, x + 1.6, 120.4, wL - 1.6, 14.8, 900 + i * 31, 1.0); lin(c, x + 0.8 + wL, 119.6, x + 0.8 + wL, 136.0, 0.3); } else S.faixa(c, x + 0.8, 119.6, cw - 2.8, 16.4, f, i); { const inf = f.bpm ? f.bpm + ' BPM' : f.tipo === 'instrumental' ? 'INSTRUMENTAL' : (f.info || '').toUpperCase(), oi = { f: MONO, t: 1.8 }; T(c, inf, x + 1.6, 138.4, { ...oi, t: Math.min(1.8, 1.8 * (cw - 4.4) / Math.max(1, larg(c, inf, oi))) }); } });
  const por = iw / Math.max(1, vs.length); vs.forEach((v, i) => { const x = ix + i * por; rrect(c, x, 142, por - 1.4, 22, 0.8, { s: '#000', lw: 0.5 }); P(c, textoV(v), x + 3, 151.4, por - 8, { f: NAR, w: 600, t: 5.4, ent: 1.14 }); });
  if (!vs.length) T(c, POSTER.carimbo, ix + 4, 156, { ...o, t: 8 });
  const mw = iw / 4; POSTER.ordem.forEach((fr, i) => { const x = ix + i * mw; rrect(c, x, 168, mw - 1.4, 30, 0.8, { s: '#000', lw: 0.7 }); poli(c, [[x + 2, 170.4], [x + 6.4, 170.4], [x + 2, 175]], { f: '#000' }); const ls = fr.split(' '); let tf = 8.2; let L; for (; tf > 3.6; tf -= 0.3) { L = P(c, fr, 0, 0, mw - 9, { ...o, t: tf, ent: 1.02, dry: true }); if (L <= 20) break; } P(c, fr, x + 4, 183.4, mw - 9, { ...o, t: tf, ent: 1.02 }); void ls; });
  return pg;
}

export default {
  id: 'sessao', nome: 'Sessão de Áudio',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
