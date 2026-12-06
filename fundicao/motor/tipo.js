// Tipografia vetorial: o texto vira contorno (opentype.js), igual no PNG e no PDF.
/* global opentype */

export const ARQUIVOS = {
  anton: 'anton.ttf', arqn5: 'arqn5.ttf', arqn5i: 'arqn5i.ttf', arqn6: 'arqn6.ttf', arqn7: 'arqn7.ttf',
  bsd: 'bsd.ttf', mono: 'mono.ttf', monob: 'monob.ttf', stencil: 'stencil.ttf', pixel: 'pixel.ttf', pixelb: 'pixelb.ttf',
};
const F = {};
const OPC = { kerning: true, features: { liga: true, rlig: true } };

export async function carregaFontes(base = 'fontes/') {
  await Promise.all(Object.entries(ARQUIVOS).map(async ([k, arq]) => {
    if (F[k]) return;
    const r = await fetch(base + arq);
    if (!r.ok) throw new Error('fonte ' + arq);
    F[k] = opentype.parse(await r.arrayBuffer());
  }));
}
export const fonte = (k) => F[k];

export const caixaAlta = (s) => s.toLocaleUpperCase('pt-BR');
export const linhasDe = (frase) => frase.split('/').map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);

// comandos de contorno em mm (y para baixo), com espaçamento (track, em) e largura (sx)
export function cmds(txt, k, tam, x = 0, y = 0, { track = 0, sx = 1 } = {}) {
  const p = F[k].getPath(txt, 0, 0, tam, track ? { ...OPC, letterSpacing: track } : OPC);
  const out = new Array(p.commands.length);
  for (let i = 0; i < p.commands.length; i++) {
    const c = p.commands[i];
    const n = { type: c.type };
    if (c.x !== undefined) { n.x = x + c.x * sx; n.y = y + c.y; }
    if (c.x1 !== undefined) { n.x1 = x + c.x1 * sx; n.y1 = y + c.y1; }
    if (c.x2 !== undefined) { n.x2 = x + c.x2 * sx; n.y2 = y + c.y2; }
    out[i] = n;
  }
  return out;
}

export function caixa(cs) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of cs) {
    for (const [px, py] of [[c.x, c.y], [c.x1, c.y1], [c.x2, c.y2]]) {
      if (px === undefined) continue;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
  }
  if (x0 === Infinity) return { x0: 0, y0: 0, x1: 0, y1: 0 };
  return { x0, y0, x1, y1 };
}

export function largura(txt, k, tam, track = 0) {
  const w = F[k].getAdvanceWidth(txt, tam, track ? { ...OPC, letterSpacing: track } : OPC);
  return w - (track ? track * tam : 0);
}

export function transforma(cs, fn) {
  return cs.map((c) => {
    const n = { type: c.type };
    if (c.x !== undefined) [n.x, n.y] = fn(c.x, c.y);
    if (c.x1 !== undefined) [n.x1, n.y1] = fn(c.x1, c.y1);
    if (c.x2 !== undefined) [n.x2, n.y2] = fn(c.x2, c.y2);
    return n;
  });
}
export const gira = (cs, ang, cx, cy) => {
  const co = Math.cos(ang), si = Math.sin(ang);
  return transforma(cs, (x, y) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co]);
};
export const move = (cs, dx, dy) => transforma(cs, (x, y) => [x + dx, y + dy]);

export function desenhaCmds(ctx, cs) {
  for (const c of cs) {
    if (c.type === 'M') ctx.moveTo(c.x, c.y);
    else if (c.type === 'L') ctx.lineTo(c.x, c.y);
    else if (c.type === 'C') ctx.bezierCurveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
    else if (c.type === 'Q') ctx.quadraticCurveTo(c.x1, c.y1, c.x, c.y);
    else if (c.type === 'Z') ctx.closePath();
  }
}

// mede a caixa visual de uma linha no corpo de referência (100 mm)
const memo = new Map();
function medida(txt, k, track, sx) {
  const ch = k + '|' + track + '|' + sx + '|' + txt;
  let m = memo.get(ch);
  if (!m) { m = caixa(cmds(txt, k, 100, 0, 0, { track, sx })); memo.set(ch, m); if (memo.size > 4000) memo.clear(); }
  return m;
}

// corpo para que a linha ocupe exatamente a largura w
export function corpoParaLargura(txt, k, w, track = 0, sx = 1) {
  const m = medida(txt, k, track, sx);
  return 100 * w / Math.max(1e-6, m.x1 - m.x0);
}

/*
  Empilha linhas numa caixa.
  modo 'cada': cada linha ocupa a largura toda (corpos diferentes, como cartaz de tipos de madeira)
  modo 'igual': mesmo corpo, a linha mais longa ocupa a largura
  vao: espaço entre linhas em fração do corpo médio; alinha: 'esq' | 'centro' | 'dir'
  devolve { linhas: [{txt, tam, x, y (linha de base), caixa}], altura, x0, y0, x1, y1 }
*/
export function bloco(linhas, k, { x, y, w, hmax = Infinity, modo = 'igual', vao = 0.12, alinha = 'esq', track = 0, sx = 1, corpoMax = 400, corpoMin = 2 } = {}) {
  const ms = linhas.map((t) => medida(t, k, track, sx));
  let tams;
  if (modo === 'cada') tams = ms.map((m) => Math.min(corpoMax, 100 * w / Math.max(1e-6, m.x1 - m.x0)));
  else { const s = Math.min(corpoMax, ...ms.map((m) => 100 * w / Math.max(1e-6, m.x1 - m.x0))); tams = ms.map(() => s); }
  const empilha = (fat) => {
    const out = []; let base = null; let topo = null; let fundo = 0;
    for (let i = 0; i < linhas.length; i++) {
      const s = Math.max(corpoMin, tams[i] * fat), m = ms[i];
      const top = m.y0 * s / 100, bot = m.y1 * s / 100;
      if (base === null) { base = y - top; topo = y; } else {
        const prev = out[i - 1];
        const g = vao * (s + prev.tam) / 2;
        base = prev.y + prev.bot + g - top;
      }
      const lw = (m.x1 - m.x0) * s / 100;
      let lx = x - m.x0 * s / 100;
      if (alinha === 'centro') lx += (w - lw) / 2; else if (alinha === 'dir') lx += (w - lw);
      out.push({ txt: linhas[i], tam: s, x: lx, y: base, bot, top, larg: lw, caixa: { x0: lx + m.x0 * s / 100, y0: base + top, x1: lx + m.x1 * s / 100, y1: base + bot } });
      fundo = base + bot;
    }
    return { linhas: out, altura: fundo - topo };
  };
  let fat = 1, r = empilha(1);
  for (let k = 0; k < 4 && r.altura > hmax + 1e-6; k++) { fat *= hmax / r.altura; r = empilha(fat * 0.999); }
  const x0 = Math.min(...r.linhas.map((l) => l.caixa.x0)), x1 = Math.max(...r.linhas.map((l) => l.caixa.x1));
  return { ...r, x0, x1, y0: y, y1: y + r.altura, track, sx, fonte: k };
}

export function blocoCmds(b) {
  const out = [];
  for (const l of b.linhas) out.push(...cmds(l.txt, b.fonte, l.tam, l.x, l.y, { track: b.track, sx: b.sx }));
  return out;
}

// texto corrido com trechos de fontes diferentes: [{t, k}] — quebra na largura w
export function corrido(trechos, { x, y, w, tam, entrelinha = 1.3, alinha = 'esq', maxLinhas = 99 }) {
  const palavras = [];
  for (const tr of trechos) {
    const partes = tr.t.split(/(\s+)/);
    for (const p of partes) {
      if (!p) continue;
      if (/^\s+$/.test(p)) { palavras.push({ esp: true, k: tr.k }); continue; }
      palavras.push({ t: p, k: tr.k, cor: tr.cor });
    }
  }
  const linhas = [[]]; let lw = 0;
  const espW = (k) => largura(' ', k, tam);
  for (let i = 0; i < palavras.length; i++) {
    const p = palavras[i];
    if (p.esp) { if (linhas[linhas.length - 1].length) { linhas[linhas.length - 1].push(p); lw += espW(p.k); } continue; }
    const pw = largura(p.t, p.k, tam);
    if (lw + pw > w && linhas[linhas.length - 1].some((q) => !q.esp)) {
      const ult = linhas[linhas.length - 1];
      while (ult.length && ult[ult.length - 1].esp) ult.pop();
      linhas.push([]); lw = 0;
    }
    linhas[linhas.length - 1].push({ ...p, w: pw }); lw += pw;
  }
  const out = []; let yy = y;
  linhas.slice(0, maxLinhas).forEach((ln) => {
    while (ln.length && ln[ln.length - 1].esp) ln.pop();
    const tot = ln.reduce((s, p) => s + (p.esp ? espW(p.k) : p.w), 0);
    let xx = x + (alinha === 'centro' ? (w - tot) / 2 : alinha === 'dir' ? w - tot : 0);
    for (const p of ln) {
      if (p.esp) { xx += espW(p.k); continue; }
      out.push({ cmds: cmds(p.t, p.k, tam, xx, yy), cor: p.cor });
      xx += p.w;
    }
    yy += tam * entrelinha;
  });
  return { partes: out, linhas: Math.min(linhas.length, maxLinhas), altura: Math.min(linhas.length, maxLinhas) * tam * entrelinha, cortou: linhas.length > maxLinhas };
}

// glifos ao longo de um caminho (lista de pontos), para a tipografia em espiral
export function noCaminho(txt, k, tam, pts, { inicio = 0, track = 0.02, repete = false } = {}) {
  const f = F[k];
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acum[acum.length - 1];
  const ponto = (s) => {
    let lo = 0, hi = acum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acum[m] < s) lo = m; else hi = m; }
    const t = (s - acum[lo]) / Math.max(1e-9, acum[hi] - acum[lo]);
    const ax = pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, ay = pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t;
    return [ax, ay, Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0])];
  };
  const esc = tam / f.unitsPerEm;
  const out = [];
  let s = inicio;
  const glifos = f.stringToGlyphs(txt);
  let i = 0;
  while (s < total) {
    const g = glifos[i % glifos.length];
    const adv = g.advanceWidth * esc;
    if (s + adv > total) break;
    const [px, py, ang] = ponto(s + adv / 2);
    const gc = g.getPath(-adv / 2, 0, tam).commands.map((c) => ({ ...c }));
    out.push(...gira(gc, ang, 0, 0).map((c) => {
      const n = { type: c.type };
      if (c.x !== undefined) { n.x = c.x + px; n.y = c.y + py; }
      if (c.x1 !== undefined) { n.x1 = c.x1 + px; n.y1 = c.y1 + py; }
      if (c.x2 !== undefined) { n.x2 = c.x2 + px; n.y2 = c.y2 + py; }
      return n;
    }));
    s += adv + track * tam;
    i++;
    if (!repete && i >= glifos.length) break;
  }
  return { cmds: out, fim: s, total };
}
