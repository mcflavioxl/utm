// DOBRA.EXE · motor base: página em mm, texto, formas, QR, fontes e gravuras.
// Tudo é desenhado em milímetros; a nitidez vem de pxmm (px por mm) escolhido na hora de exportar.
import { rng, hash2, ruido, fbm } from './semente.js';
import * as TR from './tratamentos.js';
import { FONTES } from '../dados/fontes.js';
import { ACERVO } from '../dados/acervo.js';
export { rng, hash2, ruido, fbm, TR };

export const PAG = { W: 74.25, H: 105 };        // uma página do zine (A4 / 4 × 2)
export const FOLHA = { W: 297, H: 210 };        // folha A4 deitada
export const AC = new Map(ACERVO.map((a) => [a.id, a]));
export const PI = Math.PI;
const K = 10;                                    // texto: fonte em "px de 0,1 mm" para medir e rasterizar com precisão

// ───────────────────────── carregamento ─────────────────────────
export async function carregaFontes(base = './fontes/') {
  await Promise.all(FONTES.map(async ([fam, arq, peso, estilo]) => {
    const ff = new FontFace(fam, `url(${/^https?:/.test(arq) ? arq : base + arq})`, { weight: peso, style: estilo });
    await ff.load(); document.fonts.add(ff);
  }));
}
export const IMG = new Map();
let baseAcervo = './acervo/';
export function defineBaseAcervo(b) { baseAcervo = b; }
export async function carregaGravuras(ids) {
  const falta = [...new Set(ids.flat(9))].filter((id) => id && !IMG.has(id));
  await Promise.all(falta.map((id) => new Promise((ok, no) => {
    const im = new Image(); im.onload = () => { IMG.set(id, im); ok(); };
    im.onerror = () => no(new Error('gravura não encontrada: ' + id)); im.src = `${baseAcervo}${id}.jpg`;
  })));
}

// ───────────────────────── página ─────────────────────────
// Escala do pôster: enquanto ativa, todo pôster (297 × 210) criado por pagina() desenha a composição encolhida (s) e deslocada (ox, oy, em mm),
// deixando livre o anel em volta para a moldura, os frisos e a faixa de ficha (motor/moldaposter.js). Desenho vetorial: nada é reamostrado.
export const ESCALA_POSTER = { s: 1, ox: 0, oy: 0 };
export function setEscalaPoster(s = 1, ox = 0, oy = 0) { ESCALA_POSTER.s = s; ESCALA_POSTER.ox = ox; ESCALA_POSTER.oy = oy; }
// deslocamento em pixels do desenho escalado do pôster (0 nas demais páginas): quem desenha direto em pixels precisa somá-lo
export const desvioPx = (pg) => (pg.esc ? { x: pg.esc.ox * pg.cv.width / pg.W, y: pg.esc.oy * pg.cv.height / pg.H } : { x: 0, y: 0 });
export function pagina(pxmm, W = PAG.W, H = PAG.H) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * pxmm); cv.height = Math.round(H * pxmm);
  const ctx = cv.getContext('2d');
  const pg = { cv, ctx, W, H, pxmm: cv.width / W, qrs: [], cred: [] };
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineJoin = 'miter';
  if (W === 297 && H === 210 && ESCALA_POSTER.s !== 1) {
    // pôster com anel: o desenho da estética sai encolhido e recortado no seu próprio retângulo; moldaPoster() desfaz isso com restore()
    const { s, ox, oy } = ESCALA_POSTER, sx = cv.width / W, sy = cv.height / H;
    ctx.save(); ctx.setTransform(sx * s, 0, 0, sy * s, ox * sx, oy * sy); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    pg.esc = { s, ox, oy }; pg.pxmm = pg.pxmm * s;
  }
  return pg;
}
// recorta uma página (índice i de n) de uma pagina larga (ex.: espalhada de duas páginas)
export function fatia(pg, i, n = 2) {
  const w = Math.round(pg.cv.width / n), cv = document.createElement('canvas');
  cv.width = w; cv.height = pg.cv.height; cv.getContext('2d').drawImage(pg.cv, i * w, 0, w, pg.cv.height, 0, 0, w, pg.cv.height);
  const sub = { cv, ctx: cv.getContext('2d'), W: pg.W / n, H: pg.H, pxmm: pg.pxmm, qrs: [], cred: [] };
  const dx = (pg.W / n) * i;
  sub.qrs = pg.qrs.filter((q) => q.x >= dx - 1e-6 && q.x < dx + pg.W / n).map((q) => ({ ...q, x: q.x - dx }));
  sub.cred = pg.cred.filter((c) => c.x >= dx - 1e-6 && c.x < dx + pg.W / n).map((c) => ({ ...c, x: c.x - dx }));
  return sub;
}

// ───────────────────────── texto ─────────────────────────
function fonteStr(o) { return `${o.i ? 'italic ' : ''}${o.w || 400} ${(o.t || 3) * K}px "${o.f || 'IM Fell English'}"`; }
export function larg(ctx, s, o = {}) {
  ctx.save(); ctx.font = fonteStr(o); ctx.letterSpacing = ((o.sp || 0) * (o.t || 3) * K) + 'px';
  const w = ctx.measureText(s).width / K * (o.sx || 1); ctx.restore(); return w;
}
// altura das maiúsculas (mm) para o corpo e a fonte dados
export function capH(ctx, o = {}) { ctx.save(); ctx.font = fonteStr(o); const h = ctx.measureText('H').actualBoundingBoxAscent / K * (1); ctx.restore(); return h; }
export function descH(ctx, s, o = {}) { ctx.save(); ctx.font = fonteStr(o); const h = Math.max(0, ctx.measureText(String(s)).actualBoundingBoxDescent) / K; ctx.restore(); return h; }
// vão entre a linha de base de uma linha de título e o topo das maiúsculas da linha de baixo: o de sempre (base), a não ser que a cedilha, o Q ou a perna
// de cima caia em cima de um acento ou de uma letra de baixo. a, b: { s, o: {f, t, w, sp, a}, x }. Só compara letras que estão na mesma coluna.
export function vao(ctx, a, b, base, min = 0.4) {
  const caixas = (q, baixo) => {
    const L = larg(ctx, q.s, q.o), x0 = (q.x || 0) - (q.o.a === 'c' ? L / 2 : q.o.a === 'r' ? L : 0), r = []; let pre = '';
    for (const ch of q.s) { const x = x0 + larg(ctx, pre, q.o); pre += ch; ctx.save(); ctx.font = fonteStr(q.o); const m = ctx.measureText(ch); ctx.restore(); r.push([x - m.actualBoundingBoxLeft / K, x + m.actualBoundingBoxRight / K, (baixo ? m.actualBoundingBoxDescent : m.actualBoundingBoxAscent) / K]); }
    return r;
  };
  const cb = capH(ctx, b.o); let g = base;
  for (const [x0, x1, d] of caixas(a, true)) if (d > 0.02 * (a.o.t || 3)) for (const [u0, u1, h] of caixas(b, false)) if (u0 < x1 + min && u1 > x0 - min) g = Math.max(g, d + Math.max(0, h - cb) + min);
  for (const [u0, u1, h] of caixas(b, false)) if (h > cb * 1.06) for (const [x0, x1, d] of caixas(a, true)) if (u0 < x1 && u1 > x0) g = Math.max(g, Math.max(0, d) + (h - cb) + min);
  return g;
}
export function ascH(ctx, s, o = {}) { ctx.save(); ctx.font = fonteStr(o); const h = Math.max(0, ctx.measureText(String(s)).actualBoundingBoxAscent) / K; ctx.restore(); return h; }
// uma linha. o: f família, t corpo (mm), w peso, i itálico, c cor, a 'l'|'c'|'r', sp espaçamento (em), rot (rad), sx escala horizontal,
// base 'alphabetic'|'middle'|'top', alpha, ct contorno {c,w}
export function T(ctx, s, x, y, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.sx || 1) / K, 1 / K);
  ctx.font = fonteStr(o); ctx.letterSpacing = ((o.sp || 0) * (o.t || 3) * K) + 'px';
  ctx.textAlign = { l: 'left', c: 'center', r: 'right' }[o.a || 'l']; ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  let dx = 0; if (o.sp && o.a === 'c') dx = (o.sp * (o.t || 3) * K) / 2; if (o.sp && o.a === 'r') dx = o.sp * (o.t || 3) * K;
  if (o.ct) { ctx.lineWidth = o.ct.w * K; ctx.strokeStyle = o.ct.c || '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, dx, 0); }
  if (o.c !== 'none') { ctx.fillStyle = o.c || '#000'; ctx.fillText(s, dx, 0); }
  ctx.restore();
}
// ajusta o corpo para a linha ocupar exatamente a largura w (limitado por tmax)
export function Tfit(ctx, s, x, y, w, o = {}) {
  const w0 = larg(ctx, s, { ...o, t: 10 }); let t = 10 * w / w0; if (o.tmax) t = Math.min(t, o.tmax);
  T(ctx, s, x, y, { ...o, t }); return t;
}
export function quebra(ctx, s, wmax, o = {}) {
  const out = [];
  for (const p of String(s).split('\n')) {
    const pal = p.split(/\s+/).filter(Boolean); let linha = '';
    if (!pal.length) { out.push(''); continue; }
    for (const pl of pal) { const t = linha ? linha + ' ' + pl : pl; if (linha && larg(ctx, t, o) > wmax) { out.push(linha); linha = pl; } else linha = t; }
    out.push(linha);
  }
  return out;
}
// parágrafo; y = linha de base da 1ª linha; devolve a linha de base seguinte. o.ent = entrelinha (× corpo), o.just, o.dry
// largura mais estreita que mantém o mesmo número de linhas: texto centrado sem palavra órfã na última linha (P com eq: true usa isto)
export function equilibra(ctx, s, w, o = {}) { const n = quebra(ctx, s, w, o).length; if (n < 2) return w; let a = w * 0.4, b = w; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (quebra(ctx, s, m, o).length > n) a = m; else b = m; } return b + 0.05; }
export function P(ctx, s, x, y, w, o = {}) {
  if (o.eq && o.a === 'c') { const w2 = equilibra(ctx, s, w, o); x += (w - w2) / 2; w = w2; }
  const ent = (o.ent || 1.3) * (o.t || 3), ls = quebra(ctx, s, w, o);
  ls.forEach((l, i) => {
    const yy = y + i * ent;
    if (o.dry) return;
    if (o.just && i < ls.length - 1 && l.includes(' ')) {
      const pals = l.split(' '), tot = pals.reduce((a, p) => a + larg(ctx, p, o), 0), gap = (w - tot) / (pals.length - 1);
      let cx = x; for (const p of pals) { T(ctx, p, cx, yy, { ...o, a: 'l' }); cx += larg(ctx, p, o) + gap; }
    } else T(ctx, l, o.a === 'c' ? x + w / 2 : o.a === 'r' ? x + w : x, yy, o);
  });
  return y + ls.length * ent;
}
export function altP(ctx, s, w, o = {}) { return P(ctx, s, 0, 0, w, { ...o, dry: true }); }
export function romano(n) {
  const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = ''; for (const [v, s] of m) while (n >= v) { r += s; n -= v; } return r || '0';
}

// ───────────────────────── formas ─────────────────────────
export function ret(ctx, x, y, w, h, o = {}) {
  if (o.f) { ctx.fillStyle = o.f; ctx.fillRect(x, y, w, h); }
  if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.lw || 0.2; if (o.dash) ctx.setLineDash(o.dash); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]); }
}
export function lin(ctx, x1, y1, x2, y2, lw = 0.2, dash, c = '#000') {
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
export function circ(ctx, cx, cy, r, o = {}) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI * 2);
  if (o.f) { ctx.fillStyle = o.f; ctx.fill(); }
  if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.lw || 0.2; if (o.dash) ctx.setLineDash(o.dash); ctx.stroke(); ctx.setLineDash([]); }
}
export function poli(ctx, pts, o = {}) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (o.fecha !== false) ctx.closePath();
  if (o.f) { ctx.fillStyle = o.f; ctx.fill(); }
  if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.lw || 0.2; ctx.lineJoin = o.join || 'miter'; ctx.stroke(); }
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function rrect(ctx, x, y, w, h, r, o = {}) {
  rr(ctx, x, y, w, h, r);
  if (o.f) { ctx.fillStyle = o.f; ctx.fill(); }
  if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.lw || 0.2; ctx.stroke(); }
}
// caminho de máscara em coordenadas do canvas offscreen (px); fn(ctx,w,h,pxmm) também vale
export function caminhoMascara(ctx, tipo, w, h, pxmm, o = {}) {
  ctx.beginPath();
  if (typeof tipo === 'function') return tipo(ctx, w, h, pxmm);
  const r = (o.raio || 3) * pxmm;
  if (tipo === 'oval') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, PI * 2);
  else if (tipo === 'circ') ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, PI * 2);
  else if (tipo === 'arco') { const rx = w / 2, ry = Math.min(rx, h * 0.62); ctx.moveTo(0, h); ctx.lineTo(0, ry); ctx.ellipse(rx, ry, rx, ry, 0, PI, 0); ctx.lineTo(w, h); ctx.closePath(); }
  else if (tipo === 'rr') rr(ctx, 0, 0, w, h, r);
  else if (tipo === 'octo') { ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.lineTo(w, r); ctx.lineTo(w, h - r); ctx.lineTo(w - r, h); ctx.lineTo(r, h); ctx.lineTo(0, h - r); ctx.lineTo(0, r); ctx.closePath(); }
  else if (tipo === 'losango') { ctx.moveTo(w / 2, 0); ctx.lineTo(w, h / 2); ctx.lineTo(w / 2, h); ctx.lineTo(0, h / 2); ctx.closePath(); }
  else ctx.rect(0, 0, w, h);
}
// mesmo caminho, em mm, direto no ctx da página
export function caminhoMM(ctx, tipo, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1 / 1000, 1 / 1000); // desenha num espaço de 1000 px/mm lógico
  caminhoMascara(ctx, tipo, w * 1000, h * 1000, 1000, o); ctx.restore();
}

// ───────────────────────── QR ─────────────────────────
// lado = lado da área de módulos (mm). qz = zona branca extra ao redor (mm). Registra para conferência.
export function qr(pg, url, x, y, lado, o = {}) {
  /* global qrcode */
  const q = qrcode(0, o.ec || 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), ctx = pg.ctx, px = pg.pxmm, qz = o.qz ?? 0;
  if (qz > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x - qz, y - qz, lado + 2 * qz, lado + 2 * qz); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000';
  const od = desvioPx(pg), X0 = Math.round(x * px + od.x), Y0 = Math.round(y * px + od.y), S = Math.round(lado * px);
  const e = Array.from({ length: n + 1 }, (_, i) => Math.round(i * S / n));
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!q.isDark(r, c)) { c++; continue; }
      let c2 = c; while (c2 < n && q.isDark(r, c2)) c2++;
      ctx.fillRect(X0 + e[c], Y0 + e[r], e[c2] - e[c], e[r + 1] - e[r]); c = c2;
    }
  }
  ctx.restore();
  pg.qrs.push({ url, x, y, lado, n, qz }); return n;
}

// ───────────────────────── gravuras e campos tonais ─────────────────────────
function lumDe(canvas) {
  const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
  for (let i = 0, j = 0; j < a.length; i += 4, j++) a[j] = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
  return a;
}
const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// reg (tinta 0..1) → tratamento → máscara → tinta preta na página
function finaliza(pg, reg, x, y, w, h, o) {
  const f = { pxmm: pg.pxmm }, trat = o.trat || 'limiar';
  if (o.contraste) { const c = o.contraste; reg = TR.curva(reg, (v) => (v - 0.5) * c + 0.5); }
  if (o.gama) reg = TR.curva(reg, (v) => Math.pow(v, o.gama));
  if (trat === 'limiar') { const n = o.nivel ?? 0.45, s = o.suave ?? 0.12; reg = TR.curva(reg, (v) => suave(n - s, n + s, v)); }
  else if (trat === 'pontos') reg = TR.pontos(reg, f, { lpi: o.lpi || 48, ang: o.ang ?? 45, ganho: o.ganho || 1 });
  else if (trat === 'linhas') reg = TR.linhas(reg, f, { lpi: o.lpi || 40, ang: o.ang ?? 45, ganho: o.ganho || 1 });
  else if (trat === 'bayer') reg = TR.bayer(reg, f, { pix: o.pix || 0.55, ganho: o.ganho || 1, niveis: o.niveis || 1 });
  else if (trat === 'grao') reg = TR.grao(reg, f, { tam: o.tam || 0.11, semente: o.semente || 7, ganho: o.ganho || 1 });
  else if (trat === 'xerox') reg = TR.xerox(reg, f, { nivel: o.nivel ?? 0.5, suave: o.suave ?? 0.07, sujeira: o.sujeira ?? 0.2, semente: o.semente || 3 });
  const wp = reg.w, hp = reg.h, oc = document.createElement('canvas'); oc.width = wp; oc.height = hp;
  const c2 = oc.getContext('2d'), id = c2.createImageData(wp, hp), d = id.data, op = o.opac ?? 1;
  for (let i = 0, j = 0; j < reg.a.length; i += 4, j++) { d[i] = d[i + 1] = d[i + 2] = o.cor ? o.cor : 0; d[i + 3] = Math.max(0, Math.min(1, reg.a[j] * op)) * 255; }
  c2.putImageData(id, 0, 0);
  if (o.mask && o.mask !== 'ret') { c2.globalCompositeOperation = 'destination-in'; c2.fillStyle = '#000'; caminhoMascara(c2, o.mask, wp, hp, pg.pxmm, o); c2.fill(); }
  const ctx = pg.ctx;
  if (o.fundo !== false && o.fundo !== 'nenhum') { // papel branco sob a imagem, no formato da máscara
    ctx.save(); ctx.fillStyle = o.fundo || '#fff'; ctx.translate(x, y); ctx.scale(w / wp, h / hp);
    if (o.mask && o.mask !== 'ret') { caminhoMascara(ctx, o.mask, wp, hp, pg.pxmm, o); ctx.fill(); } else ctx.fillRect(0, 0, wp, hp); ctx.restore();
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  const od = desvioPx(pg); ctx.drawImage(oc, Math.round(x * pg.pxmm + od.x), Math.round(y * pg.pxmm + od.y)); ctx.restore();
}

// desenha uma gravura do acervo no retângulo (x,y,w,h) em mm.
// o: trat (limiar|pontos|linhas|bayer|grao|xerox) lpi ang ganho nivel suave pix · inv (usa o claro como tinta) · zoom foco[fx,fy] ·
//    fit 'cobre'|'cabe' · mask (oval|circ|arco|rr|octo|losango|fn) · contraste gama · preto branco (níveis) · desfoca (mm) · fundo
// recorte escolhido à mão por edição: { id: [fx, fy, zoom?] }; vale mais que o foco da estética e o do acervo
const FOCO_ED = {};
export function defineFoco(f) { for (const k of Object.keys(FOCO_ED)) delete FOCO_ED[k]; Object.assign(FOCO_ED, f || {}); }
const GIRADAS = new Map();
function giraImg(im, id, g) {                     // g = 90 | 180 | 270 (sentido horário); devolve canvas girado (cache)
  const k = id + '@' + g; if (GIRADAS.has(k)) return GIRADAS.get(k);
  const c = document.createElement('canvas'), q = g === 180 ? 0 : 1; c.width = q ? im.height : im.width; c.height = q ? im.width : im.height;
  const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.rotate(g * PI / 180); x.drawImage(im, -im.width / 2, -im.height / 2);
  GIRADAS.set(k, c); return c;
}
export function gravura(pg, id, x, y, w, h, o = {}) {
  let im = IMG.get(id); const meta = { ...AC.get(id) };
  if (!im) throw new Error('gravura não carregada: ' + id);
  if (o.giro) {
    im = giraImg(im, id, o.giro); const [fx, fy] = meta.foco || [0.5, 0.5];
    meta.foco = o.giro === 90 ? [1 - fy, fx] : o.giro === 270 ? [fy, 1 - fx] : [1 - fx, 1 - fy];
  }
  const wp = Math.max(2, Math.round(w * pg.pxmm)), hp = Math.max(2, Math.round(h * pg.pxmm));
  const oc = document.createElement('canvas'); oc.width = wp; oc.height = hp;
  const c = oc.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.fillRect(0, 0, wp, hp);
  c.imageSmoothingQuality = 'high';
  const fe = FOCO_ED[id], zoom = (fe && fe[2]) || o.zoom || 1, foco = fe || o.foco || (o.fit === 'cabe' ? [0.5, 0.5] : meta.foco) || [0.5, 0.5], ar = w / h, iar = im.width / im.height;
  if (o.fit === 'cabe') {                     // gravura inteira, centrada, sobre papel
    let dw = wp, dh = wp / iar; if (dh > hp) { dh = hp; dw = hp * iar; }
    dw *= 0.98; dh *= 0.98; c.drawImage(im, (wp - dw) / 2, (hp - dh) / 2, dw, dh);
  } else {
    let sw, sh; if (iar > ar) { sh = im.height / zoom; sw = sh * ar; } else { sw = im.width / zoom; sh = sw / ar; }
    const sx = Math.min(im.width - sw, Math.max(0, foco[0] * im.width - sw / 2)), sy = Math.min(im.height - sh, Math.max(0, foco[1] * im.height - sh / 2));
    c.drawImage(im, sx, sy, sw, sh, 0, 0, wp, hp);
  }
  let reg = { x0: Math.round(x * pg.pxmm), y0: Math.round(y * pg.pxmm), w: wp, h: hp, a: lumDe(oc) };
  if (o.desfoca) reg = TR.desfoca(reg, o.desfoca * pg.pxmm);
  reg = TR.tom(reg, { luz: !!o.inv, preto: o.preto, branco: o.branco, gama: 1, auto: o.auto !== false });
  finaliza(pg, reg, x, y, w, h, o);
  if (o.credito !== false) pg.cred.push({ id, x, y, w, h });
}

// campo tonal: fn(xmm, ymm) → tinta 0..1 (coordenadas relativas ao retângulo), com a mesma esteira de tratamentos
export function campo(pg, x, y, w, h, fn, o = {}) {
  const wp = Math.max(2, Math.round(w * pg.pxmm)), hp = Math.max(2, Math.round(h * pg.pxmm)), a = new Float32Array(wp * hp), k = 1 / pg.pxmm;
  for (let j = 0; j < hp; j++) for (let i = 0; i < wp; i++) a[j * wp + i] = fn((i + 0.5) * k, (j + 0.5) * k);
  const reg = { x0: Math.round(x * pg.pxmm), y0: Math.round(y * pg.pxmm), w: wp, h: hp, a };
  finaliza(pg, reg, x, y, w, h, { fundo: 'nenhum', ...o });
}

// crédito: "Obra, ano · Autor" (só obra, ano e autor)
export function credito(id) { const m = AC.get(id); return m ? `${m.obra}, ${m.ano} · ${m.autor}` : ''; }
export function creditoCurto(id) { const m = AC.get(id); return m ? `${m.obra}, ${m.ano} · ${m.autor.replace(/^(\S)\S*\s+(?=\S)/, '$1. ')}` : ''; }
