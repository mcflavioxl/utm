// V25 · CIANOTIPIA SONORA — o zine é uma prancha de projeto: régua graduada, carimbo de prancha, cotas com seta, hachura a 45°.
// A capa é a cópia heliográfica em negativo (fundo preto, traço branco); o pôster é a prancha única com o carimbo do EP.
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, ret, lin, circ, poli, gravura, credito, PAG, vao } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, TITULO, T1, T2, FORMATO, ANO_R, FAIXAS, ROT_COLETIVO } from '../dados/fixos.js';

const BS = 'Big Shoulders Display', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono', STM = 'Share Tech Mono', W = PAG.W, H = PAG.H, MI = 8.8, CW = W - 2 * MI;
const HACH = { trat: 'linhas', lpi: 40, ang: 45, ganho: 0.95 };

const seta = (c, x, y, dx, dy, s = 0.9) => { const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n; poli(c, [[x, y], [x - ux * s * 2.2 - uy * s * 0.55, y - uy * s * 2.2 + ux * s * 0.55], [x - ux * s * 2.2 + uy * s * 0.55, y - uy * s * 2.2 - ux * s * 0.55]], { f: '#000' }); };
function cotaH(c, x1, x2, y, txt, t = 1.5, lw = 0.16) {                // cota horizontal com setas e texto
  lin(c, x1, y - 1.2, x1, y + 1.2, lw); lin(c, x2, y - 1.2, x2, y + 1.2, lw); lin(c, x1, y, x2, y, lw); seta(c, x1, y, -1, 0, 0.5); seta(c, x2, y, 1, 0, 0.5);
  const w = larg(c, txt, { f: STM, t }) + 1.6; ret(c, (x1 + x2) / 2 - w / 2, y - t * 0.8, w, t * 1.6, { f: '#fff' }); T(c, txt, (x1 + x2) / 2, y + capH(c, { f: STM, t }) / 2, { f: STM, t, a: 'c' });
}
function cotaV(c, x, y1, y2, txt, t = 1.5, lw = 0.16) {
  lin(c, x - 1.2, y1, x + 1.2, y1, lw); lin(c, x - 1.2, y2, x + 1.2, y2, lw); lin(c, x, y1, x, y2, lw); seta(c, x, y1, 0, -1, 0.5); seta(c, x, y2, 0, 1, 0.5);
  c.save(); c.translate(x, (y1 + y2) / 2); c.rotate(-Math.PI / 2); const w = larg(c, txt, { f: STM, t }) + 1.6; ret(c, -w / 2, -t * 0.8, w, t * 1.6, { f: '#fff' }); T(c, txt, 0, capH(c, { f: STM, t }) / 2, { f: STM, t, a: 'c' }); c.restore();
}
function regMarca(c, x, y, r = 1.6, lw = 0.2, cor = '#000') { lin(c, x - r * 1.5, y, x + r * 1.5, y, lw, null, cor); lin(c, x, y - r * 1.5, x, y + r * 1.5, lw, null, cor); circ(c, x, y, r * 0.7, { s: cor, lw }); }
const graduacao = (c, x1, x2, y, n, lw = 0.14, cor = '#000') => { lin(c, x1, y, x2, y, lw * 2, null, cor); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n; lin(c, x, y, x, y + (i % 5 === 0 ? 1.7 : 0.85), lw, null, cor); } };

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: BS, w: 900 }, cx: (s) => s.toUpperCase(), hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0,
  fonts: { corpo: MONO, corpoW: 400, mono: STM, sel: NAR, selW: 700, entre: 1.3 },
  nomes: { p2: 'MEMORIAL', p2t: 'MEMORIAL DESCRITIVO', p3: 'NOTA TÉCNICA', p4: 'DETALHE', p5: 'REFERÊNCIAS', p6: 'LISTA DE FAIXAS', p6t: ['LISTA DE', 'FAIXAS'], p7: 'ENTRADAS', p7t: 'OITO JOGOS + ENTRADA', p8: 'LEGENDA', p8t: 'LEGENDA E ASSINATURA' },
  cab(pg, n, nome) {
    const c = pg.ctx; graduacao(c, MI, W - MI, 6.9, 40); ret(c, MI, 9.6, CW, 8.4, { s: '#000', lw: 0.42 }); lin(c, MI + 9.4, 9.6, MI + 9.4, 18.0, 0.3); lin(c, W - MI - 15.6, 9.6, W - MI - 15.6, 18.0, 0.3);
    T(c, String(n), MI + 4.7, 9.6 + 4.2 + capH(c, { f: BS, w: 900, t: 6.6 }) / 2, { f: BS, w: 900, t: 6.6, a: 'c' });
    T(c, nome, MI + 11.2, 14.9, { f: NAR, w: 700, t: 2.5, sp: 0.1 }); T(c, 'PRANCHA', W - MI - 7.8, 12.6, { f: NAR, w: 700, t: 1.25, a: 'c', sp: 0.12 }); T(c, n + '/8', W - MI - 7.8, 16.4, { f: STM, t: 2.5, a: 'c' });
    regMarca(c, MI - 1.9, 20.4, 0.9, 0.14); regMarca(c, W - MI + 1.9, 20.4, 0.9, 0.14); return 22.2;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: BS, w: 900, sp: 0.01 }, ww = o.w_ || CW, t = Math.min(o.tmax || 10, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { lin(c, MI, y, W - MI, y, 0.2); seta(c, MI, y, -1, 0, 0.45); seta(c, W - MI, y, 1, 0, 0.45); lin(c, MI, y - 0.9, MI, y + 0.9, 0.18); lin(c, W - MI, y - 0.9, W - MI, y + 0.9, 0.18); },
  num(c, x, y, n, s = 2.5) { circ(c, x + s / 2, y + s / 2, s / 2, { f: '#fff', s: '#000', lw: 0.32 }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: STM, t: s * 0.78 }) / 2, { f: STM, t: s * 0.78, a: 'c' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...HACH, lpi: 46, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.4 }); lin(c, x - 1.4, y + h / 2, x + w + 1.4, y + h / 2, 0.14, [1.2, 0.5, 0.2, 0.5]); lin(c, x + w / 2, y - 1.4, x + w / 2, y + h + 1.4, 0.14, [1.2, 0.5, 0.2, 0.5]); return; }
    gravura(pg, id, x, y, w, h, { ...HACH, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.42 });
    if (w > 24) { const t = `${w.toFixed(0)} × ${h.toFixed(0)} mm`, tw = larg(c, t, { f: STM, t: 1.35 }) + 1.8; ret(c, x, y, tw, 2.6, { f: '#000' }); T(c, t, x + 0.9, y + 1.9, { f: STM, t: 1.35, c: '#fff' }); for (const [px, py] of [[x, y + h], [x + w, y + h]]) { lin(c, px - 1.6, py, px + 1.6, py, 0.2); lin(c, px, py - 1.6, px, py + 1.6, 0.2); } }
  },
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); ret(c, x + 0.8, y + 0.8, w - 1.6, h - 1.6, { s: '#000', lw: 0.14 }); for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) circ(c, px, py, 0.55, { f: '#000' }); },
  barra(c, x, y, w, h, n) { const cw = w / 16; lin(c, x, y + h, x + w, y + h, 0.2); for (let i = 0; i <= 16; i++) lin(c, x + i * cw, y + h, x + i * cw, y + (i % 4 === 0 ? 0 : h * 0.45), 0.16); for (let i = 0; i < n; i++) ret(c, x + i * cw + 0.2, y + h * 0.5, cw - 0.4, h * 0.5, { f: '#000' }); },
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { f: '#000' }); ret(c, x + 0.8, y + 0.8, w - 1.6, h - 1.6, { s: '#fff', lw: 0.18 }); T(c, 'LEGENDA · CHAVE PIX · CELULAR', x + w / 2, y + 3.4, { f: NAR, w: 700, t: 1.5, a: 'c', c: '#fff', sp: 0.1 });
    T(c, PIX.chave, x + w / 2, y + 8.7, { f: BS, w: 900, t: 5.3, a: 'c', c: '#fff' }); P(c, fim, x + 1.8, y + 11.1, w - 3.6, { f: MONO, w: 400, t: 1.45, a: 'c', eq: true, ent: 1.15, c: '#fff' });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: STM, t: 1 })); graduacao(c, MI, W - MI, 95.6, 40); T(c, s, W / 2, 99.6, { f: STM, t, a: 'c' }); },
  // cota na escala do tempo: a linha tem o comprimento da faixa
  tempo6(c, x, y, w, h, f, i) {
    const L = w * (DUR[i] || MAIOR * 0.5) / MAIOR, yy = y + h / 2; if (!DUR[i]) { lin(c, x, yy, x + L, yy, 0.2, [0.7, 0.6]); lin(c, x, yy - 1.0, x, yy + 1.0, 0.2); return; }
    lin(c, x, yy, x + L, yy, 0.2); [x, x + L].forEach((q, k) => { lin(c, q, yy - 1.1, q, yy + 1.1, 0.2); const s = k ? -1 : 1; poli(c, [[q, yy], [q + s * 1.5, yy - 0.42], [q + s * 1.5, yy + 0.42]], { f: '#000' }); });
  },
  legTempo: 'cota na escala do tempo: a linha tem o comprimento da faixa',
  faixa(c, x, y, w, h, f) {
    if (!f.bpm) return; const x0 = x + 0.3, L = w - 0.6, sc = L / 140, yy = y + h * 0.74; lin(c, x0, yy, x0 + L, yy, 0.2);
    for (let k = 0; k <= 14; k++) lin(c, x0 + k * 10 * sc, yy, x0 + k * 10 * sc, yy - h * (k % 5 ? 0.18 : 0.3), 0.13);
    const px = x0 + f.bpm * sc; poli(c, [[px, yy], [px - 0.75, y + 0.2], [px + 0.75, y + 0.2]], { f: '#000' });
  },
};
const K = paginas(S);

function capa(ed, pg) {                                              // cópia heliográfica: fundo preto, traço branco
  const c = pg.ctx, g = ed.g, X0 = 5.6, Y0 = 5.6, WW = W - 11.2, HH = H - 11.2; ret(c, X0, Y0, WW, HH, { f: '#000' });
  for (let x = X0 + 8.4; x < X0 + WW - 1; x += 8.4) lin(c, x, Y0 + 1.2, x, Y0 + HH - 1.2, 0.07, [0.5, 1.1], '#fff'); for (let y = Y0 + 8.4; y < Y0 + HH - 1; y += 8.4) lin(c, X0 + 1.2, y, X0 + WW - 1.2, y, 0.07, [0.5, 1.1], '#fff');
  ret(c, 8.2, 8.2, W - 16.4, H - 16.4, { s: '#fff', lw: 0.5 }); ret(c, 9.2, 9.2, W - 18.4, H - 18.4, { s: '#fff', lw: 0.14 });
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, W / 2, 14.4, { f: NAR, w: 700, t: 1.9, a: 'c', c: '#fff', sp: 0.16 });
  const o = { f: BS, w: 900 }, t = Math.min(13, 10 * (CW - 1) / larg(c, T1, { ...o, t: 10 })), cap = capH(c, { ...o, t });
  T(c, T1, W / 2, 18.6 + cap, { ...o, t, a: 'c', c: '#fff' }); T(c, T2, W / 2, 18.6 + 2 * cap + vao(c, { s: T1, o: { ...o, t, a: 'c' } }, { s: T2, o: { ...o, t, a: 'c' } }, 2.6), { ...o, t, a: 'c', c: '#fff' });
  const iy = 18.6 + 2 * cap + 7.6, ih = 34, iw = W - 22; gravura(pg, g.capa, 11, iy, iw, ih, { trat: 'limiar', nivel: 0.55, inv: true, foco: [0.5, 0.5] }); ret(c, 11, iy, iw, ih, { s: '#fff', lw: 0.4 });
  cotaHBranca(c, 11, 11 + iw, iy + ih + 3.4, `${iw.toFixed(1)} mm`); T(c, FORMATO, 11, 91.2, { f: STM, t: 2.1, c: '#fff' }); T(c, 'RAP DE ADULTO', W - 11, 91.2, { f: BS, w: 800, t: 3.1, a: 'r', c: '#fff', sp: 0.04 });
  const cr = credito(g.capa); T(c, cr, W / 2, 96.0, { f: STM, t: Math.min(1.25, (CW - 2) / larg(c, cr, { f: STM, t: 1 })), a: 'c', c: '#fff' }); void LUGAR;
}
function cotaHBranca(c, x1, x2, y, txt) {
  const t = 1.5; lin(c, x1, y - 1.2, x1, y + 1.2, 0.18, null, '#fff'); lin(c, x2, y - 1.2, x2, y + 1.2, 0.18, null, '#fff'); lin(c, x1, y, x2, y, 0.18, null, '#fff');
  c.save(); c.fillStyle = '#fff'; for (const [px, d] of [[x1, 1], [x2, -1]]) { c.beginPath(); c.moveTo(px, y); c.lineTo(px + d * 1.1, y - 0.3); c.lineTo(px + d * 1.1, y + 0.3); c.closePath(); c.fill(); } c.restore();
  const w = larg(c, txt, { f: STM, t }) + 1.6; ret(c, (x1 + x2) / 2 - w / 2, y - t * 0.8, w, t * 1.6, { f: '#000' }); T(c, txt, (x1 + x2) / 2, y + capH(c, { f: STM, t }) / 2, { f: STM, t, a: 'c', c: '#fff' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: BS, w: 900 };
  ret(c, 12, 12, 273, 186, { s: '#000', lw: 0.9 }); ret(c, 14.6, 14.6, 267.8, 180.8, { s: '#000', lw: 0.22 });
  for (let i = 0; i <= 52; i++) { const x = 14.6 + 267.8 * i / 52, l = i % 5 === 0 ? 2.4 : 1.2; lin(c, x, 14.6, x, 14.6 + l, 0.16); lin(c, x, 195.4, x, 195.4 - l, 0.16); }
  for (let i = 0; i <= 36; i++) { const y = 14.6 + 180.8 * i / 36, l = i % 5 === 0 ? 2.4 : 1.2; lin(c, 14.6, y, 14.6 + l, y, 0.16); lin(c, 282.4, y, 282.4 - l, y, 0.16); }
  'ABCDEF'.split('').forEach((l, i) => T(c, l, 14.6 + 267.8 * (i + 0.5) / 6, 21.2, { f: STM, t: 2.6, a: 'c' })); [1, 2, 3, 4].forEach((n, i) => T(c, String(n), 20.4, 14.6 + 180.8 * (i + 0.5) / 4 + 0.9, { f: STM, t: 2.6, a: 'c' }));
  for (const [x, y] of [[8, 8], [289, 8], [8, 202], [289, 202]]) regMarca(c, x, y, 1.4, 0.2);
  const tw = 96, t = Math.min(10 * tw / larg(c, T1, { ...o, t: 10 }), 10 * 25 / capH(c, { ...o, t: 10 })), cap = capH(c, { ...o, t });
  T(c, T1, 28, 28 + cap, { ...o, t }); T(c, T2, 28, 28 + 2 * cap + vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 4), { ...o, t });
  const iy = 28 + 2 * cap + 11, ix = 28, iw = 96, ih = 176 - iy; gravura(pg, id, ix, iy, iw, Math.max(40, ih), { ...HACH, lpi: 36, foco: [0.5, 0.5] }); ret(c, ix, iy, iw, Math.max(40, ih), { s: '#000', lw: 0.6 });
  cotaH(c, ix, ix + iw, iy + Math.max(40, ih) + 4.6, `${iw} mm`, 1.8); cotaV(c, ix - 4.6, iy, iy + Math.max(40, ih), `${Math.max(40, ih).toFixed(0)} mm`, 1.8); T(c, credito(id), ix + iw, iy - 2.0, { f: STM, t: 1.7, a: 'r' });
  const lx = 160, ly = 29; T(c, 'LISTA DE ITENS', lx, ly + 3, { f: NAR, w: 700, t: 3.6, sp: 0.16 }); lin(c, lx, ly + 5.6, 275, ly + 5.6, 0.5); lin(c, lx, ly + 6.5, 275, ly + 6.5, 0.14);
  POSTER.ordem.forEach((fr, i) => { const y = ly + 17 + i * 17.6; circ(c, lx + 4, y - 0.4, 3.6, { f: '#fff', s: '#000', lw: 0.4 }); T(c, String(i + 1), lx + 4, y - 0.4 + capH(c, { f: STM, t: 3.4 }) / 2, { f: STM, t: 3.4, a: 'c' }); let tf = 8.2; for (; tf > 4; tf -= 0.3) if (larg(c, fr.toUpperCase(), { ...o, t: tf }) <= 106) break; T(c, fr.toUpperCase(), lx + 11, y + capH(c, { ...o, t: tf }) / 2 - 0.4, { ...o, t: tf }); lin(c, lx + 11, y + 5.8, 275, y + 5.8, 0.12, [0.6, 0.6]); });
  const ny = 114; T(c, 'NOTAS', lx, ny + 3, { f: NAR, w: 700, t: 3.2, sp: 0.16 }); lin(c, lx, ny + 5, 275, ny + 5, 0.3); const cw = 115 / Math.max(1, vs.length);
  vs.forEach((v, i) => { T(c, String(i + 1) + '.', lx + i * cw, ny + 11.4, { f: STM, t: 2.4 }); P(c, textoV(v), lx + i * cw + 4.4, ny + 11.4, cw - 8, { f: MONO, w: 500, t: 2.9, ent: 1.22 }); });
  const cx0 = 160, cy0 = 150, cw0 = 117, ch0 = 40; ret(c, cx0, cy0, cw0, ch0, { s: '#000', lw: 0.9 }); lin(c, cx0 + 38, cy0, cx0 + 38, cy0 + ch0, 0.3); lin(c, cx0, cy0 + 14, cx0 + cw0, cy0 + 14, 0.3); lin(c, cx0, cy0 + 27, cx0 + cw0, cy0 + 27, 0.3);
  ret(c, cx0, cy0, 38, 14, { f: '#000' }); T(c, 'CARIMBO', cx0 + 19, cy0 + 6.2, { f: NAR, w: 700, t: 1.9, a: 'c', c: '#fff', sp: 0.2 }); T(c, 'PRANCHA ÚNICA', cx0 + 19, cy0 + 11.2, { f: NAR, w: 700, t: 2.4, a: 'c', c: '#fff' });
  T(c, 'PROJETO', cx0 + 40.5, cy0 + 4.2, { f: NAR, w: 700, t: 1.4, sp: 0.14 }); T(c, TITULO, cx0 + 40.5, cy0 + 11.2, { f: BS, w: 900, t: 5.0 });
  T(c, ROT_COLETIVO, cx0 + 2, cy0 + 18.2, { f: NAR, w: 700, t: 1.4, sp: 0.14 }); T(c, COLETIVO.toUpperCase(), cx0 + 2, cy0 + 24.2, { f: BS, w: 800, t: 4.4 }); T(c, 'LUGAR', cx0 + 40.5, cy0 + 18.2, { f: NAR, w: 700, t: 1.4, sp: 0.14 }); T(c, LUGAR.toUpperCase(), cx0 + 40.5, cy0 + 24.2, { f: BS, w: 800, t: 4.4 });
  T(c, 'DESENHO', cx0 + 2, cy0 + 31.0, { f: NAR, w: 700, t: 1.4, sp: 0.14 }); T(c, 'FLVXL', cx0 + 2, cy0 + 37.2, { f: BS, w: 900, t: 5.4 }); T(c, 'FOLHA', cx0 + 40.5, cy0 + 31.0, { f: NAR, w: 700, t: 1.4, sp: 0.14 }); T(c, 'RAP DE ADULTO · ' + FORMATO, cx0 + 40.5, cy0 + 36.6, { f: BS, w: 800, t: 3.7 });
  return pg;
}

export default {
  id: 'cianotipia', nome: 'Cianotipia Sonora',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
