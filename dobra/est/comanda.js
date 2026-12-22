// COMANDA · estética exclusiva de PRATO RASO SUBURBANO (2020). Comanda de botequim, prato riscado de faca e a coluna VALOR em branco:
// a conta de "Quanto Vale Uma Vida" ninguém preenche. Faixas e tempos vêm da descrição do vídeo.
import { T, larg, capH, ret, lin, circ, poli, rng, PAG } from '../motor/base.js';
import { mao } from '../motor/mao.js';
import { traca } from './trilho.js';
import { FAIXAS, FORMATO, POSTER } from '../dados/fixos.js';
import { pagina, P, gravura } from '../motor/base.js';
import { arcoTexto } from './comum.js';
import { linhasV, textoV, VERSOS } from '../dados/conteudo.js';
import { W as LARG, titulo, creditoEm, estetica, fechaLados, FONE } from './pele.js';
import { EMB2 } from '../motor/emblemas2.js';
import { MOTIVOS2 } from '../motor/ornatos2.js';
const AL = 'Alfa Slab One', STM = 'Share Tech Mono', MARC = 'Covered By Your Grace', NAR = 'Archivo Narrow', W = PAG.W, H = PAG.H;
function prato(c, cx, cy, R, r) {
  circ(c, cx, cy, R, { f: '#fff', s: '#000', lw: 0.7 }); circ(c, cx, cy, R * 0.965, { s: '#000', lw: 0.14 }); circ(c, cx, cy, R * 0.70, { s: '#000', lw: 0.34 }); circ(c, cx, cy, R * 0.67, { s: '#000', lw: 0.12 });
  for (let i = 0; i < 84; i++) { const a = r() * 6.283, d = R * 0.62 * Math.sqrt(r()), x = cx + d * Math.cos(a), y = cy + d * Math.sin(a), g = -0.5 + (r() - 0.5) * 1.3 + (r() < 0.22 ? 1.5 : 0), l = 1.4 + r() * 7; const x2 = x + Math.cos(g) * l, y2 = y + Math.sin(g) * l; if (Math.hypot(x2 - cx, y2 - cy) < R * 0.66) lin(c, x, y, x2, y2, 0.06 + r() * 0.17); }
}
function garfo(c, x, y, h) { for (let i = 0; i < 4; i++) ret(c, x - 1.8 + i * 1.04, y, 0.5, h * 0.24, { f: '#000' }); poli(c, [[x - 1.8, y + h * 0.23], [x + 1.82, y + h * 0.23], [x + 0.6, y + h * 0.36], [x + 0.5, y + h], [x - 0.5, y + h], [x - 0.6, y + h * 0.36]], { f: '#000' }); }
function faca(c, x, y, h) { poli(c, [[x - 0.9, y], [x + 0.9, y + h * 0.1], [x + 0.9, y + h * 0.5], [x - 0.9, y + h * 0.5]], { f: '#000' }); ret(c, x - 0.62, y + h * 0.51, 1.24, h * 0.49, { f: '#000' }); }
export function capa(ed, pg) {
  const c0 = pg.ctx, c = mao(c0, 11, { tremor: 0.05, pressao: 0.25 }), r = rng((ed.semente || 1) * 3 + 1), X = 6.6, L = W - 13.2, cx = W / 2, cy = 32.2, R = 25.4;
  prato(c, cx, cy, R, r); garfo(c0, X + 2.4, cy - 17, 34); faca(c0, X + L - 2.2, cy - 17, 34);
  // letreiro de boteco: letra pesada com sombra riscada
  [['PRATO RASO', cy + 1.0, L + 0.6], ['SUBURBANO', cy + 12.4, L - 1.6]].forEach(([s, y, w]) => { const o = { f: AL }, t = 10 * w / larg(c0, s, { ...o, t: 10 }), oo = { ...o, t, a: 'c' }; for (let k = 6; k > 0; k--) T(c0, s, cx + k * 0.16, y + k * 0.16, { ...oo, c: k % 2 ? '#000' : '#fff' }); T(c0, s, cx, y, { ...oo, ct: { w: 0.9, c: '#fff' } }); T(c0, s, cx, y, oo); });
  // comanda
  const yt = 60.4, hl = 4.55, n = FAIXAS.length, x1 = X + 9.2, x2 = X + L - 13.4; ret(c0, X, yt, L, 4.0, { f: '#000' });
  [['HORA', X + 1.2, 'l'], ['PEDIDO', x1 + 1.2, 'l'], ['VALOR', X + L - 1.4, 'r']].forEach(([s, x, a]) => T(c0, s, x, yt + 2.8, { f: STM, t: 1.9, c: '#fff', a }));
  FAIXAS.forEach((f, i) => { const y = yt + 4.0 + i * hl; T(c0, (f.info || '').split(' ')[0], X + 1.2, y + 3.3, { f: STM, t: 2.1 }); const o = { f: MARC, t: 4.0 }, t = Math.min(4.0, 4.0 * (x2 - x1 - 2) / larg(c0, f.t, o)); T(c0, f.t, x1 + 1.2, y + 3.5, { ...o, t }); lin(c0, X, y + hl, X + L, y + hl, 0.14); if (/vale/i.test(f.t)) { const p = []; for (let k = 0; k <= 44; k++) { const a = k / 40 * 6.283 - 1.2; p.push([x2 + 6.6 + (5.9 + k * 0.012) * Math.cos(a), y + 2.35 + 2.5 * Math.sin(a)]); } traca(c, p, 0.42); } });
  const yb = yt + 4.0 + n * hl; ret(c0, X, yt, L, 4.0 + (n + 1) * hl, { s: '#000', lw: 0.45 }); lin(c0, x1, yt, x1, yb, 0.14); lin(c0, x2, yt, x2, yb + hl, 0.14); T(c0, 'TOTAL', x2 - 1.4, yb + 3.4, { f: STM, t: 2.4, a: 'r' });
  T(c0, 'flávio XL', X, 98.2, { f: AL, t: 3.5 }); T(c0, FORMATO + ' · 15/05/2020', X + L, 98.0, { f: STM, t: 1.7, a: 'r' });
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Bloco de comanda: picote em cima, mesa e número, toalha xadrez embaixo atravessando a dobra. O que é valor fica em branco.
const MI = 8.6, CW = LARG - 2 * MI, TAU = Math.PI * 2, OPR = { trat: 'pontos', lpi: 34, ang: 30, ganho: 0.98 }; let VER = 0;
const letreiro = (c, s, x, y, o) => { if (o.t > 4.6) { const k0 = o.t * 0.024; for (let k = 5; k > 0; k--) T(c, s, x + k * k0, y + k * k0, { ...o, c: k % 2 ? '#000' : '#fff' }); T(c, s, x, y, { ...o, ct: { w: o.t * 0.1, c: '#fff' } }); } T(c, s, x, y, o); };   // letra de boteco com sombra riscada
export function tampa(c, x, y, R, cheia, n = 17) { c.beginPath(); for (let k = 0; k < n; k++) { const a = TAU * k / n, b = TAU * (k + 1) / n, m = (a + b) / 2; k || c.moveTo(x + R * 0.86 * Math.cos(a), y + R * 0.86 * Math.sin(a)); c.quadraticCurveTo(x + R * 1.12 * Math.cos(m), y + R * 1.12 * Math.sin(m), x + R * 0.86 * Math.cos(b), y + R * 0.86 * Math.sin(b)); } c.closePath(); c.fillStyle = '#000'; c.fill(); if (!cheia) circ(c, x, y, R * 0.66, { f: '#fff' }); }
function serrilha(c, x0, x1, y, h = 0.8, d = 1.5, lw = 0.3) { const n = Math.round((x1 - x0) / d), p = []; for (let i = 0; i <= n * 2; i++) p.push([x0 + (x1 - x0) * i / (2 * n), y + (i % 2 ? h : 0)]); traca(c, p, lw); }
// papel rasgado: a foto acaba num recorte irregular e o branco da fibra aparece até a beira do papel
function rasga(c, x, y, w, h, r) {
  const lado = (n, f) => { const p = []; let v = r(); for (let i = 0; i <= n; i++) { v = Math.min(1, Math.max(0, v + (r() - 0.5) * 0.9)); p.push(f(i / n, v)); } return p; }, nx = Math.round(w / 0.9), ny = Math.round(h / 0.9), a = 0.55, b = 1.0;
  const dentro = [...lado(nx, (u, v) => [x + w * u, y + a + b * v]), ...lado(ny, (u, v) => [x + w - a - b * v, y + h * u]), ...lado(nx, (u, v) => [x + w * (1 - u), y + h - a - b * v]), ...lado(ny, (u, v) => [x + a + b * v, y + h * (1 - u)])];
  c.save(); c.beginPath(); c.rect(x - 0.6, y - 0.6, w + 1.2, h + 1.2); dentro.forEach(([p, q], i) => (i ? c.lineTo(p, q) : c.moveTo(p, q))); c.closePath(); c.fillStyle = '#fff'; c.fill('evenodd'); c.restore();
  const fora = [...lado(nx, (u, v) => [x + w * u, y + 0.35 * v]), ...lado(ny, (u, v) => [x + w - 0.35 * v, y + h * u]), ...lado(nx, (u, v) => [x + w * (1 - u), y + h - 0.35 * v]), ...lado(ny, (u, v) => [x + 0.35 * v, y + h * (1 - u)])]; poli(c, fora, { s: '#000', lw: 0.2, join: 'round' });
}
const S = {
  MI, bot: 90.6, indNum: 5.4, wRef: 20.0, titF: { f: AL }, cx: (s) => s.toUpperCase(), hImg: { p3: 15, p4: 17 }, nameT6: 2.9, uni6: true, dyInfo6: 4.7, pitMax6: 6.5, gx6: 37, qJogos: 15.4, dyJogos: 21.0,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.25 },
  nomes: { p2: 'PRATO DO DIA', p3: 'OBSERVAÇÃO', p4: 'O DE SEMPRE', p5: 'NA MESA', p6: 'PEDIDOS', p6t: ['O PEDIDO'], p7: 'ACOMPANHA', p7t: 'OITO PORÇÕES + ENTRADA', p8: 'A CONTA', p8t: 'FECHA A CONTA' },
  cab(pg, n, nome) {
    const c = pg.ctx; for (let x = 1.1; x < LARG; x += 2.2) circ(c, x, 6.6, 0.55, { s: '#000', lw: 0.2 }); lin(c, 0, 8.6, LARG, 8.6, 0.16, [0.9, 0.7]);
    const y = 10.2, h = 6.6; ret(c, MI, y, CW, h, { s: '#000', lw: 0.45 }); ret(c, MI, y, 12.4, h, { f: '#000' }); T(c, 'MESA', MI + 1.2, y + 2.3, { f: STM, t: 1.6, c: '#fff' }); T(c, String(n), MI + 11.4, y + h - 1.35, { f: AL, t: 5.4, a: 'r', c: '#fff' });
    const wn = 14.6, o = { f: AL }, t = Math.min(3.8, 10 * (CW - 12.4 - wn - 3.4) / larg(c, nome, { ...o, t: 10 })); T(c, nome, MI + 14.2, y + h / 2 + capH(c, { ...o, t }) / 2, { ...o, t }); lin(c, LARG - MI - wn, y, LARG - MI - wn, y + h, 0.16); T(c, 'COMANDA', LARG - MI - wn + 1.2, y + 2.3, { f: STM, t: 1.6 }); T(c, 'Nº ' + String(VER).padStart(3, '0'), LARG - MI - 1.2, y + h - 1.4, { f: STM, t: 2.9, a: 'r' });
    c.save(); c.beginPath(); c.rect(0, 95.8, LARG, 4.4); c.clip(); const q = 2.2, cols = Math.ceil(LARG / q) + 4, ini = lin0(n); for (let i = -1; i < cols; i++) for (let j = 0; j < 2; j++) { const X = (i + ini) * q, Y = 95.8 + j * q, ci = ((i % 2) + 2) % 2; if (ci && j) ret(c, X, Y, q, q, { f: '#000' }); else if (ci) for (let k = 0; k < 4; k++) ret(c, X, Y + (k + 0.25) * q / 4, q, q / 8, { f: '#000' }); else if (j) for (let k = 0; k < 4; k++) ret(c, X + (k + 0.25) * q / 4, Y, q / 8, q, { f: '#000' }); } c.restore();
    return 20.2;
  },
  tit: (c, s, y, o = {}) => titulo(c, s.toUpperCase(), MI, y, (o.w_ || CW) - 0.8, { f: AL }, (o.tmax || 10) * 0.86, letreiro),
  regua(c, y) { serrilha(c, MI, MI + CW, y - 0.3); },
  num(c, x, y, n, s = 2.5) { const R = s * 0.62; tampa(c, x + s / 2, y + s / 2, R, true); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: NAR, w: 700, t: s * 0.72 }) / 2, { f: NAR, w: 700, t: s * 0.72, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x + 0.9, y + 0.9, w - 1.8, h - 1.8, { ...OPR, lpi: 48, foco: [0.5, 0.5], mask: 'circ' }); for (const [q, lw] of [[w / 2, 0.55], [w / 2 - 0.7, 0.14], [w / 2 - 1.1, 0.3]]) circ(c, x + w / 2, y + h / 2, q, { s: '#000', lw }); return; }   // servida no prato
    gravura(pg, id, x, y, w, h, { ...OPR, ...o }); rasga(c, x, y, w, h, rng(Math.round(x * 31 + y * 17 + w)));
  },
  quadro(c, x, y, w, h) { c.save(); c.setLineDash([1.3, 0.8]); c.strokeStyle = '#000'; c.lineWidth = 0.4; c.strokeRect(x, y, w, h); c.restore(); for (const a of [x, x + w]) { circ(c, a, y + h / 2, 1.5, { f: '#fff' }); c.beginPath(); c.arc(a, y + h / 2, 1.5, a === x ? -Math.PI / 2 : Math.PI / 2, a === x ? Math.PI / 2 : Math.PI * 1.5); c.lineWidth = 0.4; c.strokeStyle = '#000'; c.stroke(); } },   // vale: recorte tracejado com o furo dos lados
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) tampa(c, x + (i + 0.5) * cw, y + 1.1, Math.min(1.12, cw * 0.44), i < n, 13); },
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { s: '#000', lw: 0.6 }); EMB2.comanda[1](c, x + 6.6, y + h / 2, 5.0, null, 0.22); lin(c, x + 13.0, y, x + 13.0, y + h, 0.16); const tx = x + 14.4, tw = w - 15.8;
    T(c, 'CHAVE PIX · CELULAR', tx, y + 3.4, { f: STM, t: 1.7 }); T(c, 'VALOR', x + w - 13.4, y + 3.4, { f: STM, t: 1.7, a: 'r' }); lin(c, x + w - 12.6, y + 3.6, x + w - 1.4, y + 3.6, 0.2); T(c, FONE, tx, y + 8.7, { f: AL, t: Math.min(4.9, 10 * tw / larg(c, FONE, { f: AL, t: 10 })) }); P(c, fim, tx, y + 11.1, tw, { f: NAR, w: 600, t: 1.42, ent: 1.16 });
  },
  rodape(pg, id) { creditoEm(pg.ctx, id, MI, 94.6, CW, { f: STM }, 1.4); },
  faixa(c, x, y, w, h, f) { ret(c, x + w - 10.4, y + 0.1, 10.4, 3.5, { s: '#000', lw: 0.24 }); for (let a = x; a < x + w - 11.4; a += 1.15) circ(c, a, y + 2.2, 0.17, { f: '#000' }); },
  legenda6: 'a caixa vazia é o valor da faixa: quem ouve preenche',
};
// a toalha continua na página ao lado: a contagem dos quadrados começa onde a página da esquerda parou
const lin0 = (n) => { const q = 2.2, x0 = n % 2 ? -LARG : 0; return (((x0 % (2 * q)) + 2 * q) % (2 * q)) / q - 2; };

// ───────────────────────── pôster: o prato ─────────────────────────
// Prato raso visto de cima. O nome corre na aba; no fundo, cada verso é um risco de faca: escrito fino, no sentido do corte, com o risco que continua até a beira.
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, r = rng((ed.semente || 1) * 7 + 3), cx = 148.5, cy = 105, R = 93, RI = R * 0.655, RB = 'Reenie Beanie', cm = mao(c, 21, { tremor: 0.07, pressao: 0.4 });
  // toalha nas quatro beiras, em listra fina
  for (const [x, y, w, h] of [[0, 0, 297, 9], [0, 201, 297, 9]]) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); MOTIVOS2.toalha(c, x, y, w, h, r, { lw: 0.2 }); c.restore(); }
  circ(c, cx, cy, R + 1.2, { f: '#fff' }); circ(c, cx, cy, R, { f: '#fff', s: '#000', lw: 1.5 }); circ(c, cx, cy, R - 2.4, { s: '#000', lw: 0.3 }); circ(c, cx, cy, R * 0.70, { s: '#000', lw: 0.8 }); circ(c, cx, cy, R * 0.678, { s: '#000', lw: 0.25 });
  const nome = ed.titulo_poster || 'PRATO RASO SUBURBANO', o1 = { f: AL, t: 14.6, sp: 0.03 }; arcoTexto(c, nome, cx, cy, R * 0.70 + 7.2, -Math.PI / 2, o1); arcoTexto(c, 'flávio XL · ' + FORMATO + ' · 2020', cx, cy, R * 0.70 + 15.6, Math.PI / 2, { f: AL, t: 8.2, cima: false });
  for (const a of [Math.PI * 0.86, Math.PI * 0.14]) tampa(c, cx + (R * 0.70 + 12.6) * Math.cos(a), cy + (R * 0.70 + 12.6) * Math.sin(a), 5.2, false, 21);
  // riscos soltos por baixo
  c.save(); c.beginPath(); c.arc(cx, cy, RI, 0, TAU); c.clip(); for (let i = 0; i < 190; i++) { const g = -0.36 + (r() < 0.3 ? 1.2 + (r() - 0.5) * 0.7 : (r() - 0.5) * 0.5), d = RI * Math.sqrt(r()), t = r() * TAU, l = 5 + r() * 26, x = cx + d * Math.cos(t), y = cy + d * Math.sin(t), k = 0.05 + r() * 0.13; poli(c, [[x - l / 2 * Math.cos(g), y - l / 2 * Math.sin(g)], [x - k * Math.sin(g), y + k * Math.cos(g)], [x + l / 2 * Math.cos(g), y + l / 2 * Math.sin(g)], [x + k * Math.sin(g), y - k * Math.cos(g)]], { f: '#000' }); }
  // os quatro versos grandes e os miúdos em volta, todos no sentido do corte
  c.translate(cx, cy); c.rotate(-0.36); const F = frases(ed), corda = (d) => 2 * Math.sqrt(Math.max(0, (RI - 2.5) * (RI - 2.5) - d * d)), usa = new Set(F), miudos = VERSOS.map((v) => textoV(v.id)).filter((s) => !usa.has(s) && s.length <= 52);
  const risco = (s, y, t, folga) => { const o = { f: RB, t }, w = larg(c, s, o), C = corda(Math.abs(y - t * 0.2) + t * 0.2), x0 = -w / 2 + (r() - 0.5) * Math.max(0, C - w - folga) * 0.7; T(c, s, x0, y, { ...o, ct: { w: t * 0.24, c: '#fff' } }); if (t > 9) T(c, s, x0, y, { ...o, ct: { w: t * 0.026, c: '#000' } }); T(c, s, x0, y, o); const yy = y - t * 0.17, k = t * 0.017; for (const [a, b] of [[x0 - 1.6, -C / 2 + r() * 3], [x0 + w + 1.6, C / 2 - r() * 3]]) if (Math.abs(b - a) > 3 && Math.abs(b) > Math.abs(a)) poli(c, [[a, yy - k], [a, yy + k], [b, yy + (r() - 0.5) * 0.8]], { f: '#000' }); };
  const alt = 15.2, y0 = -alt * (F.length - 1) / 2 + 4.6; F.forEach((s, i) => { const y = y0 + i * alt, C = corda(Math.abs(y - 4) + 4) - 6; risco(s, y, Math.min(21, 10 * C / larg(c, s, { f: RB, t: 10 })), 4); });
  let k = 0; for (const s of [-1, 1]) for (let j = 0; j < 7; j++) { const y = s < 0 ? y0 - alt * 0.86 - j * 4.9 : y0 + alt * (F.length - 1) + 6.6 + j * 4.9, C = corda(Math.abs(y) + 1) - 5; if (C < 26) break; const m = miudos.length ? miudos[k++ % miudos.length] : null; if (!m || k > miudos.length) break; risco(m, y, Math.min(5.6, 10 * C / larg(c, m, { f: RB, t: 10 })), 3); }
  c.restore();
  // talheres
  garfoG(cm, 27, 26, 158); facaG(cm, 270, 26, 158); void S; fechaLados(pg); return pg;
}
const frases = (ed) => [...new Set([...(POSTER.ordem || []), ...((ed.poster && ed.poster.v) || []).map((id) => textoV(id))])].filter(Boolean).slice(0, 4);   // as quatro frases do pôster da obra; faltando, entram os versos escolhidos na edição
function garfoG(c, x, y, h) {
  const u = h / 158; c.fillStyle = '#000'; c.beginPath(); const P0 = (a, b) => [x + a * u, y + b * u]; const M = (a, b) => c.moveTo(...P0(a, b)), L = (a, b) => c.lineTo(...P0(a, b)), B = (a, b, p, q, m, n) => c.bezierCurveTo(...P0(a, b), ...P0(p, q), ...P0(m, n));
  M(-11, 0); L(-9.2, 0); L(-7.8, 37); L(-5.2, 37); L(-4.4, 0); L(-2.5, 0); L(-1.6, 37); L(1.6, 37); L(2.5, 0); L(4.4, 0); L(5.2, 37); L(7.8, 37); L(9.2, 0); L(11, 0); B(11.6, 30, 11.6, 52, 9, 60); B(6, 68, 2.6, 68, 2.4, 78); L(3.4, 118); B(5.2, 134, 5.6, 148, 4.2, 154); B(2, 159, -2, 159, -4.2, 154); B(-5.6, 148, -5.2, 134, -3.4, 118); L(-2.4, 78); B(-2.6, 68, -6, 68, -9, 60); B(-11.6, 52, -11.6, 30, -11, 0); c.closePath(); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 0.6 * u; c.beginPath(); M(-1.4, 122); L(-2.2, 148); M(1.4, 122); L(2.2, 148); c.stroke();
}
function facaG(c, x, y, h) {
  const u = h / 158; c.fillStyle = '#000'; const P0 = (a, b) => [x + a * u, y + b * u], M = (a, b) => c.moveTo(...P0(a, b)), L = (a, b) => c.lineTo(...P0(a, b)), B = (a, b, p, q, m, n) => c.bezierCurveTo(...P0(a, b), ...P0(p, q), ...P0(m, n));
  c.beginPath(); M(4.6, 78); L(4.6, 6); B(4.6, 1, 2, -1, -1, 3); B(-6, 12, -7, 40, -6.4, 78); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 0.9 * u; c.stroke(); for (let i = 0; i < 36; i++) { const t = 0.3 + i / 36 * 0.64, q = 1 - t, bx = q * q * q * -1 + 3 * q * q * t * -6 + 3 * q * t * t * -7 + t * t * t * -6.4, by = q * q * q * 3 + 3 * q * q * t * 12 + 3 * q * t * t * 40 + t * t * t * 78; c.beginPath(); M(bx, by); L(bx + 1.5, by + 0.9); c.lineWidth = 0.5 * u; c.stroke(); }
  c.beginPath(); M(2.6, 8); L(2.6, 74); c.lineWidth = 0.4 * u; c.stroke(); c.fillStyle = '#000'; c.beginPath(); M(-6.8, 80); L(5, 80); B(6.4, 100, 6.6, 134, 5.6, 152); B(4, 159, -4, 159, -5.6, 152); B(-7.4, 134, -7.6, 100, -6.8, 80); c.closePath(); c.fill(); for (const b of [92, 116, 140]) circ(c, ...P0(-0.6, b), 1.5 * u, { f: '#fff' });
}
export default { ...estetica('comanda', 'Comanda', { S, capa, poster }), desenha(ed, pxmm) { VER = ed.versao || 0; return estetica('comanda', 'Comanda', { S, capa, poster }).desenha(ed, pxmm); } };
