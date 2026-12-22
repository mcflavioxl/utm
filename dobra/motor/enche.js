// DOBRA.EXE · enchimento dos vazios: depois que a estética desenhou uma página, acha os retângulos em branco e
// ocupa cada um com um ornato desenhado em código ou com um verso do banco (nunca repetido). Também põe o bloco "Faça seu cartaz".
import { rng } from './semente.js';
import { ornato, moldura, RECUO, MOTIVOS, organismo } from './ornatos.js';
import { TEMAS2 } from './ornatos2.js';
import { T, larg, capH, lin, poli, circ, qr, PI, gravura, IMG } from './base.js';
import { VERSOS, V } from '../dados/conteudo.js';
import { estrofeDe } from '../dados/letra.js';
import { blocoCartaz } from './cartaz.js';
import { serie, emblemasDe } from './emblemas.js';
import { mao } from './mao.js';

// ───────────────────────── mapa de ocupação ─────────────────────────
export function ocupacao(pg, cel = 0.6) {
  const { cv, W, H } = pg, nx = Math.ceil(W / cel), ny = Math.ceil(H / cel), g = new Uint8Array(nx * ny);
  const d = pg.ctx.getImageData(0, 0, cv.width, cv.height).data, kx = 1 / ((cv.width / W) * cel), ky = 1 / ((cv.height / H) * cel), cw4 = cv.width * 4;
  for (let py = 0; py < cv.height; py++) {
    const gy = Math.min(ny - 1, (py * ky) | 0) * nx, o = py * cw4;
    for (let px = 0; px < cv.width; px++) if (d[o + px * 4] < 215) g[gy + Math.min(nx - 1, (px * kx) | 0)] = 1;
  }
  return { nx, ny, cel, g };
}
export function marca(o, x, y, w, h, folga = 0) {
  const i0 = Math.max(0, Math.floor((x - folga) / o.cel)), i1 = Math.min(o.nx - 1, Math.ceil((x + w + folga) / o.cel)), j0 = Math.max(0, Math.floor((y - folga) / o.cel)), j1 = Math.min(o.ny - 1, Math.ceil((y + h + folga) / o.cel));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) o.g[j * o.nx + i] = 1;
}
export function dilata(o, mm) {
  const k = Math.max(0, Math.round(mm / o.cel)), { nx, ny, g } = o; if (!k) return { ...o, g: g.slice() };
  const t = new Uint8Array(nx * ny), out = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    let n = 0; const row = j * nx; for (let i = 0; i < Math.min(nx, k); i++) n += g[row + i];
    for (let i = 0; i < nx; i++) { if (i + k < nx) n += g[row + i + k]; if (i - k - 1 >= 0) n -= g[row + i - k - 1]; t[row + i] = n > 0 ? 1 : 0; }
  }
  for (let i = 0; i < nx; i++) {
    let n = 0; for (let j = 0; j < Math.min(ny, k); j++) n += t[j * nx + i];
    for (let j = 0; j < ny; j++) { if (j + k < ny) n += t[(j + k) * nx + i]; if (j - k - 1 >= 0) n -= t[(j - k - 1) * nx + i]; out[j * nx + i] = n > 0 ? 1 : 0; }
  }
  return { nx, ny, cel: o.cel, g: out };
}
// maior retângulo vazio (pesa a área pela "quadratura" para não preferir tiras finas); devolve mm
export function maiorVazio(o, { minW, minH }) {
  const { nx, ny, cel, g } = o, h = new Int32Array(nx + 1), mw = Math.ceil(minW / cel), mh = Math.ceil(minH / cel); let best = null;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) h[i] = g[j * nx + i] ? 0 : h[i] + 1;
    h[nx] = 0; const st = [];
    for (let i = 0; i <= nx; i++) {
      let start = i; const cur = h[i];
      while (st.length && st[st.length - 1][1] >= cur) {
        const [s0, hh] = st.pop(), wc = i - s0;
        if (wc >= mw && hh >= mh) {
          const wm = wc * cel, hm = hh * cel, sc = wm * hm * (0.5 + 0.5 * Math.sqrt(Math.min(wm, hm) / Math.max(wm, hm)));
          if (!best || sc > best.sc) best = { sc, x: s0 * cel, y: (j - hh + 1) * cel, w: wm, h: hm };
        }
        start = s0;
      }
      st.push([start, cur]);
    }
  }
  return best;
}

// ───────────────────────── temas por estética ─────────────────────────
const NAR = 'Archivo Narrow';
export const TEMAS = {
  micrografia: {
    lw: 0.16, mold: 'dupla', moldFriso: 'fina', pVerso: 0.5, moldVerso: 'nenhuma',
    fam: { pequeno: ['cristal', 'roseta', 'constela'], cena: ['prancha', 'prancha', 'micelio', 'celulas', 'campo', 'topo', 'cristal', 'roseta', 'ramo'], friso: ['fila', 'ondas', 'losangos', 'dentes'], coluna: ['ramo', 'micelio', 'cristal'] },
    verso: { f: 'IM Fell English', i: true, w: 400, ent: 1.22, tmax: 4.6 },
    titulo: { f: 'IM Fell English SC', w: 400, caps: false, sp: 0.04 }, corpo: { f: 'IM Fell English', i: true, w: 400 }, mono: 'IBM Plex Mono',
  },
  sismograma: {
    lw: 0.2, mold: 'canto', moldFriso: 'canto', pVerso: 0.45, moldVerso: 'canto',
    fam: { pequeno: ['cristal', 'topo', 'constela', 'roseta'], cena: ['corte', 'topo', 'sismo', 'basalto', 'celulas', 'corte'], friso: ['sismo', 'onda', 'espectro', 'dentes', 'ondas', 'basalto'], coluna: ['basalto', 'ramo', 'topo'] },
    verso: { f: 'IM Fell English', i: true, w: 400, ent: 1.22, tmax: 4.6 },
    titulo: { f: 'Big Shoulders Display', w: 800, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'IBM Plex Mono',
  },
  ladrilho: {
    lw: 0.3, mold: 'grossa', moldFriso: 'grossa', pVerso: 0.5, moldVerso: 'grossa', pesados: ['truchet', 'hexpad', 'degrade'],
    fam: { pequeno: ['truchet', 'hexpad', 'cristal', 'sol'], cena: ['truchet', 'hexpad', 'basalto', 'corte', 'topo', 'celulas'], friso: ['dentes', 'losangos', 'ondas', 'sismo', 'basalto'], coluna: ['basalto', 'truchet', 'ramo'] },
    verso: { f: NAR, w: 700, i: false, ent: 1.18, tmax: 4.4 },
    titulo: { f: 'Alfa Slab One', w: 400, caps: true, sp: 0.01 }, corpo: { f: NAR, w: 600, i: false }, mono: 'IBM Plex Mono', mao: { tremor: 0.04, pressao: 0.16 },
  },
  arcanos: {
    lw: 0.17, mold: 'dupla', moldFriso: 'fina', pVerso: 0.55, moldVerso: 'nenhuma',
    fam: { pequeno: ['roseta', 'sol', 'constela', 'campo'], cena: ['sol', 'constela', 'campo', 'ramo', 'cristal', 'roseta', 'celulas'], friso: ['losangos', 'ondas', 'dentes', 'fila', 'constela'], coluna: ['ramo', 'cristal', 'basalto'] },
    verso: { f: 'Old Standard TT', i: true, w: 400, ent: 1.25, tmax: 4.4 },
    titulo: { f: 'Cinzel', w: 700, caps: true, sp: 0.06 }, corpo: { f: 'Old Standard TT', w: 400, i: true }, mono: 'IBM Plex Mono',
  },
  biosseguranca: {
    lw: 0.24, mold: 'grossa', moldFriso: 'grossa', pVerso: 0.5, moldVerso: 'grossa', mao: { tremor: 0.055, pressao: 0.22 },
    fam: { pequeno: ['cristal', 'celulas', 'roseta', 'constela'], cena: ['celulas', 'micelio', 'prancha', 'campo', 'cristal', 'ramo', 'topo'], friso: ['dentes', 'fila', 'losangos', 'ondas'], coluna: ['micelio', 'ramo', 'cristal'] },
    verso: { f: 'Special Elite', i: false, w: 400, ent: 1.24, tmax: 4.0 },
    titulo: { f: 'Anton', w: 400, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Special Elite',
  },
  sondagem: {
    lw: 0.2, mold: 'canto', moldFriso: 'canto', pVerso: 0.45, moldVerso: 'canto', mao: { tremor: 0.06, pressao: 0.25 },
    fam: { pequeno: ['cristal', 'topo', 'constela', 'roseta'], cena: ['corte', 'topo', 'basalto', 'sismo', 'celulas', 'corte'], friso: ['basalto', 'dentes', 'sismo', 'ondas'], coluna: ['basalto', 'topo', 'ramo'] },
    verso: { f: NAR, i: false, w: 600, ent: 1.2, tmax: 4.2 },
    titulo: { f: 'Big Shoulders Display', w: 900, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'IBM Plex Mono',
  },
  bula: {
    lw: 0.17, mold: 'fina', moldFriso: 'fina', pVerso: 0.5, moldVerso: 'fina', mao: { tremor: 0.04, pressao: 0.18 },
    fam: { pequeno: ['cristal', 'roseta', 'celulas', 'campo'], cena: ['prancha', 'celulas', 'campo', 'micelio', 'roseta', 'cristal'], friso: ['fila', 'losangos', 'dentes', 'ondas'], coluna: ['ramo', 'cristal', 'micelio'] },
    verso: { f: 'Old Standard TT', i: true, w: 400, ent: 1.22, tmax: 4.2 },
    titulo: { f: 'Old Standard TT', w: 700, caps: true, sp: 0.02 }, corpo: { f: 'Old Standard TT', w: 400, i: false }, mono: 'IBM Plex Mono',
  },
  sessao: {
    lw: 0.18, mold: 'fina', moldFriso: 'fina', pVerso: 0.45, moldVerso: 'fina', pesados: ['degrade'], mao: { tremor: 0.035, pressao: 0.14 },
    fam: { pequeno: ['sprites', 'roseta', 'constela', 'topo'], cena: ['espectro', 'onda', 'circuito', 'topo', 'celulas', 'degrade'], friso: ['onda', 'espectro', 'leds', 'dentes'], coluna: ['espectro', 'sprites', 'onda'] },
    verso: { f: 'IBM Plex Mono', i: false, w: 500, ent: 1.2, tmax: 3.6 },
    titulo: { f: 'Big Shoulders Display', w: 800, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'IBM Plex Mono',
  },
  caderno: {
    lw: 0.24, mold: 'fina', moldFriso: 'fina', pVerso: 0.62, moldVerso: 'nenhuma', mao: { tremor: 0.09, pressao: 0.32 },
    fam: { pequeno: ['roseta', 'constela', 'cristal', 'sol'], cena: ['sol', 'constela', 'ramo', 'roseta', 'celulas', 'topo', 'campo'], friso: ['ondas', 'losangos', 'dentes', 'fila'], coluna: ['ramo', 'cristal', 'basalto'] },
    verso: { f: 'Reenie Beanie', i: false, w: 400, ent: 1.05, tmax: 6.2 },
    titulo: { f: 'Special Elite', w: 400, caps: true, sp: 0.02 }, corpo: { f: 'Special Elite', w: 400, i: false }, mono: 'Special Elite',
  },
  cianotipia: {
    lw: 0.2, mold: 'canto', moldFriso: 'canto', pVerso: 0.5, moldVerso: 'canto', mao: { tremor: 0.03, pressao: 0.12 },
    fam: { pequeno: ['cristal', 'topo', 'roseta', 'constela'], cena: ['topo', 'corte', 'prancha', 'campo', 'celulas', 'basalto'], friso: ['sismo', 'fila', 'dentes', 'ondas'], coluna: ['basalto', 'topo', 'ramo'] },
    verso: { f: 'IBM Plex Mono', i: false, w: 500, ent: 1.2, tmax: 3.6 },
    titulo: { f: 'Big Shoulders Display', w: 900, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
  },
  sequenciador: {
    lw: 0.2, mold: 'tela', moldFriso: 'tela', pVerso: 0.45, moldVerso: 'tela', pesados: ['degrade'],
    fam: { pequeno: ['sprites', 'degrade', 'roseta', 'constela'], cena: ['circuito', 'sprites', 'degrade', 'topo', 'celulas'], friso: ['onda', 'leds', 'espectro', 'sprites', 'dentes'], coluna: ['espectro', 'sprites', 'degrade'] },
    verso: { f: NAR, w: 600, i: false, ent: 1.2, tmax: 4.0 },
    titulo: { f: 'Silkscreen', w: 700, caps: true, sp: 0.03 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono', mao: { tremor: 0.035, pressao: 0.14 },
  },
};
TEMAS.boletim = {
  lw: 0.2, mold: 'fina', moldFriso: 'dupla', pVerso: 0.5, moldVerso: 'fina', mao: { tremor: 0.03, pressao: 0.15 },
  fam: { pequeno: ['roseta', 'constela', 'cristal', 'celulas'], cena: ['prancha', 'campo', 'celulas', 'roseta', 'sol', 'topo'], friso: ['fila', 'losangos', 'dentes', 'ondas'], coluna: ['ramo', 'cristal', 'basalto'] },
  verso: { f: 'Old Standard TT', i: true, w: 400, ent: 1.22, tmax: 4.4 },
  titulo: { f: 'Alfa Slab One', w: 400, caps: false, sp: 0.0 }, corpo: { f: 'Old Standard TT', w: 400, i: false }, mono: 'IBM Plex Mono',
};
TEMAS.carta = {
  lw: 0.2, mold: 'fina', moldFriso: 'dupla', pVerso: 0.5, moldVerso: 'fina', mao: { tremor: 0.05, pressao: 0.22 },
  fam: { pequeno: ['roseta', 'constela', 'sol', 'celulas'], cena: ['ramo', 'roseta', 'sol', 'campo', 'constela', 'celulas'], friso: ['ondas', 'losangos', 'fila', 'dentes'], coluna: ['ramo', 'cristal', 'basalto'] },
  verso: { f: 'IM Fell English', i: true, w: 400, ent: 1.22, tmax: 4.6 },
  titulo: { f: 'IM Fell French Canon', w: 400, caps: false, sp: 0.0 }, corpo: { f: 'IM Fell English', w: 400, i: false }, mono: 'IM Fell English',
};
TEMAS.cartilha = {
  lw: 0.2, mold: 'grossa', moldFriso: 'fina', pVerso: 0.5, moldVerso: 'fina', mao: { tremor: 0.05, pressao: 0.2 },
  fam: { pequeno: ['roseta', 'constela', 'cristal', 'sol'], cena: ['sol', 'campo', 'roseta', 'ramo', 'celulas', 'topo'], friso: ['dentes', 'losangos', 'fila', 'ondas'], coluna: ['ramo', 'cristal', 'basalto'] },
  verso: { f: 'Archivo Narrow', i: false, w: 700, ent: 1.15, tmax: 4.6 },
  titulo: { f: 'Anton', w: 400, caps: true, sp: 0.01 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Archivo Narrow',
};
TEMAS.tabela = {
  lw: 0.2, mold: 'canto', moldFriso: 'fina', pVerso: 0.5, moldVerso: 'canto', mao: { tremor: 0.035, pressao: 0.14 },
  fam: { pequeno: ['cristal', 'celulas', 'roseta', 'constela'], cena: ['celulas', 'cristal', 'prancha', 'campo', 'roseta', 'topo'], friso: ['dentes', 'fila', 'losangos', 'ondas'], coluna: ['cristal', 'ramo', 'basalto'] },
  verso: { f: 'Archivo Narrow', i: false, w: 700, ent: 1.15, tmax: 4.4 },
  titulo: { f: 'Archivo Narrow', w: 700, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Share Tech Mono',
};
TEMAS.tawantinsuyu = {
  lw: 0.22, mold: 'grossa', moldFriso: 'fina', pVerso: 0.5, moldVerso: 'canto', mao: { tremor: 0.04, pressao: 0.18 },
  fam: { pequeno: ['cristal', 'roseta', 'topo', 'constela'], cena: ['topo', 'basalto', 'sol', 'corte', 'campo', 'celulas'], friso: ['dentes', 'losangos', 'basalto', 'fila'], coluna: ['basalto', 'topo', 'cristal'] },
  verso: { f: 'Archivo Narrow', i: false, w: 700, ent: 1.15, tmax: 4.4 },
  titulo: { f: 'Silkscreen', w: 700, caps: true, sp: 0.02 }, corpo: { f: NAR, w: 600, i: false }, mono: 'Archivo Narrow',
};
Object.assign(TEMAS, TEMAS2);   // estéticas exclusivas da coleção retroativa
export function temaDe(nome, ed) {
  const n = TEMAS[nome] ? nome : 'micrografia', t = { ...TEMAS[n], nome: n };
  if (nome === 'custom' && ed?.estilo?.texto) return { ...t, verso: { ...t.verso, f: ed.estilo.texto }, corpo: { f: ed.estilo.texto, w: 400, i: false } };
  return t;
}

// níveis de densidade: quanto vazio vale a pena preencher
export const NIVEIS = {
  nenhum: null,
  leve: { pag: { max: 3, minL: 11, minA: 150, dil: 2.2, versos: 0 }, pos: { max: 3, minL: 24, minA: 700, dil: 4.2, versos: 0 } },
  medio: { pag: { max: 6, minL: 8.5, minA: 90, dil: 1.9, versos: 1 }, pos: { max: 6, minL: 20, minA: 450, dil: 3.6, versos: 0 } },
  cheio: { pag: { max: 10, minL: 7.5, minA: 60, dil: 1.7, versos: 2 }, pos: { max: 12, minL: 16, minA: 300, dil: 3.0, versos: 0 } },
};

// ───────────────────────── peças ─────────────────────────
function filete(c, x, y, w, lw = 0.16) {
  const m = x + w / 2, g = 1.6; lin(c, x, y, m - g - 0.6, y, lw); lin(c, m + g + 0.6, y, x + w, y, lw);
  poli(c, [[m, y - 0.9], [m + 0.9, y], [m, y + 0.9], [m - 0.9, y]], { f: '#000' });
}
// escolhe o verso que melhor preenche o retângulo; devolve {id,t} ou null
function acharVerso(c, w, h, tema, r, pool, esc) {
  const o0 = tema.verso, pad = 1.1 * esc, ent = o0.ent || 1.25; let best = null;
  for (const id of r.embaralha(pool).slice(0, 30)) {
    const ls = V(id).t.split(' / '), mw = Math.max(...ls.map((l) => larg(c, l, { ...o0, t: 1 })));
    const t = Math.min(o0.tmax * esc, (w - 2 * pad) / mw, (h - 2 * pad) / (ls.length * ent));
    if (t >= 2.4 * Math.min(esc, 1.3) && (!best || t > best.t)) best = { id, t, ls };
  }
  return best;
}
function desenhaVerso(c0, x, y, w, h, tema, v, esc) {
  const o0 = tema.verso, ent = o0.ent || 1.25, n = v.ls.length, bh = n * ent * v.t, cx = x + w / 2, c = tema.mao === false ? c0 : mao(c0, ((x * 131 + y * 17) * 1000) | 0, tema.mao || {});
  if (tema.moldVerso !== 'nenhuma') moldura(c, x, y, w, h, tema.moldVerso, 0.2 * esc);
  const cap = capH(c, { ...o0, t: v.t });
  v.ls.forEach((l, i) => T(c, l, cx, y + h / 2 + (i - (n - 1) / 2) * ent * v.t + cap / 2, { ...o0, t: v.t, a: 'c' }));
  if (h - bh >= 6 * esc && w >= 26) { filete(c, x + 2 * esc, y + 2.0 * esc, w - 4 * esc); filete(c, x + 2 * esc, y + h - 2.0 * esc, w - 4 * esc); }
}

function classe(w, h, esc) {
  const ar = w / h, mn = Math.min(w, h);
  if (mn < 6.2 * esc) return ar >= 1 ? 'friso' : 'coluna';                      // fita fina: só padrão
  if ((ar >= 1.7 || ar <= 0.59) && mn <= 24 * esc) return 'serie';              // fileira de emblemas pelo eixo maior
  if (mn < 17 * esc) return 'pequeno';
  return 'cena';
}
// um emblema desenhado, centrado, dentro de um círculo de raio R
function emblema(c, tema, cx, cy, R, r, lw) {
  const f = r.de(emblemasDe(tema.nome));
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]); c.fillStyle = '#000'; c.strokeStyle = '#000';
  try { f(c, cx, cy, R, r, lw); } finally { c.restore(); }
}
// desenha o ornato na caixa (com moldura); devolve o nome efetivamente usado ('serie', 'emblema' ou o motivo)
function desenhaOrnato(c0, nome, alt, x, y, w, h, tema, r, cls, lw, esc) {
  const c = tema.mao === false ? c0 : mao(c0, (r() * 1e9) | 0, { ...(tema.mao || {}), tremor: (tema.mao?.tremor ?? 0.05) * Math.min(1.9, esc) });
  const fino = cls === 'friso' || cls === 'coluna' || cls === 'serie', tipo = fino ? tema.moldFriso : tema.mold, k = RECUO[tipo] ?? 0.8;
  const semQuadro = nome === 'serie' && esc > 1.5;                              // série no pôster: sem quadro, só os emblemas e os losangos
  if (!semQuadro) moldura(c, x, y, w, h, tipo, Math.max(0.16, lw));
  const bx = x + k, by = y + k, bw = w - 2 * k, bh = h - 2 * k;
  if (nome === 'serie') { if (serie(c, bx, by, bw, bh, tema.nome, r, { lw, pad: Math.min(1.2, 0.7 * esc) })) return 'serie'; nome = alt; }
  if (nome === 'emblema') { emblema(c, tema, bx + bw / 2, by + bh / 2, Math.min(bw, bh) / 2 - 0.4, r, lw); return 'emblema'; }
  if (cls === 'pequeno') { const s = Math.min(bw, bh); ornato(nome, c, bx + (bw - s) / 2, by + (bh - s) / 2, s, s, r, { lw }); return nome; }
  ornato(nome, c, bx, by, bw, bh, r, { lw }); return nome;
}


// ───────────────────────── detalhe de gravura ─────────────────────────
// recorte ampliado de um pedaço da PRÓPRIA gravura da página (já creditada no rodapé): linha de gravador de verdade, não desenho de código.
// escolhe o pedaço mais "cheio de traço" entre alguns sorteados (variância local numa miniatura), para não cair em céu ou papel em branco
const MINI = new Map();
function miniatura(id) {
  if (MINI.has(id)) return MINI.get(id); const im = IMG.get(id), N = 48, cv = document.createElement('canvas'); cv.width = N; cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data, L = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) L[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  const m = { N, L }; MINI.set(id, m); return m;
}
function focoCheio(id, r) {
  const { N, L } = miniatura(id); let best = null;
  for (let k = 0; k < 14; k++) {
    const cx = 5 + ((r() * (N - 10)) | 0), cy = 5 + ((r() * (N - 10)) | 0); let mu = 0, n = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { mu += L[(cy + j) * N + cx + i]; n++; } mu /= n;
    let v = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) v += (L[(cy + j) * N + cx + i] - mu) ** 2; v = Math.sqrt(v / n) * Math.max(0.05, 1 - 1.5 * Math.abs(mu - 0.6));
    if (!best || v > best.v) best = { v, mu, f: [cx / N, cy / N] };
  }
  return best;
}
function tinta(pg, x, y, w, h) {                                   // fração de pixels escuros no retângulo (mm)
  const k = pg.pxmm, X = Math.max(0, Math.floor(x * k)), Y = Math.max(0, Math.floor(y * k)), Wp = Math.max(1, Math.min(pg.cv.width - X, Math.ceil(w * k))), Hp = Math.max(1, Math.min(pg.cv.height - Y, Math.ceil(h * k)));
  const d = pg.ctx.getImageData(X, Y, Wp, Hp).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 3) if (d[i] < 110) n++; return n / (d.length / 12);
}
function detalhe(pg, c, id, x, y, w, h, tema, r, esc) {
  const legenda = h >= 19 * Math.min(esc, 1.3), hh = legenda ? h - 3.6 * Math.min(esc, 1.3) : h, trouv = /^trouvelot/.test(id), k = pg.pxmm;
  const X = Math.max(0, Math.floor(x * k)), Y = Math.max(0, Math.floor(y * k)), Wp = Math.min(pg.cv.width - X, Math.ceil(w * k)), Hp = Math.min(pg.cv.height - Y, Math.ceil(hh * k));
  const antes = pg.ctx.getImageData(X, Y, Wp, Hp);
  for (let t = 0; t < 5; t++) {
    const forma = r() < 0.5 ? 'oval' : 'rr', fc = focoCheio(id, r);
    const o = { foco: fc.f, zoom: r.entre(2.6, 5.2), mask: forma, raio: Math.min(w, hh) * 0.16, credito: false, trat: trouv ? 'pontos' : 'limiar', inv: trouv, lpi: 52, nivel: Math.max(0.3, Math.min(0.52, 0.5 * fc.mu / 0.55)), suave: 0.14, contraste: trouv ? 1.2 : 1.1 };
    gravura(pg, id, x + 0.4, y + 0.4, w - 0.8, hh - 0.8, o);
    const f = tinta(pg, x + 0.4, y + 0.4, w - 0.8, hh - 0.8);
    if ((f > 0.1 && f < 0.58) || t === 4) {
      c.save(); c.strokeStyle = '#000'; c.lineWidth = Math.max(0.2, tema.lw * 1.3); c.beginPath();
      if (forma === 'oval') c.ellipse(x + w / 2, y + hh / 2, w / 2 - 0.2, hh / 2 - 0.2, 0, 0, PI * 2); else c.roundRect(x + 0.2, y + 0.2, w - 0.4, hh - 0.4, Math.min(w, hh) * 0.16);
      c.stroke(); c.restore(); break;
    }
    pg.ctx.putImageData(antes, X, Y);
  }
  if (legenda && tinta(pg, x + w / 2 - 7 * esc / 1.7, y + h - 2.2, 14 * esc / 1.7, 1.8) < 0.03) T(c, 'DETALHE', x + w / 2, y + h - 0.7, { f: tema.mono, t: 1.5 * Math.min(esc, 1.3), a: 'c', sp: 0.14 });
}

// ───────────────────────── enchimento de uma página ─────────────────────────
export function enchePagina(pg, tema, { occ, r, pool, usados, nivel, esc = 1, mi = 5.8, mx = mi, poster = false, debug = false, idPag = null }) {
  const c = pg.ctx, cfg = poster ? nivel.pos : nivel.pag, saida = [];
  const o = dilata(occ, cfg.dil);
  marca(o, 0, 0, pg.W, mi); marca(o, 0, pg.H - mi, pg.W, mi); marca(o, 0, 0, mx, pg.H); marca(o, pg.W - mx, 0, mx, pg.H);
  let pesados = 0, detalhes = 0;
  // 1º passo: versos do banco (nunca repetidos) nos maiores vazios largos, para que nenhuma seção fique com pouco preenchimento
  for (let k = 0; k < (cfg.versos || 0); k++) {
    const rc = maiorVazio(o, { minW: 21 * Math.min(esc, 1.3), minH: 9.5 }); if (!rc) break;
    const v = acharVerso(c, rc.w, rc.h, tema, r, pool.filter((id) => !usados.has(id)), esc);
    marca(o, rc.x, rc.y, rc.w, rc.h, 1.0); if (!v) continue;
    usados.add(v.id); desenhaVerso(c, rc.x, rc.y, rc.w, rc.h, tema, v, esc); saida.push({ tipo: 'verso', id: v.id, x: rc.x, y: rc.y, w: rc.w, h: rc.h });
  }
  for (let n = 0; n < cfg.max; n++) {
    const rc = maiorVazio(o, { minW: cfg.minL, minH: cfg.minL }); if (!rc || rc.w * rc.h < cfg.minA) break;
    let { x, y, w, h } = rc; marca(o, x, y, w, h, 1.0);
    // retângulo enorme: divide em dois, com motivos diferentes
    const grande = w * h > 1500 * esc * esc, partes = [];
    if (grande && Math.max(w, h) > 46 * esc) { if (w >= h) { const m = w * r.entre(0.42, 0.58); partes.push([x, y, m - 0.8, h], [x + m + 0.8, y, w - m - 0.8, h]); } else { const m = h * r.entre(0.42, 0.58); partes.push([x, y, w, m - 0.8], [x, y + m + 0.8, w, h - m - 0.8]); } } else partes.push([x, y, w, h]);
    for (const [px, py, pw, ph] of partes) {
      if (pw < cfg.minL || ph < cfg.minL) continue;
      if (poster && Math.min(pw, ph) < 24 && !(pw >= 36 && ph >= 11 && pw >= 2.2 * ph)) continue; // no pôster: só caixas de verdade ou faixas largas (o anel já leva as séries das bordas)
      const cls = classe(pw, ph, esc);
      if (pw >= 21 * Math.min(esc, 1.3) && ph >= 9 && r() < tema.pVerso) {
        const v = acharVerso(c, pw, ph, tema, r, pool.filter((id) => !usados.has(id)), esc);
        if (v) { usados.add(v.id); desenhaVerso(c, px, py, pw, ph, tema, v, esc); saida.push({ tipo: 'verso', id: v.id, x: px, y: py, w: pw, h: ph }); continue; }
      }
      if (idPag && IMG.has(idPag) && (cls === 'pequeno' || cls === 'cena') && Math.min(pw, ph) >= 13 * Math.min(esc, 1.3) && detalhes < (poster ? 4 : 2) && r() < (tema.pDet ?? 0.5)) {
        detalhes++; const cm = tema.mao === false ? c : mao(c, (r() * 1e9) | 0, { ...(tema.mao || {}), tremor: (tema.mao?.tremor ?? 0.05) * Math.min(1.9, esc) });
        detalhe(pg, cm, idPag, px, py, pw, ph, tema, r, esc); saida.push({ tipo: 'detalhe', cls, x: px, y: py, w: pw, h: ph }); continue;
      }
      const base = cls === 'serie' || cls === 'pequeno' ? (pw >= ph ? 'friso' : 'coluna') : cls; let lista = tema.fam[cls === 'pequeno' ? 'pequeno' : base] || tema.fam.cena;
      if (pesados >= (poster ? 2 : 1) && tema.pesados) lista = lista.filter((q) => !tema.pesados.includes(q));
      const alt = r.de(tema.fam[pw >= ph ? 'friso' : 'coluna']); let nome = cls === 'serie' ? 'serie' : cls === 'pequeno' && r() < (tema.pEmb ?? 0.68) ? 'emblema' : r.de(lista);
      if (tema.pesados?.includes(nome)) pesados++;
      nome = desenhaOrnato(c, nome, alt, px, py, pw, ph, tema, r, cls, tema.lw * (poster ? 1.3 : 1), esc); saida.push({ tipo: nome, cls, x: px, y: py, w: pw, h: ph });
    }
  }
  if (debug) { c.save(); c.strokeStyle = '#888'; c.lineWidth = 0.15; saida.forEach((s) => c.strokeRect(s.x, s.y, s.w, s.h)); c.restore(); }
  return saida;
}

// procura um espaço de 56 × 24 mm (já com folga) numa das páginas, na ordem dada; devolve a página usada
export const estiloGenerico = (tema) => ({ tit: tema.titulo, corpo: tema.corpo, mono: tema.mono, quadro: (c, x, y, w, h) => moldura(c, x, y, w, h, tema.moldVerso !== 'nenhuma' ? tema.moldVerso : 'dupla', 0.22) });
function reservaCartaz(pgs, occs, tema, ed, ordem) {
  const MINW = 56, MINH = 22;
  for (const p of ordem) {
    const o = dilata(occs[p], 1.5); marca(o, 0, 0, pgs[p].W, 5.8); marca(o, 0, pgs[p].H - 5.8, pgs[p].W, 5.8); marca(o, 0, 0, 5.8, pgs[p].H); marca(o, pgs[p].W - 5.8, 0, 5.8, pgs[p].H);
    const rc = maiorVazio(o, { minW: MINW, minH: MINH }); if (!rc) continue;
    const w = Math.min(62.6, rc.w), h = Math.min(28, rc.h), x = rc.x + (rc.w - w) / 2, y = rc.y + (rc.h - h) / 2;
    blocoCartaz(pgs[p], estiloGenerico(tema), ed, x, y, w, h); marca(occs[p], x, y, w, h, 1.2); return { pagina: p, x, y, w, h };
  }
  return null;
}

// ───────────────────────── tudo ─────────────────────────
// ids de versos que a edição já usa (para o enchimento não repetir)
export function versosDaEdicao(ed) {
  const ids = [...(ed.p2 || []), ed.p4?.destaque, ...(ed.p4?.v || []), ...(ed.poster?.v || []), ...estrofeDe(ed).v].filter(Boolean);
  return new Set(ids);
}
export function enche(pgs, poster, ed, { nomePaginas, nomePoster, debug = false } = {}) {
  const info = { cartaz: null, pecas: [], usados: [] };
  const nivel = NIVEIS[ed.enche ?? 'cheio'], temaP = temaDe(nomePaginas || ed.estetica, ed), temaQ = temaDe(nomePoster || ed.estetica_poster || ed.estetica, ed);
  const quer = ed.cartaz !== false;
  if (!nivel && !quer) return info;
  const usados = versosDaEdicao(ed), pool = VERSOS.map((v) => v.id), semente = (ed.semente || 1) >>> 0;
  const occs = {}; for (let p = 1; p <= 8; p++) { occs[p] = ocupacao(pgs[p]); pgs[p].cred.forEach((g) => marca(occs[p], g.x, g.y, g.w, g.h, 0.8)); (pgs[p].reserva || []).forEach((r) => marca(occs[p], r.x, r.y, r.w, r.h, 0.6)); pgs[p].qrs.forEach((q) => marca(occs[p], q.x - q.qz, q.y - q.qz, q.lado + 2 * q.qz, q.lado + 2 * q.qz, 0.8)); }
  const ja = Object.values(pgs).find((p) => p.temCartaz);
  if (quer && ja) info.cartaz = { pagina: Object.keys(pgs).find((k) => pgs[k] === ja), proprio: true };
  else if (quer) info.cartaz = reservaCartaz(pgs, occs, temaP, ed, [8, 3, 4, 2, 5]);
  if (nivel) {
    for (let p = 1; p <= 8; p++) {
      if (pgs[p].puro) continue;   // composição fechada (estéticas exclusivas): nada entra por cima
      const r = rng(semente * 131 + p * 977 + 13), idPag = [].concat(ed.g?.[['capa', 'p2', 'p3', 'p4', 'p5', 'p6', 'p6', 'p8'][p - 1]] || [])[0] || null, s = enchePagina(pgs[p], temaP, { occ: occs[p], r, pool, usados, nivel, debug, idPag, mx: temaP.mx });
      info.pecas.push(...s.map((q) => ({ ...q, pagina: p })));
    }
    if (poster.puro) { info.usados = [...usados].filter((id) => !versosDaEdicao(ed).has(id)); return info; }
    const po = ocupacao(poster, 0.8); poster.cred.forEach((g) => marca(po, g.x, g.y, g.w, g.h, 1.2)); poster.qrs.forEach((q) => marca(po, q.x - q.qz, q.y - q.qz, q.lado + 2 * q.qz, q.lado + 2 * q.qz, 1.2));
    const s = enchePagina(poster, temaQ, { occ: po, r: rng(semente * 733 + 91), pool, usados, nivel, esc: 1.7, mi: 8, poster: true, debug, idPag: [].concat(ed.g?.poster || [])[0] || null });
    info.pecas.push(...s.map((q) => ({ ...q, pagina: 'poster' })));
  }
  info.usados = [...usados].filter((id) => !versosDaEdicao(ed).has(id));
  return info;
}
export { MOTIVOS };
