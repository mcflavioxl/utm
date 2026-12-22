// MANCHA · estética exclusiva de T.RAP.IA (2020). A dobra do zine é a dobra do borrão: a tinta de uma página carimba a página vizinha.
// As manchas são nossas (ruído espelhado, semente fixa); nenhuma prancha de teste psicológico é copiada, porque o uso delas é restrito a psicólogos.
import { T, larg, capH, ret, lin, campo, fbm, PAG } from '../motor/base.js';
import { FAIXAS, FORMATO, POSTER, NUM_EXT, TITULO_T } from '../dados/fixos.js';
import { pagina, P, circ, poli, gravura, rng } from '../motor/base.js';
import { textoV } from '../dados/conteudo.js';
import { W as LARG, titulo, creditoEm, estetica, lombadaDireita, FONE } from './pele.js';
const OS = 'Old Standard TT', MONO = 'IBM Plex Mono', STM = 'Share Tech Mono', W = PAG.W;
// densidade de tinta em (u, v): u = distância à dobra (0 = na dobra), v = 0..1 de cima a baixo
export function borrao(u, v, s = 11) {
  const cintura = 0.34 + 0.30 * Math.sin(v * 3.1) + 0.34 * (fbm(v * 5.2, 2.2, s) - 0.5) + 0.10 * Math.sin(v * 17 + s), corpo = cintura - u, n = fbm(u * 5.4 + 1, v * 7.4, s + 1) - 0.5, m = fbm(u * 15, v * 19, s + 2) - 0.5;
  const oco = fbm(u * 6.5 + 7, v * 8.5 + 3, s + 3); let d = corpo * 2.6 + n * 1.5 + m * 0.42; if (oco > 0.60) d -= (oco - 0.60) * 9; const topo = Math.min(v, 1 - v); return d - Math.max(0, 0.13 - topo) * 11;
}
export function capa(ed, pg) {
  const c = pg.ctx, cx = W / 2, s = 11 + (ed.semente || 0), y0 = 9.5, h = 58, meia = 30;
  campo(pg, cx - meia, y0, meia * 2, h, (x, y) => { const u = Math.abs(x - meia) / meia, v = y / h, d = borrao(u, v, s); if (d > 0.16) return 1; if (d > -0.10) return 0.42 + (d + 0.10) * 1.2 + (fbm(x * 0.5, y * 0.5, 3) - 0.5) * 0.5; const g = fbm(u * 34, v * 42, s + 6); return g > 0.735 && d > -0.75 ? 1 : 0; }, { trat: 'grao', tam: 0.11, semente: 4 });
  for (let y = 6; y < 99; y += 2.6) lin(c, cx, y, cx, y + 1.3, 0.12); // a dobra
  // T.RAP.IA: o rap no meio da terapia
  const o = { f: OS, w: 700 }, oR = { f: 'Anton' }, yT = 82.4, parts = [['T.', o, 11.4], ['RAP', oR, 13.2], ['.IA', o, 11.4]], ws = parts.map(([t, f, k]) => larg(c, t, { ...f, t: k })), tot = ws.reduce((a, b) => a + b, 0) + 2.4; ret(c, cx - tot / 2 - 2, yT - 12.2, tot + 4, 14.2, { f: '#fff' }); let x = cx - tot / 2; parts.forEach(([t, f, k], i) => { T(c, t, x, yT, { ...f, t: k }); x += ws[i] + 1.2; });
  const y1 = 87.2; ret(c, 6.4, y1 - 2.6, W - 12.8, 9.0, { f: '#fff' }); FAIXAS.forEach((f, i) => { const n = FAIXAS.length, xx = 6.4 + (W - 12.8) * i / (n - 1), a = i === 0 ? 'l' : i === n - 1 ? 'r' : 'c'; T(c, (f.info || '').split(' ')[0], xx, y1, { f: STM, t: 1.8, a }); lin(c, xx, y1 + 0.9, xx, y1 + 2.1, 0.3); }); lin(c, 6.4, y1 + 1.5, W - 6.4, y1 + 1.5, 0.2);
  T(c, 'flávio XL', 6.4, 97.6, { f: OS, w: 700, t: 3.4 }); T(c, FORMATO + ' · 2020', W - 6.4, 97.4, { f: MONO, t: 1.55, a: 'r' });
}

// ───────────────────────── páginas 2 a 8 ─────────────────────────
// Metade da mancha mora em cada lado da dobra (2|3, 4|5, 6|7): aberto, o zine completa o borrão. Toda gravura é dobrada no próprio eixo.
const MI = 10.0, CW = LARG - 2 * MI, TAU = Math.PI * 2, LIM = { trat: 'limiar', nivel: 0.5, suave: 0.22, contraste: 1.25 };
// gota de tinta de contorno irregular (semente fixa por posição)
function gota(c, x, y, R, s, o = { f: '#000' }) { const f = [s * 1.7, s * 2.9, s * 0.7]; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = TAU * i / 40, q = R * (1 + 0.10 * Math.sin(3 * t + f[0]) + 0.07 * Math.sin(5 * t + f[1]) + 0.04 * Math.sin(9 * t + f[2])); i ? c.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)) : c.moveTo(x + q * Math.cos(t), y + q * Math.sin(t)); } c.closePath(); if (o.f) { c.fillStyle = o.f; c.fill(); } if (o.s) { c.strokeStyle = o.s; c.lineWidth = o.lw; c.stroke(); } }
function meiaMancha(pg, n) {   // n par: metade esquerda (dobra em x = W); ímpar: metade direita (dobra em x = 0). O par usa a mesma semente
  const L = 8.8, par = n % 2 === 0, s = 31 + Math.floor(n / 2) * 17, x0 = par ? LARG - L : 0;
  campo(pg, x0, 5, L, 95, (x, y) => { const u = (par ? L - x : x) / L, v = y / 95, onda = 0.44 + 0.30 * Math.sin(v * 9.5 + s) + 0.62 * (fbm(v * 9, 3.1, s) - 0.5), d = onda - u + (fbm(u * 3 + 2, v * 34, s + 1) - 0.5) * 0.85 - Math.max(0, 0.05 - Math.min(v, 1 - v)) * 14; if (d > 0.1) return 1; if (d > -0.05) return 0.4 + (d + 0.05) * 3; return fbm(u * 12, v * 110, s + 6) > 0.74 && d > -0.6 ? 1 : 0; }, { trat: 'grao', tam: 0.11, semente: 4 });
}
// espelha a metade esquerda do retângulo na direita e recorta tudo num contorno de borrão, simétrico no eixo
function espelha(pg, x, y, w, h, r, redondo) {
  const c = pg.ctx, k = pg.pxmm, X = Math.round(x * k), Y = Math.round(y * k), m = Math.floor(w * k / 2), Hp = Math.round(h * k); c.save(); c.setTransform(-1, 0, 0, 1, X + 2 * m, Y); c.imageSmoothingEnabled = false; c.drawImage(pg.cv, X, Y, m, Hp, 0, 0, m, Hp); c.restore();
  if (redondo) return; const f = [r() * 6, r() * 6, r() * 6], cx = X / k + m / k, cy = y + h / 2, a = w / 2, b = h / 2, dir = []; for (let i = 0; i <= 90; i++) { const t = -Math.PI / 2 + Math.PI * i / 90, ct = Math.cos(t), st = Math.sin(t), e = 0.36, q = 1 - 0.055 - 0.045 * Math.sin(7 * t + f[0]) - 0.03 * Math.sin(13 * t + f[1]) - 0.02 * Math.sin(29 * t + f[2]); dir.push([Math.sign(ct) * Math.pow(Math.abs(ct), e) * a * (1 - (1 - q) * Math.min(1, b / a * 1.4)), Math.sign(st) * Math.pow(Math.abs(st), e) * b * (1 - (1 - q) * Math.min(1.6, a / b * 0.9))]); }
  c.save(); c.beginPath(); c.rect(x - 0.5, y - 0.5, w + 1, h + 1); dir.forEach(([p, q], i) => (i ? c.lineTo(cx + p, cy + q) : c.moveTo(cx + p, cy + q))); dir.slice().reverse().forEach(([p, q]) => c.lineTo(cx - p, cy + q)); c.closePath(); c.fillStyle = '#fff'; c.fill('evenodd'); c.restore();
}
const seg = (f) => { const m = /^(\d+):(\d\d)/.exec(f.info || ''); return m ? +m[1] * 60 + +m[2] : null; }, INI = FAIXAS.map(seg), DUR = INI.map((a, i) => (a != null && INI[i + 1] != null ? INI[i + 1] - a : null)), MAIOR = Math.max(1, ...DUR.filter(Boolean)), mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const cap1 = (s) => s.charAt(0) + s.slice(1).toLowerCase();
const S = {
  MI, bot: 93.6, indNum: 5.4, wRef: 21.0, titF: { f: OS, w: 700 }, cx: (s) => s, hImg: { p3: 17, p4: 19 }, nameT6: 3.3, dyInfo6: 4.7, pitMax6: 6.4, gx6: 31, qJogos: 15.4, dyJogos: 21.2,
  fonts: { corpo: OS, corpoW: 400, mono: MONO, sel: OS, selW: 700, entre: 1.24 },
  nomes: { p2: 'Associação livre', p3: 'Anotação', p4: 'O que volta', p5: 'Escuta', p6: 'Sessões', p6t: [cap1(NUM_EXT[FAIXAS.length] || String(FAIXAS.length)) + ' sessões'], p7: 'Jogos', p7t: 'Oito jogos + entrada', p8: 'Alta', p8t: 'Valor social' },
  cab(pg, n, nome) {   // régua de uma sessão: cinquenta minutos, e a página ocupa o seu pedaço
    const c = pg.ctx; if (n < 8) meiaMancha(pg, n); T(c, nome, MI, 11.0, { f: OS, w: 700, t: 5.0 }); T(c, String(n), LARG - MI, 11.0, { f: OS, w: 400, i: true, t: 5.0, a: 'r' });
    const y = 13.4; lin(c, MI, y, LARG - MI, y, 0.2); for (let i = 0; i <= 50; i++) lin(c, MI + CW * i / 50, y, MI + CW * i / 50, y + (i % 10 ? 0.6 : 1.3), i % 10 ? 0.1 : 0.2); ret(c, MI + CW * (n - 1) / 8, y - 0.55, CW / 8, 1.1, { f: '#000' }); T(c, '0', MI, y + 3.1, { f: MONO, t: 1.3 }); T(c, '50 min', LARG - MI, y + 3.1, { f: MONO, t: 1.3, a: 'r' }); return 20.0;
  },
  tit: (c, s, y, o = {}) => titulo(c, s, MI, y, o.w_ || CW, { f: OS, w: 700 }, (o.tmax || 10) * 1.12),
  regua(c, y) { lin(c, MI, y, LARG - MI, y, 0.16, [1.0, 0.7]); const r = rng(Math.round(y * 13)); for (let i = 0; i < 5; i++) { const x = MI + CW * (0.1 + 0.8 * r()), R = 0.16 + r() * 0.2, d = 0.22 + r() * 0.16; for (const s of [-1, 1]) gota(c, x, y + s * (R + d), R, i + y); } },
  num(c, x, y, n, s = 2.5) { const X = x + s / 2, Y = y + s / 2; gota(c, X, Y, s * 0.66, typeof n === 'number' ? n * 1.9 : 3); T(c, String(n), X, Y + capH(c, { f: OS, w: 700, t: s * 0.82 }) / 2, { f: OS, w: 700, t: s * 0.82, a: 'c', c: '#fff' }); },
  janela(pg, id, x, y, w, h, o = {}) { const { foco, zoom, ganho, trat, ...resto } = o; void ganho; void trat; void resto; if (o.disco) { gravura(pg, id, x, y, w, h, { ...LIM, foco: [0.5, 0.5], mask: 'circ' }); espelha(pg, x, y, w, h, null, true); return; } gravura(pg, id, x, y, w, h, { ...LIM, foco, zoom }); espelha(pg, x, y, w, h, rng(Math.round(x * 7 + y * 13 + w * 3))); },
  quadro(c, x, y, w, h) { lin(c, x, y, x + w, y, 0.6); lin(c, x, y + 0.9, x + w, y + 0.9, 0.14); lin(c, x, y + h, x + w, y + h, 0.6); },
  barra(c, x, y, w, h, n) { const cw = w / 16; for (let i = 0; i < 16; i++) gota(c, x + (i + 0.5) * cw, y + 1.1, 0.92, i * 1.3, i < n ? { f: '#000' } : { s: '#000', lw: 0.16 }); },
  chave(c, x, y, w, h, fim) {
    lin(c, x, y, x + w, y, 0.6); lin(c, x, y + 0.9, x + w, y + 0.9, 0.14); lin(c, x, y + h, x + w, y + h, 0.6); const cx = x + 6.0, cy = y + h / 2 + 0.3; for (const s of [-1, 1]) { gota(c, cx + s * 1.9, cy - 1.6, 2.1, 2); gota(c, cx + s * 1.7, cy + 1.9, 1.7, 5); gota(c, cx + s * 4.4, cy - 3.9, 0.5, 1); gota(c, cx + s * 3.9, cy + 4.2, 0.36, 3); } circ(c, cx, cy + 0.1, 0.9, { f: '#fff' }); lin(c, cx, y + 1.8, cx, y + h - 0.9, 0.12, [0.5, 0.5]);
    const tx = x + 13.0, tw = w - 13.0; T(c, 'chave pix · celular', tx, y + 4.2, { f: OS, w: 400, i: true, t: 2.6 }); T(c, FONE, tx, y + 9.0, { f: OS, w: 700, t: Math.min(6.2, 10 * tw / larg(c, FONE, { f: OS, w: 700, t: 10 })) }); P(c, fim, tx, y + 11.4, tw, { f: OS, w: 400, t: 1.62, ent: 1.12 });
  },
  rodape(pg, id, y) { creditoEm(pg.ctx, id, MI, y || 98.0, CW, { f: OS, w: 400, i: true }, 1.7); },
  faixa(c, x, y, w, h, f, i) { const L = w - 6.6, d = DUR[i]; if (d) { ret(c, x, y + 0.5, L * d / MAIOR, 2.1, { f: '#000' }); T(c, mmss(d), x + w, y + 2.2, { f: MONO, t: 1.5, a: 'r' }); } else { lin(c, x, y + 1.55, x + L, y + 1.55, 2.1, [0.5, 0.7]); T(c, 'fim', x + w, y + 2.2, { f: MONO, t: 1.5, a: 'r' }); } },
  legenda6: DUR.some(Boolean) ? 'a barra tem o tamanho do tempo da faixa; a última segue até o fim' : null,
};

// ───────────────────────── pôster: a mancha grande ─────────────────────────
// Uma mancha só, dobrada no meio da folha. Duas frases ficam nos lagos brancos e a tinta as carimba do outro lado, ao contrário; a terceira é o papel que aparece no preto.
const elipse = (u, v, a, b, ra, rb) => 1 - ((u - a) / ra) ** 2 - ((v - b) / rb) ** 2;
export function poster(ed) {
  const pg = pagina(ed._pxmm, 297, 210), c = pg.ctx, cx = 148.5, meia = 136, y0 = 9, h = 160, s = 5 + (ed.semente || 0) % 97, fr = (POSTER.ordem && POSTER.ordem.length ? POSTER.ordem : ((ed.poster && ed.poster.v) || []).map((id) => textoV(id).toUpperCase())).slice(0, 4);
  campo(pg, cx - meia, y0, meia * 2, h, (x, y) => {
    const u = Math.abs(x - meia) / meia, v = y / h, n = fbm(u * 5.5 + 1, v * 6.5, s) - 0.5, m = fbm(u * 17, v * 15, s + 2) - 0.5; let d = Math.max(elipse(u, v, 0, 0.48, 0.15, 0.45), elipse(u, v, 0.43, 0.255, 0.46, 0.205), elipse(u, v, 0.37, 0.735, 0.43, 0.19), elipse(u, v, 0.16, 0.49, 0.48, 0.13)); d = Math.max(-1.4, d) + n * 1.5 + m * 0.5;
    for (const [a, b, ra, rb] of [[0.475, 0.26, 0.36, 0.122], [0.40, 0.735, 0.315, 0.112]]) { const l = elipse(u, v, a, b, ra * (1 + n * 0.35), rb * (1 + m * 0.5)); if (l > -0.12) d -= (l + 0.12) * 6; } const meio = elipse(u, v, 0, 0.49, 0.5, 0.125) + n * 0.75 + m * 0.5; d = Math.max(d, meio * 1.3);
    // preto fechado só na borda e atrás da frase do meio; no resto a tinta é aguada (gasta menos cartucho e parece nanquim)
    if (d > 0.16) return meio > 0.05 || d < 0.3 ? 1 : 0.6 + 0.4 * Math.min(1, Math.max(0, (fbm(Math.abs(x - meia) * 0.07 + 3, y * 0.07, 8) - 0.42) * 5)); if (d > -0.10) return 0.42 + (d + 0.10) * 1.2 + (fbm(Math.abs(x - meia) * 0.24, y * 0.24, 3) - 0.5) * 0.5; return fbm(Math.abs(x - meia) * 0.4, y * 0.4, s + 6) > 0.765 && d > -0.95 ? 1 : 0;
  }, { trat: 'grao', tam: 0.17, semente: 4 });
  for (let y = 4; y < 174; y += 3.4) if (y < y0 + 0.40 * h || y > y0 + 0.57 * h) { lin(c, cx, y, cx, y + 1.7, 0.7, null, '#fff'); lin(c, cx, y, cx, y + 1.7, 0.22); }
  // frase numa caixa: quebra em até duas linhas, no maior corpo que couber
  const caixa = (t0, X, Y, w, hh, cor, lado) => { const pal = t0.split(' '); let best = null; for (let k = 1; k <= pal.length; k++) { const ls = [pal.slice(0, k).join(' '), pal.slice(k).join(' ')].filter(Boolean), t = Math.min(...ls.map((l) => 10 * w / larg(c, l, { f: OS, w: 700, t: 10 })), hh / (ls.length * 0.98)); if (!best || t > best.t) best = { ls, t }; } const o = { f: OS, w: 700, t: best.t, a: 'c', c: cor }, cap = capH(c, o), e = best.t * 0.98, tot = cap + (best.ls.length - 1) * e; const pinta = () => best.ls.forEach((l, i) => T(c, l, X, Y - tot / 2 + cap + i * e, o)); pinta(); if (lado) { c.save(); c.translate(2 * cx, 0); c.scale(-1, 1); pinta(); c.restore(); } };
  if (fr[0]) caixa(fr[0], cx - 0.475 * meia, y0 + 0.26 * h, 82, 28, '#000', true); if (fr[1]) caixa(fr[1], cx + 0.40 * meia, y0 + 0.735 * h, 72, 26, '#000', true); if (fr[2]) caixa(fr[2], cx, y0 + 0.49 * h, 108, 19, '#fff', false);
  const yb = 197; { const o = { f: OS, w: 700 }, oR = { f: 'Anton' }, parts = [['T.', o, 21], ['RAP', oR, 24], ['.IA', o, 21]]; let x = 8; parts.forEach(([t, f, k]) => { T(c, t, x, yb, { ...f, t: k }); x += larg(c, t, { ...f, t: k }) + 2; }); T(c, 'flávio XL · ' + FORMATO + ' · 2020', 8, yb + 7.6, { f: MONO, t: 3.0 }); }
  if (fr[3]) T(c, fr[3], 289, yb - 6.5, { f: OS, w: 700, t: Math.min(11.5, 10 * 168 / larg(c, fr[3], { f: OS, w: 700, t: 10 })), a: 'r' }); if (POSTER.vida) T(c, POSTER.vida, 289, yb + 1.4, { f: OS, w: 400, i: true, t: Math.min(6.4, 10 * 168 / larg(c, POSTER.vida, { f: OS, w: 400, i: true, t: 10 })), a: 'r' }); T(c, 'dobre no meio: a tinta de um lado é o carimbo do outro', 289, yb + 7.6, { f: MONO, t: 2.6, a: 'r' }); void TITULO_T; void lombadaDireita; void poli; void circ;
  return pg;
}
export default estetica('mancha', 'Mancha', { S, capa, poster });
