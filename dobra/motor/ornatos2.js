// DOBRA.EXE · motivos de preenchimento das estéticas exclusivas da coleção retroativa. Mesma regra de motor/ornatos.js:
// cada motivo recebe (ctx em mm, x, y, w, h, rng, {lw}) e se adapta ao retângulo; o recorte já vem feito.
import { circ, lin, poli, ret, PI, T } from './base.js';

const TAU = PI * 2, cos = Math.cos, sin = Math.sin;
const linha = (c, pts, lw, dash) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); if (dash) c.setLineDash(dash); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); if (dash) c.setLineDash([]); };
const fioAte = (x0, y0, x1, y1, s, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * s * t * (1 - t)]; });

// ───────────────────────── gato ─────────────────────────
function fiacao(c, x, y, w, h, r, o) {   // fios frouxos entre dois postes, com as puxadas que descem de um para o outro
  const lw = o.lw ?? 0.2, n = Math.max(3, Math.min(9, Math.round(h / 2.6))), alto = h > 13, px = alto ? x + w * r.entre(0.24, 0.76) : null, fios = [];
  for (let i = 0; i < n; i++) { const yy = y + h * (0.06 + (alto ? 0.5 : 0.72) * i / Math.max(1, n - 1)), g = i % 3 === 0 ? 1.9 : 1; if (px == null) fios.push([fioAte(x, yy, x + w, yy + r.entre(-0.06, 0.06) * h, h * r.entre(0.1, 0.24)), g]); else { fios.push([fioAte(x, yy + h * 0.1, px, yy, h * r.entre(0.05, 0.14)), g]); fios.push([fioAte(px, yy, x + w, yy + h * 0.1, h * r.entre(0.05, 0.14)), g]); } }
  fios.forEach(([p, g]) => linha(c, p, lw * g));
  for (let k = 0; k < Math.max(1, Math.round(w / 11)); k++) { const a = r.de(fios)[0], i = r.int(4, a.length - 5), [ax, ay] = a[i], q = h * r.entre(0.12, 0.3); c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax + r.entre(-2, 2), ay + q, ax + r.entre(-3, 3), ay + q * 0.8, ax + r.entre(-4, 4), ay + q * 1.5); c.lineWidth = lw * 1.1; c.strokeStyle = '#000'; c.stroke(); poli(c, [[ax - 0.5, ay - 0.3], [ax + 0.5, ay + 0.3], [ax + 0.5, ay - 0.3], [ax - 0.5, ay + 0.3]], { f: '#000' }); }
  if (px != null) { const L = Math.min(2.2, w * 0.05); ret(c, px - L / 2, y, L, h, { f: '#fff', s: '#000', lw: lw * 2 }); for (const k of [0.07, 0.3]) { ret(c, px - Math.min(9, w * 0.22), y + h * k, Math.min(18, w * 0.44), 0.9, { f: '#fff', s: '#000', lw: lw * 1.6 }); for (let i = -2; i <= 2; i++) if (i) ret(c, px + i * Math.min(4, w * 0.1) - 0.45, y + h * k - 1.1, 0.9, 1.1, { f: '#000' }); } for (let q = 0; q < 3; q++) circ(c, px + L * 1.4, y + h * 0.6, 1.9 - q * 0.42, { s: '#000', lw: lw * 1.5 }); }
}
function lajes(c, x, y, w, h, r, o) {   // laje sobre laje: tijolo, janela, caixa d'água e antena
  const lw = o.lw ?? 0.2; let px = x; const base = y + h; while (px < x + w) {
    const bw = Math.min(r.entre(0.5, 1.05) * Math.max(5, Math.min(13, h * 0.7)), x + w - px + 2), bh = h * r.entre(0.32, 0.72), ty = base - bh; ret(c, px, ty, bw, bh, { f: '#fff', s: '#000', lw: lw * 1.7 }); ret(c, px - 0.4, ty - 0.7, bw + 0.8, 0.9, { f: '#000' });
    if (r() < 0.5) for (let j = 0, yy = ty + 1.1; yy < base; yy += 1.0, j++) { lin(c, px, yy, px + bw, yy, lw * 0.6); for (let i = 0; i * 2.2 < bw; i++) { const xx = px + i * 2.2 + (j % 2) * 1.1; if (xx < px + bw) lin(c, xx, yy, xx, yy + 1.0, lw * 0.6); } }
    for (let yy = ty + 1.8; yy < base - 2; yy += 4.2) for (let xx = px + 1.2; xx < px + bw - 2; xx += 3.4) if (r() < 0.62) { ret(c, xx, yy, 1.7, 2.0, { f: r() < 0.55 ? '#000' : '#fff', s: '#000', lw: lw * 1.2 }); }
    const u = r(); if (u < 0.34) { ret(c, px + bw * 0.2, ty - 3.2, Math.min(4, bw * 0.5), 2.5, { f: '#fff', s: '#000', lw: lw * 1.5 }); lin(c, px + bw * 0.2, ty - 2.4, px + bw * 0.2 + Math.min(4, bw * 0.5), ty - 2.4, lw); } else if (u < 0.72) { const ax = px + bw * 0.6; lin(c, ax, ty, ax, ty - Math.min(6, h * 0.3), lw * 1.3); for (let k = 0; k < 4; k++) lin(c, ax - 1.5 + k * 0.2, ty - 2.2 - k * 0.9, ax + 1.5 - k * 0.2, ty - 2.2 - k * 0.9, lw); }
    px += bw + r.entre(0, 0.8);
  }
  for (let k = 0; k < 2; k++) linha(c, fioAte(x, y + h * (0.05 + k * 0.05), x + w, y + h * (0.09 + k * 0.05), h * (0.1 + k * 0.03)), lw * (1.6 - k * 0.6));
}
function varal(c, x, y, w, h, r, o) {   // pipas presas no fio
  const lw = o.lw ?? 0.2, s = Math.min(h * 0.3, 3.2), n = Math.max(2, Math.floor(w / (s * 3.4))), yy = y + h * 0.2; const f = fioAte(x, yy, x + w, yy, h * 0.14, 40); linha(c, f, lw * 1.6); linha(c, f.map(([a, b]) => [a, b + h * 0.07]), lw * 0.8);
  for (let i = 0; i < n; i++) { const [a, b] = f[Math.round((i + 0.5) / n * 40)], q = s * r.entre(0.75, 1.05), d = r.entre(-0.2, 0.2), P = (u, v) => [a + (u * cos(d) - v * sin(d)) * q, b + q * 0.6 + (u * sin(d) + v * cos(d)) * q], cheia = r() < 0.5; poli(c, [P(0, -1), P(0.74, -0.12), P(0, 1), P(-0.74, -0.12)], { f: '#fff', s: '#000', lw: lw * 1.5 }); poli(c, [P(0, -1), P(0.74, -0.12), P(0, -0.12)], { f: '#000' }); poli(c, [P(0, 1), P(-0.74, -0.12), P(0, -0.12)], { f: cheia ? '#000' : '#fff', s: '#000', lw }); linha(c, [0, 1, 2, 3, 4, 5].map((k) => P((k % 2 ? 0.22 : -0.22) * (k ? 1 : 0), 1 + k * 0.3)), lw); }
}

// ───────────────────────── audiometria ─────────────────────────
function laudo(c, x, y, w, h, r, o) {   // gráfico de limiar: O e X que descem para o agudo
  const lw = o.lw ?? 0.18, nx = Math.max(5, Math.round(w / 5)), ny = Math.max(3, Math.round(h / 4.4)), dx = w / nx, dy = h / ny; for (let i = 0; i <= nx; i++) lin(c, x + i * dx, y, x + i * dx, y + h, i % 2 ? lw * 0.5 : lw * 0.9, i % 2 ? [0.4, 0.5] : null); for (let j = 0; j <= ny; j++) lin(c, x, y + j * dy, x + w, y + j * dy, j % 2 ? lw * 0.5 : lw * 0.9, j % 2 ? [0.4, 0.5] : null);
  const q = Math.min(dx, dy) * 0.3; for (const tipo of [0, 1]) { let v = r.entre(0.14, 0.3) + tipo * 0.12; const pts = []; for (let i = 1; i < nx; i++) { v = Math.min(0.92, Math.max(0.08, v + r.entre(-0.03, 0.16) * (i > nx * 0.5 ? 1.35 : 0.6))); pts.push([x + i * dx, y + v * h]); } linha(c, pts, lw * 1.5, tipo ? [1.1, 0.7] : null); pts.forEach(([a, b]) => { if (tipo) { lin(c, a - q, b - q, a + q, b + q, lw * 2); lin(c, a - q, b + q, a + q, b - q, lw * 2); } else circ(c, a, b, q, { f: '#fff', s: '#000', lw: lw * 2 }); }); }
}
function degraus(c, x, y, w, h, r, o) {   // o volume sobe degrau por degrau
  const n = Math.max(6, Math.floor(w / 2.1)), dx = w / n, inv = r() < 0.5; for (let i = 0; i < n; i++) { const u = (inv ? n - 1 - i : i) / (n - 1), a = h * (0.12 + 0.86 * u); ret(c, x + i * dx + dx * 0.16, y + h - a, dx * 0.68, a, i % 2 ? { f: '#000' } : { f: '#fff', s: '#000', lw: (o.lw ?? 0.18) * 1.4 }); }
}
function tompuro(c, x, y, w, h, r, o) {   // o mesmo tom cada vez mais fraco
  const lw = o.lw ?? 0.18, n = Math.max(1, Math.min(7, Math.round(h / 5))), dy = h / n, cic = Math.max(3, w / 4.2); for (let k = 0; k < n; k++) { const cy = y + dy * (k + 0.5), a = dy * 0.46 * (n === 1 ? 1 : 1 - k / n), pts = []; for (let i = 0; i <= w * 5; i++) { const u = i / (w * 5); pts.push([x + u * w, cy + a * (n === 1 ? Math.exp(-2.2 * u) : 1) * sin(TAU * cic * u)]); } linha(c, pts, lw * (2.1 - 1.1 * k / n)); }
}

// ───────────────────────── esporada ─────────────────────────
function leque(c, x, y, w, h, r, o) {   // lamelas: raios de um pé que ficou fora do quadro
  const lw = o.lw ?? 0.18, lado = r.int(0, 3), D = Math.hypot(w, h), [px, py] = [[x + w * r.entre(0.2, 0.8), y + h + h * 0.18], [x + w * r.entre(0.2, 0.8), y - h * 0.18], [x - w * 0.12, y + h * r.entre(0.3, 0.7)], [x + w * 1.12, y + h * r.entre(0.3, 0.7)]][lado], n = 150; let a0 = r() * TAU;
  for (let i = 0; i < n; i++) { const a = a0 + TAU * i / n, k = i % 4 === 0 ? 0.1 : i % 2 === 0 ? 0.3 : 0.52, R0 = D * k * r.entre(0.92, 1.08), R1 = D * 1.6; lin(c, px + R0 * cos(a), py + R0 * sin(a), px + R1 * cos(a), py + R1 * sin(a), lw * (i % 4 === 0 ? 1.9 : 1.1)); }
}
function chuvaesporos(c, x, y, w, h, r, o) {   // esporos que caem e juntam embaixo
  const n = Math.round(w * h / 5.2); for (let i = 0; i < n; i++) { const v = Math.pow(r(), 0.55), q = r.entre(0.28, 0.62), a = r.entre(-0.7, 0.7); c.beginPath(); c.ellipse(x + r() * w, y + v * h, q * 1.35, q * 0.85, a, 0, TAU); if (r() < 0.6) { c.fillStyle = '#000'; c.fill(); } else { c.fillStyle = '#fff'; c.fill(); c.lineWidth = o.lw ?? 0.18; c.strokeStyle = '#000'; c.stroke(); } }
}
function fitasolta(c, x, y, w, h, r, o) {   // fita que escapou do cassete
  const lw = o.lw ?? 0.18, n = Math.max(2, Math.round(h / 4)), pts = []; const voltas = Math.max(2, Math.round(w / 7)); for (let i = 0; i <= voltas * 26; i++) { const u = i / (voltas * 26), t = u * voltas * TAU; pts.push([x + w * (0.02 + 0.96 * u) + sin(t) * Math.min(w * 0.09, 3.4), y + h / 2 + cos(t * 1.0 + 0.5 * sin(t * 0.31)) * h * (0.24 + 0.18 * sin(t * 0.37 + n))]); }
  linha(c, pts, lw * 6.5); c.strokeStyle = '#fff'; c.lineWidth = lw * 3.6; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); linha(c, pts, lw * 0.8);
}

// ───────────────────────── comanda ─────────────────────────
function toalha(c, x, y, w, h, r, o) {   // toalha xadrez: vazio, listra deitada, listra em pé e o cruzamento preto
  const s = Math.max(1.8, Math.min(3.4, Math.min(w, h) / 3)), nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1, ox = x + (w - nx * s) / 2, oy = y + (h - ny * s) / 2, k = Math.max(3, Math.round(s / 0.62)), lw = s / k * 0.5;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = ox + i * s, Y = oy + j * s; if (i % 2 && j % 2) ret(c, X, Y, s, s, { f: '#000' }); else if (i % 2) for (let q = 0; q < k; q++) ret(c, X, Y + (q + 0.25) * s / k, s, lw, { f: '#000' }); else if (j % 2) for (let q = 0; q < k; q++) ret(c, X + (q + 0.25) * s / k, Y, lw, s, { f: '#000' }); }
}
function riscos(c, x, y, w, h, r, o) {   // fundo do prato, riscado de faca
  const lw = o.lw ?? 0.2, D = Math.max(w, h), px = x + w * r.entre(0.35, 0.65), py = y + h * r.entre(0.35, 0.65); for (const q of [0.98, 0.93, 0.62, 0.585]) circ(c, px, py, D * q * 0.62, { s: '#000', lw: lw * (q === 0.98 ? 2.4 : 1) }); const n = Math.round(10 + D * 0.7); let a = r() * PI;
  for (let i = 0; i < n; i++) { if (r() < 0.3) a = r() * PI; const b = a + r.entre(-0.16, 0.16), q = Math.sqrt(r()) * D * 0.33, t = r() * TAU, cx = px + q * cos(t), cy = py + q * sin(t), L = r.entre(0.05, 0.2) * D; poli(c, [[cx - L * cos(b), cy - L * sin(b)], [cx - lw * sin(b) * r.entre(0.6, 1.5), cy + lw * cos(b) * r.entre(0.6, 1.5)], [cx + L * cos(b), cy + L * sin(b)], [cx + lw * 0.4 * sin(b), cy - lw * 0.4 * cos(b)]], { f: '#000' }); }
}
function tampas(c, x, y, w, h, r, o) {   // tampinhas em fila
  const d = Math.min(h * 0.92, 6.4), nx = Math.max(1, Math.floor(w / (d * 1.1))), ny = Math.max(1, Math.floor(h / (d * 1.06))), gx = w / nx, gy = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const px = x + (i + 0.5) * gx, py = y + (j + 0.5) * gy, R = d / 2, n = 21, g = r() * TAU, cheia = r() < 0.45; c.beginPath(); for (let k = 0; k < n; k++) { const a = g + TAU * k / n, b = g + TAU * (k + 1) / n, m = (a + b) / 2; k || c.moveTo(px + R * 0.84 * cos(a), py + R * 0.84 * sin(a)); c.quadraticCurveTo(px + R * 1.08 * cos(m), py + R * 1.08 * sin(m), px + R * 0.84 * cos(b), py + R * 0.84 * sin(b)); } c.closePath(); c.fillStyle = '#000'; c.fill(); circ(c, px, py, R * 0.72, { f: '#fff' }); if (cheia) circ(c, px, py, R * 0.58, { f: '#000' }); else { circ(c, px, py, R * 0.6, { s: '#000', lw: o.lw ?? 0.18 }); c.save(); c.beginPath(); c.arc(px, py, R * 0.6, 0, TAU); c.clip(); const b = r() * TAU; c.translate(px, py); c.rotate(b); linha(c, [[-R, R * 0.12], [-R * 0.16, -R * 0.06], [R * 0.14, R * 0.12], [R, -R * 0.06]], (o.lw ?? 0.18) * 1.7); for (let k = 1; k < 3; k++) lin(c, -R * 0.4, R * (0.14 + k * 0.13), R * (0.24 - k * 0.1), R * (0.14 + k * 0.13), (o.lw ?? 0.18) * 0.8); c.restore(); } }
}
function conta(c, x, y, w, h, r, o) {   // conta de botequim: cinco em cinco, a lápis
  const lw = Math.max(0.24, (o.lw ?? 0.2) * 1.4), a = Math.min(h * 0.8, 5), g = a * 0.24, gw = g * 3 + a * 0.62, nx = Math.max(1, Math.floor(w / gw)), ny = Math.max(1, Math.floor(h / (a * 1.3))), ox = x + (w - nx * gw) / 2 + a * 0.24, oy = y + (h - ny * a * 1.3) / 2 + a * 0.15; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = ox + i * gw, Y = oy + j * a * 1.3, k = i === nx - 1 && j === ny - 1 ? r.int(1, 4) : 5; for (let q = 0; q < Math.min(4, k); q++) lin(c, X + q * g + r.entre(-0.12, 0.12), Y + r.entre(-0.2, 0.2), X + q * g + r.entre(-0.16, 0.16), Y + a + r.entre(-0.2, 0.2), lw); if (k === 5) lin(c, X - g * 0.8, Y + a * 0.82, X + g * 3.8, Y + a * 0.16, lw); }
}

// ───────────────────────── mancha ─────────────────────────
function borrao(c, x, y, w, h, r, o) {   // uma mancha e o seu espelho
  const cx = x + w / 2, cy = y + h / 2, A = w * 0.47, B = h * 0.47, f = [r() * 6, r() * 6, r() * 6, r() * 6], k = [r.int(2, 4), r.int(5, 8), r.int(9, 14), r.int(15, 21)], dir = []; for (let i = 0; i <= 90; i++) { const t = -PI / 2 + PI * i / 90, q = Math.max(0.14, 0.6 + 0.21 * sin(k[0] * t + f[0]) + 0.12 * sin(k[1] * t + f[1]) + 0.06 * sin(k[2] * t + f[2]) + 0.03 * sin(k[3] * t + f[3])); dir.push([Math.min(0.99, q * cos(t) * 1.12), q * sin(t) * 1.05]); }
  c.beginPath(); dir.forEach(([a, b], i) => (i ? c.lineTo(cx + a * A, cy + b * B) : c.moveTo(cx + a * A, cy + b * B))); dir.slice().reverse().forEach(([a, b]) => c.lineTo(cx - a * A, cy + b * B)); c.closePath(); c.fillStyle = '#000'; c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const a = r.entre(0.12, 0.42) * A, b = r.entre(-0.45, 0.45) * B, p = r.entre(0.04, 0.12) * A, q = r.entre(0.05, 0.14) * B, g = r.entre(-0.6, 0.6); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * a, cy + b, p, q, s * g, 0, TAU); c.fill(); } }
  c.save(); c.beginPath(); c.rect(x, y, w, h); dir.forEach(([a, b], i) => (i ? c.lineTo(cx + a * A, cy + b * B) : c.moveTo(cx + a * A, cy + b * B))); dir.slice().reverse().forEach(([a, b]) => c.lineTo(cx - a * A, cy + b * B)); c.closePath(); c.clip('evenodd'); for (let i = 0; i < 16; i++) { const t = r.entre(-PI / 2, PI / 2), q = r.entre(0.72, 1.04), d = r.entre(0.12, 0.75); for (const s of [-1, 1]) circ(c, cx + s * q * cos(t) * A, cy + q * sin(t) * B, d, { f: '#000' }); } c.restore();
}
function gotas(c, x, y, w, h, r, o) {   // pingos espelhados numa linha de dobra
  const cy = y + h / 2; lin(c, x, cy, x + w, cy, (o.lw ?? 0.18) * 0.8, [0.6, 0.5]); let px = x + h * 0.2; while (px < x + w) {
    const R = Math.min(h * 0.19, 2.6) * r.entre(0.35, 1.05), n = 34, z = []; let v = 1; for (let q = 0; q < n; q++) { v = r() < 0.2 ? r.entre(1.15, 1.62) : 0.86 + (v - 0.86) * 0.35 + r.entre(-0.06, 0.06); z.push(R * v); } px += R * 1.3; if (px + R > x + w) break;
    for (const s of [-1, 1]) { const oy = cy + s * (R * 1.5 + 0.3); c.beginPath(); for (let q = 0; q <= n; q++) { const t = TAU * (q % n) / n, m = TAU * (q + 0.5) / n, k = z[q % n], kk = (k + z[(q + 1) % n]) / 2; q ? c.quadraticCurveTo(px + k * cos(t), oy + s * k * sin(t), px + kk * cos(m), oy + s * kk * sin(m)) : c.moveTo(px + kk * cos(m), oy + s * kk * sin(m)); } c.closePath(); c.fillStyle = '#000'; c.fill(); }
    for (let q = 0; q < 3; q++) { const t = r() * TAU, k = R * r.entre(1.5, 2.1), d = r.entre(0.1, 0.26); for (const s of [-1, 1]) if (Math.abs(R * 1.5 + 0.3 + k * sin(t)) < h / 2 && R * 1.5 + 0.3 + k * sin(t) > 0.3) circ(c, px + k * cos(t), cy + s * (R * 1.5 + 0.3 + k * sin(t)), d, { f: '#000' }); } px += R * 1.3 + r.entre(0.6, 2.2);
  }
}

// ───────────────────────── mimeógrafo ─────────────────────────
const SE = 'Special Elite';
function datilo(c, x, y, w, h, r, o) {   // barra de máquina de escrever: sinais repetidos, uma fileira de cada
  const t = 2.7, dx = 1.62, dy = 2.9, nx = Math.max(3, Math.floor(w / dx)), ny = Math.max(1, Math.floor(h / dy)), ox = x + (w - nx * dx) / 2, oy = y + (h - ny * dy) / 2, P = r.embaralha([['x', '.'], ['=', '='], ['o', '-'], ['*', ' '], ['/', '/'], ['+', '-'], ['x', 'o'], ['.', ':']]); for (let j = 0; j < ny; j++) { const p = P[j % P.length]; for (let i = 0; i < nx; i++) { const ch = p[(i + j) % 2]; if (ch !== ' ') T(c, ch, ox + i * dx + r.entre(-0.06, 0.06), oy + j * dy + 2.1 + r.entre(-0.1, 0.1), { f: SE, t: r() < 0.1 ? t * 1.04 : t }); } }
}
function carteiras(c, x, y, w, h, r, o) {   // sala de aula: carteiras em fila, uma vazia aqui e ali
  const lw = (o.lw ?? 0.2) * 1.4, s = Math.min(Math.max(5.2, h / Math.max(1, Math.round(h / 9))), h * 0.98), nx = Math.max(1, Math.floor(w / (s * 1.06))), ny = Math.max(1, Math.floor(h / s)), gx = w / nx, gy = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = x + i * gx + gx / 2 - s * 0.42, Y = y + j * gy + gy / 2 + s * 0.38, u = s * 0.84; lin(c, X, Y, X + u * 0.1, Y - u * 0.86, lw * 1.4); lin(c, X + u * 0.06, Y - u * 0.4, X + u * 0.44, Y - u * 0.4, lw * 1.6); lin(c, X + u * 0.42, Y - u * 0.4, X + u * 0.46, Y, lw); poli(c, [[X + u * 0.36, Y - u * 0.62], [X + u * 0.92, Y - u * 0.62], [X + u * 1.0, Y - u * 0.54], [X + u * 0.44, Y - u * 0.54]], r() < 0.7 ? { f: '#000' } : { f: '#fff', s: '#000', lw }); lin(c, X + u * 0.92, Y - u * 0.56, X + u * 0.96, Y, lw); lin(c, X + u * 0.03, Y - u * 0.7, X + u * 0.12, Y - u * 0.7, lw * 2.2); }
}
function mapaurbano(c, x, y, w, h, r, o) {   // croqui de aula: a rua, o quarteirão e a seta
  const lw = o.lw ?? 0.2; const corta = (a, b, p, q, n) => { if (n <= 0 || p < 5 || q < 5) { const e = 0.6, k = r(); if (k < 0.3) { c.save(); c.beginPath(); c.rect(a + e, b + e, p - 2 * e, q - 2 * e); c.clip(); for (let z = -q; z < p; z += 1.0) lin(c, a + z, b + q, a + z + q, b, lw * 0.8); c.restore(); } else if (k < 0.42) ret(c, a + e, b + e, p - 2 * e, q - 2 * e, { f: '#000' }); ret(c, a + e, b + e, p - 2 * e, q - 2 * e, { s: '#000', lw: lw * 1.3 }); return; } const f = r.entre(0.34, 0.66); if (p > q) { corta(a, b, p * f, q, n - 1); corta(a + p * f, b, p * (1 - f), q, n - 1); } else { corta(a, b, p, q * f, n - 1); corta(a, b + q * f, p, q * (1 - f), n - 1); } }; corta(x, y, w, h, 5);
}

// ───────────────────────── vidro ─────────────────────────
function chuva(c, x, y, w, h, r, o) {   // água que desce pelo vidro
  const lw = o.lw ?? 0.2, n = Math.max(3, Math.round(w / 2.6)); for (let i = 0; i < n; i++) { const px = x + (i + r.entre(0.2, 0.8)) * w / n, y0 = y + r.entre(-0.2, 0.55) * h, L = r.entre(0.2, 0.62) * h, k = r.entre(0.34, 0.7); poli(c, [[px - lw * 0.6, y0], [px + lw * 0.6, y0], [px + lw, y0 + L - 2 * k], [px + k, y0 + L], [px + k * 0.5, y0 + L + k * 0.8], [px - k * 0.5, y0 + L + k * 0.8], [px - k, y0 + L], [px - lw, y0 + L - 2 * k]], { f: '#000' }); } for (let i = 0; i < w * h / 16; i++) circ(c, x + r() * w, y + r() * h, r.entre(0.1, 0.34), r() < 0.5 ? { f: '#000' } : { s: '#000', lw: lw * 0.8 });
}
function luzes(c, x, y, w, h, r, o) {   // a cidade fora de foco: bolas de luz em linha
  const lw = o.lw ?? 0.2, B = []; const M = Math.min(w, h) * 0.3; for (let i = 0; i < 160 && B.length < Math.max(4, w * h / 26); i++) { const R = r.entre(0.35, 1) * Math.min(5.4, Math.max(1.4, M)), a = x + r.entre(0.02, 0.98) * w, b = y + r.entre(0.02, 0.98) * h; if (B.every(([p, q, z]) => Math.hypot(p - a, q - b) > (z + R) * 0.86)) B.push([a, b, R]); } B.forEach(([a, b, R], i) => { c.save(); c.beginPath(); c.arc(a, b, R, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip(); const p = [0.62, 0.9, 1.3][i % 3]; for (let yy = b - R; yy < b + R; yy += p) lin(c, a - R, yy, a + R, yy, p * 0.42); c.restore(); circ(c, a, b, R, { s: '#000', lw: lw * 1.3 }); });
}
function rota(c, x, y, w, h, r, o) {   // o itinerário: linha grossa com dobras de 45 graus e os pontos
  const lw = Math.min(1.5, Math.max(0.8, h * 0.09)), n = Math.max(2, Math.round(w / Math.max(9, h * 0.6))), m = lw * 1.8, nv = (k) => y + m + (h - 2 * m) * k; let py = nv(r.entre(0.2, 0.8)), px = x; const pts = [[px, py]], pontos = []; for (let i = 0; i < n; i++) { const X1 = x + w * (i + 1) / n, ty = h < 7 ? y + h / 2 : nv(r()), d = Math.min(Math.abs(ty - py), (X1 - px) * 0.7), sy = Math.sign(ty - py) * d, xm = px + (X1 - px - d) * 0.5; pontos.push([(px + xm) / 2, py]); pts.push([xm, py], [xm + d, py + sy], [X1, py + sy]); pontos.push([(xm + d + X1) / 2, py + sy]); px = X1; py += sy; } c.lineJoin = 'miter'; linha(c, pts, lw * 1.7); c.strokeStyle = '#fff'; c.lineWidth = lw * 0.5; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); pontos.forEach(([a, b], i) => circ(c, a, b, lw * (i % 3 ? 0.85 : 1.2), { f: '#fff', s: '#000', lw: lw * 0.45 }));
}

// ───────────────────────── tábua de maré ─────────────────────────
function pixmar(c, x, y, w, h, r, o) {   // ondas em pixel, mais cheias embaixo
  const s = Math.max(0.55, Math.min(0.95, h / 7)), nx = Math.floor(w / s), ny = Math.floor(h / s), ox = x + (w - nx * s) / 2, oy = y + (h - ny * s) / 2, g = s * 0.1; c.fillStyle = '#000'; const f = [r() * 6, r() * 6]; for (let i = 0; i < nx; i++) { const topo = ny * (0.3 + 0.14 * sin(i * s * 0.34 + f[0]) + 0.08 * sin(i * s * 0.9 + f[1])); for (let j = 0; j < ny; j++) { const d = j - Math.floor(topo); if (d < 0) continue; const on = d < 1.5 || (d > 2 && ((i + (Math.floor(d / 2) % 2) * 2) % 4 < Math.min(3, 1 + d / ny * 3)) && d % 2 < 1); if (on) c.fillRect(ox + i * s + g / 2, oy + j * s + g / 2, s - g, s - g); } }
}
function raizes(c, x, y, w, h, r, o) {   // raízes-escora do mangue: a de fora sai mais do alto e abre mais
  const lw = o.lw ?? 0.2, n = Math.max(1, Math.round(w / Math.max(10, h * 1.05))), chao = y + h * 0.88, m = h < 9 ? 3 : 4;
  for (let k = 0; k < n; k++) { const px = x + w * (k + r.entre(0.42, 0.58)) / n, tr = Math.max(0.5, Math.min(1.7, h * 0.07)), S = w / n * 0.47; for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const u = (i + 1) / m, d = S * u * r.entre(0.88, 1.04), y0 = y + h * (0.56 - 0.44 * u) + r.entre(-0.03, 0.03) * h, y1 = chao - r.entre(0, 0.05) * h, kx = r.entre(0.5, 0.72); c.beginPath(); c.moveTo(px + s * tr * 0.3, y0); c.bezierCurveTo(px + s * d * kx, y0 + h * 0.01, px + s * d * 0.98, y0 + (y1 - y0) * 0.32, px + s * d, y1); c.lineWidth = Math.max(lw * 1.6, lw * (4.2 - i * 0.5) * Math.min(1, h / 12)); c.strokeStyle = '#000'; c.stroke(); if (i > 0 && r() < 0.6) { const q = s * d * 0.9; c.beginPath(); c.moveTo(px + q * 0.82, y0 + (y1 - y0) * 0.2); c.quadraticCurveTo(px + q * 0.74, y0 + (y1 - y0) * 0.5, px + s * (d - S / m * 0.5), y1); c.lineWidth = lw * 1.5; c.stroke(); } } poli(c, [[px - tr * 0.5, y], [px + tr * 0.5, y], [px + tr * 0.36, y + h * 0.62], [px, y + h * 0.7], [px - tr * 0.36, y + h * 0.62]], { f: '#000' }); }
  for (let j = 0; j < 3; j++) { const yy = chao + j * h * 0.045; lin(c, x, yy, x + w, yy, lw * (2 - j * 0.6), j ? [2.2 + j, 0.9] : null); }
}
function tabuamare(c, x, y, w, h, r, o) {   // a curva da maré com a régua de horas
  const lw = o.lw ?? 0.2, base = y + h * 0.86, n = Math.max(1, Math.round(w / Math.max(12, h * 1.6))), f = r() * 6, H = (u) => 0.5 + 0.42 * sin(TAU * n * u + f), pts = []; for (let i = 0; i <= 120; i++) pts.push([x + w * i / 120, base - (h * 0.76) * H(i / 120)]); const nb = Math.floor(w / 1.15); for (let i = 0; i < nb; i++) { const u = (i + 0.5) / nb, t = base - h * 0.76 * H(u); if (i % 2 === 0) lin(c, x + u * w, t + 0.5, x + u * w, base, lw * 1.1); } linha(c, pts, lw * 2.6); lin(c, x, base, x + w, base, lw * 1.6); for (let i = 0; i <= n * 6; i++) lin(c, x + w * i / (n * 6), base, x + w * i / (n * 6), base + (i % 3 ? 0.6 : 1.2), lw);
}

export const MOTIVOS2 = { fiacao, lajes, varal, laudo, degraus, tompuro, leque, chuvaesporos, fitasolta, toalha, riscos, tampas, conta, borrao, gotas, datilo, carteiras, mapaurbano, chuva, luzes, rota, pixmar, raizes, tabuamare };

// tema de preenchimento de cada estética exclusiva (formato de motor/enche.js)
const NAR = 'Archivo Narrow';
export const TEMAS2 = {
  gato: {
    pEmb: 1, lw: 0.2, mx: 9.3, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'fina', pDet: 0.35, mao: { tremor: 0.05, pressao: 0.22 },
    fam: { pequeno: ['varal', 'fiacao'], cena: ['fiacao', 'lajes', 'lajes', 'varal'], friso: ['varal', 'fiacao', 'fiacao'], coluna: ['fiacao', 'lajes'] },
    verso: { f: NAR, w: 700, i: false, ent: 1.18, tmax: 4.4 }, titulo: { f: 'Anton', w: 400, caps: true, sp: 0.01 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
  audiometria: {
    pEmb: 1, lw: 0.18, mx: 8.2, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'fina', pDet: 0.25, mao: { tremor: 0.02, pressao: 0.08 },
    fam: { pequeno: ['degraus', 'tompuro'], cena: ['laudo', 'tompuro', 'laudo'], friso: ['degraus', 'tompuro', 'degraus'], coluna: ['tompuro', 'degraus'] },
    verso: { f: NAR, w: 700, i: false, ent: 1.18, tmax: 4.4 }, titulo: { f: 'Anton', w: 400, caps: true, sp: 0.01 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
  esporada: {
    pEmb: 1, lw: 0.17, mx: 9.2, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'nenhuma', pDet: 0.45, mao: { tremor: 0.07, pressao: 0.3 },
    fam: { pequeno: ['chuvaesporos', 'leque', 'micelio'], cena: ['micelio', 'leque', 'chuvaesporos', 'fitasolta'], friso: ['fitasolta', 'chuvaesporos', 'fitasolta'], coluna: ['chuvaesporos', 'micelio', 'leque'] },
    verso: { f: 'Covered By Your Grace', w: 400, i: false, ent: 1.02, tmax: 5.6 }, titulo: { f: 'Covered By Your Grace', w: 400, caps: true, sp: 0.01 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
  comanda: {
    pEmb: 1, mx: 8.4, lw: 0.22, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'fina', pDet: 0.35, pesados: ['toalha'], mao: { tremor: 0.06, pressao: 0.28 },
    fam: { pequeno: ['toalha', 'riscos', 'tampas'], cena: ['riscos', 'toalha', 'conta'], friso: ['tampas', 'conta', 'toalha'], coluna: ['toalha', 'conta'] },
    verso: { f: 'Special Elite', w: 400, i: false, ent: 1.2, tmax: 3.7 }, titulo: { f: 'Alfa Slab One', w: 400, caps: true, sp: 0 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Special Elite',
  },
  mancha: {
    pEmb: 1, mx: 9.6, lw: 0.18, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.55, moldVerso: 'nenhuma', pDet: 0, pesados: ['borrao'], mao: { tremor: 0.04, pressao: 0.2 },
    fam: { pequeno: ['borrao', 'gotas'], cena: ['borrao', 'gotas'], friso: ['gotas'], coluna: ['borrao'] },
    verso: { f: 'Old Standard TT', w: 400, i: true, ent: 1.2, tmax: 4.6 }, titulo: { f: 'Old Standard TT', w: 700, caps: false, sp: 0 }, corpo: { f: 'Old Standard TT', w: 400, i: false }, mono: 'IBM Plex Mono',
  },
  mimeografo: {
    pEmb: 1, lw: 0.2, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.55, moldVerso: 'nenhuma', pDet: 0.3, mao: { tremor: 0.07, pressao: 0.3 },
    fam: { pequeno: ['mapaurbano', 'carteiras', 'datilo'], cena: ['carteiras', 'mapaurbano', 'datilo'], friso: ['datilo', 'carteiras'], coluna: ['mapaurbano', 'datilo'] },
    verso: { f: 'Special Elite', w: 400, i: false, ent: 1.2, tmax: 3.6 }, titulo: { f: 'Special Elite', w: 400, caps: true, sp: 0.02 }, corpo: { f: 'Special Elite', w: 400, i: false }, mono: 'Special Elite',
  },
  vidro: {
    pEmb: 1, lw: 0.2, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'nenhuma', pDet: 0.3, mao: { tremor: 0.03, pressao: 0.16 },
    fam: { pequeno: ['luzes', 'chuva'], cena: ['luzes', 'chuva', 'rota'], friso: ['rota', 'luzes', 'rota'], coluna: ['chuva', 'luzes'] },
    verso: { f: NAR, w: 700, i: false, ent: 1.18, tmax: 4.4 }, titulo: { f: 'Big Shoulders Display', w: 800, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
  mare: {
    pEmb: 1, lw: 0.2, mold: 'nenhuma', moldFriso: 'nenhuma', pVerso: 0.5, moldVerso: 'canto', pDet: 0.3, mao: false,
    fam: { pequeno: ['pixmar', 'raizes'], cena: ['raizes', 'pixmar', 'tabuamare'], friso: ['pixmar', 'tabuamare', 'pixmar'], coluna: ['raizes', 'pixmar'] },
    verso: { f: NAR, w: 700, i: false, ent: 1.18, tmax: 4.3 }, titulo: { f: 'Silkscreen', w: 400, caps: true, sp: 0 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
};
// anel do pôster (formato de motor/moldaposter.js)
export const ESTILOS2 = {
  gato: { mold: 'fina', friso: 'varal', rot: 'tarja', tFicha: 2.25, lw: 0.24 },
  audiometria: { mold: 'canto', friso: 'degraus', rot: 'caixa', tFicha: 2.25, lw: 0.22 },
  esporada: { mold: 'fina', friso: 'fitasolta', rot: 'sub', tFicha: 2.25, lw: 0.2 },
  comanda: { mold: 'fina', friso: 'tampas', rot: 'tarja', tFicha: 2.25, lw: 0.3 },
  mancha: { mold: 'fina', friso: 'gotas', rot: 'sub', tFicha: 2.25, lw: 0.2, romano: true },
  mimeografo: { mold: 'fina', friso: 'datilo', rot: 'sub', tFicha: 2.25, lw: 0.24 },
  vidro: { mold: 'fina', friso: 'rota', rot: 'caixa', tFicha: 2.25, lw: 0.26 },
  mare: { mold: 'canto', friso: 'pixmar', rot: 'caixa', tFicha: 2.25, lw: 0.24 },
};
