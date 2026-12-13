// Peças comuns a todas as estéticas: cabeçalho, rodapé com QR e créditos, verso com desregistro,
// recortes (rasgado, tesoura, silhueta) e o QR em vetor.
/* global qrcode */
import * as T from './tipo.js';
import * as R from './tratamentos.js';
import { ruido, hash2 } from './semente.js';

export const MARG = 8;
export const TOPO_H = 9.5;            // faixa do cabeçalho
export const ROD_H = 29;              // faixa do rodapé
const CAMPO_A4 = 297 - 2 * MARG - ROD_H - TOPO_H - 3;   // 239,5 mm

// ---------- formatos ----------
// O desenho tem sempre 210 mm de largura; a altura muda com a proporção.
// No story, o cartaz A4 inteiro fica no meio e as faixas de cima e de baixo viram "muro":
// é ali que o Instagram põe o nome do perfil e a caixa de resposta.
const H_STORY = 210 * 16 / 9;
export const FORMATOS = [
  { id: 'cartaz', nome: 'Cartaz', desc: 'A4 ou A3, para imprimir', H: 297 },
  { id: 'post', nome: 'Post', desc: '4:5 · 1080 × 1350 px · feed', H: 262.5, px: [1080, 1350] },
  { id: 'story', nome: 'Story', desc: '9:16 · 1080 × 1920 px · story e status', H: H_STORY, px: [1080, 1920], muro: (H_STORY - 297) / 2 },
  { id: 'quadrado', nome: 'Quadrado', desc: '1:1 · 1080 × 1080 px · feed', H: 210, px: [1080, 1080] },
];
export const formatoPorId = (id) => FORMATOS.find((f) => f.id === id) || FORMATOS[0];

// geometria do formato em uso (as estéticas leem na hora de desenhar)
export let W = 210, H = 297, FORMATO = 'cartaz', MURO = 0;
export let TOPO_Y = MARG, ROD_Y = H - MARG - ROD_H;
export let CAMPO = { x: MARG, y: MARG + TOPO_H, w: W - 2 * MARG, h: CAMPO_A4 };
export let ESC = 1;                   // altura do campo em relação ao A4 (1 no cartaz e no story)
export function defineFormato(id) {
  const fm = formatoPorId(id);
  FORMATO = fm.id; W = 210; H = fm.H; MURO = fm.muro || 0;
  TOPO_Y = MURO + MARG;
  ROD_Y = H - MURO - MARG - ROD_H;
  CAMPO = { x: MARG, y: TOPO_Y + TOPO_H, w: W - 2 * MARG, h: ROD_Y - TOPO_Y - TOPO_H - 3 };
  ESC = CAMPO.h / CAMPO_A4;
  return fm;
}
// tamanho fixo pensado para o A4, ajustado à altura disponível
export const ev = (mm, expoente = 1) => mm * Math.pow(Math.min(1, ESC), expoente);

// ---------- textos do cabeçalho ----------
export function cabecalho(frase, faixas) {
  if (frase.faixa && faixas[frase.faixa]) {
    const f = faixas[frase.faixa];
    return { esq: `FAIXA ${f.n} · ${T.caixaAlta(f.nome)}`, dir: f.bpm ? `${f.bpm} BPM` : 'INSTRUMENTAL' };
  }
  return { esq: 'UNDERGROUND TIPO MAGMA', dir: 'FLVXL' };
}

const FONTES_ROD = {
  anton: { chamada: 'anton', apoio: 'arqn6', forte: 'arqn7', cred: 'arqn5', credA: 'arqn6', credI: 'arqn5i', topo: 'arqn6' },
  mono: { chamada: 'monob', apoio: 'mono', forte: 'monob', cred: 'mono', credA: 'monob', credI: 'mono', topo: 'mono' },
  pixel: { chamada: 'pixelb', apoio: 'arqn6', forte: 'arqn7', cred: 'arqn5', credA: 'arqn6', credI: 'arqn5i', topo: 'pixel' },
  stencil: { chamada: 'stencil', apoio: 'arqn6', forte: 'arqn7', cred: 'arqn5', credA: 'arqn6', credI: 'arqn5i', topo: 'arqn6' },
  arqn: { chamada: 'arqn7', apoio: 'arqn6', forte: 'arqn7', cred: 'arqn5', credA: 'arqn6', credI: 'arqn5i', topo: 'arqn6' },
  bsd: { chamada: 'bsd', apoio: 'arqn6', forte: 'arqn7', cred: 'arqn5', credA: 'arqn6', credI: 'arqn5i', topo: 'arqn6' },
};

// ---------- cabeçalho ----------
export function topo(cx, { esq, dir, fonte = 'anton', cor = 'K', regua = true, apaga = true, y = TOPO_Y } = {}) {
  const f = cx.f, fs = FONTES_ROD[fonte] || FONTES_ROD.anton, k = fs.topo;
  const tam = k === 'pixel' ? 2.9 : k === 'mono' ? 3.0 : 3.4;
  if (apaga) f.apagaRet(MARG - 1, y - 1, W - 2 * MARG + 2, TOPO_H - 1);
  const base = y + 3.6;
  const ce = T.cmds(esq, k, tam, MARG, base, { track: 0.04 });
  f.vetor({ cor, cmds: ce });
  const wd = T.largura(dir, k, tam, 0.04);
  f.vetor({ cor, cmds: T.cmds(dir, k, tam, W - MARG - wd, base, { track: 0.04 }) });
  if (regua) f.vetor({ cor, rets: [[MARG, y + 5.6, W - 2 * MARG, 0.45]] });
}

// ---------- QR em vetor ----------
export function qrRets(url, x, y, lado, borda = 4) {
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const n = q.getModuleCount(), m = lado / (n + 2 * borda), rets = [];
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!q.isDark(r, c)) { c++; continue; }
      let e = c; while (e < n && q.isDark(r, e)) e++;
      rets.push([x + (borda + c) * m, y + (borda + r) * m, (e - c) * m + 0.004, m + 0.004]);
      c = e;
    }
  }
  return rets;
}

// ---------- créditos (autor, obra, ano) ----------
export function trechosCreditos(artes, fs) {
  const vistos = new Set(), lista = [];
  for (const a of artes) {
    const m = a.meta; if (!m) continue;
    const ch = m.autor + '|' + m.obra + '|' + m.ano;
    if (vistos.has(ch)) continue; vistos.add(ch); lista.push(m);
  }
  if (!lista.length) return [];
  const tr = [{ t: lista.some((m) => m.importada) ? 'Arte: ' : 'Gravuras em domínio público: ', k: fs.cred }];
  lista.forEach((m, i) => {
    if (i) tr.push({ t: ' · ', k: fs.cred });
    tr.push({ t: m.autor + ', ', k: fs.credA });
    if (m.obra) tr.push({ t: m.obra, k: fs.credI });
    if (m.ano) tr.push({ t: (m.obra ? ', ' : '') + m.ano, k: fs.cred });
  });
  tr.push({ t: '.', k: fs.cred });
  return tr;
}

// ---------- rodapé ----------
export function rodape(cx, { fonte = 'anton', cor = 'K', destaque = 'K', regua = true } = {}) {
  const f = cx.f, rod = cx.rod, fs = FONTES_ROD[fonte] || FONTES_ROD.anton;
  f.apagaRet(MARG - 1.5, ROD_Y - 1.2, W - 2 * MARG + 3, ROD_H + 1.2 + MARG - 3);
  if (regua) f.vetor({ cor, rets: [[MARG, ROD_Y, W - 2 * MARG, 0.55]] });
  const Q = ROD_H - 3.4;                       // lado do QR com a zona de respiro
  const qx = W - MARG - Q + 1.2, qy = ROD_Y + 2.6;
  if (rod.url) f.vetor({ cor: 'K', rets: qrRets(rod.url, qx, qy, Q, 4), qr: [qx, qy, Q] });
  const colW = (rod.url ? qx : W - MARG) - MARG - 3;
  // chamada
  const kc = fs.chamada, capC = kc === 'anton' ? 0.859 : kc === 'stencil' ? 0.8 : 0.7;
  let tamC = 7.4 / capC;
  const wC = T.largura(rod.chamada, kc, tamC, kc === 'anton' ? 0.01 : 0);
  if (wC > colW) tamC *= colW / wC;
  const baseC = ROD_Y + 3.3 + tamC * capC;
  const csC = T.cmds(rod.chamada, kc, tamC, MARG - 0.2, baseC, { track: kc === 'anton' ? 0.01 : 0 });
  f.vetor({ cor: destaque, cmds: csC });
  // linha de apoio + assinatura (abaixo da cedilha, se houver)
  const tamA = 3.25, baseA = Math.max(baseC + 2.3, T.caixa(csC).y1 + 1.1) + tamA * 0.72;
  const ass = rod.assinatura ? rod.assinatura.trim() : '';
  const wAss = ass ? T.largura(ass, fs.forte, tamA) : 0;
  let linha = rod.linha || '';
  let tamL = tamA; const espL = colW - (ass ? wAss + 3 : 0);
  const wL = T.largura(linha, fs.apoio, tamL);
  if (wL > espL) tamL = Math.max(2.3, tamL * espL / wL);
  f.vetor({ cor, cmds: T.cmds(linha, fs.apoio, tamL, MARG, baseA) });
  if (ass) f.vetor({ cor: destaque, cmds: T.cmds(ass, fs.forte, tamA, MARG + colW - wAss, baseA) });
  // créditos das gravuras (até 2 linhas)
  const tr = trechosCreditos(cx.artesUsadas || cx.artes, fs);
  if (tr.length) {
    let tam = 2.2;
    let r = T.corrido(tr, { x: MARG, y: baseA + 4.6, w: colW, tam, entrelinha: 1.3, maxLinhas: 2 });
    while (r.cortou && tam > 1.7) { tam -= 0.1; r = T.corrido(tr, { x: MARG, y: baseA + 4.6, w: colW, tam, entrelinha: 1.3, maxLinhas: 2 }); }
    for (const p of r.partes) f.vetor({ cor, cmds: p.cmds });
  }
}

// ---------- verso grande ----------
export function versoCmds(b) { return T.blocoCmds(b); }

// pinta o verso: tinta principal + cópia deslocada na outra tinta (desregistro de riso)
export function pintaVerso(cx, b, { cor = 'K', copia = 'M', desloca = [1.4, 1.0], apagaFundo = 0, forcaCopia = 1, engorda = 0 } = {}) {
  const f = cx.f, cs = T.blocoCmds(b);
  if (apagaFundo > 0) {
    const m = f.mascaraCmds(cs, apagaFundo + 1);
    const larga = R.desfoca(m, apagaFundo * f.pxmm * 0.5);
    for (let i = 0; i < larga.a.length; i++) larga.a[i] = larga.a[i] > 0.02 ? 1 : 0;
    f.apaga(larga);
  }
  if (copia && f.pb) {
    // P&B: sombra sólida (ou só o contorno da sombra), separada da letra por um filete branco
    const desl = T.move(cs, desloca[0], desloca[1]);
    const folga = Math.min(0.9, Math.hypot(desloca[0], desloca[1]) * 0.45);
    if (f.pbSombra === 'solida') f.aplica('K', f.mascaraCmds(desl, 1, engorda));
    else { const bb = T.caixa(desl); f.aplica('K', f.mascara([bb.x0 - 2, bb.y0 - 2, bb.x1 - bb.x0 + 4, bb.y1 - bb.y0 + 4], (ctx) => { ctx.lineWidth = 0.55; ctx.beginPath(); T.desenhaCmds(ctx, desl); ctx.stroke(); })); }
    if (folga > 0.15) f.apaga(f.mascaraCmds(cs, 2, folga * 2 + engorda), ['K']);
    f.aplica('K', f.mascaraCmds(cs, 1, engorda));
    return cs;
  }
  if (copia) {
    const m2 = f.mascaraCmds(T.move(cs, desloca[0], desloca[1]), 1, engorda);
    f.aplica(copia, m2, { forca: forcaCopia });
  }
  f.aplica(f.pb ? 'K' : cor, f.mascaraCmds(cs, 1, engorda));
  return cs;
}

// ---------- recortes ----------
export function pontosRasgado(x, y, w, h, sem, { amp = 1.5, passo = 0.8, lados = 'tbes' } = {}) {
  const pts = [];
  const borda = (x0, y0, x1, y1, nx, ny, ativo, s) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L / passo));
    for (let i = 0; i < n; i++) {
      const t = i / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      const d = ativo ? (ruido(t * L / 6, s, sem) - 0.5) * 2 * amp + (hash2(i, s, sem) - 0.5) * amp * 0.7 : 0;
      pts.push([px + nx * d, py + ny * d]);
    }
  };
  borda(x, y, x + w, y, 0, 1, lados.includes('t'), 1);
  borda(x + w, y, x + w, y + h, -1, 0, lados.includes('d'), 2);
  borda(x + w, y + h, x, y + h, 0, -1, lados.includes('b'), 3);
  borda(x, y + h, x, y, 1, 0, lados.includes('e'), 4);
  return pts;
}
export function poligono(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }

export function pontosTesoura(x, y, w, h, r, { lados = 6, irregular = 0.18 } = {}) {
  const cxm = x + w / 2, cym = y + h / 2, pts = [];
  const a0 = r.entre(0, Math.PI * 2);
  for (let i = 0; i < lados; i++) {
    const a = a0 + (i / lados) * Math.PI * 2 + r.entre(-0.25, 0.25);
    const k = 1 - r.entre(0, irregular);
    const ex = Math.cos(a), ey = Math.sin(a);
    const s = Math.min(Math.abs((w / 2) / (ex || 1e-6)), Math.abs((h / 2) / (ey || 1e-6))) * 1.25;
    pts.push([cxm + ex * s * k, cym + ey * s * k]);
  }
  return pts.map(([px, py]) => [Math.min(x + w, Math.max(x, px)), Math.min(y + h, Math.max(y, py))]);
}

// silhueta de um assunto isolado no branco (insetos de Hooke, instrumentos de Milne)
export function silhueta(cx, regEscuro, { raio = 1.4, limiar = 0.12 } = {}) {
  const f = cx.f;
  const bin = R.curva(regEscuro, (v) => (v > 0.18 ? 1 : 0));
  const b = R.desfoca(bin, raio * f.pxmm);
  return R.curva(b, (v) => (v > limiar ? 1 : 0));
}

// tinta da gravura conforme o fundo (escuro: o claro vira tinta; claro: o escuro vira tinta)
export const MODO = { pb: false, contraste: 1 };
export function tomDaArte(reg, meta, { luz = false, gama = 1 } = {}) {
  let t = R.tom(reg, { luz, gama });
  if (MODO.contraste !== 1) { const k = MODO.contraste; t = R.curva(t, (v) => (v - 0.5) * k + 0.5); }   // molde de foto
  if (!MODO.pb) return t;
  // P&B: sem a segunda tinta, a gravura precisa de mais contraste para não virar cinza
  return R.curva(t, (v) => { const c = (v - 0.5) * 1.5 + 0.5; return c * c * (3 - 2 * c) * 0.3 + c * 0.7; });
}

// assunto isolado no branco (desenho solto) entra inteiro; gravura cheia cobre a caixa
export const isolada = (meta) => meta && meta.fundo === 'claro' && (meta.tinta < 0.16 || (['micro', 'instrumento', 'diagrama'].includes(meta.tipo) && meta.tinta < 0.3));
export function enquadra(meta, zoom = 1) {
  return isolada(meta) ? { modo: 'conter', zoom: 0.94 * Math.min(zoom, 1.05), foco: meta.foco } : { modo: 'cobrir', zoom, foco: meta.foco };
}

export function vinheta(cx, caixaMM, raio) {
  const [x, y, w, h] = caixaMM;
  return cx.f.mascara(caixaMM, (ctx) => {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, raio);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  });
}

// gradiente linear como máscara (para fundir a luz)
export function gradiente(cx, caixaMM, de, ate, paradas) {
  const [x, y, w, h] = caixaMM;
  return cx.f.mascara(caixaMM, (ctx) => {
    const g = ctx.createLinearGradient(...de, ...ate);
    for (const [p, a] of paradas) g.addColorStop(p, `rgba(255,255,255,${a})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  });
}

// destaque claro (amarelo, girassol) some em traço fino no papel branco: as estéticas engrossam o traço
export function destaqueClaro(cx) {
  const p = cx.paleta; if (!p || p.luz || p.ciano || cx.pb) return false;
  const [r, g, b] = p.acento; return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.66;
}
