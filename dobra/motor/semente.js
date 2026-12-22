// Aleatoriedade com semente: a mesma semente sempre gera o mesmo cartaz.

export function rng(semente) {
  let a = (semente >>> 0) || 1;
  const r = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (x, y) => x + (y - x) * r();
  r.int = (x, y) => Math.floor(x + (y - x + 1) * r());
  r.de = (arr) => arr[Math.floor(r() * arr.length)];
  r.chance = (p) => r() < p;
  r.sinal = () => (r() < 0.5 ? -1 : 1);
  r.embaralha = (arr) => {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    return c;
  };
  r.peso = (itens, pesos) => {
    const tot = pesos.reduce((s, p) => s + p, 0); let x = r() * tot;
    for (let i = 0; i < itens.length; i++) { x -= pesos[i]; if (x <= 0) return itens[i]; }
    return itens[itens.length - 1];
  };
  r.filho = () => rng(Math.floor(r() * 4294967296));
  return r;
}

export function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function ruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x, y, s, oitavas = 4) {
  let v = 0, amp = 0.5, f = 1, tot = 0;
  for (let i = 0; i < oitavas; i++) { v += amp * ruido(x * f, y * f, s + i * 101); tot += amp; amp *= 0.5; f *= 2; }
  return v / tot;
}

export function sementeNova() { return Math.floor(Math.random() * 4294967295) + 1; }
