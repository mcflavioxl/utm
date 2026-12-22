// V30 · TAWANTINSUYU SONORO — geometria andina em traço: friso escalonado, cruz escalonada (chakana), janelas em trapézio como nichos de pedra, nós de quipu para o andamento.
// Só formas geométricas e palavras de uso corrente (pacha, inti, ayllu, quipu, chasqui, ayni, tawantinsuyu); nenhum desenho de pessoas ou de peças sagradas.
// O pôster é o muro de pedra aparelhada com a porta trapezoidal; as frases do EP ficam em placas de pedra.
import { DUR, MAIOR, INI, TEM_TEMPO, mmss } from './tempo.js';
import { LETRA } from '../dados/letra.js';
import { pagina, T, P, larg, capH, ret, lin, circ, poli, gravura, credito, PAG, vao, quebra } from '../motor/base.js';
import { paginas } from './kit.js';
import { textoV } from '../dados/conteudo.js';
import { PIX, COLETIVO, LUGAR, POSTER, FAIXAS, TITULO, T1, T2, FORMATO } from '../dados/fixos.js';
import { rng } from '../motor/semente.js';

const SK = 'Silkscreen', NAR = 'Archivo Narrow', W = PAG.W, H = PAG.H, MI = 8.8, CW = W - 2 * MI;
const TEC = { trat: 'linhas', lpi: 46, ang: 90, ganho: 1.0 };
const trapMask = (k = 0.12) => (ctx, w, h) => { ctx.beginPath(); ctx.moveTo(w * k, 0); ctx.lineTo(w * (1 - k), 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); };
const chakMask = (ctx, w, h) => { const u = Math.min(w, h) / 6, cx = w / 2, cy = h / 2; ctx.beginPath(); ctx.rect(cx - u, cy - 3 * u, 2 * u, 6 * u); ctx.rect(cx - 3 * u, cy - u, 6 * u, 2 * u); ctx.rect(cx - 2 * u, cy - 2 * u, 4 * u, 4 * u); };

function escalonado(c, x, y, w, h, u = 4.2, cor = '#000') {                        // friso de pirâmides em três degraus
  const n = Math.max(1, Math.round(w / u)), uu = w / n; c.save(); c.fillStyle = cor; for (let i = 0; i < n; i++) { const x0 = x + i * uu; c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x0, y + h * 2 / 3); c.lineTo(x0 + uu / 6, y + h * 2 / 3); c.lineTo(x0 + uu / 6, y + h / 3); c.lineTo(x0 + uu / 3, y + h / 3); c.lineTo(x0 + uu / 3, y); c.lineTo(x0 + uu * 2 / 3, y); c.lineTo(x0 + uu * 2 / 3, y + h / 3); c.lineTo(x0 + uu * 5 / 6, y + h / 3); c.lineTo(x0 + uu * 5 / 6, y + h * 2 / 3); c.lineTo(x0 + uu, y + h * 2 / 3); c.lineTo(x0 + uu, y + h); c.closePath(); c.fill(); } c.restore(); lin(c, x, y + h, x + w, y + h, 0.3, null, cor);
}
function greca(c, x1, x2, y, s = 1.1, lw = 0.22) {                                // linha em degraus (greca escalonada)
  c.beginPath(); c.moveTo(x1, y); let x = x1, up = true; while (x < x2 - s) { c.lineTo(x, y + (up ? -s : 0)); c.lineTo(x + s, y + (up ? -s : 0)); c.lineTo(x + s, y + (up ? 0 : -s)); x += s; up = !up; if (x + s > x2) break; } c.lineTo(x2, y); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke();
}
function chakana(c, cx, cy, s, cheio = true, lw = 0.3) {                          // cruz escalonada com furo central
  const u = s / 6; c.save(); c.beginPath(); c.rect(cx - u, cy - 3 * u, 2 * u, 6 * u); c.rect(cx - 3 * u, cy - u, 6 * u, 2 * u); c.rect(cx - 2 * u, cy - 2 * u, 4 * u, 4 * u);
  if (cheio) { c.fillStyle = '#000'; c.fill(); circ(c, cx, cy, u * 0.8, { f: '#fff' }); } else { c.fillStyle = '#fff'; c.fill(); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); circ(c, cx, cy, u * 0.7, { s: '#000', lw }); } c.restore();
}
function nos(c, x, y, n, sp, lw = 0.2) {                                         // cordão de quipu com n nós
  lin(c, x, y, x + n * sp + sp * 0.6, y, lw); for (let i = 0; i < n; i++) { circ(c, x + sp * 0.5 + i * sp, y, 0.44, { f: '#000' }); lin(c, x + sp * 0.5 + i * sp, y, x + sp * 0.5 + i * sp, y + 1.2 + (i % 3) * 0.3, lw * 0.7); }
}
function pedra(c, x0, y0, x1, y1, r, fill = '#fff', lw = 0.32) {                  // pedra aparelhada: quadrilátero irregular de quinas arredondadas
  const j = () => (r() - 0.5) * 0.9, p = [[x0 + j(), y0 + j()], [x1 + j(), y0 + j()], [x1 + j(), y1 + j()], [x0 + j(), y1 + j()]]; c.save(); c.lineJoin = 'round'; c.beginPath(); p.forEach(([a, b], i) => { const [a2, b2] = p[(i + 1) % 4], [a0, b0] = p[(i + 3) % 4]; const sx = a + (a0 - a) * 0.12, sy = b + (b0 - b) * 0.12, ex = a + (a2 - a) * 0.12, ey = b + (b2 - b) * 0.12; i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); c.quadraticCurveTo(a, b, ex, ey); }); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); c.restore();
}
const quina = (c, x, y, w, h, k = 1.2, o = {}) => { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w - k, y); c.lineTo(x + w - k, y + k); c.lineTo(x + w, y + k); c.lineTo(x + w, y + h - k); c.lineTo(x + w - k, y + h - k); c.lineTo(x + w - k, y + h); c.lineTo(x + k, y + h); c.lineTo(x + k, y + h - k); c.lineTo(x, y + h - k); c.lineTo(x, y + k); c.lineTo(x + k, y + k); c.closePath(); if (o.f) { c.fillStyle = o.f; c.fill(); } if (o.s) { c.lineWidth = o.lw || 0.4; c.strokeStyle = o.s; c.stroke(); } };

const S = {
  MI, bot: 93.6, indNum: 5.0, wRef: 20.0, titF: { f: SK, w: 700 }, cx: (s) => s.toUpperCase(), hImg: { p2: 15, p3: 13, p4: 15 }, nameT6: 2.9, gx6: 32.0, titLista: { f: NAR, w: 700 },
  fonts: { corpo: NAR, corpoW: 600, mono: NAR, sel: NAR, selW: 700, entre: 1.3 },
  nomes: { p2: 'TAWANTINSUYU|versos', p2t: 'PRIMEIRAS RIMAS', p3: 'PACHA|nota', p4: 'INTI|destaque', p5: 'AYLLU|referências', p6: 'QUIPU|faixas', p6t: ['LISTA DE', 'FAIXAS'], p7: 'CHASQUI|jogos', p7t: 'OITO JOGOS + ENTRADA', p8: 'AYNI|pix', p8t: 'PASSE ADIANTE' },
  cab(pg, n, nome) {
    const c = pg.ctx, [q, pt] = nome.split('|'); escalonado(c, MI, 6.4, CW, 2.8, 4.4); chakana(c, MI + 4.2, 15.0, 7.2, true); const t = Math.min(4.2, (CW - 24) / larg(c, q, { f: SK, w: 700, t: 1 })); T(c, q, MI + 10.4, 14.2, { f: SK, w: 700, t }); T(c, n + ' · ' + pt, MI + 10.4, 18.4, { f: NAR, w: 700, t: 1.8, sp: 0.16 });
    poli(c, [[W - MI - 9.4, 10.6], [W - MI - 0.4, 10.6], [W - MI, 18.6], [W - MI - 9.8, 18.6]], { f: '#000' }); T(c, n + '/8', W - MI - 4.9, 16.4, { f: SK, w: 700, t: 2.6, a: 'c', c: '#fff' }); greca(c, MI, W - MI, 21.6, 1.1); return 24.0;
  },
  tit(c, s, ytop, o = {}) {
    const oo = { f: SK, w: 700 }, ww = o.w_ || CW, t = Math.min(o.tmax || 10, 10 * ww / larg(c, s, { ...oo, t: 10 })), cap = capH(c, { ...oo, t });
    T(c, s, MI, ytop + cap, { ...oo, t }); return { t, cap, yb: ytop + cap, s: s, o: { ...oo, t } };
  },
  regua(c, y) { greca(c, MI, W - MI, y + 0.2, 0.9, 0.2); },
  num(c, x, y, n, s = 2.5) { poli(c, [[x + s * 0.14, y], [x + s * 0.86, y], [x + s, y + s], [x, y + s]], { f: '#000' }); T(c, String(n), x + s / 2, y + s / 2 + capH(c, { f: SK, w: 700, t: s * 0.62 }) / 2, { f: SK, w: 700, t: s * 0.62, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) {
    const c = pg.ctx; if (o.disco) { gravura(pg, id, x, y, w, h, { ...TEC, foco: [0.5, 0.5], mask: 'circ' }); circ(c, x + w / 2, y + h / 2, w / 2, { s: '#000', lw: 0.6 }); for (let k = 0; k < 16; k++) { const a = Math.PI * 2 * k / 16, r0 = w / 2 + 0.5, r1 = w / 2 + 1.7; poli(c, [[x + w / 2 + r0 * Math.cos(a - 0.1), y + h / 2 + r0 * Math.sin(a - 0.1)], [x + w / 2 + r1 * Math.cos(a), y + h / 2 + r1 * Math.sin(a)], [x + w / 2 + r0 * Math.cos(a + 0.1), y + h / 2 + r0 * Math.sin(a + 0.1)]], { f: '#000' }); } return; }
    const k = w > 24 ? 0.1 : 0.14; gravura(pg, id, x, y, w, h, { ...TEC, ...o, mask: trapMask(k) }); poli(c, [[x + w * k, y], [x + w * (1 - k), y], [x + w, y + h], [x, y + h]], { s: '#000', lw: 0.7 }); poli(c, [[x + w * k + 0.9, y + 0.9], [x + w * (1 - k) - 0.9, y + 0.9], [x + w - 1.6, y + h - 0.9], [x + 1.6, y + h - 0.9]], { s: '#000', lw: 0.14 });
  },
  padCartaz: 2.7, ladoCartaz: 14.2,   // o canto em degrau da moldura come a ponta do crédito
  quadro(c, x, y, w, h) { quina(c, x, y, w, h, 1.5, { f: '#fff', s: '#000', lw: 0.55 }); quina(c, x + 1.0, y + 1.0, w - 2, h - 2, 1.0, { s: '#000', lw: 0.14 }); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) { const xx = x + i * cw + 0.15, k = cw * 0.14, ww = cw - 0.3; poli(c, [[xx + k, y], [xx + ww - k, y], [xx + ww, y + h], [xx, y + h]], i < n ? { f: '#000' } : { f: '#fff', s: '#000', lw: 0.18 }); } },
  chave(c, x, y, w, h, fim) {
    ret(c, x, y, w, h, { f: '#000' }); escalonado(c, x + 1.0, y + 0.9, w - 2.0, 2.4, 3.6, '#fff'); T(c, 'AYNI · CHAVE PIX · CELULAR', x + w / 2, y + 6.6, { f: SK, w: 700, t: 1.45, a: 'c', c: '#fff' });
    T(c, PIX.chave, x + w / 2, y + 10.9, { f: SK, w: 700, t: 3.2, a: 'c', c: '#fff' }); P(c, fim, x + 1.8, y + 12.8, w - 3.6, { f: NAR, w: 600, t: 1.3, a: 'c', eq: true, ent: 1.1, c: '#fff' }); void h;
  },
  rodape(pg, id) { const c = pg.ctx, s = credito(id), t = Math.min(1.4, CW / larg(c, s, { f: NAR, w: 600, t: 1 })); greca(c, MI, W - MI, 96.2, 0.9, 0.2); T(c, s, W / 2, 99.0, { f: NAR, w: 600, t, a: 'c' }); },
  tempo6(c, x, y, w, h, f, i) { if (!DUR[i]) { lin(c, x, y + h * 0.35, x + w * 0.5, y + h * 0.35, 0.2, [0.6, 0.6]); return; } const n = Math.round(DUR[i] / 15); nos(c, x + 0.2, y + h * 0.35, n, Math.min(1.3, (w - 1) / n), 0.2); },
  legTempo: 'quipu do disco: cada nó, 15 segundos de faixa',
  faixa(c, x, y, w, h, f, i) { if (!f.bpm) return; const n = Math.round(f.bpm / 10), sp = Math.min(1.25, (w - 1) / n); nos(c, x + 0.2, y + h * 0.35, n, sp, 0.2); if (f.bpm === 99) T(c, '1 nó = 10 bpm', x + w, y + h * 0.4 + 2.4, { f: NAR, w: 600, t: 1.1, a: 'r' }); void i; },
};
const K = paginas(S);

function capa(ed, pg) {
  const c = pg.ctx, g = ed.g; ret(c, 6.4, 6.4, W - 12.8, H - 12.8, { s: '#000', lw: 0.7 }); escalonado(c, 8, 8, W - 16, 3.2, 4.4); escalonado(c, 8, H - 8 - 3.2, W - 16, 3.2, 4.4); c.save(); c.translate(0, H); c.scale(1, -1); c.restore();
  T(c, 'TAWANTINSUYU SONORO', W / 2, 17.4, { f: SK, w: 700, t: 2.5, a: 'c' }); const o = { f: SK, w: 700 }, t = Math.min(10 * (CW - 1) / larg(c, T1, { ...o, t: 10 }), 8), cap = capH(c, { ...o, t });
  T(c, T1, W / 2, 21.4 + cap, { ...o, t, a: 'c' }); T(c, T2, W / 2, 21.4 + 2 * cap + vao(c, { s: T1, o: { ...o, t, a: 'c' } }, { s: T2, o: { ...o, t, a: 'c' } }, 2.6), { ...o, t, a: 'c' });
  const sz = 40, cx = W / 2, cy = 21.4 + 2 * cap + 8 + sz / 2; gravura(pg, g.capa, cx - sz / 2, cy - sz / 2, sz, sz, { ...TEC, lpi: 40, mask: chakMask, foco: [0.5, 0.5] }); const u = sz / 6;
  c.save(); c.beginPath(); c.rect(cx - u, cy - 3 * u, 2 * u, 6 * u); c.rect(cx - 3 * u, cy - u, 6 * u, 2 * u); c.rect(cx - 2 * u, cy - 2 * u, 4 * u, 4 * u); c.lineWidth = 0.8; c.strokeStyle = '#000'; c.stroke(); c.restore(); circ(c, cx, cy, u * 0.8, { f: '#fff', s: '#000', lw: 0.6 }); circ(c, cx, cy, u * 0.34, { f: '#000' });
  T(c, FORMATO, MI, 86.2, { f: SK, w: 700, t: 2.7 }); T(c, COLETIVO.toUpperCase(), W - MI, 86.2, { f: NAR, w: 700, t: 1.6, a: 'r', sp: 0.12 }); greca(c, MI, W - MI, 89.2, 1.0, 0.2); const cr = credito(g.capa); T(c, cr, W / 2, 92.4, { f: NAR, w: 600, t: Math.min(1.25, (CW - 2) / larg(c, cr, { f: NAR, w: 600, t: 1 })), a: 'c' }); void LUGAR;
}

// quipu das obras sem andamento informado: os nós contam o tempo da faixa (minutagem do disco) ou, sem ela, as linhas da letra
function quipu(c) {
  const n = FAIXAS.length, passo = 253 / n, larg_ = passo - 4, conta = (f, i) => (TEM_TEMPO ? (DUR[i] ? Math.round(DUR[i] / 15) : 0) : Math.round((LETRA[f.v] || []).length / 4)), mais = Math.max(1, ...FAIXAS.map(conta)), sp = Math.min(3.4, larg_ / mais);
  T(c, 'QUIPU DAS FAIXAS · 1 NÓ = ' + (TEM_TEMPO ? '15 SEGUNDOS' : '4 LINHAS DE LETRA'), 24, 182, { f: SK, w: 700, t: 1.9 }); lin(c, 24, 183.4, 277, 183.4, 0.2);
  FAIXAS.forEach((f, i) => {
    const x = 24 + i * passo, k = conta(f, i), s = f.r + ' · ' + f.t.toUpperCase() + (TEM_TEMPO ? ' · ' + (DUR[i] ? mmss(DUR[i]) : 'FIM') : ''), o = { f: NAR, w: 700, t: 2.1 }; T(c, s, x, 187.0, { ...o, t: Math.min(2.1, 2.1 * larg_ / larg(c, s, o)) });
    if (!k) { lin(c, x, 190.0, x + larg_ * 0.6, 190.0, 0.3, [0.8, 0.8]); return; }
    lin(c, x, 190.0, x + k * sp + 0.6, 190.0, 0.3); for (let q = 0; q < k; q++) { const kx = x + sp / 2 + q * sp; lin(c, kx, 190.0, kx, 192.4 + (q % 3) * 0.8, 0.2); circ(c, kx, 190.0, Math.min(0.8, sp * 0.36), { f: '#000' }); }
  });
}
function encaixa(c, tx, x, y, w, h, o, t) {                                  // texto na pedra: o maior corpo que cabe, no meio da altura
  const n = (tt) => quebra(c, tx, w, { ...o, t: tt }).length, alto = (tt) => capH(c, { ...o, t: tt }) + (n(tt) - 1) * o.ent * tt + 0.25 * tt; while (t > 2.6 && alto(t) > h) t -= 0.1;
  P(c, tx, x, y + (h - alto(t)) / 2 + capH(c, { ...o, t }), w, { ...o, t });
}
function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, id = ed.g.poster, vs = ed.poster.v, r = rng(ed.semente + 5), o = { f: SK, w: 700 };
  ret(c, 12, 12, 273, 186, { s: '#000', lw: 0.9 }); escalonado(c, 14, 14, 269, 5.0, 6.0); T(c, TITULO, 148.5, 36, { ...o, t: Math.min(10 * 250 / larg(c, TITULO, { ...o, t: 10 }), 13), a: 'c' }); T(c, 'TAWANTINSUYU SONORO · ' + COLETIVO.toUpperCase() + ' · ' + LUGAR.toUpperCase(), 148.5, 43.4, { f: NAR, w: 700, t: 2.6, a: 'c', sp: 0.2 });
  const y0 = 49, y1 = 176, x0 = 20, x1 = 277; let y = y0, k = 0; while (y < y1) { const h = Math.min(y1 - y, 12.5 + r() * 3.5); let x = x0 + (k % 2 ? -r() * 14 : 0); while (x < x1) { const w = 16 + r() * 26, xe = Math.min(x1, x + w), xs = Math.max(x0, x); if (xe - xs > 4) { pedra(c, xs, y, xe, y + h, r); if (r() < 0.34) { const hx = xs + 2, hy = y + h - 2.2, n = 3 + Math.floor(r() * 4); for (let q = 0; q < n; q++) lin(c, hx + q * 1.3, hy, hx + q * 1.3 + 2.6, hy - 3.4, 0.16); } } x += w; } y += h; k++; }
  const dx = 148.5, tw = 40, bw = 56, dy0 = 52, dy1 = 176; poli(c, [[dx - tw / 2 - 1.6, dy0 - 1.6], [dx + tw / 2 + 1.6, dy0 - 1.6], [dx + bw / 2 + 2.4, dy1], [dx - bw / 2 - 2.4, dy1]], { f: '#fff', s: '#000', lw: 1.1 });
  const ih = dy1 - dy0, f0 = (tw / bw); gravura(pg, id, dx - bw / 2, dy0, bw, ih, { ...TEC, lpi: 38, mask: (ctx, w, h) => { const ins = w * (1 - f0) / 2; ctx.beginPath(); ctx.moveTo(ins, 0); ctx.lineTo(w - ins, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); }, foco: [0.5, 0.5] });
  poli(c, [[dx - tw / 2, dy0], [dx + tw / 2, dy0], [dx + bw / 2, dy1], [dx - bw / 2, dy1]], { s: '#000', lw: 0.7 }); T(c, credito(id), 279.5, FAIXAS.some((f) => f.bpm) ? 187.8 : 179.6, { f: NAR, w: 600, t: 1.7, a: 'r' });
  const placa = (txt, x, yy, w, h, tf) => { quina(c, x, yy, w, h, 1.6, { f: '#fff', s: '#000', lw: 0.6 }); quina(c, x + 1.1, yy + 1.1, w - 2.2, h - 2.2, 1.1, { s: '#000', lw: 0.16 }); encaixa(c, txt, x + 3.2, yy + 2.4, w - 6.4, h - 4.8, { ...o, ent: 1.28 }, tf); };
  POSTER.ordem.forEach((fr, i) => placa(fr, i % 2 ? 203 : 24, i < 2 ? 56 : 90, 70, 26, 5.6));
  vs.forEach((v, i) => { const lado = i === 1; const tx = textoV(v); quina(c, lado ? 203 : 24, i === 2 ? 156 : 126, 70, i === 2 ? 17 : 22, 1.4, { f: '#fff', s: '#000', lw: 0.5 }); encaixa(c, tx, (lado ? 203 : 24) + 3.2, (i === 2 ? 156 : 126) + 1.8, 63.6, (i === 2 ? 17 : 22) - 3.6, { f: NAR, w: 700, ent: 1.12 }, 5.6); });
  chakana(c, 235, 160, 18, false, 0.5);
  if (!FAIXAS.some((f) => f.bpm)) { quipu(c); return pg; }
  T(c, 'QUIPU DAS FAIXAS · 1 NÓ = 10 BPM', 24, 182, { f: SK, w: 700, t: 1.9 }); lin(c, 24, 183.4, 224, 183.4, 0.2);
  FAIXAS.filter((f) => f.bpm).forEach((f, i) => { const x = 24 + i * 50.5, n = Math.round(f.bpm / 10), sp = Math.min(4.2, 46 / n); T(c, f.r + ' · ' + f.t.toUpperCase() + ' · ' + f.bpm + ' BPM', x, 187.2, { f: NAR, w: 700, t: 2.1, sp: 0.1 }); lin(c, x, 190.4, x + n * sp + 1, 190.4, 0.3);
    for (let q = 0; q < n; q++) { const kx = x + 1 + q * sp; lin(c, kx, 190.4, kx, 192.6 + (q % 3) * 0.9, 0.2); circ(c, kx, 190.4, 0.8, { f: '#000' }); } });
  return pg;
}

export default {
  id: 'tawantinsuyu', nome: 'Tawantinsuyu Sonoro',
  desenha(ed, pxmm) {
    ed = { ...ed, _pxmm: pxmm }; const pgs = {};
    [[1, capa], [2, K.p2], [3, K.p3], [4, K.p4], [5, K.p5], [6, K.p6], [7, K.p7], [8, K.p8]].forEach(([n, f]) => { pgs[n] = pagina(pxmm); f(ed, pgs[n]); });
    return { pgs, poster: poster(ed) };
  },
};
