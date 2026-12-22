// Ferramentas de desenho compartilhadas pelas estéticas.
import { T, P, larg, altP, capH, lin, circ, poli, ret, PI, vao } from '../motor/base.js';

// linhas de título uma embaixo da outra: o vão é o de sempre (base), a não ser que cedilha, Q, perna ou acento peçam mais. tit(c, s, y, op) devolve { yb, s, o }
export const RASC = document.createElement('canvas').getContext('2d');   // rascunho: mede sem desenhar
export function empilhaTit(c, tit, ls, y, op, base, teto = 9) {   // teto = quanto o vão pode passar do de sempre (letra de mão aceita perna em cima da linha de baixo)
  const de = (i) => (Array.isArray(op) ? op[i] : op); let a = null;
  ls.forEach((l, i) => { if (i) { const b = tit(RASC, l, 0, de(i)); y = a.yb + (a.o && b.o ? Math.min(vao(c, a, b, base), base + teto) : base); } a = tit(c, l, y, de(i)); });
  return a;
}
// texto em arco. cima=true: letras para fora (topo do círculo); cima=false: legível por baixo (base do círculo)
export function arcoTexto(ctx, s, cx, cy, r, ang0, o = {}) {
  const cima = o.cima !== false, chs = [...s], ws = chs.map((ch) => larg(ctx, ch, o) + (o.sp || 0) * (o.t || 3));
  const tot = ws.reduce((a, b) => a + b, 0) / r; let a = cima ? ang0 - tot / 2 : ang0 + tot / 2;
  chs.forEach((ch, i) => {
    const d = ws[i] / r, am = cima ? a + d / 2 : a - d / 2;
    ctx.save(); ctx.translate(cx + r * Math.cos(am), cy + r * Math.sin(am)); ctx.rotate(cima ? am + PI / 2 : am - PI / 2);
    T(ctx, ch, 0, 0, { ...o, a: 'c', sp: 0 }); ctx.restore(); a += cima ? d : -d;
  });
}
// ângulo (rad) ocupado por um texto num arco de raio r
export function arcoLargura(ctx, s, r, o = {}) { return [...s].reduce((a, ch) => a + larg(ctx, ch, o) + (o.sp || 0) * (o.t || 3), 0) / r; }
// reduz o corpo até o texto caber em `span` radianos
export function arcoAjusta(ctx, s, r, span, o = {}) { let t = o.t || 3; while (t > 1.5 && arcoLargura(ctx, s, r, { ...o, t }) > span) t -= 0.05; return t; }
// reduz o corpo até o parágrafo caber em hmax; devolve o corpo escolhido
export function ajusta(ctx, s, w, hmax, o = {}, tmin = 2.0) {
  let t = o.t || 3;
  while (t > tmin && altP(ctx, s, w, { ...o, t }) > hmax) t -= 0.05;
  return t;
}
// linha de pontos-guia entre x1 e x2 (índices de livro)
export function lider(ctx, x1, x2, y, r = 0.17, passo = 1.1) { for (let x = x1; x < x2; x += passo) circ(ctx, x, y, r, { f: '#000' }); }
// grade de pontos
export function pontilha(ctx, x, y, w, h, passo, r) { for (let j = 0; j * passo <= h; j++) for (let i = 0; i * passo <= w; i++) circ(ctx, x + i * passo, y + j * passo, r, { f: '#000' }); }
// estrela de n pontas
export function estrela(ctx, cx, cy, R, r, n = 4, rot = -PI / 2, o = {}) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, rr = i % 2 ? r : R; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  poli(ctx, pts, { f: '#000', ...o });
}
export function mm(n) { return n; }
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// escolhe quantos itens cabem: devolve a lista cortada
export function cabem(itens, alt, hmax) { const out = []; let y = 0; for (const it of itens) { const h = alt(it); if (y + h > hmax) break; out.push(it); y += h; } return out; }
export { T, P };

// texto grande preenchido por listras horizontais (cobertura ≈ 1 - vazio/passo): menos tinta, mesma presença
export function Tlinhas(pg, str, x, y, o = {}, passo = 1.0, vazio = 0.44, cap = null) {
  const c = pg.ctx, px = pg.pxmm, ch = cap ?? capH(c, o), w = larg(c, str, o), pad = 1.2;
  const x0 = Math.floor((x - pad) * px) / px, y0 = Math.floor((y - ch - pad - 3) * px) / px;
  const Wm = Math.ceil((w + 2 * pad + (x - pad - x0)) * px) / px, Hm = Math.ceil((ch + 2 * pad + 3 + 1) * px) / px;
  const off = document.createElement('canvas'); off.width = Math.ceil(Wm * px); off.height = Math.ceil(Hm * px);
  const g = off.getContext('2d'); g.setTransform(px, 0, 0, px, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, Wm, Hm);
  T(g, str, x - x0, y - y0, { ...o, c: '#000' });
  g.fillStyle = '#fff'; const ya = Math.ceil(y0 / passo) * passo;
  for (let yy = ya; yy < y0 + Hm; yy += passo) g.fillRect(0, yy - y0, Wm, vazio);
  c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(off, x0, y0, Wm, Hm); c.restore();
}

// a nona célula (ENTRADA = o hub, que abre todos os jogos) não é um jogo: ganha uma moldura de PORTA — dupla, pesada e aberta embaixo, onde o rótulo faz de soleira —
// para não ser contada como o nono jogo. (x, y) = canto do QR, q = lado do QR, f = recuo lateral e do alto (a base fica sem fio para não invadir rótulo nem a zona branca do QR).
export function marcaEntrada(c, x, y, q, f = 2.1) {
  const x0 = x - f, x1 = x + q + f, y0 = y - f, y1 = y + q + f, g = 0.95;
  for (const [k, lw] of [[0, 0.75], [g, 0.16]]) { c.save(); c.strokeStyle = '#000'; c.lineWidth = lw; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(x0 + 0.6, y0 + k); c.lineTo(x1 - k, y0 + k); c.lineTo(x1 - k, y1 - k); c.lineTo(x0 + 0.6, y1 - k); c.stroke(); c.restore(); }
  return f;
}
