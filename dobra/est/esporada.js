// ESPORADA · estética exclusiva de THE MUSHROOM TAPE (2021), nos dois lados da fita. Lado A = MICÉLIO (a rede por baixo da terra);
// lado B = CORPO DE FRUTIFICAÇÃO (a esporada: chapéu virado no papel, a própria queda dos esporos imprime as lamelas).
// No pôster do lado B cada verso é uma lamela: linha comprida vai do pé à borda, linha curta fica na borda, como as lamélulas do cogumelo.
// Os dois pôsteres A4 empilhados formam um A3 de pé: em cima o corpo de frutificação, embaixo o micélio, com a mesma linha de terra.
import { pagina, T, larg, capH, ret, lin, circ, campo, fbm, rng, PAG } from '../motor/base.js';
import { mao } from '../motor/mao.js';
import { traca, textoNo, largTexto, medidor } from './trilho.js';
import { FAIXAS, FORMATO, OBRA_ID } from '../dados/fixos.js';
import { W as LARG, titulo, creditoEm, estetica, lombadaDireita, FONE } from './pele.js';
import { gravura, P, poli } from '../motor/base.js';
import { EMB2 } from '../motor/emblemas2.js';
import { VERSOS, textoV } from '../dados/conteudo.js';
import { OBRA } from '../dados/obra.js';
const AN = 'Anton', NAR = 'Archivo Narrow', STM = 'Share Tech Mono', MARC = 'Covered By Your Grace', W = PAG.W, PI2 = Math.PI * 2;
export const LADO = OBRA_ID.endsWith('b') ? 'B' : 'A';
const FRASE = { A: 'somos fungos filamentosos', B: 'e eis um corpo de frutificação' };   // descrição da Tape (15/10/2021), repartida entre os lados

// tom da esporada em (x, y) relativo ao centro: lamelas em três gerações, borda irregular, vento que carrega os esporos
export function tomEsporada(x, y, R, s = 3, n = 46) {
  const r = Math.hypot(x, y) / R, a = Math.atan2(y, x), aw = a + (fbm(x / R * 2.2 + 9, y / R * 2.2, s) - 0.5) * 0.10, borda = 1 + (fbm(Math.cos(a) * 1.7 + 5, Math.sin(a) * 1.7, s + 1) - 0.5) * 0.12;
  const g = (k, ini) => { const v = Math.abs(Math.cos(aw * k / 2)); return r > ini ? Math.pow(1 - v, 0.8) * Math.min(1, (r - ini) * 9) : 0; };
  let t = Math.max(g(n, 0.13), g(n * 2, 0.5), g(n * 4, 0.78) * 0.9); const pe = r < 0.13 ? Math.max(0, (r - 0.085) * 14) * 0.8 : 1;
  const dens = 0.62 + 0.62 * (fbm(x / R * 1.3, y / R * 1.3 + 4, s + 2) - 0.32), fora = r > borda ? Math.max(0, Math.exp(-(r - borda) * 21) * 0.42 * (0.4 + fbm(x * 0.3, y * 0.3, s + 5)) - 0.035) : 1;
  return r > borda ? fora : Math.min(1, t * pe * dens * 1.25 + 0.07);
}
function etiqueta(c, x, y, w, k = 1) {              // etiqueta de fita: quadrado do lado e três linhas escritas à mão
  const q = 15 * k; ret(c, x, y, w, q, { f: '#fff', s: '#000', lw: 0.5 * k }); ret(c, x, y, q, q, { f: '#000' }); T(c, LADO, x + q / 2, y + q / 2 + capH(c, { f: AN, t: 14 * k }) / 2, { f: AN, t: 14 * k, a: 'c', c: '#fff' });
  const ls = ['THE MUSHROOM TAPE', LADO === 'A' ? 'micélio' : 'corpo de frutificação', 'flávio XL · 2021']; ls.forEach((s, i) => { const yy = y + (4.6 + i * 4.75) * k; lin(c, x + q + 2 * k, yy + 0.7 * k, x + w - 2 * k, yy + 0.7 * k, 0.16 * k); const o = { f: MARC, t: (i ? 4.4 : 5.2) * k }, tt = Math.min(o.t, o.t * (w - q - 4.4 * k) / larg(c, s, o)); T(c, s, x + q + 2.4 * k, yy, { ...o, t: tt }); });
  return y + q;
}
// rede de hifas: cresce de cada faixa para baixo, uma raiz por vez, bifurca e se liga às vizinhas (anastomose) quando chega perto
export function rede(c, r, raizes, x0, x1, y1, k = 1, o = {}) {
  const nos = [], filas = raizes.map(([x, y], g) => [{ x, y, a: Math.PI / 2 + (r() - 0.5) * 0.5, lw: 0.62 * k, g }]), max = o.passos || 3600; let passos = 0, vez = 0;
  while (passos < max && filas.some((f) => f.length)) {
    const fila = filas[vez++ % filas.length]; if (!fila.length) continue;
    const h = fila.splice(Math.floor(r() * Math.min(fila.length, 14)), 1)[0]; let { x, y, a, lw, g } = h; const pts = [[x, y]], n = 8 + Math.floor(r() * 22);
    for (let i = 0; i < n; i++) { passos++; a += (r() - 0.5) * 0.62; if (Math.sin(a) < 0.08) a += Math.cos(a) > 0 ? 0.3 : -0.3; x += Math.cos(a) * 0.95 * k; y += Math.sin(a) * 0.95 * k; if (x < x0 || x > x1 || y > y1) break; pts.push([x, y]); if (i % 5 === 4) nos.push([x, y, g]); if (r() < 0.085 && fila.length < 16) fila.push({ x, y, a: a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), lw: Math.max(0.09 * k, lw * 0.72), g }); }
    traca(c, pts, lw); if (lw > 0.3 * k) for (let i = 4; i < pts.length - 1; i += 5) { const [p, q] = [pts[i], pts[i + 1]], an = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; lin(c, p[0] - Math.cos(an) * lw, p[1] - Math.sin(an) * lw, p[0] + Math.cos(an) * lw, p[1] + Math.sin(an) * lw, 0.12 * k, null, '#fff'); }
    if (x > x0 && x < x1 && y < y1 && lw > 0.13 * k) fila.push({ x, y, a, lw: lw * 0.86, g });
  }
  let liga = 0; for (let i = 0; i < nos.length && liga < 46; i += 7) { const [x, y, g] = nos[i], v = nos.find(([a, b, d]) => d !== g && Math.hypot(a - x, b - y) < 3.4 * k && Math.hypot(a - x, b - y) > 1 * k); if (v) { traca(c, [[x, y], [(x + v[0]) / 2 + (r() - 0.5) * k, (y + v[1]) / 2 + (r() - 0.5) * k], [v[0], v[1]]], 0.16 * k); liga++; } }
}
// cada título desce da linha de terra como uma raiz fina; .pontas = onde a palavra termina (a hifa segue dali); .desenha() põe o texto por cima da rede
export function titulosHifa(c, r, pes, o) {
  const its = pes.map(([x, y], i) => {
    const s = FAIXAS[i].t.replace(/^Intro · /, ''), f = { f: NAR, w: 700, t: o.t, sp: 0.03 }, w = largTexto(c, s, f) + 3.2 * o.k, pts = [], amp = 0.55 * o.k, fase = r() * 6.28; for (let j = 0; j <= 40; j++) { const u = j / 40; pts.push([x + amp * Math.sin(fase + u * 4.2) - amp * Math.sin(fase), y + u * w]); }
    const m = medidor(pts), fim = m.em(m.tot); return { s, f, pts, w, fim: [fim.x, fim.y - 0.6 * o.k] };
  });
  return { pontas: its.map((t) => t.fim), desenha() { its.forEach(({ s, f, pts, w }) => { const ini = pts.slice(0, 1 + Math.round(40 * 1.2 * o.k / w)); if (ini.length > 1) traca(c, ini, 0.45 * o.k); textoNo(c, s, pts, 1.7 * o.k, { ...f, ct: { w: 0.5 * o.k, c: '#fff' } }, o.t * 0.34); textoNo(c, s, pts, 1.7 * o.k, f, o.t * 0.34); }); } };
}
export function capa(ed, pg) {
  const c = pg.ctx, r = rng((ed.semente || 1) * 5 + (LADO === 'B' ? 2 : 1)), cm = mao(c, 5, { tremor: 0.05, pressao: 0.3 }), X = 6.4, L = W - 12.8, y1 = etiqueta(c, X, 6.4, L);
  if (LADO === 'B') { const R = 30.4, cx = W / 2, cy = y1 + 3.6 + R; campo(pg, 1, cy - R * 1.12, W - 2, R * 2.24, (x, y) => tomEsporada(x + 1 - cx, y - R * 1.12, R), { trat: 'grao', tam: 0.17, semente: 5 }); }
  else {
    const yt = y1 + 4.2, n = FAIXAS.length, dx = L / n, tits = titulosHifa(c, r, FAIXAS.map((f, i) => [X + dx * (i + 0.5), yt]), { t: 2.75, k: 1 });
    lin(c, X, yt, X + L, yt, 0.6); for (let i = 0; i < 90; i++) { const x = X + r() * L; lin(c, x, yt - 0.3, x + (r() - 0.5) * 0.7, yt - 0.7 - r() * 1.1, 0.14); }
    rede(cm, r, tits.pontas, X, X + L, 91); tits.desenha();
  }
  T(c, FRASE[LADO], W / 2, 95.6, { f: MARC, t: 4.6, a: 'c' }); T(c, FORMATO, W / 2, 98.9, { f: STM, t: 1.6, a: 'c' });
}
// lamelas de texto: um verso por lamela. Longa (par) sai do pé e segue em linha até a borda; curta (ímpar) nasce no meio e termina na borda
export function roda(c, cx, cy, R, textos, o = {}) {
  const n = textos.length, f = { f: NAR, w: 600, t: o.t || 2.7 }, meio = R * 0.53, r0 = Math.max(12, (n / 2) * (o.passo || 2.9) / PI2);
  textos.forEach((s, i) => {
    const a = i / n * PI2 - Math.PI / 2, longa = i % 2 === 0, ini = longa ? r0 : meio, util = R - ini, w0 = larg(c, s, f), t = Math.min(f.t, f.t * util / w0), w = w0 * t / f.t, inv = Math.cos(a) < -1e-6;
    c.save(); c.translate(cx, cy); c.rotate(inv ? a + Math.PI : a); const sg = inv ? -1 : 1, d = longa ? ini : R - w;                       // longa encosta no pé; curta, na borda
    T(c, s, sg * (inv ? d + w : d), t * 0.33, { ...f, t }); if (longa && R - ini - w > 3) lin(c, sg * (ini + w + 1), 0, sg * R, 0, 0.2); if (!longa && R - w - meio > 3) lin(c, sg * meio, 0, sg * (R - w - 1), 0, 0.2); c.restore();
  });
  return r0;
}
// ligação entre dois pontos da rede: caminho que vagueia mas chega (ponte browniana suave), com septos
export function ligacao(c, r, [x0, y0], [x1, y1], lw) {
  const n = 46, a = [r() * 6.28, r() * 6.28], amp = Math.min(13, Math.abs(x1 - x0) * 0.10 + 4), pts = []; for (let i = 0; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t), v = Math.sin(Math.PI * t); pts.push([x0 + (x1 - x0) * e + v * amp * (0.6 * Math.sin(5 * t + a[0]) + 0.4 * Math.sin(11 * t + a[1])), y0 + (y1 - y0) * t + v * amp * 0.35 * Math.sin(7 * t + a[1])]); }
  traca(c, pts, lw + 1.1, '#fff'); traca(c, pts, lw); for (let i = 3; i < n; i += 5) { const [p, q] = [pts[i], pts[i + 1]], an = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; lin(c, p[0] - Math.cos(an) * lw, p[1] - Math.sin(an) * lw, p[0] + Math.cos(an) * lw, p[1] + Math.sin(an) * lw, 0.45, null, '#fff'); }
}
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, terra = LADO === 'B' ? 203.5 : 6.5, r = rng(9);   // para juntar: cortar o B na linha de terra e colar em cima da linha do A
  // um verso do banco por lamela, na ordem das faixas (no máximo 92, que é o que se lê sem lupa); sem letra, os títulos ocupam o lugar
  const base = FAIXAS.map((f) => f.t); let textos = VERSOS.length >= 24 ? VERSOS.map((v) => textoV(v.id)) : [...Array(13)].flatMap(() => base); const MAX = 92; if (textos.length > MAX) { const n = textos.length; textos = textos.filter((_, i) => Math.floor(i * MAX / n) !== Math.floor((i - 1) * MAX / n)); } if (textos.length % 2) textos.pop();
  for (let i = 0; i + 1 < textos.length; i += 2) if (textos[i].length < textos[i + 1].length) [textos[i], textos[i + 1]] = [textos[i + 1], textos[i]];   // em cada par, o verso maior fica com a lamela comprida
  if (LADO === 'B') {
    const R = 91, cx = 148.5, cy = 103, r0 = roda(c, cx, cy, R, textos); circ(c, cx, cy, r0 - 2, { s: '#000', lw: 0.8 });
    campo(pg, 4, 1, 289, 206, (x, y) => { const q = Math.hypot(x + 4 - cx, y + 1 - cy) / R; return q > 1.008 ? Math.max(0, Math.exp(-(q - 1.008) * 13) * 0.55 * (0.35 + fbm(x * 0.12, y * 0.12, 4)) - 0.02) : 0; }, { trat: 'grao', tam: 0.34, semente: 3 });
    ret(c, 0, terra + 0.6, 297, 14, { f: '#fff' }); etiqueta(c, 8, 8, 66, 1.2); ['e eis um', 'corpo de', 'frutificação'].forEach((s, i) => T(c, s, 288, 16.6 + i * 10.4 + (i === 2 ? 1.7 : 0), { f: MARC, t: 11.6, a: 'r' }));
  } else {   // a rede tem dado dentro: cada faixa desce até os outros discos em que ela está; faixa sem linhagem termina em ponta livre
    const cm = mao(c, 5, { tremor: 0.1, pressao: 0.3 }), t = titulosHifa(c, r, FAIXAS.map((f, i) => [24 + i * 250 / (FAIXAS.length - 1), terra]), { t: 7.4, k: 2.4 }), LG = (OBRA && OBRA.linhagem) || {}, yn = 160;
    const discos = [...new Map(Object.values(LG).flat().map(([d, a]) => [d, a]))].sort((a, b) => a[1].localeCompare(b[1])), xd = (d) => 27 + discos.findIndex(([q]) => q === d) * 243 / Math.max(1, discos.length - 1);
    rede(cm, r, t.pontas, 6, 291, yn - 4, 1.9, { passos: 1500 });
    FAIXAS.forEach((f, i) => (LG[f.v] || []).forEach(([d]) => ligacao(c, r, t.pontas[i], [xd(d), yn], 2.0)));
    t.desenha(); discos.forEach(([d, a]) => { const x = xd(d); circ(c, x, yn, 3.4, { f: '#fff', s: '#000', lw: 1.5 }); circ(c, x, yn, 1.3, { f: '#000' }); const o = { f: NAR, w: 700, t: 5.0 }, oh = { ...o, a: 'c', ct: { w: 1.6, c: '#fff' } }; T(c, d, x, yn + 9.6, oh); T(c, d, x, yn + 9.6, { ...o, a: 'c' }); T(c, a, x, yn + 14.6, { f: STM, t: 4.2, a: 'c' }); });
    ret(c, 0, 178, 297, 32, { f: '#fff' }); etiqueta(c, 8, 182, 88, 1.38); T(c, FRASE.A, 106, 199, { f: MARC, t: 13 });
  }
  lin(c, 0, terra, 297, terra, 1.4); for (let i = 0; i < 260; i++) { const x = r() * 297; if (LADO === 'B') lin(c, x, terra - 0.6, x + (r() - 0.5) * 1.4, terra - 1.4 - r() * 2.6, 0.22); }
  return pg;
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Todo cabeçalho é etiqueta de fita. Lado A: a linha de terra atravessa o zine e a hifa desce pela margem de fora. Lado B: o corte do chapéu atravessa
// o zine, as lamelas pendem dele e os esporos caem pela margem, mais numerosos a cada página.
const MI = 9.4, CW = LARG - 2 * MI, ehB = LADO === 'B', G = { trat: 'grao', tam: 0.13, ganho: 1.05 };
const esporo = (c, x, y, k, o = { f: '#000' }, a = -0.55) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, k * 1.3, k * 0.92, 0, 0, PI2); if (o.f) { c.fillStyle = o.f; c.fill(); } if (o.s) { c.strokeStyle = o.s; c.lineWidth = o.lw; c.stroke(); } c.beginPath(); c.moveTo(-k * 1.2, k * 0.24); c.lineTo(-k * 1.72, k * 0.06); c.lineTo(-k * 1.22, -k * 0.2); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore(); };
// lamelas em corte: lâminas afiladas, juntas e irregulares (longa, lamélula, curta), com a beira ondulada
function lamelas(c, r, x0, x1, y, h) { let i = 0; for (let x = x0 + 0.2; x < x1; x += 0.4 + r() * 0.2, i++) { const L = h * [1, 0.34, 0.64, 0.3][i % 4] * (0.84 + r() * 0.2) * (0.9 + 0.1 * Math.sin(x * 0.42)), b = i % 4 === 0 ? 0.17 : 0.11, d = (r() - 0.5) * 0.24; poli(c, [[x - b, y], [x + b, y], [x + d + 0.03, y + L], [x + d - 0.03, y + L]], { f: '#000' }); } }
function margem(pg, n) {
  const c = pg.ctx, r = rng(n * 71 + (ehB ? 5 : 2)), fora = lombadaDireita(n) ? 0 : 1, X = (x) => (fora ? LARG - x : x);
  if (!ehB) {
    const yT = 17.4, cm = mao(c, n * 7, { tremor: 0.04, pressao: 0.35 }); lin(c, 0, yT, LARG, yT, 0.55); for (let i = 0; i < 120; i++) { const x = r() * LARG; lin(c, x, yT - 0.25, x + (r() - 0.5) * 0.8, yT - 0.6 - r() * 1.0, 0.13); }
    // duas hifas descem a margem inteira e se cruzam; as finas saem delas e morrem perto
    for (const [k, lw] of [[0, 0.62], [1, 0.34]]) { const f = [r() * 6, r() * 6], p = []; for (let y = yT; y <= 100.4; y += 0.9) p.push([X(6.75 + 0.95 * Math.sin(y * 0.13 + f[0] + k * 2.4) + 0.45 * Math.sin(y * 0.41 + f[1])), y]); traca(cm, p, lw); for (let i = 5; i < p.length; i += 6) { const [x, y] = p[i]; if (lw > 0.5) lin(c, x - 0.6, y, x + 0.6, y + 0.1, 0.2, null, '#fff'); if (r() < 0.8) { const s = r() < 0.5 ? -1 : 1, L = 1.0 + r() * 1.5; traca(cm, [[x, y], [Math.min(LARG - 5.1, Math.max(5.1, x + s * L * 0.7)), y + 0.9], [Math.min(LARG - 5.1, Math.max(5.1, x + s * L)), y + 2.4 + r() * 1.5]], 0.19); } } }
    return;
  }
  const yC = 17.2; lin(c, 0, yC - 0.15, LARG, yC - 0.15, 0.9); lamelas(c, r, 0, LARG, yC, 4.0);   // o corte do chapéu: três gerações de lamela
  const N = 46 + n * 34; for (let k = 0; k < N; k++) { const v = Math.pow(r(), 0.5), x = X(5.2 + r() * 3.0), q = 0.16 + r() * 0.2; esporo(c, x, yC + 5 + v * 77, q, { f: '#000' }, (r() - 0.5) * 2); }
}
const RC = (OBRA && OBRA.linhagem) || {};
const S = {
  MI, bot: 93.4, indNum: 5.2, wRef: 20.0, titF: { f: MARC }, cx: (s) => s, hImg: { p3: 14, p4: 16 }, nameT6: 3.05, semLinha6: true, alt6: ehB ? 34.4 : 37.6, dySub6: 4.0, qJogos: 15.4, dyJogos: 21.4,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.25 },
  nomes: ehB ? { p2: 'LAMELAS', p3: 'NOTA DE CAMPO', p4: 'PÍLEO', p5: 'SIMBIOSE', p6: 'COLETA', p6t: ['FAIXAS DO LADO B'], p7: 'ESPOROS', p7t: 'OITO ESPOROS + ENTRADA', p8: 'DISPERSÃO', p8t: 'ESPALHE' }
    : { p2: 'SUBSTRATO', p3: 'NOTA DE CAMPO', p4: 'HIFA', p5: 'SIMBIOSE', p6: 'COLETA', p6t: ['FAIXAS DO LADO A'], p7: 'ESPOROS', p7t: 'OITO ESPOROS + ENTRADA', p8: 'DISPERSÃO', p8t: 'ESPALHE' },
  cab(pg, n, nome) {   // etiqueta de fita: quadrado do lado, nome da seção à mão, faixa de baixo impressa
    const c = pg.ctx, y = 5.8, h = 9.0; margem(pg, n); ret(c, MI, y, CW, h, { f: '#fff', s: '#000', lw: 0.45 }); ret(c, MI, y, h, h, { f: '#000' }); const oA = { f: AN, t: 8.4 }; T(c, LADO, MI + h / 2, y + h / 2 + capH(c, oA) / 2, { ...oA, a: 'c', c: '#fff' });
    lin(c, MI + h + 1.8, y + 5.7, LARG - MI - 1.8, y + 5.7, 0.16); T(c, nome, MI + h + 2.2, y + 5.0, { f: MARC, t: 5.4 }); T(c, 'p. ' + n, LARG - MI - 2.2, y + 5.0, { f: MARC, t: 4.6, a: 'r' }); T(c, 'THE MUSHROOM TAPE · 2021', MI + h + 2.2, y + 7.9, { f: STM, t: 1.5, sp: 0.06 }); T(c, ehB ? 'CORPO DE FRUTIFICAÇÃO' : 'MICÉLIO', LARG - MI - 2.2, y + 7.9, { f: STM, t: 1.5, a: 'r', sp: 0.06 });
    return ehB ? 23.0 : 20.6;
  },
  tit: (c, s, y, o = {}) => titulo(c, s, MI, y, o.w_ || CW, { f: MARC }, (o.tmax || 10) * 1.22),
  regua(c, y) {   // A: hifa com septos; B: beira do chapéu
    if (ehB) { lin(c, MI, y - 0.5, MI + CW, y - 0.5, 0.5); lamelas(c, rng(Math.round(y * 10)), MI, MI + CW, y - 0.4, 1.7); return; }
    const p = Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [MI + CW * u, y + 0.42 * Math.sin(u * 17 + y) + 0.2 * Math.sin(u * 41)]; }); traca(c, p, 0.55); for (let i = 4; i < 60; i += 7) lin(c, p[i][0], p[i][1] - 0.36, p[i][0], p[i][1] + 0.36, 0.2, null, '#fff'); for (const [i, d] of [[13, 1], [31, -1], [47, 1]]) traca(c, [p[i], [p[i][0] + 1.1, p[i][1] + d * 0.8], [p[i][0] + 2.7, p[i][1] + d * 1.0]], 0.2);
  },
  num(c, x, y, n, s = 2.5) { const k = s / 2.3, X = x + s * 0.56, Y = y + s * 0.5; esporo(c, X, Y, k); T(c, String(n), X + 0.05, Y + capH(c, { f: NAR, w: 700, t: s * 0.74 }) / 2, { f: NAR, w: 700, t: s * 0.74, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {   // foto granulada presa por cantoneiras, como no caderno de campo
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...G, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.5 }); for (let k = 0; k < 6; k++) { const a = k / 6 * PI2, q = w / 2; poli(c, [[x + q + Math.cos(a - 0.09) * q, y + q + Math.sin(a - 0.09) * q], [x + q + Math.cos(a) * (q - 1.1), y + q + Math.sin(a) * (q - 1.1)], [x + q + Math.cos(a + 0.09) * q, y + q + Math.sin(a + 0.09) * q]], { f: '#000' }); } return; }
    gravura(pg, id, x, y, w, h, { ...G, ...o, ganho: Math.max(1.05, o.ganho || 1) }); const k = Math.min(2.6, h * 0.2); for (const [a, b, p, q] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { poli(c, [[a - p * 0.5, b - q * 0.5], [a + p * k, b - q * 0.5], [a - p * 0.5, b + q * k]], { f: '#000' }); lin(c, a + p * (k + 0.5), b - q * 0.35, a - p * 0.35, b + q * (k + 0.5), 0.12, null, '#fff'); }
  },
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.45 }); for (const a of [1.2, w - 1.2]) { circ(c, x + a, y + 1.2, 0.42, { s: '#000', lw: 0.18 }); lin(c, x + a - 0.3, y + 1.2, x + a + 0.3, y + 1.2, 0.14); } },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const X = x + (i + 0.5) * cw, Y = y + 0.95; if (i < n) traca(c, [[X, Y], [X + 0.25, Y + 1.0], [X - 0.15, Y + 1.7], [X + 0.3, Y + 2.3]], 0.22); esporo(c, X, Y, 0.62, i < n ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.17 }); } },   // esporo pago germina
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { s: '#000', lw: 0.6 }); EMB2.esporada[1](c, x + 7.4, y + h / 2, 5.6, null, 0.2); lin(c, x + 14.2, y + 1.6, x + 14.2, y + h - 1.6, 0.16, [0.5, 0.5]);
    const tx = x + 15.8, tw = w - 17.2; T(c, 'chave pix · celular', tx, y + 3.5, { f: MARC, t: 3.9 }); T(c, FONE, tx, y + 9.0, { f: AN, t: Math.min(5.0, 10 * tw / larg(c, FONE, { f: AN, t: 10 })) }); P(c, fim, tx, y + 11.1, tw, { f: NAR, w: 600, t: 1.42, ent: 1.16 });
  },
  rodape(pg, id, y) { creditoEm(pg.ctx, id, MI, y || 98.2, CW, { f: STM }, 1.4); },
  sub6(c, x, y, w, f) {   // para onde a faixa voltou depois: dado conferido na linhagem
    const l = (RC[f.v] || []).map(([d, a]) => d + ' ' + a), oo = { f: STM, t: 1.35 }; if (!l.length) { esporo(c, x + 0.8, y - 0.45, 0.4, { f: '#fff', s: '#000', lw: 0.16 }); T(c, 'só nesta fita', x + 2.2, y, oo); return; }
    circ(c, x + 0.5, y - 0.45, 0.45, { f: '#000' }); lin(c, x + 0.5, y - 0.45, x + 1.8, y - 0.45, 0.2); const s = l.join(' · '); T(c, s, x + 2.2, y, { ...oo, t: Math.min(1.35, 10 * (w - 2.4) / larg(c, s, { ...oo, t: 10 })) });
  },
  legenda6: Object.keys(RC).length ? 'ponto cheio: disco em que a faixa também está · à direita, a entrada na fita' : null,
};
export default estetica('esporada', 'Esporada', { S, capa, poster });
