// TÁBUA DE MARÉ · estética exclusiva de NAÇÃO XL (2025). Letra de pixel com rizóforo de mangue: o digital em cima, a lama embaixo.
// A maré é o disco: cada preamar é uma faixa e sobe o tanto que a faixa dura (tempos do vídeo). Sem caranguejo e sem marca da Nação Zumbi.
import { pagina, T, P, larg, ret, lin, circ, poli, rng, PAG } from '../motor/base.js';
import { mao } from '../motor/mao.js';
import { traca, pontosDe } from './trilho.js';
import { FAIXAS, POSTER } from '../dados/fixos.js';
import { hachura } from './kit.js';
import { capH, descH, gravura } from '../motor/base.js';
import { W as LARG, creditoEm, estetica, fechaLados, FONE } from './pele.js';
import { EMB2 } from '../motor/emblemas2.js';
const PIX = 'Silkscreen', STM = 'Share Tech Mono', NAR = 'Archivo Narrow', W = PAG.W;
// começo de cada faixa no vídeo (s); a última fica em aberto até ele confirmar a duração
export const INICIO = [0, 77, 149, 338, 507, 660, 823, 939, 1116, 1263, 1365, 1490, 1630, 1753];
export const DURA = INICIO.map((a, i) => (i + 1 < INICIO.length ? INICIO[i + 1] - a : null));
// rizóforo (a "raiz-escora" do mangue-vermelho): sai do tronco para fora, desce arqueando e crava na lama; do meio do arco nasce outro
export function rizoforo(c, r, x, y, yl, o) {
  const hh = yl - y, fim = yl + o.fundo * (0.4 + r() * 0.9), X = x + o.dx, f = (t) => { const u = 1 - t, p1 = [x + o.dx * 0.52, y + hh * 0.02], p2 = [X - o.dx * 0.02, y + hh * 0.34]; return [u * u * u * x + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * X, u * u * u * y + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * fim]; }, pts = pontosDe(f, 30), lado = [];
  pts.forEach(([a, b], i) => { const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(30, i + 1)]], an = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, w = o.lw * (1 - 0.62 * i / 30) / 2; lado.push([a + Math.cos(an) * w, b + Math.sin(an) * w, a - Math.cos(an) * w, b - Math.sin(an) * w]); });
  poli(c, [...lado.map((l) => [l[0], l[1]]), ...lado.reverse().map((l) => [l[2], l[3]])], { f: '#000' });
  if (o.nivel > 0) for (const t of [0.34 + r() * 0.12, 0.60 + r() * 0.12]) { const [a, b] = f(t); if (r() < 0.85) rizoforo(c, r, a, b, yl, { ...o, dx: Math.sign(o.dx) * (1.4 + r() * 3.4) * (r() < 0.72 ? 1 : -0.8), lw: o.lw * 0.56, nivel: o.nivel - 1 }); }
}
// curva da maré: uma preamar por faixa, altura proporcional à duração
export function mareDisco(c, x, y, w, h, o = {}) {
  const tot = INICIO[13] + 130, X = (s) => x + w * s / tot, mx = Math.max(...DURA.filter(Boolean)), pts = []; INICIO.forEach((a, i) => { const d = DURA[i] || 130, alt = DURA[i] ? d / mx : 0.62; for (let k = 0; k < 24; k++) { const u = k / 24; pts.push([X(a + d * u), y + h - h * alt * Math.sin(Math.PI * u) ** 2, i]); } });
  return { pts, X, topo: (i) => y + h - h * ((DURA[i] || 80) / mx), tot };
}
export function capa(ed, pg) {
  const c0 = pg.ctx, c = mao(c0, 17, { tremor: 0.05, pressao: 0.3 }), r = rng((ed.semente || 1) * 3 + 4), X = 6.6, L = W - 13.2, yl = 62.5;
  T(c0, 'TÁBUA DE MARÉ', X, 9.4, { f: STM, t: 2.4 }); T(c0, '28/02/2025', X + L, 9.4, { f: STM, t: 2.4, a: 'r' }); lin(c0, X, 11.2, X + L, 11.2, 0.4);
  const f1 = { f: PIX, w: 700 }, t1 = 10 * L / larg(c0, 'NAÇÃO', { ...f1, t: 10 }), t2 = t1 * 1.78, w2 = larg(c0, 'XL', { ...f1, t: t2 }), x2 = X + (L - w2) / 2 + 0.6, b1 = 27.4, b2 = 48.4;
  // N e O descem pelos lados e abraçam o XL; do pé do XL saem as escoras maiores
  const pe = (x, y, dxs, lw, nivel = 1) => dxs.forEach((dx) => rizoforo(c, r, x, y, yl, { dx, lw, nivel, fundo: 3.6 }));
  pe(X + 4.6, b1 - 0.4, [-1.6, 2.2, 4.6], 1.15); pe(X + 10.0, b1 - 0.4, [-2.2, 3.4], 1.0); pe(X + L - 3.6, b1 - 0.4, [1.4, -2.4, -4.4], 1.15); pe(X + L - 9.0, b1 - 0.4, [2.4, -3.0], 1.0);
  pe(x2 + w2 * 0.10, b2 - 0.5, [-11, -7.6, -4.4, 2.6], 1.6, 2); pe(x2 + w2 * 0.38, b2 - 0.5, [-5.4, -1.6, 4.4], 1.6, 2); pe(x2 + w2 * 0.66, b2 - 0.5, [-4.6, 1.8, 5.0], 1.6, 2); pe(x2 + w2 * 0.88, b2 - 0.5, [-2.4, 4.6, 9.0, 13.4], 1.6, 2);
  T(c0, 'NAÇÃO', X, b1, { ...f1, t: t1 }); T(c0, 'XL', x2, b2, { ...f1, t: t2, ct: { w: 1.1, c: '#fff' } }); T(c0, 'XL', x2, b2, { ...f1, t: t2 });
  // lâmina d'água
  for (let j = 0; j < 7; j++) for (let k = 0; k < 11 - j; k++) { const a = X + r() * L, l = 2 + r() * 8; lin(c0, a, yl + j * 1.05, Math.min(X + L, a + l), yl + j * 1.05, 0.34 - j * 0.035); } lin(c0, X, yl, X + L, yl, 0.5);
  // tábua: a maré do disco inteiro
  const yb = 73.4, hb = 11.6, M = mareDisco(c0, X, yb, L, hb), novas = new Set(FAIXAS.map((f) => parseInt((f.info.match(/faixa (\d+)/) || [])[1], 10))); for (let m = 0; m <= 30; m += 5) { const xx = M.X(m * 60); lin(c0, xx, yb - 1, xx, yb + hb, 0.1, [0.4, 0.5]); T(c0, m === 30 ? '30 min' : String(m), m === 30 ? X + L : xx, yb + hb + 2.6, { f: STM, t: 1.7, a: m === 30 ? 'r' : m ? 'c' : 'l' }); }
  const P = M.pts, fim = P.findIndex((p) => p[2] === 13), cheio = P.slice(0, fim + 1); c0.save(); c0.beginPath(); cheio.forEach(([a, b], i) => (i ? c0.lineTo(a, b) : c0.moveTo(a, b))); c0.lineTo(cheio[cheio.length - 1][0], yb + hb); c0.lineTo(X, yb + hb); c0.closePath(); c0.clip(); for (let a = X - hb; a < X + L; a += 0.62) lin(c0, a, yb + hb, a + hb, yb, 0.1); c0.restore();
  traca(c0, cheio, 0.42); for (let i = fim; i < P.length - 1; i += 2) lin(c0, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 0.36); lin(c0, X, yb + hb, X + L, yb + hb, 0.3);
  INICIO.forEach((a, i) => { const xm = M.X(a + (DURA[i] || 130) / 2), ym = DURA[i] ? M.topo(i) : yb + hb - hb * 0.62; const q = novas.has(i + 1); circ(c0, xm, ym, 0.85, { f: q ? '#000' : '#fff', s: '#000', lw: 0.28 }); T(c0, String(i + 1), xm, ym - 1.5, { f: STM, t: 1.75, a: 'c' }); });
  T(c0, 'cada preamar é uma faixa e sobe o tanto que ela dura', X, 91.4, { f: NAR, t: 2.25 }); T(c0, 'flávio XL', X, 98.4, { f: PIX, w: 700, t: 4.0 }); circ(c0, X + L - 24.6, 96.0, 0.7, { f: '#000' }); T(c0, 'inédita neste zine', X + L, 96.6, { f: NAR, t: 2.0, a: 'r' }); circ(c0, X + L - 24.6, 98.6, 0.7, { f: '#fff', s: '#000', lw: 0.24 }); T(c0, 'volta no zine de origem', X + L, 99.2, { f: NAR, t: 2.0, a: 'r' }); void ret;
}

const TITULOS = ['Intro Pontes e Overdrives', 'SFRJ 2025', 'Maré Boyz', 'A Queda de Murdock 2025', 'Pique Mandaloriano', 'Manifesto Coco Dub', 'Primeira Sessão', 'Brain Against the Machine', 'Oculto Bruxo', 'MTG Science-D', 'Limbo 2025', 'Brainiac Reload', 'Underground Mangue', 'Recordar eh Viver'];
// antena parabólica de tela, vista de três quartos: elipses e raios no plano do prato, tripé e captador
function antena(c, r, cx, cy, a, b, rot) {
  const p = (u, v) => { const x = a * u, y = b * v; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; }, el = (k, n = 72) => Array.from({ length: n + 1 }, (_, i) => p(k * Math.cos(i / n * 6.2832), k * Math.sin(i / n * 6.2832)));
  poli(c, el(1), { f: '#fff' }); traca(c, el(1), 2.6); traca(c, el(0.955), 0.5);
  for (const k of [0.16, 0.32, 0.47, 0.61, 0.74, 0.86]) traca(c, el(k), k > 0.7 ? 0.55 : 0.4); for (let i = 0; i < 24; i++) { const t = i / 24 * 6.2832, [x0, y0] = p(0.16 * Math.cos(t), 0.16 * Math.sin(t)), [x1, y1] = p(0.95 * Math.cos(t), 0.95 * Math.sin(t)); lin(c, x0, y0, x1, y1, i % 2 ? 0.35 : 0.8); }
  for (let i = 0; i < 240; i++) { const t = 0.2 + r() * 1.9, k = 0.34 + r() * 0.58, [x, y] = p(k * Math.cos(t), k * Math.sin(t)); lin(c, x, y, x + 2.6, y - 2.2, 0.28); }   // sombra na concha
  const f = [cx - a * 0.30, cy - a * 0.66]; for (const t of [0.3, 2.45, 4.6]) { const [x, y] = p(0.93 * Math.cos(t), 0.93 * Math.sin(t)); lin(c, x, y, f[0], f[1], 1.1); } c.save(); c.translate(f[0], f[1]); c.rotate(rot - 0.2); ret(c, -4.2, -3.4, 8.4, 6.8, { f: '#000' }); ret(c, -2.6, 3.0, 5.2, 4.4, { f: '#000' }); c.restore(); return f;
}
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c0 = pg.ctx, c = mao(c0, 23, { tremor: 0.12, pressao: 0.3 }), r = rng(31), yl = 158, ax = 205, X = 14;
  // sinal que chega: arcos finos vindo do canto
  for (let i = 0; i < 13; i++) { const R = 26 + i * 7.5, q = []; for (let k = 0; k <= 30; k++) { const t = 0.55 + k / 30 * 0.95; q.push([128 + R * Math.cos(t) * 0.9, -34 + R * Math.sin(t)]); } if (R < 112) traca(c, q, 0.3 + (i % 3 === 0 ? 0.5 : 0)); }
  // mastro e rizóforos
  const pe = (x, y, dxs, lw, nivel = 2) => dxs.forEach((dx) => rizoforo(c, r, x, y, yl, { dx, lw, nivel, fundo: 5.5 }));
  pe(ax + 6, 112, [-58, -44, -30, -18, -8], 4.4); pe(ax + 10, 112, [8, 20, 34, 48, 62], 4.4); pe(ax + 8, 126, [-24, -12, 14, 26], 3.2); poli(c0, [[ax + 3, 84], [ax + 11, 84], [ax + 13, 128], [ax + 3, 128]], { f: '#fff', s: '#000', lw: 1.1 }); hachura(c0, ax + 7.4, 84, 4.4, 44, 1.5, Math.PI / 4, 0.28);
  antena(c, r, ax, 62, 58, 41, -0.42);
  // título
  const f1 = { f: PIX, w: 700 }, t1 = 10 * 108 / larg(c0, 'NAÇÃO', { ...f1, t: 10 }), t2 = t1 * 1.55; T(c0, 'NAÇÃO', X - 2, 47, { ...f1, t: t1 }); T(c0, 'XL', X - 3, 86, { ...f1, t: t2 }); T(c0, 'flávio XL · 28/02/2025', X, 97, { f: STM, t: 5.2 });
  // as frases dele em pixel; a de Fred Zero Quatro entra miúda, como epígrafe. Sem letra no acervo, a epígrafe ocupa o lugar
  const fr = (POSTER.ordem || []).slice(0, 4); if (fr.length) { const oF = { f: NAR, w: 700 }, tf = Math.min(9.4, ...fr.map((f) => 10 * 101 / larg(c0, f, { ...oF, t: 10 }))); fr.forEach((f, i) => { const tq = Math.min(11, 10 * 101 / larg(c0, f, { ...oF, t: 10 }), tf * 1.18); Tpix(c0, f, X, 109.5 + i * 11, { ...oF, t: tq }, Math.max(0.36, Math.min(0.62, tq * 0.06))); }); T(c0, '“uma antena parabólica enfiada na lama”', X, 153.4, { f: NAR, w: 700, t: 4.2 }); T(c0, 'Fred Zero Quatro, 1992', X, 158, { f: NAR, t: 3.2 }); } else { P(c0, '“uma antena parabólica enfiada na lama”', X, 112, 96, { f: NAR, w: 700, t: 8.2, ent: 1.14 }); T(c0, 'Fred Zero Quatro, “Caranguejos com cérebro”, 1992', X, 130.4, { f: NAR, t: 4.0 }); }
  // a lama e a tábua: as 14 faixas como 14 preamares
  for (let j = 0; j < 5; j++) for (let k = 0; k < 12 - j; k++) { const a = 92 + r() * 205, l = 5 + r() * 24; lin(c, a, yl + j * 2.0, a + l, yl + j * 2.0, 0.8 - j * 0.12); } lin(c, 84, yl, 297, yl, 1.2);
  ret(c0, 0, 168, 297, 42, { f: '#fff' }); const yb = 190, hb = 19, M = mareDisco(c0, X, yb - hb, 297 - 2 * X, hb), novas = new Set(FAIXAS.map((f) => parseInt((f.info.match(/faixa (\d+)/) || [])[1], 10))), Pn = M.pts, fim = Pn.findIndex((q) => q[2] === 13), cheio = Pn.slice(0, fim + 1);
  c0.save(); c0.beginPath(); cheio.forEach(([a, b], i) => (i ? c0.lineTo(a, b) : c0.moveTo(a, b))); c0.lineTo(cheio[cheio.length - 1][0], yb); c0.lineTo(X, yb); c0.closePath(); c0.clip(); for (let a = X - hb; a < 297; a += 1.5) lin(c0, a, yb, a + hb, yb - hb, 0.24); c0.restore();
  traca(c0, cheio, 1.0); for (let i = fim; i < Pn.length - 1; i += 2) lin(c0, Pn[i][0], Pn[i][1], Pn[i + 1][0], Pn[i + 1][1], 0.9); lin(c0, X, yb, 297 - X, yb, 0.7);
  INICIO.forEach((a, i) => { const xm = M.X(a + (DURA[i] || 130) / 2), ym = DURA[i] ? M.topo(i) : yb - hb * 0.62, q = novas.has(i + 1); circ(c0, xm, ym, 1.7, { f: q ? '#000' : '#fff', s: '#000', lw: 0.6 }); T(c0, String(i + 1), xm + 2.6, ym + 0.4, { f: STM, t: 3.6 }); const o = { f: NAR, w: 600, t: 2.55 }, lc = i < 2 ? 10.4 : 16.8; P(c0, TITULOS[i], xm - lc / 2, 194.4, lc, { ...o, a: 'c', ent: 1.12 }); });
  fechaLados(pg); return pg;
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Uma linha d'água só atravessa o zine: enche até a página 4 e vaza até a 8. A lua do cabeçalho acompanha. Título em letra estreita passada para pixel.
const MI = 9.0, CW = LARG - 2 * MI, PX = 0.8;
// texto em pixel: desenha a letra numa tela miúda e devolve em quadradinhos de `pix` mm
export function Tpix(c, s, x, y, o, pix0 = 0.36, corte = 112) {   // pinta em pixels inteiros da folha: sem risco entre as fileiras
  const M = c.getTransform(), pp = Math.max(1, Math.round(pix0 * M.a)), pix = pp / M.a, w = larg(c, s, o), W0 = Math.ceil(w / pix) + 4, sobe = Math.ceil(o.t * 1.15 / pix), H0 = sobe + Math.ceil(o.t * 0.42 / pix), k = document.createElement('canvas'); k.width = W0; k.height = H0; const g = k.getContext('2d', { willReadFrequently: true }); g.setTransform(1 / pix, 0, 0, 1 / pix, 0, 0); T(g, s, 2 * pix, sobe * pix, { ...o, a: 'l', c: '#000' });
  const d = g.getImageData(0, 0, W0, H0).data, dx = o.a === 'c' ? w / 2 : o.a === 'r' ? w : 0, X = Math.round((x - dx - 2 * pix) * M.a + M.e), Y = Math.round((y - sobe * pix) * M.d + M.f); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = o.c || '#000'; for (let q = 0; q < H0; q++) for (let i = 0; i < W0; i++) if (d[(q * W0 + i) * 4 + 3] > corte) { let n = 1; while (i + n < W0 && d[(q * W0 + i + n) * 4 + 3] > corte) n++; c.fillRect(X + i * pp, Y + q * pp, n * pp, pp); i += n; } c.restore();
}
const NIV = (n, x) => { const u = (n - 2) + x / LARG; return 1.5 + 4.3 * Math.exp(-(((u - 2.5) / 1.75) ** 2)) + 0.45 * Math.sin(u * 13) + 0.25 * Math.sin(u * 31); };   // altura da água (mm) na página n, em x
function agua(c, n) { c.fillStyle = '#000'; const base = 100.4, cols = Math.ceil(LARG / PX); for (let i = 0; i < cols; i++) { const x = i * PX, topo = Math.round((base - NIV(n, x)) / PX), g = (n - 2) * cols + i; for (let j = topo; j * PX < base; j++) { const d = j - topo; if (d < 1 || (d > 1 && d % 2 === 0 && (g + Math.floor(d / 2) * 3) % 5 < 3)) c.fillRect(x, j * PX, PX + 0.01, PX * 0.92); } } }
function lua(c, x, y, s, f, cresce) { const N = 11, q = s / N, R = N / 2; c.fillStyle = '#000'; for (let j = 0; j < N; j++) { const b = j + 0.5 - R, m = Math.sqrt(Math.max(0, R * R - b * b)); for (let i = 0; i < N; i++) { const a = i + 0.5 - R; if (Math.abs(a) > m) continue; const beira = Math.abs(a) > m - 1.05 || Math.abs(b) > R - 1, luz = cresce ? a > m * (1 - 2 * f) : a < -m * (1 - 2 * f); if (beira || !luz) c.fillRect(x + i * q, y + j * q, q * 0.94, q * 0.94); } } }
// caixa de canto em degrau, como tela de console
function degrau(c, x, y, w, h, q, lw) { const p = [[x + 2 * q, y], [x + w - 2 * q, y], [x + w - 2 * q, y + q], [x + w - q, y + q], [x + w - q, y + 2 * q], [x + w, y + 2 * q], [x + w, y + h - 2 * q], [x + w - q, y + h - 2 * q], [x + w - q, y + h - q], [x + w - 2 * q, y + h - q], [x + w - 2 * q, y + h], [x + 2 * q, y + h], [x + 2 * q, y + h - q], [x + q, y + h - q], [x + q, y + h - 2 * q], [x, y + h - 2 * q], [x, y + 2 * q], [x + q, y + 2 * q], [x + q, y + q], [x + 2 * q, y + q]]; poli(c, p, { s: '#000', lw }); return p; }
const FASE = { 2: [0.3, true], 3: [0.72, true], 4: [1, true], 5: [0.76, false], 6: [0.5, false], 7: [0.26, false], 8: [0, false] }, N0 = FAIXAS.map((f, i) => { const m = /faixa (\d+)/.exec(f.info || ''); return m ? +m[1] : i + 1; }), DF = N0.map((n) => DURA[n - 1] ?? null), MX = Math.max(1, ...DF.filter(Boolean)), mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const S = {
  MI, bot: 90.6, indNum: 5.6, wRef: 20.0, titF: { f: NAR, w: 700 }, cx: (s) => s.toUpperCase(), hImg: { p3: 14, p4: 16 }, nameT6: 2.7, alt6: 36.4, dySub6: 4.0, semLinha6: true, pitMax6: 6.2, qJogos: 15.2, dyJogos: 20.8,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.25 },
  nomes: { p2: 'ENCHENTE', p3: 'SONDAGEM', p4: 'PREAMAR', p5: 'MANGUEZAL', p6: 'TÁBUA', p6t: ['ONDAS DO DISCO'], p7: 'PESCARIA', p7t: 'OITO JOGOS + ENTRADA', p8: 'BAIXA-MAR', p8t: 'PUXE A REDE' },
  cab(pg, n, nome) {
    const c = pg.ctx; agua(c, n); const o = { f: PIX, w: 700, t: 5.0 }; T(c, nome, MI - 0.4, 11.4, o); const [f, k] = FASE[n]; lua(c, LARG - MI - 5.6, 6.2, 5.6, f, k); T(c, 'p.' + n, LARG - MI - 7.0, 11.4, { f: STM, t: 2.4, a: 'r' });
    c.fillStyle = '#000'; for (let x = 0; x < LARG; x += 1.6) c.fillRect(x, 13.6, 0.8, 0.8); return 17.8;
  },
  tit(c, s, y, o = {}) { const w = o.w_ || CW, S0 = s.toUpperCase(), oo = { f: NAR, w: 700 }, t = Math.min((o.tmax || 10) * 1.16, 10 * (w - 0.8) / larg(c, S0, { ...oo, t: 10 })), cap = capH(c, { ...oo, t }); Tpix(c, S0, MI, y + cap, { ...oo, t, sp: 0 }, Math.max(0.3, Math.min(0.46, t * 0.062))); return { t, cap, yb: y + cap + Math.max(0, descH(c, S0, { ...oo, t }) - 0.6) }; },
  regua(c, y) {   // a linha d'água com raiz-escora por baixo
    const r = rng(Math.round(y * 23)); lin(c, MI, y - 0.4, LARG - MI, y - 0.4, 0.5); for (let k = 0; k < 6; k++) { const x = MI + CW * (0.06 + 0.88 * (k + r() * 0.7) / 6), h = 1.1 + r() * 0.5; for (const d of [-1.5, -0.7, 0.8, 1.7]) { c.beginPath(); c.moveTo(x, y - 0.3); c.quadraticCurveTo(x + d, y - 0.2, x + d * 1.05, y - 0.3 + h); c.lineWidth = 0.24; c.strokeStyle = '#000'; c.stroke(); } }
  },
  num(c, x, y, n, s = 2.5) { const q = s * 0.14; c.fillStyle = '#000'; c.fillRect(x + q, y, s - 2 * q, s); c.fillRect(x, y + q, s, s - 2 * q); const o = { f: PIX, w: 700, t: s * 0.86 }; T(c, String(n), x + s / 2 + 0.05, y + s / 2 + capH(c, o) / 2, { ...o, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { trat: 'bayer', pix: 0.36, foco: [0.5, 0.5], mask: 'circ' }); const N = 26, R = w / 2; c.fillStyle = '#000'; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; c.fillRect(x + R + R * Math.cos(a) - 0.36, y + R + R * Math.sin(a) - 0.36, 0.72, 0.72); } return; }
    gravura(pg, id, x + 0.5, y + 0.5, w - 1, h - 1, { trat: 'bayer', pix: 0.44, foco: o.foco, zoom: o.zoom }); const q = 0.9; for (const [a, b] of [[x, y], [x + w - 2 * q, y], [x, y + h - 2 * q], [x + w - 2 * q, y + h - 2 * q]]) ret(c, a, b, 2 * q, 2 * q, { f: '#fff' }); for (const [a, b, p, k] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) ret(c, Math.min(a + p * q, a + p * 2 * q), Math.min(b + k * q, b + k * 2 * q), q, q, { f: '#000' }); degrau(c, x, y, w, h, q, 0.7);
  },
  quadro(c, x, y, w, h) { degrau(c, x, y, w, h, 0.8, 0.6); },
  barra(c, x, y, w, h, n) { const cw = w / 16, q = 0.56; for (let i = 0; i < 16; i++) { const k = 1 + Math.floor(i / 4); for (let j = 0; j < k; j++) ret(c, x + i * cw + 0.35, y + h - (j + 1) * q, cw - 0.75, q * 0.82, i < n ? { f: '#000' } : { s: '#000', lw: 0.13 }); } },   // a maré enche degrau por degrau
  chave(c, x, y, w, h, fim) {
    degrau(c, x, y, w, h, 0.9, 0.7); EMB2.mare[0](c, x + 7.4, y + h / 2, 5.6, null, 0.2); const tx = x + 14.6, tw = w - 16.4, o = { f: NAR, w: 700 }; T(c, 'CHAVE PIX · CELULAR', tx, y + 3.9, { f: PIX, t: Math.min(2.2, 10 * tw / larg(c, 'CHAVE PIX · CELULAR', { f: PIX, t: 10 })) }); Tpix(c, FONE, tx, y + 9.3, { ...o, t: Math.min(6.4, 10 * tw / larg(c, FONE, { ...o, t: 10 })) }, 0.36); P(c, fim, tx, y + 11.4, tw, { f: NAR, w: 600, t: 1.42, ent: 1.14 });
  },
  rodape(pg, id) { creditoEm(pg.ctx, id, MI, 93.4, CW, { f: STM }, 1.4); },
  sub6(c, x, y, w, f, i) {   // uma onda por faixa, em pixel: a largura é a duração
    const d = DF[i], q = 0.62, L = (w - 9) * (d ? d / MX : 0.4), n = Math.max(3, Math.round(L / q)); c.fillStyle = '#000'; for (let k = 0; k < n; k++) { const h = Math.max(1, Math.round(3.4 * Math.sin(Math.PI * (k + 0.5) / n) ** 2)); if (!d && k % 2) continue; for (let j = 0; j < h; j++) if (j === h - 1 || j === 0 || (k + j) % 2 === 0) c.fillRect(x + k * q, y + 0.1 - (j + 1) * q * 0.72, q * 0.94, q * 0.66); } T(c, d ? mmss(d) : '...', x + n * q + 1.2, y + 0.1, { f: STM, t: 1.5 });
  },
  legenda6: DF.some(Boolean) ? 'a largura da onda é o tempo da faixa · à direita, a entrada no disco' : null,
};
export default estetica('mare', 'Tábua de maré', { S, capa, poster });
