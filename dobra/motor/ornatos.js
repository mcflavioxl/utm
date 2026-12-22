// DOBRA.EXE · ornatos: desenhos em traço, feitos em código (sem imagem), para encher os vazios das páginas e do pôster.
// Tudo é preto, de traço fino e determinado pela semente. Cada motivo recebe (ctx em mm, x, y, w, h, rng, opções) e se adapta ao retângulo.
import { circ, lin, poli, PI } from './base.js';
import { fbm, hash2 } from './semente.js';
import { MOTIVOS2 } from './ornatos2.js';

const TAU = PI * 2;

// curva suave por pontos médios
function suave(c, pts, lw) {
  if (pts.length < 3) return;
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  const u = pts[pts.length - 1]; c.lineTo(u[0], u[1]); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke();
}
function caminho(c, pts, fecha = false) { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); if (fecha) c.closePath(); }
const contorno = (c, lw) => { c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); };

// ───────────────────────── micro-organismos ─────────────────────────
// tipo 0 diatomácea · 1 radiolário · 2 grão de pólen · 3 roda de placas
export function organismo(c, cx, cy, R, r, tipo, lw = 0.17) {
  c.save(); c.strokeStyle = '#000'; c.lineWidth = lw;
  if (tipo === 0) {
    circ(c, cx, cy, R, { s: '#000', lw: lw * 1.6 }); circ(c, cx, cy, R * 0.82, { s: '#000', lw });
    const n = r.int(16, 30), r0 = R * 0.16;
    for (let i = 0; i < n; i++) { const a = TAU * i / n; lin(c, cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * 0.82 * Math.cos(a), cy + R * 0.82 * Math.sin(a), lw); }
    circ(c, cx, cy, r0, { s: '#000', lw });
    for (let i = 0; i < n; i++) { const a = TAU * (i + 0.5) / n; circ(c, cx + R * 0.91 * Math.cos(a), cy + R * 0.91 * Math.sin(a), R * 0.025 + 0.05, { f: '#000' }); }
  } else if (tipo === 1) {
    const Rr = R * 0.62; circ(c, cx, cy, Rr, { s: '#000', lw: lw * 1.5 });
    for (let k = 1; k <= 3; k++) {
      c.beginPath(); c.ellipse(cx, cy, Rr * k / 4, Rr, 0, 0, TAU); c.lineWidth = lw * 0.8; c.stroke();
      c.beginPath(); c.ellipse(cx, cy, Rr, Rr * k / 4, 0, 0, TAU); c.stroke();
    }
    const n = r.int(10, 16);
    for (let i = 0; i < n; i++) { const a = TAU * i / n + 0.1; lin(c, cx + Rr * Math.cos(a), cy + Rr * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a), lw); circ(c, cx + R * Math.cos(a), cy + R * Math.sin(a), 0.18, { f: '#000' }); }
  } else if (tipo === 2) {
    const Rr = R * 0.78, n = r.int(18, 28); circ(c, cx, cy, Rr, { s: '#000', lw: lw * 1.4 });
    for (let i = 0; i < n; i++) { const a = TAU * i / n, a1 = a - 0.09, a2 = a + 0.09; poli(c, [[cx + Rr * Math.cos(a1), cy + Rr * Math.sin(a1)], [cx + R * Math.cos(a), cy + R * Math.sin(a)], [cx + Rr * Math.cos(a2), cy + Rr * Math.sin(a2)]], { f: '#000' }); }
    for (let i = 0; i < 16; i++) { const a = r() * TAU, d = Math.sqrt(r()) * Rr * 0.8; circ(c, cx + d * Math.cos(a), cy + d * Math.sin(a), 0.14, { f: '#000' }); }
  } else {
    const n = r.int(10, 16), Ri = R * 0.55, Ro = R * 0.95;
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n, a2 = TAU * (i + 0.8) / n, am = (a + a2) / 2;
      c.beginPath(); c.arc(cx, cy, Ri, a, a2); c.arc(cx, cy, Ro, a2, a, true); c.closePath(); c.lineWidth = lw; c.stroke();
      lin(c, cx + Ri * Math.cos(am), cy + Ri * Math.sin(am), cx + Ro * Math.cos(am), cy + Ro * Math.sin(am), lw * 0.7);
    }
    circ(c, cx, cy, Ri * 0.8, { s: '#000', lw }); circ(c, cx, cy, Ri * 0.3, { f: '#000' });
  }
  c.restore();
}

// campo de microscópio: círculo com organismos
function campo(c, x, y, w, h, r, o) {
  const R = Math.min(w, h) / 2 - 0.5, cx = x + w / 2, cy = y + h / 2, lw = o.lw ?? 0.16;
  circ(c, cx, cy, R, { s: '#000', lw: 0.42 }); circ(c, cx, cy, R - 0.75, { s: '#000', lw: 0.13 });
  c.save(); c.beginPath(); c.arc(cx, cy, R - 1.0, 0, TAU); c.clip();
  const lista = [], n = r.int(4, 8), Ri = R - 1.0;
  for (let t = 0; t < 240 && lista.length < n; t++) {
    const rr = r.entre(Ri * 0.17, Ri * 0.5), ang = r() * TAU, d = Math.sqrt(r()) * Math.max(0.1, Ri - rr * 0.55), px = cx + d * Math.cos(ang), py = cy + d * Math.sin(ang);
    if (lista.every((q) => Math.hypot(q.x - px, q.y - py) > q.r + rr + 0.45)) lista.push({ x: px, y: py, r: rr });
  }
  lista.forEach((q, i) => organismo(c, q.x, q.y, q.r, r, (i + r.int(0, 3)) % 4, lw));
  c.restore();
}
// fileira de organismos pequenos
function fila(c, x, y, w, h, r, o) {
  const R = h / 2 - 0.35, passo = 2 * R + 1.1, n = Math.max(1, Math.floor((w + 1.1) / passo)), x0 = x + (w - (n * passo - 1.1)) / 2 + R;
  for (let i = 0; i < n; i++) organismo(c, x0 + i * passo, y + h / 2, R, r, (i + r.int(0, 3)) % 4, o.lw ?? 0.15);
}

// ───────────────────────── tecidos e minerais ─────────────────────────
// hifas de um micélio: crescem das bordas e de colônias internas, ramificam e terminam em esporos (densidade alvo em mm de hifa por mm²)
function micelio(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.17, alvo = w * h * (o.dens ?? 0.3), fila = []; let tot = 0, guarda = 0;
  const semeia = () => {
    const q = r();
    if (q < 0.5) {
      const lado = r.int(0, 3); let px, py, a;
      if (lado === 0) { px = x + r() * w; py = y; a = PI / 2 + r.entre(-0.8, 0.8); } else if (lado === 1) { px = x + r() * w; py = y + h; a = -PI / 2 + r.entre(-0.8, 0.8); }
      else if (lado === 2) { px = x; py = y + r() * h; a = r.entre(-0.8, 0.8); } else { px = x + w; py = y + r() * h; a = PI + r.entre(-0.8, 0.8); }
      fila.push({ px, py, a, comp: r.entre(0.5, 1) * Math.max(w, h) * 0.8, esp: lw * 1.8, prof: 0 });
    } else if (q < 0.8) fila.push({ px: x + r() * w, py: y + r() * h, a: r() * TAU, comp: r.entre(0.3, 0.6) * Math.min(w, h) + 4, esp: lw * 1.6, prof: 1 });
    else { const px = x + w * r.entre(0.2, 0.8), py = y + h * r.entre(0.2, 0.8), k = r.int(5, 8), a0 = r() * TAU; for (let i = 0; i < k; i++) fila.push({ px, py, a: a0 + TAU * i / k + r.entre(-0.25, 0.25), comp: r.entre(0.25, 0.5) * Math.min(w, h) + 3, esp: lw * 1.7, prof: 1 }); circ(c, px, py, lw * 3, { f: '#000' }); }
  };
  for (let i = 0; i < 3; i++) semeia();
  while (tot < alvo && guarda++ < 1400) {
    if (!fila.length) { semeia(); continue; }
    const b = fila.shift(); let X = b.px, Y = b.py, A = b.a, L = 0; const pas = 0.55, pts = [[X, Y]];
    while (L < b.comp) {
      A += r.entre(-0.2, 0.2); X += Math.cos(A) * pas; Y += Math.sin(A) * pas; L += pas; pts.push([X, Y]);
      if (b.prof < 5 && r() < 0.1 - b.prof * 0.015) fila.push({ px: X, py: Y, a: A + r.sinal() * r.entre(0.55, 1.2), comp: b.comp * r.entre(0.3, 0.65), esp: Math.max(0.09, b.esp * 0.75), prof: b.prof + 1 });
      if (X < x - 1 || X > x + w + 1 || Y < y - 1 || Y > y + h + 1) break;
    }
    tot += L; suave(c, pts, b.esp);
    if (b.prof >= 2 && r() < 0.55) circ(c, X, Y, Math.max(0.26, lw * 1.5), { f: '#000' });
  }
}

// células vegetais (cortiça): Voronoi de uma malha hexagonal irregular
function celulas(c, x, y, w, h, r, o) {
  const s = o.s ?? r.entre(2.8, 4.2), lw = o.lw ?? 0.25, sem = r.int(1, 99999), dx = s, dy = s * 0.866;
  const nI = Math.ceil(w / dx) + 3, nJ = Math.ceil(h / dy) + 3;
  const Pt = (i, j) => [x + (i - 1) * dx + ((j & 1) ? dx / 2 : 0) + (hash2(i, j, sem) - 0.5) * s * 0.5, y + (j - 1) * dy + (hash2(i + 77, j, sem) - 0.5) * s * 0.5];
  const viz = (i, j) => ((j & 1) ? [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]] : [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]]);
  const cc = (A, B, C) => {
    const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    if (Math.abs(d) < 1e-6) return [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    return [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
  };
  c.lineJoin = 'round';
  for (let j = 1; j < nJ - 1; j++) for (let i = 1; i < nI - 1; i++) {
    const p = Pt(i, j), v = viz(i, j).map(([a, b]) => Pt(i + a, j + b)), poly = [];
    for (let k = 0; k < 6; k++) poly.push(cc(p, v[k], v[(k + 1) % 6]));
    caminho(c, poly, true); contorno(c, lw);
    const q = hash2(i, j, sem + 5), cx = poly.reduce((a, b) => a + b[0], 0) / 6, cy = poly.reduce((a, b) => a + b[1], 0) / 6;
    if (q < 0.3) circ(c, cx, cy, s * 0.11, { f: '#000' });
    else if (q < 0.5) { caminho(c, poly.map(([a, b]) => [cx + (a - cx) * 0.55, cy + (b - cy) * 0.55]), true); contorno(c, lw * 0.55); }
    else if (q < 0.66) { c.save(); caminho(c, poly, true); c.clip(); for (let t = -s; t < s; t += 0.5) lin(c, cx + t - s, cy + s, cx + t + s, cy - s, 0.11); c.restore(); }
  }
}

// colmeia de basalto, de cima: prismas hexagonais com um terço hachurado
function hexpad(c, x, y, w, h, r, o) {
  const s = o.s ?? r.entre(3.4, 4.6), lw = o.lw ?? 0.45, dx = s * 1.5, dy = s * 0.866, sem = r.int(1, 9999);
  for (let i = -1; i < w / dx + 2; i++) for (let j = -1; j < h / dy + 2; j++) {
    const cx = x + i * dx, cy = y + j * dy * 2 + ((i & 1) ? dy : 0), pts = [];
    for (let k = 0; k < 6; k++) pts.push([cx + s * 0.95 * Math.cos(k * PI / 3), cy + s * 0.95 * Math.sin(k * PI / 3)]);
    caminho(c, pts, true); contorno(c, lw);
    const q = hash2(i, j, sem);
    if (q < 0.22) { caminho(c, pts.map(([a, b]) => [cx + (a - cx) * 0.52, cy + (b - cy) * 0.52]), true); contorno(c, lw * 0.5); }
    else if (q < 0.42) { c.save(); caminho(c, pts, true); c.clip(); for (let t = -s; t < s; t += 0.5) lin(c, cx + t - s, cy + s, cx + t + s, cy - s, 0.12); c.restore(); }
  }
}

// cristais: cacho de prismas com ponta
function cristal(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, n = r.int(5, 8), bx = x + w / 2, by = y + h - 0.4, Lmax = Math.min(h - 1, w * 1.15), pr = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5, a = t * 1.5 + r.entre(-0.12, 0.12); pr.push({ a, L: Lmax * r.entre(0.55, 1) * (1 - Math.abs(t) * 0.3), W: r.entre(0.09, 0.15) * Lmax }); }
  pr.sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
  pr.forEach((p) => {
    c.save(); c.translate(bx + p.a * w * 0.22, by); c.rotate(p.a);
    const L = p.L, W = p.W, ap = W * 0.9;
    c.beginPath(); c.moveTo(-W / 2, 0); c.lineTo(-W / 2, -(L - ap)); c.lineTo(0, -L); c.lineTo(W / 2, -(L - ap)); c.lineTo(W / 2, 0); c.closePath();
    c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.3);
    lin(c, 0, 0, 0, -L, lw * 0.7); lin(c, -W / 2, -(L - ap), W / 2, -(L - ap), lw * 0.7);
    for (let yy = 0.6; yy < L - ap; yy += 0.6) lin(c, 0, -yy, W / 2, -yy - 0.25, 0.1);
    c.restore();
  });
}

// colunas de basalto, de lado
function basalto(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, base = y + h - 0.5; let xx = x;
  c.lineJoin = 'miter';
  while (xx < x + w - 0.4) {
    const cw = r.entre(2.2, 3.6), alt = h * r.entre(0.45, 0.97), top = base - alt, x2 = Math.min(x + w, xx + cw), sk = r.entre(-0.45, 0.45);
    c.beginPath(); c.moveTo(xx, base); c.lineTo(xx, top + sk); c.lineTo(x2, top - sk); c.lineTo(x2, base); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.4);
    const fx = x2 - (x2 - xx) * 0.36, ft = top + sk - ((fx - xx) / Math.max(0.01, x2 - xx)) * 2 * sk;
    lin(c, fx, base, fx, ft, lw * 0.7);
    for (let hx = fx + 0.45; hx < x2 - 0.1; hx += 0.45) lin(c, hx, base, hx, top + sk - ((hx - xx) / Math.max(0.01, x2 - xx)) * 2 * sk + 0.2, 0.1);
    for (let yy = base - r.entre(1.5, 3); yy > top + 1; yy -= r.entre(2.2, 4.2)) lin(c, xx, yy, x2, yy + r.entre(-0.25, 0.25), lw * 0.8);
    xx += cw;
  }
  lin(c, x, base, x + w, base, lw * 1.7);
}

// corte geológico: estratos com texturas, câmara magmática, conduto e cone
function corte(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.18, sem = r.int(1, 99999), alto = h >= 20, sup = y + (alto ? h * 0.3 : h * 0.12), ns = Math.max(3, Math.floor((h * (alto ? 0.7 : 0.88)) / 4.3));
  const linha = (yy, amp, f, ph) => { const pts = []; for (let i = 0; i <= 48; i++) { const u = i / 48; pts.push([x + u * w, yy + (fbm(u * f + ph, yy * 0.17, sem, 3) - 0.5) * amp]); } return pts; };
  const L = [linha(sup, 2.6, 3, 0)], dh = (y + h - sup) / ns;
  for (let k = 1; k <= ns; k++) L.push(linha(sup + k * dh, 2.0, 2.5, k * 3.1));
  for (let k = 0; k < ns; k++) {
    const A = L[k], B = L[k + 1];
    c.save(); c.beginPath(); A.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); [...B].reverse().forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.clip();
    const tipo = k % 4, y0 = sup - 3, y1 = y + h + 1;
    if (tipo === 0) { for (let yy = y0; yy < y1; yy += 0.95) for (let xx = x + ((yy * 7) % 1.1); xx < x + w; xx += 1.15) circ(c, xx + hash2(xx * 9, yy * 9, sem) * 0.4, yy, 0.1, { f: '#000' }); }
    else if (tipo === 1) { for (let yy = y0; yy < y1; yy += 0.75) lin(c, x, yy, x + w, yy, 0.1); }
    else if (tipo === 2) { for (let yy = y0, row = 0; yy < y1; yy += 1.35, row++) { lin(c, x, yy, x + w, yy, 0.1); for (let xx = x + (row % 2) * 1.4; xx < x + w; xx += 2.8) lin(c, xx, yy, xx, yy + 1.35, 0.1); } }
    else { for (let yy = y0; yy < y1; yy += 1.7) for (let xx = x + ((yy * 3) % 1.7); xx < x + w; xx += 1.7) { lin(c, xx - 0.32, yy, xx + 0.32, yy, 0.11); lin(c, xx, yy - 0.32, xx, yy + 0.32, 0.11); } }
    c.restore();
  }
  L.forEach((p, k) => suave(c, p, k === 0 ? lw * 2.4 : lw));
  const cx = x + w * r.entre(0.38, 0.62), ry = Math.min(h * 0.1, 3.6), cy = y + h - ry - 0.9, rx = w * 0.26;
  c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.6);
  c.save(); c.beginPath(); c.ellipse(cx, cy, rx - 0.3, ry - 0.3, 0, 0, TAU); c.clip(); for (let k = -rx - ry * 2; k < rx; k += 0.6) lin(c, cx + k, cy + ry, cx + k + ry * 1.6, cy - ry, 0.11); c.restore();
  const idx = Math.max(0, Math.min(48, Math.round(((cx - x) / w) * 48))), topY = L[0][idx][1], bocaY = cy - ry;
  const d1 = [], d2 = []; for (let i = 0; i <= 16; i++) { const t = i / 16, yy = bocaY + (topY - bocaY) * t, off = Math.sin(t * 9 + sem) * 0.35; d1.push([cx - 0.7 + off, yy]); d2.push([cx + 0.7 + off, yy]); }
  c.beginPath(); d1.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); [...d2].reverse().forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.2);
  if (alto && topY - y > 7) {
    const cw = Math.min(w * 0.4, 16), ct = y + 3.2;
    c.beginPath(); c.moveTo(cx - cw / 2, topY + 0.3); c.lineTo(cx - 1.3, ct); c.lineTo(cx + 1.3, ct); c.lineTo(cx + cw / 2, topY + 0.3); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.5);
    for (let k = 0; k < 5; k++) { const yy = ct + 1 + k * ((topY - ct - 1.2) / 5); lin(c, cx - 1.3 - (cw / 2 - 1.3) * ((yy - ct) / (topY - ct)), yy, cx - 1.3 - (cw / 2 - 1.3) * ((yy - ct) / (topY - ct)) + 1.4, yy + 0.7, 0.12); }
    for (let k = 0; k < 4; k++) circ(c, cx + 0.6 + k * 0.5, ct - 1.2 - k * 1.1, 0.7 + k * 0.45, { s: '#000', lw: 0.16 });
  }
}

// curvas de nível de uma superfície de ruído (marching squares); em caixas pequenas o relevo fica mais apertado para não sair vazio
function topo(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.14, sem = r.int(1, 99999), cel = 0.7, nx = Math.ceil(w / cel) + 1, ny = Math.ceil(h / cel) + 1, apert = Math.min(2.6, Math.max(1, 34 / Math.max(8, Math.min(w, h)))), f = r.entre(0.032, 0.056) * apert, z = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z[j * nx + i] = fbm(i * cel * f, j * cel * f, sem, 4);
  const niveis = Math.max(9, Math.min(17, r.int(11, 17) + Math.round((apert - 1) * 3)));
  for (let k = 1; k < niveis; k++) {
    const t = 0.18 + 0.64 * (k / niveis); c.lineWidth = k % 4 === 0 ? lw * 1.8 : lw; c.strokeStyle = '#000'; c.beginPath();
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = z[j * nx + i], b = z[j * nx + i + 1], d = z[(j + 1) * nx + i], e = z[(j + 1) * nx + i + 1], idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (e > t ? 2 : 0) | (d > t ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const X0 = x + i * cel, Y0 = y + j * cel, top = [X0 + cel * (t - a) / (b - a), Y0], dir = [X0 + cel, Y0 + cel * (t - b) / (e - b)], bai = [X0 + cel * (t - d) / (e - d), Y0 + cel], esq = [X0, Y0 + cel * (t - a) / (d - a)];
      const seg = (p, q) => { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); };
      switch (idx) {
        case 1: case 14: seg(esq, bai); break; case 2: case 13: seg(bai, dir); break; case 3: case 12: seg(esq, dir); break;
        case 4: case 11: seg(top, dir); break; case 5: seg(esq, top); seg(bai, dir); break; case 6: case 9: seg(top, bai); break;
        case 7: case 8: seg(esq, top); break; case 10: seg(esq, bai); seg(top, dir); break;
      }
    }
    c.stroke();
  }
}

// ───────────────────────── sismo e céu ─────────────────────────
function sismo(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, n = Math.max(2, Math.floor(h / 6)), sem = r.int(1, 9999), m = Math.floor(w * 5);
  for (let k = 0; k < n; k++) {
    const yb = y + (k + 0.5) * h / n, amp = h / n * 0.46, t0 = r.entre(0.16, 0.6), dec = r.entre(2.4, 5), f1 = r.entre(26, 40);
    c.beginPath();
    for (let i = 0; i <= m; i++) {
      const u = i / m, dt = Math.max(0, u - t0), env = dt > 0 ? Math.exp(-dec * dt) * Math.min(1, dt * 14) : 0;
      const v = (fbm(u * 60, k * 3.7, sem, 2) - 0.5) * 0.2 + env * Math.sin(u * f1 * (1 + dt * 1.5) + k) * (0.9 + 0.2 * Math.sin(u * 7));
      const px = x + u * w, py = yb + v * amp * 2; i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke();
  }
  for (let xx = 0; xx <= w; xx += 1.5) lin(c, x + xx, y + h, x + xx, y + h - (Math.round(xx / 1.5) % 5 === 0 ? 1.2 : 0.6), 0.12);
}
function estrela4(c, cx, cy, R) { const r2 = R * 0.28, pts = []; for (let i = 0; i < 8; i++) { const a = -PI / 2 + i * PI / 4, rr = i % 2 ? r2 : R; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } poli(c, pts, { f: '#000' }); }
export { estrela4 };
function constela(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.14, n = r.int(6, 10), pts = [];
  for (let t = 0; t < 400 && pts.length < n; t++) { const px = x + 2 + r() * (w - 4), py = y + 2 + r() * (h - 4); if (pts.every((q) => Math.hypot(q[0] - px, q[1] - py) > Math.min(w, h) * 0.2)) pts.push([px, py, r.entre(0.7, 1.7)]); }
  const lig = new Set([0]); const ar = [];
  while (lig.size < pts.length) { let best = null; for (const i of lig) for (let j = 0; j < pts.length; j++) { if (lig.has(j)) continue; const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (!best || d < best[0]) best = [d, i, j]; } if (!best) break; lig.add(best[2]); ar.push([best[1], best[2]]); }
  ar.forEach(([i, j]) => { const a = pts[i], b = pts[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, g1 = a[2] + 0.55, g2 = b[2] + 0.55; if (d > g1 + g2) lin(c, a[0] + ux * g1, a[1] + uy * g1, b[0] - ux * g2, b[1] - uy * g2, lw); });
  pts.forEach(([px, py, s]) => { estrela4(c, px, py, s); circ(c, px, py, s + 0.55, { s: '#000', lw: lw * 0.8, dash: [0.3, 0.5] }); });
  for (let i = 0; i < n * 4; i++) circ(c, x + r() * w, y + r() * h, 0.1, { f: '#000' });
}
function sol(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, cx = x + w / 2, cy = y + h / 2, R = Math.min(w, h) / 2 - 0.4, n = r.int(7, 10) * 2, r0 = R * 0.34, r1 = R * 0.52;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    if (i % 2 === 0) { const a1 = a - 0.1, a2 = a + 0.1; poli(c, [[cx + r1 * Math.cos(a1), cy + r1 * Math.sin(a1)], [cx + R * Math.cos(a), cy + R * Math.sin(a)], [cx + r1 * Math.cos(a2), cy + r1 * Math.sin(a2)]], { s: '#000', lw, f: '#fff' }); lin(c, cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a), lw * 0.6); }
    else { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24, rr = r1 + (R * 0.92 - r1) * u, aa = a + Math.sin(u * 14) * 0.05; pts.push([cx + rr * Math.cos(aa), cy + rr * Math.sin(aa)]); } suave(c, pts, lw); }
  }
  circ(c, cx, cy, r0, { s: '#000', lw: lw * 1.7 }); circ(c, cx, cy, r0 * 0.74, { s: '#000', lw });
  for (let i = 0; i < 24; i++) { const a = TAU * i / 24; circ(c, cx + r1 * 0.9 * Math.cos(a), cy + r1 * 0.9 * Math.sin(a), 0.16, { f: '#000' }); }
}
function roseta(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.18, cx = x + w / 2, cy = y + h / 2, R = Math.min(w, h) / 2 - 0.4, n = r.int(10, 16), ri = R * 0.38;
  for (let i = 0; i < n; i++) {
    c.save(); c.translate(cx, cy); c.rotate(TAU * i / n);
    c.beginPath(); c.moveTo(ri, 0); c.quadraticCurveTo((ri + R) / 2, -R * 0.22, R, 0); c.quadraticCurveTo((ri + R) / 2, R * 0.22, ri, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.2);
    lin(c, ri + 0.4, 0, R - 0.5, 0, lw * 0.7); if (i % 2) for (let t = ri + 0.8; t < R - 0.8; t += 0.6) lin(c, t, 0, t + 0.3, -0.45 * (1 - (t - ri) / (R - ri)) - 0.1, 0.09);
    c.restore();
  }
  const m = 70, Rm = ri * 0.95; for (let i = 1; i <= m; i++) { const rr = Rm * Math.sqrt(i / m), a = i * 2.39996323; circ(c, cx + rr * Math.cos(a), cy + rr * Math.sin(a), 0.08 + 0.17 * rr / Rm, { f: '#000' }); }
  circ(c, cx, cy, ri, { s: '#000', lw });
}
function ramo(c, x, y, w, h, r, o) {
  const vert = h >= w, lw = o.lw ?? 0.2, L = vert ? h : w, Wd = vert ? w : h, n = Math.max(4, Math.floor(L / (Wd * 0.27)));
  const to = (t, s) => (vert ? [x + Wd / 2 + s, y + h - t] : [x + t, y + Wd / 2 + s]), ang = vert ? -PI / 2 : 0, eixo = [];
  for (let i = 0; i <= 40; i++) { const t = L * i / 40; eixo.push(to(t, Math.sin(t * 0.7) * Wd * 0.06)); }
  suave(c, eixo, lw * 1.5);
  for (let i = 0; i < n; i++) {
    const t = L * (0.07 + 0.84 * i / n), lado = i % 2 ? 1 : -1, comp = Wd * 0.46 * (1 - 0.4 * (i / n)), lg = comp * 0.36, [bx, by] = to(t, Math.sin(t * 0.7) * Wd * 0.06);
    c.save(); c.translate(bx, by); c.rotate(ang + lado * 0.95);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(comp * 0.5, -lg, comp, 0); c.quadraticCurveTo(comp * 0.5, lg, 0, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw);
    lin(c, 0, 0, comp * 0.92, 0, lw * 0.7); for (let k = 1; k <= 3; k++) { const p = comp * k / 4.2; lin(c, p, 0, p + comp * 0.12, -lg * 0.55, 0.1); lin(c, p, 0, p + comp * 0.12, lg * 0.55, 0.1); }
    c.restore();
  }
  const [ex, ey] = to(L - 0.4, 0); circ(c, ex, ey, Math.min(0.9, Wd * 0.09), { s: '#000', lw }); circ(c, ex, ey, 0.25, { f: '#000' });
}

// ───────────────────────── máquina e pixel ─────────────────────────
function circuito(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, g = 1.5, iw = Math.max(8, Math.min(w * 0.4, 16)), ih = Math.max(5, Math.min(h * 0.3, 9)), ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
  c.lineJoin = 'miter'; c.lineCap = 'butt';
  c.beginPath(); c.rect(ix, iy, iw, ih); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.6); circ(c, ix + 1.2, iy + 1.2, 0.5, { s: '#000', lw: lw });
  const m = Math.max(2, Math.min(8, Math.floor((iw - 2) / g)));
  for (const lado of [-1, 1]) for (const dir of [-1, 1]) {
    const mm = dir < 0 ? Math.ceil(m / 2) : Math.floor(m / 2);
    for (let k = 0; k < mm; k++) {
      const px = dir < 0 ? ix + 1.2 + k * g : ix + iw - 1.2 - k * g, pyc = lado < 0 ? iy : iy + ih, ypin = pyc + lado * 1.0;
      lin(c, px, pyc, px, ypin, lw * 1.2);
      const alt = (k + 1) * g, ya = ypin + lado * alt, borda = dir < 0 ? x + 0.8 : x + w - 0.8, ch = g * 0.5;
      const pts = [[px, ypin], [px, ya - lado * ch], [px + dir * ch, ya], [borda, ya]];
      if ((lado < 0 && ya < y + 1) || (lado > 0 && ya > y + h - 1)) { c.beginPath(); c.moveTo(px, ypin); c.lineTo(px, lado < 0 ? y + 0.8 : y + h - 0.8); contorno(c, lw); circ(c, px, lado < 0 ? y + 1.2 : y + h - 1.2, 0.5, { s: '#000', lw }); continue; }
      caminho(c, pts); contorno(c, lw); circ(c, borda, ya, 0.55, { s: '#000', lw }); circ(c, borda, ya, 0.15, { f: '#000' });
    }
  }
  for (let k = 0; k < 3; k++) { const px = ix - 3 - k * 0.2, py = iy + 1.5 + k * 1.8; lin(c, ix, py, px, py, lw); }
}
const SPR = [
  ['###########', '#.........#', '#.###.###.#', '#.#.#.#.#.#', '#.###.###.#', '#.........#', '#..#####..#', '###########'],
  ['....#..', '...##..', '...###.', '..####.', '.#####.', '.##.###', '###.###', '.#####.', '..###..'],
  ['....#.#....', '.....#.....', '....###....', '...#####...', '..###.###..', '.####.####.', '###.###.###', '###########'],
  ['....#....', '....#....', '...###...', '...###...', '#########', '...###...', '...###...', '....#....', '....#....'],
  ['..#####..', '.#######.', '#########', '####.####', '###...###', '####.####', '#########', '.#######.', '..#####..'],
  ['...#...', '...#...', '..###..', '..###..', '.#####.', '#######', '#######', '.#####.', '..###..'],
  ['..#####..', '.#.###.#.', '#########', '#.#####.#', '.#######.', '...###...', '...###...', '..#####..'],
  ['...#####...', '.##.....##.', '#...###...#', '#..#####..#', '#...###...#', '.##.....##.', '...#####...'],
];
function pix(c, spr, x, y, s) { const g = Math.min(0.1, s * 0.12); spr.forEach((lin_, j) => [...lin_].forEach((ch, i) => { if (ch === '#') { c.fillStyle = '#000'; c.fillRect(x + i * s + g / 2, y + j * s + g / 2, s - g, s - g); } })); }
function sprites(c, x, y, w, h, r, o) {
  const s = Math.max(0.5, Math.min(o.s ?? 0.95, h / 11)), cel = [], gap = 2.4;
  const cols = Math.max(1, Math.floor((w + gap) / (11 * s + gap))), rows = Math.max(1, Math.floor((h + gap) / (9 * s + gap)));
  const ox = x + (w - (cols * (11 * s + gap) - gap)) / 2, oy = y + (h - (rows * (9 * s + gap) - gap)) / 2;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const spr = SPR[r.int(0, SPR.length - 1)]; const sw = spr[0].length * s, sh = spr.length * s; pix(c, spr, ox + i * (11 * s + gap) + (11 * s - sw) / 2, oy + j * (9 * s + gap) + (9 * s - sh) / 2, s); cel.push(0); }
}
function onda(c, x, y, w, h, r, o) {
  const n = Math.floor(w / 0.9), cy = y + h / 2; let env = 0.35;
  for (let i = 0; i < n; i++) { env = Math.min(1, Math.max(0.1, env + r.entre(-0.24, 0.24))); const a = env * (h / 2 - 0.3), px = x + 0.5 + i * 0.9; lin(c, px, cy - a, px, cy + a, 0.5); }
  lin(c, x, cy, x + w, cy, 0.12);
}
function leds(c, x, y, w, h, r, o) {
  const rows = Math.max(1, Math.floor(h / 2.6)), cols = Math.max(4, Math.floor(w / 2.3)), dx = w / cols, dy = h / rows, rad = Math.min(dx, dy) * 0.32;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const on = r() < (i % 4 === 0 ? 0.55 : 0.28); circ(c, x + (i + 0.5) * dx, y + (j + 0.5) * dy, rad, on ? { f: '#000' } : { s: '#000', lw: 0.16 }); }
}
function espectro(c, x, y, w, h, r, o) {
  const cols = Math.floor(w / 1.3), seg = 0.75, gap = 0.28, nseg = Math.max(2, Math.floor(h / (seg + gap)));
  let v = 0.5;
  for (let i = 0; i < cols; i++) { v = Math.min(1, Math.max(0.08, v + r.entre(-0.28, 0.28))); const k = Math.round(v * nseg); for (let s = 0; s < k; s++) { c.fillStyle = '#000'; c.fillRect(x + 0.25 + i * 1.3, y + h - (s + 1) * (seg + gap), 0.95, seg); } }
}
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function degrade(c, x, y, w, h, r, o) {
  const p = o.p ?? 0.55, rad = r() < 0.5, px = 0.5, nx = Math.floor(w / px), ny = Math.floor(h / px), ang = r.entre(0, TAU);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const u = i / nx, v = j / ny, t = rad ? 1 - Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 1.5) : 0.5 + 0.5 * ((u - 0.5) * Math.cos(ang) + (v - 0.5) * Math.sin(ang)) * 1.8;
    if (t * p * 16 > B4[j & 3][i & 3] + 0.5) c.fillRect(x + i * px, y + j * px, px - 0.05, px - 0.05);
  }
}

// ───────────────────────── padrões de ladrilho ─────────────────────────
function truchet(c, x, y, w, h, r, o) {
  const s = Math.max(2.4, Math.min(o.s ?? 4, Math.min(w, h) / 2.5)), lw = o.lw ?? 0.55, nx = Math.ceil(w / s), ny = Math.ceil(h / s), ox = x + (w - nx * s) / 2, oy = y + (h - ny * s) / 2;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const X = ox + i * s, Y = oy + j * s, f = r() < 0.5; c.lineWidth = lw; c.strokeStyle = '#000'; c.beginPath();
    if (f) { c.arc(X, Y, s / 2, 0, PI / 2); c.moveTo(X + s, Y + s / 2); c.arc(X + s, Y + s, s / 2, PI, PI * 1.5); } else { c.arc(X + s, Y, s / 2, PI / 2, PI); c.moveTo(X + s / 2, Y + s); c.arc(X, Y + s, s / 2, PI * 1.5, TAU); }
    c.stroke();
  }
}

// ───────────────────────── frisos ─────────────────────────
function ondas(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, amp = h * 0.32, per = Math.max(3, h * 1.25), cy = y + h / 2;
  for (const fase of [0, PI]) { c.beginPath(); for (let i = 0; i <= w * 6; i++) { const u = i / 6, py = cy + amp * Math.sin(TAU * u / per + fase); i ? c.lineTo(x + u, py) : c.moveTo(x + u, py); } contorno(c, lw); }
  for (let u = per / 2; u < w; u += per / 2) circ(c, x + u, cy, 0.3, { f: '#000' });
}
function losangos(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, d = Math.min(h - 0.4, 6), passo = d * 1.25, n = Math.max(1, Math.floor((w + passo - d) / passo)), x0 = x + (w - ((n - 1) * passo + d)) / 2, cy = y + h / 2;
  for (let i = 0; i < n; i++) { const cx = x0 + d / 2 + i * passo; poli(c, [[cx, cy - d / 2], [cx + d / 2, cy], [cx, cy + d / 2], [cx - d / 2, cy]], { s: '#000', lw }); if (i % 2) poli(c, [[cx, cy - d / 4], [cx + d / 4, cy], [cx, cy + d / 4], [cx - d / 4, cy]], { f: '#000' }); else circ(c, cx, cy, 0.3, { f: '#000' }); if (i < n - 1) circ(c, cx + passo / 2, cy, 0.22, { f: '#000' }); }
}
function dentes(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.2, t = Math.min(h - 0.6, 3.4), n = Math.floor(w / t), x0 = x + (w - n * t) / 2, cy = y + h / 2;
  for (let i = 0; i < n; i++) { const a = x0 + i * t, up = i % 2 === 0; poli(c, up ? [[a, cy + t / 2], [a + t / 2, cy - t / 2], [a + t, cy + t / 2]] : [[a, cy - t / 2], [a + t / 2, cy + t / 2], [a + t, cy - t / 2]], { s: '#000', lw, f: up ? '#000' : '#fff' }); }
  lin(c, x0, cy + t / 2 + 0.5, x0 + n * t, cy + t / 2 + 0.5, lw * 0.7); lin(c, x0, cy - t / 2 - 0.5, x0 + n * t, cy - t / 2 - 0.5, lw * 0.7);
}

// prancha de micro-organismos: círculos de tamanhos variados, encaixados sem se tocar, como numa prancha de história natural
function prancha(c, x, y, w, h, r, o) {
  const lw = o.lw ?? 0.16, circs = []; let R0 = Math.min(Math.min(w, h) * 0.36, 13);
  for (let k = 0; k < 1400 && R0 >= 1.4; k++) {
    const R = R0 * r.entre(0.86, 1), fw = w - 2 * R - 1, fh = h - 2 * R - 1; if (fw < 0 || fh < 0) { R0 *= 0.9; continue; }
    const px = x + R + 0.5 + r() * fw, py = y + R + 0.5 + r() * fh;
    if (circs.every(([a, b, q]) => Math.hypot(a - px, b - py) > q + R + 0.85)) circs.push([px, py, R]); else if (k % 22 === 21) R0 *= 0.93;
  }
  circs.forEach(([px, py, R]) => {
    if (R >= 3.3) organismo(c, px, py, R, r, r.int(0, 3), lw);
    else if (R >= 2) { circ(c, px, py, R, { s: '#000', lw: lw * 1.3 }); circ(c, px, py, R * 0.5, { s: '#000', lw: lw * 0.8 }); for (let i = 0; i < 6; i++) { const a = TAU * i / 6; lin(c, px + R * 0.5 * Math.cos(a), py + R * 0.5 * Math.sin(a), px + R * Math.cos(a), py + R * Math.sin(a), lw * 0.7); } }
    else circ(c, px, py, R * 0.6, { f: '#000' });
  });
}

export const MOTIVOS = { prancha, micelio, celulas, hexpad, campo, fila, cristal, basalto, corte, topo, sismo, constela, sol, roseta, ramo, circuito, sprites, onda, leds, espectro, degrade, truchet, ondas, losangos, dentes, ...MOTIVOS2 };

// desenha o motivo dentro do retângulo (recortado nele)
export function ornato(nome, c, x, y, w, h, r, o = {}) {
  const f = MOTIVOS[nome]; if (!f) throw new Error('ornato inexistente: ' + nome);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.fillStyle = '#000'; c.setLineDash([]);
  try { f(c, x, y, w, h, r, o); } finally { c.restore(); }
}

// molduras de vinheta; devolve o recuo (mm) que o conteúdo deve respeitar
export const RECUO = { nenhuma: 0, fina: 0.6, dupla: 1.6, grossa: 0.9, tela: 1.3, canto: 1.0 };
export function moldura(c, x, y, w, h, tipo = 'fina', lw = 0.2) {
  c.save(); c.strokeStyle = '#000'; c.setLineDash([]); c.lineJoin = 'miter';
  if (tipo === 'fina') { c.lineWidth = lw; c.strokeRect(x, y, w, h); }
  else if (tipo === 'dupla') { c.lineWidth = lw * 1.7; c.strokeRect(x, y, w, h); c.lineWidth = lw * 0.8; c.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5); }
  else if (tipo === 'grossa') { c.lineWidth = 0.55; c.strokeRect(x + 0.275, y + 0.275, w - 0.55, h - 0.55); }
  else if (tipo === 'tela') {
    const rd = Math.min(1.6, w / 4, h / 4); c.lineWidth = 0.5; c.beginPath(); c.roundRect(x + 0.25, y + 0.25, w - 0.5, h - 0.5, rd); c.stroke();
    c.lineWidth = 0.16; c.beginPath(); c.roundRect(x + 0.95, y + 0.95, w - 1.9, h - 1.9, Math.max(0.2, rd - 0.7)); c.stroke();
  } else if (tipo === 'canto') {
    const k = Math.min(2.2, w / 4, h / 4); c.lineWidth = lw * 1.3;
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([a, b, sx, sy]) => { c.beginPath(); c.moveTo(a + sx * k, b); c.lineTo(a, b); c.lineTo(a, b + sy * k); c.stroke(); });
  }
  c.restore();
}
