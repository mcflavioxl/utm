// V15 · MICROGRAFIA — prancha de livro de ciência do século XVII: observações numeradas, moldura dupla, tipos IM Fell.
import { pagina, T, P, Tfit, larg, altP, ret, lin, circ, poli, gravura, qr, credito, romano, PAG, PI, AC } from '../motor/base.js';
import { arcoTexto, arcoAjusta, ajusta, lider, estrela, marcaEntrada } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, V, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, TITULO, COLETIVO, LUGAR, MASTER, PIX, SEM_PRESSAO, POSTER, CANAIS, T1, T2, ANO_R, SIGLA } from '../dados/fixos.js';

const FE = 'IM Fell English', FS = 'IM Fell English SC', FC = 'IM Fell French Canon', FD = 'IM Fell Double Pica', FP = 'IM Fell DW Pica';
const W = PAG.W, H = PAG.H, M = 7.5, CW = W - 2 * M, X2 = W - M, CX = W / 2;
const PONTOS = { trat: 'pontos', lpi: 56, ganho: 0.95 };

function filete(c, x, y, w) {
  const m = x + w / 2; lin(c, x, y, m - 3.4, y, 0.16); lin(c, m + 3.4, y, x + w, y, 0.16);
  poli(c, [[m - 1.7, y], [m, y - 1.0], [m + 1.7, y], [m, y + 1.0]], { f: '#000' });
  circ(c, m - 2.6, y, 0.33, { f: '#000' }); circ(c, m + 2.6, y, 0.33, { f: '#000' });
}
function moldura(c, x, y, w, h, g = 0.9, lw = 0.42) { ret(c, x, y, w, h, { s: '#000', lw }); ret(c, x + g, y + g, w - 2 * g, h - 2 * g, { s: '#000', lw: 0.14 }); }
function placa(pg, id, x, y, w, h, o = {}) { gravura(pg, id, x + 0.9, y + 0.9, w - 1.8, h - 1.8, { ...PONTOS, ...o }); moldura(pg.ctx, x, y, w, h, 0.9); }
function cred(pg, id, x, y, a = 'l', t = 1.95, maxw = 60) {
  const s = credito(id), o = { f: FE, t, i: true, a };
  if (larg(pg.ctx, s, o) <= maxw) T(pg.ctx, s, x, y, o); else P(pg.ctx, s, a === 'r' ? x - maxw : x, y, maxw, { ...o, ent: 1.15 });
}
function cabeca(pg, p, rot) {
  const c = pg.ctx; T(c, rot, CX, 9.3, { f: FS, t: 2.6, a: 'c', sp: 0.16 }); lin(c, M, 10.9, X2, 10.9, 0.14);
  T(c, romano(p).toLowerCase(), p % 2 === 0 ? M : X2, 99.0, { f: FE, t: 2.7, i: true, a: p % 2 === 0 ? 'l' : 'r' });
}
const num = (n) => romano(n);
// parágrafo de verso numerado ("I. texto")
function obs(c, n, id, x, y, w, o = {}) {
  T(c, num(n) + '.', x, y, { f: FS, t: 2.6, sp: 0.1 });
  return P(c, textoV(id), x + 6.2, y, w - 6.2, { f: FE, t: o.t || 3.0, i: true, ent: 1.28 });
}

function capa(ed, pg) {
  const c = pg.ctx, g = ed.g;
  moldura(c, 5.5, 5.5, W - 11, H - 11, 0.9, 0.5);
  T(c, COLETIVO, CX, 12.4, { f: FS, t: 2.9, a: 'c', sp: 0.28 }); filete(c, 14, 15.0, W - 28);
  Tfit(c, T1, CX, 25.6, 54, { f: FC, a: 'c', sp: 0.04 });
  Tfit(c, T2, CX, 37.8, 54, { f: FC, a: 'c', i: true, sp: 0.02 });
  filete(c, 14, 41.4, W - 28);
  P(c, 'ou algumas descrições fisiológicas\nde corpos mínimos, feitas com lentes\nde aumento, em seis observações e oito jogos', 10, 46.4, W - 20, { f: FE, t: 2.7, i: true, a: 'c', ent: 1.32 });
  gravura(pg, g.capa, 10.4, 57.4, W - 20.8, 35.4, { ...PONTOS, giro: 90, fit: 'cabe', lpi: 60 });
  moldura(c, 9.0, 56.2, W - 18, 37.8, 0.9);
  { const tl = LUGAR + ' · ' + ANO_R, ol = { f: FS, a: 'c', sp: 0.14 }; T(c, tl, CX, 98.4, { ...ol, t: Math.min(2.5, 2.5 * (W - 2 * M - 4) / larg(c, tl, { ...ol, t: 2.5 })) }); }
}

function p2(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 2, 'Observ. I.');
  placa(pg, g.p2, M, 14.5, 27, 38, { zoom: 1, lpi: 60 });
  T(c, 'Do Método', M + 31, 25, { f: FC, t: 5.4, i: true });
  P(c, AC.get(g.p2).titulo + '.', M + 31, 31.5, CW - 31, { f: FE, t: 2.6, i: true, ent: 1.3 });
  T(c, 'Fig. I.', M + 31, 45.5, { f: FS, t: 2.4, sp: 0.1 }); cred(pg, g.p2, M + 31, 49.4, 'l', 1.85, CW - 31.5);
  filete(c, M, 56.6, CW);
  prancha(ed, pg, { fonts: { corpo: FE, corpoW: 400, corpoI: true, mono: FS, sel: FS, selW: 400, entre: 1.24 },
    num: (c_, x, y, n) => T(c_, romano(n) + '.', x, y + 1.85, { f: FS, t: 2.0, sp: 0.06 }), numW: 5.2 }, { x: M, y: 59.0, w: CW, h: 95.2 - 59.0 }, { manchete: false, tEst: 2.7 });
}

function p3(ed, pg) {
  const c = pg.ctx, g = ed.g, n = NOTAS[ed.nota]; cabeca(pg, 3, 'Observ. II.');
  const cy = 29.4, r = 14.6;
  circ(c, CX, cy, r + 1.0, { s: '#000', lw: 0.42 }); circ(c, CX, cy, r, { s: '#000', lw: 0.14 });
  gravura(pg, g.p3, CX - (r - 0.9), cy - (r - 0.9), 2 * (r - 0.9), 2 * (r - 0.9), { ...PONTOS, mask: 'circ', foco: [0.5, 0.36], zoom: 1.15 });
  T(c, 'Fig. II.', CX, cy + r + 5.0, { f: FS, t: 2.4, a: 'c', sp: 0.1 });
  P(c, n.titulo, M, 53.6, CW, { f: FC, t: 4.2, i: true, a: 'c', ent: 1.1 });
  const y0 = 60.4, hmax = 92.4 - y0, t = ajusta(c, n.texto, CW, hmax, { f: FE, ent: 1.28, t: 3.0 }, 2.3);
  const y1 = P(c, n.texto, M, y0, CW, { f: FE, t, ent: 1.28 });
  const yf = Math.max(y1 + 1.6, 93.0); lin(c, M, yf - 2.4, M + 14, yf - 2.4, 0.14);
  P(c, 'Fonte: ' + n.fonte, M, yf, CW, { f: FE, t: 1.95, i: true, ent: 1.2 });
}

function p4(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 4, 'Observ. III.');
  circ(c, CX, 31, 18.2, { s: '#000', lw: 0.42 }); circ(c, CX, 31, 17.2, { s: '#000', lw: 0.14 });
  gravura(pg, g.p4, CX - 16.4, 31 - 16.4, 32.8, 32.8, { ...PONTOS, mask: 'circ', foco: [0.5, 0.31], zoom: 1.0 });
  T(c, 'Fig. III. Do Cerne', CX, 53.6, { f: FS, t: 2.4, a: 'c', sp: 0.1 });
  const d = linhasV(ed.p4.destaque); let y = 63;
  d.forEach((l) => { Tfit(c, l, CX, y, 58, { f: FC, i: true, a: 'c', tmax: 6.6 }); y += 7.4; });
  filete(c, 16, y - 2.4, W - 32); y += 4.4;
  let t4 = 3.0; const alt4 = (t) => ed.p4.v.reduce((u, id) => u + altP(c, textoV(id), CW - 5, { f: FE, t, i: true, ent: 1.28 }) + 1.1, 0) - 1.1 - t * 1.28;
  while (t4 > 2.2 && y + alt4(t4) > 96.0) t4 -= 0.05;   // quatro versos compridos: o corpo diminui para o último não passar da margem
  ed.p4.v.forEach((id) => { poli(c, [[M + 0.6, y - 1.0], [M + 1.6, y - 1.9], [M + 2.6, y - 1.0], [M + 1.6, y - 0.1]], { f: '#000' }); y = P(c, textoV(id), M + 5, y, CW - 5, { f: FE, t: t4, i: true, ent: 1.28 }) + 1.1; });
  cred(pg, g.p4, X2, 98.6, 'r', 1.8, CW - 10);
}

function p5(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 5, 'Observ. IV.');
  placa(pg, g.p5, X2 - 14, 14.5, 14, 21, { trat: 'pontos', lpi: 62, ganho: 0.9 });
  P(c, 'Das autoridades citadas', M, 21.8, CW - 18, { f: FC, t: 4.7, i: true, ent: 1.08 });
  T(c, 'Fig. IV.', M, 33.2, { f: FS, t: 2.3, sp: 0.1 }); cred(pg, g.p5, M, 36.2, 'l', 1.65, CW - 18);
  filete(c, M, 40.8, CW);
  const oq = { f: FE, t: 2.65, i: true, ent: 1.22 }, oa = { f: FS, t: 2.2, sp: 0.1 }, of = { f: FE, t: 1.9, i: true }, on = { f: FS, t: 2.1, sp: 0.05, ent: 1.2 };
  const uma = (a) => larg(c, a, oa) + 2 + larg(c, fonteRef(REF(a)), of) <= CW;
  const hq = (a) => altP(c, '“' + REF(a).q + '”', CW, oq) + (uma(a) ? 2.4 : 4.6) + 1.7;
  const y0 = 46.4, fim = 97.2; let k = ed.p5.cit.length;
  const nomes = (k) => [...ed.p5.cit.slice(k), ...ed.p5.cred].join(' · ');
  const alt = (k) => { const hs = ed.p5.cit.slice(0, k).reduce((u, a) => u + hq(a), 0); const nm = nomes(k); return hs + (nm ? altP(c, 'Citados também: ' + nm, CW - 6, on) + 4.6 : 0); };
  while (k > 1 && y0 + alt(k) > fim) k--;
  let y = y0;
  ed.p5.cit.slice(0, k).forEach((a) => {
    const r = REF(a);
    y = P(c, '“' + r.q + '”', M, y, CW, oq);
    if (uma(a)) { T(c, fonteRef(r), X2, y + 0.4, { ...of, a: 'r' }); T(c, a, X2 - larg(c, fonteRef(r), of) - 2, y + 0.4, { ...oa, a: 'r' }); y += 2.4; }
    else { T(c, a, X2, y + 0.4, { ...oa, a: 'r' }); T(c, fonteRef(r), X2, y + 2.7, { ...of, a: 'r' }); y += 4.6; }
    y += 1.7;
  });
  const nm = nomes(k);
  if (nm) { lin(c, M, y - 0.4, X2, y - 0.4, 0.12); P(c, 'Citados também: ' + nm, M, y + 2.6, CW - 6, on); }
  pg.nCit = k;
}

function p6(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 6, 'Observ. V.');
  placa(pg, g.p6, X2 - 16, 14.5, 16, 23.5, { trat: 'pontos', lpi: 62, ganho: 0.9 });
  P(c, 'Do Registro', M, 22.6, CW - 20, { f: FC, t: 5.4, i: true });
  T(c, 'Fig. V.', M, 29.8, { f: FS, t: 2.3, sp: 0.1 }); cred(pg, g.p6, M, 32.8, 'l', 1.65, CW - 20);
  const hc = larg(c, credito(g.p6), { f: FE, t: 1.65, i: true }) > CW - 20 ? 1.65 * 1.15 : 0;   // crédito longo quebra em duas linhas: a autoria desce
  T(c, `${COLETIVO}${MASTER ? ' · master: ' + MASTER : ''}`, M, 36.6 + hc, { f: FE, t: 2.3, i: true });
  filete(c, M, 41.4, CW); let y = 47.4;
  const longa = FAIXAS.length > 6;   // sete ou oito faixas: linha mais curta e QR um pouco menor, para a legenda dos canais não cair fora da folha
  const ind = Math.max(6.2, Math.max(...FAIXAS.map((f) => larg(c, f.r + '.', { f: FS, t: 2.7, sp: 0.1 }))) + 1.5);
  FAIXAS.forEach((f) => {
    const nome = f.nome ? `${f.t}, ${f.nome}` : f.t, dir = f.bpm ? `${f.bpm} bpm` : (f.tipo || f.info || ''), tn = longa ? 2.7 : 2.85;
    T(c, f.r + '.', M, y, { f: FS, t: 2.7, sp: 0.1 }); T(c, nome, M + ind, y, { f: FE, t: tn });
    const od = { f: FE, t: 2.6, i: true }, w1 = M + ind + larg(c, nome, { f: FE, t: tn }) + 1.2, td = Math.min(2.6, 2.6 * (X2 - w1 - 3.0) / Math.max(1, larg(c, dir, od))), w2 = X2 - larg(c, dir, { ...od, t: td }) - 1.2;
    lider(c, w1, w2, y - 0.3); T(c, dir, X2, y, { ...od, t: td, a: 'r' }); y += longa ? 3.62 : 4.2;
  });
  y += longa ? 0.2 : 1.2; const q = longa ? 14.0 : 15.8, gap = (CW - 3 * q) / 2;
  CANAIS.forEach((cn, i) => {
    const x = M + i * (q + gap); qr(pg, cn.url, x, y, q, { qz: 1.5 });
    T(c, cn.verbo, x + q / 2, y + q + (longa ? 3.2 : 3.4), { f: FS, t: 2.4, a: 'c', sp: 0.12 }); T(c, cn.nome, x + q / 2, y + q + (longa ? 5.8 : 6.3), { f: FE, t: 2.6, i: true, a: 'c' });
  });
}

function p7(ed, pg) {
  const c = pg.ctx; cabeca(pg, 7, 'Observ. VI.');
  T(c, 'Dos Experimentos', M, 20.2, { f: FC, t: 4.9, i: true }); T(c, 'oito jogos e a entrada', X2, 20.2, { f: FE, t: 2.4, i: true, a: 'r' });
  lin(c, M, 22.4, X2, 22.4, 0.12);
  const qs = qrsJogos(ed.versao), q = 16.2, gx = (CW - 3 * q) / 2, y0 = 25.8, dy = 24.4;
  qs.forEach((j, i) => {
    const col = i % 3, lin_ = Math.floor(i / 3), x = M + col * (q + gx), y = y0 + lin_ * dy;
    qr(pg, j.url, x, y, q, { qz: 1.6 }); if (i === 8) marcaEntrada(c, x, y, q, 1.25);
    T(c, i < 8 ? 'Exp. ' + romano(i + 1) : 'Entrada', x + q / 2, y + q + 3.1, { f: FS, t: 2.2, a: 'c', sp: 0.1 });
    P(c, j.nome, x - 2.2, y + q + 5.7, q + 4.4, { f: FE, t: 2.3, i: true, a: 'c', ent: 1.1 });
  });
}

function p8(ed, pg) {
  const c = pg.ctx, g = ed.g, p = ed.p8; cabeca(pg, 8, 'Observ. VII.');
  placa(pg, g.p8, X2 - 15.5, 13.8, 15.5, 14.8, { trat: 'pontos', lpi: 64, ganho: 0.72 });
  P(c, 'Das Subscrições', M, 20.4, CW - 18, { f: FC, t: 5.2, i: true });
  P(c, 'Fortaleça a arte independente · ' + PIX.arroba, M, 25.2, CW - 18, { f: FE, t: 2.5, i: true, ent: 1.22 });
  filete(c, M, 29.9, CW);
  // R$ 1, 2 e 5 em três colunas (abre espaço para o bloco "Faça seu cartaz")
  const c3 = CW / 3, y0 = 38.6;
  [1, 2, 5].forEach((v, i) => {
    const cx = M + i * c3 + c3 / 2;
    T(c, 'R$ ' + v, cx, y0, { f: FC, t: 6.6, a: 'c' }); T(c, p.pix[i], cx, y0 + 4.5, { f: FE, t: 2.55, i: true, a: 'c' });
    if (i < 2) lin(c, M + (i + 1) * c3, y0 - 5.2, M + (i + 1) * c3, y0 + 5.6, 0.12, [0.4, 0.8]);
  });
  lin(c, M, y0 + 8.0, X2, y0 + 8.0, 0.3);
  T(c, 'Chave Pix · ' + PIX.tipo.toLowerCase(), M, 51.8, { f: FS, t: 2.5, sp: 0.12 });
  T(c, PIX.chave, M, 57.6, { f: FD, t: 5.2 });
  P(c, SEM_PRESSAO(p.fim), M, 62.6, CW, { f: FE, t: 2.55, i: true, ent: 1.28 });
  blocoCartaz(pg, { tit: { f: FC, i: true, w: 400, caps: false, tmax: 5.6 }, corpo: { f: FE, i: true, w: 400 }, mono: 'IBM Plex Mono', pad: 1.9, qz: 1.1,
    quadro: (c_, x_, y_, w_, h_) => moldura(c_, x_, y_, w_, h_, 0.9, 0.42) }, ed, M, 69.4, CW, 25.0);
  T(c, COLETIVO + ' · ' + LUGAR, M, 96.8, { f: FS, t: 2.1, sp: 0.06 }); cred(pg, g.p8, X2, 99.0, 'r', 1.7, CW - 10);
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, g = ed.g;
  moldura(c, 6, 6, 285, 198, 1.4, 0.7);
  T(c, 'Prancha única · ' + COLETIVO + ' · ' + LUGAR, 148.5, 15.2, { f: FS, t: 3.6, a: 'c', sp: 0.22 }); filete(c, 40, 18.6, 217);
  Tfit(c, POSTER.titulo, 148.5, 43, 262, { f: FC, a: 'c', sp: 0.03 });
  T(c, POSTER.vida.toLowerCase().replace(/^./, (s) => s.toUpperCase()), 148.5, 53.4, { f: FE, t: 5, i: true, a: 'c' });
  filete(c, 40, 57.6, 217);
  const px = 14, py = 62, pw = 176, ph = 124;
  gravura(pg, g.poster, px + 1.2, py + 1.2, pw - 2.4, ph - 2.4, { trat: 'pontos', lpi: 46, ganho: 0.96, foco: [0.5, 0.5], zoom: 1.0 });
  moldura(c, px, py, pw, ph, 1.2, 0.6);
  const pts = [[0.56, 0.15], [0.80, 0.37], [0.73, 0.60], [0.67, 0.86]], letras = ['A', 'B', 'C', 'D'];
  const lx = 198, ly = [74, 97, 120, 143];
  POSTER.ordem.forEach((fr, i) => {
    const tx = px + pts[i][0] * pw, ty = py + pts[i][1] * ph;
    lin(c, tx, ty, lx - 3, ly[i] - 1.5, 0.3); circ(c, tx, ty, 3.1, { f: '#fff', s: '#000', lw: 0.5 }); T(c, letras[i], tx, ty + 1.15, { f: FC, t: 3.6, a: 'c' });
    circ(c, lx, ly[i] - 1.6, 3.2, { f: '#000' }); T(c, letras[i], lx, ly[i] - 0.4, { f: FC, t: 3.8, a: 'c', c: '#fff' });
    let ls, tf = 5.6, nc = 17; for (;;) { ls = fr.split(' ').reduce((a, w) => { const u = a.length ? a[a.length - 1] : ''; if (u && (u + ' ' + w).length < nc) a[a.length - 1] = u + ' ' + w; else a.push(w); return a; }, []); if (ls.length <= 3 || tf < 3.8) break; tf *= 0.93; nc += 1.4; }   // no máximo três linhas por degrau: frase comprida diminui e abre a linha
    ls.forEach((l, k) => T(c, l, lx + 6.5, ly[i] - 0.4 + k * tf * 6.6 / 5.6, { f: FC, t: tf, sp: 0.02 }));
  });
  // carimbo
  const sx = 256, sy = 176.4, sr = 22.5, ot = { f: FS, sp: 0.1 }, rt = sr - 6.4, rb = sr - 4.5, st = TITULO, sb = COLETIVO.toUpperCase() + ' · ' + ANO_R;
  const tt = Math.min(arcoAjusta(c, st, rt, 2.75, { ...ot, t: 3.1 }), arcoAjusta(c, sb, rb, 2.55, { ...ot, t: 3.1 }));
  c.save(); c.translate(sx, sy); c.rotate(-0.17); c.translate(-sx, -sy);
  circ(c, sx, sy, sr, { s: '#000', lw: 0.9 }); circ(c, sx, sy, sr - 1.4, { s: '#000', lw: 0.28 }); circ(c, sx, sy, sr - 9.6, { s: '#000', lw: 0.28 });
  arcoTexto(c, st, sx, sy, rt, -PI / 2, { ...ot, t: tt }); arcoTexto(c, sb, sx, sy, rb, PI / 2, { ...ot, t: tt, cima: false });
  estrela(c, sx - (sr - 5.5), sy + 0.1, 1.5, 0.6, 4); estrela(c, sx + (sr - 5.5), sy + 0.1, 1.5, 0.6, 4);
  T(c, SIGLA, sx, sy + 3.0, { f: FC, t: 8.6, a: 'c' }); c.restore();
  // régua + versos + crédito
  const rx = 196, ry = 184; lin(c, rx, ry, rx + 30, ry, 0.3); for (let i = 0; i <= 30; i++) lin(c, rx + i, ry, rx + i, ry - (i % 10 === 0 ? 2.2 : i % 5 === 0 ? 1.5 : 0.9), 0.12);
  T(c, '0', rx, ry + 3, { f: FE, t: 2, a: 'c' }); T(c, '10', rx + 10, ry + 3, { f: FE, t: 2, a: 'c' }); T(c, '30 mm', rx + 30, ry + 3, { f: FE, t: 2, a: 'c' });
  T(c, 'régua de impressão a 100%', rx, ry + 6.2, { f: FE, t: 2.1, i: true });
  const vs = ed.poster.v.map((id) => textoV(id)).join('   ◆   ');
  const sv = vs.replace(/◆/g, '·'), ov = { f: FE, t: 3.8, i: true, a: 'c' }, w38 = larg(c, sv, ov), tv = Math.min(3.8, 3.8 * 205 / w38);   // três versos compridos: anda para a direita e, se preciso, diminui, em vez de encostar na moldura
  T(c, sv, Math.max(px + pw / 2, 18 + w38 * tv / 7.6), 196.2, { ...ov, t: tv });
  cred(pg, g.poster, px + pw, py + ph + 4.4, 'r', 2.4);
  return pg;
}

export default {
  id: 'micrografia', nome: 'Micrografia',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
