// CUNHO: cartela de adesivos A4 (papel adesivo para jato de tinta), como a Cartela 1 da coleção retroativa.
// Quatro formas e nada de bolinha: carimbo (borracha gasta), selo (serrilha e gravura em talho-doce),
// faixa (pano de passeata pintado em estêncil) e etiqueta (ficha de arquivo).
// Cada peça tem linha de corte cinza (vetor no PDF) e 3 mm de margem de segurança para dentro do corte.
// O cunho é a matriz que estampa moeda e medalha: aqui ele estampa verso.
import { Folha } from './folha.js';
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import { rng, hash2, ruido } from './semente.js';
import { imagem, todasArtes, FAIXAS } from './compositor.js';
import * as C from './comum.js';

export const FORMAS = ['carimbo', 'selo', 'faixa', 'etiqueta'];
export const NOMES = { carimbo: 'carimbo', selo: 'selo serrilhado', faixa: 'faixa', etiqueta: 'etiqueta' };
const X0 = 7.5, LARG = 195, Y0 = 14, Y1 = 283, VAO = 3, SEG = 3;

// fileiras: peças [forma, largura] que somam 195 mm com vãos de 3 mm, e a altura da fileira
const FILEIRAS = [
  { h: 25, p: [['carimbo', 117], ['carimbo', 75]] },
  { h: 28, p: [['carimbo', 63], ['carimbo', 63], ['carimbo', 63]] },
  { h: 19, p: [['faixa', 195]] },
  { h: 19, p: [['faixa', 96], ['faixa', 96]] },
  { h: 56, p: [['selo', 46], ['selo', 46], ['etiqueta', 97]] },
  { h: 46, p: [['selo', 36.6], ['selo', 36.6], ['selo', 36.6], ['selo', 36.6], ['selo', 36.6]] },
  { h: 50, p: [['selo', 42], ['etiqueta', 105], ['selo', 42]] },
  { h: 30, p: [['etiqueta', 63], ['etiqueta', 63], ['etiqueta', 63]] },
  { h: 30, p: [['etiqueta', 96], ['carimbo', 96]] },
  { h: 25, p: [['carimbo', 75], ['etiqueta', 117]] },
];

// tema do verso -> tipo de gravura que conversa com ele (para o selo)
const TEMA_TIPO = {
  fogo: ['vulcao'], cosmos: ['ceu'], chao: ['paisagem', 'ruina', 'vulcao'], coletivo: ['multidao', 'figura'],
  luta: ['multidao', 'figura'], ciencia: ['micro', 'diagrama', 'instrumento'], cidade: ['ruina', 'multidao'],
  corpo: ['figura', 'micro'], sismo: ['instrumento', 'vulcao', 'diagrama'], tempo: ['instrumento', 'diagrama', 'ruina'],
  natureza: ['flor', 'micro'], noite: ['ceu'], rua: ['multidao', 'figura'],
};

// ---------------------------------------------------------------- montagem
function montaUma(r, formas) {
  let lista = FILEIRAS.filter((f) => f.p.every(([k]) => formas.includes(k)));
  if (!lista.length) lista = FILEIRAS.filter((f) => f.p.some(([k]) => formas.includes(k)));
  const filas = []; let y = 0, ultima = null; const uso = {};
  const disp = Y1 - Y0;
  for (;;) {
    const resta = disp - y - (filas.length ? VAO : 0);
    let cands = lista.filter((f) => f.h <= resta && f !== ultima);
    if (!cands.length) cands = lista.filter((f) => f.h <= resta);
    if (!cands.length) break;
    const pesos = cands.map((f) => {
      const raro = f.p.reduce((s, [k]) => s + 1 / (1 + (uso[k] || 0)), 0) / f.p.length;
      return 0.35 + raro + 0.22 * f.p.length;
    });
    const f = r.peso(cands, pesos);
    filas.push(f); y += (filas.length > 1 ? VAO : 0) + f.h; ultima = f;
    f.p.forEach(([k]) => (uso[k] = (uso[k] || 0) + 1));
  }
  const sobra = disp - y;
  const extra = filas.length > 1 ? Math.min(3.5, sobra / (filas.length - 1)) : 0;
  let yy = Y0 + (sobra - extra * Math.max(0, filas.length - 1)) / 2;
  const pecas = [];
  for (const f of filas) {
    const ps = r.chance(0.5) ? f.p : f.p.slice().reverse();
    let x = X0;
    for (const [forma, w] of ps) { pecas.push({ forma, x, y: yy, w, h: f.h }); x += w + VAO; }
    yy += f.h + VAO + extra;
  }
  return { pecas, sobra, tipos: new Set(filas).size };
}

// sorteia várias montagens e fica com a melhor: 20 a 24 peças, todas as formas marcadas, folha cheia
export function monta(r, formas = FORMAS) {
  let melhor = null, mp = -Infinity;
  for (let t = 0; t < 60; t++) {
    const m = montaUma(r.filho(), formas);
    const n = m.pecas.length;
    let s = -3 * Math.max(0, 20 - n) - 3 * Math.max(0, n - 24) - 0.12 * m.sobra + 0.5 * m.tipos + r() * 0.8;
    for (const k of formas) {
      const c = m.pecas.filter((p) => p.forma === k).length;
      if (c === 0) s -= 8; else if (c === 1) s -= 2;
    }
    s -= 1.5 * Math.max(0, m.pecas.filter((p) => p.forma === 'selo').length - 10);
    if (s > mp) { mp = s; melhor = m; }
  }
  return melhor.pecas;
}

// ---------------------------------------------------------------- versos nas peças
const CAP = {};
function capDe(k) {   // altura da maiúscula em fração do corpo
  if (!CAP[k]) { const b = T.caixa(T.cmds('H', k, 100)); CAP[k] = (b.y1 - b.y0) / 100; }
  return CAP[k];
}
const alta = (ls) => ls.map(T.caixaAlta);

// área de texto e regras de cada forma (mm), para medir antes de desenhar
function areaTexto(p) {
  const iw = p.w - 2 * SEG, ih = p.h - 2 * SEG;
  if (p.forma === 'carimbo') return { k: 'anton', w: iw - 7.0, h: ih - 3.1 - 5.2, linhas: 3, min: 2.4, max: 9.0, caixa: true };
  if (p.forma === 'selo') return { k: 'anton', w: iw - 7.4, h: Math.min(ih * 0.3, 13), linhas: 3, min: 1.6, max: 4.2, caixa: true };
  if (p.forma === 'faixa') return { k: 'stencil', w: iw - 7, h: ih - 4.2, linhas: 1, min: 3.0, max: 8.5, caixa: true };
  return { k: 'arqn7', w: iw - 5, h: ih - 12.6, linhas: 4, min: 1.75, max: 6.4, caixa: false, vao: 0.24 };
}

function mede(p, ls) {
  const a = areaTexto(p);
  if (ls.length > a.linhas) return null;
  const txt = a.caixa ? alta(ls) : ls;
  const b = T.bloco(txt, a.k, { x: 0, y: 0, w: a.w, hmax: a.h, modo: 'igual', vao: a.vao || 0.16, corpoMax: a.max / capDe(a.k) });
  const cap = b.linhas[0].tam * capDe(a.k);
  return cap >= a.min ? { cap, txt } : null;
}

// trechos possíveis de um verso: inteiro, pares de linhas seguidas, linhas soltas (cada linha é da letra)
function trechos(v) {
  const ls = T.linhasDe(v.t);
  const out = [{ ls, peso: 2.4 }];
  if (ls.length > 2) for (let i = 0; i + 1 < ls.length; i++) out.push({ ls: ls.slice(i, i + 2), peso: 1.2 });
  if (ls.length > 1) ls.forEach((l) => out.push({ ls: [l], peso: 0.4 }));
  return out;
}

export function distribui(pecas, versos, r) {
  const uso = new Map();
  const ordem = pecas.map((p, i) => i).sort((a, b) => {   // faixas e selos primeiro: são as mais exigentes
    const o = { faixa: 0, selo: 1, carimbo: 2, etiqueta: 3 };
    return o[pecas[a].forma] - o[pecas[b].forma];
  });
  for (const i of ordem) {
    const p = pecas[i];
    let melhor = null, mp = -Infinity;
    for (const v of versos) {
      const u = uso.get(v) || 0;
      for (const tr of trechos(v)) {
        const opcs = p.forma === 'faixa' ? [[tr.ls.join(' ')]] : p.forma === 'carimbo' && tr.ls.length > 1 ? [tr.ls, [tr.ls.join(' ')]] : [tr.ls];
        for (const ls of opcs) {
          const m = mede(p, ls);
          if (!m) continue;
          const s = tr.peso - 3.2 * u + (p.forma === 'carimbo' ? 0.35 : 0.08) * m.cap + r() * 1.6;
          if (s > mp) { mp = s; melhor = { v, ls }; }
        }
      }
    }
    if (melhor) { p.verso = melhor.v; p.linhas = melhor.ls; uso.set(melhor.v, (uso.get(melhor.v) || 0) + 1); }
  }
  return pecas.filter((p) => p.linhas);
}

// ---------------------------------------------------------------- desenho
const rad = (g) => g * Math.PI / 180;
const plano = (f, pl) => (f.pb ? 'K' : pl);
function suave(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// borracha: a tinta falha onde a pressão foi menor, em zonas, e não em granulado igual por tudo
function gasto(m, f, s, { zonas = 0.3, pontos = 0.12, piso = 0.3 } = {}) {
  const out = new Float32Array(m.a.length);
  for (let j = 0; j < m.h; j++) {
    const Y = (m.y0 + j + 0.5) / f.pxmm; let i = j * m.w;
    for (let x = 0; x < m.w; x++, i++) {
      const v = m.a[i]; if (v <= 0) continue;
      const X = (m.x0 + x + 0.5) / f.pxmm;
      const z = suave(zonas - 0.07, zonas + 0.07, ruido(X / 3.3, Y / 3.3, s));
      let k = piso + (1 - piso) * z;
      if (z < 0.85 && hash2(Math.floor(X * 8.5), Math.floor(Y * 8.5), s + 5) < pontos) k = 0;
      out[i] = v * k;
    }
  }
  return { ...m, a: out };
}

function retCmds(x, y, w, h) {
  return [{ type: 'M', x, y }, { type: 'L', x: x + w, y }, { type: 'L', x: x + w, y: y + h }, { type: 'L', x, y: y + h }, { type: 'Z' }];
}
function chanfro(x, y, w, h, c) {
  return [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
}
function furos(passo, a, b) { const n = Math.max(1, Math.round((b - a) / passo)), q = (b - a) / n; return Array.from({ length: n }, (_, i) => a + (i + 0.5) * q); }
// contorno de selo: borda reta com meia-lua para dentro em cada furo
function serrilha(ctx, x0, y0, x1, y1, r, passo) {
  ctx.moveTo(x0, y0);
  for (const cx of furos(passo, x0, x1)) { ctx.lineTo(cx - r, y0); ctx.arc(cx, y0, r, Math.PI, 0, true); }
  ctx.lineTo(x1, y0);
  for (const cy of furos(passo, y0, y1)) { ctx.lineTo(x1, cy - r); ctx.arc(x1, cy, r, 1.5 * Math.PI, 0.5 * Math.PI, true); }
  ctx.lineTo(x1, y1);
  for (const cx of furos(passo, x0, x1).reverse()) { ctx.lineTo(cx + r, y1); ctx.arc(cx, y1, r, 0, -Math.PI, true); }
  ctx.lineTo(x0, y1);
  for (const cy of furos(passo, y0, y1).reverse()) { ctx.lineTo(x0, cy + r); ctx.arc(x0, cy, r, 0.5 * Math.PI, -0.5 * Math.PI, true); }
  ctx.closePath();
}
function serrilhaCmds(x0, y0, x1, y1, r, passo, k = 8) {
  const out = [{ type: 'M', x: x0, y: y0 }];
  const meia = (cx, cy, a0, a1) => { for (let i = 0; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; out.push({ type: 'L', x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }); } };
  for (const cx of furos(passo, x0, x1)) meia(cx, y0, Math.PI, 0);
  out.push({ type: 'L', x: x1, y: y0 });
  for (const cy of furos(passo, y0, y1)) meia(x1, cy, 1.5 * Math.PI, 0.5 * Math.PI);
  out.push({ type: 'L', x: x1, y: y1 });
  for (const cx of furos(passo, x0, x1).reverse()) meia(cx, y1, 0, -Math.PI);
  out.push({ type: 'L', x: x0, y: y1 });
  for (const cy of furos(passo, y0, y1).reverse()) meia(x0, cy, 0.5 * Math.PI, -0.5 * Math.PI);
  out.push({ type: 'Z' });
  return out;
}

function blocoNa(p, ls, x, y, w, h, alinha = 'centro') {
  const a = areaTexto(p);
  const txt = a.caixa ? alta(ls) : ls;
  return T.bloco(txt, a.k, { x, y, w, hmax: h, modo: 'igual', vao: a.vao || 0.16, alinha, corpoMax: a.max / capDe(a.k) });
}
function centraV(b, y, h) { return T.move(T.blocoCmds(b), 0, (h - b.altura) / 2 - (b.y0 - y)); }

function carimbo(f, p, r, o) {
  const x = p.x + SEG + 0.4, y = p.y + SEG + 0.3, w = p.w - 2 * SEG - 0.8, h = p.h - 2 * SEG - 3.1;
  const giro = rad(r.entre(-2.2, 2.2)), cx = x + w / 2, cy = y + h / 2;
  const s = r.int(1, 9999);
  const b = blocoNa(p, p.linhas, x + 3.1, y + 2.6, w - 6.2, h - 5.2);
  const cs = T.gira(centraV(b, y + 2.6, h - 5.2), giro, cx, cy);
  const m = f.mascara([p.x, p.y, p.w, p.h], (ctx) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(giro); ctx.translate(-cx, -cy);
    ctx.lineJoin = 'miter'; ctx.lineWidth = 0.7; C.poligono(ctx, chanfro(x + 0.35, y + 0.35, w - 0.7, h - 0.7, 1.4)); ctx.stroke();
    ctx.lineWidth = 0.28; C.poligono(ctx, chanfro(x + 1.35, y + 1.35, w - 2.7, h - 2.7, 0.9)); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); T.desenhaCmds(ctx, cs); ctx.fill('nonzero');
  });
  f.aplica(plano(f, r.chance(0.5) ? 'M' : 'K'), gasto(m, f, s, { zonas: 0.2, pontos: 0.07, piso: 0.5 }));
  assina(f, p, o);
}

function assina(f, p, o) {
  if (!o.assinatura) return;
  const cs = T.cmds(o.assinatura, 'arqn6', 1.3 / capDe('arqn6'), 0, 0, { track: 0.12 });
  const bb = T.caixa(cs);
  f.aplica('K', f.mascaraCmds(T.move(cs, p.x + p.w - SEG - bb.x1, p.y + p.h - SEG), 0.5));
}

function escolheGravura(v, r, usadas) {
  const temas = v.temas || [];
  const tipos = new Set(temas.flatMap((t) => TEMA_TIPO[t] || []));
  let melhor = null, mp = -Infinity;
  for (const m of todasArtes()) {
    if (m.importada) continue;
    const p = 2.2 * (m.temas || []).filter((t) => temas.includes(t)).length + (tipos.has(m.tipo) ? 1.4 : 0)
      - (usadas.has(m.id) ? 6 : 0) - (m.tipo === 'diagrama' ? 0.8 : 0) + r() * 2.4;
    if (p > mp) { mp = p; melhor = m; }
  }
  usadas.add(melhor.id);
  return melhor;
}

async function selo(f, p, r, o) {
  const x0 = p.x + SEG, y0 = p.y + SEG, x1 = p.x + p.w - SEG, y1 = p.y + p.h - SEG;
  const fx0 = x0 + 1.7, fy0 = y0 + 1.7, fx1 = x1 - 1.7, fy1 = y1 - 1.7;
  const meta = escolheGravura(p.verso, r, o.usadas);
  o.gravuras.push(meta);
  const img = await imagem(meta.id);
  // tabuleta com o verso, embaixo
  const a = areaTexto(p);
  const tw = fx1 - fx0 - 2.0;
  const b0 = blocoNa(p, p.linhas, 0, 0, tw - 3.4, a.h);
  const th = b0.altura + 2.6 + 2.6;
  const tx = fx0 + 1.0, ty = fy1 - 1.0 - th;
  const gx0 = fx0 + 0.4, gy0 = fy0 + 0.4, gx1 = fx1 - 0.4, gy1 = fy1 - 0.4;
  const reg = f.imagem(img, [gx0, gy0, gx1 - gx0, gy1 - gy0], C.enquadra(meta, 1.05));
  const d = C.tomDaArte(reg, meta);
  const cov = R.linhas(R.curva(d, (v) => Math.min(0.88, f.pb ? v * 0.95 + 0.03 : v * 1.18 + 0.04)), f, { lpi: 54, ang: 90, fixo: true });
  const emMagma = r.chance(0.55);   // metade dos selos com a gravura em magma; os outros em preto, com a moldura em magma
  f.aplica(plano(f, emMagma ? 'M' : 'K'), cov);
  f.apagaRet(tx - 0.5, ty - 0.5, tw + 1.0, th + 1.0);
  // número da faixa do EP, como valor do selo
  const fx = p.verso.faixa && FAIXAS[p.verso.faixa];
  if (fx) {
    const vs = T.cmds(fx.n, 'anton', 3.0 / capDe('anton'), 0, 0);
    const bb = T.caixa(vs);
    f.apagaRet(gx0, gy0, bb.x1 - bb.x0 + 2.0, 3.0 + 2.0);
    f.aplica('K', f.mascaraCmds(T.move(vs, gx0 + 1.0 - bb.x0, gy0 + 1.0 + 3.0), 0.5));
  }
  const m = f.mascara([p.x, p.y, p.w, p.h], (ctx) => {
    ctx.lineWidth = 0.17; ctx.beginPath(); serrilha(ctx, x0, y0, x1, y1, 0.42, 1.55); ctx.stroke();
    ctx.lineWidth = 0.24; ctx.strokeRect(tx, ty, tw, th);
    const b = blocoNa(p, p.linhas, tx + 1.7, ty + 1.3, tw - 3.4, a.h);
    ctx.beginPath(); T.desenhaCmds(ctx, T.blocoCmds(b)); ctx.fill('nonzero');
    const yr = ty + 1.3 + b.altura + 0.9;
    ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tx + 1.6, yr); ctx.lineTo(tx + tw - 1.6, yr); ctx.stroke();
    const cred = `GRAVURA: ${meta.autor}, ${meta.ano}`.toLocaleUpperCase('pt-BR');
    const tam = Math.min(1.05 / capDe('arqn6'), T.corpoParaLargura(cred, 'arqn6', tw - 3.2, 0.06));
    const cs = T.cmds(cred, 'arqn6', tam, 0, 0, { track: 0.06 });
    const bb = T.caixa(cs);
    ctx.beginPath(); T.desenhaCmds(ctx, T.move(cs, tx + tw / 2 - (bb.x0 + bb.x1) / 2, yr + 0.75 + capDe('arqn6') * tam)); ctx.fill('nonzero');
  });
  f.aplica('K', m);
  const moldura = f.mascara([p.x, p.y, p.w, p.h], (ctx) => { ctx.lineWidth = emMagma ? 0.3 : 0.45; ctx.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0); });
  f.aplica(plano(f, emMagma ? 'K' : 'M'), moldura);
}

function faixa(f, p, r, o) {
  const x = p.x + SEG, y = p.y + SEG, w = p.w - 2 * SEG, h = p.h - 2 * SEG;
  const negativo = r.chance(0.38);
  const pl = plano(f, negativo ? (r.chance(0.6) ? 'M' : 'K') : (r.chance(0.45) ? 'M' : 'K'));
  const txt = alta(p.linhas)[0];
  const a = areaTexto(p);
  const tam = Math.min(a.max / capDe('stencil'), T.corpoParaLargura(txt, 'stencil', a.w, 0.08), (h - 4.2) / capDe('stencil'));
  // letra pintada uma a uma: cada uma assenta um pouco diferente
  const larg = T.largura(txt, 'stencil', tam, 0.08);
  let lx = x + (w - larg) / 2;
  const base = y + h / 2 + capDe('stencil') * tam / 2;
  const cs = [];
  for (const ch of txt) {
    const adv = T.largura(ch, 'stencil', tam, 0.08) + 0.08 * tam;
    if (ch !== ' ') {
      const g = T.cmds(ch, 'stencil', tam, lx, base + r.entre(-0.22, 0.22));
      cs.push(...T.gira(g, rad(r.entre(-1.6, 1.6)), lx + adv / 2, base - tam * 0.3));
    }
    lx += adv;
  }
  const s = r.int(1, 9999);
  if (negativo) {
    const pano = f.mascara([x, y, w, h], (ctx) => { ctx.fillRect(x, y, w, h); });
    f.aplica(pl, R.linhas(R.curva(pano, (v) => v * 0.8), f, { lpi: 34, ang: 0, fixo: true }));
    const letra = f.mascaraCmds(cs, 1, 0.45);
    f.apaga(letra, [pl]);
    const bainha = f.mascara([x, y, w, h], (ctx) => {
      ctx.lineWidth = 0.3; ctx.setLineDash([1.2, 0.9]);
      for (const yy of [y + 1.2, y + h - 1.2]) { ctx.beginPath(); ctx.moveTo(x + 1.0, yy); ctx.lineTo(x + w - 1.0, yy); ctx.stroke(); }
    });
    f.apaga(bainha, [pl]);
    return;
  }
  const pano = f.mascara([p.x, p.y, p.w, p.h], (ctx) => {
    ctx.lineWidth = 0.28; ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 0.17; ctx.setLineDash([1.2, 0.9]);
    for (const yy of [y + 1.2, y + h - 1.2]) { ctx.beginPath(); ctx.moveTo(x + 1.0, yy); ctx.lineTo(x + w - 1.0, yy); ctx.stroke(); }
  });
  f.aplica('K', pano);
  f.aplica(pl, gasto(f.mascaraCmds(cs, 1), f, s, { zonas: 0.22, pontos: 0.06, piso: 0.55 }));
}

function etiqueta(f, p, r, o) {
  const x = p.x + SEG, y = p.y + SEG, w = p.w - 2 * SEG, h = p.h - 2 * SEG;
  const fx = p.verso.faixa && FAIXAS[p.verso.faixa];
  const hb = 4.4;
  // faixa do cabeçalho: magma chapado na cor; em P&B, só o fio
  if (!f.pb) f.aplica('M', f.mascara([x, y, w, hb], (ctx) => ctx.fillRect(x, y, w, hb)));
  const cab = T.cmds('ARQUIVO · ' + (o.assinatura || 'FLVXL').toLocaleUpperCase('pt-BR'), 'arqn7', 1.5 / capDe('arqn7'), 0, 0, { track: 0.16 });
  const cabD = fx ? T.cmds(`FAIXA ${fx.n}`, 'arqn7', 1.5 / capDe('arqn7'), 0, 0, { track: 0.16 }) : null;
  const a = areaTexto(p);
  const b = blocoNa(p, p.linhas, x + 2.5, y + hb + 2.0, a.w, a.h, 'esq');
  const corpo = centraV(b, y + hb + 2.0, a.h);
  const nomeF = fx && (fx.nome === 'Underground Tipo Magma' ? 'faixa-título' : (fx.longo ? `${fx.nome} (${fx.longo})` : fx.nome));
  const rod = fx ? `${nomeF}${fx.bpm ? ' · ' + fx.bpm + ' BPM' : ''} · EP Underground Tipo Magma`
    : p.verso.meu ? (o.assinatura ? `verso de ${o.assinatura}` : '') : 'frase nova do banco da FUNDIÇÃO';
  const m = f.mascara([p.x, p.y, p.w, p.h], (ctx) => {
    ctx.lineWidth = 0.3; ctx.strokeRect(x + 0.15, y + 0.15, w - 0.3, h - 0.3);
    ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(x, y + hb); ctx.lineTo(x + w, y + hb); ctx.stroke();
    ctx.beginPath(); T.desenhaCmds(ctx, corpo); ctx.fill('nonzero');
    const yr = y + h - 4.4;
    ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(x + 2.0, yr); ctx.lineTo(x + w - 2.0, yr); ctx.stroke();
    // código de barras de arquivo (decorativo): barras finas e grossas sorteadas
    let bx = x + w - 2.2;
    const nb = Math.round(w * 0.16);
    for (let i = 0; i < nb; i++) { const bw = r.chance(0.35) ? 0.42 : 0.18; bx -= bw; ctx.fillRect(bx, yr + 0.8, bw, 2.2); bx -= r.chance(0.5) ? 0.22 : 0.4; }
    if (rod) {
      const lim = bx - (x + 2.0) - 1.5;
      const tam = Math.min(1.15 / capDe('arqn5'), T.corpoParaLargura(rod, 'arqn5', lim));
      ctx.beginPath(); T.desenhaCmds(ctx, T.cmds(rod, 'arqn5', tam, x + 2.0, yr + 0.8 + capDe('arqn5') * tam + 0.35)); ctx.fill('nonzero');
    }
  });
  f.aplica('K', m);
  const cb = T.caixa(cab);
  const cm = f.mascaraCmds(T.move(cab, x + 2.0 - cb.x0, y + hb / 2 + 0.75), 0.5);
  if (f.pb) f.aplica('K', cm); else f.apaga(cm, ['M']);
  if (cabD) {
    const db = T.caixa(cabD);
    const dm = f.mascaraCmds(T.move(cabD, x + w - 2.0 - db.x1, y + hb / 2 + 0.75), 0.5);
    if (f.pb) f.aplica('K', dm); else f.apaga(dm, ['M']);
  }
}

function moldura(f, o, n) {
  const m = f.mascara([0, 0, 210, 297], (ctx) => {
    const t1 = T.cmds('CUNHO', 'anton', 3.6 / capDe('anton'), X0, 10.6);
    ctx.beginPath(); T.desenhaCmds(ctx, t1); ctx.fill('nonzero');
    const w1 = T.caixa(t1).x1;
    const sub = `cartela de adesivos · ${n} peças · ${f.pb ? 'só preto' : 'preto + magma'} · semente ${o.semente}`;
    ctx.beginPath(); T.desenhaCmds(ctx, T.cmds(sub, 'arqn5', 1.4 / capDe('arqn5'), w1 + 3, 10.6)); ctx.fill('nonzero');
    const ass = T.cmds('FUNDIÇÃO.EXE · ' + (o.assinatura || 'FLVXL'), 'arqn7', 1.4 / capDe('arqn7'), 0, 0, { track: 0.12 });
    ctx.beginPath(); T.desenhaCmds(ctx, T.move(ass, X0 + LARG - T.caixa(ass).x1, 10.6)); ctx.fill('nonzero');
    const autores = [...new Set(o.gravuras.map((g) => `${g.autor} (${g.ano})`))];
    const rod1 = 'papel adesivo A4 para jato de tinta · corte na linha cinza · 3 mm de margem em cada peça · imprima em tamanho real (100%)';
    const rod2 = autores.length ? 'gravuras em domínio público: ' + autores.join(', ') : '';
    for (const [i, t] of [rod1, rod2].entries()) {
      if (!t) continue;
      const tam = Math.min(1.25 / capDe('arqn5'), T.corpoParaLargura(t, 'arqn5', LARG));
      ctx.beginPath(); T.desenhaCmds(ctx, T.cmds(t, 'arqn5', tam, X0, 287.2 + i * 2.6)); ctx.fill('nonzero');
    }
  });
  f.aplica('K', m);
}

/* desenha a cartela.
   opcoes: { versos: [{t, faixa, temas}], semente, formas, assinatura }
   devolve { f (Folha), pecas, cortes: [{cmds, plotter}], gravuras } */
export async function cartela(opcoes, { dpi = 300, pxmm = null, pb = false } = {}) {
  const { versos, semente = 1, formas = FORMAS, assinatura = 'FLVXL' } = opcoes;
  if (!versos || !versos.length) throw new Error('marque pelo menos um verso');
  const r = rng(semente);
  const pecas = distribui(monta(r.filho(), formas.length ? formas : FORMAS), versos, r.filho());
  const f = new Folha({ dpi, pxmm, pb, semente });
  f.desreg = [r.entre(0.35, 0.7) * r.sinal(), r.entre(0.25, 0.55)];
  const o = { assinatura, usadas: new Set(), gravuras: [], semente };
  C.MODO.pb = pb;
  try {
    for (const p of pecas) {
      const rp = rng((semente * 31 + Math.round(p.x * 7) * 131 + Math.round(p.y * 3)) >>> 0);
      if (p.forma === 'carimbo') carimbo(f, p, rp, o);
      else if (p.forma === 'selo') await selo(f, p, rp, o);
      else if (p.forma === 'faixa') faixa(f, p, rp, o);
      else etiqueta(f, p, rp, o);
    }
    moldura(f, o, pecas.length);
  } finally { C.MODO.pb = false; }
  const cortes = pecas.map((p) => ({
    forma: p.forma,
    cmds: retCmds(p.x, p.y, p.w, p.h),
    plotter: p.forma === 'selo' ? serrilhaCmds(p.x, p.y, p.x + p.w, p.y + p.h, 0.9, 3.1) : null,
  }));
  return { f, pecas, cortes, gravuras: o.gravuras };
}

// linhas de corte para o PDF (vetor cinza, traço de 0,2 mm)
export const cortesPDF = (cortes) => cortes.map((c) => ({ corte: true, cmds: c.cmds, esp: 0.2 }));

// arquivo de corte para plotter (Silhouette, Cricut) ou gráfica (meio-corte): mm, traço vermelho fino
export function svgCorte(cortes) {
  const n = (v) => (Math.round(v * 1000) / 1000).toString();
  const d = (cs) => cs.map((c) => (c.type === 'M' ? `M${n(c.x)} ${n(c.y)}` : c.type === 'L' ? `L${n(c.x)} ${n(c.y)}` : c.type === 'Z' ? 'Z' : '')).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">\n'
    + '<g fill="none" stroke="#ff0000" stroke-width="0.1">\n'
    + cortes.map((c) => `<path d="${d(c.plotter || c.cmds)}"/>`).join('\n') + '\n</g>\n</svg>\n';
}

// as linhas de corte por cima da prévia (cinza)
export function riscaCortes(ctx, cortes, pxmm) {
  ctx.save(); ctx.setTransform(pxmm, 0, 0, pxmm, 0, 0);
  ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = Math.max(0.2, 1 / pxmm);
  for (const c of cortes) { ctx.beginPath(); T.desenhaCmds(ctx, c.cmds); ctx.stroke(); }
  ctx.restore();
}
