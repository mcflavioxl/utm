// Tratamentos de imagem: tons, retículas, xerox, grão, pixel. Tudo em coordenadas globais (mm),
// para as retículas casarem entre regiões e escalarem igual em A4 e A3.
import { hash2, ruido } from './semente.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// percentis de uma região (amostrando) — para níveis automáticos
export function percentis(a, baixo = 0.01, alto = 0.99) {
  const n = a.length, passo = Math.max(1, Math.floor(n / 60000));
  const h = new Uint32Array(256); let tot = 0;
  for (let i = 0; i < n; i += passo) { h[Math.min(255, Math.max(0, (a[i] * 255) | 0))]++; tot++; }
  let acc = 0, p = 0, b = 1;
  for (let i = 0; i < 256; i++) { acc += h[i]; if (acc >= tot * baixo) { p = i / 255; break; } }
  acc = 0;
  for (let i = 255; i >= 0; i--) { acc += h[i]; if (acc >= tot * (1 - alto)) { b = i / 255; break; } }
  if (b - p < 0.08) { b = Math.min(1, p + 0.08); }
  return { p, b };
}

// escuridão 0..1 a partir da luminância (1 = branco). luz=true devolve o claro como tinta.
export function tom(reg, { preto, branco, gama = 1, luz = false, auto = true, baixo = 0.01, alto = 0.985 } = {}) {
  let p = preto, b = branco;
  if (auto && (p === undefined || b === undefined)) { const q = percentis(reg.a, baixo, alto); if (p === undefined) p = q.p; if (b === undefined) b = q.b; }
  if (p === undefined) p = 0; if (b === undefined) b = 1;
  const out = new Float32Array(reg.a.length), k = 1 / Math.max(1e-3, b - p);
  for (let i = 0; i < out.length; i++) {
    let v = clamp01((reg.a[i] - p) * k);
    if (gama !== 1) v = Math.pow(v, gama);
    out[i] = luz ? v : 1 - v;
  }
  return { ...reg, a: out };
}

export function curva(reg, fn) {
  const out = new Float32Array(reg.a.length);
  for (let i = 0; i < out.length; i++) out[i] = clamp01(fn(reg.a[i], i));
  return { ...reg, a: out };
}

export function multiplica(reg, outra) {
  const out = new Float32Array(reg.a.length);
  for (let i = 0; i < out.length; i++) out[i] = reg.a[i] * outra.a[i];
  return { ...reg, a: out };
}

// retícula de pontos (AM). lpi = linhas por polegada no desenho A4
export function pontos(reg, f, { lpi = 34, ang = 45, ganho = 1, fixo = false } = {}) {
  if (f.pb && !fixo) lpi *= 0.74;   // P&B: retícula mais grossa, de xerox
  if (!fixo && f.lpiFator) lpi *= f.lpiFator;   // molde de foto: retícula mais grossa ou mais fina
  const cel = 25.4 / lpi, celpx = cel * f.pxmm;
  const out = new Float32Array(reg.a.length);
  if (celpx < 3.2) { for (let i = 0; i < out.length; i++) out[i] = clamp01(reg.a[i] * ganho) * 0.93; return { ...reg, a: out }; }
  const co = Math.cos(ang * Math.PI / 180) / cel, si = Math.sin(ang * Math.PI / 180) / cel;
  const aa = (Math.PI / 2) / celpx * 1.1, inv = 1 / aa, TAU = Math.PI * 2;
  for (let j = 0; j < reg.h; j++) {
    const Y = (reg.y0 + j + 0.5) / f.pxmm;
    let i = j * reg.w;
    for (let x = 0; x < reg.w; x++, i++) {
      const d = reg.a[i] * ganho;
      if (d <= 0.002) continue;
      if (d >= 0.998) { out[i] = 1; continue; }
      const X = (reg.x0 + x + 0.5) / f.pxmm;
      const u = X * co + Y * si, v = -X * si + Y * co;
      const t = 0.5 - 0.25 * (Math.cos(TAU * u) + Math.cos(TAU * v));
      out[i] = clamp01((d - t) * inv + 0.5);
    }
  }
  return { ...reg, a: out };
}

// retícula de linhas
export function linhas(reg, f, { lpi = 30, ang = 45, ganho = 1, fixo = false } = {}) {
  if (f.pb && !fixo) lpi *= 0.74;
  if (!fixo && f.lpiFator) lpi *= f.lpiFator;
  const cel = 25.4 / lpi, celpx = cel * f.pxmm;
  const out = new Float32Array(reg.a.length);
  if (celpx < 2.6) { for (let i = 0; i < out.length; i++) out[i] = clamp01(reg.a[i] * ganho) * 0.9; return { ...reg, a: out }; }
  const co = Math.cos(ang * Math.PI / 180) / cel, si = Math.sin(ang * Math.PI / 180) / cel;
  const inv = celpx / Math.PI / 1.1, TAU = Math.PI * 2;
  for (let j = 0; j < reg.h; j++) {
    const Y = (reg.y0 + j + 0.5) / f.pxmm;
    let i = j * reg.w;
    for (let x = 0; x < reg.w; x++, i++) {
      const d = reg.a[i] * ganho;
      if (d <= 0.002) continue;
      const X = (reg.x0 + x + 0.5) / f.pxmm;
      const t = 0.5 - 0.5 * Math.cos(TAU * (X * co + Y * si));
      out[i] = clamp01((d - t) * inv + 0.5);
    }
  }
  return { ...reg, a: out };
}

// grão estocástico (como a retícula do riso)
export function grao(reg, f, { tam = 0.11, semente = 7, ganho = 1 } = {}) {
  const out = new Float32Array(reg.a.length);
  if (tam * f.pxmm < 1.05) { for (let i = 0; i < out.length; i++) out[i] = clamp01(reg.a[i] * ganho); return { ...reg, a: out }; }
  const k = 1 / tam / f.pxmm;
  for (let j = 0; j < reg.h; j++) {
    const gy = Math.floor((reg.y0 + j) * k);
    let i = j * reg.w;
    for (let x = 0; x < reg.w; x++, i++) {
      const d = reg.a[i] * ganho;
      if (d <= 0.002) continue;
      out[i] = d > hash2(Math.floor((reg.x0 + x) * k), gy, semente) ? 1 : 0;
    }
  }
  return { ...reg, a: out };
}

// fotocópia: limiar com borda suja
export function xerox(reg, f, { nivel = 0.5, suave = 0.06, sujeira = 0.18, semente = 3 } = {}) {
  const out = new Float32Array(reg.a.length);
  const fino = 1 / (0.09 * f.pxmm), largo = 1 / (0.7 * f.pxmm);
  const e0 = nivel - suave, e1 = nivel + suave, k = 1 / Math.max(1e-4, e1 - e0);
  for (let j = 0; j < reg.h; j++) {
    const yy = reg.y0 + j;
    let i = j * reg.w;
    for (let x = 0; x < reg.w; x++, i++) {
      const xx = reg.x0 + x;
      const n = (hash2(Math.floor(xx * fino), Math.floor(yy * fino), semente) - 0.5) * 0.55 + (ruido(xx * largo, yy * largo, semente + 9) - 0.5);
      const v = (reg.a[i] + n * sujeira - e0) * k;
      out[i] = v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
    }
  }
  return { ...reg, a: out };
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// pixel 8-bit com pontilhado ordenado (Bayer 4x4); pix = lado do pixel em mm
export function bayer(reg, f, { pix = 1.1, ganho = 1, niveis = 1 } = {}) {
  const out = new Float32Array(reg.a.length);
  const ppx = pix * f.pxmm;
  const gx0 = Math.floor(reg.x0 / ppx), gy0 = Math.floor(reg.y0 / ppx);
  const gx1 = Math.ceil((reg.x0 + reg.w) / ppx), gy1 = Math.ceil((reg.y0 + reg.h) / ppx);
  for (let gy = gy0; gy < gy1; gy++) {
    const ya = Math.max(0, Math.round(gy * ppx) - reg.y0), yb = Math.min(reg.h, Math.round((gy + 1) * ppx) - reg.y0);
    if (yb <= ya) continue;
    for (let gx = gx0; gx < gx1; gx++) {
      const xa = Math.max(0, Math.round(gx * ppx) - reg.x0), xb = Math.min(reg.w, Math.round((gx + 1) * ppx) - reg.x0);
      if (xb <= xa) continue;
      let s = 0, n = 0;
      const sy = Math.max(1, ((yb - ya) / 3) | 0), sx = Math.max(1, ((xb - xa) / 3) | 0);
      for (let y = ya; y < yb; y += sy) for (let x = xa; x < xb; x += sx) { s += reg.a[y * reg.w + x]; n++; }
      const d = clamp01((s / n) * ganho);
      const lim = BAYER4[((gy & 3) << 2) | (gx & 3)];
      let v;
      if (niveis > 1) { const q = d * niveis; const base = Math.floor(q); v = (base + (q - base > lim ? 1 : 0)) / niveis; } else v = d > lim ? 1 : 0;
      if (v <= 0) continue;
      for (let y = ya; y < yb; y++) { let o = y * reg.w + xa; for (let x = xa; x < xb; x++) out[o++] = v; }
    }
  }
  return { ...reg, a: out };
}

// desfoque (três caixas ≈ gaussiano). r em px
export function desfoca(reg, r) {
  r = Math.max(0, Math.round(r));
  if (!r) return { ...reg, a: reg.a.slice() };
  const { w, h } = reg; let a = reg.a.slice(), b = new Float32Array(a.length);
  const passa = (src, dst, horiz) => {
    const n = horiz ? w : h, m = horiz ? h : w, d = 2 * r + 1;
    for (let l = 0; l < m; l++) {
      let s = 0;
      const at = (k) => { k = k < 0 ? 0 : k >= n ? n - 1 : k; return horiz ? src[l * w + k] : src[k * w + l]; };
      for (let k = -r; k <= r; k++) s += at(k);
      for (let k = 0; k < n; k++) {
        if (horiz) dst[l * w + k] = s / d; else dst[k * w + l] = s / d;
        s += at(k + r + 1) - at(k - r);
      }
    }
  };
  for (let it = 0; it < 3; it++) { passa(a, b, true); passa(b, a, false); }
  return { ...reg, a };
}

// bordas (Sobel), normalizadas 0..1
export function bordas(reg, { forca = 1 } = {}) {
  const { w, h, a } = reg, out = new Float32Array(a.length);
  let mx = 1e-6;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = a[i - w + 1] + 2 * a[i + 1] + a[i + w + 1] - a[i - w - 1] - 2 * a[i - 1] - a[i + w - 1];
    const gy = a[i + w - 1] + 2 * a[i + w] + a[i + w + 1] - a[i - w - 1] - 2 * a[i - w] - a[i - w + 1];
    const g = Math.hypot(gx, gy); out[i] = g; if (g > mx) mx = g;
  }
  const q = percentis(out.map((v) => v / mx), 0.5, 0.995).b * mx;
  for (let i = 0; i < out.length; i++) out[i] = clamp01(out[i] / q * forca);
  return { ...reg, a: out };
}

export function posteriza(reg, niveis = 2, suave = 0.04) {
  const out = new Float32Array(reg.a.length);
  for (let i = 0; i < out.length; i++) {
    const q = reg.a[i] * niveis, b = Math.floor(q), fr = q - b;
    const t = clamp01((fr - 0.5) / suave + 0.5);
    out[i] = clamp01((b + t) / niveis);
  }
  return { ...reg, a: out };
}

// desloca faixas horizontais (glitch). faixas: [{y0,y1,dx}] em mm
export function deslocaFaixas(reg, f, faixas) {
  const out = reg.a.slice();
  for (const fx of faixas) {
    const a = Math.max(0, Math.round(fx.y0 * f.pxmm) - reg.y0), b = Math.min(reg.h, Math.round(fx.y1 * f.pxmm) - reg.y0);
    const d = Math.round(fx.dx * f.pxmm);
    for (let y = a; y < b; y++) for (let x = 0; x < reg.w; x++) {
      let sx = x - d; sx = sx < 0 ? 0 : sx >= reg.w ? reg.w - 1 : sx;
      out[y * reg.w + x] = reg.a[y * reg.w + sx];
    }
  }
  return { ...reg, a: out };
}
