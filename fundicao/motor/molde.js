// MOLDE: o app "tira o molde" de uma foto de referência (um cartaz, uma capa, um muro, uma roupa).
// Lê as cores, o contraste e a textura e devolve:
//  - uma paleta (papel, tinta e destaque; ou fundo escuro com tinta clara; ou neon),
//  - ajustes de textura (grão da tinta, desregistro, retícula, contraste da gravura),
//  - as estéticas mais parecidas com a foto.
// A foto não entra no cartaz: só os números que saem dela. Fonte e layout não são copiados.
import { rng } from './semente.js';
import { esqueleto } from './esqueleto.js';

// ---------- cor: sRGB ↔ Lab (D65) ----------
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const gam = (v) => { const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255); };
const fLab = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const iLab = (t) => (t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787);
export function paraLab([r, g, b]) {
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const fx = fLab(X), fy = fLab(Y), fz = fLab(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
export function deLab([L, a, b]) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = iLab(fx) * 0.95047, Y = iLab(fy), Z = iLab(fz) * 1.08883;
  return [gam(X * 3.2406 - Y * 1.5372 - Z * 0.4986), gam(-X * 0.9689 + Y * 1.8758 + Z * 0.0415), gam(X * 0.0557 - Y * 0.204 + Z * 1.057)];
}
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const croma = (l) => Math.hypot(l[1], l[2]);
const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------- leitura da foto ----------
// px: RGBA (Uint8ClampedArray) de uma cópia reduzida da foto, w × h (até ~480 px no lado maior)
export function tiraMolde(px, w, h) {
  const n = w * h;
  // 1) cores: k-médias em Lab numa amostra fixa (a mesma foto dá sempre o mesmo molde)
  const passo = Math.max(1, Math.floor(n / 14000));
  const amostra = [];
  for (let i = 0; i < n; i += passo) { const o = i * 4; if (px[o + 3] < 128) continue; amostra.push(paraLab([px[o], px[o + 1], px[o + 2]])); }
  const r = rng(91);
  const K = 8, cen = [amostra[Math.floor(r() * amostra.length)]];
  const dmin = new Float64Array(amostra.length).fill(Infinity);
  while (cen.length < K) {   // k-means++
    const c = cen[cen.length - 1]; let soma = 0;
    for (let i = 0; i < amostra.length; i++) { const d = dE(amostra[i], c) ** 2; if (d < dmin[i]) dmin[i] = d; soma += dmin[i]; }
    let alvo = r() * soma, j = 0;
    while (j < amostra.length - 1 && (alvo -= dmin[j]) > 0) j++;
    cen.push(amostra[j]);
  }
  const rot = new Int32Array(amostra.length);
  for (let it = 0; it < 14; it++) {
    const s = cen.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < amostra.length; i++) {
      let bj = 0, bd = Infinity;
      for (let j = 0; j < K; j++) { const d = dE(amostra[i], cen[j]); if (d < bd) { bd = d; bj = j; } }
      rot[i] = bj; const q = s[bj]; q[0] += amostra[i][0]; q[1] += amostra[i][1]; q[2] += amostra[i][2]; q[3]++;
    }
    for (let j = 0; j < K; j++) if (s[j][3]) cen[j] = [s[j][0] / s[j][3], s[j][1] / s[j][3], s[j][2] / s[j][3]];
  }
  let cores = cen.map((lab, j) => ({ lab, peso: 0 }));
  for (let i = 0; i < amostra.length; i++) cores[rot[i]].peso++;
  cores.forEach((c) => (c.peso /= amostra.length));
  // junta cores quase iguais
  cores.sort((a, b) => b.peso - a.peso);
  const juntas = [];
  for (const c of cores) {
    if (c.peso <= 0) continue;
    const par = juntas.find((j) => dE(j.lab, c.lab) < 11);
    if (par) { const t = par.peso + c.peso; par.lab = par.lab.map((v, k) => (v * par.peso + c.lab[k] * c.peso) / t); par.peso = t; }
    else juntas.push({ ...c });
  }
  cores = juntas.filter((c) => c.peso >= 0.012).sort((a, b) => b.peso - a.peso);
  cores.forEach((c) => (c.rgb = deLab(c.lab)));
  // 2) o fundo é a cor que domina a borda da foto
  const borda = new Float64Array(cores.length), mb = Math.max(1, Math.round(Math.min(w, h) * 0.06));
  let nb = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    if (x >= mb && x < w - mb && y >= mb && y < h - mb) continue;
    const o = (y * w + x) * 4, l = paraLab([px[o], px[o + 1], px[o + 2]]);
    let bj = 0, bd = Infinity; cores.forEach((c, j) => { const d = dE(l, c.lab); if (d < bd) { bd = d; bj = j; } });
    borda[bj]++; nb++;
  }
  cores.forEach((c, j) => (c.borda = nb ? borda[j] / nb : 0));
  const fundo = cores.reduce((a, c) => (c.borda * 0.7 + c.peso * 0.3 > a.borda * 0.7 + a.peso * 0.3 ? c : a), cores[0]);

  // 3) traços: luminância, grão, bordas, chapados, cor
  const L = new Float32Array(n), C = new Float32Array(n), HUE = new Float32Array(n), noFundo = new Uint8Array(n);
  const La = new Float32Array(n), Aa = new Float32Array(n), Ba = new Float32Array(n);
  const hist = new Float32Array(64);
  for (let i = 0; i < n; i++) {
    const o = i * 4, l = paraLab([px[o], px[o + 1], px[o + 2]]);
    L[i] = l[0] / 100; C[i] = croma(l); HUE[i] = Math.atan2(l[2], l[1]);
    La[i] = l[0]; Aa[i] = l[1]; Ba[i] = l[2];
    noFundo[i] = dE(l, fundo.lab) < 14 ? 1 : 0;
    hist[Math.min(63, Math.floor(L[i] * 64))]++;
  }
  // chapado: poucas cores dominam (histograma de picos); degradê e foto espalham os tons
  const picos = Float32Array.from(hist).sort().reverse().slice(0, 12).reduce((a, v) => a + v, 0) / n;
  const ord = Float32Array.from(L).sort();
  const p5 = ord[Math.floor(n * 0.05)], p95 = ord[Math.floor(n * 0.95)];
  let media = 0, extremos = 0; for (let i = 0; i < n; i++) { media += L[i]; if (L[i] < 0.2 || L[i] > 0.82) extremos++; }
  media /= n; extremos /= n;
  // grão: diferença para a média 3×3; chapado: variância 5×5 quase nula
  let grao = 0, chap = 0, forte = 0, alinh = 0, horiz = 0, cont = 0;
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    let s3 = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) s3 += L[i + j * w + k];
    grao += Math.abs(L[i] - s3 / 9);
    let s = 0, s2 = 0; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const v = L[i + j * w + k]; s += v; s2 += v * v; }
    if (s2 / 25 - (s / 25) ** 2 < 0.0009) chap++;
    const gx = (L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1]) - (L[i - w - 1] + 2 * L[i - 1] + L[i + w - 1]);
    const gy = (L[i + w - 1] + 2 * L[i + w] + L[i + w + 1]) - (L[i - w - 1] + 2 * L[i - w] + L[i - w + 1]);
    const mag = Math.hypot(gx, gy) / 4;
    cont++;
    if (mag > 0.12) {
      forte++;
      const ang = Math.atan2(gy, gx);
      if (Math.abs(Math.sin(2 * ang)) < 0.26) alinh++;
      if (Math.abs(gy) > 2 * Math.abs(gx)) horiz++;
    }
  }
  grao /= cont; chap /= cont;
  const densBorda = forte / cont, fracAlinh = forte ? alinh / forte : 0, fracHoriz = forte ? horiz / forte : 0;
  let somaC = 0, nFig = 0, nCrom = 0, quentes = 0, frios = 0, hx = 0, hy = 0;
  for (let i = 0; i < n; i++) {
    if (!noFundo[i]) { somaC += C[i]; nFig++; }
    if (C[i] < 15) continue;
    nCrom++;
    const g = ((HUE[i] * 180) / Math.PI + 360) % 360;
    if (g < 100 || g > 330) quentes++; else if (g > 150 && g < 310) frios++;
    hx += Math.cos(HUE[i]); hy += Math.sin(HUE[i]);
  }
  // saturação: a cor do que não é fundo (uma foto noturna de neon é quase toda preta, mas as luzes são puras)
  const mediaC = nFig ? somaC / nFig : 0, fracCrom = nCrom / n;
  const cromaCores = Math.max(0, ...cores.filter((c) => c.peso >= 0.015).map((c) => croma(c.lab)));
  const concHue = nCrom ? Math.hypot(hx, hy) / nCrom : 0;
  const hueMedia = ((Math.atan2(hy, hx) * 180) / Math.PI + 360) % 360;
  const cF = croma(fundo.lab), hF = ((Math.atan2(fundo.lab[2], fundo.lab[1]) * 180) / Math.PI + 360) % 360;
  const fundoCombina = cF < 9 || (hF > 200 && hF < 305);   // cianotipia: azul no branco ou branco no azul
  const significativas = cores.filter((c) => c.peso >= 0.04).length;
  const T = {
    claro: cl((media - 0.35) / 0.45),
    escuro: cl((0.55 - media) / 0.4),
    contraste: cl(((p95 - p5) - 0.35) / 0.55) * 0.6 + cl((extremos - 0.15) / 0.6) * 0.4,
    granulado: cl((grao - 0.012) / 0.045),
    linhas: cl((densBorda - 0.05) / 0.22),
    chapado: cl((picos - 0.45) / 0.4) * cl((chap - 0.15) / 0.4),
    eixo: densBorda > 0.015 ? cl((fracAlinh - 0.3) / 0.45) : 0,
    horizontal: densBorda > 0.015 ? cl((fracHoriz - 0.45) / 0.35) : 0,
    saturado: 0.5 * cl((mediaC - 8) / 40) + 0.5 * cl((cromaCores - 15) / 45),
    quente: cl(((quentes - frios) / Math.max(1, nCrom)) * 1.4) * cl(fracCrom * 4),
    frio: cl(((frios - quentes) / Math.max(1, nCrom)) * 1.4) * cl(fracCrom * 4),
    poucas: significativas <= 3 ? 1 : significativas === 4 ? 0.6 : significativas === 5 ? 0.3 : 0,
    azul: cl((concHue - 0.6) / 0.3) * cl(fracCrom * 3) * (hueMedia > 200 && hueMedia < 305 ? 1 : 0) * (fundoCombina ? 1 : 0.3),
  };
  T.traco = T.linhas * (1 - 0.8 * T.chapado);
  T.fundoEscuro = cl((45 - fundo.lab[0]) / 20);   // hachura de gravura (e não a borda de letra grande)
  T.forte = cl((cromaCores - 40) / 30);
  const ajuste = {
    textura: +(0.55 + 1.1 * T.granulado).toFixed(2),
    desreg: +(0.75 + 0.6 * T.granulado).toFixed(2),
    lpi: +(1.12 - 0.42 * T.granulado).toFixed(2),
    contraste: +(0.9 + 0.5 * T.contraste).toFixed(2),
  };
  const molde = { claroMax: +(p95 * 100).toFixed(1), cores: cores.map((c) => ({ rgb: c.rgb, lab: c.lab.map((v) => +v.toFixed(1)), peso: +c.peso.toFixed(3) })), tracos: T, ajuste, ranking: classifica(T), significativas };
  molde.papeis = papeisIniciais(cores, fundo, T);
  // opções a mais para trocar à mão: preto, papel e o magma do EP
  for (const rgb of [[24, 22, 21], [243, 239, 229], [255, 90, 31]]) {
    const lab = paraLab(rgb);
    if (!molde.cores.some((c) => dE(c.lab, lab) < 10)) molde.cores.push({ rgb, lab: lab.map((v) => +v.toFixed(1)), peso: 0, extra: true });
  }
  molde.modo = modoDe(molde);
  // a composição: texto, formas, imagens e vazio
  const fin = coresDoMolde(molde);
  molde.layout = esqueleto({ L: La, a: Aa, b: Ba }, w, h, { fundo: paraLab(fin.fundo), tinta: paraLab(fin.tinta), acento: paraLab(fin.acento) });
  molde.estilo = nomeiaEstilo(molde, cores, fundo);
  return molde;
}

// ---------- papéis das cores ----------
// tinta: papel (fundo claro ou médio), tinta escura e destaque.  escuro: fundo escuro, tinta clara e destaque.
function papeisIniciais(cores, fundo, T) {
  const iF = cores.indexOf(fundo);
  const outras = cores.filter((c) => c !== fundo);
  if (fundo.lab[0] >= 40) {
    const escuras = outras.filter((c) => c.peso >= 0.02 && fundo.lab[0] - c.lab[0] >= 30)
      .sort((a, b) => (fundo.lab[0] - b.lab[0]) * (0.5 + Math.min(1, b.peso * 8)) - (fundo.lab[0] - a.lab[0]) * (0.5 + Math.min(1, a.peso * 8)));
    const tinta = escuras[0];
    const acento = destaque(outras.filter((c) => c !== tinta), fundo, tinta);
    return { fundo: iF, tinta: tinta ? cores.indexOf(tinta) : -1, acento: acento ? cores.indexOf(acento) : -1 };
  }
  const claras = outras.filter((c) => c.peso >= 0.02 && c.lab[0] - fundo.lab[0] >= 35)
    .sort((a, b) => (b.lab[0] + Math.min(1, b.peso * 8) * 20) - (a.lab[0] + Math.min(1, a.peso * 8) * 20));
  const tinta = claras[0];
  const acento = destaque(outras.filter((c) => c !== tinta), fundo, tinta);
  return { fundo: iF, tinta: tinta ? cores.indexOf(tinta) : -1, acento: acento ? cores.indexOf(acento) : -1 };
}
function destaque(lista, fundo, tinta) {
  const escuro = fundo.lab[0] < 40;
  const nota = (c) => croma(c.lab) * (0.6 + Math.min(1, c.peso * 10)) * (escuro ? 0.4 + cl(c.lab[0] / 60) : 1);
  const ok = lista.filter((c) => c.peso >= 0.012 && dE(c.lab, fundo.lab) >= 20 && (!tinta || dE(c.lab, tinta.lab) >= 20));
  ok.sort((a, b) => nota(b) - nota(a));
  return ok[0];
}

// troca a cor de um papel (fundo, tinta ou acento) pela próxima opção da foto
export function trocaPapel(m, papel) {
  const usados = Object.entries(m.papeis).filter(([k]) => k !== papel).map(([, v]) => v);
  const ops = [-1, ...m.cores.map((_, i) => i)].filter((i) => i === -1 ? papel !== 'fundo' : !usados.includes(i));
  const j = ops.indexOf(m.papeis[papel]);
  m.papeis = { ...m.papeis, [papel]: ops[(j + 1) % ops.length] };
  m.modo = modoDe(m);
  return m;
}

// cores finais a partir dos papéis (índices nas cores do molde; -1 = o app inventa uma que combine)
export function coresDoMolde(m) {
  const c = (i) => (i >= 0 && m.cores[i] ? m.cores[i] : null);
  const F = c(m.papeis.fundo) || m.cores[0];
  const escuro = F.lab[0] < 40;
  let T = c(m.papeis.tinta), A = c(m.papeis.acento);
  const tLab = T ? T.lab : escuro ? [92, F.lab[1] * 0.1, F.lab[2] * 0.1 + 4] : [Math.max(8, Math.min(18, F.lab[0] - 55)), F.lab[1] * 0.15, F.lab[2] * 0.15];
  // garante leitura: a tinta precisa de distância do fundo
  const tFix = [...tLab];
  // papel claro e sem cor (gravura escaneada): o branco entre os traços, não o cinza da média
  let fLab = F.lab;
  if (!escuro && croma(F.lab) < 12 && F.lab[0] >= 60 && m.claroMax) fLab = [Math.max(F.lab[0], Math.min(97, m.claroMax - 2)), F.lab[1], F.lab[2]];
  if (!escuro && croma(tFix) < 12) tFix[0] = Math.min(tFix[0], 14);   // tinta sem cor: preto de verdade, não cinza
  if (!escuro && F.lab[0] - tFix[0] < 40) tFix[0] = Math.max(4, F.lab[0] - 40);
  if (escuro && tFix[0] - F.lab[0] < 45) tFix[0] = Math.min(97, F.lab[0] + 45);
  let aLab = A ? A.lab : null;
  if (!aLab) {   // foto de uma cor só: o destaque é um meio-tom da própria tinta
    const base = croma(tLab) > 12 ? tLab : croma(F.lab) > 12 ? F.lab : [0, 0, 0];
    aLab = [(F.lab[0] + tFix[0]) / 2 + (escuro ? 8 : 14), base[1] * 0.8, base[2] * 0.8];
  }
  return { fundo: fLab === F.lab ? F.rgb : deLab(fLab), tinta: deLab(tFix), acento: deLab(aLab), escuro };
}

export function modoDe(m) {
  const { fundo, tinta, acento, escuro } = coresDoMolde(m);
  if (!escuro) return 'tinta';
  const a = paraLab(acento), t = paraLab(tinta);
  return m.tracos.saturado >= 0.45 && Math.max(croma(a), croma(t)) >= 45 ? 'luz' : 'opaco';
}

// paleta que o motor entende
export function paletaDoMolde(m) {
  const { fundo, tinta, acento } = coresDoMolde(m);
  const modo = m.modo || modoDe(m);
  const base = { id: 'molde', familia: 'molde', nome: 'Molde', desc: 'cores e textura tiradas da sua foto', ajuste: m.ajuste };
  if (modo === 'luz') return { ...base, luz: true, fundo, tinta, acento };
  if (modo === 'opaco') return { ...base, opaco: true, papel: fundo, tinta, acento };
  return { ...base, papel: fundo, tinta, acento };
}

// ---------- estéticas mais parecidas ----------
const AFINIDADE = {
  fundicao: { contraste: 0.6, traco: 0.8, granulado: 0.3, quente: 0.6, forte: 0.3 },
  lambe: { chapado: 1, contraste: 0.6, poucas: 0.6, forte: 0.5, traco: -0.5 },
  xerox: { granulado: 1, contraste: 0.8, saturado: -0.6, traco: 0.3 },
  espiral: { poucas: 0.3, contraste: 0.3, quente: 0.3, forte: 0.2 },
  estencil: { chapado: 0.8, contraste: 0.9, poucas: 0.8, granulado: 0.4, traco: -0.3 },
  glitch: { horizontal: 1.2, saturado: 0.6, fundoEscuro: 0.4, eixo: 0.3 },
  oitobit: { eixo: 0.9, chapado: 0.6, saturado: 0.5, granulado: -0.3, traco: -0.3 },
  micelio: { traco: 0.7, claro: 0.5, eixo: -0.5, saturado: -0.3, poucas: 0.2 },
  laudo: { claro: 0.7, eixo: 0.7, saturado: -0.5, granulado: -0.4, chapado: 0.3 },
  carta: { fundoEscuro: 0.9, frio: 0.6, granulado: 0.3, traco: 0.3 },
  neon: { fundoEscuro: 1.3, saturado: 1, frio: 0.4, forte: 0.4 },
  fotograma: { azul: 1.7, contraste: 0.4, eixo: -0.2, poucas: 0.4 },
};
// neon e carta celeste pedem fundo escuro: sem ele, a nota cai
const PORTA = { neon: 'fundoEscuro', carta: 'fundoEscuro' };
function classifica(T) {
  return Object.entries(AFINIDADE).map(([id, w]) => {
    let s = 0, t = 0;
    for (const [k, v] of Object.entries(w)) { s += v * (T[k] || 0); t += Math.abs(v); }
    const porta = PORTA[id] ? 0.3 + 0.7 * (T[PORTA[id]] || 0) : 1;
    return { id, nota: +((s / Math.max(2.6, t)) * porta).toFixed(3) };   // quem tem poucos traços não ganha fácil
  }).sort((a, b) => b.nota - a.nota);
}
// sorteio que puxa para as estéticas mais parecidas (sem repetir)
export function sorteiaEstilos(m, n, r) {
  const pool = m.ranking.map((e) => ({ ...e, p: Math.exp(e.nota * 7) }));
  const out = [];
  while (out.length < n && pool.length) {
    const tot = pool.reduce((s, e) => s + e.p, 0); let alvo = r() * tot, i = 0;
    while (i < pool.length - 1 && (alvo -= pool[i].p) > 0) i++;
    out.push(pool[i].id); pool.splice(i, 1);
  }
  return out;
}

// leitura em palavras, para a tela
export function leitura(m) {
  const T = m.tracos, out = [];
  const F = m.cores[m.papeis.fundo] || m.cores[0];
  out.push(F.lab[0] < 40 ? 'fundo escuro' : croma(F.lab) > 25 ? 'fundo colorido' : 'fundo claro');
  if (T.contraste >= 0.6) out.push('alto contraste'); else if (T.contraste <= 0.25) out.push('contraste suave');
  if (T.granulado >= 0.55) out.push('muito granulado'); else if (T.granulado >= 0.3) out.push('granulado'); else if (T.granulado <= 0.1) out.push('liso');
  if (T.chapado >= 0.5) out.push('cores chapadas');
  if (T.traco >= 0.5) out.push('traço de gravura');
  if (T.horizontal >= 0.5) out.push('riscos horizontais');
  if (T.eixo >= 0.6) out.push('formas retas');
  if (T.saturado >= 0.6) out.push('cores saturadas'); else if (T.forte >= 0.7) out.push('um destaque de cor forte'); else if (T.saturado <= 0.12) out.push('quase sem cor');
  if (T.azul >= 0.5) out.push('tudo azul');
  else if (T.quente >= 0.4) out.push('tons quentes'); else if (T.frio >= 0.4) out.push('tons frios');
  out.push(`${Math.max(1, m.significativas)} ${m.significativas === 1 ? 'cor principal' : 'cores principais'}`);
  return out;
}

// ---------- leitura do arquivo (no navegador) ----------
// devolve os pixels de uma cópia reduzida (para a análise) e uma miniatura (para a tela)
export async function pixelsDe(fonte, maxLado = 480) {
  const url = typeof fonte === 'string' ? fonte : URL.createObjectURL(fonte);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const s = Math.min(1, maxLado / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.max(8, Math.round(im.naturalWidth * s)), h = Math.max(8, Math.round(im.naturalHeight * s));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data;
    const sm = Math.min(1, 160 / Math.max(w, h)), m = document.createElement('canvas');
    m.width = Math.round(w * sm); m.height = Math.round(h * sm);
    m.getContext('2d').drawImage(c, 0, 0, m.width, m.height);
    return { px, w, h, mini: m.toDataURL('image/jpeg', 0.8) };
  } finally { if (typeof fonte !== 'string') URL.revokeObjectURL(url); }
}

// ---------- o nome do estilo ----------
// Um vocabulário de linguagens gráficas, cada uma com o que a caracteriza, e uma nota feita das medidas da foto.
// É um palpite: o app mede cor, textura e composição; ele não reconhece a obra nem o autor.
export const ESTILOS_GRAFICOS = {
  suico: { nome: 'Design suíço', outros: 'Estilo Tipográfico Internacional', desc: 'grade rígida, muito espaço vazio, letra limpa alinhada à esquerda e poucas cores', fonte: 'arqn7', rod: 'arqn', trata: 'pontos' },
  construtivismo: { nome: 'Construtivismo russo', outros: 'construtivismo, agitprop', desc: 'diagonais fortes, blocos chapados em vermelho e preto, letra pesada e inclinada', fonte: 'anton', rod: 'anton', trata: 'xerox' },
  bauhaus: { nome: 'Bauhaus', outros: 'design geométrico modernista', desc: 'círculo, quadrado e triângulo chapados, cores primárias, tudo sobre uma grade', fonte: 'bsd', rod: 'bsd', trata: 'pontos' },
  psicodelia: { nome: 'Psicodelia', outros: 'cartaz psicodélico dos anos 60', desc: 'curvas que enchem a folha toda e cores vivas que vibram uma contra a outra', fonte: 'bsd', rod: 'bsd', trata: 'grao' },
  punk: { nome: 'Punk e fanzine', outros: 'colagem xerox, faça você mesmo', desc: 'colagem em preto e branco, xerox granulado, letra recortada e torta', fonte: 'misto', rod: 'stencil', trata: 'xerox' },
  lambe: { nome: 'Lambe-lambe de gráfica', outros: 'cartaz de rua, tipografia popular', desc: 'papel colorido e letra gigante em faixas, com pouca ou nenhuma imagem', fonte: 'anton', rod: 'anton', trata: 'xerox' },
  minimalismo: { nome: 'Minimalismo', outros: 'design minimalista', desc: 'quase tudo vazio, um elemento só e pouca cor', fonte: 'arqn5', rod: 'arqn', trata: 'pontos' },
  opart: { nome: 'Op art', outros: 'arte óptica', desc: 'padrão geométrico repetido, em contraste forte, que faz o olho vibrar', fonte: 'arqn7', rod: 'arqn', trata: 'linhas' },
  riso: { nome: 'Risografia', outros: 'impressão riso, duotone', desc: 'duas ou três tintas chapadas, grão, sobreposição e desregistro', fonte: 'anton', rod: 'anton', trata: 'grao' },
  cyber: { nome: 'Cyberpunk', outros: 'neon, estética de tela', desc: 'fundo escuro, cores de neon e brilho de tela', fonte: 'bsd', rod: 'mono', trata: 'linhas' },
  pixel: { nome: 'Pixel art', outros: '8-bit, videogame antigo', desc: 'formas em escadinha, pixel grosso e poucas cores chapadas', fonte: 'pixel', rod: 'pixel', trata: 'bayer' },
  gravura: { nome: 'Gravura e xilogravura', outros: 'xilo, gravura de cordel, gravura em metal', desc: 'traço de hachura, preto no papel, alto contraste', fonte: 'anton', rod: 'anton', trata: 'traco' },
  foto: { nome: 'Fotomontagem', outros: 'cartaz fotográfico', desc: 'foto em tons contínuos, recortada e combinada com letra', fonte: 'anton', rod: 'anton', trata: 'pontos' },
  ciano: { nome: 'Cianotipia', outros: 'blueprint, cópia ao sol', desc: 'tudo em azul da prússia, com o desenho branco no azul', fonte: 'arqn7', rod: 'arqn', trata: 'pontos' },
};
const PALAVRA = {
  vazio: 'muito espaço vazio', textoEsq: 'texto alinhado à esquerda', diag: 'diagonais fortes', vermelhoPreto: 'vermelho e preto',
  geom: 'formas geométricas chapadas', circ: 'círculos', primarias: 'cores primárias', curvas: 'curvas', muitasCores: 'muitas cores',
  granulado: 'grão de xerox', colagem: 'colagem', textoGrande: 'letra gigante', fundoColorido: 'papel colorido', poucosElem: 'um ou dois elementos',
  padrao: 'padrão repetido', organico: 'formas orgânicas', fundoEscuro: 'fundo escuro', saturado: 'cores saturadas', traco: 'traço de gravura', eixo: 'formas retas',
  azul: 'tudo azul', chapado: 'cores chapadas', contraste: 'alto contraste', continuo: 'tons contínuos', poucas: 'poucas cores', forte: 'cor de neon',
};
const RECEITA = {
  suico: { vazio: 1, textoEsq: 0.8, eixo: 0.3, poucas: 0.4, diag: -0.8, granulado: -0.5, curvas: -0.5, saturado: -0.2 },
  construtivismo: { diag: 1.3, vermelhoPreto: 0.8, chapado: 0.4, textoGrande: 0.3, contraste: 0.3 },
  bauhaus: { geom: 0.8, circ: 0.6, primarias: 1, chapado: 0.5, diag: -0.2 },
  psicodelia: { organico: 1, saturado: 0.8, muitasCores: 0.6, curvas: 0.4, vazio: -0.8, granulado: -0.8, poucas: -0.5 },
  punk: { granulado: 0.8, saturado: -0.8, contraste: 0.6, colagem: 0.8 },
  lambe: { fundoColorido: 0.8, textoGrande: 1, chapado: 0.4 },
  minimalismo: { vazio: 1.2, poucosElem: 1, saturado: -0.3, granulado: -0.4 },
  opart: { padrao: 1.4, saturado: -0.6, contraste: 0.6, chapado: 0.4 },
  riso: { granulado: 0.6, poucas: 0.5, saturado: 0.5, fundoEscuro: -0.6, chapado: 0.3, organico: 0.3 },
  cyber: { fundoEscuro: 1.2, saturado: 1, forte: 0.5 },
  pixel: { eixo: 1, chapado: 0.6, traco: -0.3, curvas: -0.4 },
  gravura: { traco: 1.2, saturado: -0.7, contraste: 0.3 },
  foto: { continuo: 1, muitasCores: 0.5, granulado: -0.4, traco: -0.5, vazio: -0.3 },
  ciano: { azul: 1.6 },
};
function nomeiaEstilo(m, cores, fundo) {
  const T = m.tracos, L = m.layout, M = L.medidas;
  const hue = (c) => ((Math.atan2(c.lab[2], c.lab[1]) * 180) / Math.PI + 360) % 360;
  const vivas = cores.filter((c) => c.peso >= 0.03 && croma(c.lab) >= 38);
  const tem = (a, b) => vivas.some((c) => { const g = hue(c); return a < b ? g >= a && g <= b : g >= a || g <= b; });
  const vermelho = tem(10, 50), amarelo = tem(75, 105), azulP = tem(240, 310);
  const nTipos = (t) => L.formas.filter((f) => f.tipo === t).length;
  const geomN = ['circulo', 'retangulo', 'faixa', 'poligono', 'diagonal'].reduce((s, t) => s + nTipos(t), 0);
  const principal = L.textos[0];
  const X = {
    ...T,
    vazio: cl((M.vazio - 0.45) / 0.4),
    // bordas em qualquer direção dão ~41% de "diagonal": só conta o que passa disso
    diag: cl(cl((M.diagonal - 0.45) / 0.2) + (nTipos('diagonal') ? 0.5 : 0) + (L.textos.some((t) => t.ang) ? 0.5 : 0)),
    vermelhoPreto: vermelho && cores.some((c) => c.peso >= 0.03 && c.lab[0] < 25) ? 1 : 0,
    geom: cl(geomN / 4), circ: cl(nTipos('circulo') * 0.6), primarias: (vermelho + amarelo + azulP) / 3,
    curvas: cl((M.curvas - 0.3) / 0.15) * (1 - T.eixo),
    organico: cl(L.formas.filter((f) => f.tipo === 'mancha').reduce((s, f) => s + f.area, 0) / 0.35),
    muitasCores: cl((m.significativas - 3) / 3),
    textoGrande: cl((Math.max(0, ...L.textos.filter((t) => t.peso !== 'leve').map((t) => t.corpo)) - 0.06) / 0.12), textoEsq: principal && principal.alinha === 'esquerda' && !principal.ang ? 1 : 0,
    fundoColorido: croma(fundo.lab) > 25 && fundo.lab[0] >= 40 ? 1 : 0,
    poucosElem: M.elementos <= 2 ? 1 : M.elementos <= 3 ? 0.5 : 0,
    padrao: cl((L.formas.length - 7) / 6) * (T.saturado < 0.3 ? 1 : 0.5),
    colagem: cl(T.granulado * 0.5 + (L.imagens.length ? 0.3 : 0) + (L.textos.some((t) => t.vazado) ? 0.4 : 0)),
    continuo: (1 - T.chapado) * (1 - T.traco) * (1 - T.granulado),
  };
  return Object.entries(RECEITA).map(([id, w]) => {
    let s = 0, t = 0; const contrib = [];
    for (const [k, v] of Object.entries(w)) { const c = v * (X[k] || 0); s += c; if (v > 0) t += v; if (v > 0 && c > 0.25) contrib.push([c, PALAVRA[k]]); }
    const porta = id === 'cyber' ? 0.25 + 0.75 * cl((45 - fundo.lab[0]) / 20) : 1;   // neon pede fundo escuro
    return { id, ...ESTILOS_GRAFICOS[id], nota: +((s / Math.max(2.6, t)) * porta).toFixed(3), porque: contrib.sort((a, b) => b[0] - a[0]).slice(0, 3).map((c) => c[1]) };
  }).sort((a, b) => b.nota - a.nota).slice(0, 4);
}
