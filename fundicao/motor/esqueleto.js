// ESQUELETO: lê a composição de uma foto de referência, para o cartaz repetir a estrutura.
// Acha:
//  - blocos de texto: onde estão, quantas linhas, tamanho da letra, alinhamento, peso e se a letra é vazada;
//  - formas chapadas: círculo, retângulo, faixa, faixa diagonal, polígono ou mancha, na cor da tinta ou do destaque;
//  - áreas de imagem (gravura, foto, desenho) e o vazio.
// Tudo sai em coordenadas de 0 a 1 da foto. O texto da foto não é lido nem copiado: só o lugar e o jeito dele.

const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// componentes conexos (4 vizinhos) de uma máscara; devolve listas de índices
function componentes(mask, w, h, minimo = 1) {
  const rot = new Int32Array(w * h).fill(-1), out = [], pilha = [];
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || rot[i] >= 0) continue;
    const id = out.length, lista = [];
    rot[i] = id; pilha.push(i);
    while (pilha.length) {
      const p = pilha.pop(); lista.push(p);
      const x = p % w, y = (p / w) | 0;
      if (x > 0 && mask[p - 1] && rot[p - 1] < 0) { rot[p - 1] = id; pilha.push(p - 1); }
      if (x < w - 1 && mask[p + 1] && rot[p + 1] < 0) { rot[p + 1] = id; pilha.push(p + 1); }
      if (y > 0 && mask[p - w] && rot[p - w] < 0) { rot[p - w] = id; pilha.push(p - w); }
      if (y < h - 1 && mask[p + w] && rot[p + w] < 0) { rot[p + w] = id; pilha.push(p + w); }
    }
    out.push(lista.length >= minimo ? lista : null);
  }
  return out.filter(Boolean);
}
function caixaDe(lista, w) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (const p of lista) { const x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
// envoltória convexa (cadeia monótona)
function envoltoria(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const baixo = [], cima = [];
  for (const p of pts) { while (baixo.length >= 2 && cruz(baixo[baixo.length - 2], baixo[baixo.length - 1], p) <= 0) baixo.pop(); baixo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (cima.length >= 2 && cruz(cima[cima.length - 2], cima[cima.length - 1], p) <= 0) cima.pop(); cima.push(p); }
  return baixo.slice(0, -1).concat(cima.slice(0, -1));
}
const areaPoligono = (pl) => { let s = 0; for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
// simplifica o polígono (Douglas-Peucker, fechado)
function simplifica(pl, tol) {
  if (pl.length <= 4) return pl;
  const dp = (a, b) => {
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) {
      const [x0, y0] = pl[a], [x1, y1] = pl[b % pl.length], [x, y] = pl[i];
      const L = Math.hypot(x1 - x0, y1 - y0) || 1, d = Math.abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L;
      if (d > md) { md = d; mi = i; }
    }
    return md > tol ? [...dp(a, mi).slice(0, -1), ...dp(mi, b)] : [pl[a], pl[b % pl.length]];
  };
  const meio = Math.floor(pl.length / 2);
  return [...dp(0, meio).slice(0, -1), ...dp(meio, pl.length).slice(0, -1)];
}

// ---------- texto: letras soltas que se alinham numa linha ----------
// Cada letra é uma mancha de uma cor só, de tamanho de letra. Letras vizinhas, de altura parecida e alinhadas,
// formam uma linha. Funciona com letra escura no papel e com letra vazada (cor do papel num bloco de cor),
// e acha também a linha inclinada (cartaz construtivista).
function linhasDeLetras(papel, w, h, tinta) {
  const cand = [];
  // r = 0..3: cada cor do molde; r = 4: tudo o que não é papel (letra pequena, com as bordas suavizadas)
  for (let r = 0; r < 5; r++) {
    const m = new Uint8Array(w * h); let tem = 0;
    for (let i = 0; i < w * h; i++) if (r === 4 ? tinta[i] : papel[i] === r) { m[i] = 1; tem++; }
    if (!tem) continue;
    for (const comp of componentes(m, w, h, 10)) {
      const [x0, y0, x1, y1] = caixaDe(comp, w), bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const lado = Math.max(bw, bh), curto = Math.min(bw, bh);
      if (lado < 0.01 * h || curto > 0.3 * h || lado > 6 * curto) continue;
      const cheio = comp.length / (bw * bh);
      if (cheio < 0.12 || cheio > 0.9) continue;
      cand.push({ r, x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: bw, h: bh, comp });
    }
  }
  if (cand.length > 5000) { cand.sort((p, q) => q.comp.length - p.comp.length); cand.length = 5000; }
  const pai = cand.map((_, i) => i), raiz = (i) => (pai[i] === i ? i : (pai[i] = raiz(pai[i])));
  const une = (i, j) => { pai[raiz(i)] = raiz(j); };
  const dentroDe = (p, q) => p.x0 >= q.x0 && p.x1 <= q.x1 && p.y0 >= q.y0 && p.y1 <= q.y1;
  const ordem = cand.map((_, i) => i).sort((i, j) => cand[i].cx - cand[j].cx);
  // 1ª passada: linhas na horizontal
  for (let ii = 0; ii < ordem.length; ii++) {
    const p = cand[ordem[ii]];
    for (let jj = ii + 1; jj < ordem.length; jj++) {
      const q = cand[ordem[jj]];
      const hm = (p.h + q.h) / 2;
      if (q.cx - p.cx > 1.6 * hm + p.w / 2 + q.w / 2) break;
      if (p.r !== q.r || Math.max(p.h, q.h) / Math.min(p.h, q.h) > 1.7) continue;
      if (Math.abs(p.cy - q.cy) > 0.3 * hm || dentroDe(p, q) || dentroDe(q, p)) continue;
      const vaoX = q.x0 - p.x1;
      if (vaoX > 0.9 * hm) continue;
      une(ordem[ii], ordem[jj]);
    }
  }
  const grupos = new Map();
  cand.forEach((c, i) => { const k = raiz(i); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(c); });
  const linhas = [], usado = new Set();
  const avalia = (g, inclinada) => {
    if (g.length < 3) return null;
    const hs = g.map((c) => (inclinada ? Math.min(c.w, c.h) * 0 + Math.max(c.w, c.h) : c.h)).sort((a, b) => a - b), hmed = hs[hs.length >> 1];
    if (g.filter((c) => { const v = inclinada ? Math.max(c.w, c.h) : c.h; return v > 0.62 * hmed && v < 1.6 * hmed; }).length < 0.7 * g.length) return null;
    let mx = 0, my = 0; for (const c of g) { mx += c.cx; my += c.cy; } mx /= g.length; my /= g.length;
    let sxx = 0, syy = 0, sxy = 0; for (const c of g) { sxx += (c.cx - mx) ** 2; syy += (c.cy - my) ** 2; sxy += (c.cx - mx) * (c.cy - my); }
    const ang = inclinada ? 0.5 * Math.atan2(2 * sxy, sxx - syy) : 0;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    let res = 0, tmin = Infinity, tmax = -Infinity;
    for (const c of g) { const t = (c.cx - mx) * ux + (c.cy - my) * uy, d = -(c.cx - mx) * uy + (c.cy - my) * ux; res += d * d; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); }
    res = Math.sqrt(res / g.length);
    if (res > 0.32 * hmed || tmax - tmin < 1.8 * hmed) return null;
    // ritmo: letras ocupam a linha sem buracos enormes
    let tinta = 0; for (const c of g) tinta += c.comp.length;
    const ocupa = tinta / ((tmax - tmin + hmed) * hmed);
    if (ocupa < 0.1 || ocupa > 0.85) return null;
    return { g, ang, hmed, ocupa, cx: mx, cy: my, comp: tmax - tmin + hmed };
  };
  for (const g of grupos.values()) {
    const l = avalia(g, false);
    if (l) { linhas.push(l); for (const c of g) usado.add(c); }
  }
  // 2ª passada: o que sobrou, em qualquer direção (linha inclinada)
  const resto = cand.filter((c) => !usado.has(c) && c.h > 0.03 * h);
  const pai2 = resto.map((_, i) => i), raiz2 = (i) => (pai2[i] === i ? i : (pai2[i] = raiz2(pai2[i])));
  for (let i = 0; i < resto.length; i++) for (let j = i + 1; j < resto.length; j++) {
    const p = resto[i], q = resto[j], sp = Math.max(p.w, p.h), sq = Math.max(q.w, q.h);
    if (p.r !== q.r || Math.max(sp, sq) / Math.min(sp, sq) > 1.7) continue;
    if (Math.hypot(p.cx - q.cx, p.cy - q.cy) > 1.25 * (sp + sq) / 2 || dentroDe(p, q) || dentroDe(q, p)) continue;
    pai2[raiz2(i)] = raiz2(j);
  }
  const g2 = new Map(); resto.forEach((c, i) => { const k = raiz2(i); if (!g2.has(k)) g2.set(k, []); g2.get(k).push(c); });
  for (const g of g2.values()) {
    const l = avalia(g, true);
    if (l && Math.abs(Math.sin(l.ang)) > 0.17) linhas.push(l);
  }
  return linhas;
}

// média 3×3 (tira o grão sem apagar a forma)
function borra(v, w, h) {
  const t = new Float32Array(v.length), o = new Float32Array(v.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = x > 0 ? i - 1 : i, d = x < w - 1 ? i + 1 : i; t[i] = (v[e] + v[i] + v[d]) / 3; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = y > 0 ? i - w : i, b = y < h - 1 ? i + w : i; o[i] = (t[c] + t[i] + t[b]) / 3; }
  return o;
}

// tapa os furos pequenos de uma forma (cada furo com menos de 8% da área dela)
function tapaFuros(comp, gw, gh) {
  const [x0, y0, x1, y1] = caixaDe(comp, gw), bw = x1 - x0 + 3, bh = y1 - y0 + 3;
  const dentro = new Uint8Array(bw * bh);
  for (const p of comp) dentro[((p / gw | 0) - y0 + 1) * bw + (p % gw - x0 + 1)] = 1;
  const visto = dentro.slice(), fila = [0]; visto[0] = 2;
  while (fila.length) {
    const i = fila.pop(), x = i % bw, y = (i / bw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < bw && yy < bh && !visto[yy * bw + xx]) { visto[yy * bw + xx] = 2; fila.push(yy * bw + xx); } }
  }
  const furos = [];
  for (let i = 0; i < visto.length; i++) if (!visto[i]) {   // começo de um furo: mede o tamanho dele
    const f = [i]; visto[i] = 3;
    for (let k = 0; k < f.length; k++) { const x = f[k] % bw, y = (f[k] / bw) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * bw + x + dx; if (!visto[j]) { visto[j] = 3; f.push(j); } } }
    if (f.length < comp.length * 0.08) furos.push(...f);
  }
  if (!furos.length) return comp;
  return comp.concat(furos.map((i) => (((i / bw) | 0) + y0 - 1) * gw + (i % bw) + x0 - 1));
}

function solidezDe(comp, gw) {
  const pts = []; for (const p of comp) { const x = p % gw, y = (p / gw) | 0; pts.push([x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]); }
  return comp.length / Math.max(1, areaPoligono(envoltoria(pts)));
}
// fechamento (dilata e erode r células): junta o que um recorte separou
function fecha(comp, gw, gh, r) {
  const [x0, y0, x1, y1] = caixaDe(comp, gw), bw = x1 - x0 + 1 + 2 * r, bh = y1 - y0 + 1 + 2 * r;
  let m = new Uint8Array(bw * bh);
  for (const p of comp) m[((p / gw | 0) - y0 + r) * bw + (p % gw - x0 + r)] = 1;
  const passo = (src, dil) => { const o = new Uint8Array(bw * bh); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let v = dil ? 0 : 1; for (let j = -1; j <= 1 && (dil ? !v : v); j++) for (let i = -1; i <= 1; i++) { const xx = x + i, yy = y + j; const q = xx >= 0 && yy >= 0 && xx < bw && yy < bh ? src[yy * bw + xx] : 0; if (dil && q) { v = 1; break; } if (!dil && !q) { v = 0; break; } } o[y * bw + x] = v; } return o; };
  for (let k = 0; k < r; k++) m = passo(m, true);
  for (let k = 0; k < r; k++) m = passo(m, false);
  const out = [];
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (m[y * bw + x]) { const gx = x + x0 - r, gy = y + y0 - r; if (gx >= 0 && gy >= 0 && gx < gw && gy < gh) out.push(gy * gw + gx); }
  return out;
}

// ---------- esqueleto ----------
// lab: { L, a, b } (Float32Array, L em 0..100), w × h; cores: Lab do fundo, da tinta e do destaque
export function esqueleto({ L, a, b }, w, h, cores) {
  const n = w * h;
  // 1) papel de cada pixel: 0 fundo, 1 tinta, 2 destaque, 3 outra cor
  const papel = new Uint8Array(n);
  const ref = [cores.fundo, cores.tinta, cores.acento];
  for (let i = 0; i < n; i++) {
    let bj = 0, bd = Infinity;
    for (let j = 0; j < 3; j++) { const c = ref[j]; const d = (L[i] - c[0]) ** 2 + (a[i] - c[1]) ** 2 + (b[i] - c[2]) ** 2; if (d < bd) { bd = d; bj = j; } }
    papel[i] = bd > 40 * 40 ? 3 : bj;
  }
  // 2) bordas (Sobel na luminância) e direção delas
  const E = new Uint8Array(n);
  let fortes = 0, diag = 0, eixo = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = (L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1]) - (L[i - w - 1] + 2 * L[i - 1] + L[i + w - 1]);
    const gy = (L[i + w - 1] + 2 * L[i + w] + L[i + w + 1]) - (L[i - w - 1] + 2 * L[i - w] + L[i - w + 1]);
    if (Math.hypot(gx, gy) / 400 > 0.12) {
      E[i] = 1; fortes++;
      const s = Math.abs(Math.sin(2 * Math.atan2(gy, gx)));
      if (s > 0.8) diag++; else if (s < 0.26) eixo++;
    }
  }
  // 3) texto: letras que se alinham em linhas
  const tintaM = new Uint8Array(n);
  for (let i = 0; i < n; i++) tintaM[i] = (L[i] - cores.fundo[0]) ** 2 + (a[i] - cores.fundo[1]) ** 2 + (b[i] - cores.fundo[2]) ** 2 > 24 * 24 ? 1 : 0;
  let ls0 = linhasDeLetras(papel, w, h, tintaM);
  // a mesma linha achada duas vezes (pela cor e pela tinta): fica a que tem mais letra
  const caixaL = (l) => { let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; for (const c of l.g) { x0 = Math.min(x0, c.x0); y0 = Math.min(y0, c.y0); x1 = Math.max(x1, c.x1); y1 = Math.max(y1, c.y1); } return [x0, y0, x1, y1]; };
  ls0.forEach((l) => (l.cx4 = caixaL(l)));
  ls0.sort((p, q) => q.g.length - p.g.length);
  ls0 = ls0.filter((l, i) => !ls0.slice(0, i).some((m) => { const [a0, b0, a1, b1] = l.cx4, [c0, d0, c1, d1] = m.cx4; const o = Math.max(0, Math.min(a1, c1) - Math.max(a0, c0)) * Math.max(0, Math.min(b1, d1) - Math.max(b0, d0)); return o > 0.5 * (a1 - a0) * (b1 - b0); }));
  const ehLetra = new Uint8Array(n), fundoDaLetra = new Uint8Array(n);
  const linhas = [];
  for (const l of ls0) {
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1, area = 0;
    for (const c of l.g) { x0 = Math.min(x0, c.x0); y0 = Math.min(y0, c.y0); x1 = Math.max(x1, c.x1); y1 = Math.max(y1, c.y1); area += c.comp.length; }
    // cor de fundo da linha: o que está em volta das letras
    let r = l.g[0].r;
    if (r === 4) {   // cor da letra: a mais comum entre os pixels dela (sem contar o papel)
      const k = [0, 0, 0, 0]; for (const c of l.g) for (const p of c.comp) k[papel[p]]++;
      k[0] = -1; r = k.indexOf(Math.max(...k));
    }
    const cont = [0, 0, 0, 0];
    for (let x = x0; x <= x1; x++) for (const y of [y0 - 2, y1 + 2]) if (y >= 0 && y < h) cont[papel[y * w + x]]++;
    for (let y = y0; y <= y1; y++) for (const x of [x0 - 2, x1 + 2]) if (x >= 0 && x < w) cont[papel[y * w + x]]++;
    cont[r] = -1;
    const fundoL = cont.indexOf(Math.max(...cont));
    for (const c of l.g) for (const p of c.comp) { ehLetra[p] = 1; fundoDaLetra[p] = fundoL; }
    linhas.push({ x0, y0, x1, y1, r, fundo: fundoL, hmed: l.hmed, ang: l.ang, ocupa: l.ocupa, cx: l.cx, cy: l.cy, comp: l.comp });
  }
  // linhas vizinhas, retas, de altura e cor parecidas, viram um bloco
  linhas.sort((p, q) => p.y0 - q.y0);
  const blocos = [];
  for (const l of linhas) {
    const reta = Math.abs(Math.sin(l.ang)) < 0.17;
    const bl = reta && blocos.find((bk) => {
      const u = bk.linhas[bk.linhas.length - 1];
      if (Math.abs(Math.sin(u.ang)) >= 0.17 || u.r !== l.r || u.fundo !== l.fundo) return false;
      const ov = Math.min(u.x1, l.x1) - Math.max(u.x0, l.x0);
      return l.y0 - u.y1 <= 1.4 * Math.max(l.hmed, u.hmed) && l.y0 > u.y0 && ov > 0.2 * Math.min(u.x1 - u.x0, l.x1 - l.x0) && l.hmed / u.hmed > 0.6 && l.hmed / u.hmed < 1.65;
    });
    if (bl) bl.linhas.push(l); else blocos.push({ linhas: [l] });
  }
  const textos = blocos.map((bk) => {
    const ls = bk.linhas, l0 = ls[0];
    const x0 = Math.min(...ls.map((l) => l.x0)), x1 = Math.max(...ls.map((l) => l.x1)), y0 = Math.min(...ls.map((l) => l.y0)), y1 = Math.max(...ls.map((l) => l.y1));
    const alts = ls.map((l) => l.hmed).sort((p, q) => p - q), corpo = alts[Math.floor(alts.length / 2)] / h;
    let alinha;
    if (ls.length >= 2) {
      const dp = (v) => { const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
      const e = dp(ls.map((l) => l.x0)), d = dp(ls.map((l) => l.x1)), c = dp(ls.map((l) => (l.x0 + l.x1) / 2));
      alinha = c <= Math.min(e, d) * 0.9 ? 'centro' : e <= d ? 'esquerda' : 'direita';
    } else {
      const cx = (x0 + x1) / 2 / w;
      alinha = Math.abs(cx - 0.5) < 0.07 ? 'centro' : x0 / w < 1 - x1 / w ? 'esquerda' : 'direita';
    }
    const ocupa = ls.reduce((s, l) => s + l.ocupa, 0) / ls.length;
    const inclinada = Math.abs(Math.sin(l0.ang)) >= 0.17;
    const t = {
      caixa: [x0 / w, y0 / h, (x1 - x0 + 1) / w, (y1 - y0 + 1) / h], linhas: ls.length, corpo: +corpo.toFixed(4), alinha,
      peso: ocupa > 0.5 ? 'pesado' : ocupa > 0.33 ? 'medio' : 'leve', ocupa: +ocupa.toFixed(3),
      letra: l0.r === 3 ? 1 : l0.r, fundo: l0.fundo === 3 ? 1 : l0.fundo, vazado: l0.r === 0 && l0.fundo !== 0,
      area: ((x1 - x0) * (y1 - y0)) / n,
    };
    if (inclinada) Object.assign(t, { ang: l0.ang, centro: [l0.cx / w, l0.cy / h], comp: l0.comp / w, alt: l0.hmed / h });
    return t;
  }).filter((t) => t.area > 0.0008);
  // a sombra deslocada de um verso (desregistro) não é outro bloco
  const ov = (p, q) => Math.max(0, Math.min(p.caixa[0] + p.caixa[2], q.caixa[0] + q.caixa[2]) - Math.max(p.caixa[0], q.caixa[0])) * Math.max(0, Math.min(p.caixa[1] + p.caixa[3], q.caixa[1] + q.caixa[3]) - Math.max(p.caixa[1], q.caixa[1]));
  textos.sort((p, q) => q.ocupa * q.area - p.ocupa * p.area);
  for (let i = textos.length - 1; i >= 0; i--) if (!textos[i].ang && textos.slice(0, i).some((q) => !q.ang && ov(textos[i], q) > 0.5 * textos[i].caixa[2] * textos[i].caixa[3])) textos.splice(i, 1);
  // palavras da mesma linha separadas por um vão maior (ou por um ponto) voltam a ser um bloco só
  for (let mudou = true; mudou;) {
    mudou = false;
    for (let i = 0; i < textos.length && !mudou; i++) for (let j = 0; j < textos.length && !mudou; j++) {
      const p = textos[i], q = textos[j];
      if (i === j || p.ang || q.ang || p.vazado !== q.vazado || Math.max(p.corpo, q.corpo) / Math.min(p.corpo, q.corpo) > 1.3) continue;
      const [px, py, pw, ph] = p.caixa, [qx, qy, qw, qh] = q.caixa;
      const vert = Math.min(py + ph, qy + qh) - Math.max(py, qy), vao = qx - (px + pw);
      if (vert < 0.6 * Math.min(ph, qh) || vao < 0 || vao * w > 4.5 * p.corpo * h) continue;
      const x0 = Math.min(px, qx), y0 = Math.min(py, qy), x1 = Math.max(px + pw, qx + qw), y1 = Math.max(py + ph, qy + qh);
      textos[i] = { ...p, caixa: [x0, y0, x1 - x0, y1 - y0], linhas: Math.max(p.linhas, q.linhas), area: p.area + q.area, alinha: p.alinha === q.alinha ? p.alinha : (x0 < 1 - x1 ? 'esquerda' : 'direita') };
      textos.splice(j, 1); mudou = true;
    }
  }
  textos.sort((p, q) => q.corpo * Math.sqrt(q.caixa[2]) - p.corpo * Math.sqrt(p.caixa[2]));

  // 4) grade de células para formas e imagens (o texto fica de fora).
  // Aqui a foto é vista um pouco desfocada: o grão da riso e do xerox some e a cor chapada continua chapada.
  const Ls = borra(L, w, h), as = borra(a, w, h), bs = borra(b, w, h);
  const papelS = new Uint8Array(n), Es = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let bj = 0, bd = Infinity;
    for (let j = 0; j < 3; j++) { const q = ref[j]; const d = (Ls[i] - q[0]) ** 2 + (as[i] - q[1]) ** 2 + (bs[i] - q[2]) ** 2; if (d < bd) { bd = d; bj = j; } }
    papelS[i] = bd > 40 * 40 ? 3 : bj;
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = (Ls[i - w + 1] + 2 * Ls[i + 1] + Ls[i + w + 1]) - (Ls[i - w - 1] + 2 * Ls[i - 1] + Ls[i + w - 1]);
    const gy = (Ls[i + w - 1] + 2 * Ls[i + w] + Ls[i + w + 1]) - (Ls[i - w - 1] + 2 * Ls[i - w] + Ls[i - w + 1]);
    if (Math.hypot(gx, gy) / 400 > 0.12) Es[i] = 1;
  }
  const c = Math.max(2, Math.round(w / 110)), gw = Math.floor(w / c), gh = Math.floor(h / c), ng = gw * gh;
  const fr = [new Float32Array(ng), new Float32Array(ng), new Float32Array(ng), new Float32Array(ng)], bo = new Float32Array(ng);
  let perto = ehLetra;   // a borda da letra (uns 3 px em volta) também é letra
  for (let k = 0; k < 3; k++) {
    const nv = perto.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (perto[i - 1] || perto[i + 1] || perto[i - w] || perto[i + w]) nv[i] = 1; }
    perto = nv;
  }
  for (let y = 0; y < gh * c; y++) for (let x = 0; x < gw * c; x++) {
    const g = ((y / c) | 0) * gw + ((x / c) | 0), i = y * w + x;
    fr[ehLetra[i] ? fundoDaLetra[i] : papelS[i]][g]++; if (!perto[i]) bo[g] += Es[i];
  }
  const cc = c * c; for (let g = 0; g < ng; g++) { for (let j = 0; j < 4; j++) fr[j][g] /= cc; bo[g] /= cc; }
  const fora = new Uint8Array(ng);
  // formas: células chapadas de uma cor só (sem textura). Texto vazado: a forma por baixo dele continua forma.
  const formas = [];
  const tratado = new Uint8Array(ng);
  for (const cor of [1, 2, 3]) {
    const m = new Uint8Array(ng);
    for (let g = 0; g < ng; g++) if (bo[g] <= 0.22 && fr[cor][g] >= 0.72) m[g] = 1;
    for (const comp0 of componentes(m, gw, gh, Math.max(6, Math.round(ng * 0.002)))) {
      let comp = tapaFuros(comp0, gw, gh);   // letra que não foi lida como letra deixa furo na forma
      // caixa de colagem com letra recortada: a letra come a borda da forma. Fechando o recorte, a caixa volta a ser caixa.
      // Só fecha se o que entra for cheio de borda (letra), não papel liso (o vão entre dois círculos continua vão).
      if (solidezDe(comp, gw) < 0.9) {
        const tem = new Set(comp);
        for (const r of [2, 4, 6]) {
          const fc = tapaFuros(fecha(comp, gw, gh, r), gw, gh), novo = fc.filter((p) => !tem.has(p));
          const borda = novo.length ? novo.filter((p) => bo[p] > 0.1).length / novo.length : 0, sol = solidezDe(fc, gw);
          if (sol >= 0.88 && borda >= 0.3 && fc.length <= comp.length * 2.5) { comp = fc; break; }
        }
      }
      const [x0, y0, x1, y1] = caixaDe(comp, gw), bw = x1 - x0 + 1, bh = y1 - y0 + 1, area = comp.length;
      let mx = 0, my = 0; for (const p of comp) { mx += p % gw + 0.5; my += ((p / gw) | 0) + 0.5; } mx /= area; my /= area;
      let sxx = 0, syy = 0, sxy = 0; for (const p of comp) { const dx = p % gw + 0.5 - mx, dy = ((p / gw) | 0) + 0.5 - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
      sxx /= area; syy /= area; sxy /= area;
      const tr = sxx + syy, det = sxx * syy - sxy * sxy, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = Math.max(1e-6, tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det)));
      const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), along = Math.sqrt(l1 / l2);
      const pts = []; for (const p of comp) { const x = p % gw, y = (p / gw) | 0; pts.push([x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]); }
      const env = envoltoria(pts), solidez = area / Math.max(1, areaPoligono(env)), cheio = area / (bw * bh);
      const fora45 = Math.abs(Math.sin(2 * ang));
      let tipo;
      if (cheio >= 0.7 && cheio <= 0.88 && along <= 1.3 && solidez >= 0.9) tipo = 'circulo';
      else if (cheio >= 0.86) tipo = bw / bh >= 3.2 || bh / bw >= 3.2 ? 'faixa' : 'retangulo';
      else if (solidez >= 0.86 && along >= 2 && fora45 > 0.35) tipo = 'diagonal';
      else if (solidez >= 0.9) tipo = 'poligono';
      else tipo = 'mancha';
      const f = { tipo, cor: cor === 3 ? 'outra' : cor === 1 ? 'tinta' : 'acento', caixa: [x0 / gw, y0 / gh, bw / gw, bh / gh], area: area / ng };
      if (tipo === 'diagonal') Object.assign(f, { centro: [mx / gw, my / gh], ang, comp: Math.sqrt(12 * l1) / gw, larg: Math.sqrt(12 * l2) / gw });
      if (tipo === 'poligono') f.pontos = simplifica(env, 1.2).map(([x, y]) => [+(x / gw).toFixed(4), +(y / gh).toFixed(4)]);
      if (tipo === 'mancha') {   // guarda a forma numa grade pequena
        const s = Math.max(1, Math.ceil(Math.max(bw, bh) / 48)), mw = Math.ceil(bw / s), mh = Math.ceil(bh / s), bits = new Array(mw * mh).fill(0);
        for (const p of comp) { const x = ((p % gw) - x0) / s | 0, y = (((p / gw) | 0) - y0) / s | 0; bits[y * mw + x]++; }
        f.mascara = { w: mw, h: mh, bits: bits.map((v) => (v >= (s * s) / 2 ? 1 : 0)).join('') };
      }
      for (const p of comp) tratado[p] = 1;
      // mancha pequena é sujeira (ou letra solta): fica de fora
      if (f.area < (tipo === 'mancha' ? 0.006 : 0.0015)) continue;
      formas.push(f);
    }
  }
  formas.sort((p, q) => q.area - p.area);
  if (formas.length > 14) formas.length = 14;
  // 5) imagens: células com muito detalhe (gravura, foto, padrão), longe do texto e da borda das formas
  const perto2 = tratado.slice();
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (tratado[y * gw + x]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) perto2[yy * gw + xx] = 1; }
  for (const t of textos) {
    const m = t.corpo * 0.6, [u, v, tw, th] = t.caixa;
    const gx0 = Math.max(0, Math.floor((u - m * h / w) * gw)), gx1 = Math.min(gw - 1, Math.ceil((u + tw + m * h / w) * gw));
    const gy0 = Math.max(0, Math.floor((v - m) * gh)), gy1 = Math.min(gh - 1, Math.ceil((v + th + m) * gh));
    for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) perto2[y * gw + x] = 1;
  }
  const det = new Uint8Array(ng);
  for (let g = 0; g < ng; g++) if (!perto2[g] && (bo[g] > 0.14 || (fr[3][g] > 0.3 && bo[g] > 0.06))) det[g] = 1;
  const det2 = det.slice();   // junta o que está perto (uma gravura é feita de traços soltos)
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (det[y * gw + x]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh && !fora[yy * gw + xx]) det2[yy * gw + xx] = 1; }
  const imagens = [];
  for (const comp of componentes(det2, gw, gh, Math.round(ng * 0.02))) {
    if (comp.filter((p) => det[p]).length < ng * 0.012) continue;   // pouco detalhe de verdade
    const [x0, y0, x1, y1] = caixaDe(comp, gw), bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    const cont = [0, 0, 0, 0]; for (const p of comp) for (let j = 1; j < 4; j++) cont[j] += fr[j][p];
    const cheio = comp.length / (bw * bh);
    if (bw < gw * 0.08 || bh < gh * 0.07) continue;   // fio ou linha de texto, não imagem
    imagens.push({ caixa: [x0 / gw, y0 / gh, bw / gw, bh / gh], area: comp.length / ng, cor: cont[2] > cont[1] * 1.3 ? 'acento' : 'tinta', circulo: cheio > 0.68 && cheio < 0.86 && bw / bh > 0.8 && bw / bh < 1.25 });
  }
  imagens.sort((p, q) => q.area - p.area);
  // 6) medidas gerais da composição
  let vazio = 0, tinta = 0, simA = 0, simB = 0;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const g = y * gw + x, v = 1 - fr[0][g];
    if (fr[0][g] > 0.9 && bo[g] < 0.05) vazio++;
    tinta += v;
    const m = 1 - fr[0][y * gw + (gw - 1 - x)];
    simA += Math.abs(v - m); simB += v + m;
  }
  return {
    textos, formas, imagens: imagens.slice(0, 3),
    medidas: {
      vazio: vazio / ng, tinta: tinta / ng, simetria: simB ? 1 - simA / simB : 1,
      diagonal: fortes ? diag / fortes : 0, eixo: fortes ? eixo / fortes : 0, curvas: fortes ? 1 - (diag + eixo) / fortes : 0,
      elementos: textos.length + formas.length + Math.min(3, imagens.length),
    },
    proporcao: w / h,
  };
}
