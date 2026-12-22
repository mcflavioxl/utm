// VIDRO · estética exclusiva de EMBAÇADO (2023). Janela de ônibus embaçada: o título é escrito com o dedo, sílaba por sílaba, e pelo traço se vê a rua à noite.
// Do kit vem a regra do miolo: "cópia da cópia" — o vidro embaça um pouco a cada página, como xerox de xerox (o remix como geração).
import { T, larg, capH, ret, lin, circ, campo, fbm, rng, rr, PAG } from '../motor/base.js';
import { FAIXAS, FORMATO, POSTER } from '../dados/fixos.js';
import { pagina, P, poli, gravura } from '../motor/base.js';
import { textoV } from '../dados/conteudo.js';
import { W as LARG, H as ALT, titulo, creditoEm, estetica, lombadaDireita, FONE } from './pele.js';
import { EMB2 } from '../motor/emblemas2.js';
const AN = 'Anton', STM = 'Share Tech Mono', W = PAG.W, TAU = Math.PI * 2;
// letras de dedo num quadro 1 × 1 (só traços; o dedo sai do vidro entre um traço e outro)
export const DEDO = {
  E: [[[0.98, -0.02], [0.14, 0.07], [0.06, 1.0], [0.92, 0.91]], [[0.11, 0.52], [0.76, 0.42]]],
  M: [[[0.0, 1.04], [0.17, 0.0], [0.46, 0.70], [0.86, -0.06], [1.0, 1.0]]],
  B: [[[0.20, -0.06], [0.08, 1.02]], [[0.18, 0.02], [0.72, 0.05], [0.84, 0.21], [0.66, 0.38], [0.16, 0.49]], [[0.16, 0.49], [0.80, 0.52], [0.96, 0.72], [0.76, 0.93], [0.02, 1.0]]],
  A: [[[-0.02, 1.05], [0.50, -0.05], [1.0, 1.0]], [[0.17, 0.70], [0.90, 0.60]]],
  Ç: [[[0.95, 0.10], [0.60, -0.03], [0.22, 0.14], [0.04, 0.50], [0.20, 0.86], [0.58, 0.98], [0.96, 0.82]], [[0.56, 0.99], [0.66, 1.14], [0.40, 1.27]]],
  D: [[[0.18, -0.05], [0.08, 1.03]], [[0.02, 0.03], [0.56, 0.05], [0.94, 0.32], [0.92, 0.66], [0.58, 0.93], [0.0, 1.0]]],
  O: [[[0.62, 0.02], [0.26, 0.06], [0.02, 0.44], [0.16, 0.88], [0.56, 0.99], [0.94, 0.70], [0.92, 0.26], [0.52, -0.04], [0.36, 0.06]]],
  C: [[[0.95, 0.12], [0.60, -0.03], [0.22, 0.14], [0.04, 0.50], [0.20, 0.86], [0.58, 1.0], [0.96, 0.84]]],
  F: [[[0.98, -0.02], [0.14, 0.06], [0.06, 1.05]], [[0.10, 0.52], [0.76, 0.43]]],
  G: [[[0.94, 0.12], [0.58, -0.03], [0.20, 0.14], [0.04, 0.52], [0.20, 0.88], [0.60, 1.0], [0.94, 0.84], [0.97, 0.53], [0.56, 0.56]]],
  H: [[[0.09, -0.05], [0.04, 1.03]], [[0.94, -0.02], [0.92, 1.05]], [[0.05, 0.54], [0.93, 0.46]]],
  I: [[[0.52, -0.05], [0.46, 1.04]]],
  J: [[[0.82, -0.04], [0.78, 0.72], [0.56, 1.0], [0.22, 0.95], [0.03, 0.70]]],
  K: [[[0.10, -0.05], [0.06, 1.04]], [[0.94, -0.03], [0.09, 0.60]], [[0.34, 0.42], [0.99, 1.02]]],
  L: [[[0.13, -0.05], [0.06, 0.99], [0.94, 0.93]]],
  N: [[[0.03, 1.04], [0.09, -0.02], [0.90, 1.0], [0.95, -0.06]]],
  P: [[[0.13, -0.02], [0.06, 1.05]], [[0.09, 0.03], [0.70, 0.02], [0.95, 0.24], [0.77, 0.50], [0.08, 0.59]]],
  Q: [[[0.62, 0.02], [0.26, 0.06], [0.02, 0.44], [0.16, 0.88], [0.56, 0.99], [0.94, 0.70], [0.92, 0.26], [0.52, -0.04], [0.36, 0.06]], [[0.55, 0.70], [1.02, 1.14]]],
  R: [[[0.13, -0.02], [0.06, 1.05]], [[0.09, 0.03], [0.70, 0.02], [0.93, 0.23], [0.76, 0.47], [0.08, 0.55]], [[0.40, 0.53], [0.99, 1.02]]],
  S: [[[0.92, 0.10], [0.54, -0.03], [0.13, 0.12], [0.17, 0.40], [0.78, 0.57], [0.91, 0.82], [0.56, 1.01], [0.03, 0.90]]],
  T: [[[-0.02, 0.05], [1.01, -0.03]], [[0.51, 0.01], [0.46, 1.05]]],
  U: [[[0.04, -0.05], [0.06, 0.70], [0.30, 1.0], [0.68, 0.98], [0.92, 0.68], [0.96, -0.06]]],
  V: [[[-0.02, -0.05], [0.46, 1.04], [1.0, -0.06]]],
  W: [[[-0.02, -0.05], [0.24, 1.02], [0.50, 0.30], [0.76, 1.0], [1.02, -0.06]]],
  X: [[[0.02, -0.05], [0.97, 1.04]], [[0.96, -0.02], [0.0, 1.02]]],
  Y: [[[0.0, -0.05], [0.50, 0.50], [1.0, -0.06]], [[0.50, 0.48], [0.45, 1.04]]],
  Z: [[[0.04, 0.03], [0.94, -0.02], [0.02, 1.0], [0.99, 0.95]]],
  0: [[[0.58, 0.0], [0.20, 0.10], [0.06, 0.52], [0.24, 0.92], [0.60, 0.99], [0.90, 0.62], [0.84, 0.18], [0.50, -0.03]]],
  1: [[[0.16, 0.22], [0.56, -0.05], [0.52, 1.04]]],
  2: [[[0.08, 0.20], [0.40, -0.03], [0.84, 0.10], [0.80, 0.42], [0.04, 1.0], [0.97, 0.94]]],
  3: [[[0.10, 0.04], [0.85, 0.0], [0.44, 0.40], [0.87, 0.60], [0.78, 0.92], [0.36, 1.02], [0.03, 0.86]]],
  4: [[[0.68, 1.04], [0.72, -0.05], [0.02, 0.69], [0.99, 0.63]]],
  5: [[[0.90, -0.01], [0.20, 0.02], [0.14, 0.45], [0.66, 0.40], [0.93, 0.66], [0.70, 0.96], [0.05, 0.98]]],
  6: [[[0.80, 0.0], [0.24, 0.30], [0.06, 0.72], [0.34, 1.0], [0.80, 0.90], [0.86, 0.62], [0.50, 0.50], [0.10, 0.66]]],
  7: [[[0.04, 0.03], [0.96, -0.02], [0.40, 1.04]]],
  8: [[[0.76, 0.20], [0.50, -0.03], [0.20, 0.14], [0.30, 0.42], [0.80, 0.66], [0.72, 0.96], [0.28, 1.0], [0.10, 0.74], [0.66, 0.42], [0.78, 0.20]]],
  9: [[[0.90, 0.34], [0.60, 0.50], [0.16, 0.40], [0.14, 0.10], [0.54, -0.03], [0.90, 0.16], [0.84, 0.60], [0.60, 1.04]]],
  '.': [[[0.40, 0.96], [0.46, 1.02]]], ',': [[[0.56, 0.90], [0.30, 1.20]]], ':': [[[0.44, 0.30], [0.50, 0.35]], [[0.42, 0.90], [0.48, 0.95]]], ';': [[[0.44, 0.30], [0.50, 0.35]], [[0.56, 0.90], [0.30, 1.20]]], '-': [[[0.08, 0.56], [0.92, 0.50]]], '+': [[[0.08, 0.54], [0.94, 0.48]], [[0.52, 0.12], [0.48, 0.92]]], '!': [[[0.52, -0.05], [0.47, 0.66]], [[0.45, 0.96], [0.48, 1.01]]], '?': [[[0.10, 0.16], [0.40, -0.03], [0.85, 0.14], [0.76, 0.40], [0.46, 0.58], [0.45, 0.72]], [[0.43, 0.96], [0.46, 1.01]]], "'": [[[0.56, -0.08], [0.40, 0.16]]],
};
const ACENTO = { '\u0301': [[0.40, -0.16], [0.68, -0.38]], '\u0300': [[0.32, -0.38], [0.60, -0.16]], '\u0302': [[0.24, -0.15], [0.50, -0.38], [0.78, -0.16]], '\u0303': [[0.10, -0.17], [0.34, -0.32], [0.62, -0.17], [0.90, -0.33]] };
const LARGURA = { I: 0.20, M: 0.86, W: 0.92, '.': 0.24, ',': 0.26, ':': 0.24, ';': 0.26, '!': 0.24, "'": 0.22, '-': 0.44, 1: 0.36, L: 0.50, E: 0.54, F: 0.52, T: 0.58, J: 0.50, S: 0.54, P: 0.56, R: 0.60, B: 0.58 }, VAO = 0.23, ESPACO = 0.42;
// texto de dedo: devolve os traços de cada letra para a altura H (1 = altura da maiúscula), já com acento
export function escreve(s, x, y, H) {
  const tr = []; let X = x; for (const ch0 of s.toUpperCase()) { if (ch0 === ' ') { X += ESPACO * H; continue; } const ced = ch0 === 'Ç', [base, ...marcas] = ced ? ['Ç'] : [...ch0.normalize('NFD')], g = DEDO[base]; if (!g) { X += ESPACO * H; continue; } const lx = (LARGURA[base] ?? 0.62) * H; for (const t of [...g, ...marcas.map((m) => ACENTO[m]).filter(Boolean)]) tr.push(t.map(([a, b]) => [X + a * lx, y + b * H])); X += lx + VAO * H; } return { tr, w: X - VAO * H - x };
}
export const largDedo = (s, H = 1) => escreve(s, 0, 0, H).w;
// arredonda só um pouco as quinas da mão (Chaikin, uma volta)
const mole = (p) => { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * 0.82 + b[0] * 0.18, a[1] * 0.82 + b[1] * 0.18], [a[0] * 0.18 + b[0] * 0.82, a[1] * 0.18 + b[1] * 0.82]); } q.push(p[p.length - 1]); return q; };
function dedo(c, pts, lw, r) { for (let k = 0; k < 3; k++) { c.lineWidth = lw * (1 - k * 0.12); c.beginPath(); pts.forEach(([x, y], i) => { const dx = (r() - 0.5) * lw * 0.05, dy = (r() - 0.5) * lw * 0.05; i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy); }); c.stroke(); } }
// a rua à noite, vista pelo traço: preto, prédio com janela acesa, poste e farol
function noite(c, x, y, w, h, r) {
  ret(c, x, y, w, h, { f: '#000' }); let xx = x; const chao = y + h * 0.93;
  while (xx < x + w) { const lp = 6 + r() * 9, al = h * (0.30 + r() * 0.52); for (let j = 1.4; j < al - 2; j += 2.5) for (let i = 1.1; i < lp - 1.4; i += 2.1) if (r() < 0.33) ret(c, xx + i, chao - al + j, 0.85, 1.15, { f: '#fff' }); xx += lp + 0.7; }
  for (let i = 0; i < 60; i++) { const a = x + r() * w, b = y + r() * h, q = 0.35 + r() * 0.6; circ(c, a, b, q, { f: '#fff' }); }
}
export function capa(ed, pg) {
  const c = pg.ctx, r = rng((ed.semente || 1) * 9 + 2), x = 6.6, y = 6.8, w = W - 13.2, h = 81.6, px = pg.pxmm, nov = () => { const k = document.createElement('canvas'); k.width = pg.cv.width; k.height = pg.cv.height; const g = k.getContext('2d'); g.scale(px, px); g.lineCap = 'round'; g.lineJoin = 'round'; return [k, g]; };
  // vidro embaçado: gotículas miúdas, mais denso embaixo, onde a umidade junta
  c.save(); rr(c, x, y, w, h, 7.5); c.clip(); campo(pg, x, y, w, h, (a, b) => 0.06 + 0.15 * fbm(a * 0.09, b * 0.07, 6) + 0.05 * b / h, { trat: 'grao', tam: 0.19, semente: 8 });
  for (let i = 0; i < 170; i++) { const a = x + r() * w, b = y + h * Math.sqrt(r()), q = 0.18 + r() * r() * 0.6; circ(c, a, b, q, { f: '#fff', s: '#000', lw: 0.09 }); } c.restore();
  // máscara do dedo: letras + escorridos
  const [km, m] = nov(), lw = 2.7, silabas = ['EM', 'BA', 'ÇA', 'DO'], lh = 19.3, y0 = y + 6.6, lx = 20.4, gotas = []; m.strokeStyle = '#000'; m.fillStyle = '#000';
  silabas.forEach((s, j) => [...s].forEach((ch, i) => { const X = x + 5.6 + i * (lx + 6.2) + (r() - 0.5) * 1.0, Y = y0 + j * lh + (r() - 0.5) * 0.8, H = 12.4; DEDO[ch].forEach((tr) => { const p = mole(mole(tr)).map(([a, b]) => [X + a * lx, Y + b * H]); dedo(m, p, lw, r); const baixo = p.reduce((u, v) => (v[1] > u[1] ? v : u)); if (r() < 0.8) gotas.push([baixo[0] + (r() - 0.5) * 1.2, baixo[1] + 0.8]); if (r() < 0.4) gotas.push([p[0][0], p[0][1] + 0.8]); }); }));
  gotas.forEach(([a, b]) => { const L = Math.min(5 + r() * r() * 44, y + h - 3 - b), q = []; for (let k = 0; k <= 16; k++) q.push([a + Math.sin(k * 0.7 + a) * 0.22, b + L * k / 16]); m.lineWidth = 0.42; m.beginPath(); q.forEach(([u, v], k) => (k ? m.lineTo(u, v) : m.moveTo(u, v))); m.stroke(); m.beginPath(); m.ellipse(q[16][0], q[16][1], 0.48, 0.8, 0, 0, TAU); m.fill(); });
  // halo branco do dedo (a água empurrada) e a noite dentro do traço
  const [kh, g] = nov(); g.setTransform(1, 0, 0, 1, 0, 0); for (let a = 0; a < 16; a++) g.drawImage(km, Math.cos(a / 16 * TAU) * 0.42 * px, Math.sin(a / 16 * TAU) * 0.42 * px); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, kh.width, kh.height);
  const [kn, n] = nov(); noite(n, x, y, w, h, rng(12)); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(kn, 0, 0);
  c.save(); rr(c, x, y, w, h, 7.5); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(kh, 0, 0); c.drawImage(km, 0, 0); c.restore();
  // borracha da janela
  c.lineWidth = 1.7; c.strokeStyle = '#000'; rr(c, x, y, w, h, 7.5); c.stroke(); c.lineWidth = 0.22; rr(c, x - 1.5, y - 1.5, w + 3, h + 3, 9); c.stroke();
  T(c, 'EMBAÇADO', x, 96.4, { f: AN, t: 5.0 }); T(c, 'flávio XL', x, 99.6, { f: STM, t: 2.1 }); const p = 'SAÍDA DE EMERGÊNCIA', oP = { f: AN, t: 2.5 }, wp = larg(c, p, oP) + 3.4; ret(c, x + w - wp, 92.6, wp, 4.1, { s: '#000', lw: 0.4 }); T(c, p, x + w - wp / 2, 92.6 + 2.05 + capH(c, oP) / 2, { ...oP, a: 'c' }); T(c, FORMATO + ' · 2023', x + w, 99.6, { f: STM, t: 1.7, a: 'r' });
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Cada par de páginas é uma janela só: a borracha dá a volta por fora e abre na dobra. Da 2 à 8 o vidro vai embaçando: mais gota, foto mais borrada.
const MI = 9.8, CW = LARG - 2 * MI, BS = 'Big Shoulders Display', NAR = 'Archivo Narrow', BORRA = { 2: 0.05, 3: 0.12, 4: 0.18, 5: 0.24, 6: 0.16, 7: 0, 8: 0.32 }; let PGN = 2, VER = 0;
// gota que desce: fio reto e pingo pesado embaixo
export function escorre(c, x, y, L, k, o = { f: '#000' }) { poli(c, [[x - k * 0.22, y], [x + k * 0.22, y], [x + k * 0.3, y + L - k * 1.7], [x + k, y + L - k * 0.2], [x + k * 0.55, y + L + k * 0.7], [x - k * 0.55, y + L + k * 0.7], [x - k, y + L - k * 0.2], [x - k * 0.3, y + L - k * 1.7]], o); }
// título escrito com o dedo: vapor em volta, beira branca da água empurrada, noite dentro do traço e uns pingos
function dedoTit(c, s, x, y, w, tmax) {
  const H = Math.min(tmax * 0.86, w / largDedo(s)), r = rng(Math.round(s.length * 131 + y * 7)), { tr, w: ww } = escreve(s, x + H * 0.05, y, H), lw = Math.max(0.62, H * 0.165), n = Math.round(ww * H * 0.75);
  for (let i = 0; i < n; i++) circ(c, x - 0.6 + r() * (ww + 1.2), y - 0.9 + r() * (H + 1.8), 0.05 + r() * r() * 0.17, { f: '#000' });
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [cor, k] of [['#fff', lw + Math.min(1.1, H * 0.16)], ['#000', lw]]) { c.strokeStyle = cor; for (const t of tr) { const p = mole(t); c.lineWidth = k; c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); } } c.restore();
  if (H > 3.6) { const m = Math.round(ww / 9); for (let i = 0; i < m; i++) { const t = tr[Math.floor(r() * tr.length)], b = t.reduce((u, v) => (v[1] > u[1] ? v : u)); if (b[1] > y + H * 0.8) escorre(c, b[0], b[1], 0.9 + r() * 1.3, 0.26); } for (const t of tr) if (r() < 0.6) { const [a, b] = t[Math.floor(r() * (t.length - 1))]; circ(c, a, b, lw * 0.12, { f: '#fff' }); } }
  return { t: H, cap: H, yb: y + H + (/[Ç,;Q]/.test(s.toUpperCase()) ? H * 0.12 : 0) };
}
const nFaixa = FAIXAS.map((f, i) => { const m = /faixa (\d+)/.exec(f.info || ''); return m ? +m[1] : i + 1; }), TOTAL = Math.max(...nFaixa, FAIXAS.length);
const S = {
  MI, bot: 91.4, indNum: 5.4, wRef: 19.4, titF: { f: BS, w: 800 }, cx: (s) => s.toUpperCase(), hImg: { p3: 14, p4: 16 }, nameT6: 2.75, alt6: 33.6, dySub6: 4.0, pitMax6: 6.0, qJogos: 15.2, dyJogos: 20.9,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.25 },
  nomes: { p2: 'DEDO NO VIDRO', p3: 'LADO DE FORA', p4: 'PONTO FINAL', p5: 'QUEM VAI JUNTO', p6: 'ITINERÁRIO', p6t: ['PARADAS'], p7: 'BALDEAÇÃO', p7t: 'OITO JOGOS + ENTRADA', p8: 'CATRACA', p8t: 'PASSAGEM' },
  cab(pg, n, nome) {
    PGN = n; const c = pg.ctx, par = lombadaDireita(n), r = rng(n * 53 + 7), X0 = 5.6, Y0 = 5.6, Y1 = ALT - 5.6, R = 6.2;   // borracha da janela: cantos só do lado de fora
    const borracha = (d, lw) => { c.beginPath(); if (par) { c.moveTo(LARG + 1, Y0 + d); c.lineTo(X0 + R, Y0 + d); c.arcTo(X0 + d, Y0 + d, X0 + d, Y0 + R, R - d); c.lineTo(X0 + d, Y1 - R); c.arcTo(X0 + d, Y1 - d, X0 + R, Y1 - d, R - d); c.lineTo(LARG + 1, Y1 - d); } else { const X1 = LARG - X0; c.moveTo(-1, Y0 + d); c.lineTo(X1 - R, Y0 + d); c.arcTo(X1 - d, Y0 + d, X1 - d, Y0 + R, R - d); c.lineTo(X1 - d, Y1 - R); c.arcTo(X1 - d, Y1 - d, X1 - R, Y1 - d, R - d); c.lineTo(-1, Y1 - d); } c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); };
    borracha(0.65, 1.3); borracha(1.95, 0.2);
    // umidade: gotinhas na margem de fora e embaixo, mais a cada página
    const ma = par ? [X0 + 2.1, MI - 0.95] : [LARG - MI + 0.95, LARG - X0 - 2.1], N = 26 + n * 30; for (let i = 0; i < N; i++) { const b = Y0 + 3 + Math.pow(r(), 0.7) * (Y1 - Y0 - 6), q = 0.07 + r() * r() * 0.3; circ(c, ma[0] + r() * (ma[1] - ma[0]), b, q, r() < 0.5 ? { f: '#000' } : { s: '#000', lw: 0.1 }); }
    for (let i = 0; i < Math.round(1 + n * 0.8); i++) escorre(c, ma[0] + 0.3 + r() * (ma[1] - ma[0] - 0.6), Y0 + 2 + r() * 40, 6 + r() * (4 + n * 5), 0.28 + r() * 0.16);
    // letreiro de destino: número da linha (a versão do zine) e a seção
    const y = 9.2, h = 6.6, o = { f: BS, w: 800 }; ret(c, MI, y, CW, h, { f: '#000' }); T(c, String(VER).padStart(3, '0'), MI + 1.6, y + h / 2 + capH(c, { ...o, t: 5.4 }) / 2, { ...o, t: 5.4, c: '#fff' }); const xn = MI + 3.0 + larg(c, '000', { ...o, t: 5.4 }); lin(c, xn, y + 1.1, xn, y + h - 1.1, 0.3, null, '#fff'); const wn = CW - (xn - MI) - 8.4, t = Math.min(5.4, 10 * wn / larg(c, nome, { ...o, t: 10 })); T(c, nome, xn + 1.6, y + h / 2 + capH(c, { ...o, t }) / 2, { ...o, t, c: '#fff' }); T(c, 'p.' + n, LARG - MI - 1.4, y + h / 2 + 0.8, { f: STM, t: 2.1, a: 'r', c: '#fff' });
    return 19.4;
  },
  tit: (c, s, y, o = {}) => dedoTit(c, s, MI, y, o.w_ || CW, o.tmax || 10),
  regua(c, y) { lin(c, MI, y, LARG - MI, y, 0.62); const r = rng(Math.round(y * 17)); for (let i = 0; i < 7; i++) escorre(c, MI + CW * (0.05 + 0.9 * r()), y, 0.7 + r() * 0.8, 0.2); },
  num(c, x, y, n, s = 2.5) { rr(c, x, y, s, s, s * 0.24); c.fillStyle = '#000'; c.fill(); const o = { f: BS, w: 800, t: s * 0.92 }; T(c, String(n), x + s / 2, y + s / 2 + capH(c, o) / 2, { ...o, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx, B = BORRA[PGN] || 0, base = { trat: 'xerox', desfoca: B * Math.min(w, h) / 14 }; if (o.disco) { gravura(pg, id, x, y, w, h, { ...base, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2 - 0.4, { s: '#000', lw: 0.8 }); circ(c, x + w / 2, y + h / 2, w / 2 - 1.3, { s: '#fff', lw: 0.3 }); return; }
    const R = Math.min(2.4, h * 0.18); gravura(pg, id, x + 0.5, y + 0.5, w - 1, h - 1, { ...base, foco: o.foco, zoom: o.zoom, mask: 'rr', raio: R }); const r = rng(Math.round(x * 3 + y * 11 + w)); c.save(); rr(c, x + 0.5, y + 0.5, w - 1, h - 1, R); c.clip();
    for (let i = 0; i < Math.round(w * (0.10 + PGN * 0.035)); i++) { const a = x + r() * w, b = y + r() * h * 0.4, L = h * (0.2 + r() * 0.55), k = 0.4 + r() * 0.35; escorre(c, a, b, L, k + 0.16, { f: '#fff' }); escorre(c, a + 0.1, b, L, k * 0.5); } for (let i = 0; i < w * h * 0.10; i++) { const a = x + r() * w, b = y + r() * h, q = 0.1 + r() * 0.28; circ(c, a, b, q, { f: '#fff' }); circ(c, a + q * 0.25, b + q * 0.25, q * 0.45, { f: '#000' }); } c.restore();
    c.lineWidth = 1.0; c.strokeStyle = '#000'; rr(c, x + 0.5, y + 0.5, w - 1, h - 1, R); c.stroke();
  },
  quadro(c, x, y, w, h) { c.strokeStyle = '#000'; c.lineWidth = 0.9; rr(c, x + 0.45, y + 0.45, w - 0.9, h - 0.9, 2.2); c.stroke(); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const X = x + i * cw + 0.25 + (i % 4 === 0 ? 0 : 0), k = cw - 0.6; c.beginPath(); c.roundRect(X, y - 0.1, k, 1.5, [0.5, 0.5, 0, 0]); if (i < n) { c.fillStyle = '#000'; c.fill(); } else { c.lineWidth = 0.17; c.strokeStyle = '#000'; c.stroke(); } ret(c, X - 0.12, y + 1.6, k + 0.24, 0.55, i < n ? { f: '#000' } : { s: '#000', lw: 0.17 }); } },   // assentos
  chave(c, x, y, w, h, fim) {   // passagem: picote dos dois lados e o canhoto
    const q = 1.05, n = Math.floor(h / (q * 2.1)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); for (let i = 0; i < n; i++) { const yy = y + h * (i + 0.5) / n; c.lineTo(x + w, yy - q * 0.8); c.arc(x + w, yy, q * 0.8, -Math.PI / 2, Math.PI / 2, true); } c.lineTo(x + w, y + h); c.lineTo(x, y + h); for (let i = n - 1; i >= 0; i--) { const yy = y + h * (i + 0.5) / n; c.lineTo(x, yy + q * 0.8); c.arc(x, yy, q * 0.8, Math.PI / 2, -Math.PI / 2, true); } c.closePath(); c.lineWidth = 0.55; c.strokeStyle = '#000'; c.stroke();
    EMB2.vidro[3](c, x + 7.4, y + h / 2, 5.0, null, 0.2); lin(c, x + 13.6, y + 0.6, x + 13.6, y + h - 0.6, 0.2, [0.7, 0.6]); const tx = x + 15.2, tw = w - 17.0; T(c, 'PASSAGEM · PIX · CELULAR', tx, y + 3.8, { f: NAR, w: 700, t: 1.6, sp: 0.05 }); T(c, FONE, tx, y + 9.0, { f: BS, w: 800, t: Math.min(6.6, 10 * tw / larg(c, FONE, { f: BS, w: 800, t: 10 })) }); P(c, fim, tx, y + 11.2, tw, { f: NAR, w: 600, t: 1.38, ent: 1.14 });
  },
  rodape(pg, id) { creditoEm(pg.ctx, id, MI, 95.4, CW, { f: STM }, 1.35); },
  sub6(c, x, y, w, f, i) {   // a linha do disco com todos os pontos; o cheio é o desta faixa
    const L = w - 0.8, X = (k) => x + 0.6 + (L - 1.2) * (k - 1) / Math.max(1, TOTAL - 1), yy = y - 0.45; lin(c, x + 0.6, yy, x + L - 0.6, yy, 0.42); for (let k = 1; k <= TOTAL; k++) { const eu = k === nFaixa[i]; circ(c, X(k), yy, eu ? 0.95 : 0.46, eu ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.2 }); }
  },
  legenda6: 'a linha é o disco, cada ponto uma faixa; o cheio é o ponto desta',
};
// ───────────────────────── pôster: a janela larga ─────────────────────────
// A folha inteira é a janela do fundo do ônibus. As frases do pôster são escritas com o dedo no vapor e pelo traço se vê a rua à noite.
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, px = c.getTransform().a, r = rng((ed.semente || 1) * 5 + 9), gx = 9.5, gy = 32.5, gw = 278, gh = 166.5, fr = (POSTER.ordem && POSTER.ordem.length ? POSTER.ordem : ((ed.poster && ed.poster.v) || []).map((id) => textoV(id))).slice(0, 4);
  // letreiro de destino
  const o = { f: BS, w: 800 }; const tl = 19.5; rr(c, 6, 5, 285, 21.4, 3); c.fillStyle = '#000'; c.fill(); const nl = String(ed.versao || 0).padStart(3, '0'); T(c, nl, 12, 22.2, { ...o, t: tl, c: '#fff' }); const xn = 15 + larg(c, nl, { ...o, t: tl }); lin(c, xn, 8, xn, 23.4, 0.9, null, '#fff'); T(c, 'EMBAÇADO', xn + 5, 22.2, { ...o, t: tl, c: '#fff' }); T(c, 'flávio XL · ' + FORMATO + ' · 2023', 285, 13.4, { f: STM, t: 5.0, a: 'r', c: '#fff' }); if (POSTER.vida) T(c, POSTER.vida, 285, 21.8, { f: NAR, w: 700, t: Math.min(6.4, 10 * (270 - xn - 5 - larg(c, 'EMBAÇADO', { ...o, t: tl })) / larg(c, POSTER.vida, { f: NAR, w: 700, t: 10 })), a: 'r', c: '#fff' });
  // vapor
  c.save(); rr(c, gx, gy, gw, gh, 13); c.clip(); campo(pg, gx, gy, gw, gh, (a, b) => 0.02 + 0.13 * fbm(a * 0.03, b * 0.025, 6) + 0.05 * b / gh, { trat: 'grao', tam: 0.34, semente: 8 }); for (let i = 0; i < 420; i++) { const a = gx + r() * gw, b = gy + gh * Math.sqrt(r()), q = 0.35 + r() * r() * 1.5; circ(c, a, b, q, { f: '#fff', s: '#000', lw: 0.2 }); } c.restore();
  // quebra as frases em linhas do maior tamanho que couber
  // frase comprida quebra em duas partes parecidas (a palavra nunca sobra sozinha à toa)
  const meio2 = (f) => { const p = f.split(' '); let best = [f]; let m = 1e9; for (let k = 1; k < p.length; k++) { const a = p.slice(0, k).join(' '), b = p.slice(k).join(' '), q = Math.max(largDedo(a), largDedo(b)); if (q < m) { m = q; best = [a, b]; } } return best; };
  let H = 30, ls; for (; H > 8; H -= 0.25) { ls = fr.flatMap((f) => (largDedo(f, H) > gw - 26 ? meio2(f) : [f])); if (ls.length * H * 1.56 <= gh - 20 && ls.every((l) => largDedo(l, H) <= gw - 26)) break; }
  const nov = () => { const k = document.createElement('canvas'); k.width = pg.cv.width; k.height = pg.cv.height; const g = k.getContext('2d'); g.setTransform(c.getTransform()); g.lineCap = 'round'; g.lineJoin = 'round'; return [k, g]; }, [km, m] = nov(), lw = H * 0.17, pas = (gh - 16) / ls.length, gotas = []; m.strokeStyle = '#000'; m.fillStyle = '#000';
  ls.forEach((l, j) => { const w = largDedo(l, H), x = gx + 14 + (gw - 28 - w) * [0.02, 0.5, 0.14, 0.7, 0.3, 0.6][j % 6], y = gy + 7 + pas * j + (pas - H) / 2 + 1.2; escreve(l, x, y, H).tr.forEach((t) => { const p = mole(mole(t)); dedo(m, p, lw, r); const b = p.reduce((u, v) => (v[1] > u[1] ? v : u)); if (r() < 0.42) gotas.push([b[0], b[1] + lw * 0.2, j === ls.length - 1]); }); });
  gotas.forEach(([a, b, fim]) => { const L = fim ? Math.min(5 + r() * 26, gy + gh - 6 - b) : (pas - H) * (0.3 + 0.62 * r()); if (L > 3) { m.lineWidth = 0.75; m.beginPath(); m.moveTo(a, b); m.lineTo(a + 0.2, b + L); m.stroke(); m.beginPath(); m.ellipse(a + 0.2, b + L, 1.0, 1.7, 0, 0, TAU); m.fill(); } });
  const [kh, g] = nov(); g.setTransform(1, 0, 0, 1, 0, 0); const hal = H * 0.045 * px; for (let a = 0; a < 20; a++) g.drawImage(km, Math.cos(a / 20 * TAU) * hal, Math.sin(a / 20 * TAU) * hal); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, kh.width, kh.height);
  const [kn, n] = nov(); noite(n, gx, gy, gw, gh, rng(12)); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(kn, 0, 0);
  c.save(); rr(c, gx, gy, gw, gh, 13); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(kh, 0, 0); c.drawImage(km, 0, 0); c.restore();
  // borracha e aviso
  c.strokeStyle = '#000'; c.lineWidth = 2.8; rr(c, gx, gy, gw, gh, 13); c.stroke(); c.lineWidth = 0.5; rr(c, gx - 3.6, gy - 3.6, gw + 7.2, gh + 7.2, 16); c.stroke(); const av = 'SAÍDA DE EMERGÊNCIA', oA = { f: AN, t: 6.4 }, wa = larg(c, av, oA) + 9; ret(c, 148.5 - wa / 2, 196.6, wa, 10.4, { f: '#fff', s: '#000', lw: 0.9 }); T(c, av, 148.5, 196.6 + 5.2 + capH(c, oA) / 2, { ...oA, a: 'c' }); return pg;
}
const MOD = estetica('vidro', 'Vidro', { S, capa, poster });
export default { ...MOD, desenha(ed, pxmm) { VER = ed.versao || 0; return MOD.desenha(ed, pxmm); } };
