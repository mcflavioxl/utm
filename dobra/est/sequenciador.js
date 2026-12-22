// V19 · SEQUENCIADOR — o zine é uma máquina de ritmo: faixa de 16 passos em cada página, telas dithering, pads, displays de 7 segmentos; o pôster é o painel inteiro.
import { pagina, T, P, larg, altP, capH, quebra, ret, lin, circ, poli, rrect, gravura, qr, credito, romano, vao, PAG, PI } from '../motor/base.js';
import { ajusta, marcaEntrada, empilhaTit } from './comum.js';
import { blocoCartaz } from '../motor/cartaz.js';
import { prancha } from './prancha.js';
import { linhasV, textoV, REF, fonteRef, qrsJogos } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { AUDIO } from '../dados/audio.js';
import { passosDe, TEM_TEMPO } from './tempo.js';
import { vogais } from '../motor/lira.js';
import { listaTempo, canais6 } from './kit.js';
import { FAIXAS, COLETIVO, LUGAR, PIX, SEM_PRESSAO, POSTER, CANAIS, T1, T2, ANO_R, BEATS, OBRA_ID } from '../dados/fixos.js';

const SIL = 'Silkscreen', BIG = 'Big Shoulders Display', MONO = 'Share Tech Mono', NAR = 'Archivo Narrow';
const W = PAG.W, H = PAG.H, CX = W / 2, MI = 8.6, CW = W - 2 * MI;
const TELA = { trat: 'bayer', pix: 0.5, ganho: 0.88 };
const UTM = AUDIO.utm.passos, GRAVE = UTM.grave.map((v) => v >= 4);        // bumbo medido na faixa IV (aproximado)

const LACO = OBRA_ID === 'utm' ? GRAVE : passosDe(T1 + ' ' + T2, 16, true).map((v) => v === 2);   // nas outras obras, o laço da capa é o título: aceso na vogal tônica
const LEGENDA_LISTA = 'Cada quadrado é uma vogal do título; o grande é a tônica.';
function passosTitulo(c, x, y, w, h, s, n = 16) { const v = passosDe(s, n), cw = w / n; v.forEach((k, i) => { const q = k === 2 ? Math.min(cw * 0.92, h * 0.86) : k ? Math.min(cw, h) * 0.5 : 0.36; ret(c, x + (i + 0.5) * cw - q / 2, y + h / 2 - q / 2, q, q, { f: '#000' }); }); }
const ST6 = { cx: (s) => s.toUpperCase(), titF: { f: BIG, w: 800 }, num: (c, x, y, n, s) => numero(c, x, y, n, s), tempo6: (c, x, y, w, h, f) => passosTitulo(c, x, y, w, h, f.t) };
// ---------- peças da máquina ---------------------------------------------------------------------------------------
function parafuso(c, x, y, r = 1.1) { circ(c, x, y, r, { s: '#000', lw: 0.3 }); lin(c, x - r * 0.65, y + r * 0.22, x + r * 0.65, y - r * 0.22, 0.26); }
function passos(c, x, y, w, h, lit, play = -1) {
  const g = 0.5, gg = 1.3, cw = (w - 12 * g - 3 * gg) / 16; let xx = x;
  for (let i = 0; i < 16; i++) {
    if (lit[i]) ret(c, xx, y, cw, h, { f: '#000' }); ret(c, xx, y, cw, h, { s: '#000', lw: 0.25 });
    if (i === play) poli(c, [[xx + cw / 2, y + h + 0.6], [xx + cw / 2 - 1.0, y + h + 2.0], [xx + cw / 2 + 1.0, y + h + 2.0]], { f: '#000' });
    xx += cw + (i % 4 === 3 ? gg : g);
  }
}
function moldura(pg, baixo = true) {
  const c = pg.ctx; rrect(c, 5.4, 5.4, W - 10.8, H - 10.8, 3.2, { s: '#000', lw: 0.6 }); rrect(c, 6.7, 6.7, W - 13.4, H - 13.4, 2.2, { s: '#000', lw: 0.16 });
  (baixo ? [[9.6, 9.6], [W - 9.6, 9.6], [9.6, H - 9.6], [W - 9.6, H - 9.6]] : [[9.6, 9.6], [W - 9.6, 9.6]]).forEach(([x, y]) => parafuso(c, x, y, 1.0));
}
function cab(pg, n, nome) {
  const c = pg.ctx; moldura(pg, n < 6); rrect(c, MI + 1.4, 9.0, CW - 2.8, 6.0, 0.9, { s: '#000', lw: 0.35 });
  T(c, 'PAT ' + String(n).padStart(2, '0'), MI + 3.2, 13.15, { f: SIL, t: 2.1 }); T(c, nome, CX, 13.15, { f: SIL, t: 2.1, a: 'c' }); T(c, n + '/8', W - MI - 3.2, 13.15, { f: SIL, t: 2.1, a: 'r' });
  passos(c, MI, 17.0, CW, 3.2, GRAVE, (n - 1) * 2);
}
function knob(c, x, y, r, v) {
  const a0 = PI * 0.75, a1 = PI * 2.25;
  for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; lin(c, x + (r + 0.9) * Math.cos(a), y + (r + 0.9) * Math.sin(a), x + (r + 2.0) * Math.cos(a), y + (r + 2.0) * Math.sin(a), i % 5 === 0 ? 0.3 : 0.16); }
  circ(c, x, y, r, { s: '#000', lw: 0.45 }); circ(c, x, y, r * 0.62, { s: '#000', lw: 0.18 });
  const a = a0 + (a1 - a0) * v; lin(c, x + r * 0.22 * Math.cos(a), y + r * 0.22 * Math.sin(a), x + r * 0.96 * Math.cos(a), y + r * 0.96 * Math.sin(a), 0.6);
}
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function digito(c, x, y, w, h, on) {
  const t = h * 0.13, g = t * 0.2, hm = h / 2;
  const hz = (y0) => [[x + g + t / 2, y0], [x + w - g - t / 2, y0], [x + w - g, y0 + t / 2], [x + w - g - t / 2, y0 + t], [x + g + t / 2, y0 + t], [x + g, y0 + t / 2]];
  const vt = (x0, y1, y2) => [[x0, y1 + g + t / 2], [x0 + t / 2, y1 + g], [x0 + t, y1 + g + t / 2], [x0 + t, y2 - g - t / 2], [x0 + t / 2, y2 - g], [x0, y2 - g - t / 2]];
  const P6 = { a: hz(y), g: hz(y + hm - t / 2), d: hz(y + h - t), f: vt(x, y, y + hm), b: vt(x + w - t, y, y + hm), e: vt(x, y + hm, y + h), c: vt(x + w - t, y + hm, y + h) };
  for (const k of 'abcdefg') poli(c, P6[k], on.includes(k) ? { f: '#000' } : { s: '#000', lw: 0.08 });
}
function seg7(c, x, y, h, s) { const w = h * 0.52, gp = h * 0.24; [...s].forEach((ch, i) => digito(c, x + i * (w + gp), y, w, h, SEG[ch] || '')); return s.length * (w + gp) - gp; }
function tela(pg, id, x, y, w, h, o = {}) { const c = pg.ctx; gravura(pg, id, x, y, w, h, { ...TELA, ...o }); rrect(c, x, y, w, h, 0.6, { s: '#000', lw: 0.35 }); rrect(c, x - 1.1, y - 1.1, w + 2.2, h + 2.2, 1.4, { s: '#000', lw: 0.6 }); }
function tit(c, s, ytop, o = {}) {
  const oo = { f: BIG, w: 900, ...o }, w = o.w_ || CW, t = Math.min(o.tmax || 12, 10 * w / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
  T(c, s, o.x ?? MI, ytop + cap, { ...oo, t, a: o.a || 'l' }); return { t, cap, yb: ytop + cap, s, o: { ...oo, t, a: o.a || 'l' }, x: o.x ?? MI };
}
// o crédito fica entre os dois parafusos de baixo (≈ 50 mm): se for longo, o corpo diminui um pouco em vez de encostar neles
function rodape(pg, id, y = 97.0, t = 1.5) { const s = credito(id), t1 = Math.min(t, 50.0 / larg(pg.ctx, s, { f: MONO, t: 1 })); P(pg.ctx, s, MI, y, CW, { f: MONO, t: t1, a: 'c', ent: 1.2 }); }
function numero(c, x, y, n, s = 2.5) { ret(c, x, y, s, s, { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: SIL, t: s * 0.7 }) / 2, { f: SIL, t: s * 0.7, a: 'c', c: '#fff' }); }

// ---------- páginas -----------------------------------------------------------------------------------------------
function capa(ed, pg) {
  const c = pg.ctx, g = ed.g; moldura(pg);
  rrect(c, MI + 1.4, 9.0, CW - 2.8, 6.0, 0.9, { s: '#000', lw: 0.35 }); T(c, COLETIVO.toUpperCase(), MI + 3.2, 13.15, { f: SIL, t: 2.1 }); T(c, ANO_R, W - MI - 3.2, 13.15, { f: SIL, t: 2.1, a: 'r' });
  const b = empilhaTit(c, tit, [T1, T2], 17.6, { tmax: 15 }, 2.0);
  const yt = b.yb + 3.4, ht = 22; tela(pg, g.capa, MI + 1.1, yt, CW - 2.2, ht, { foco: [0.5, 0.5], inv: true });
  const yp = yt + ht + 3.6; passos(c, MI, yp, CW, 3.6, LACO, -1);
  const yk = yp + 6.2; [0.2, 0.55, 0.85].forEach((v, i) => knob(c, MI + 6.0 + i * 13.4, yk + 3.6, 2.8, v));
  const sh = 7.0, sw = 3 * sh * 0.52 + 2 * sh * 0.24, sx = W - MI - sw; seg7(c, sx, yk, sh, OBRA_ID === 'utm' ? '120' : String(FAIXAS.length).padStart(3, '0')); T(c, OBRA_ID === 'utm' ? 'BPM ≈ 120 · APROXIMADO' : FAIXAS.length + ' FAIXAS · ' + ANO_R, W - MI, yk + sh + 3.0, { f: SIL, t: 1.2, a: 'r' });
  T(c, LUGAR.toUpperCase(), MI, yk + sh + 3.0, { f: SIL, t: 1.2 }); rodape(pg, g.capa, 97.4, 1.4);
}

function p2(ed, pg) {
  const c = pg.ctx, g = ed.g; cab(pg, 2, 'LOOP');
  const a = tit(c, 'PRIMEIRO COMPASSO', 24.6, { tmax: 9 }); lin(c, MI, a.yb + 1.8, W - MI, a.yb + 1.8, 0.7);
  const yt = a.yb + 4.4, ht = 17; tela(pg, g.p2, MI + 1.1, yt, CW - 2.2, ht, { foco: [0.5, 0.45] });
  // a lista termina acima do parafuso de baixo (centro em 95,4 mm): o corpo diminui até o último número e o último verso caberem
  prancha(ed, pg, { fonts: { corpo: NAR, corpoW: 600, mono: MONO, sel: SIL, selW: 700, entre: 1.22 }, num: (c_, x, y, n, s) => numero(c_, x, y, n, s) },
    { x: MI, y: yt + ht + 3.4, w: CW, h: 93.2 - (yt + ht + 3.4) }, { manchete: false, tEst: 2.6 });
  rodape(pg, g.p2);
}

function p3(ed, pg) {
  const c = pg.ctx, g = ed.g, nt = NOTAS[ed.nota]; cab(pg, 3, 'NOTA'); const [l1, l2] = nt.titulo.split(': ');
  const b = empilhaTit(c, tit, l2 ? [l1.toUpperCase(), l2.toUpperCase()] : [l1.toUpperCase()], 24.6, l2 ? [{ tmax: 14, w_: CW }, { tmax: 5.4 }] : { tmax: 8, w_: CW }, 2.0); lin(c, MI, b.yb + 1.8, W - MI, b.yb + 1.8, 0.7);
  const yt = b.yb + 4.0, ht = 14; tela(pg, g.p3, MI + 1.1, yt, CW - 2.2, ht, { trat: 'limiar', nivel: 0.58, suave: 0.14 });
  const fonte = 'Fonte: ' + nt.fonte, hf = altP(c, fonte, CW, { f: MONO, t: 1.5, ent: 1.2 }), yf = 95.2 - hf, y0 = yt + ht + 4.4;
  const t = ajusta(c, nt.texto, CW, yf - 1.2 - y0, { f: NAR, w: 600, ent: 1.26, t: 2.9 }, 2.2); P(c, nt.texto, MI, y0 + 1.6, CW, { f: NAR, w: 600, t, ent: 1.26 });
  P(c, fonte, MI, yf, CW, { f: MONO, t: 1.5, ent: 1.2 }); rodape(pg, g.p3, 97.4, 1.4);
}

function p4(ed, pg) {
  const c = pg.ctx, g = ed.g; cab(pg, 4, 'REFRÃO');
  const ls = linhasV(ed.p4.destaque).map((l) => l.toUpperCase()); const a = empilhaTit(c, tit, ls, 24.6, { tmax: 13 }, 2.0);
  const yt = a.yb + 4.0, ht = 17; tela(pg, g.p4, MI + 1.1, yt, CW - 2.2, ht, { foco: [0.5, 0.5], ganho: 0.74 });
  const top = yt + ht + 4.4, bot = 92.4, wt = CW - 4.6; let ids = ed.p4.v.slice(), t = 3.1; const of = (tt) => ({ f: NAR, w: 600, t: tt, ent: 1.28 });
  const alt = (tt) => ids.reduce((u, id) => u + altP(c, textoV(id), wt, of(tt)) + 1.4, 0);
  for (;;) { while (t > 2.3 && top + alt(t) > bot) t -= 0.1; if (top + alt(t) <= bot || ids.length <= 2) break; ids.pop(); t = 3.1; }
  let yy = top; ids.forEach((id, i) => { numero(c, MI, yy - 0.2, i + 1, 2.5); yy = P(c, textoV(id), MI + 4.6, yy + 2.2, wt, of(t)) + 1.0; });
  rodape(pg, g.p4);
}

function p5(ed, pg) {
  const c = pg.ctx, g = ed.g; cab(pg, 5, 'SAMPLES');
  const ws = 20.4; tela(pg, g.p5, W - MI - 1.1 - ws, 24.8, ws, ws, { foco: [0.5, 0.5] });
  const wl = CW - ws - 4.6, ls = ['BUSQUE AS', 'REFERÊNCIAS'], oo = { f: BIG, w: 900 }, t = Math.min(9, ...ls.map((s) => 10 * wl / larg(c, s, { ...oo, t: 10 }))), cap = capH(c, { ...oo, t });
  ls.forEach((s, i) => T(c, s, MI, 24.8 + cap + i * (cap + 2.2), { ...oo, t }));
  const yl = 24.8 + 2 * cap + 2.2 + 2.0; lin(c, MI, Math.max(yl, 24.8 + ws + 2.4), W - MI, Math.max(yl, 24.8 + ws + 2.4), 0.7);
  const y0 = Math.max(yl, 24.8 + ws + 2.4) + 3.0, fim = 94.2, qs = ed.p5.cit; const of = (tt) => ({ f: NAR, w: 400, t: tt, ent: 1.22 }), tq = 2.75;
  const hq = (a) => altP(c, '“' + REF(a).q + '”', CW - 4.6, of(tq)) + 6.6, nomes = (k) => [...qs.slice(k), ...ed.p5.cred].join(' · ');
  const alt = (k) => qs.slice(0, k).reduce((u, a) => u + hq(a), 0) + (nomes(k) ? altP(c, 'TAMBÉM: ' + nomes(k), CW, { f: MONO, t: 1.5, ent: 1.2 }) + 1.6 : 0);
  let k = qs.length; while (k > 1 && y0 + alt(k) > fim) k--;
  let y = y0; qs.slice(0, k).forEach((a, i) => {
    const r = REF(a); numero(c, MI, y - 0.2, i + 1, 2.5); y = P(c, '“' + r.q + '”', MI + 4.6, y + 2.2, CW - 4.6, of(tq));
    T(c, a, MI + 4.6, y + 0.6, { f: SIL, t: 1.6 }); T(c, fonteRef(r), MI + 4.6, y + 3.2, { f: MONO, t: 1.4 }); y += 6.0;
  });
  if (nomes(k)) P(c, 'TAMBÉM: ' + nomes(k), MI, y + 0.4, CW, { f: MONO, t: 1.5, ent: 1.2 });
  rodape(pg, g.p5, 97.4, 1.4);
}

function grade(c, x, y, w, h, an) {      // 3 linhas × 16 passos: grave / médio / agudo, quadrado proporcional à intensidade medida
  const cw = w / 16, rh = h / 3;
  [an.grave, an.medio, an.agudo].forEach((row, j) => row.forEach((v, i) => { const s = Math.max(0.28, (v / 9) * Math.min(cw, rh) * 0.92), cx = x + (i + 0.5) * cw, cy = y + (j + 0.5) * rh; ret(c, cx - s / 2, cy - s / 2, s, s, { f: '#000' }); }));
}
function p6(ed, pg) {
  const c = pg.ctx, g = ed.g; cab(pg, 6, 'FAIXAS');
  // disco redondo, não quadrado: um quadradinho de pixels a 9,8 mm parece QR e alguém tentaria ler; o contorno circular desfaz a confusão
  const ws = 9.8, xs = W - MI - 1.1 - ws, ys = 24.8;
  gravura(pg, g.p6, xs, ys, ws, ws, { ...TELA, pix: 0.7, foco: [0.5, 0.5], inv: true, mask: 'circ' });
  circ(c, xs + ws / 2, ys + ws / 2, ws / 2, { s: '#000', lw: 0.35 }); circ(c, xs + ws / 2, ys + ws / 2, ws / 2 + 1.1, { s: '#000', lw: 0.6 });
  const wl = CW - ws - 5, a = tit(c, 'LISTA DE', 24.6, { tmax: 6.0, w_: wl }), b = tit(c, 'FAIXAS', a.yb + 1.5, { tmax: 6.0, w_: wl });
  const y0 = Math.max(b.yb, 24.8 + ws) + 3.2; lin(c, MI, y0 - 1.8, W - MI, y0 - 1.8, 0.7);
  if (TEM_TEMPO) { canais6(pg, MONO, MI, CW, listaTempo(c, ST6, MONO, MI, CW, y0, LEGENDA_LISTA)); rodape(pg, g.p6, 98.0, 1.35); return; }
  const nF = FAIXAS.length, pit = 5.4 * Math.min(1, 6 / nF), gx = MI + 25.4, oi = { f: MONO, t: 1.5 }, aDireita = pit < 5 && FAIXAS.some((f) => f.info), wi = aDireita ? Math.min(24, Math.max(...FAIXAS.map((f) => larg(c, (f.info || '').toUpperCase(), oi)))) + 1.4 : 0, gw = W - MI - gx - wi;
  FAIXAS.forEach((f, i) => {
    const y = y0 + i * pit; numero(c, MI, y, f.n, 2.5); const an = f.audio && AUDIO[f.audio] ? AUDIO[f.audio].passos : null;
    const nm = f.t.toUpperCase(), t = Math.min(3.1, 10 * 20.6 / larg(c, nm, { f: BIG, w: 800, t: 10 })); T(c, nm, MI + 3.6, y + 2.2, { f: BIG, w: 800, t: Math.max(2.1, t * pit / 5.4) });
    if (pit >= 5) T(c, f.bpm ? f.bpm + ' BPM' : f.tipo === 'instrumental' ? 'INSTRUMENTAL' : (f.info || '').toUpperCase(), MI + 3.6, y + 4.35, { f: MONO, t: 1.5 });
    if (aDireita && f.info) { const inf = f.info.toUpperCase(); T(c, inf, W - MI, y + 2.2, { ...oi, t: Math.min(1.5, 1.5 * (wi - 1.4) / larg(c, inf, oi)), a: 'r' }); }
    if (an) grade(c, gx, y - 0.1, gw, 4.2 * pit / 5.4, an); else if (OBRA_ID !== 'utm') passosTitulo(c, gx, y - 0.1, gw, 2.6, f.t); else for (let k = 0; k < 16; k++) ret(c, gx + (k + 0.5) * gw / 16 - 0.2, y + 2.0, 0.4, 0.4, { f: '#000' });
    if (i < nF - 1) lin(c, MI, y + pit - 0.6, W - MI, y + pit - 0.6, 0.1, [0.4, 0.8]);
  });
  const yc = y0 + 6 * 5.4 - 0.2; P(c, FAIXAS.some((f) => f.bpm) ? 'Grade de 16 passos: graves, médios e agudos (medido no áudio, aproximado).' : LEGENDA_LISTA, MI, yc + 1.8, CW, { f: MONO, t: 1.3, ent: 1.2 });
  const yq = yc + 4.0, q = 15.4, gq = (CW - 3 * q) / 2;
  CANAIS.forEach((cn, i) => { const x = MI + i * (q + gq); qr(pg, cn.url, x, yq, q, { qz: 1.3 }); T(c, cn.verbo + ' · ' + cn.nome, x + q / 2, yq + q + 3.5, { f: MONO, t: 1.5, a: 'c' }); });
  rodape(pg, g.p6, 98.0, 1.35);
}

function p7(ed, pg) {
  const c = pg.ctx; cab(pg, 7, 'PADS');
  const a = tit(c, 'OITO PADS + ENTRADA', 24.6, { tmax: 6.2 }); lin(c, MI, a.yb + 1.7, W - MI, a.yb + 1.7, 0.7);
  const qs = qrsJogos(ed.versao), q = 16.2, gx = (CW - 3 * q) / 2, y0 = a.yb + 4.2, dy = 22.1;
  const rot = qs.map((j, i) => (i < 8 ? j.nome : 'Entrada')), tl = Math.min(1.95, ...rot.map((s) => 10 * (q - 2.0) / larg(c, s, { f: NAR, w: 600, t: 10 })));
  qs.forEach((j, i) => {
    const x = MI + (i % 3) * (q + gx), y = y0 + Math.floor(i / 3) * dy; qr(pg, j.url, x, y, q, { qz: 1.5 }); if (i === 8) marcaEntrada(c, x, y, q, 1.7);
    numero(c, x, y + q + 1.9, i < 8 ? i + 1 : '·', 2.0); T(c, rot[i], x + 2.8, y + q + 3.55, { f: NAR, w: 600, t: tl });
  });
}

function p8(ed, pg) {
  const c = pg.ctx, g = ed.g, p = ed.p8; cab(pg, 8, 'SESSÃO');
  const a = tit(c, 'SESSÃO ABERTA', 22.6, { tmax: 5.8 }); lin(c, MI, a.yb + 1.4, W - MI, a.yb + 1.4, 0.7);
  T(c, PIX.banner, MI, a.yb + 4.3, { f: SIL, t: 1.45 }); T(c, PIX.arroba, W - MI, a.yb + 4.3, { f: MONO, t: 1.9, a: 'r' });
  // FAÇA SEU CARTAZ: a gravura vira a tela da máquina, ao lado do QR
  const yk = a.yb + 6.2, hk = 23.6;
  blocoCartaz(pg, { tit: { f: BIG, w: 900, caps: true, tmax: 5.6 }, corpo: { f: NAR, w: 600 }, mono: MONO, cap: { f: MONO, w: 400 }, pad: 1.5, lado: 14.8, qz: 1.2, imgW: 11.4, minTexto: 19, legenda: credito(g.p8),
    quadro: (c_, x_, y_, w_, h_) => rrect(c_, x_, y_, w_, h_, 1.2, { s: '#000', lw: 0.45 }),
    imagem: (x_, y_, w_, h_) => tela(pg, g.p8, x_ + 1.1, y_ + 1.1, w_ - 2.2, h_ - 2.2, { foco: [0.5, 0.45] }) }, ed, MI, yk, CW, hk);
  const yr = yk + hk + 1.8, ns = [1, 4, 16], pit = 6.6;
  [1, 2, 5].forEach((v, i) => {
    const yy = yr + i * pit; T(c, 'R$ ' + v, MI, yy + 4.8, { f: BIG, w: 900, t: 6.0 }); T(c, p.pix[i], W - MI, yy + 2.1, { f: NAR, w: 600, t: 2.6, a: 'r' });
    passos(c, MI + 17.0, yy + 2.9, CW - 17.0, 2.2, Array.from({ length: 16 }, (_, k) => k < ns[i]), -1); if (i < 2) lin(c, MI, yy + pit - 0.6, W - MI, yy + pit - 0.6, 0.1, [0.4, 0.8]);
  });
  const yc = yr + 3 * pit + 0.4, hc = 14.8; ret(c, MI, yc, CW, hc, { f: '#000' });
  T(c, 'CHAVE PIX · ' + PIX.tipo, CX, yc + 3.2, { f: SIL, t: 1.4, a: 'c', c: '#fff' }); T(c, PIX.chave, CX, yc + 8.2, { f: BIG, w: 900, t: 5.2, a: 'c', c: '#fff' });
  P(c, SEM_PRESSAO(p.fim), MI + 1.5, yc + 11.0, CW - 3, { f: NAR, w: 700, t: 1.9, a: 'c', eq: true, ent: 1.2, c: '#fff' });
}

function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v;
  rrect(c, 7, 7, 283, 196, 5, { s: '#000', lw: 1.0 }); rrect(c, 9, 9, 279, 192, 3.6, { s: '#000', lw: 0.25 }); [[12.1, 12.1], [284.9, 12.1], [12.1, 197.9], [284.9, 197.9]].forEach(([x, y]) => parafuso(c, x, y, 1.6));
  const o = { f: BIG, w: 900 }, tw = 205, t = 10 * tw / larg(c, POSTER.titulo, { ...o, t: 10 }), cap = capH(c, { ...o, t }); T(c, POSTER.titulo, 19, 17 + cap, { ...o, t });
  const tv = Math.min(4.6, 10 * tw / larg(c, POSTER.vida, { f: SIL, t: 10 })); T(c, POSTER.vida, 19.5, 17 + cap + 4.2 + tv, { f: SIL, t: tv });
  // placa do carimbo
  const px = 232, py = 16, pw = 50, ph = 38; rrect(c, px, py, pw, ph, 2.4, { s: '#000', lw: 0.8 }); rrect(c, px + 1.4, py + 1.4, pw - 2.8, ph - 2.8, 1.4, { s: '#000', lw: 0.2 }); [[px + 4, py + 4], [px + pw - 4, py + 4], [px + 4, py + ph - 4], [px + pw - 4, py + ph - 4]].forEach(([x, y]) => parafuso(c, x, y, 1.2));
  const wi = pw - 14; let u = Math.min(12, 10 * wi / larg(c, T1, { ...o, t: 10 })), ou = { ...o, t: u, a: 'c' }, uc = capH(c, ou), vp = vao(c, { s: T1, o: ou }, { s: T2, o: ou }, 2.2); while (vp > 2.2 && u > 6 && 2 * uc + vp > 19.4) { u -= 0.2; ou = { ...o, t: u, a: 'c' }; uc = capH(c, ou); vp = vao(c, { s: T1, o: ou }, { s: T2, o: ou }, 2.2); } T(c, T1, px + pw / 2, py + 9 + uc - (vp - 2.2) / 2, ou); T(c, T2, px + pw / 2, py + 9 + uc * 2 + 2.2 + (vp - 2.2) / 2, ou);
  T(c, COLETIVO.toUpperCase() + ' · ' + ANO_R, px + pw / 2, py + ph - 5.6, { f: SIL, t: 1.9, a: 'c' });
  // tela e pads
  const sx = 14.5, sy = 64, sw = 140, sh = 86; tela(pg, id, sx, sy, sw, sh, { pix: 0.6, ganho: 0.95, foco: [0.5, 0.5], inv: true }); P(c, credito(id), sx, sy + sh + 4.6, sw, { f: MONO, t: 2.0 });
  const pw2 = 57.75, ph2 = 41.4, g2 = 5, x0 = 163, y0 = 64;
  POSTER.ordem.forEach((fr, i) => {
    const x = x0 + (i % 2) * (pw2 + g2), y = y0 + Math.floor(i / 2) * (ph2 + g2);
    rrect(c, x, y, pw2, ph2, 3, { s: '#000', lw: 0.9 }); rrect(c, x + 1.6, y + 1.6, pw2 - 3.2, ph2 - 3.2, 1.8, { s: '#000', lw: 0.2 });
    ret(c, x + 4, y + 4, 7.4, 7.4, { f: '#000' }); T(c, String(i + 1), x + 4 + 3.7, y + 4 + 3.7 + capH(c, { f: SIL, t: 4.6 }) / 2, { f: SIL, t: 4.6, a: 'c', c: '#fff' }); circ(c, x + pw2 - 7, y + 7.7, 2.0, i % 2 === 0 ? { f: '#000' } : { s: '#000', lw: 0.4 });
    const wi2 = pw2 - 12; let tf = 11.5, ls; for (; tf > 5; tf -= 0.3) { ls = quebra(c, fr, wi2, { f: BIG, w: 900, t: tf }); if (ls.length * tf * 0.98 <= ph2 - 22) break; }
    const cp = capH(c, { f: BIG, w: 900, t: tf }); let yt = y + 15.6 + cp; ls.forEach((l) => { T(c, l, x + 6, yt, { f: BIG, w: 900, t: tf }); yt += cp + 2.0; });
  });
  // batida medida
  const bx = 14.5, by = 158, bw = 175.5, bh = 41; rrect(c, bx, by, bw, bh, 2.4, { s: '#000', lw: 0.8 }); rrect(c, bx + 1.4, by + 1.4, bw - 2.8, bh - 2.8, 1.4, { s: '#000', lw: 0.2 });
  if (OBRA_ID === 'utm') {
    T(c, 'A BATIDA DE UNDERGROUND TIPO MAGMA', bx + 5, by + 8.2, { f: SIL, t: 3.0 }); T(c, 'MEDIDA NO ÁUDIO · APROXIMADA · 16 PASSOS · BPM ≈ 120', bx + bw - 5, by + 8.2, { f: MONO, t: 2.4, a: 'r' });
    ['GRAVE', 'MÉDIO', 'AGUDO'].forEach((s, j) => T(c, s, bx + 5, by + 15.6 + (j + 0.5) * 7.4 + 0.9, { f: SIL, t: 2.0 }));
    grade(c, bx + 24, by + 13.6, bw - 24 - 6, 22.2, UTM);
  } else {   // nas outras obras a grade é a métrica das quatro frases dos pads: uma vogal por passo, a tônica maior
    const nP = Math.min(16, Math.max(8, 4 * Math.ceil(Math.max(...POSTER.ordem.map((fr) => vogais(fr).length)) / 4))), tb = BEATS ? 'BEATS: ' + BEATS.toUpperCase() : `AS FRASES EM ${nP} PASSOS`, leg = 'CADA QUADRADO, UMA VOGAL · O GRANDE, A TÔNICA', ob = { f: SIL, t: 3.0 }, om = { f: MONO, t: 2.3 };
    T(c, tb, bx + 5, by + 8.2, { ...ob, t: Math.min(3.0, 3.0 * (bw - 16 - larg(c, leg, om)) / larg(c, tb, ob)) }); T(c, leg, bx + bw - 5, by + 8.2, { ...om, a: 'r' });
    POSTER.ordem.forEach((fr, j) => { const yy = by + 11.6 + j * 6.5; numero(c, bx + 5, yy + 1.4, j + 1, 3.6); passosTitulo(c, bx + 12, yy, bw - 12 - 6, 6.4, fr, nP); if (j < 3) lin(c, bx + 12, yy + 6.45, bx + bw - 6, yy + 6.45, 0.12, [0.5, 1.0]); });
  }
  // versos e knobs
  const vx = 196, vy = 158, vw = 86.5, vh = 41; rrect(c, vx, vy, vw, vh, 2.4, { s: '#000', lw: 0.8 }); rrect(c, vx + 1.4, vy + 1.4, vw - 2.8, vh - 2.8, 1.4, { s: '#000', lw: 0.2 });
  let ty = vy + 9.4; vs.forEach((v, i) => { numero(c, vx + 5, ty - 2.6, i + 1, 3.0); ty = P(c, textoV(v), vx + 10.4, ty, vw - 16, { f: NAR, w: 600, t: 3.9, ent: 1.22 }) + 1.8; });
  [0.3, 0.6, 0.85].forEach((v, i) => { const kx = vx + vw - 12 - (2 - i) * 11.6 - 0.0; if (ty < vy + vh - 10) knob(c, kx, vy + vh - 8.2, 2.8, v); });
  return pg;
}

export default {
  id: 'sequenciador', nome: 'Sequenciador',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, p2], [3, p3], [4, p4], [5, p5], [6, p6], [7, p7], [8, p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
