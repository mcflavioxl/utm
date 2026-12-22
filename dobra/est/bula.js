// V22 · BULA DO OUVINTE — o zine é uma bula de remédio: tarja preta, seções numeradas, filetes duplos, cápsulas; a capa é a caixa e o pôster, o rótulo.
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, ret, lin, circ, rrect, gravura, credito, PAG, vao } from '../motor/base.js';
import { paginas, codigoBarras } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, T1, T2, FORMATO, ANO_R, TIPO, DO_TIPO } from '../dados/fixos.js';

const SER = 'Old Standard TT', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono', W = PAG.W, H = PAG.H, MI = 8.6, CW = W - 2 * MI;
const PTS = { trat: 'pontos', lpi: 58, ang: 45, ganho: 0.95 };

function capsulaI(c, x, y, w, h, cheio) {                           // cápsula horizontal: metade preta quando "tomada"
  const k = h / 2; c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w - k, y); c.arc(x + w - k, y + k, k, -Math.PI / 2, Math.PI / 2); c.lineTo(x + k, y + h); c.arc(x + k, y + k, k, Math.PI / 2, -Math.PI / 2); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.22; c.strokeStyle = '#000'; c.stroke();
  if (cheio) { c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w - k, y); c.arc(x + w - k, y + k, k, -Math.PI / 2, Math.PI / 2); c.lineTo(x + w / 2, y + h); c.closePath(); c.fillStyle = '#000'; c.fill(); }
}
const tarja = (c, x, y, w, h, txt, t = 2.0) => { ret(c, x, y, w, h, { f: '#000' }); T(c, txt, x + w / 2, y + h / 2 + capH(c, { f: NAR, w: 700, t }) / 2, { f: NAR, w: 700, t, a: 'c', c: '#fff', sp: 0.14 }); };
const dupla = (c, x1, x2, y) => { lin(c, x1, y, x2, y, 0.55); lin(c, x1, y + 0.75, x2, y + 0.75, 0.14); };

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: SER, w: 700 }, cx: (s) => s.toUpperCase(), hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0,
  fonts: { corpo: SER, corpoW: 400, mono: MONO, sel: NAR, selW: 700, entre: 1.3 },
  nomes: { p2: 'INDICAÇÕES', p2t: 'PARA QUE SERVE ESTE ZINE?', p3: 'INFORMAÇÕES', p4: 'COMO USAR', p5: 'REFERÊNCIAS', p6: 'COMPOSIÇÃO', p6t: ['COMPOSIÇÃO', DO_TIPO], p7: 'POSOLOGIA', p7t: 'OITO JOGOS + ENTRADA', p8: 'DIZERES LEGAIS', p8t: 'DIZERES LEGAIS' },
  cab(pg, n, nome) {
    const c = pg.ctx; tarja(c, MI, 7.2, CW, 4.6, 'LEIA ATENTAMENTE ANTES DE OUVIR', 1.55);
    T(c, String(n) + '.', MI, 18.2, { f: SER, w: 700, t: 5.4 }); T(c, nome, MI + 6.4, 17.8, { f: NAR, w: 700, t: 2.2, sp: 0.12 }); T(c, 'BULA · ' + n + '/8', W - MI, 17.8, { f: MONO, t: 1.6, a: 'r' }); dupla(c, MI, W - MI, 20.2);
    return 23.6;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: SER, w: 700, sp: 0.005 }, ww = o.w_ || CW, str = s.toUpperCase(), t = Math.min(o.tmax || 10, 10 * ww / larg(c, str, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, str, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: str, o: { ...oo, t } };
  },
  regua(c, y) { dupla(c, MI, W - MI, y); },
  num(c, x, y, n, s = 2.5) { ret(c, x, y, s, s, { s: '#000', lw: 0.35 }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: SER, w: 700, t: s * 0.78 }) / 2, { f: SER, w: 700, t: s * 0.78, a: 'c' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...PTS, lpi: 70, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.4 }); return; }
    gravura(pg, id, x, y, w, h, { ...PTS, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.4 }); if (w > 24) { ret(c, x, y + h, 14, 2.6, { f: '#000' }); T(c, 'FIGURA', x + 7, y + h + 1.95, { f: NAR, w: 700, t: 1.4, a: 'c', c: '#fff', sp: 0.14 }); }
  },
  quadro(c, x, y, w, h) { rrect(c, x, y, w, h, 1.2, { s: '#000', lw: 0.5 }); rrect(c, x + 0.8, y + 0.8, w - 1.6, h - 1.6, 0.7, { s: '#000', lw: 0.14 }); },
  barra(c, x, y, w, h, n) { const cw = (w - 15 * 0.5) / 16; for (let i = 0; i < 16; i++) capsulaI(c, x + i * (cw + 0.5), y, cw, h, i < n); },
  chave(c, x, y, w, h, fim) {
    rrect(c, x, y, w, h, 1.0, { f: '#000' }); T(c, 'CHAVE PIX · CELULAR', x + w / 2, y + 3.2, { f: NAR, w: 700, t: 1.6, a: 'c', c: '#fff', sp: 0.14 });
    T(c, PIX.chave, x + w / 2, y + 8.5, { f: SER, w: 700, t: 5.0, a: 'c', c: '#fff' }); P(c, fim, x + 1.5, y + 11.2, w - 3, { f: SER, w: 400, t: 1.8, a: 'c', eq: true, ent: 1.2, c: '#fff' });
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: MONO, t: 1 })); lin(c, MI, 95.8, W - MI, 95.8, 0.16); T(c, s, W / 2, 98.6, { f: MONO, t, a: 'c' }); },
  // posologia: cada cápsula é um minuto de faixa; a cortada ao meio, meio minuto
  tempo6(c, x, y, w, h, f, i) {
    const cw = Math.min(5.0, (w - 4 * 0.5) / 5), hc = Math.min(2.3, h), yy = y + (h - hc) / 2, meios = DUR[i] ? Math.round(DUR[i] / 30) : 0;
    if (!meios) { c.save(); c.setLineDash([0.5, 0.45]); rrect(c, x, yy, cw, hc, hc / 2, { s: '#000', lw: 0.22 }); c.restore(); return; }
    for (let k = 0; k < Math.floor(meios / 2); k++) capsulaI(c, x + k * (cw + 0.5), yy, cw, hc, true);
    if (meios % 2) { const px = x + Math.floor(meios / 2) * (cw + 0.5); c.save(); c.beginPath(); c.rect(px - 0.2, yy - 0.3, cw / 2 + 0.2, hc + 0.6); c.clip(); capsulaI(c, px, yy, cw, hc, false); c.restore(); lin(c, px + cw / 2, yy, px + cw / 2, yy + hc, 0.22); }
  },
  legTempo: 'cada cápsula, um minuto; meia cápsula, meio minuto',
  faixa(c, x, y, w, h, f) { const n = f.bpm ? Math.max(2, Math.round(f.bpm / 20)) : 0, cw = (w - 5 * 0.6) / 6; if (cw < (h - 1.0) * 1.4) return;   /* sem largura para uma cápsula inteira: nada, em vez de um borrão em cima do nome */ for (let i = 0; i < 6; i++) { const q = i < n; if (f.bpm || i < 1) capsulaI(c, x + i * (cw + 0.6), y + 0.5, cw, h - 1.0, f.bpm ? q : false); } },
};
const K = paginas(S);

function capa(ed, pg) {                                              // frente da caixa
  const c = pg.ctx, g = ed.g; rrect(c, 5.6, 5.6, W - 11.2, H - 11.2, 2.2, { s: '#000', lw: 0.8 }); rrect(c, 6.8, 6.8, W - 13.6, H - 13.6, 1.4, { s: '#000', lw: 0.16 });
  tarja(c, 8.4, 8.4, W - 16.8, 4.4, COLETIVO.toUpperCase() + ' · ' + ANO_R, 1.7);
  const o = { f: SER, w: 700 }; const t = Math.min(10.6, 10 * (CW - 1) / larg(c, T1, { ...o, t: 10 })), cap = capH(c, { ...o, t }); const vt = vao(c, { s: T1, o: { ...o, t, a: 'c' } }, { s: T2, o: { ...o, t, a: 'c' } }, 2.8); T(c, T1, W / 2, 16.2 + cap, { ...o, t, a: 'c' }); T(c, T2, W / 2, 16.2 + 2 * cap + vt, { ...o, t, a: 'c' });
  const yi = 16.2 + 2 * cap + 4.8 + vt; dupla(c, MI, W - MI, yi - 2.4); const iw = CW, ih = Math.min(36, 73.6 - yi); gravura(pg, g.capa, MI, yi, iw, ih, { ...PTS, lpi: 52, mask: 'oval', foco: [0.5, 0.5] }); c.save(); c.beginPath(); c.ellipse(W / 2, yi + ih / 2, iw / 2, ih / 2, 0, 0, Math.PI * 2); c.lineWidth = 0.7; c.strokeStyle = '#000'; c.stroke(); c.restore();
  const yb = yi + ih + 3.4; for (let i = 0; i < 6; i++) capsulaI(c, MI + i * 9.8, yb, 8.6, 3.4, i < 4);
  T(c, FORMATO + ' · USO ADULTO', W / 2, yb + 8.6, { f: NAR, w: 700, t: 2.5, a: 'c', sp: 0.1 }); T(c, 'RAP DE ADULTO', W / 2, yb + 12.6, { f: SER, w: 700, t: 3.4, a: 'c' });
  codigoBarras(c, MI, 91.0, 22, 3.4, 77); T(c, LUGAR.toUpperCase(), W - MI, 94.0, { f: MONO, t: 1.2, a: 'r' }); const cr = credito(g.capa); T(c, cr, W / 2, 97.1, { f: MONO, t: Math.min(1.25, CW / larg(c, cr, { f: MONO, t: 1 })), a: 'c' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, o = { f: SER, w: 700 };
  rrect(c, 8, 8, 281, 194, 6, { s: '#000', lw: 1.3 }); rrect(c, 10.4, 10.4, 276.2, 189.2, 4.2, { s: '#000', lw: 0.25 });
  tarja(c, 16, 16, 265, 9, 'LEIA ATENTAMENTE ANTES DE OUVIR · RAP DE ADULTO · USO ADULTO', 3.6);
  const tw = 170, capMax = (150 - 6 - 6.6 - 3 * 15 - 11 - 12 - 32) / 2, t = Math.min(10 * tw / larg(c, T1, { ...o, t: 10 }), 10 * 24 / capH(c, { ...o, t: 10 }), 10 * capMax / capH(c, { ...o, t: 10 })), cap = capH(c, { ...o, t }); const vt = vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 4); T(c, T1, 20, 32 + cap, { ...o, t }); T(c, T2, 20, 32 + 2 * cap + vt, { ...o, t });
  const ix = 214, iy = 31, iw = 67, ih = 80; gravura(pg, id, ix, iy, iw, ih, { ...PTS, lpi: 50, mask: 'arco', foco: [0.5, 0.45] }); T(c, credito(id), ix + iw, iy + ih + 4.2, { f: MONO, t: 1.7, a: 'r' });
  const y2 = 32 + 2 * cap + 12; dupla(c, 20, 205, y2 - 3); T(c, 'INDICAÇÕES', 20, y2 + 4.8, { f: NAR, w: 700, t: 4.0, sp: 0.16 });
  POSTER.ordem.forEach((fr, i) => { const y = y2 + 11 + i * 15; capsulaI(c, 20, y, 17, 6.6, i % 2 === 0); let tf = 8.6; for (; tf > 4; tf -= 0.3) if (larg(c, fr, { ...o, t: tf }) <= 160) break; T(c, fr, 43, y + 3.3 + capH(c, { ...o, t: tf }) / 2, { ...o, t: tf }); });
  const vy = 150; dupla(c, 20, 281, vy - 3); T(c, 'DIZERES', 20, vy + 3.6, { f: NAR, w: 700, t: 3.4, sp: 0.16 }); const por = 261 / Math.max(1, vs.length);
  vs.forEach((v, i) => { P(c, textoV(v), 20 + i * por, vy + 12, por - 8, { f: SER, w: 400, t: 5.6, ent: 1.22 }); if (i) lin(c, 17 + i * por, vy + 6, 17 + i * por, vy + 36, 0.18, [0.7, 0.7]); });
  if (!vs.length) T(c, POSTER.carimbo, 150, vy + 22, { ...o, t: 10, a: 'c' });
  codigoBarras(c, 20, 186, 44, 8.4, 99); T(c, LUGAR.toUpperCase(), 68, 192, { f: MONO, t: 2.0 });
  return pg;
}

export default {
  id: 'bula', nome: 'Bula do Ouvinte',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
