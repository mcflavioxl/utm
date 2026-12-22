// DOBRA.EXE · emblemas: pequenos desenhos em traço, cada um dentro de um círculo de raio R, feitos em código (sem imagem).
// Servem para as séries (fileiras de emblemas separados por losangos) que enchem caixas altas e estreitas das páginas
// e as faixas laterais do pôster. Cada estética tem o seu conjunto: micro-organismos, sismologia, tarô, painel de estúdio, ladrilhos.
import { circ, lin, poli, rr, PI, T, ret } from './base.js';
import { organismo, estrela4, ornato } from './ornatos.js';
import { LACRE } from '../dados/fixos.js';
import { EMB2 } from './emblemas2.js';

const TAU = PI * 2, cos = Math.cos, sin = Math.sin;
const contorno = (c, lw, cor = '#000') => { c.lineWidth = lw; c.strokeStyle = cor; c.stroke(); };
const dentro = (c, cx, cy, R, f) => { c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); try { f(); } finally { c.restore(); } };
function ondulada(c, x0, x1, y, amp, per, fase, lw) {
  c.beginPath(); const n = Math.max(8, Math.round((x1 - x0) / 0.25));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, yy = y + amp * sin(TAU * (x - x0) / per + fase); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
  contorno(c, lw);
}

// ───────────────────────── micrografia ─────────────────────────
function foram(c, cx, cy, R, r, lw) { // foraminífero: câmaras que crescem em espiral
  const n = 10, ch = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { const th = i * 0.82, rho = R * 0.085 * Math.exp(0.2 * i), q = rho * 0.64 + 0.15, a = rho * cos(th), b = rho * sin(th); ch.push([a, b, q]); x0 = Math.min(x0, a - q); x1 = Math.max(x1, a + q); y0 = Math.min(y0, b - q); y1 = Math.max(y1, b + q); }
  const k = (2 * R * 0.94) / Math.max(x1 - x0, y1 - y0), ox = cx - k * (x0 + x1) / 2, oy = cy - k * (y0 + y1) / 2;
  for (let i = n - 1; i >= 0; i--) { const [a, b, q] = ch[i]; circ(c, ox + k * a, oy + k * b, k * q, { f: '#fff', s: '#000', lw: i === n - 1 ? lw * 1.5 : lw }); }
  const [a, b, q] = ch[n - 1]; for (let i = 0; i < 9; i++) { const t = TAU * i / 9 + 0.4; circ(c, ox + k * (a + q * 0.72 * cos(t)), oy + k * (b + q * 0.72 * sin(t)), 0.09, { f: '#000' }); }
}
function espora(c, cx, cy, R, r, lw) { // grão com espinhos arrematados por bolinhas
  const n = 22, Rb = R * 0.58;
  for (let i = 0; i < n; i++) { const a = TAU * i / n; lin(c, cx + Rb * cos(a), cy + Rb * sin(a), cx + R * 0.92 * cos(a), cy + R * 0.92 * sin(a), lw); circ(c, cx + R * 0.96 * cos(a), cy + R * 0.96 * sin(a), 0.17, { f: '#000' }); }
  circ(c, cx, cy, Rb, { f: '#fff', s: '#000', lw: lw * 1.6 }); circ(c, cx, cy, Rb * 0.72, { s: '#000', lw });
  for (let i = 0; i < 3; i++) { const a = TAU * i / 3 + 0.5; circ(c, cx + Rb * 0.38 * cos(a), cy + Rb * 0.38 * sin(a), Rb * 0.15, { s: '#000', lw }); }
}
function espicula(c, cx, cy, R, r, lw) { // espícula de esponja: três eixos cruzados com nós
  const a0 = r.entre(0, 1);
  for (let i = 0; i < 3; i++) {
    const a = a0 + PI * i / 3, dx = cos(a), dy = sin(a); lin(c, cx - dx * R * 0.86, cy - dy * R * 0.86, cx + dx * R * 0.86, cy + dy * R * 0.86, lw * 1.4);
    for (const s of [-1, 1]) {
      circ(c, cx + s * dx * R * 0.9, cy + s * dy * R * 0.9, R * 0.1, { f: '#fff', s: '#000', lw });
      for (const t of [0.4, 0.65]) { const px = cx + s * dx * R * t, py = cy + s * dy * R * t; lin(c, px - dy * R * 0.09, py + dx * R * 0.09, px + dy * R * 0.09, py - dx * R * 0.09, lw); }
    }
  }
  circ(c, cx, cy, R * 0.15, { f: '#fff', s: '#000', lw });
}
function volvox(c, cx, cy, R, r, lw) { // colônia esférica: coroa de células com filhotes por dentro
  circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 1.4 });
  for (let i = 0; i < 16; i++) { const a = TAU * i / 16; circ(c, cx + R * 0.8 * cos(a), cy + R * 0.8 * sin(a), R * 0.115, { s: '#000', lw }); circ(c, cx + R * 0.8 * cos(a), cy + R * 0.8 * sin(a), 0.1, { f: '#000' }); }
  for (let i = 0; i < 3; i++) { const a = TAU * i / 3 + 0.9, px = cx + R * 0.34 * cos(a), py = cy + R * 0.34 * sin(a); circ(c, px, py, R * 0.25, { s: '#000', lw }); for (let k = 0; k < 7; k++) { const b = TAU * k / 7; circ(c, px + R * 0.15 * cos(b), py + R * 0.15 * sin(b), 0.08, { f: '#000' }); } }
}
const org = (tipo) => (c, cx, cy, R, r, lw) => organismo(c, cx, cy, R, r, tipo, lw);

// ───────────────────────── sismograma ─────────────────────────
function epicentro(c, cx, cy, R, r, lw) {
  for (let k = 1; k <= 4; k++) circ(c, cx, cy, R * 0.97 * k / 4, { s: '#000', lw: k === 4 ? lw * 1.6 : lw, dash: k === 3 ? [0.55, 0.6] : undefined });
  for (let i = 0; i < 4; i++) { const a = PI / 2 * i; lin(c, cx + R * 0.22 * cos(a), cy + R * 0.22 * sin(a), cx + R * 0.72 * cos(a), cy + R * 0.72 * sin(a), lw); }
  estrela4(c, cx, cy, R * 0.2);
}
function frentes(c, cx, cy, R, r, lw) { // frentes de onda saindo de um ponto, com estação no alto
  dentro(c, cx, cy, R, () => {
    const ox = cx, oy = cy + R * 0.62;
    for (let k = 1; k <= 5; k++) { c.beginPath(); c.arc(ox, oy, R * 0.3 * k, -PI * 0.92, -PI * 0.08); contorno(c, k % 2 ? lw : lw * 1.4); }
    poli(c, [[ox, oy - R * 0.12], [ox + R * 0.12, oy + R * 0.1], [ox - R * 0.12, oy + R * 0.1]], { f: '#000' });
  });
  circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 1.4 });
}
function estratos(c, cx, cy, R, r, lw) { // camadas deslocadas por uma falha
  dentro(c, cx, cy, R, () => {
    const ph = r.entre(0, 6), sh = R * 0.2;
    for (let k = -5; k <= 5; k++) { const y = cy + k * R * 0.19; ondulada(c, cx - R, cx - R * 0.06, y, R * 0.045, R * 0.7, ph + k, lw); ondulada(c, cx + R * 0.06, cx + R, y + sh, R * 0.045, R * 0.7, ph + k + 1.7, lw); }
    lin(c, cx + R * 0.16, cy - R, cx - R * 0.16, cy + R, lw * 1.5);
  });
  circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 1.4 });
}
function prisma(c, cx, cy, R, r, lw) { // cristal hexagonal com ponta
  const w = R * 0.46, ya = cy - R * 0.95, yb = cy - R * 0.4, yc = cy + R * 0.9;
  poli(c, [[cx, ya], [cx + w, yb], [cx + w, yc], [cx - w, yc], [cx - w, yb]], { s: '#000', lw: lw * 1.4, f: '#fff' });
  lin(c, cx - w, yb, cx + w, yb, lw); lin(c, cx - w * 0.3, yb, cx - w * 0.3, yc, lw); lin(c, cx + w * 0.34, yb, cx + w * 0.34, yc, lw); lin(c, cx, ya, cx - w * 0.3, yb, lw); lin(c, cx, ya, cx + w * 0.34, yb, lw);
  for (let i = 1; i <= 3; i++) lin(c, cx - w, yb + (yc - yb) * i / 4, cx - w * 0.3, yb + (yc - yb) * i / 4 - 0.5, lw * 0.7);
}
function vulcao(c, cx, cy, R, r, lw) { // cone com cratera, pluma e veios
  const yb = cy + R * 0.8, w = R * 0.95, yt = cy - R * 0.1, cw = R * 0.22;
  poli(c, [[cx - w, yb], [cx - cw, yt], [cx + cw, yt], [cx + w, yb]], { s: '#000', lw: lw * 1.4, f: '#fff' });
  lin(c, cx - cw, yt, cx + cw * 0.2, yt + R * 0.12, lw); lin(c, cx + cw, yt, cx + cw * 0.2, yt + R * 0.12, lw);
  for (let i = 0; i < 4; i++) { const t = (i + 1) / 5; lin(c, cx - cw * 0.2 + (t - 0.5) * R * 0.5, yt + R * 0.14, cx + (t - 0.5) * R * 1.4, yb, lw * 0.8); }
  for (let k = 0; k < 4; k++) circ(c, cx + (k - 1.5) * R * 0.12 + (k % 2) * 0.3, cy - R * 0.28 - k * R * 0.17, R * (0.1 + 0.05 * k), { s: '#000', lw });
  lin(c, cx - R, yb, cx + R, yb, lw * 1.3);
}
function pendulo(c, cx, cy, R, r, lw) { // sismógrafo de pêndulo: arco, fio, massa e arcos de balanço
  const xb = cx - R * 0.72, xt = cx + R * 0.72;
  c.beginPath(); c.moveTo(xb, cy + R * 0.8); c.lineTo(xb, cy - R * 0.6); c.quadraticCurveTo(xb, cy - R * 0.9, cx, cy - R * 0.9); c.quadraticCurveTo(xt, cy - R * 0.9, xt, cy - R * 0.6); c.lineTo(xt, cy + R * 0.8); contorno(c, lw * 1.4);
  lin(c, cx, cy - R * 0.9, cx + R * 0.1, cy + R * 0.1, lw); circ(c, cx + R * 0.1, cy + R * 0.28, R * 0.19, { f: '#000' });
  for (const k of [1, 2]) { c.beginPath(); c.arc(cx, cy - R * 0.9, R * (1.0 + 0.02 * k), PI * 0.38, PI * 0.62); contorno(c, lw * 0.8); }
  lin(c, cx - R * 0.9, cy + R * 0.8, cx + R * 0.9, cy + R * 0.8, lw * 1.4); for (let i = -4; i <= 4; i++) lin(c, cx + i * R * 0.2, cy + R * 0.8, cx + i * R * 0.2, cy + R * 0.92, lw * 0.8);
}

// ───────────────────────── arcanos ─────────────────────────
function solArc(c, cx, cy, R, r, lw) {
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    if (i % 2 === 0) poli(c, [[cx + R * 0.5 * cos(a - 0.13), cy + R * 0.5 * sin(a - 0.13)], [cx + R * 0.98 * cos(a), cy + R * 0.98 * sin(a)], [cx + R * 0.5 * cos(a + 0.13), cy + R * 0.5 * sin(a + 0.13)]], { s: '#000', lw, f: '#fff' });
    else lin(c, cx + R * 0.52 * cos(a), cy + R * 0.52 * sin(a), cx + R * 0.82 * cos(a), cy + R * 0.82 * sin(a), lw);
  }
  circ(c, cx, cy, R * 0.44, { f: '#fff', s: '#000', lw: lw * 1.5 }); circ(c, cx, cy, R * 0.3, { s: '#000', lw }); circ(c, cx, cy, R * 0.1, { f: '#000' });
}
function lua(c, cx, cy, R, r, lw) { // crescente com arcos internos e uma estrela
  const Ro = R * 0.78, Ri = Ro * 0.8, xo = cx - R * 0.12, xi = xo + Ro * 0.36;
  c.save(); c.beginPath(); c.rect(cx - R, cy - R, 2 * R, 2 * R); c.arc(xi, cy, Ri, 0, TAU, true); c.clip('evenodd'); c.beginPath(); c.arc(xo, cy, Ro, 0, TAU); contorno(c, lw * 1.5); c.restore();
  c.save(); c.beginPath(); c.arc(xo, cy, Ro, 0, TAU); c.clip(); c.beginPath(); c.arc(xi, cy, Ri, 0, TAU); contorno(c, lw * 1.2); c.restore();
  c.save(); c.beginPath(); c.arc(xo, cy, Ro, 0, TAU); c.clip(); c.beginPath(); c.rect(cx - R, cy - R, 2 * R, 2 * R); c.arc(xi, cy, Ri, 0, TAU, true); c.clip('evenodd');
  for (const t of [0.3, 0.55, 0.78]) { c.beginPath(); c.arc(xo + (xi - xo) * t, cy, Ro + (Ri - Ro) * t, 0, TAU); contorno(c, lw * 0.8); } c.restore();
  estrela4(c, cx + R * 0.58, cy - R * 0.42, R * 0.2); circ(c, cx + R * 0.58, cy - R * 0.42, R * 0.3, { s: '#000', lw: lw * 0.7, dash: [0.3, 0.5] });
}
function estrelaArc(c, cx, cy, R, r, lw) { // estrela de oito pontas num duplo círculo
  circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 1.5 }); circ(c, cx, cy, R * 0.86, { s: '#000', lw: lw * 0.8 });
  const p = []; for (let i = 0; i < 16; i++) { const a = -PI / 2 + PI * i / 8, q = i % 2 ? R * 0.3 : R * 0.8; p.push([cx + q * cos(a), cy + q * sin(a)]); }
  poli(c, p, { s: '#000', lw, f: '#fff' }); for (let i = 0; i < 8; i++) { const a = -PI / 2 + PI * i / 4; lin(c, cx, cy, cx + R * 0.8 * cos(a), cy + R * 0.8 * sin(a), lw * 0.7); }
  circ(c, cx, cy, R * 0.1, { f: '#000' });
}
function olho(c, cx, cy, R, r, lw) { // olho com raios por cima e cílios por baixo
  const w = R * 0.92, h = R * 0.5;
  c.beginPath(); c.moveTo(cx - w, cy + R * 0.12); c.quadraticCurveTo(cx, cy - h * 1.7 + R * 0.12, cx + w, cy + R * 0.12); c.quadraticCurveTo(cx, cy + h * 1.7 + R * 0.12 - R * 0.02, cx - w, cy + R * 0.12); contorno(c, lw * 1.4);
  circ(c, cx, cy + R * 0.12, R * 0.34, { s: '#000', lw }); circ(c, cx, cy + R * 0.12, R * 0.16, { f: '#000' });
  for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.3; lin(c, cx + R * 0.62 * cos(a), cy + R * 0.12 + R * 0.62 * sin(a) - R * 0.08, cx + R * 0.97 * cos(a), cy + R * 0.12 + R * 0.97 * sin(a) - R * 0.08, lw * 0.9); }
  for (let i = -2; i <= 2; i++) { const a = PI / 2 + i * 0.32; lin(c, cx + R * 0.5 * cos(a), cy + R * 0.12 + R * 0.4 * sin(a) + R * 0.1, cx + R * 0.62 * cos(a), cy + R * 0.12 + R * 0.62 * sin(a), lw * 0.8); }
}
function ampulheta(c, cx, cy, R, r, lw) {
  const w = R * 0.62, y0 = cy - R * 0.86, y1 = cy + R * 0.86, ym = cy;
  lin(c, cx - w * 1.15, y0, cx + w * 1.15, y0, lw * 1.8); lin(c, cx - w * 1.15, y1, cx + w * 1.15, y1, lw * 1.8);
  c.beginPath(); c.moveTo(cx - w, y0); c.quadraticCurveTo(cx - w, ym - R * 0.1, cx - R * 0.07, ym); c.quadraticCurveTo(cx - w, ym + R * 0.1, cx - w, y1); contorno(c, lw * 1.2);
  c.beginPath(); c.moveTo(cx + w, y0); c.quadraticCurveTo(cx + w, ym - R * 0.1, cx + R * 0.07, ym); c.quadraticCurveTo(cx + w, ym + R * 0.1, cx + w, y1); contorno(c, lw * 1.2);
  lin(c, cx, ym - R * 0.04, cx, ym + R * 0.5, lw * 0.9); poli(c, [[cx - w * 0.78, y1 - 0.15], [cx, y1 - R * 0.42], [cx + w * 0.78, y1 - 0.15]], { f: '#000' });
  for (let i = 0; i < 9; i++) circ(c, cx + (r() - 0.5) * w * 0.8 * (1 - i / 11), y0 + R * 0.2 + (i % 4) * R * 0.08 + R * 0.3, 0.1, { f: '#000' });
}
function chave(c, cx, cy, R, r, lw) { // chave na diagonal
  c.save(); c.translate(cx, cy); c.rotate(-PI / 4);
  circ(c, -R * 0.62, 0, R * 0.3, { s: '#000', lw: lw * 1.6 }); circ(c, -R * 0.62, 0, R * 0.14, { s: '#000', lw }); for (let i = 0; i < 3; i++) circ(c, -R * 0.62 + R * 0.3 * cos(PI * (0.85 + i * 0.15)), R * 0.3 * sin(PI * (0.85 + i * 0.15)), 0.12, { f: '#000' });
  lin(c, -R * 0.32, -R * 0.04, R * 0.9, -R * 0.04, lw * 1.2); lin(c, -R * 0.32, R * 0.04, R * 0.9, R * 0.04, lw * 1.2); lin(c, R * 0.9, -R * 0.04, R * 0.9, R * 0.04, lw * 1.2);
  for (const [a, b] of [[0.5, 0.64], [0.72, 0.86]]) { poli(c, [[R * a, R * 0.04], [R * a, R * 0.34], [R * b, R * 0.34], [R * b, R * 0.04]], { s: '#000', lw, f: '#fff' }); }
  lin(c, -R * 0.12, -R * 0.04, -R * 0.12, -R * 0.14, lw); lin(c, R * 0.08, -R * 0.04, R * 0.08, -R * 0.14, lw);
  c.restore();
}
function calice(c, cx, cy, R, r, lw) {
  const w = R * 0.7, yt = cy - R * 0.8, yb = cy + R * 0.05;
  c.beginPath(); c.moveTo(cx - w, yt); c.bezierCurveTo(cx - w, yb + R * 0.2, cx - w * 0.3, yb + R * 0.12, cx, yb + R * 0.12); c.bezierCurveTo(cx + w * 0.3, yb + R * 0.12, cx + w, yb + R * 0.2, cx + w, yt); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.4);
  ondulada(c, cx - w * 0.97, cx + w * 0.97, yt + R * 0.25, R * 0.05, R * 0.6, 0.5, lw);
  lin(c, cx, yb + R * 0.12, cx, cy + R * 0.62, lw * 1.4); circ(c, cx, cy + R * 0.34, R * 0.1, { f: '#fff', s: '#000', lw });
  c.beginPath(); c.moveTo(cx - R * 0.5, cy + R * 0.9); c.quadraticCurveTo(cx, cy + R * 0.48, cx + R * 0.5, cy + R * 0.9); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.4);
  for (let i = 0; i < 4; i++) { const a = -PI * (0.3 + 0.13 * i); lin(c, cx + R * 0.1 * cos(a), yb + R * 0.16 + R * 0.1 * sin(a), cx + R * 0.34 * cos(a), yb + R * 0.12 + R * 0.34 * sin(a) * 0.1, lw * 0.6); }
}

// ───────────────────────── sequenciador ─────────────────────────
function botao(c, cx, cy, R, r, lw) { // potenciômetro com escala de 270°
  for (let k = 0; k <= 10; k++) { const a = PI * 0.75 + TAU * 0.75 * k / 10, L = k % 5 === 0 ? 0.7 : 0.82; lin(c, cx + R * L * cos(a), cy + R * L * sin(a), cx + R * 0.98 * cos(a), cy + R * 0.98 * sin(a), k % 5 === 0 ? lw * 1.6 : lw); }
  circ(c, cx, cy, R * 0.58, { f: '#fff', s: '#000', lw: lw * 1.6 }); circ(c, cx, cy, R * 0.44, { s: '#000', lw });
  const a = PI * 0.75 + TAU * 0.75 * r.entre(0.2, 0.8); lin(c, cx, cy, cx + R * 0.56 * cos(a), cy + R * 0.56 * sin(a), lw * 2.2);
}
function vu(c, cx, cy, R, r, lw) { // medidor de agulha
  c.beginPath(); c.arc(cx, cy + R * 0.5, R * 1.02, -PI * 0.82, -PI * 0.18); contorno(c, lw * 1.3);
  for (let k = 0; k <= 12; k++) { const a = -PI * 0.82 + PI * 0.64 * k / 12; lin(c, cx + R * 0.88 * cos(a), cy + R * 0.5 + R * 0.88 * sin(a), cx + R * 1.02 * cos(a), cy + R * 0.5 + R * 1.02 * sin(a), k % 4 === 0 ? lw * 1.5 : lw); }
  c.beginPath(); c.arc(cx, cy + R * 0.5, R * 0.95, -PI * 0.36, -PI * 0.18); contorno(c, lw * 3.4);
  const a = -PI * 0.82 + PI * 0.64 * r.entre(0.3, 0.75); lin(c, cx, cy + R * 0.5, cx + R * 0.92 * cos(a), cy + R * 0.5 + R * 0.92 * sin(a), lw * 1.2); circ(c, cx, cy + R * 0.5, R * 0.1, { f: '#000' });
  lin(c, cx - R * 0.6, cy + R * 0.82, cx + R * 0.6, cy + R * 0.82, lw * 1.4);
}
function fader(c, cx, cy, R, r, lw) { // fader com escala nos dois lados
  lin(c, cx, cy - R * 0.9, cx, cy + R * 0.9, lw * 3);
  for (let k = 0; k <= 8; k++) { const y = cy - R * 0.9 + R * 1.8 * k / 8, l = k % 4 === 0 ? 0.42 : 0.28; lin(c, cx - R * l - R * 0.12, y, cx - R * 0.12, y, lw); lin(c, cx + R * 0.12, y, cx + R * l + R * 0.12, y, lw); }
  const y = cy + R * r.entre(-0.5, 0.45); rr(c, cx - R * 0.34, y - R * 0.2, R * 0.68, R * 0.4, 0.4); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.6); lin(c, cx - R * 0.34, y, cx + R * 0.34, y, lw * 1.4);
}
function pads(c, cx, cy, R, r, lw) { // grade 3 × 3 de pads, alguns acesos
  const s = R * 0.5, g = R * 0.12, acesos = new Set(); while (acesos.size < 4) acesos.add(r.int(0, 8));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = cx - 1.5 * s - g + i * (s + g), y = cy - 1.5 * s - g + j * (s + g); rr(c, x, y, s, s, 0.35); if (acesos.has(j * 3 + i)) { c.fillStyle = '#000'; c.fill(); } else contorno(c, lw * 1.3); }
}
function falante(c, cx, cy, R, r, lw) { // alto-falante: aros concêntricos e parafusos
  circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 1.6 }); circ(c, cx, cy, R * 0.76, { s: '#000', lw }); circ(c, cx, cy, R * 0.6, { s: '#000', lw: lw * 1.4 }); circ(c, cx, cy, R * 0.3, { f: '#000' }); circ(c, cx, cy, R * 0.18, { s: '#fff', lw: lw });
  for (let i = 0; i < 4; i++) { const a = PI / 4 + PI / 2 * i; circ(c, cx + R * 0.87 * cos(a), cy + R * 0.87 * sin(a), 0.2, { f: '#000' }); }
  for (let i = 0; i < 24; i++) { const a = TAU * i / 24; lin(c, cx + R * 0.6 * cos(a), cy + R * 0.6 * sin(a), cx + R * 0.76 * cos(a), cy + R * 0.76 * sin(a), lw * 0.7); }
}
function osciloscopio(c, cx, cy, R, r, lw) { // tela com grade e onda quadrada/dente de serra
  const w = R * 0.96, h = R * 0.72; rr(c, cx - w, cy - h, 2 * w, 2 * h, 1); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.6);
  for (let i = 1; i < 4; i++) lin(c, cx - w + 2 * w * i / 4, cy - h, cx - w + 2 * w * i / 4, cy + h, lw * 0.6, [0.3, 0.5]); for (let j = 1; j < 3; j++) lin(c, cx - w, cy - h + 2 * h * j / 3, cx + w, cy - h + 2 * h * j / 3, lw * 0.6, [0.3, 0.5]);
  const sq = r() < 0.5, n = 4, p = []; for (let i = 0; i < n; i++) { const x0 = cx - w * 0.84 + (1.68 * w) * i / n, x1 = cx - w * 0.84 + (1.68 * w) * (i + 1) / n; if (sq) { const y = cy + (i % 2 ? h * 0.45 : -h * 0.45); p.push([x0, y], [x1, y]); } else p.push([x0, cy + h * 0.5], [x1, cy - h * 0.5]); }
  c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); contorno(c, lw * 2);
}

// ───────────────────────── ladrilhos ─────────────────────────
const ladr = (nome) => (c, cx, cy, R, r, lw) => {
  const s = R * 1.94, x = cx - s / 2, y = cy - s / 2; ornato(nome, c, x + 0.6, y + 0.6, s - 1.2, s - 1.2, r, { lw });
  c.save(); c.strokeStyle = '#000'; c.lineWidth = 0.5; c.setLineDash([]); c.lineJoin = 'miter'; c.strokeRect(x + 0.25, y + 0.25, s - 0.5, s - 0.5); c.restore();
};


// ───────────────────────── bula (farmácia) ─────────────────────────
function capsula(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); c.rotate(-0.62); const w = R * 1.72, h = R * 0.84, k = h / 2;
  const meia = (s) => { c.beginPath(); c.moveTo(0, -k); c.lineTo(s * (w / 2 - k), -k); c.arc(s * (w / 2 - k), 0, k, -PI / 2, PI / 2, s < 0); c.lineTo(0, k); c.closePath(); };
  meia(-1); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.5); meia(1); c.fillStyle = '#000'; c.fill(); contorno(c, lw * 1.5);
  lin(c, -w * 0.34, -k * 0.5, -w * 0.12, -k * 0.5, lw); c.restore();
}
function frasco(c, cx, cy, R, r, lw) {
  const w = R * 1.05, top = cy - R * 0.92, base = cy + R * 0.92;
  c.beginPath(); c.moveTo(cx - w * 0.3, top + R * 0.2); c.lineTo(cx - w * 0.3, top + R * 0.62); c.quadraticCurveTo(cx - w * 0.5, top + R * 0.78, cx - w * 0.5, top + R * 0.98); c.lineTo(cx - w * 0.5, base); c.lineTo(cx + w * 0.5, base); c.lineTo(cx + w * 0.5, top + R * 0.98); c.quadraticCurveTo(cx + w * 0.5, top + R * 0.78, cx + w * 0.3, top + R * 0.62); c.lineTo(cx + w * 0.3, top + R * 0.2); contorno(c, lw * 1.4);
  c.beginPath(); c.rect(cx - w * 0.36, top, w * 0.72, R * 0.26); c.fillStyle = '#000'; c.fill();
  c.beginPath(); c.rect(cx - w * 0.5, cy + R * 0.08, w, R * 0.56); c.fillStyle = '#fff'; c.fill(); contorno(c, lw);
  for (let i = 0; i < 3; i++) lin(c, cx - w * 0.34, cy + R * (0.22 + i * 0.16), cx + w * (0.34 - i * 0.12), cy + R * (0.22 + i * 0.16), lw * 0.8);
  lin(c, cx - R * 0.14, cy - R * 0.34, cx + R * 0.14, cy - R * 0.34, lw * 1.6); lin(c, cx, cy - R * 0.48, cx, cy - R * 0.2, lw * 1.6);
}
function comprimido(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); c.rotate(0.35); circ(c, 0, 0, R * 0.9, { f: '#fff', s: '#000', lw: lw * 1.5 }); circ(c, 0, 0, R * 0.68, { s: '#000', lw: lw * 0.8 }); lin(c, -R * 0.9, 0, R * 0.9, 0, lw * 1.3);
  for (let i = 0; i < 5; i++) circ(c, -R * 0.45 + i * R * 0.22, R * 0.34, R * 0.045, { f: '#000' }); c.restore();
}
function termometro(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); c.rotate(0.5); const w = R * 0.26; c.beginPath(); c.moveTo(-w, R * 0.45); c.lineTo(-w, -R * 0.78); c.arc(0, -R * 0.78, w, PI, 0); c.lineTo(w, R * 0.45); contorno(c, lw * 1.3);
  circ(c, 0, R * 0.62, R * 0.36, { f: '#fff', s: '#000', lw: lw * 1.4 }); circ(c, 0, R * 0.62, R * 0.2, { f: '#000' }); ret0(c, -w * 0.32, -R * 0.1, w * 0.64, R * 0.72);
  for (let i = 0; i < 6; i++) lin(c, w * 1.2, -R * 0.7 + i * R * 0.22, w * (i % 2 ? 1.9 : 2.5), -R * 0.7 + i * R * 0.22, lw); c.restore();
}
const ret0 = (c, x, y, w, h) => { c.fillStyle = '#000'; c.fillRect(x, y, w, h); };

// ───────────────────────── caderno (rabisco) ─────────────────────────
function espiral(c, cx, cy, R, r, lw) {
  c.beginPath(); const n = 90, voltas = 3.2; for (let i = 0; i <= n; i++) { const t = i / n, a = t * voltas * TAU, rr = R * 0.9 * t; i ? c.lineTo(cx + rr * cos(a), cy + rr * sin(a)) : c.moveTo(cx + rr * cos(a), cy + rr * sin(a)); } contorno(c, lw * 1.4);
}
function estrela5(c, cx, cy, R, r, lw) {
  c.beginPath(); for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i * 4 * PI / 5; i ? c.lineTo(cx + R * 0.92 * cos(a), cy + R * 0.92 * sin(a)) : c.moveTo(cx + R * 0.92 * cos(a), cy + R * 0.92 * sin(a)); } contorno(c, lw * 1.5);
  circ(c, cx + R * 0.15, cy - R * 0.02, R * 0.045, { f: '#000' });
}
function raio(c, cx, cy, R, r, lw) {
  poli(c, [[cx + R * 0.15, cy - R * 0.95], [cx - R * 0.55, cy + R * 0.08], [cx - R * 0.06, cy + R * 0.08], [cx - R * 0.2, cy + R * 0.95], [cx + R * 0.58, cy - R * 0.14], [cx + R * 0.06, cy - R * 0.14]], { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' });
  for (let i = 0; i < 3; i++) lin(c, cx - R * 0.5 + i * 0.25, cy - R * 0.2 + i * R * 0.18, cx - R * 0.3 + i * 0.25, cy - R * 0.2 + i * R * 0.18, lw);
}
function coracaoSolto(c, cx, cy, R, r, lw) {  // rabisco de olho espiralado: olho com pupila em espiral
  c.beginPath(); c.moveTo(cx - R * 0.95, cy); c.quadraticCurveTo(cx, cy - R * 0.8, cx + R * 0.95, cy); c.quadraticCurveTo(cx, cy + R * 0.8, cx - R * 0.95, cy); contorno(c, lw * 1.4);
  c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 2.4 * TAU, rr = R * 0.4 * t; i ? c.lineTo(cx + rr * cos(a), cy + rr * sin(a)) : c.moveTo(cx, cy); } contorno(c, lw);
}


// ───────────────────────── cianotipia (instrumentos de desenho) ─────────────────────────
function compasso(c, cx, cy, R, r, lw) {
  const h = [cx, cy - R * 0.8], a = [cx - R * 0.5, cy + R * 0.88], b = [cx + R * 0.46, cy + R * 0.88];
  lin(c, h[0], h[1], a[0], a[1], lw * 1.5); lin(c, h[0], h[1], b[0], b[1], lw * 1.5); poli(c, [[a[0] - R * 0.05, a[1] - R * 0.1], [a[0], a[1] + R * 0.1], [a[0] + R * 0.05, a[1] - R * 0.1]], { f: '#000' });
  poli(c, [[b[0] - R * 0.09, b[1] - R * 0.12], [b[0], b[1] + R * 0.1], [b[0] + R * 0.09, b[1] - R * 0.12]], { f: '#000' });
  circ(c, h[0], h[1], R * 0.13, { f: '#fff', s: '#000', lw: lw * 1.4 }); lin(c, h[0], h[1] - R * 0.13, h[0], h[1] - R * 0.34, lw * 1.4); circ(c, h[0], h[1] - R * 0.4, R * 0.07, { s: '#000', lw });
  dentro(c, cx, cy, R, () => { c.setLineDash([R * 0.09, R * 0.07]); c.beginPath(); const L = Math.hypot(a[0] - h[0], a[1] - h[1]); c.arc(h[0], h[1], L, 1.1, 0.35, true); c.lineWidth = lw; c.strokeStyle = '#000'; c.stroke(); });
}
function esquadro(c, cx, cy, R, r, lw) {
  const p = [[cx - R * 0.72, cy + R * 0.7], [cx + R * 0.78, cy + R * 0.7], [cx - R * 0.72, cy - R * 0.8]];
  poli(c, p, { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' }); poli(c, [[cx - R * 0.5, cy + R * 0.5], [cx + R * 0.26, cy + R * 0.5], [cx - R * 0.5, cy - R * 0.28]], { s: '#000', lw });
  for (let i = 0; i < 8; i++) { const t = (i + 1) / 9, x = cx - R * 0.72 + R * 1.5 * t; lin(c, x, cy + R * 0.7, x, cy + R * (i % 2 ? 0.58 : 0.5), lw); }
  for (let i = 0; i < 7; i++) { const t = (i + 1) / 8, y = cy + R * 0.7 - R * 1.5 * t; lin(c, cx - R * 0.72, y, cx - R * (i % 2 ? 0.6 : 0.52), y, lw); }
}
function transferidor(c, cx, cy, R, r, lw) {
  const y0 = cy + R * 0.5; c.beginPath(); c.arc(cx, y0, R * 0.95, PI, TAU); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.5); c.beginPath(); c.arc(cx, y0, R * 0.58, PI, TAU); contorno(c, lw);
  for (let g = 0; g <= 180; g += 10) { const a = PI + g * PI / 180, l = g % 30 === 0 ? 0.2 : 0.11; lin(c, cx + R * 0.95 * cos(a), y0 + R * 0.95 * sin(a), cx + R * (0.95 - l) * cos(a), y0 + R * (0.95 - l) * sin(a), lw); }
  lin(c, cx - R * 0.95, y0, cx + R * 0.95, y0, lw * 1.2); lin(c, cx, y0 - R * 0.18, cx, y0 + R * 0.18, lw); lin(c, cx - R * 0.18, y0, cx + R * 0.18, y0, lw); lin(c, cx, y0, cx + R * 0.66 * cos(-0.9), y0 + R * 0.66 * sin(-0.9), lw * 1.2);
}
function prumo(c, cx, cy, R, r, lw) {
  lin(c, cx - R * 0.35, cy - R * 0.9, cx + R * 0.35, cy - R * 0.9, lw * 1.6); lin(c, cx, cy - R * 0.9, cx, cy - R * 0.28, lw * 1.2);
  poli(c, [[cx - R * 0.3, cy - R * 0.28], [cx + R * 0.3, cy - R * 0.28], [cx + R * 0.3, cy + R * 0.12], [cx, cy + R * 0.92], [cx - R * 0.3, cy + R * 0.12]], { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' });
  lin(c, cx - R * 0.3, cy + R * 0.12, cx + R * 0.3, cy + R * 0.12, lw); lin(c, cx, cy - R * 0.28, cx, cy + R * 0.92, lw * 0.8, [R * 0.06, R * 0.05]);
  lin(c, cx - R * 0.82, cy + R * 0.92, cx + R * 0.82, cy + R * 0.92, lw); for (let i = -3; i <= 3; i++) lin(c, cx + i * R * 0.2, cy + R * 0.92, cx + i * R * 0.2 - R * 0.07, cy + R * 0.99, lw * 0.9);
}

// ───────────────────────── boletim (tipografia de jornal) ─────────────────────────
function fleuron(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * PI / 2); c.beginPath(); c.ellipse(R * 0.52, 0, R * 0.42, R * 0.17, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.3); lin(c, R * 0.2, 0, R * 0.92, 0, lw * 0.8); c.restore(); }
  for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; circ(c, R * 0.72 * cos(a), R * 0.72 * sin(a), R * 0.08, { f: '#000' }); } poli(c, [[0, -R * 0.2], [R * 0.2, 0], [0, R * 0.2], [-R * 0.2, 0]], { f: '#000' }); c.restore();
}
function asterismo(c, cx, cy, R, r, lw) {
  const ast = (x, y, s) => { for (let k = 0; k < 3; k++) { const a = k * PI / 3 + PI / 2; lin(c, x - s * cos(a), y - s * sin(a), x + s * cos(a), y + s * sin(a), lw * 1.5); } circ(c, x, y, s * 0.12, { f: '#000' }); };
  ast(cx, cy - R * 0.5, R * 0.36); ast(cx - R * 0.5, cy + R * 0.4, R * 0.36); ast(cx + R * 0.5, cy + R * 0.4, R * 0.36); circ(c, cx, cy, R * 0.97, { s: '#000', lw: lw * 0.8 });
}
function tipoMovel(c, cx, cy, R, r, lw) {                           // tipo móvel de chumbo: caractere espelhado na face
  poli(c, [[cx - R * 0.42, cy + R * 0.9], [cx + R * 0.42, cy + R * 0.9], [cx + R * 0.42, cy - R * 0.1], [cx - R * 0.42, cy - R * 0.1]], { f: '#fff', s: '#000', lw: lw * 1.4 }); lin(c, cx - R * 0.42, cy + R * 0.7, cx + R * 0.42, cy + R * 0.7, lw);
  poli(c, [[cx - R * 0.42, cy - R * 0.1], [cx - R * 0.3, cy - R * 0.86], [cx + R * 0.3, cy - R * 0.86], [cx + R * 0.42, cy - R * 0.1]], { f: '#fff', s: '#000', lw: lw * 1.4 });
  c.save(); c.translate(cx, cy - R * 0.4); c.scale(-1, 1); T(c, 'R', 0, R * 0.26, { f: 'Alfa Slab One', t: R * 0.78, a: 'c' }); c.restore();
}
function estrela8(c, cx, cy, R, r, lw) {
  for (let k = 0; k < 2; k++) { c.save(); c.translate(cx, cy); c.rotate(k * PI / 4); c.beginPath(); c.rect(-R * 0.66, -R * 0.66, R * 1.32, R * 1.32); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.4); c.restore(); }
  circ(c, cx, cy, R * 0.34, { s: '#000', lw: lw }); circ(c, cx, cy, R * 0.12, { f: '#000' }); for (let k = 0; k < 8; k++) { const a = k * PI / 4; lin(c, cx + R * 0.34 * cos(a), cy + R * 0.34 * sin(a), cx + R * 0.66 * cos(a), cy + R * 0.66 * sin(a), lw * 0.7); }
}
function tinteiro(c, cx, cy, R, r, lw) {
  rr(c, cx - R * 0.5, cy + R * 0.1, R * 1.0, R * 0.72, R * 0.12, { f: '#fff', s: '#000', lw: lw * 1.4 }); rr(c, cx - R * 0.22, cy - R * 0.06, R * 0.44, R * 0.2, R * 0.05, { f: '#fff', s: '#000', lw: lw * 1.2 });
  lin(c, cx - R * 0.5, cy + R * 0.42, cx + R * 0.5, cy + R * 0.42, lw);
  c.save(); c.translate(cx + R * 0.1, cy - R * 0.3); c.rotate(0.62); c.beginPath(); c.moveTo(0, R * 0.2); c.quadraticCurveTo(R * 0.38, -R * 0.35, 0, -R * 0.95); c.quadraticCurveTo(-R * 0.34, -R * 0.35, 0, R * 0.2); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.3); lin(c, 0, R * 0.3, 0, -R * 0.9, lw * 1.1);
  for (let k = 0; k < 6; k++) { const y = -R * 0.8 + k * R * 0.16; lin(c, 0, y, R * (0.2 + k * 0.01), y - R * 0.12, lw * 0.7); lin(c, 0, y, -R * (0.18 + k * 0.01), y - R * 0.12, lw * 0.7); } c.restore();
}

// ───────────────────────── carta (correio) ─────────────────────────
function seloE(c, cx, cy, R, r, lw) {
  const w = R * 1.3, h = R * 1.6; c.save(); c.translate(cx, cy); c.rotate(-0.12); const x = -w / 2, y = -h / 2; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.strokeStyle = '#000'; c.lineWidth = lw * 1.2; c.strokeRect(x + R * 0.1, y + R * 0.1, w - R * 0.2, h - R * 0.2);
  for (let i = 0; i <= 6; i++) { circ(c, x + w * i / 6, y, R * 0.07, { f: '#000' }); circ(c, x + w * i / 6, y + h, R * 0.07, { f: '#000' }); } for (let j = 1; j < 8; j++) { circ(c, x, y + h * j / 8, R * 0.07, { f: '#000' }); circ(c, x + w, y + h * j / 8, R * 0.07, { f: '#000' }); }
  circ(c, 0, -R * 0.12, R * 0.3, { s: '#000', lw }); for (let k = 0; k < 10; k++) { const a = TAU * k / 10; lin(c, R * 0.36 * cos(a), -R * 0.12 + R * 0.36 * sin(a), R * 0.5 * cos(a), -R * 0.12 + R * 0.5 * sin(a), lw); } lin(c, -R * 0.4, R * 0.55, R * 0.4, R * 0.55, lw * 1.3); lin(c, -R * 0.3, R * 0.67, R * 0.3, R * 0.67, lw); c.restore();
}
function carimboPostal(c, cx, cy, R, r, lw) {
  circ(c, cx, cy, R * 0.62, { f: '#fff', s: '#000', lw: lw * 1.5 }); circ(c, cx, cy, R * 0.42, { s: '#000', lw }); lin(c, cx - R * 0.42, cy, cx + R * 0.42, cy, lw); for (let i = 0; i < 12; i++) { const a = TAU * i / 12; lin(c, cx + R * 0.46 * cos(a), cy + R * 0.46 * sin(a), cx + R * 0.58 * cos(a), cy + R * 0.58 * sin(a), lw * 0.8); }
  for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 24; i++) { const x = cx + R * 0.55 + R * 0.4 * i / 24, y = cy - R * 0.45 + k * R * 0.3 + R * 0.06 * sin(i * 1.3); i ? c.lineTo(x, y) : c.moveTo(x, y); } contorno(c, lw); }
}
function envelopeE(c, cx, cy, R, r, lw) {
  const w = R * 1.7, h = R * 1.15, x = cx - w / 2, y = cy - h / 2; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.strokeStyle = '#000'; c.lineWidth = lw * 1.5; c.strokeRect(x, y, w, h);
  c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy + h * 0.1); c.lineTo(x + w, y); contorno(c, lw * 1.2); lin(c, x, y + h, cx - w * 0.12, cy - h * 0.02, lw); lin(c, x + w, y + h, cx + w * 0.12, cy - h * 0.02, lw);
  for (let k = 0; k < 3; k++) lin(c, x + w * 0.62, y + h * (0.5 + k * 0.16), x + w * 0.88, y + h * (0.5 + k * 0.16), lw * 0.8); circ(c, cx, cy + h * 0.06, R * 0.1, { f: '#000' });
}
function pena(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); c.rotate(-0.7); c.beginPath(); c.moveTo(0, R * 0.95); c.quadraticCurveTo(R * 0.5, R * 0.1, R * 0.12, -R * 0.95); c.quadraticCurveTo(-R * 0.5, -R * 0.2, 0, R * 0.95); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.4); lin(c, 0, R * 0.95, R * 0.1, -R * 0.9, lw * 1.2);
  for (let k = 0; k < 8; k++) { const t = k / 8, y = R * 0.6 - t * R * 1.4; lin(c, R * 0.02, y, R * (0.34 - t * 0.12), y - R * 0.16, lw * 0.7); lin(c, R * 0.02, y, -R * (0.34 - t * 0.2), y - R * 0.16, lw * 0.7); } poli(c, [[-R * 0.04, R * 0.95], [R * 0.06, R * 0.95], [0, R * 1.0]], { f: '#000' }); c.restore();
}
function lacreE(c, cx, cy, R, r, lw) {
  c.beginPath(); for (let i = 0; i <= 48; i++) { const a = TAU * i / 48, q = R * (0.86 + 0.1 * sin(a * 7 + 1) + 0.04 * sin(a * 13)); i ? c.lineTo(cx + q * cos(a), cy + q * sin(a)) : c.moveTo(cx + q * cos(a), cy + q * sin(a)); } c.closePath(); c.fillStyle = '#000'; c.fill();
  circ(c, cx, cy, R * 0.6, { s: '#fff', lw: lw * 1.2 }); T(c, LACRE, cx, cy + R * 0.28, { f: 'IM Fell French Canon', t: R * 0.85, a: 'c', c: '#fff' });
}

// ───────────────────────── cartilha (material escolar) ─────────────────────────
function blocoE(c, cx, cy, R, r, lw) {
  const s = R * 1.2; c.save(); c.translate(cx, cy); c.rotate(-0.12); ret(c, -s / 2 + R * 0.12, -s / 2 + R * 0.12, s, s, { f: '#000' }); ret(c, -s / 2, -s / 2, s, s, { f: '#fff', s: '#000', lw: lw * 1.5 }); T(c, 'A', 0, s * 0.3, { f: 'Anton', t: s * 0.82, a: 'c' }); c.restore();
}
function lapis(c, cx, cy, R, r, lw) {
  c.save(); c.translate(cx, cy); c.rotate(-0.78); const w = R * 0.3, L = R * 0.95; poli(c, [[-w, -L * 0.7], [w, -L * 0.7], [w, L * 0.62], [0, L * 0.98], [-w, L * 0.62]], { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' });
  lin(c, -w, L * 0.62, w, L * 0.62, lw); poli(c, [[-w * 0.38, L * 0.8], [w * 0.38, L * 0.8], [0, L * 0.98]], { f: '#000' }); lin(c, 0, -L * 0.7, 0, L * 0.62, lw * 0.8); ret(c, -w, -L * 0.98, w * 2, L * 0.28, { f: '#fff', s: '#000', lw: lw * 1.3 }); lin(c, -w, -L * 0.86, w, -L * 0.86, lw); c.restore();
}
function abaco(c, cx, cy, R, r, lw) {
  const x = cx - R * 0.8, y = cy - R * 0.62, w = R * 1.6, h = R * 1.24; c.strokeStyle = '#000'; c.lineWidth = lw * 1.6; c.strokeRect(x, y, w, h);
  for (let i = 0; i < 4; i++) { const yy = y + h * (i + 0.5) / 4; lin(c, x, yy, x + w, yy, lw); const n = 2 + ((i * 3) % 4); for (let k = 0; k < n; k++) circ(c, x + R * 0.18 + k * R * 0.22 + (i % 2) * R * 0.3, yy, R * 0.095, { f: '#000' }); }
}
function sino(c, cx, cy, R, r, lw) {
  c.beginPath(); c.moveTo(cx - R * 0.72, cy + R * 0.5); c.quadraticCurveTo(cx - R * 0.66, cy - R * 0.1, cx - R * 0.42, cy - R * 0.5); c.quadraticCurveTo(cx, cy - R * 0.85, cx + R * 0.42, cy - R * 0.5); c.quadraticCurveTo(cx + R * 0.66, cy - R * 0.1, cx + R * 0.72, cy + R * 0.5); c.closePath(); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.5);
  lin(c, cx - R * 0.8, cy + R * 0.5, cx + R * 0.8, cy + R * 0.5, lw * 1.5); circ(c, cx, cy + R * 0.66, R * 0.13, { f: '#000' }); circ(c, cx, cy - R * 0.9, R * 0.08, { s: '#000', lw }); for (let k = -1; k <= 1; k++) lin(c, cx + k * R * 0.22, cy - R * 0.4, cx + k * R * 0.28, cy + R * 0.42, lw * 0.7);
}
function livroAberto(c, cx, cy, R, r, lw) {
  const w = R * 0.9, h = R * 1.0; poli(c, [[cx, cy - h * 0.55], [cx - w, cy - h * 0.8], [cx - w, cy + h * 0.5], [cx, cy + h * 0.75]], { f: '#fff', s: '#000', lw: lw * 1.4, join: 'round' }); poli(c, [[cx, cy - h * 0.55], [cx + w, cy - h * 0.8], [cx + w, cy + h * 0.5], [cx, cy + h * 0.75]], { f: '#fff', s: '#000', lw: lw * 1.4, join: 'round' });
  for (let k = 0; k < 4; k++) { const t = k * 0.16; lin(c, cx - w * 0.86, cy - h * 0.55 + t * h, cx - w * 0.12, cy - h * 0.34 + t * h, lw * 0.8); lin(c, cx + w * 0.86, cy - h * 0.55 + t * h, cx + w * 0.12, cy - h * 0.34 + t * h, lw * 0.8); }
}

// ───────────────────────── tabela periódica (laboratório) ─────────────────────────
function atomo(c, cx, cy, R, r, lw) {
  for (let k = 0; k < 3; k++) { c.save(); c.translate(cx, cy); c.rotate(k * PI / 3); c.beginPath(); c.ellipse(0, 0, R * 0.92, R * 0.34, 0, 0, TAU); contorno(c, lw * 1.2); circ(c, R * 0.92 * cos(k * 1.3), R * 0.34 * sin(k * 1.3), R * 0.07, { f: '#000' }); c.restore(); }
  circ(c, cx, cy, R * 0.15, { f: '#000' });
}
function erlenmeyer(c, cx, cy, R, r, lw) {
  poli(c, [[cx - R * 0.18, cy - R * 0.9], [cx + R * 0.18, cy - R * 0.9], [cx + R * 0.18, cy - R * 0.3], [cx + R * 0.76, cy + R * 0.82], [cx - R * 0.76, cy + R * 0.82], [cx - R * 0.18, cy - R * 0.3]], { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' });
  lin(c, cx - R * 0.26, cy - R * 0.9, cx + R * 0.26, cy - R * 0.9, lw * 1.6); poli(c, [[cx - R * 0.47, cy + R * 0.2], [cx + R * 0.47, cy + R * 0.2], [cx + R * 0.7, cy + R * 0.78], [cx - R * 0.7, cy + R * 0.78]], { f: '#000' }); for (let k = 0; k < 3; k++) lin(c, cx - R * 0.14, cy - R * (0.12 - k * 0.12) , cx - R * 0.04, cy - R * (0.12 - k * 0.12), lw);
}
function bunsen(c, cx, cy, R, r, lw) {
  ret(c, cx - R * 0.12, cy - R * 0.3, R * 0.24, R * 0.78, { f: '#fff', s: '#000', lw: lw * 1.4 }); poli(c, [[cx - R * 0.5, cy + R * 0.85], [cx + R * 0.5, cy + R * 0.85], [cx + R * 0.14, cy + R * 0.48], [cx - R * 0.14, cy + R * 0.48]], { f: '#fff', s: '#000', lw: lw * 1.4 });
  c.beginPath(); c.moveTo(cx, cy - R * 0.92); c.quadraticCurveTo(cx + R * 0.34, cy - R * 0.55, cx + R * 0.14, cy - R * 0.3); c.lineTo(cx - R * 0.14, cy - R * 0.3); c.quadraticCurveTo(cx - R * 0.34, cy - R * 0.55, cx, cy - R * 0.92); c.fillStyle = '#000'; c.fill(); lin(c, cx - R * 0.12, cy + R * 0.05, cx + R * 0.12, cy + R * 0.05, lw);
}
function tubos(c, cx, cy, R, r, lw) {
  lin(c, cx - R * 0.9, cy - R * 0.05, cx + R * 0.9, cy - R * 0.05, lw * 1.6); lin(c, cx - R * 0.9, cy + R * 0.12, cx + R * 0.9, cy + R * 0.12, lw * 1.2);
  for (let k = -1; k <= 1; k++) { const x = cx + k * R * 0.55, w = R * 0.17; c.beginPath(); c.moveTo(x - w, cy - R * 0.85); c.lineTo(x - w, cy + R * 0.55); c.arc(x, cy + R * 0.55, w, PI, 0, true); c.lineTo(x + w, cy - R * 0.85); contorno(c, lw * 1.3); const nivel = [0.05, 0.25, -0.15][k + 1]; ret(c, x - w * 0.8, cy + R * nivel, w * 1.6, R * 0.55 - R * nivel, { f: '#000' }); lin(c, x - w * 1.3, cy - R * 0.85, x + w * 1.3, cy - R * 0.85, lw * 1.3); }
}
function cristalP(c, cx, cy, R, r, lw) {
  const pts = [[0, -0.9], [0.6, -0.5], [0.6, 0.45], [0, 0.9], [-0.6, 0.45], [-0.6, -0.5]].map(([a, b]) => [cx + a * R, cy + b * R]); poli(c, pts, { f: '#fff', s: '#000', lw: lw * 1.5, join: 'round' });
  lin(c, pts[0][0], pts[0][1], cx, cy + R * 0.05, lw); lin(c, pts[2][0], pts[2][1], cx, cy + R * 0.05, lw); lin(c, pts[4][0], pts[4][1], cx, cy + R * 0.05, lw); lin(c, cx, cy + R * 0.05, pts[3][0], pts[3][1], lw * 0.7, [R * 0.06, R * 0.05]);
  for (let k = 0; k < 3; k++) lin(c, cx - R * 0.5, cy - R * 0.3 + k * R * 0.28, cx - R * 0.2, cy - R * 0.14 + k * R * 0.28, lw * 0.6);
}
function molecula(c, cx, cy, R, r, lw) {
  const n = [[0, 0, 0.2], [-0.62, -0.5, 0.15], [0.66, -0.4, 0.15], [-0.5, 0.62, 0.13], [0.6, 0.55, 0.17], [0.02, -0.78, 0.1]].map(([a, b, q]) => [cx + a * R, cy + b * R, q * R]);
  for (let k = 1; k < n.length; k++) lin(c, n[0][0], n[0][1], n[k][0], n[k][1], lw * 2.2); lin(c, n[2][0], n[2][1], n[4][0], n[4][1], lw * 1.6);
  n.forEach(([x, y, q], i) => circ(c, x, y, q, i === 0 ? { f: '#000' } : { f: '#fff', s: '#000', lw: lw * 1.4 }));
}

// ───────────────────────── tawantinsuyu (geometria andina) ─────────────────────────
function chakanaE(c, cx, cy, R, r, lw) {
  const u = R * 0.3; c.beginPath(); c.rect(cx - u, cy - 3 * u, 2 * u, 6 * u); c.rect(cx - 3 * u, cy - u, 6 * u, 2 * u); c.rect(cx - 2 * u, cy - 2 * u, 4 * u, 4 * u); c.fillStyle = '#fff'; c.fill(); contorno(c, lw * 1.5);
  circ(c, cx, cy, u * 0.9, { s: '#000', lw: lw * 1.2 }); circ(c, cx, cy, u * 0.3, { f: '#000' }); for (const [a, b] of [[0, -2.5], [0, 2.5], [-2.5, 0], [2.5, 0]]) circ(c, cx + a * u, cy + b * u, u * 0.22, { f: '#000' });
}
function intiE(c, cx, cy, R, r, lw) {
  circ(c, cx, cy, R * 0.46, { f: '#fff', s: '#000', lw: lw * 1.5 }); circ(c, cx, cy, R * 0.28, { s: '#000', lw }); for (let k = 0; k < 16; k++) { const a = TAU * k / 16, a0 = R * 0.52, a1 = k % 2 ? R * 0.82 : R * 0.96; poli(c, [[cx + a0 * cos(a - 0.12), cy + a0 * sin(a - 0.12)], [cx + a1 * cos(a), cy + a1 * sin(a)], [cx + a0 * cos(a + 0.12), cy + a0 * sin(a + 0.12)]], { f: k % 2 ? '#fff' : '#000', s: '#000', lw: lw }); } circ(c, cx, cy, R * 0.08, { f: '#000' });
}
function quipuE(c, cx, cy, R, r, lw) {
  lin(c, cx - R * 0.9, cy - R * 0.7, cx + R * 0.9, cy - R * 0.7, lw * 2); for (let k = 0; k < 7; k++) { const x = cx - R * 0.78 + k * R * 0.26, L = R * (0.9 + ((k * 5) % 4) * 0.18); lin(c, x, cy - R * 0.7, x, cy - R * 0.7 + L, lw * 1.1); const n = 1 + ((k * 3) % 4); for (let q = 0; q < n; q++) circ(c, x, cy - R * 0.4 + q * R * 0.24, R * 0.07, { f: '#000' }); }
}
function tocapuE(c, cx, cy, R, r, lw) {
  const s = R * 1.5, x = cx - s / 2, y = cy - s / 2; ret(c, x, y, s, s, { f: '#fff', s: '#000', lw: lw * 1.6 }); const g = s / 5; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (((i * 3 + j * 2) % 5 === 0) || (i === 2 && j === 2)) ret(c, x + i * g, y + j * g, g, g, { f: '#000' }); }
  ret(c, x + g * 0.5, y + g * 0.5, s - g, s - g, { s: '#000', lw: lw * 0.8 });
}
function piramideE(c, cx, cy, R, r, lw) {
  const w = R * 1.7; for (let k = 0; k < 4; k++) { const ww = w * (1 - k * 0.22), h = R * 0.4; ret(c, cx - ww / 2, cy + R * 0.7 - (k + 1) * h, ww, h, { f: k % 2 ? '#fff' : '#000', s: '#000', lw: lw * 1.2 }); } ret(c, cx - R * 0.1, cy - R * 0.9, R * 0.2, R * 0.2, { f: '#fff', s: '#000', lw });
}
function trapezioE(c, cx, cy, R, r, lw) {
  poli(c, [[cx - R * 0.4, cy - R * 0.85], [cx + R * 0.4, cy - R * 0.85], [cx + R * 0.7, cy + R * 0.85], [cx - R * 0.7, cy + R * 0.85]], { f: '#fff', s: '#000', lw: lw * 1.6 }); poli(c, [[cx - R * 0.22, cy - R * 0.5], [cx + R * 0.22, cy - R * 0.5], [cx + R * 0.4, cy + R * 0.85], [cx - R * 0.4, cy + R * 0.85]], { f: '#000' });
  lin(c, cx - R * 0.56, cy - R * 0.1, cx + R * 0.56, cy - R * 0.1, lw * 0.8); lin(c, cx - R * 0.63, cy + R * 0.38, cx + R * 0.63, cy + R * 0.38, lw * 0.8);
}

export const EMB = {
  micrografia: [org(0), foram, org(1), espora, org(2), espicula, org(3), volvox],
  sismograma: [epicentro, vulcao, estratos, prisma, frentes, pendulo],
  ladrilho: ['truchet', 'hexpad', 'basalto', 'cristal', 'dentes', 'losangos'].map(ladr),
  arcanos: [solArc, lua, estrelaArc, olho, ampulheta, chave, calice],
  sequenciador: [botao, vu, fader, pads, falante, osciloscopio],
  biosseguranca: [org(0), foram, org(2), espora, espicula, org(1), volvox],
  sondagem: [estratos, prisma, pendulo, vulcao, epicentro, frentes],
  bula: [capsula, frasco, comprimido, termometro],
  sessao: [vu, fader, falante, osciloscopio, botao],
  caderno: [espiral, estrela5, raio, coracaoSolto, lua, chave],
  cianotipia: [compasso, esquadro, transferidor, prumo, prisma, pendulo],
  boletim: [fleuron, asterismo, tipoMovel, estrela8, tinteiro, estrela5],
  carta: [seloE, carimboPostal, envelopeE, pena, lacreE, coracaoSolto],
  cartilha: [blocoE, lapis, abaco, sino, livroAberto, estrela5],
  tabela: [atomo, erlenmeyer, bunsen, tubos, cristalP, molecula],
  tawantinsuyu: [chakanaE, intiE, quipuE, tocapuE, piramideE, trapezioE],
  ...EMB2,   // estéticas exclusivas da coleção retroativa
};
export const emblemasDe = (tema) => EMB[tema] || EMB.micrografia;

// losango pequeno de separação
export function losango(c, x, y, s) { poli(c, [[x, y - s], [x + s * 0.8, y], [x, y + s], [x - s * 0.8, y]], { f: '#000' }); }

// fileira de emblemas ao longo do eixo maior da caixa (x, y, w, h em mm), separados por losangos. Devolve quantos desenhou.
// o.lw traço; o.ordem 'ida' | 'volta' | 'sorteio'; o.pad folga nas pontas
export function serie(c, x, y, w, h, tema, r, o = {}) {
  const lw = o.lw ?? 0.17, horiz = w >= h, L = horiz ? w : h, S = horiz ? h : w, pool = [...emblemasDe(tema)];
  const pad = o.pad ?? Math.min(1.1, S * 0.1), d = S - 2 * pad, gap = Math.max(1.5, d * 0.26);
  const n = Math.max(1, Math.floor((L - 2 * pad + gap) / (d + gap)));
  if (d < 4.2) return 0;
  const ordem = o.ordem === 'volta' ? pool.slice().reverse() : o.ordem === 'ida' ? pool : r.embaralha(pool);
  const tot = n * d + (n - 1) * gap, ini = (L - tot) / 2;
  for (let i = 0; i < n; i++) {
    const t = ini + d / 2 + i * (d + gap), px = horiz ? x + t : x + w / 2, py = horiz ? y + h / 2 : y + t;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]); c.fillStyle = '#000'; c.strokeStyle = '#000';
    try { ordem[i % ordem.length](c, px, py, d / 2 - 0.15, r, lw); } finally { c.restore(); }
    if (i < n - 1) { const m = t + d / 2 + gap / 2; losango(c, horiz ? x + m : x + w / 2, horiz ? y + h / 2 : y + m, Math.min(0.62, gap * 0.28)); }
  }
  return n;
}
