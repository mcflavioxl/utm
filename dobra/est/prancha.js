// DOBRA.EXE · prancha da página 2: densidade lírica sem inventar nada.
// · verso-manchete (do banco de versos) com o traço das suas vogais logo abaixo, como um sismograma da voz;
// · uma estrofe inteira da letra (versos seguidos, na ordem, com as correções do Flávio), com as famílias de rima (A, B…) na margem;
// · versos soltos (do banco), cada um com o seu traço e o número romano da faixa de onde veio;
// · a gravura da página, quando cabe. O traço e as rimas são calculados do próprio texto (motor/lira.js).
// A pele (st) dá a cara: título (st.tit/st.titF/st.cx), número (st.num), régua (st.regua), janela (st.janela) e fontes (st.fonts ou st.f).
import { T, P, larg, capH, lin, circ, ret } from '../motor/base.js';
import { linhasV, textoV, V, FAIXA_DE } from '../dados/conteudo.js';
import { estrofeDe, LETRA } from '../dados/letra.js';
import { FAIXAS, OBRA_ID } from '../dados/fixos.js';
import { vogais, familias, ALTURA_VOGAL } from '../motor/lira.js';
import { empilhaTit } from './comum.js';

const FX = (k) => FAIXAS[FAIXA_DE[k] - 1];
const CURTO = OBRA_ID === 'utm' ? { nac: 'NAC', galactus: 'GALACTUS', utm: 'UTM', irmandade: 'IRMANDADE' } : Object.fromEntries(FAIXAS.map((f) => [f.v, f.t.toUpperCase()]));
export const tagFaixa = (k, bpm = true) => { const f = FX(k); return f.r + ' · ' + f.t.toUpperCase() + (bpm && f.bpm ? ' · ' + f.bpm + ' BPM' : ''); };

// traço das vogais: i no alto, u embaixo (a na linha do meio); ponto cheio na tônica; tracinho na passagem de uma palavra a outra
export function traco(c, texto, x, y, w, h, o = {}) {
  const vs = vogais(texto); if (vs.length < 2 || w < 3) return;
  const dx = w / (vs.length - 1), mid = y + h / 2, amp = h / 4, py = (v) => mid - ALTURA_VOGAL[v.v] * amp;
  if (o.base !== false) lin(c, x, mid, x + w, mid, 0.07, [0.25, 0.55]);
  vs.forEach((v, i) => { if (i && v.pal !== vs[i - 1].pal) { const px = x + (i - 0.5) * dx; lin(c, px, mid - 0.32, px, mid + 0.32, 0.08); } });
  c.save(); c.strokeStyle = '#000'; c.lineWidth = o.lw ?? 0.2; c.lineJoin = 'miter'; c.beginPath();
  vs.forEach((v, i) => (i ? c.lineTo(x + i * dx, py(v)) : c.moveTo(x, py(v)))); c.stroke(); c.restore();
  if (o.ton !== false) vs.forEach((v, i) => { if (v.ton) circ(c, x + i * dx, py(v), o.r ?? 0.27, { f: '#000' }); });
}
function eixo(c, x, y, h, F) {
  const mid = y + h / 2, amp = h / 4; lin(c, x + 1.25, y, x + 1.25, y + h, 0.1);
  for (let k = -2; k <= 2; k++) lin(c, x + (k ? 0.95 : 0.75), mid - k * amp, x + 1.25, mid - k * amp, 0.1);
  T(c, 'i', x + 0.05, y + 0.55, { f: F.mono, t: 1.0 }); T(c, 'u', x + 0.0, y + h + 0.2, { f: F.mono, t: 1.0 });
}
// quebra com recuo nas linhas que continuam o mesmo verso (convenção da poesia impressa)
function quebraPend(c, s, w1, w2, o) {
  const out = []; let linha = '';
  for (const p of s.split(/\s+/)) { const t = linha ? linha + ' ' + p : p, lim = out.length ? w2 : w1; if (linha && larg(c, t, o) > lim) { out.push(linha); linha = p; } else linha = t; }
  if (linha) out.push(linha); return out;
}

export function prancha(ed, pg, st, A, o = {}) {
  const c = pg.ctx, F = st.fonts || st.f, x0 = A.x, CW = A.w, x1 = x0 + CW, yb = A.y + A.h, ENT = F.entre ?? 1.22;
  const corpo = (t) => ({ f: F.corpo, w: F.corpoW ?? 600, i: !!F.corpoI, t, ent: ENT });
  const mono = (t) => ({ f: F.mono, t }), sel = (t) => ({ f: F.sel || F.mono, w: F.selW ?? 700, t, sp: 0.05 });
  let E = estrofeDe(ed); const soltos = ed.p2.slice(), info = { estrofe: E.id, manchete: null, soltos: [] };
  const NW = st.numW ?? 3.0, PA = st.pauta || null, pauta = (yy) => (PA ? PA.y0 + Math.ceil((yy + 0.5 - PA.y0) / PA.passo) * PA.passo - 0.5 : yy);
  let y = A.y; const res = (pg.reserva = pg.reserva || []), guarda = (x, yy, w, h) => { if (h > 0) res.push({ x, y: yy, w, h }); };

  // 1 · manchete: o primeiro verso da página no corpo do título, todas as linhas no mesmo tamanho
  if (o.manchete !== false && st.tit && soltos.length) {
    const id = soltos.shift(), ls = linhasV(id).map((l) => (st.cx ? st.cx(l) : l)); info.manchete = id;
    const tf = st.titF, tm = Math.min(o.tMan ?? 7.0, ...ls.map((l) => 10 * CW / larg(c, l, { ...tf, t: 10 })));
    y = empilhaTit(c, st.tit, ls, y, { tmax: tm }, 1.3, st.pauta ? 0 : 9).yb + 1.3;
    const ht = PA ? 2.6 : 3.0, yt = y + (PA ? 0.3 : 0.4); eixo(c, x0, yt, ht, F); traco(c, textoV(id), x0 + 2.4, yt, CW - 2.4, ht, { lw: 0.26, r: 0.33 });
    y = yt + ht + (PA ? 1.9 : 2.1); if (PA) ret(c, x0 - 0.2, y - 1.15, CW + 0.4, 1.55, { f: '#fff' }); T(c, tagFaixa(V(id).f), x0, y, mono(1.3));
    const lg = 'traço: vogais do verso, i no alto e u embaixo;', lg2 = 'tônica', ol = mono(1.1), w2 = larg(c, lg2, ol), wl = larg(c, lg, ol);
    if (wl + w2 + 2.0 < CW - larg(c, tagFaixa(V(id).f), mono(1.3)) - 2) { T(c, lg2, x1, y, { ...ol, a: 'r' }); circ(c, x1 - w2 - 0.8, y - 0.38, 0.28, { f: '#000' }); T(c, lg, x1 - w2 - 1.5, y, { ...ol, a: 'r' }); }
    y += PA ? 1.2 : 1.6; if (st.regua) { st.regua(c, y); y += PA ? 1.4 : 2.4; } else { lin(c, x0, y, x1, y, 0.2); y += 2.0; }
    guarda(x0, A.y, CW, y - A.y);
  }

  // 2 · estrofe: versos seguidos da letra, recuo nas continuações, rimas na margem direita
  const gutL = 2.4, gutR = 3.0, wt = CW - gutL - gutR, ind = 1.7; let nE = E.l.length, fam = familias(E.l);
  const linhas = (t) => E.l.map((l) => quebraPend(c, l, wt, wt - ind, corpo(t)));
  const altE = (t) => 2.9 + linhas(t).reduce((u, ls) => u + ls.length * (PA ? PA.passo : t * ENT), 0) + (PA ? 0 : (nE - 1) * 0.3 * t);
  const minBaixo = o.minBaixo ?? 20; let t = o.tEst ?? 2.5;
  while (t > 1.9 && y + altE(t) > yb - minBaixo) t -= 0.05;
  // na pauta o corpo não muda a altura: se não couber, a estrofe fica nos primeiros 4 versos (continuam seguidos)
  if (PA && E.l.length > 4 && y + altE(t) > yb - minBaixo) { E = { ...E, l: E.l.slice(0, 4) }; nE = 4; fam = familias(E.l); }
  const yE = y, yLab = PA ? pauta(y + 1.5) : y + 1.5; const lgE = `linhas ${E.i + 1}–${E.i + nE} de ${LETRA[E.f].length}`, tgE = 'ESTROFE · ' + tagFaixa(E.f), livreE = CW - larg(c, lgE, mono(1.12)) - 1.6;
  T(c, tgE, x0, yLab, sel(1.32 * Math.min(1, livreE / larg(c, tgE, sel(1.32))))); T(c, lgE, x1, yLab, { ...mono(1.12), a: 'r' }); y = PA ? yLab + 0.6 - t * 0.8 : y + 2.9;
  const LS = linhas(t), lh = PA ? PA.passo : t * ENT, yTop = y;
  LS.forEach((ls, i) => {
    const by0 = pauta(y + t * 0.8);
    if (st.sobVerso) ls.forEach((s, k) => st.sobVerso(c, x0 + gutL, by0 + k * lh, wt, i, k));
    ls.forEach((s, k) => T(c, s, x0 + gutL + (k ? ind : 0), by0 + k * lh, corpo(t)));
    lin(c, x0 + 0.85, by0 - t * 0.3, x0 + 1.75, by0 - t * 0.3, 0.12);
    if (fam[i]) { const cy = by0 - t * 0.33; circ(c, x1 - 1.25, cy, 1.0, { s: '#000', lw: 0.16 }); T(c, fam[i], x1 - 1.25, cy + capH(c, sel(1.15)) / 2, { ...sel(1.15), a: 'c' }); }
    y = PA ? by0 + (ls.length - 1) * lh + 0.6 : y + ls.length * lh + 0.3 * t;
  });
  lin(c, x0 + 1.3, yTop + 0.3, x0 + 1.3, y - 0.3 * t - lh * 0.15, 0.14); y += 1.7; guarda(x0, yE, CW, y - yE);

  // 3 · gravura (se couber) e versos soltos com o seu traço e a faixa de origem
  const hZ = yb - y; let xs = x0, ws = CW;
  if (o.imagem && st.janela && hZ >= (PA ? 12.5 : 15)) { const wI = o.wImg ?? Math.min(25, CW * 0.42); st.janela(pg, o.imagem, x0, y, wI, hZ, { foco: [0.5, 0.45] }); xs = x0 + wI + 2.8; ws = x1 - xs; }
  let ncol = o.ncol ?? (ws > 44 ? 2 : 1), wc = 0, wv = 0; const gx = 2.6, colunas = (n) => { ncol = n; wc = (ws - (n - 1) * gx) / n; wv = wc - NW; }; colunas(ncol);
  const entS = (tt) => (PA ? PA.passo / tt : ENT), hBloco = (id, tt) => (PA ? (Math.round(P(c, textoV(id), 0, 0, wv, { ...corpo(tt), ent: entS(tt), dry: true }) / PA.passo) + 1) * PA.passo - 1.3 : P(c, textoV(id), 0, 0, wv, { ...corpo(tt), dry: true }) - tt * ENT * 0.2 + 2.9);
  const altura = (ids, tt) => {
    if (PA) { const yc = Array(ncol).fill(y); let fim = y; ids.forEach((id, j) => { const k = j % ncol, nl = Math.round(P(c, textoV(id), 0, 0, wv, { ...corpo(tt), ent: entS(tt), dry: true }) / PA.passo); fim = Math.max(fim, pauta(yc[k] + 1.75) + (nl - 1) * PA.passo + 2.5); yc[k] = pauta(yc[k] + 1.75) + (nl - 1) * PA.passo + 4.4; }); return fim - y; }   // na pauta: a altura de verdade, linha por linha
    const col = Array(ncol).fill(0); ids.forEach((id, j) => { col[j % ncol] += hBloco(id, tt) + 1.3; }); return Math.max(0, ...col) - 1.3; };
  let ids, ts; const cabe = () => { ids = soltos.slice(0, o.maxSoltos ?? 5); ts = 2.25; for (;;) { while (ts > 1.85 && altura(ids, ts) > hZ) ts -= 0.05; if (altura(ids, ts) <= hZ || !ids.length) break; ids = ids.slice(0, -1); ts = 2.25; } }; cabe();
  if (!ids.length && ncol > 1 && hZ >= 6) { colunas(1); cabe(); }   // faixa baixa: um verso na largura toda, em vez de vazio
  if (hZ < 6) ids = [];
  const yc = Array(ncol).fill(y);
  ids.forEach((id, j) => {
    const k = j % ncol, cx = xs + k * (wc + gx), yy = yc[k]; info.soltos.push(id);
    const b1 = PA ? pauta(yy + 1.75) : yy + 1.75; st.num(c, cx, b1 - 1.9, j + 1, 2.1);
    const yN = P(c, textoV(id), cx + NW, b1, wv, { ...corpo(ts), ent: entS(ts) }), yl = yN - ts * entS(ts) + 1.0, tg = CURTO[V(id).f], wtg = larg(c, tg, mono(1.05));
    traco(c, textoV(id), cx + NW, yl, wv - wtg - 1.4, 1.5, { lw: 0.17, r: 0.22 });
    T(c, tg, cx + wc, yl + 1.15, { ...mono(1.05), a: 'r' });
    yc[k] = yl + 1.5 + 1.3 + 0.6; guarda(cx, yy - 0.4, wc, yc[k] - yy);
  });
  info.y = Math.max(y, ...yc); return info;
}
