// GATO · estética exclusiva de POR AQUI NINGUÉM SE CHOCA (2017). O poste da favela com a fiação emaranhada: cada fio carrega um verso e
// "choca" vale os dois sentidos, o espanto e o choque elétrico. No pôster, as frases ficam penduradas nos cabos, letra por letra,
// e as palavras em -oca da faixa-título correm pelos fios finos (a lista sai da letra, não é digitada).
import { pagina, T, larg, capH, ret, lin, circ, poli, rng, PAG, vao as vaoTit } from '../motor/base.js';
import { mao } from '../motor/mao.js';
import { fio, pontosDe, traca, textoNo, largTexto, medidor } from './trilho.js';
import { hachura } from './kit.js';
import { W as LARG, titulo, creditoEm, estetica, fechaLados, lombadaDireita, FONE } from './pele.js';
import { FORMATO, POSTER, ANO_R } from '../dados/fixos.js';
import { gravura, P } from '../motor/base.js';
import { OBRA } from '../dados/obra.js';
const AN = 'Anton', NAR = 'Archivo Narrow', STM = 'Share Tech Mono', W = PAG.W, H = PAG.H;
const LET = (OBRA && OBRA.letra) || {};
export const EM_OCA = [...new Set((LET.choca || []).flatMap((l) => l.toLowerCase().match(/[\p{L}]+oca(?![\p{L}])/gu) || []))];

// poste de concreto duplo T: duas faces, vão central com janelas
function poste(c, x, y0, y1, w) {
  ret(c, x, y0, w, y1 - y0, { f: '#fff' }); lin(c, x, y0, x, y1, w * 0.07); lin(c, x + w, y0, x + w, y1, w * 0.1); lin(c, x + w * 0.26, y0, x + w * 0.26, y1, w * 0.035); lin(c, x + w * 0.74, y0, x + w * 0.74, y1, w * 0.035);
  for (let y = y0 + w * 0.8; y < y1 - w * 1.6; y += w * 2.1) { ret(c, x + w * 0.34, y, w * 0.32, w * 1.35, { f: '#000' }); }
  hachura(c, x + w * 0.76, y0, w * 0.22, y1 - y0, w * 0.17, PI4, w * 0.03);
}
const PI4 = Math.PI / 4;
function isolador(c, x, y, s) { for (let i = 0; i < 3; i++) ret(c, x - s * (0.62 - i * 0.12), y - s * (0.42 + i * 0.4), s * (1.24 - i * 0.24), s * 0.26, { f: '#000' }); lin(c, x, y, x, y - s * 1.6, s * 0.16); }
function cruzeta(c, x0, x1, y, h, n) { ret(c, x0, y, x1 - x0, h, { f: '#fff', s: '#000', lw: h * 0.16 }); for (let i = 0; i < n; i++) isolador(c, x0 + (x1 - x0) * (i + 0.5) / n, y, h * 1.05); }
function rolo(c, x, y, rx, ry, n, r, lw) { for (let i = 0; i < n; i++) { const k = 1 - i * 0.07 + r() * 0.05, dx = (r() - 0.5) * rx * 0.16, dy = (r() - 0.5) * ry * 0.12, p = []; for (let a = 0; a <= 40; a++) { const t = a / 40 * Math.PI * 2; p.push([x + dx + rx * k * Math.cos(t), y + dy + ry * k * Math.sin(t)]); } traca(c, p, lw * (0.7 + r() * 0.7)); } }
function relogio(c, x, y, s) { ret(c, x, y, s, s * 1.35, { f: '#fff', s: '#000', lw: s * 0.06 }); circ(c, x + s / 2, y + s * 0.48, s * 0.32, { s: '#000', lw: s * 0.05 }); lin(c, x + s / 2, y + s * 0.48, x + s * 0.68, y + s * 0.3, s * 0.05); for (let i = 0; i < 5; i++) ret(c, x + s * (0.16 + i * 0.14), y + s * 0.98, s * 0.1, s * 0.18, { f: '#000' }); }
function trafo(c, x, y, w, h) { ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: w * 0.05 }); for (let i = 1; i < 8; i++) lin(c, x + w * i / 8, y + h * 0.16, x + w * i / 8, y + h * 0.86, w * 0.035); ret(c, x - w * 0.06, y - h * 0.06, w * 1.12, h * 0.1, { f: '#000' }); for (const k of [0.25, 0.5, 0.75]) isolador(c, x + w * k, y - h * 0.06, w * 0.16); }
function placa(c, x, y, w, h, linhas, rot, lw = 0.9) {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.translate(-w / 2, -h / 2); ret(c, 1.0, 1.1, w, h, { f: '#000' }); ret(c, 0, 0, w, h, { f: '#fff', s: '#000', lw }); ret(c, 1.3 * lw, 1.3 * lw, w - 2.6 * lw, h - 2.6 * lw, { s: '#000', lw: 0.16 });
  for (const [a, b] of [[2.6, 2.6], [w - 2.6, 2.6], [2.6, h - 2.6], [w - 2.6, h - 2.6]]) { circ(c, a * 1, b, 0.62 * lw, { f: '#000' }); }
  const pad = 5.0 * lw, ww = w - 2 * pad, ts = linhas.map((s) => 10 * ww / larg(c, s, { f: AN, t: 10 })), caps = linhas.map((s, i) => capH(c, { f: AN, t: ts[i] })), ot = (i) => ({ f: AN, t: ts[i], a: 'c' }), gaps = linhas.map((s, i) => (i < linhas.length - 1 ? vaoTit(c, { s, o: ot(i) }, { s: linhas[i + 1], o: ot(i + 1) }, 1.5 * lw, 0.3 * lw) : 0)), tot = caps.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0), k = Math.min(1, (h - 2 * 3.0 * lw) / tot); let yy = (h - tot * k) / 2;
  linhas.forEach((s, i) => { yy += caps[i] * k; T(c, s, w / 2, yy, { f: AN, t: ts[i] * k, a: 'c', sx: 1 / k > 1.35 ? 1.35 : 1 / k }); yy += gaps[i] * k; }); c.restore();
}

export function capa(ed, pg) {
  const c0 = pg.ctx, c = mao(c0, (ed.semente || 1) * 7 + 3, { tremor: 0.07, pressao: 0.3 }), r = rng((ed.semente || 1) * 13 + 5), PX = 46.2, PW = 5.2, X0 = 5.6, X1 = W - 5.6;
  const versos = (LET.choca || []).slice(36, 44), nos = [[PX - 11, 18.0], [PX - 5, 18.0], [PX + 9, 18.0], [PX + 14, 18.0], [PX - 7, 27.0], [PX + 10, 27.0]];
  // feixe de fundo
  for (let i = 0; i < 17; i++) { const [nx, ny] = nos[i % nos.length], esq = r() < 0.55, y1 = 9 + r() * 46, sag = 1.5 + r() * 9; traca(c, pontosDe(fio(nx, ny - 1.4, esq ? X0 : X1, y1, sag), 40), 0.12 + r() * 0.3); }
  for (let i = 0; i < 9; i++) { const y0 = 38 + r() * 9; traca(c, pontosDe(fio(PX + (r() < 0.5 ? 0 : PW), y0, r() < 0.62 ? X0 : X1, y0 - 4 + r() * 20, 2 + r() * 8), 40), 0.14 + r() * 0.34); }
  // fios com verso: a letra da faixa-título assentada no fio (versos seguidos, do 37º ao 44º)
  const fv = [[PX - 14, 17.6, X0, 12.4, 3.0], [PX - 9.6, 26.4, X0, 22.0, 3.0], [PX, 33.4, X0, 32.0, 3.6], [PX, 40.0, X0, 41.4, 4.0], [PX, 45.8, X0, 50.4, 3.4]];   // o segundo fio para antes da cruzeta de cima: "pipoco" e "pipoca" precisam aparecer inteiros
  const po = { f: NAR, w: 600, t: 2.0 };
  fv.forEach(([a, b, x, y, s], i) => { const pts = pontosDe(fio(x, y, a, b, s), 90), v = versos[[0, 1, 4, 5, 7][i]] || ''; traca(c0, pts, 0.3); const L = medidor(pts).tot * 0.975, t = Math.min(po.t, po.t * (L - 1.0) / largTexto(c0, v, po)); c0.save(); textoNo(c0, v, pts, 0.8, { ...po, t, ct: { w: 0.7, c: '#fff' } }, -0.55); textoNo(c0, v, pts, 0.8, { ...po, t }, -0.55); c0.restore(); });
  poste(c, PX, 6.0, H - 6.0, PW); cruzeta(c, PX - 14, PX + 18, 18.0, 1.9, 5); cruzeta(c, PX - 9.6, PX + 13, 27.0, 1.7, 3); trafo(c, PX + PW + 0.8, 32.5, 9.6, 12.4);
  rolo(c, PX + 1.0, 53.0, 6.2, 4.6, 8, r, 0.26); rolo(c, PX + 8.2, 58.4, 3.9, 5.2, 6, r, 0.22); relogio(c, PX + PW + 1.8, 68.0, 6.0); relogio(c, PX + PW + 9.4, 69.2, 6.0);
  for (let i = 0; i < 6; i++) { const x = PX + PW + 2 + r() * 14, p = [[PX + PW, 46 + r() * 8]]; for (let k = 1; k <= 10; k++) p.push([PX + PW + (x - PX - PW) * k / 10 + (r() - 0.5) * 1.8, p[0][1] + (69 - p[0][1]) * k / 10]); traca(c, p, 0.16 + r() * 0.2); }
  placa(c0, 6.8, 58.0, 38.6, 29.0, ['POR AQUI', 'NINGUÉM', 'SE CHOCA'], -0.045); traca(c, pontosDe(fio(PX, 55.0, 12.0, 59.4, 2.0), 30), 0.4); traca(c, pontosDe(fio(PX, 57.2, 41.2, 58.0, 1.2), 20), 0.4);
  T(c0, 'flávio XL', 6.8, 95.6, { f: AN, t: 4.4 }); T(c0, FORMATO + ' · ' + ANO_R, 6.8, 98.8, { f: STM, t: 1.7 }); T(c0, 'RAP DE ADULTO', X1 - 0.4, 98.8, { f: NAR, w: 700, t: 2.0, a: 'r', sp: 0.06 });
}

// linha de lajes: casas empilhadas, caixa d'água, vergalhão, antena e pipa
function lajes(c, c0, r, x0, x1, base) {
  let x = x0; const topo = 173;
  while (x < x1) {
    const w = 13 + r() * 15, y = topo + r() * 13; ret(c, x, y, w, base - y, { f: '#fff', s: '#000', lw: 0.5 }); if (r() < 0.6) hachura(c, x + w * 0.62, y, w * 0.38, base - y, 1.7, PI4, 0.18);
    for (let yy = y + 5; yy < base - 7; yy += 10) for (let xx = x + 3; xx < x + w * 0.6 - 4; xx += 7) ret(c, xx, yy, 4, 5, r() < 0.5 ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.4 });
    const t = r(); if (t < 0.34) { ret(c, x + 3, y - 6.6, 8, 6.6, { f: '#fff', s: '#000', lw: 0.5 }); ret(c, x + 2.4, y - 7.8, 9.2, 1.5, { f: '#000' }); } else if (t < 0.7) { for (let i = 0; i < 4; i++) lin(c, x + 2 + i * (w - 4) / 3, y, x + 2 + i * (w - 4) / 3 + (r() - 0.5), y - 5 - r() * 3, 0.4); } else { lin(c, x + w / 2, y, x + w / 2, y - 5.4, 0.4); for (let i = 0; i < 3; i++) lin(c, x + w / 2 - 2.4 + i * 0.5, y - 5.4 + i * 1.2, x + w / 2 + 2.4 - i * 0.5, y - 5.4 + i * 1.2, 0.35); }
    x += w;
  }
  void c0;
}

export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c0 = pg.ctx, c = mao(c0, (ed.semente || 1) * 11 + 9, { tremor: 0.13, pressao: 0.3 }), r = rng((ed.semente || 1) * 17 + 3), PX = 92, PW = 13;
  const nos = []; for (let i = 0; i < 6; i++) nos.push([PX - 26 + i * 13.4, 33]); for (let i = 0; i < 4; i++) nos.push([PX - 14 + i * 13.0, 55]);
  for (let i = 0; i < 26; i++) { const [nx, ny] = nos[i % nos.length], esq = r() < 0.74; traca(c, pontosDe(fio(nx, ny - 3, esq ? 0 : 297, esq ? 6 + r() * 110 : 4 + r() * 44, 4 + r() * (esq ? 24 : 9)), 60), 0.2 + r() * 0.6); }
  lajes(c, c0, r, 106, 297, 210);
  // palavras em -oca nos fios finos da direita
  const oo = { f: NAR, w: 600, t: 4.2 }; let k = 0;
  for (let i = 0; i < 3; i++) { const pts = pontosDe(fio(PX + PW, 27 + i * 8, 297, [6, 17, 31][i], [5, 8, 11][i]), 120); traca(c0, pts, 0.36); let d = 40 + (i % 2) * 6; const L = medidor(pts).tot; while (d < L - 18 && k < EM_OCA.length) { const w = EM_OCA[k++]; textoNo(c0, w, pts, d, { ...oo, ct: { w: 1.5, c: '#fff' } }, -1.1); textoNo(c0, w, pts, d, oo, -1.1); d += largTexto(c0, w, oo) + 7.2; } }
  // frases penduradas nos quatro cabos, letra por letra
  const cabos = [[PX + PW, 57, 297, 48, 9], [PX + PW, 81, 297, 80, 11], [PX + PW, 108, 297, 111, 11], [PX + PW, 134, 297, 141, 9]];
  POSTER.ordem.forEach((fr, i) => {
    const pts = pontosDe(fio(...cabos[i]), 160), m = medidor(pts), larguraUtil = m.tot - 16, o = { f: AN, t: 10 }, esp = 0.11, t = Math.min(17.5, 10 * larguraUtil / (largTexto(c0, fr, { ...o, sp: esp }))), oT = { ...o, t }, cap = capH(c0, oT); traca(c0, pts, 1.1);
    let d = 7 + (larguraUtil - largTexto(c0, fr, { ...oT, sp: esp })) / 2;
    for (const ch of fr) { const w = larg(c0, ch, oT), p = m.em(d + w / 2); if (ch !== ' ') { const g = (r() - 0.5) * 0.16, h = 2.2 + r() * 1.2; c0.save(); c0.translate(p.x, p.y); c0.rotate(g); lin(c0, -w * 0.24, 0, -w * 0.24, h + 0.6, 0.45); lin(c0, w * 0.24, 0, w * 0.24, h + 0.6, 0.45); T(c0, ch, 0, h + cap, { ...oT, a: 'c', ct: { w: 1.6, c: '#fff' } }); T(c0, ch, 0, h + cap, { ...oT, a: 'c' }); c0.restore(); } d += w + esp * t; }
  });
  poste(c, PX, 0, 210, PW); cruzeta(c, PX - 34, PX + 48, 33, 4.6, 6); cruzeta(c, PX - 20, PX + 34, 55, 4.2, 4); rolo(c, PX + 2, 92, 15, 11, 9, r, 0.6); rolo(c, PX + 15, 106, 9, 12, 7, r, 0.5); trafo(c, PX - 27, 64, 24, 30); relogio(c, PX - 17, 150, 15); relogio(c, PX - 17, 173, 15);
  for (let i = 0; i < 8; i++) { const p = [[PX, 100 + r() * 14]], x = PX - 4 - r() * 12; for (let q = 1; q <= 12; q++) p.push([PX + (x - PX) * q / 12 + (r() - 0.5) * 4, p[0][1] + (152 - p[0][1]) * q / 12]); traca(c, p, 0.4 + r() * 0.5); }
  placa(c0, 6, 102, 62, 56, ['POR AQUI', 'NINGUÉM', 'SE CHOCA'], -0.04, 1.9); traca(c, pontosDe(fio(PX, 98, 16, 104, 5), 30), 0.9);
  T(c0, 'flávio XL', 7, 176, { f: AN, t: 11 }); T(c0, FORMATO + ' · ' + ANO_R, 7, 183, { f: STM, t: 3.6 });
  T(c0, EM_OCA.length + ' palavras em -oca na faixa-título;', 7, 189.4, { f: STM, t: 2.7 }); T(c0, (LET.choca || []).filter((l) => /oca[^\p{L}]*$/iu.test(l)).length + ' dos ' + (LET.choca || []).length + ' versos terminam nela.', 7, 193.0, { f: STM, t: 2.7 });
  { const o = { f: NAR, w: 700, t: 7.0 }, w = larg(c0, POSTER.vida, o); ret(c0, 122, 177.5, w + 9, 11, { f: '#fff', s: '#000', lw: 0.7 }); T(c0, POSTER.vida, 126.5, 185.6, o); }
  fechaLados(pg); return pg;
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// O par de páginas é um vão entre dois postes: o poste fica na borda de fora, os fios descem até a lombada e sobem do outro lado.
const MI = 9.6, CW = LARG - 2 * MI, OPR = { trat: 'linhas', lpi: 46, ang: 0, ganho: 0.9 };
export function pipa(c, x, y, s, cheia, rabiola = true) { const p = [[x, y - s], [x + s * 0.74, y - s * 0.12], [x, y + s], [x - s * 0.74, y - s * 0.12]]; poli(c, p, cheia ? { f: '#000' } : { f: '#fff', s: '#000', lw: s * 0.16 }); if (!cheia) { lin(c, x, y - s, x, y + s, s * 0.09); lin(c, x - s * 0.74, y - s * 0.12, x + s * 0.74, y - s * 0.12, s * 0.09); } if (rabiola) traca(c, [0, 1, 2, 3, 4].map((k) => [x + Math.sin(k * 1.5) * s * 0.26, y + s + k * s * 0.24]), s * 0.12); }
function vao(c0, n) {
  const dir = lombadaDireita(n), c = mao(c0, 60 + n, { tremor: 0.05, pressao: 0.25 }), px = dir ? 5.4 : LARG - 5.4 - 2.4, X = (x) => (dir ? x : LARG - x);
  [[7.6, 3.4, 0.34], [7.6, 5.6, 0.18], [9.7, 3.0, 0.26], [11.6, 2.6, 0.18]].forEach(([y, s, lw]) => traca(c, Array.from({ length: 31 }, (_, i) => { const t = i / 30; return [X(7 + (LARG - 7) * t), y + s * (1 - (1 - t) * (1 - t))]; }), lw));
  poste(c, px, 5.4, H, 2.4); cruzeta(c, X(4.9) < X(12.4) ? X(4.9) : X(12.4), X(4.9) < X(12.4) ? X(12.4) : X(4.9), 9.0, 1.0, 3);
}
const S = {
  MI, bot: 93.6, indNum: 5.2, wRef: 19.6, titF: { f: AN }, cx: (s) => s.toUpperCase(), hImg: { p3: 13, p4: 15 }, nameT6: 2.4, dyInfo6: 4.15, gx6: 29.5, qJogos: 15.6, dyJogos: 21.1,
  fonts: { corpo: NAR, corpoW: 600, mono: STM, sel: NAR, selW: 700, entre: 1.25 },
  nomes: { p2: 'FIAÇÃO', p3: 'CURTO', p4: 'CHOQUE', p5: 'REDE', p6: 'MEDIDOR', p6t: ['LEITURA DO MEDIDOR'], p7: 'LIGAÇÕES', p7t: 'OITO LIGAÇÕES + ENTRADA', p8: 'RELIGA', p8t: 'TARIFA SOCIAL' },
  cab(pg, n, nome) {   // placa de seção pendurada nos fios; o número da página é a leitura do relógio de luz
    const c = pg.ctx; vao(c, n); const o = { f: AN, t: 3.5 }, w = larg(c, nome, o) + 6.4, y = 16.8, h = 5.8, x = MI;
    for (const k of [0.18, 0.82]) lin(c, x + w * k, 10.4, x + w * k, y, 0.18); ret(c, x + 0.5, y + 0.55, w, h, { f: '#000' }); ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.5 }); for (const [a, b] of [[1.1, 1.1], [w - 1.1, 1.1], [1.1, h - 1.1], [w - 1.1, h - 1.1]]) circ(c, x + a, y + b, 0.3, { f: '#000' }); T(c, nome, x + w / 2, y + h / 2 + capH(c, o) / 2, { ...o, a: 'c' });
    [0, 0, n].forEach((d, i) => { const xx = LARG - MI - 9.6 + i * 3.2; ret(c, xx, y + 0.9, 2.9, 4.0, { f: i === 2 ? '#000' : '#fff', s: '#000', lw: 0.24 }); T(c, String(d), xx + 1.45, y + 4.0, { f: STM, t: 3.0, a: 'c', c: i === 2 ? '#fff' : '#000' }); });
    return 26.4;
  },
  tit: (c, s, y, o = {}) => titulo(c, s.toUpperCase(), MI, y, o.w_ || CW, { f: AN }, o.tmax || 10),
  regua(c, y) { lin(c, MI, y, LARG - MI, y, 0.34); for (const x of [MI + 0.8, LARG - MI - 0.8]) { ret(c, x - 0.55, y - 0.95, 1.1, 0.42, { f: '#000' }); ret(c, x - 0.4, y - 0.42, 0.8, 0.42, { f: '#000' }); } },
  num(c, x, y, n, s = 2.5) { const m = s / 2, X = x + m, Y = y + m, r = m * 1.24; poli(c, [[X, Y - r], [X + r, Y], [X, Y + r], [X - r, Y]], { f: '#000' }); T(c, String(n), X, Y + capH(c, { f: AN, t: s * 0.62 }) / 2, { f: AN, t: s * 0.62, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...OPR, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.5 }); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.2832; lin(c, x + w / 2 + Math.cos(a) * (w / 2 + 0.3), y + h / 2 + Math.sin(a) * (h / 2 + 0.3), x + w / 2 + Math.cos(a) * (w / 2 + (k % 5 ? 0.8 : 1.3)), y + h / 2 + Math.sin(a) * (h / 2 + (k % 5 ? 0.8 : 1.3)), 0.18); } return; }
    gravura(pg, id, x, y, w, h, { ...OPR, ...o }); ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); for (const [a, b, p, q] of [[x, y, -1, -1], [x + w, y, 1, -1], [x, y + h, -1, 1], [x + w, y + h, 1, 1]]) lin(c, a - p * 1.0, b - q * 1.0, a + p * 1.1, b + q * 1.1, 0.34);   // quatro arames prendem a gravura
  },
  quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.5 }); ret(c, x + 0.7, y + 0.7, w - 1.4, h - 1.4, { s: '#000', lw: 0.14 }); for (const a of [1.5, w - 1.5]) circ(c, x + a, y + 1.5, 0.32, { f: '#000' }); },
  barra(c, x, y, w, h, n) { const cw = w / 16; lin(c, x, y + 0.05, x + w, y + 0.05, 0.2); for (let i = 0; i < 16; i++) pipa(c, x + (i + 0.5) * cw, y + 1.15, 0.95, i < n, i < n); },   // pipas presas no fio
  chave(c, x, y, w, h, fim) {   // chave geral (a chave-faca do quadro de luz) e a chave Pix
    ret(c, x, y, w, h, { f: '#fff', s: '#000', lw: 0.6 }); const bx = x + 1.6, by = y + 1.6, bw = 9.4, bh = h - 3.2; ret(c, bx, by, bw, bh, { s: '#000', lw: 0.3 }); for (const k of [1.0, bh - 1.0]) for (const j of [0.9, bw - 0.9]) circ(c, bx + j, by + k, 0.26, { f: '#000' });
    for (const k of [2.5, 5.7]) { ret(c, bx + k - 0.75, by + 1.5, 0.5, 1.7, { f: '#000' }); ret(c, bx + k + 0.25, by + 1.5, 0.5, 1.7, { f: '#000' }); ret(c, bx + k - 0.75, by + 1.0, 1.5, 0.6, { f: '#000' }); ret(c, bx + k - 0.9, by + bh - 3.0, 1.8, 1.7, { f: '#000' }); poli(c, [[bx + k - 0.42, by + bh - 3.0], [bx + k + 1.1, by + 4.2], [bx + k + 1.9, by + 4.2], [bx + k + 0.42, by + bh - 3.0]], { f: '#fff', s: '#000', lw: 0.32 }); }
    lin(c, bx + 3.0, by + 4.9, bx + 8.0, by + 4.9, 0.85); lin(c, bx + 5.5, by + 4.9, bx + 7.6, by + 2.6, 0.7); circ(c, bx + 7.8, by + 2.4, 0.85, { f: '#000' });
    const tx = x + 12.6, tw = w - 14.0; T(c, 'CHAVE GERAL · PIX · CELULAR', tx, y + 3.6, { f: NAR, w: 700, t: 1.6, sp: 0.06 }); T(c, FONE, tx, y + 8.6, { f: AN, t: Math.min(5.0, 10 * tw / larg(c, FONE, { f: AN, t: 10 })) }); P(c, fim, tx, y + 10.9, tw, { f: NAR, w: 600, t: 1.45, ent: 1.16 });
  },
  rodape(pg, id, y) { const c = pg.ctx; lin(c, MI, 95.6, LARG - MI, 95.6, 0.14); creditoEm(c, id, MI, y || 98.4, CW, { f: STM }, 1.4); },
  faixa(c, x, y, w, h, f) {   // cada verso da faixa é um nó no fio (contagem real da letra)
    const n = ((OBRA && OBRA.letra && OBRA.letra[f.v]) || []).length, lab = n ? n + ' versos' : '', wl = lab ? larg(c, lab, { f: STM, t: 1.5 }) + 1.4 : 0, L = w - wl, pts = pontosDe(fio(x, y + 0.7, x + L, y + 0.7, 1.1), 40), m = medidor(pts); traca(c, pts, 0.3);
    for (let i = 0; i < n; i++) { const p = m.em(m.tot * (i + 0.5) / n); lin(c, p.x, p.y - 0.1, p.x, p.y + 1.15, 0.2); } if (lab) T(c, lab, x + w, y + 2.3, { f: STM, t: 1.5, a: 'r' });
  },
  legenda6: 'cada nó no fio é um verso da faixa',
  sobVerso(c, x, yb, w) { traca(c, pontosDe(fio(x - 0.4, yb + 0.55, x + w, yb + 0.55, 0.32), 16), 0.12); },   // a estrofe também está nos fios
};
export default estetica('gato', 'Gato', { S, capa, poster });
