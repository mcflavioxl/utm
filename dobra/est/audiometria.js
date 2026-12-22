// AUDIOMETRIA · estética exclusiva de EU GRITO, MAS TÁ INAUDÍVEL (2015–2018). O exame é do ouvido da cidade, não da voz do MC.
// Convenções reais do audiograma: frequência de 125 a 8.000 Hz na horizontal, nível de audição de -10 a 120 dB na vertical (para baixo = mais forte),
// cada oitava com o tamanho de 20 dB, O = orelha direita, X = orelha esquerda. No pôster, as quatro frases vão do sussurro ao grito:
// vazadas acima do limiar (não ouvidas); só a última, a coletiva, passa do limiar e sai cheia.
import { pagina, T, larg, capH, ret, lin, circ, poli, PAG } from '../motor/base.js';
import { hachura } from './kit.js';
import { traco } from './prancha.js';
import { W as LARG, titulo, creditoEm, estetica, FONE } from './pele.js';
import { gravura, P } from '../motor/base.js';
import { FORMATO, POSTER, OBRA_ID } from '../dados/fixos.js';
import { OBRA } from '../dados/obra.js';
const AN = 'Anton', STM = 'Share Tech Mono', MONO = 'IBM Plex Mono', NAR_ = 'Archivo Narrow', W = PAG.W, H = PAG.H;
const HZ = ['125', '250', '500', '1000', '2000', '4000', '8000'];
export function grade(c, x0, y0, u, o = {}) {
  const lw = o.lw || 0.12, X = (i) => x0 + i * u, Y = (db) => y0 + (db + 10) * u / 20, x1 = X(6), y1 = Y(120), ft = { f: STM, t: o.t || 1.7 };
  for (let i = 0; i <= 6; i++) { lin(c, X(i), y0, X(i), y1, i % 6 ? lw : lw * 3.4); T(c, HZ[i], X(i), y0 - ft.t * 0.55, { ...ft, a: 'c' }); if (i > 1 && i < 6) lin(c, X(i) + u * 0.585, y0, X(i) + u * 0.585, y1, lw * 0.7, [lw * 3, lw * 4]); }
  for (let d = -10; d <= 120; d += 10) { lin(c, x0, Y(d), x1, Y(d), d === -10 || d === 120 ? lw * 3.4 : lw); if (d % 20 === 0 || d === -10) T(c, String(d), x0 - ft.t * 0.45, Y(d) + ft.t * 0.33, { ...ft, a: 'r' }); }
  return { X, Y, x1, y1, u };
}
const bola = (c, x, y, s, lw) => circ(c, x, y, s, { f: '#fff', s: '#000', lw });
const xis = (c, x, y, s, lw) => { lin(c, x - s, y - s, x + s, y + s, lw); lin(c, x - s, y + s, x + s, y - s, lw); };
function curva(c, G, dbs, marca, s, lw, dash) {
  const pts = dbs.map((d, i) => [G.X(i), G.Y(d)]); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [e, f] = pts[i], L = Math.hypot(e - a, f - b), k = s * 1.5 / L; lin(c, a + (e - a) * k, b + (f - b) * k, e - (e - a) * k, f - (f - b) * k, lw, dash); }
  pts.forEach(([x, y]) => marca(c, x, y, s, lw * 1.35));
}
// a frase que grita e some: cada letra menor que a anterior, centradas na mesma linha (envelope de um som que decai)
function decai(c, s, x, y, w, alto, fim, o = {}) {
  const ch = [...s], n = ch.length, q = Math.pow(fim / alto, 1 / (n - 1)), t = (i) => alto * Math.pow(q, i), f = { f: AN, ...o }, sp = 0.045;
  const tot = ch.reduce((a, k, i) => a + larg(c, k === ' ' ? 'i' : k, { ...f, t: t(i) }) + sp * t(i), 0), sx = w / tot; let xx = x;
  ch.forEach((k, i) => { const ti = t(i), ww = (larg(c, k === ' ' ? 'i' : k, { ...f, t: ti }) + sp * ti) * sx; if (k !== ' ') T(c, k, xx, y + capH(c, { ...f, t: ti }) / 2, { ...f, t: ti, sx }); xx += ww; });
}
export function capa(ed, pg) {
  const c = pg.ctx, G = grade(c, 13.6, 12.6, 8.95, { t: 1.6 }), ano = (OBRA && OBRA.ano) || '';
  T(c, 'dB', 7.0, 12.0, { f: STM, t: 1.5 }); T(c, 'frequência em Hz · nível de audição em dB', G.x1, 8.6, { f: STM, t: 1.4, a: 'r' });
  hachura(c, G.X(0), G.Y(20), G.X(6) - G.X(0), 0.01, 1);
  curva(c, G, [5, 10, 5, 0, 10, 5, 10], bola, 1.15, 0.3); curva(c, G, [105, 105, 110, 110, 105, 115, 110], xis, 1.15, 0.3, [1.2, 0.8]);
  ret(c, G.X(0) + 0.4, G.Y(27), G.X(6) - G.X(0) - 0.8, G.Y(89) - G.Y(27), { f: '#fff' });
  decai(c, 'EU GRITO, MAS TÁ INAUDÍVEL', G.X(0) + 1.2, G.Y(58), 6 * G.u - 2.4, 31, 1.5);
  for (const d of [27, 89]) lin(c, G.X(0), G.Y(d), G.X(6), G.Y(d), 0.12, [0.5, 0.9]);
  const y = G.y1 + 5.4, l = 13.6; ret(c, l, y - 2.6, 53.7, 15.6, { s: '#000', lw: 0.4 }); lin(c, l + 25.6, y - 2.6, l + 25.6, y + 13, 0.16); lin(c, l, y + 2.2, l + 53.7, y + 2.2, 0.16);
  T(c, 'PACIENTE', l + 1.4, y + 0.6, { f: STM, t: 1.7 }); T(c, 'A CIDADE', l + 11.0, y + 0.7, { f: AN, t: 2.8 }); T(c, 'EXAME', l + 27.0, y + 0.6, { f: STM, t: 1.7 }); T(c, ano, l + 34.6, y + 0.7, { f: AN, t: 2.8 });
  bola(c, l + 3.2, y + 5.6, 1.1, 0.4); T(c, 'orelha direita', l + 6.0, y + 6.2, { f: MONO, t: 1.75 }); xis(c, l + 3.2, y + 9.6, 1.1, 0.4); T(c, 'orelha esquerda', l + 6.0, y + 10.2, { f: MONO, t: 1.75 });
  T(c, 'limiar normal', l + 27.0, y + 6.2, { f: MONO, w: 700, t: 1.75 }); T(c, 'sem resposta', l + 27.0, y + 10.2, { f: MONO, w: 700, t: 1.75 });
  T(c, 'flávio XL', 13.6, 97.4, { f: AN, t: 3.6 }); T(c, FORMATO, W - 6.9, 97.2, { f: STM, t: 1.6, a: 'r' }); void H; void poli;
}
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, x0 = 17, y0 = 15, larguraG = 268; void OBRA_ID;
  // oitavas mais largas que no papel oficial (o pôster é deitado): a escala em dB continua certa; por isso a proporção 20 dB = 1 oitava não vale aqui
  const alt = 168, Y = (db) => y0 + (db + 10) * alt / 130, X = (i) => x0 + i * larguraG / 6, ft = { f: STM, t: 3.6 };
  for (let i = 0; i <= 6; i++) { lin(c, X(i), y0, X(i), y0 + alt, i % 6 ? 0.2 : 0.8); T(c, HZ[i] + (i === 6 ? ' Hz' : ''), X(i), y0 - 2, { ...ft, a: i === 6 ? 'r' : i ? 'c' : 'l' }); }
  for (let d = -10; d <= 120; d += 10) { lin(c, x0, Y(d), x0 + larguraG, Y(d), d === -10 || d === 120 ? 0.8 : 0.2); if (d % 20 === 0) T(c, String(d), x0 - 1.4, Y(d) + 1.2, { ...ft, a: 'r' }); }
  // limiar da cidade: curva com X; daqui para cima não se ouve
  const lim = [84, 82, 86, 83, 85, 82, 84], pts = lim.map((d, i) => [X(i), Y(d)]);
  const fr = POSTER.ordem, faixasDb = [[-2, 12], [18, 38], [44, 74], [90, 118]], oc = 0.55;
  fr.forEach((s, i) => {
    const [a, b] = faixasDb[i], h = Y(b) - Y(a), oo = { f: AN }, cap1 = capH(c, { ...oo, t: 10 }) / 10, t = h / cap1, w = larg(c, s, { ...oo, t }), wm = i === 3 ? larguraG - 10 : larguraG * [0.42, 0.58, 0.86][i], sx = Math.min(1.12, wm / w), x = i === 3 ? x0 + (larguraG - w * sx) / 2 : x0 + 7, yb = Y(b);
    ret(c, x - 2.2, Y(a) - (i ? 3.4 : 2.6), w * sx + 4.4, h + (i ? 6.6 : 4.6), { f: '#fff' });
    if (i < 3) T(c, s, x, yb, { ...oo, t, sx, c: 'none', ct: { w: [0.32, 0.42, oc][i] } }); else T(c, s, x, yb, { ...oo, t, sx });
  });
  for (let i = 1; i < pts.length; i++) lin(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 0.9, [3.2, 2.2]);
  pts.forEach(([x, y]) => { ret(c, x - 3.4, y - 3.4, 6.8, 6.8, { f: '#fff' }); xis(c, x, y, 2.6, 1.0); });
  const r1 = 'LIMIAR DA CIDADE', o1 = { f: STM, t: 3.6 }, w1 = larg(c, r1, o1) + 3, xm = X(3.5); ret(c, xm - w1 / 2, Y(84) - 2.8, w1, 5.0, { f: '#fff' }); T(c, r1, xm, Y(84) + 0.9, { ...o1, a: 'c' }); ret(c, x0, y0, larguraG, alt, { s: '#000', lw: 0.8 });
  T(c, 'EU GRITO, MAS TÁ INAUDÍVEL', x0, 194, { f: AN, t: 8.4 }); T(c, POSTER.vida, x0 + larguraG, 194, { f: MONO, w: 700, t: 5.4, a: 'r' }); T(c, 'vazada: abaixo do limiar, ninguém ouviu · cheia: passou', x0 + larguraG, 199.6, { f: STM, t: 3.0, a: 'r' }); T(c, 'flávio XL · ' + ((OBRA && OBRA.ano) || ''), x0, 199.8, { f: STM, t: 3.4 });
  return pg;
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Cada página tem um volume em dB na régua do alto; o grito (p4) é a mais alta e a que tem a letra maior.
const MI = 8.4, CW = LARG - 2 * MI, NIVEL = { 2: 30, 3: 40, 4: 110, 5: 60, 6: 50, 7: 70, 8: 20 }; let NV = 30;
const PON = { trat: 'pontos', lpi: 50, ang: 45, ganho: 0.95 };
const eixoX = (c, x, y, w, n, a = 0.8) => { for (let i = 0; i <= n; i++) lin(c, x + w * i / n, y, x + w * i / n, y + (i % 2 ? a * 0.6 : a), 0.16); };
const S = {
  MI, bot: 92.6, indNum: 5.6, wRef: 20.0, titF: { f: AN }, cx: (s) => s.toUpperCase(), hImg: { p3: 13.5, p4: 15 }, nameT6: 2.4, dyInfo6: 4.15, gx6: 29.0,
  fonts: { corpo: NAR_, corpoW: 600, mono: STM, sel: STM, selW: 400, entre: 1.26 },
  nomes: { p2: 'VOZ', p3: 'LAUDO', p4: 'GRITO', p5: 'ESCUTA', p6: 'ESTÍMULOS', p6t: ['FAIXAS', 'TESTADAS'], p7: 'RESPOSTAS', p7t: 'OITO RESPOSTAS + ENTRADA', p8: 'RETORNO', p8t: 'AUMENTE O SOM' },
  cab(pg, n, nome) {
    const c = pg.ctx, X = (d) => MI + (d + 10) / 130 * CW; NV = NIVEL[n]; lin(c, MI, 9.6, LARG - MI, 9.6, 0.5);
    for (let d = -10; d <= 120; d += 10) { lin(c, X(d), 9.6, X(d), 9.6 + (d % 20 ? 1.0 : 1.7), 0.2); if (d % 20 === 0) T(c, String(d), X(d), 13.0, { f: STM, t: 1.5, a: 'c' }); }
    ret(c, MI, 8.0, X(NV) - MI, 1.35, { f: '#000' }); poli(c, [[X(NV) - 1.3, 5.7], [X(NV) + 1.3, 5.7], [X(NV), 7.9]], { f: '#000' });
    ret(c, MI, 15.2, CW, 5.6, { s: '#000', lw: 0.4 }); lin(c, LARG - MI - 13.4, 15.2, LARG - MI - 13.4, 20.8, 0.16); T(c, nome, MI + 1.8, 19.4, { f: AN, t: 3.5 }); T(c, NV + ' dB', LARG - MI - 1.6, 19.3, { f: STM, t: 2.9, a: 'r' }); T(c, 'p. ' + n, LARG - MI - 14.8, 19.2, { f: STM, t: 1.9, a: 'r' }); return 24.4;
  },
  tit: (c, s, y, o = {}) => titulo(c, s.toUpperCase(), MI, y, o.w_ || CW, { f: AN }, (o.tmax || 10) * (NV > 100 ? 1.5 : 1)),
  regua(c, y) { lin(c, MI, y, LARG - MI, y, 0.5); eixoX(c, MI, y, CW, 24, 1.0); },
  num(c, x, y, n, s = 2.5) { const m = s / 2; if (typeof n !== 'number') { circ(c, x + m, y + m, m * 0.96, { f: '#000' }); return; } if (n % 2) { circ(c, x + m, y + m, m * 0.96, { f: '#fff', s: '#000', lw: 0.34 }); T(c, String(n), x + m, y + m + capH(c, { f: STM, t: s * 0.72 }) / 2, { f: STM, t: s * 0.72, a: 'c' }); } else { xis(c, x + m * 0.86, y + m, m * 0.72, 0.36); T(c, String(n), x + s * 0.98, y + s * 0.56, { f: STM, t: s * 0.62 }); } },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...PON, lpi: 60, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.6 }); return; }
    gravura(pg, id, x, y, w, h, { ...PON, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); const nx = Math.max(4, Math.round(w / 5)), ny = Math.max(2, Math.round(h / 5)); for (let i = 0; i <= nx; i++) lin(c, x + w * i / nx, y + h, x + w * i / nx, y + h + 0.9, 0.16); for (let i = 0; i <= ny; i++) lin(c, x - 0.9, y + h * i / ny, x, y + h * i / ny, 0.16);
  },
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); eixoX(c, x, y + h, w, 12, 0.9); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const a = h * (0.22 + 0.78 * i / 15); ret(c, x + i * cw + 0.25, y + h - a, cw - 0.55, a, i < n ? { f: '#000' } : { s: '#000', lw: 0.16 }); } },   // o volume subindo
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { s: '#000', lw: 0.6 }); lin(c, x + 8.6, y, x + 8.6, y + h, 0.2); circ(c, x + 4.3, y + 4.3, 1.7, { s: '#000', lw: 0.5 }); xis(c, x + 4.3, y + h - 4.3, 1.5, 0.55); lin(c, x, y + h / 2, x + 8.6, y + h / 2, 0.16);
    const tx = x + 10.2, tw = w - 11.6; T(c, 'CHAVE PIX · CELULAR', tx, y + 3.6, { f: STM, t: 1.8 }); T(c, FONE, tx, y + 8.7, { f: AN, t: Math.min(5.2, 10 * tw / larg(c, FONE, { f: AN, t: 10 })) }); P(c, fim, tx, y + 11.0, tw, { f: NAR_, w: 600, t: 1.5, ent: 1.16 });
  },
  rodape(pg, id, y) { creditoEm(pg.ctx, id, MI, y || 98.2, CW, { f: STM }, 1.4); },
  faixa(c, x, y, w, h, f) { traco(c, f.t, x + 0.5, y + 0.1, w - 1, h - 0.4, { lw: 0.3, r: 0.36 }); },
  legenda6: 'traço: vogais do título, i no alto e u embaixo; ponto cheio na tônica',
};
export default estetica('audiometria', 'Audiometria', { S, capa, poster });
