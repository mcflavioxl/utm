// V21 · PERFIL DE SONDAGEM — o zine é um furo de sondagem: cada página é uma camada (litologia desenhada à mão), com a coluna das oito camadas na borda e régua de profundidade.
import { DUR, MAIOR, INI, TEM_TEMPO } from './tempo.js';
import { pagina, T, P, larg, capH, ret, lin, circ, gravura, credito, PAG, vao } from '../motor/base.js';
import { rng } from '../motor/semente.js';
import { mao } from '../motor/mao.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, T1, T2, ANO_R, FAIXAS } from '../dados/fixos.js';

const BIG = 'Big Shoulders Display', NAR = 'Archivo Narrow', MONO = 'IBM Plex Mono', W = PAG.W, H = PAG.H, MI = 11.0, CW = W - 2 * MI;
const LIN = { trat: 'linhas', lpi: 44, ang: 38, ganho: 0.8 };

// oito litologias, uma por camada: areia, argila, silte, cascalho, rocha em blocos, basalto, granito, magma
function litho(c0, x, y, w, h, k, sem = 1) {
  const r = rng(sem * 97 + k * 13 + 1), c = mao(c0, sem * 31 + k, { tremor: 0.04, pressao: 0.25 }); c0.save(); c0.beginPath(); c0.rect(x, y, w, h); c0.clip();
  c0.strokeStyle = '#000'; c0.fillStyle = '#000'; c0.lineCap = 'round';
  if (k === 0) { for (let i = 0; i < w * h * 1.1; i++) circ(c0, x + r() * w, y + r() * h, 0.1 + r() * 0.14, { f: '#000' }); }
  else if (k === 1) { for (let yy = y + 0.8; yy < y + h; yy += 1.5) { let xx = x - r() * 2; while (xx < x + w) { const l = 1.4 + r() * 2.6; c.lineWidth = 0.2; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + l, yy); c.stroke(); xx += l + 0.9 + r() * 1.6; } } }
  else if (k === 2) { for (let yy = y + 0.9; yy < y + h; yy += 1.7) { let xx = x - r() * 3; while (xx < x + w) { c.lineWidth = 0.2; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 1.3, yy); c.stroke(); circ(c0, xx + 2.4, yy, 0.16, { f: '#000' }); xx += 3.6 + r(); } } }
  else if (k === 3) { for (let i = 0; i < w * h * 0.18; i++) { const rr = 0.45 + r() * 0.9; c.lineWidth = 0.2; c.beginPath(); c.arc(x + r() * w, y + r() * h, rr, 0, Math.PI * 2); c.stroke(); } }
  else if (k === 4) { const bh = 2.6; for (let j = 0, yy = y; yy < y + h; j++, yy += bh) { c.lineWidth = 0.22; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); let xx = x - (j % 2) * 2.3; while (xx < x + w) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + bh); c.stroke(); xx += 4.6 + r() * 0.6; } } }
  else if (k === 5) { for (let d = -h; d < w; d += 1.5) { c.lineWidth = 0.2; c.beginPath(); c.moveTo(x + d, y + h); c.lineTo(x + d + h, y); c.stroke(); } for (let i = 0; i < w * h * 0.12; i++) circ(c0, x + r() * w, y + r() * h, 0.2, { f: '#fff' }); }
  else if (k === 6) { for (let yy = y + 1.2; yy < y + h; yy += 2.6) for (let xx = x + 1.0 + ((yy / 2.6) | 0) % 2 * 1.3; xx < x + w; xx += 2.6) { c.lineWidth = 0.2; c.beginPath(); c.moveTo(xx - 0.55, yy); c.lineTo(xx + 0.55, yy); c.moveTo(xx, yy - 0.55); c.lineTo(xx, yy + 0.55); c.stroke(); } }
  else { c0.fillRect(x, y, w, h); for (let i = 0; i < w * h * 0.1; i++) circ(c0, x + r() * w, y + r() * h, 0.14 + r() * 0.2, { f: '#fff' }); }
  c0.restore();
}
function coluna(c0, n, sem) {                                  // a coluna das 8 camadas na borda esquerda; a camada da página fica marcada com uma seta
  const x = 5.6, w = 3.4, y0 = 6.4, hh = (H - 12.8) / 8, c = mao(c0, sem, { tremor: 0.04 });
  for (let k = 0; k < 8; k++) { const y = y0 + k * hh; litho(c0, x, y, w, hh, k, sem); c.strokeStyle = '#000'; c.lineWidth = 0.3; c.strokeRect(x, y, w, hh); }
  const ya = y0 + (n - 1) * hh + hh / 2; c0.fillStyle = '#000'; c0.beginPath(); c0.moveTo(x + w + 0.6, ya); c0.lineTo(x + w + 2.6, ya - 1.4); c0.lineTo(x + w + 2.6, ya + 1.4); c0.closePath(); c0.fill();
}
function regua(c0, sem) {                                      // régua de profundidade na borda direita
  const c = mao(c0, sem + 5, { tremor: 0.03 }), x = W - 5.8; c.lineWidth = 0.3; c.strokeStyle = '#000'; c.beginPath(); c.moveTo(x, 6.4); c.lineTo(x, H - 6.4); c.stroke();
  for (let y = 6.4, i = 0; y <= H - 6.4; y += 1.5, i++) { c.lineWidth = i % 5 === 0 ? 0.3 : 0.16; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (i % 5 === 0 ? 2.4 : 1.2), y); c.stroke(); }
}
function pele(sem) {
  const S = {
    MI, bot: 94.0, indNum: 5.0, wRef: 20.0, titF: { f: BIG, w: 900 }, cx: (s) => s.toUpperCase(), hImg: { p2: 16, p3: 13, p4: 16 }, nameT6: 2.8,
    fonts: { corpo: NAR, corpoW: 600, mono: MONO, sel: BIG, selW: 800, entre: 1.27 },
    nomes: { p2: 'VERSOS', p2t: 'CAMADA DE SUPERFÍCIE', p3: 'NOTA', p4: 'REFRÃO', p5: 'REFERÊNCIAS', p6: 'FAIXAS', p6t: ['PERFIL DE', 'FAIXAS'], p7: 'JOGOS', p7t: 'OITO JOGOS + ENTRADA', p8: 'ENTREGA', p8t: 'FUNDO DO FURO' },
    cab(pg, n, nome) {
      const c = pg.ctx; coluna(c, n, sem); regua(c, sem);
      const m = mao(c, sem + n, { tremor: 0.04 }); ret(m, MI, 9.2, 8.4, 6.4, { s: '#000', lw: 0.45 }); litho(c, MI + 0.5, 9.7, 7.4, 5.4, n - 1, sem);
      T(c, 'CAMADA 0' + n, MI + 10.4, 13.9, { f: BIG, w: 900, t: 5.4 }); T(c, nome, W - MI, 14.0, { f: MONO, t: 1.6, a: 'r' }); m.save(); lin(c, MI, 17.6, W - MI, 17.6, 0.18, [0.5, 0.6]); m.restore();
      T(c, '0' + n + ' / 08', MI, 21.0, { f: MONO, t: 1.5 }); return 24.2;
    },
    tit(c, s, ytop, o = {}) {
      const oo = { f: BIG, w: 900 }, ww = o.w_ || CW, str = s.toUpperCase(), t = Math.min(o.tmax || 12, 10 * ww / larg(c, str, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
      T(c, str, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: str, o: { ...oo, t } };
    },
    regua(c, y) { const m = mao(c, 11 + (y * 10 | 0), { tremor: 0.03 }); m.lineWidth = 0.7; m.strokeStyle = '#000'; m.beginPath(); m.moveTo(MI, y); m.lineTo(W - MI, y); m.stroke(); for (let x = MI + 1.2; x < W - MI; x += 3.0) { m.lineWidth = 0.2; m.beginPath(); m.moveTo(x, y); m.lineTo(x, y + 1.1); m.stroke(); } },
    num(c, x, y, n, s = 2.5) { ret(c, x, y, s, s, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: BIG, w: 800, t: s * 0.9 }) / 2, { f: BIG, w: 800, t: s * 0.9, a: 'c', c: '#fff' }); },
    janela(pg, id, x, y, w, h, o = {}) {
      const c = pg.ctx, m = mao(c, 7 + (x * 3 + y | 0), { tremor: 0.05 });
      if (o.disco) { gravura(pg, id, x, y, w, h, { ...LIN, lpi: 44, foco: [0.5, 0.5], mask: 'circ' }); m.lineWidth = 0.5; m.strokeStyle = '#000'; m.beginPath(); m.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); m.stroke(); return; }
      gravura(pg, id, x, y, w, h, { ...LIN, ...o }); m.strokeStyle = '#000'; m.lineWidth = 0.9; m.beginPath(); m.moveTo(x - 0.8, y); m.lineTo(x + w + 0.8, y); m.moveTo(x - 0.8, y + h); m.lineTo(x + w + 0.8, y + h); m.stroke();
      m.lineWidth = 0.3; m.beginPath(); m.moveTo(x, y); m.lineTo(x, y + h); m.moveTo(x + w, y); m.lineTo(x + w, y + h); m.stroke(); if (w > 24) { litho(c, x + w - 9.4, y + h - 3.2, 9.4, 3.2, 3, sem); m.lineWidth = 0.3; m.strokeRect(x + w - 9.4, y + h - 3.2, 9.4, 3.2); }
    },
    quadro(c, x, y, w, h) { const m = mao(c, 3 + (x | 0), { tremor: 0.04 }); m.lineWidth = 0.55; m.strokeStyle = '#000'; m.strokeRect(x, y, w, h); litho(c, x, y + h - 1.4, w, 1.4, 4, sem); m.lineWidth = 0.25; m.strokeRect(x, y + h - 1.4, w, 1.4); },
    barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { if (i < n) litho(c, x + i * cw, y, cw - 0.3, h, i % 8, sem); ret(c, x + i * cw, y, cw - 0.3, h, { s: '#000', lw: 0.2 }); } },
    chave(c, x, y, w, h, fim) {
      ret(c, x, y, w, h, { f: '#000' }); T(c, 'CHAVE PIX · CELULAR', x + w / 2, y + 3.2, { f: MONO, t: 1.5, a: 'c', c: '#fff', sp: 0.1 });
      T(c, PIX.chave, x + w / 2, y + 8.5, { f: BIG, w: 900, t: 5.4, a: 'c', c: '#fff' }); P(c, fim, x + 1.5, y + 11.2, w - 3, { f: NAR, w: 700, t: 1.9, a: 'c', eq: true, ent: 1.2, c: '#fff' });
    },
    rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.45, (CW + 2) / larg(c, s, { f: MONO, t: 1 })); T(c, s, W / 2, 97.4, { f: MONO, t, a: 'c' }); },
    tempo6(c, x, y, w, h, f, i) { const L = w * (DUR[i] || MAIOR * 0.5) / MAIOR; if (DUR[i]) { litho(c, x, y + 0.1, L, h - 0.2, i + 1, sem); ret(c, x, y + 0.1, L, h - 0.2, { s: '#000', lw: 0.25 }); } else ret(c, x, y + 0.1, L, h - 0.2, { s: '#000', lw: 0.25, dash: [0.6, 0.6] }); },
    legTempo: 'a largura da camada é o tempo da faixa',
    faixa(c, x, y, w, h, f, i) { if (f.bpm) { litho(c, x, y + 0.6, w * f.bpm / 130, h - 1.2, i + 1, sem); ret(c, x, y + 0.6, w * f.bpm / 130, h - 1.2, { s: '#000', lw: 0.25 }); } else { ret(c, x, y + 0.6, w * 0.55, h - 1.2, { s: '#000', lw: 0.25, dash: [0.6, 0.6] }); } },
  };
  return S;
}

function capa(ed, pg) {
  const c = pg.ctx, g = ed.g, sem = ed.semente; coluna(c, 1, sem); regua(c, sem);
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, MI + 2.0, 11.4, { f: MONO, t: 1.7, sp: 0.06 });
  const o = { f: BIG, w: 900 }; let t = Math.min(14, 10 * CW / larg(c, T1, { ...o, t: 10 })), cap = capH(c, { ...o, t });
  T(c, T1, MI, 14.4 + cap, { ...o, t }); T(c, T2, MI, 14.4 + 2 * cap + vao(c, { s: T1, o: { ...o, t } }, { s: T2, o: { ...o, t } }, 2.6), { ...o, t });
  const yi = 14.4 + 2 * cap + 7.0, hi = 96 - yi - 16; pele(sem).janela(pg, g.capa, MI, yi, CW, hi, { foco: [0.5, 0.5] });
  const yb = yi + hi + 4.4; T(c, 'PERFIL DE', MI, yb + 3.0, { f: BIG, w: 800, t: 3.6 }); T(c, 'SONDAGEM', MI, yb + 7.2, { f: BIG, w: 900, t: 5.0 });
  T(c, 'CAMADA 01', W - MI, yb + 7.2, { f: MONO, t: 2.0, a: 'r' }); T(c, LUGAR.toUpperCase(), W - MI, yb + 3.0, { f: MONO, t: 1.3, a: 'r' });
  const cr = credito(g.capa); T(c, cr, W / 2, 97.4, { f: MONO, t: Math.min(1.3, (CW + 2) / larg(c, cr, { f: MONO, t: 1 })), a: 'c' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, sem = ed.semente, o = { f: BIG, w: 900 }, m = mao(c, sem, { tremor: 0.07 });
  // coluna de camadas à esquerda (cada uma leva uma das frases do pôster) e régua à direita
  const cx = 12, cw = 30, y0 = 12, hh = (198 - y0) / 8;
  for (let k = 0; k < 8; k++) { const y = y0 + k * hh; litho(c, cx, y, cw, hh, k, sem); m.lineWidth = 0.6; m.strokeStyle = '#000'; m.strokeRect(cx, y, cw, hh); ret(c, cx + 2, y + hh / 2 - 4.2, 12.5, 8.4, { f: '#fff', s: '#000', lw: 0.4 }); T(c, String(k + 1), cx + 8.25, y + hh / 2 + capH(c, { ...o, t: 7 }) / 2, { ...o, t: 7, a: 'c' }); }
  m.lineWidth = 0.6; m.beginPath(); m.moveTo(284, 12); m.lineTo(284, 198); m.stroke(); for (let y = 12, i = 0; y <= 198; y += 3, i++) { m.lineWidth = i % 5 === 0 ? 0.55 : 0.25; m.beginPath(); m.moveTo(284, y); m.lineTo(284 - (i % 5 === 0 ? 5 : 2.4), y); m.stroke(); }
  const x0 = 50, w0 = 224; const tw = w0, t = Math.min(10 * tw / larg(c, POSTER.titulo, { ...o, t: 10 }), 10 * 36 / capH(c, { ...o, t: 10 })), cap = capH(c, { ...o, t }); T(c, POSTER.titulo, x0, 14 + cap, { ...o, t });
  T(c, POSTER.vida, x0 + 0.5, 14 + cap + 5.4, { f: MONO, t: 2.6 }); const yi = 14 + cap + 10; m.lineWidth = 1.2; m.beginPath(); m.moveTo(x0, yi - 2); m.lineTo(x0 + w0, yi - 2); m.stroke();
  const ih = 100, iw = 138; gravura(pg, id, x0, yi, iw, ih, { ...LIN, lpi: 40, foco: [0.5, 0.5] }); m.lineWidth = 1.0; m.strokeRect(x0, yi, iw, ih); T(c, credito(id), x0, yi + ih + 5, { f: MONO, t: 2.1 });
  const ex = x0 + iw + 6, ew = w0 - iw - 6, eh = (ih - 3 * 3) / 4; POSTER.ordem.forEach((fr, i) => {
    const y = yi + i * (eh + 3); m.lineWidth = 0.9; m.strokeRect(ex, y, ew, eh); litho(c, ex, y, 11, eh, i, sem); m.lineWidth = 0.5; m.strokeRect(ex, y, 11, eh);
    let tf = 8.2; for (; tf > 3.4; tf -= 0.3) if (larg(c, fr, { ...o, t: tf }) <= ew - 17) break; T(c, fr, ex + 15, y + eh / 2 + capH(c, { ...o, t: tf }) / 2, { ...o, t: tf });
  });
  const vy = yi + ih + 11, bw = w0; m.lineWidth = 0.8; m.strokeRect(x0, vy, bw, 198 - vy - 2); const por = bw / Math.max(1, vs.length);
  vs.forEach((v, i) => { P(c, textoV(v), x0 + 5 + i * por, vy + 10, por - 10, { f: NAR, w: 600, t: 6.0, ent: 1.16 }); });
  if (!vs.length) T(c, POSTER.carimbo, x0 + bw / 2, vy + 14, { ...o, t: 10, a: 'c' });
  return pg;
}

const KS = {};
export default {
  id: 'sondagem', nome: 'Perfil de Sondagem',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const sem = ed.semente || 1, K = KS[sem] || (KS[sem] = paginas(pele(sem))), pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
