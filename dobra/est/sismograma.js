// V16 · SISMOGRAMA — folha de registro de tambor: uma só linha de traçado atravessa as páginas (P, S, L); tipografia de instrumento.
import { pagina, T, P, Tfit, larg, altP, capH, descH, ret, lin, circ, poli, gravura, qr, credito, romano, PAG, PI, AC, hash2 } from '../motor/base.js';
import { ajusta, estrela, Tlinhas, marcaEntrada } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { FAIXAS, COLETIVO, LUGAR, PIX, SEM_PRESSAO, POSTER, CANAIS, T1, T2, ANO_R, SIGLA, TIPO, DO_TIPO } from '../dados/fixos.js';

const MONO = 'IBM Plex Mono', BIG = 'Big Shoulders Display', NAR = 'Archivo Narrow', OLD = 'Old Standard TT';
const W = PAG.W, H = PAG.H, M = 7.5, CW = W - 2 * M, X2 = W - M, CX = W / 2;
const LINHA = { trat: 'limiar', nivel: 0.56, suave: 0.14 }, MEIO = { trat: 'pontos', lpi: 56, ganho: 0.92 };

// ---------- o traçado -------------------------------------------------------------------------------------------
// u = posição (mm) ao longo da leitura; as páginas vizinhas (2|3, 4|5, 6|7) se emendam na dobra.
const U_P = 1.62 * W, U_S = 3.55 * W, U_L = 4.55 * W;
function sinal(u, sem, k = 1) {
  const n = (a) => hash2(Math.floor(u * 4), a, sem) - 0.5;
  const pk = (u0, A, up, dn) => (u > u0 ? A * (1 - Math.exp(-(u - u0) / up)) * Math.exp(-(u - u0) / dn) : 0);
  let y = (hash2(Math.floor(u * 2.5), 7, sem) - 0.5) * 0.5 + n(1) * 0.3;
  y += pk(U_P, 1.0, 4, 120) * (Math.sin(u * 3.7 + 1.1) * 0.8 + n(2) * 0.8);
  y += pk(U_S, 2.7, 6, 150) * (Math.sin(u * 2.2 + 0.4) + 0.5 * Math.sin(u * 3.1 + 2.0) + n(3) * 0.5);
  y += pk(U_L, 4.6, 14, 190) * (Math.sin(u * 0.95 + 0.3) + 0.45 * Math.sin(u * 1.55 + 1.7) + n(4) * 0.25);
  return y * k;
}
function traco(c, f, x0, x1, yb, lim, lw = 0.3) {
  c.save(); c.beginPath();
  for (let x = x0; x <= x1 + 1e-6; x += 0.2) { const v = f(x), y = yb - lim * Math.tanh(v / lim); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
  c.strokeStyle = '#000'; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function regua(c, x0, x1, y, passo = 2, maior = 10, ref = 0) {
  for (let x = Math.ceil((x0 + ref) / passo) * passo - ref; x <= x1; x += passo) { const mj = Math.abs(((x + ref) / maior) - Math.round((x + ref) / maior)) < 1e-6; lin(c, x, y, x, y + (mj ? 1.9 : 0.9), mj ? 0.2 : 0.12); }
}
function bandeira(c, x, y0, y1, letra) { lin(c, x, y0, x, y1, 0.16, [0.5, 0.6]); ret(c, x - 1.6, y1, 3.2, 3.6, { f: '#000' }); T(c, letra, x, y1 + 2.8, { f: MONO, w: 700, t: 2.2, a: 'c', c: '#fff' }); }

function cabeca(pg, n, rotulo) {
  const c = pg.ctx, u0 = (n - 1) * W;
  T(c, 'TRAÇO ' + String(n).padStart(2, '0'), M, 8.2, { f: MONO, w: 500, t: 1.9, sp: 0.1 });
  T(c, rotulo, X2, 8.2, { f: MONO, t: 1.9, a: 'r', sp: 0.1 });
  lin(c, 0, 10.2, W, 10.2, 0.14); lin(c, 0, 20.6, W, 20.6, 0.14);
  traco(c, (x) => sinal(u0 + x, 16), 0, W, 15.4, 4.6, 0.3);
  regua(c, 0, W, 21.4, 2, 10, u0);
  [[U_P, 'P'], [U_S, 'S'], [U_L, 'L']].forEach(([u, l]) => { const x = u - u0; if (x > 3 && x < W - 3) bandeira(c, x, 10.2, 20.6, l); });
  T(c, String(n) + '/8', n % 2 ? X2 : M, 99.4, { f: MONO, w: 500, t: 1.9, a: n % 2 ? 'r' : 'l' });
}
function cred(pg, id, x, y, a = 'l', t = 1.7) { T(pg.ctx, credito(id), x, y, { f: MONO, t, a }); }
function quadro(c, x, y, w, h) { ret(c, x, y, w, h, { s: '#000', lw: 0.3 }); [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => { lin(c, a - 1.3, b, a + 1.3, b, 0.2); lin(c, a, b - 1.3, a, b + 1.3, 0.2); }); }
function placa(pg, id, x, y, w, h, o = {}) { gravura(pg, id, x, y, w, h, { ...MEIO, ...o }); quadro(pg.ctx, x, y, w, h); }
function numero(c, n, x, y) { ret(c, x, y - 2.5, 3.1, 3.1, { s: '#000', lw: 0.2 }); T(c, String(n), x + 1.55, y - 0.2, { f: MONO, w: 700, t: 1.9, a: 'c' }); }

// ---------- páginas ----------------------------------------------------------------------------------------------
function capa(ed, pg) {
  const c = pg.ctx, g = ed.g;
  T(c, 'REGISTRO SISMOGRÁFICO N.º ' + ed.versao + ' · ' + ANO_R, M, 9.4, { f: MONO, w: 500, t: 1.9, sp: 0.08 });
  T(c, COLETIVO.toUpperCase() + ' · ' + LUGAR.toUpperCase(), M, 12.8, { f: MONO, t: 1.65, sp: 0.04 }); lin(c, M, 15.0, X2, 15.0, 0.5);
  let y = 17.6;
  [T1, T2].forEach((s) => { const o = { f: BIG, w: 900 }, t = 10 * CW / larg(c, s, { ...o, t: 10 }); y += capH(c, { ...o, t }); T(c, s, M, y, { ...o, t }); y += 3.0; });
  const yb = y + 9.8; lin(c, 0, yb - 8.6, W, yb - 8.6, 0.14); lin(c, 0, yb + 8.6, W, yb + 8.6, 0.14);
  const f = (x) => { const e = Math.pow(x / W, 1.6); return (hash2(Math.floor(x * 4), 1, 16) - 0.5) * 0.8 + e * 8.4 * (Math.sin(x * 2.4) + 0.5 * Math.sin(x * 3.9 + 1.0) + 0.6 * (hash2(Math.floor(x * 4), 3, 16) - 0.5)); };
  traco(c, f, 0, W, yb, 8.2, 0.36); regua(c, 0, W, yb + 9.4, 2, 10, 0);
  bandeira(c, 13, yb - 8.6, yb + 8.6, 'P'); bandeira(c, 33, yb - 8.6, yb + 8.6, 'S'); bandeira(c, 52, yb - 8.6, yb + 8.6, 'L');
  const py = yb + 14.4, ph = 92.0 - py; placa(pg, g.capa, M, py, CW, ph, { foco: [0.5, 0.6], lpi: 58 });
  T(c, AC.get(g.capa).titulo + ' (detalhe)', M, 94.9, { f: MONO, t: 1.55 }); T(c, credito(g.capa), M, 97.4, { f: MONO, t: 1.4 });
}

function p2(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 2, 'LEITURA DO TRAÇADO');
  placa(pg, g.p2, M, 25.8, CW, 27, { ...LINHA, foco: [0.5, 0.52] });
  T(c, 'FIG. 1 · ' + AC.get(g.p2).titulo.toUpperCase(), M, 56.6, { f: MONO, t: 1.6, sp: 0.04 }); cred(pg, g.p2, M, 59.2, 'l', 1.5);
  prancha(ed, pg, { fonts: { corpo: OLD, corpoW: 400, corpoI: true, mono: MONO, sel: MONO, selW: 700, entre: 1.24 },
    num: (c_, x, y, n) => numero(c_, n, x, y + 2.5), numW: 4.0 }, { x: M, y: 62.0, w: CW, h: 95.0 - 62.0 }, { manchete: false, tEst: 2.6 });
}

function onda(c, x, y, w, tipo) {
  const lam = 15, n = Math.floor(w / 0.95);
  for (let i = 0; i <= n; i++) {
    const x0 = x + i * 0.95;
    if (tipo === 'P') { const xx = x0 + 0.55 * Math.sin((2 * PI * (x0 - x)) / lam); lin(c, xx, y - 4, xx, y + 4, 0.2); }
    else { const yy = y + 3.2 * Math.sin((2 * PI * (x0 - x)) / lam); lin(c, x0, y, x0, yy, 0.1); circ(c, x0, yy, 0.38, { f: '#000' }); }
  }
}
function p3(ed, pg) {
  const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota]; cabeca(pg, 3, 'ONDAS P E S');
  T(c, 'P', M, 36.6, { f: BIG, w: 900, t: 9 }); onda(c, M + 7, 31.8, CW - 7, 'P');
  T(c, 'primária · compressão · chega primeiro', M + 7, 38.6, { f: MONO, t: 1.55 });
  T(c, 'S', M, 52.4, { f: BIG, w: 900, t: 9 }); onda(c, M + 7, 47.6, CW - 7, 'S');
  T(c, 'secundária · cisalhamento · chega depois', M + 7, 55.6, { f: MONO, t: 1.55 });
  lin(c, M, 59.6, X2, 59.6, 0.3);
  T(c, nt.titulo.toUpperCase(), M, 65.0, { f: BIG, w: 800, t: 5.0, sp: 0.02 });
  const y0 = 70.2, hmax = 93.4 - y0, t = ajusta(c, nt.texto, CW, hmax, { f: NAR, ent: 1.27, t: 2.9 }, 2.3);
  const y1 = P(c, nt.texto, M, y0, CW, { f: NAR, t, ent: 1.27 });
  T(c, 'FONTE', M, Math.max(y1 + 1.2, 94.4), { f: MONO, w: 700, t: 1.5, sp: 0.1 });
  P(c, nt.fonte, M + 7.2, Math.max(y1 + 1.2, 94.4), CW - 7.2, { f: MONO, t: 1.45, ent: 1.2 });
}

function p4(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 4, 'A SEDE');
  placa(pg, g.p4, M, 25.8, CW, 21, { trat: 'pontos', lpi: 54, ganho: 0.72, foco: [0.5, 0.5] });
  T(c, 'FIG. 2 · ' + AC.get(g.p4).titulo.toUpperCase(), M, 50.2, { f: MONO, t: 1.5, sp: 0.04 }); cred(pg, g.p4, M, 52.6, 'l', 1.45);
  let y = 55.6;
  linhasV(ed.p4.destaque).forEach((l) => { const s = l.toUpperCase(), w0 = larg(c, s, { f: BIG, w: 900, t: 10 }), t = Math.min(10 * CW / w0, 10.4); y += capH(c, { f: BIG, w: 900, t }); T(c, s, M, y, { f: BIG, w: 900, t }); y += 1.8; });
  y += 3.6; lin(c, M, y - 2.5, X2, y - 2.5, 0.3);
  const alt = (t) => ed.p4.v.reduce((u, id) => u + P(c, textoV(id), 0, 0, CW - 4, { f: OLD, i: true, t, ent: 1.28, dry: true }) + 1.3, y) - 1.3 - t; let tv = 2.9; while (tv > 2.2 && alt(tv) > 96.6) tv -= 0.05;
  ed.p4.v.forEach((id) => { lin(c, M, y - 0.9, M + 2.4, y - 0.9, 0.35); y = P(c, textoV(id), M + 4, y, CW - 4, { f: OLD, i: true, t: tv, ent: 1.28 }) + 1.3; });
}

function p5(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 5, 'ONDAS CITADAS');
  placa(pg, g.p5, M, 25.2, CW, 17.5, { ...LINHA, foco: [0.5, 0.5] }); cred(pg, g.p5, M, 45.6, 'l', 1.5);
  const oq = { f: OLD, i: true, t: 2.65, ent: 1.22 }, oa = { f: MONO, w: 700, t: 1.75, sp: 0.06 }, of = { f: MONO, t: 1.5 }, on = { f: MONO, t: 1.6, ent: 1.3 };
  const hq = (a) => altP(c, '“' + REF(a).q + '”', CW - 5.6, oq) + 2.8 + 2.2;
  const y0 = 51.2, fim = 97.6; let k = ed.p5.cit.length;
  const nomes = (k) => [...ed.p5.cit.slice(k), ...ed.p5.cred].join(' · ');
  const alt = (k) => ed.p5.cit.slice(0, k).reduce((u, a) => u + hq(a), 0) + (nomes(k) ? altP(c, 'TAMBÉM: ' + nomes(k), CW, on) + 2.4 : 0);
  while (k > 1 && y0 + alt(k) > fim) k--;
  let y = y0; const resp = Math.max(0, Math.min(2.2, (fim - y0 - alt(k)) / k));   // o que sobra na página vira respiro entre uma citação e a seguinte
  ed.p5.cit.slice(0, k).forEach((a, i) => {
    const r = REF(a); numero(c, i + 1, M, y);
    y = P(c, '“' + r.q + '”', M + 5.6, y, CW - 5.6, oq);
    T(c, a, M + 5.6, y + 0.3, oa); T(c, fonteRef(r), M + 5.6, y + 2.7, of); y += 2.8 + 2.2 + resp;
  });
  const nm = nomes(k); if (nm) { lin(c, M, y - 1.0, X2, y - 1.0, 0.14, [0.5, 0.6]); P(c, 'TAMBÉM: ' + nm, M, y + 1.7, CW, on); }
}

function p6(ed, pg) {
  const c = pg.ctx, g = ed.g; cabeca(pg, 6, 'CANAIS ' + DO_TIPO);
  placa(pg, g.p6, X2 - 21, 25.2, 21, 17.4, { ...LINHA, foco: [0.5, 0.5] });
  T(c, 'REGISTRO', M, 33.4, { f: BIG, w: 900, t: 8.6 }); T(c, 'DAS FAIXAS', M, 41.8, { f: BIG, w: 900, t: 8.6 });
  cred(pg, g.p6, M, 46.0, 'l', 1.45); lin(c, M, 48.4, X2, 48.4, 0.3);
  const longa = FAIXAS.length > 6; let y = longa ? 52.6 : 53.0;   // sete ou oito faixas: tudo mais junto, para a legenda dos QRs ficar dentro da folha
  const ind = Math.max(6.4, Math.max(...FAIXAS.map((f) => larg(c, f.r, { f: MONO, w: 700, t: 2.3 }))) + 1.4);
  FAIXAS.forEach((f) => {
    const nome = f.nome ? `${f.t === 'NAC' ? 'NAC' : f.t} · ${f.nome}` : f.t, dir = f.bpm ? `${f.bpm} bpm` : f.tipo === 'instrumental' ? 'instrumental' : (f.info || '');
    T(c, f.r, M, y, { f: MONO, w: 700, t: 2.3 }); T(c, nome, M + ind, y, { f: MONO, t: 2.25 }); { const od = { f: MONO, w: 500, t: 2.0 }, livre = X2 - (M + ind + larg(c, nome, { f: MONO, t: 2.25 }) + 2.0); T(c, dir, X2, y, { ...od, t: Math.min(2.0, 2.0 * livre / Math.max(1, larg(c, dir, od))), a: 'r' }); } y += longa ? 3.2 : 3.7;
  });
  y += longa ? 0.2 : 0.6; const q = longa ? 13.8 : 15.4, gap = (CW - 3 * q) / 2;
  CANAIS.forEach((cn, i) => {
    const x = M + i * (q + gap); qr(pg, cn.url, x, y, q, { qz: 1.5 });
    if (longa) { T(c, cn.verbo + ' · ' + cn.nome, x + q / 2, y + q + 3.1, { f: MONO, w: 500, t: 1.5, a: 'c' }); return; }
    T(c, cn.verbo, x + q / 2, y + q + 3.2, { f: MONO, w: 700, t: 1.8, a: 'c', sp: 0.1 }); T(c, cn.nome, x + q / 2, y + q + 5.8, { f: MONO, t: 1.7, a: 'c' });
  });
}

function p7(ed, pg) {
  const c = pg.ctx; cabeca(pg, 7, 'EXPERIMENTOS');
  T(c, 'OITO JOGOS E A ENTRADA · APONTE A CÂMERA', CX, 27.6, { f: MONO, t: 1.55, a: 'c', sp: 0.02 });
  const qs = qrsJogos(ed.versao), q = 16.2, gx = (CW - 3 * q) / 2, y0 = 31.0, dy = 22.6;
  const rots = qs.map((j, i) => (i < 8 ? (i + 1) + ' · ' + j.nome.toUpperCase() : 'ENTRADA')), o = { f: NAR, w: 600, sp: 0.03 };
  const t = Math.min(2.1, ...rots.map((r) => 2.1 * (q + 4.6) / larg(c, r, { ...o, t: 2.1 })));
  qs.forEach((j, i) => {
    const col = i % 3, lin_ = Math.floor(i / 3), x = M + col * (q + gx), y = y0 + lin_ * dy;
    qr(pg, j.url, x, y, q, { qz: 1.6 }); if (i === 8) marcaEntrada(c, x, y, q, 1.7); T(c, rots[i], x + q / 2, y + q + 3.5, { ...o, t, a: 'c' });
  });
}

function p8(ed, pg) {
  const c = pg.ctx, g = ed.g, p = ed.p8; cabeca(pg, 8, 'ESCALA');
  T(c, 'FORTALEÇA A ARTE INDEPENDENTE · ' + PIX.arroba, M, 27.8, { f: MONO, w: 500, t: 1.7, sp: 0.04 });
  // R$ 1, 2 e 5 em três colunas, cada uma com o seu traçado (abre espaço para o bloco "Faça seu cartaz")
  const c3 = CW / 3, y0 = 39.4;
  [1, 2, 5].forEach((v, i) => {
    const x0 = M + i * c3, cx = x0 + c3 / 2, amp = [0.45, 1.2, 2.3][i];
    T(c, 'R$ ' + v, cx, y0, { f: BIG, w: 900, t: 7.2, a: 'c' });
    traco(c, (x) => amp * Math.sin(x * 2.1) * (0.6 + hash2(Math.floor(x * 3), i, 5)) * (0.35 + 0.65 * Math.sin(PI * (x - x0 - 1) / (c3 - 3))), x0 + 1, x0 + c3 - 2, y0 + 4.4, 2.4, 0.3);
    Tfit(c, p.pix[i], cx, y0 + 9.2, c3 - 2.4, { f: OLD, i: true, a: 'c', tmax: 2.6 });
    if (i < 2) lin(c, x0 + c3 - 0.5, y0 - 6.0, x0 + c3 - 0.5, y0 + 10.0, 0.12, [0.4, 0.8]);
  });
  lin(c, M, y0 + 12.2, X2, y0 + 12.2, 0.3);
  T(c, 'CHAVE PIX · ' + PIX.tipo, M, 56.4, { f: MONO, w: 500, t: 1.7, sp: 0.08 }); T(c, PIX.chave, M, 61.6, { f: MONO, w: 700, t: 4.3 });
  P(c, SEM_PRESSAO(p.fim), M, 66.6, CW, { f: NAR, t: 2.1, ent: 1.18 });
  blocoCartaz(pg, { tit: { f: BIG, w: 900, caps: true, tmax: 5.8 }, corpo: { f: NAR, w: 600 }, mono: MONO, cap: { f: MONO, w: 400 }, pad: 1.6, quadro: (c_, x_, y_, w_, h_) => quadro(c_, x_, y_, w_, h_), legenda: credito(g.p8),
    imagem: (x_, y_, w_, h_) => placa(pg, g.p8, x_, y_, w_, h_, { trat: 'pontos', lpi: 58, ganho: 0.8, foco: [0.5, 0.58] }) }, ed, M, 71.0, CW, 24.4);
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, g = ed.g, m = AC.get(g.poster);
  const L = 11, R = 286, w = R - L;
  T(c, 'FOLHA DE REGISTRO · ESTAÇÃO ' + LUGAR.toUpperCase(), L, 13.0, { f: MONO, w: 500, t: 3.0, sp: 0.1 }); T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, R, 13.0, { f: MONO, w: 500, t: 3.0, a: 'r', sp: 0.1 });
  lin(c, L, 15.6, R, 15.6, 0.9);
  const to = { f: BIG, w: 900 }, tt = 10 * w / larg(c, POSTER.titulo, { ...to, t: 10 }), yT = 19.6 + capH(c, { ...to, t: tt });
  Tlinhas(pg, POSTER.titulo, L - 0.8, yT, { ...to, t: tt }, 0.95, 0.38); T(c, POSTER.vida, L, yT + 9.6, { f: MONO, w: 500, t: 4.0, sp: 0.16 });
  const y0 = yT + 15.6, y1 = 171, yb = (y0 + y1) / 2 + 2, hb = (y1 - y0) / 2;
  lin(c, 6, y0, 291, y0, 0.35); lin(c, 6, y1, 291, y1, 0.35); lin(c, 6, yb, 291, yb, 0.14, [1.2, 1.2]);
  const uP = 70, uS = 123, uL = 176;
  const f = (x) => {
    const n = (a) => hash2(Math.floor(x * 3), a, 21) - 0.5, pk = (u0, A, up, dn) => (x > u0 ? A * (1 - Math.exp(-(x - u0) / up)) * Math.exp(-(x - u0) / dn) : 0);
    return (n(1) * 0.5 + (hash2(Math.floor(x * 1.7), 7, 21) - 0.5) * 0.6) + pk(uP, 4.4, 5, 140) * (Math.sin(x * 1.5 + 1.1) * 0.8 + n(2) * 0.7) + pk(uS, 15, 7, 120) * (Math.sin(x * 0.95 + 0.4) + 0.5 * Math.sin(x * 1.45 + 2.0) + n(3) * 0.4) + pk(uL, 31, 14, 130) * (Math.sin(x * 0.42 + 0.3) + 0.4 * Math.sin(x * 0.7 + 1.7) + n(4) * 0.18);
  };
  traco(c, f, 6, 291, yb, hb - 1.5, 0.8);
  regua(c, 6, 291, y1 + 0.2, 2, 10, 0); regua(c, 6, 291, y0 - 2.2, 2, 10, 0);
  const letras = ['A', 'B', 'C', 'D'], xs = [uP, uS, uL, 232];
  POSTER.ordem.forEach((fr, i) => {
    const x = xs[i], up = i % 2 === 0; lin(c, x, y0, x, y1, 0.3, [0.8, 0.9]);
    const by = up ? y0 + 0.4 : y1 - 7.4; ret(c, x - 3.4, by, 6.8, 7.0, { f: '#000' }); T(c, letras[i], x, by + 5.6, { f: BIG, w: 900, t: 7, a: 'c', c: '#fff' });
    const ls = fr.split(' ').reduce((a, wd) => { const u = a.length ? a[a.length - 1] : ''; if (u && (u + ' ' + wd).length < 15) a[a.length - 1] = u + ' ' + wd; else a.push(wd); return a; }, []);
    const yy = up ? y0 + 12.6 : y1 - 11.6 - (ls.length - 1) * 8.2, lw_ = Math.max(...ls.map((l) => larg(c, l, { f: BIG, w: 800, t: 8.4, sp: 0.02 })));
    ret(c, x + 3.4, yy - 6.8, lw_ + 4.4, ls.length * 8.2 + 0.6, { f: '#fff' }); ls.forEach((l, k) => T(c, l, x + 5.4, yy + k * 8.2, { f: BIG, w: 800, t: 8.4, sp: 0.02 }));
  });
  // rodapé: gravura, versos, selo e régua
  const fy = y1 + 5.6, fh = 199.4 - fy, fw = fh * m.w / m.h;
  gravura(pg, g.poster, L, fy, fw, fh, { ...LINHA, nivel: 0.5 }); quadro(c, L, fy, fw, fh);
  T(c, credito(g.poster), L, 203.4, { f: MONO, t: 1.8 });
  const x = L + fw + 8, vs = ed.poster.v.map((id) => textoV(id)), pit = fh / vs.length;
  vs.forEach((v, i) => P(c, v, x, fy + 5.0 + i * pit, 110, { f: OLD, i: true, t: 4.3 }));
  const sx = 262, sy = 187.6, sr = 11.8;
  circ(c, sx, sy, sr, { s: '#000', lw: 0.7 }); circ(c, sx, sy, sr - 1.2, { s: '#000', lw: 0.2 });
  T(c, SIGLA, sx, sy + 3.6, { f: BIG, w: 900, t: 11, a: 'c' }); T(c, T1, sx, sy - 5.4 - (descH(c, T1, { f: MONO, w: 700, t: 1.6 }) > 0.2 ? 0.55 : 0), { f: MONO, w: 700, t: Math.min(1.6, 16 * 16.5 / larg(c, T1, { f: MONO, w: 700, t: 16, sp: 0.08 })), a: 'c', sp: 0.08 }); T(c, T2, sx, sy + 8.2, { f: MONO, w: 700, t: 1.6, a: 'c', sp: 0.08 });
  const rx = 215, ry = 193; lin(c, rx, ry, rx + 30, ry, 0.3); for (let i = 0; i <= 30; i++) lin(c, rx + i, ry, rx + i, ry - (i % 10 === 0 ? 2.2 : i % 5 === 0 ? 1.5 : 0.9), 0.12);
  T(c, '30 mm · imprimir a 100%', rx, ry + 3.4, { f: MONO, t: 1.8 });
  return pg;
}

export default {
  id: 'sismograma', nome: 'Sismograma',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
