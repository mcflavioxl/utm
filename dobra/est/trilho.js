// Texto e objetos sobre um caminho qualquer (fio, curva de maré, raio): mede o caminho e assenta letra por letra.
import { T, larg, PI } from '../motor/base.js';
// catenária aproximada (parábola) entre dois pontos; sag = barriga em mm
export const fio = (x0, y0, x1, y1, sag) => (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
export function pontosDe(f, n = 80) { const p = []; for (let i = 0; i <= n; i++) p.push(f(i / n)); return p; }
export function traca(c, pts, lw = 0.2, cor = '#000') { c.save(); c.strokeStyle = cor; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); }
export function medidor(pts) { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { s, tot: s[s.length - 1], em(d) { d = Math.max(0, Math.min(this.tot - 1e-6, d)); let i = 1; while (s[i] < d) i++; const k = (d - s[i - 1]) / (s[i] - s[i - 1] || 1), a = pts[i - 1], b = pts[i]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } }; }
// texto sobre o caminho, começando a d0 mm; dy = distância da linha de base ao fio (negativo = acima). Devolve onde terminou.
export function textoNo(c, s, pts, d0, o = {}, dy = -0.6) {
  const m = medidor(pts), sp = (o.sp || 0) * (o.t || 3); let d = d0;
  for (const ch of s) { const w = larg(c, ch, { ...o, sp: 0 }), p = m.em(d + w / 2); c.save(); c.translate(p.x, p.y); c.rotate(p.ang); T(c, ch, -w / 2, dy, { ...o, sp: 0, a: 'l' }); c.restore(); d += w + sp; }
  return d;
}
export const largTexto = (c, s, o = {}) => [...s].reduce((a, ch) => a + larg(c, ch, { ...o, sp: 0 }) + (o.sp || 0) * (o.t || 3), 0);
export { PI };
